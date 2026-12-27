// Display-only, quantized CAD triangles; no source design, firmware or test oracle.
(() => {
  const dialog = $('viewer'),
    box = $('viewport'),
    spread = $('spread'),
    loader = $('loading');
  window.meshData = {};
  const scripts = new Map(),
    models = new Map(),
    pointers = new Map();
  let renderer,
    camera,
    scene,
    kind,
    ready = false,
    gray = false,
    scale = 1,
    yaw,
    pitch,
    hit,
    version = 0,
    renderRequest;
  const offsets = {
    nose: [34, 0, 0],
    rear: [-27, 0, 0],
    hull: [0, 0, -10],
    inside: [0, 0, 6],
    loom: [0, 0, 13],
    seal: [0, 0, 24],
    cowl: [0, 0, 34],
    hatch: [0, 0, 59],
    handle: [0, 0, 72],
    fork: [0, 0, 58],
    pod: [0, 0, 85],
    fasteners: [0, 0, 76],
    'guard-1': [0, -39, 0],
    guard1: [0, 39, 0],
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
      color: 0xff753f,
      emissive: 0xb63610,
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
      if (['light', 'mint'].includes(material)) mat.emissive.copy(color);
      const model = new THREE.Mesh(geom, mat);
      model.name = name;
      const dir =
        type === 'echo'
          ? [0, echoOffsets[group] || 0, 0]
          : group.startsWith('wheel')
            ? [0, group.endsWith('L') ? -64 : 64, 0]
            : offsets[group] || [0, 0, 0];
      model.userData = { group, dir, clay, high, mat };
      objects.add(model);
    }
    if (offset !== ab.byteLength) throw Error('Unexpected geometry payload');
    return objects;
  }
  function init() {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    camera = new THREE.OrthographicCamera(-160, 160, 100, -100, 0.1, 3500);
    camera.up.set(0, 0, 1);
    scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xe6eeff, 0xc4bcb3, 1.4));
    for (const [x, y, z, c, p] of [
      [260, 320, 400, 0xfff7ec, 2.5],
      [-180, -240, 225, 0xffdfcb, 2.1],
      [50, -260, 30, 0xcadfff, 1.1],
    ]) {
      const l = new THREE.DirectionalLight(c, p);
      l.position.set(x, y, z);
      scene.add(l);
    }
    const canvas = renderer.domElement;
    box.append(canvas);
    canvas.tabIndex = 0;
    function distance() {
      const [[x, y], [x2, y2]] = [...pointers.values()];
      return Math.hypot(x - x2, y - y2);
    }
    let dragged = 0;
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
        d = pointers.size === 2 ? distance() : 0;
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      dragged += Math.hypot(dx, dy);
      if (d > 0) scale *= distance() / d;
      else if (pointers.size === 1) {
        yaw += dx * 0.009;
        pitch += dy * 0.009;
      }
      schedule();
    };
    canvas.onpointerup = (e) => {
      pointers.delete(e.pointerId);
      if (dragged > 5 || !ready) return;
      const rect = canvas.getBoundingClientRect();
      const ray = new THREE.Raycaster();
      ray.setFromCamera(
        new THREE.Vector2(
          (2 * (e.clientX - rect.left)) / rect.width - 1,
          1 - (2 * (e.clientY - rect.top)) / rect.height,
        ),
        camera,
      );
      const next = ray.intersectObjects(
        models.get(kind).children.filter((m) => m.visible),
        false,
      )[0]?.object;
      hit = hit === next ? null : next;
      schedule();
    };
    canvas.onpointercancel = canvas.onlostpointercapture = (e) => pointers.delete(e.pointerId);
    canvas.onwheel = (e) => {
      e.preventDefault();
      scale *= Math.exp(-0.001 * e.deltaY);
      schedule();
    };
    canvas.onkeydown = (e) => {
      const dir = { ArrowLeft: [0.14, 0], ArrowRight: [-0.14, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[
        e.key
      ];
      if (!dir) return;
      e.preventDefault();
      yaw += dir[0];
      pitch += dir[1];
      schedule();
    };
    new ResizeObserver(schedule).observe(box);
  }
  function schedule() {
    cancelAnimationFrame(renderRequest);
    renderRequest = requestAnimationFrame(draw);
  }
  function draw() {
    if (!ready || !dialog.open) return;
    const w = box.clientWidth,
      h = box.clientHeight,
      d = +spread.value / 100,
      rift = kind === 'rift';
    if (!w || !h) return;
    scale = Math.max(0.55, Math.min(3.8, scale));
    pitch = Math.max(-1.49, Math.min(1.49, pitch));
    if (
      renderer.domElement.height !== Math.floor(h * renderer.getPixelRatio()) ||
      renderer.domElement.width !== Math.floor(w * renderer.getPixelRatio())
    )
      renderer.setSize(w, h, false);
    const span =
      (rift
        ? Math.max(308 + d * 116, ((221 + d * 144) * w) / h)
        : Math.max(214 + d * 205, ((192 + d * 102) * w) / h)) / scale;
    camera.left = -span / 2;
    camera.right = span / 2;
    camera.top = (span * h) / w / 2;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    const focus = rift ? new THREE.Vector3(-9, 0, 32 + d * 39) : new THREE.Vector3(0, -6 * d, 0);
    camera.position
      .set(Math.sin(yaw) * Math.cos(pitch), Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch))
      .multiplyScalar(750)
      .add(focus);
    camera.lookAt(focus);
    for (const ob of models.get(kind).children) {
      const { dir, group, high, mat, clay } = ob.userData;
      ob.visible = !(kind === 'echo' && group === 'wires' && d > 0);
      ob.material = ob === hit ? high : gray ? clay : mat;
      ob.position.fromArray(dir).multiplyScalar(d);
    }
    $('partName').textContent = hit?.visible ? hit.name : '';
    $('spreadValue').textContent = spread.value + '%';
    $('clay').setAttribute('aria-pressed', gray);
    renderer.render(scene, camera);
  }
  function home() {
    hit = null;
    scale = 1;
    gray = false;
    spread.value = 0;
    pitch = 0.36;
    yaw = kind === 'rift' ? 0.68 : -0.59;
    schedule();
  }
  async function open(type) {
    const id = ++version;
    kind = type;
    ready = false;
    hit = null;
    stopReplay();
    plot();
    $('viewerName').textContent = kind === 'rift' ? 'RIFT C4' : 'ECHO';
    $('partName').textContent = '';
    loader.className = '';
    loader.textContent = t('正在载入装配模型…', 'Loading assembly…');
    loader.hidden = false;
    $('fallback').hidden = true;
    box.querySelector('.tip').hidden = true;
    if (renderer) renderer.domElement.hidden = true;
    for (const el of document.querySelectorAll('.viewer-bar *')) el.disabled = true;
    $('spreadValue').textContent = '0%';
    spread.value = 0;
    $('clay').setAttribute('aria-pressed', 'false');
    dialog.showModal();
    try {
      if (!window.THREE) await script('three.min');
      if (!renderer) init();
      renderer.domElement.hidden = true;
      if (!models.has(type)) {
        if (!window.meshData[type]) await script(type + '-mesh');
        if (id !== version) return;
        const obj = await decode(type);
        if (id !== version) return;
        models.set(type, obj);
        scene.add(obj);
      }
      if (id !== version) return;
      for (const [key, model] of models) model.visible = key === kind;
      loader.hidden = true;
      renderer.domElement.hidden = false;
      box.querySelector('.tip').hidden = false;
      label(renderer.domElement, t('三维装配模型，使用方向键旋转', '3D assembly. Use arrow keys to rotate.'));
      for (const el of document.querySelectorAll('.viewer-bar *')) el.disabled = false;
      ready = true;
      home();
    } catch (e) {
      if (id !== version) return;
      loader.className = 'fallback';
      loader.textContent = t(
        '当前环境不支持交互模型，显示分解图。',
        'Interactive view unavailable. Showing the exploded render.',
      );
      if (renderer) renderer.domElement.hidden = true;
      $('fallback').src = type === 'rift' ? 'assets/exploded.webp' : 'assets/split.webp';
      $('fallback').hidden = false;
    }
  }
  all('[data-view]').forEach(
    (b) => (b.onclick = () => open(b.dataset.view === 'current' ? hero.dataset.product : b.dataset.view)),
  );
  spread.oninput = () => {
    hit = null;
    schedule();
  };
  $('reset').onclick = home;
  $('clay').onclick = () => {
    gray = !gray;
    schedule();
  };
  $('dismiss').onclick = () => dialog.close();
  dialog.addEventListener('close', () => {
    version++;
    ready = false;
    pointers.clear();
  });
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dialog.close();
  });
})();
