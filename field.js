// The distant dust and the wave surface are cached. Only the drifting embers repaint.
(() => {
  const canvas = $('field'),
    ctx = canvas.getContext('2d'),
    stage = document.querySelector('.stage');
  const sky = document.createElement('canvas'),
    ink = sky.getContext('2d');
  let w,
    h,
    ratio,
    mobile,
    cycle,
    visible = true,
    last = 0,
    tick = 0,
    seeds = [],
    horizon,
    frame;
  function random() {
    cycle = (Math.imul(cycle, 1664525) + 1013904223) >>> 0;
    return cycle / 4294967296;
  }
  const gauss = () => random() + random() + random() + random() - 2;
  function mist(c, x, y, rx, ry, col, angle = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(rx, ry);
    const haze = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    haze.addColorStop(0, col);
    haze.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = haze;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  const path = (x, z) =>
    mobile
      ? horizon + h * (0.063 * Math.sin(x * 4.6 - 1.3 + z * 0.6) - 0.1 * x + 0.055 * z)
      : horizon +
        h *
          (0.078 * Math.sin(x * 6.05 - 1.36 + z * 0.75) +
            0.072 * Math.sin(x * 3.8 + 0.25) -
            0.12 * x +
            0.04 * z);
  function drawSky() {
    cycle = 190810;
    seeds = [];
    w = hero.clientWidth;
    h = hero.clientHeight;
    mobile = w <= 900;
    ratio = Math.min(2, devicePixelRatio, 2350 / w);
    canvas.width = sky.width = Math.round(w * ratio);
    canvas.height = sky.height = Math.round(h * ratio);
    for (const c of [ctx, ink]) c.setTransform(ratio, 0, 0, ratio, 0, 0);
    horizon = h * (mobile ? 0.74 : 0.702);
    ink.globalCompositeOperation = 'lighter';
    // Soft copper haze, dust, and tiny distant lights.
    mist(ink, w * 0.81, h * (mobile ? 0.74 : 0.59), w * 0.43, h * 0.3, '#f565203b', -0.31);
    mist(ink, w * 0.6, h * (mobile ? 0.76 : 0.68), w * 0.29, h * 0.14, '#ff692523', -0.23);
    mist(ink, w * 0.55, h * 0.36, w * 0.33, h * 0.36, '#6576a40c');
    for (let i = 0; i < (mobile ? 2400 : 5600); i++) {
      const x = random(),
        y = random(),
        s = 0.21 + random() ** 5 * 1.22;
      const a = Math.min(1, (mobile ? y : x) * 1.32) * (0.11 + random() * 0.56);
      ink.fillStyle = random() < 0.53 ? '#ff8a56' : '#cbddff';
      ink.globalAlpha = a;
      ink.fillRect(x * w, y * h, s, s);
      if (s > 1.35) mist(ink, x * w, y * h, 4, 4, '#ff90536a');
    }
    ink.globalAlpha = 1;
    // Fine filament ribbons, each with a separate point distribution.
    for (let i = 0; i < 62; i++) {
      const z = (i / 62 - 0.5) * 2.1,
        accent = i === 17 || i === 36 || i === 41;
      ink.beginPath();
      for (let a = 0; a <= 320; a++) {
        const x = a / 320,
          y = path(x, z) + Math.sin(x * 10 + i * 0.05) * h * 0.012;
        if (a === 0) ink.moveTo(0, y);
        else ink.lineTo(x * w, y);
      }
      ink.lineWidth = accent ? 0.86 : 0.42;
      ink.strokeStyle = accent ? '#ff713e66' : '#f1673c21';
      ink.stroke();
    }
    for (let i = 0; i < (mobile ? 14500 : 33000); i++) {
      const x = random(),
        z = gauss(),
        y = path(x, z) + gauss() * (random() ** 4 * h * 0.145 + 2.5),
        s = 0.27 + random() ** 6 * 1.37;
      ink.globalAlpha = (0.12 + 0.76 * random()) * (0.47 + x * 0.53);
      ink.fillStyle = random() < 0.18 ? '#ffbd80' : '#ff6127';
      ink.fillRect(x * w, y, s * (1 + random() * 0.8), s);
      if (s > 1.5 && random() > 0.76) mist(ink, x * w, y, 6, 4, '#fa491a8a');
    }
    // Perspective grid of points beneath the CAD object.
    const cx = mobile ? 0.5 : 0.73;
    for (let j = 1; j < 62; j++) {
      const f = j / 61,
        pointY = h * ((mobile ? 0.75 : 0.57) + f * f * (mobile ? 0.25 : 0.43));
      const gap = 3 + f * f * 30;
      for (let i = -160; i <= 160; i++) {
        let x = w * cx + gap * (i + 0.4);
        if (x < 0 || x > w) continue;
        const strength = Math.exp(-(((x / w - cx) / (mobile ? 0.63 : 0.385)) ** 2)) * Math.sin(f * Math.PI);
        ink.globalAlpha = strength * (0.12 + random() * 0.62);
        ink.fillStyle = random() < 0.55 ? '#ee773e' : '#bac4d4';
        ink.fillRect(x, pointY, 1 + f * f * 1.3, 0.44 + f * f);
      }
    }
    ink.globalAlpha = 1;
    ink.globalCompositeOperation = 'destination-in';
    const fade = ink.createLinearGradient(0, 0, mobile ? 0 : w, mobile ? h : 0);
    (mobile
      ? [
          [0, 0.32],
          [0.45, 0.19],
          [0.61, 1],
          [1, 0.72],
        ]
      : [
          [0, 0.78],
          [0.1, 0.53],
          [0.31, 0.44],
          [0.48, 0.9],
          [0.65, 1],
          [1, 1],
        ]
    ).forEach(([x, a]) => fade.addColorStop(x, `rgba(0,0,0,${a})`));
    ink.fillStyle = fade;
    ink.fillRect(0, 0, w, h);
    ink.globalCompositeOperation = 'source-over';
    for (let n = 0; n < (mobile ? 100 : 245); n++) {
      let x = random(),
        y = random() < 0.67 ? path(x, gauss()) + gauss() * 0.24 * h : random() * h;
      seeds.push([x * w, y, random() * 6.28, 0.3 + random() ** 2 * 1.65, random() * 0.9 + 0.2]);
    }
    paint();
  }
  function paint() {
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(sky, 0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    for (const [px, py, p, size, speed] of seeds) {
      const x = px + Math.sin(p + tick * 0.24 * speed) * 31,
        y = py + Math.cos(p * 1.6 + tick * 0.42 * speed) * 23;
      ctx.globalAlpha =
        (0.55 + 0.42 * Math.sin(p + tick * speed)) *
        (mobile ? Math.min(1, (py / h) * 1.22) : 0.17 + (0.83 * px) / w);
      ctx.fillStyle = p < 4.9 ? '#ff9655' : '#fff3e3';
      ctx.fillRect(x, y, size * 0.96, size);
      if (size > 1.38) mist(ctx, x, y, 4.8 * size, 4.8 * size, '#ff590c70');
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
  function update(now) {
    if (!visible || still || document.hidden || $('viewer').open) return;
    if (now - last > 33) {
      tick += Math.min(75, now - last) * 0.001;
      last = now;
      paint();
    }
    frame = requestAnimationFrame(update);
  }
  function run() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  }
  hero.addEventListener('pointermove', (e) => {
    if (still || mobile || e.pointerType !== 'mouse') return;
    stage.style.setProperty('--dx', `${(e.clientX / w - 0.5) * 14}px`);
    stage.style.setProperty('--dy', `${(e.clientY / h - 0.5) * 10}px`);
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  }).observe(hero);
  document.addEventListener('motionchange', run);
  document.addEventListener('visibilitychange', run);
  $('viewer').addEventListener('close', run);
  let timer;
  addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(drawSky, 160);
  });
  drawSky();
  run();
})();
