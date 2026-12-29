// Display-only CAD geometry. Each stage loads on approach and redraws on demand.
(() => {
  const dialog = $('viewer'),
    scripts = new Map();
  window.meshData = window.meshData || {};
  const offsets = {
    yaw: [0, 0, -46],
    pitch: [-114, 0, 24],
    roll: [0, 0, 24],
    load: [126, 0, 24],
    board: [0, 0, -92],
  };
  const echoOffsets = {
    grill: 129,
    driver: 69,
    shell: 12,
    joint: -8,
    tray: -27,
    io: -27,
    pcb: -82,
    pack: -82,
    lid: -140,
  };
  function script(path) {
    if (scripts.has(path)) return scripts.get(path);
    const promise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.onload = resolve;
      s.onerror = () => {
        scripts.delete(path);
        reject(new Error('Could not open ' + path));
      };
      s.src = 'assets/' + path + '.js';
      document.head.append(s);
    });
    scripts.set(path, promise);
    return promise;
  }
  async function decode(type) {
    const [rows, raw] = window.meshData[type];
    const packed = Uint8Array.from(atob(raw), (c) => c.charCodeAt(0));
    const ab = await new Response(
      new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip')),
    ).arrayBuffer();
    const objects = new THREE.Group();
    let offset = 0;
    const clay = new THREE.MeshStandardMaterial({
      color: 0xc3c2be,
      roughness: 0.55,
      metalness: 0.06,
      side: THREE.DoubleSide,
    });
    const high = new THREE.MeshStandardMaterial({
      color: 0x70b5ff,
      emissive: 0x105ac1,
      roughness: 0.3,
      metalness: 0.3,
      side: THREE.DoubleSide,
    });
    for (const [name, group, hex, m, r, material, v, f] of rows) {
      const geom = new THREE.BufferGeometry();
      const verts = Float32Array.from(new Int16Array(ab, offset, v * 3), (a) => a / 180);
      offset += 6 * v;
      const indices =
        v < 65536 ? new Uint16Array(ab, offset, f * 3) : new Uint32Array(ab.slice(offset, offset + 12 * f));
      offset += indices.byteLength;
      geom.setAttribute('position', new THREE.BufferAttribute(verts, 3));
      geom.setIndex(new THREE.BufferAttribute(indices, 1));
      geom.computeVertexNormals();
      const color = new THREE.Color('#' + hex),
        mat = new THREE.MeshStandardMaterial({
          color,
          metalness: m * 0.48,
          roughness: Math.max(0.18, r),
          side: THREE.DoubleSide,
        });
      if (['light', 'mint', 'lit'].includes(material)) mat.emissive.copy(color).multiplyScalar(1.65);
      if (type === 'mech') mat.flatShading = true;
      const model = new THREE.Mesh(geom, mat);
      model.name = name;
      const dir = type === 'echo' ? [0, echoOffsets[group] || 0, 0] : offsets[group] || [0, 0, 0];
      model.userData = { group, dir, clay, high, mat };
      objects.add(model);
    }
    if (offset !== ab.byteLength) throw Error('Unexpected geometry payload');
    return objects;
  }

  const toRad = Math.PI / 180;
  function stageView(stage) {
    const kind = stage.dataset.model,
      chapter = stage.parentNode,
      box = stage.querySelector('.model'),
      bar = stage.querySelector('.stage-tools'),
      poster = box.querySelector('img');
    const arc = kind === 'arc',
      mech = kind === 'mech',
      initialYaw = arc ? 1.01 : mech ? 1.98 : -0.61;
    const info = document.createElement('div');
    info.className = 'instruction';
    box.append(info);
    const status = stage.querySelector('.model-status');
    let renderer,
      scene,
      camera,
      model,
      canvas,
      request,
      ready = false,
      shown = false,
      failed = false,
      gray = false,
      hit = null,
      dragged = 0,
      yaw = initialYaw,
      pitch = mech ? 0.25 : 0.36,
      scale = 1,
      free = false,
      manual = false,
      anchor;
    const pointers = new Map();
    bar.innerHTML = `<label for="range-${kind}"></label><input type="range" id="range-${kind}" min="0" max="${mech ? 379 : 100}" step="1" value="${mech ? 99 : 0}"/><output></output><button class="clay" aria-pressed="false"></button><button class="reset">${icon('reset-icon')}</button><button class="expand">${icon('expand')}</button>`;
    const range = bar.querySelector('input'),
      readout = bar.querySelector('output'),
      clay = bar.querySelector('.clay'),
      reset = bar.querySelector('.reset'),
      expand = bar.querySelector('.expand');
    let trackToggle, arcToggle;
    if (arc) {
      arcToggle = document.createElement('button');
      arcToggle.className = 'trackToggle';
      bar.prepend(arcToggle);
      arcToggle.onclick = () => $('arcPlay').click();
      document.addEventListener('arcbutton', (e) => {
        arcToggle.dataset.playing = String(e.detail);
        caption();
      });
    }
    if (mech) {
      trackToggle = document.createElement('button');
      trackToggle.className = 'trackToggle';
      bar.prepend(trackToggle);
      trackToggle.onclick = () => $('trackPlay').click();
      document.addEventListener('trackbutton', () =>
        playLabel(trackToggle, trackFrame, t('回放跟踪过程', 'Play tracking trial')),
      );
    }
    function disabled(state) {
      for (const item of bar.querySelectorAll('button,input')) item.disabled = state;
    }
    function caption() {
      bar.querySelector('label').textContent = mech ? t('时间', 'Time') : t('分解', 'Explode');

      if (arc)
        playLabel(
          arcToggle,
          arcToggle.dataset.playing === 'true',
          t('播放当前工况', 'Play selected scenario'),
        );
      if (mech) playLabel(trackToggle, trackFrame, t('回放跟踪过程', 'Play tracking trial'));
      label(reset, t('复位', 'Reset'));
      clay.textContent = t('灰模', 'Clay');
      label(expand, anchor ? t('退出大图', 'Close viewer') : t('全屏查看', 'Expand view'));
      if (canvas)
        label(canvas, t('三维模型，拖动或按方向键旋转', '3D model. Drag or use arrow keys to rotate.'));
      if (failed) info.textContent = t('当前环境显示静态渲染图', 'Static rendering in this browser');
      else if (!ready) info.textContent = t('装配模型载入中…', 'Loading assembly…');
      else
        info.textContent =
          hit?.name ||
          (!mech && !arc && +range.value > 0
            ? t('分解视图隐藏线束 · 点选零件', 'Wiring hidden in exploded view · Select a part')
            : t('拖动旋转 · 点选零件', 'Drag to rotate · Select a part'));
    }
    function arcStatus() {
      if (arc)
        status.textContent = `STEP  /  ${$('arcCase').selectedOptions[0].textContent} · ${$('arcClock').textContent}`;
    }
    function refresh() {
      arcStatus();
      if (mech) range.value = $('trackTime').value;
      readout.textContent = mech ? ((+range.value + 1) / 100).toFixed(2) + 's' : range.value + '%';
      if (mech) status.textContent = selectedTrack ? t('持续遮挡', 'OCCLUDED') : t('正常视野', 'CLEAR VIEW');
      caption();
      schedule();
    }
    disabled(true);
    refresh();
    function schedule() {
      if (!request && ready && (shown || anchor)) request = requestAnimationFrame(draw);
    }
    function draw() {
      request = 0;
      const w = box.clientWidth,
        h = box.clientHeight;
      if (!w || !h || !ready || (!shown && !anchor)) return;
      const d = mech ? 0 : +range.value / 100;
      if (
        canvas.width !== Math.floor(w * renderer.getPixelRatio()) ||
        canvas.height !== Math.floor(h * renderer.getPixelRatio())
      )
        renderer.setSize(w, h, false);
      const aspect = w / h;
      const span =
        (arc
          ? Math.max(274 + 150 * d, (282 + 137 * d) * aspect)
          : mech
            ? Math.max(178, 186 * aspect)
            : Math.max(219 + 217 * d, (191 + 91 * d) * aspect)) / scale;
      camera.left = -span / 2;
      camera.right = span / 2;
      camera.top = span / 2 / aspect;
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      const focus = arc
        ? new THREE.Vector3(0, 0, -17 - 25 * d)
        : mech
          ? new THREE.Vector3(0, 0, 3)
          : new THREE.Vector3(0, -6 * d, 0);
      const direction = free || mech ? yaw : yaw + (arc ? -0.51 : -0.41) * d;
      camera.position
        .set(Math.sin(direction) * Math.cos(pitch), Math.cos(direction) * Math.cos(pitch), Math.sin(pitch))
        .multiplyScalar(750)
        .add(focus);
      camera.lookAt(focus);
      const [pan, tilt] = trackPosition();
      for (const ob of model.children) {
        const { dir, group, high, mat, clay } = ob.userData;
        ob.visible = !(kind === 'echo' && group === 'wires' && d > 0);
        ob.material = ob === hit ? high : gray ? clay : mat;
        if (mech) {
          // Joint origins are z=20 and 107 mm in the source assembly, centered here at z=60.
          ob.rotation.set(0, group === 'tilt' ? -tilt * toRad : 0, group === 'base' ? 0 : pan * toRad, 'ZYX');
          if (group === 'tilt')
            ob.position
              .set(0, 0, -47)
              .applyQuaternion(ob.quaternion)
              .add(new THREE.Vector3(0, 0, 47));
        } else {
          ob.position.fromArray(dir).multiplyScalar(d);
          if (arc) {
            const pose = window.arcPose;
            const [, , , , gy, gp, gr, ey, ep, er] = pose.row;
            const rot = (x, y, z) =>
              new THREE.Quaternion().setFromEuler(new THREE.Euler(x * toRad, y * toRad, z * toRad, 'ZYX'));
            ob.quaternion.copy(rot(gr, gp, gy));
            if (group !== 'board')
              ob.quaternion.multiply(
                rot(['load', 'roll'].includes(group) ? er : 0, group === 'yaw' ? 0 : ep, ey),
              );
            if (group === 'load') {
              if (pose.id === 'orientation90') ob.quaternion.multiply(rot(90, 0, 0));
              ob.position.add(
                new THREE.Vector3(
                  ({ front_heavy: 14, rear_heavy: -14, light_lock: 0.75 }[pose.id] ?? 2) - 2,
                  0,
                  0,
                ).applyQuaternion(ob.quaternion),
              );
            }
          }
        }
      }
      renderer.render(scene, camera);
      poster.style.opacity = '0';
    }
    function scrollStage() {
      if (mech || arc || manual || anchor || !shown) return;
      const rect = chapter.getBoundingClientRect();
      const small = matchMedia('(max-width:760px)').matches;
      const amount = still
        ? 0
        : small
          ? (0.17 * innerHeight - rect.top) / Math.max(260, box.clientHeight * 0.95)
          : (0.05 * innerHeight - rect.top) / Math.max(360, rect.height * 0.43);
      const f = Math.max(0, Math.min(amount, 1)),
        v = Math.round(100 * f * f * (3 - 2 * f));
      if (v !== +range.value) {
        range.value = v;
        hit = null;
        refresh();
      }
    }
    function releaseAuto() {
      if (!free && !mech) yaw += ((arc ? -0.51 : -0.41) * Number(range.value)) / 100;
      free = true;
      manual = true;
    }
    function zoom(k) {
      scale = Math.min(3.8, Math.max(0.58, scale * k));
      schedule();
    }
    function rotate(dx, dy) {
      releaseAuto();
      yaw += dx;
      pitch = Math.min(1.49, Math.max(-1.49, pitch + dy));
      schedule();
    }
    function interact() {
      const distance = () => {
        const [[x, y], [x1, y1]] = [...pointers.values()];
        return Math.hypot(x1 - x, y1 - y);
      };
      canvas.onpointerdown = (e) => {
        canvas.setPointerCapture(e.pointerId);
        pointers.set(e.pointerId, [e.clientX, e.clientY]);
        dragged = pointers.size > 1 ? 10 : 0;
      };
      canvas.onpointermove = (e) => {
        if (!pointers.has(e.pointerId)) return;
        const [x, y] = pointers.get(e.pointerId),
          dx = e.clientX - x,
          dy = e.clientY - y,
          dist = pointers.size === 2 ? distance() : 0;
        pointers.set(e.pointerId, [e.clientX, e.clientY]);
        dragged += Math.hypot(dx, dy);
        if (dist > 0) zoom(distance() / dist);
        else if (pointers.size === 1 && dragged > 4) rotate(dx * 0.009, dy * 0.009);
      };
      canvas.onpointerup = (e) => {
        pointers.delete(e.pointerId);
        if (!ready || dragged > 5) return;
        const r = canvas.getBoundingClientRect(),
          ray = new THREE.Raycaster();
        ray.setFromCamera(
          new THREE.Vector2(
            (2 * (e.clientX - r.left)) / r.width - 1,
            1 - (2 * (e.clientY - r.top)) / r.height,
          ),
          camera,
        );
        const next = ray.intersectObjects(
          model.children.filter((m) => m.visible),
          false,
        )[0]?.object;
        hit = hit === next ? null : next;
        caption();
        schedule();
      };
      canvas.onpointercancel = canvas.onlostpointercapture = (e) => pointers.delete(e.pointerId);
      canvas.onwheel = (e) => {
        if (!anchor) return;
        e.preventDefault();
        zoom(Math.exp(-0.001 * e.deltaY));
      };
      canvas.onkeydown = (e) => {
        const dir = {
          ArrowLeft: [0.14, 0],
          ArrowRight: [-0.14, 0],
          ArrowUp: [0, 0.12],
          ArrowDown: [0, -0.12],
        }[e.key];
        if (dir) {
          e.preventDefault();
          rotate(...dir);
        }
        if (e.key === '+' || e.key === '-') zoom(e.key === '+' ? 1.15 : 1 / 1.15);
      };
    }
    function fallback() {
      failed = true;
      ready = false;
      poster.style.opacity = '1';
      if (canvas) canvas.hidden = true;
      bar.hidden = true;

      caption();
    }
    async function load() {
      if (!window.DecompressionStream) return fallback();
      try {
        if (!window.THREE) await script('three.min');
        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: true,
          powerPreference: 'low-power',
        });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
        canvas = renderer.domElement;
        canvas.tabIndex = 0;
        canvas.addEventListener('webglcontextlost', fallback);
        if (!window.meshData[kind]) await script(kind + '-mesh');
        model = await decode(kind);
        delete window.meshData[kind];
        scene = new THREE.Scene();
        camera = new THREE.OrthographicCamera(-160, 160, 100, -100, 0.1, 3500);
        camera.up.set(0, 0, 1);
        scene.add(model);
        scene.add(new THREE.HemisphereLight(0xe4edff, 0xb3a69e, 1.12));
        for (const [x, y, z, c, p] of [
          [260, 280, 400, 0xfffbf1, 2.45],
          [-120, -270, 145, 0xb9d7ff, 2.2],
          [230, -50, 60, 0xd5e5fc, 0.79],
          [-260, 170, 45, 0xffb387, 1.18],
        ]) {
          const light = new THREE.DirectionalLight(c, p);
          light.position.set(x, y, z);
          scene.add(light);
        }
        box.prepend(canvas);
        interact();
        new ResizeObserver(schedule).observe(box);
        ready = true;
        disabled(false);
        refresh();
      } catch (e) {
        console.info('Static CAD fallback:', e.message);
        fallback();
      }
    }
    const lazy = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          lazy.disconnect();
          load();
        }
      },
      { rootMargin: '160px' },
    );
    lazy.observe(stage);
    new IntersectionObserver(([entry]) => {
      shown = entry.isIntersecting;
      scrollStage();
      schedule();
    }).observe(stage);
    if (!mech) {
      addEventListener('scroll', scrollStage, { passive: true });
      document.addEventListener('motionchange', scrollStage);
    } else document.addEventListener('tracking', refresh);
    document.addEventListener('language', refresh);
    if (arc)
      document.addEventListener('arcpose', () => {
        schedule();
        arcStatus();
      });
    range.oninput = () => {
      hit = null;
      if (mech) {
        stopMotion();
        $('trackTime').value = range.value;
        updateTracking();
      } else {
        manual = true;
        refresh();
      }
    };
    clay.onclick = () => {
      gray = !gray;
      clay.setAttribute('aria-pressed', gray);
      schedule();
    };
    reset.onclick = () => {
      scale = 1;
      pitch = mech ? 0.25 : 0.36;
      yaw = initialYaw;
      manual = true;
      free = false;
      gray = false;
      hit = null;
      clay.setAttribute('aria-pressed', false);
      range.value = 0;
      if (mech) {
        stopMotion();
        $('trackTime').value = 0;
        updateTracking();
      }
      refresh();
    };
    expand.onclick = () => {
      if (anchor) {
        dialog.close();
        return;
      }
      anchor = document.createElement('div');
      anchor.className = 'locked';
      anchor.style.height = stage.offsetHeight + 'px';
      stage.before(anchor);
      $('expanded').append(stage);
      expand.innerHTML = icon('close');
      caption();
      dialog.setAttribute('aria-label', stage.querySelector('.stage-name span').textContent);
      dialog.showModal();
      expand.focus();
      schedule();
    };
    dialog.addEventListener('close', () => {
      if (!anchor) return;
      anchor.replaceWith(stage);
      anchor = null;
      expand.innerHTML = icon('expand');
      caption();
      expand.focus({ preventScroll: true });
      schedule();
    });
  }
  all('.stage').forEach(stageView);
})();
