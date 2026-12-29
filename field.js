// A decorative field, independent of the product and experiment illustrations.
(() => {
  const canvas = document.getElementById('field'),
    ctx = canvas.getContext('2d'),
    shell = canvas.parentElement;
  const motion = document.getElementById('motion'),
    art = document.querySelector('.object');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let still = reduced.matches,
    visible = false,
    frame,
    width,
    height,
    time = 0,
    stamp = 0,
    x = 0,
    y = 0,
    tx = 0,
    ty = 0;
  let seed = 156;
  const rnd = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
  const dots = Array.from({ length: 590 }, () => [rnd(), rnd(), rnd(), rnd()]);
  const TAU = Math.PI * 2;
  function arc(r, from, to, color, sy = 1, tilt = 0) {
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * sy, tilt, from, to);
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  function render(now) {
    if (!still && visible && !document.hidden) {
      frame = requestAnimationFrame(render);
      if (now - stamp < 32) return;
      time += Math.min(60, now - stamp) * 0.001;
      stamp = now;
    }
    const w = width,
      h = height,
      r = Math.min(h * 0.419, w * 0.326),
      compact = w < 740;
    x = still ? 0 : x + (tx - x) * 0.12;
    y = still ? 0 : y + (ty - y) * 0.12;
    art.style.transform = `translate(${x * 6}px, ${y * 4}px) rotate(${x * 0.47}deg)`;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(0.5 * w - x * 5, 0.446 * h - y * 6);
    ctx.lineWidth = 0.88;
    const a = time * 0.046;
    arc(r, 0, TAU, '#d4e7ff2e');
    arc(r * 0.922, a + 0.4, a + 5.27, '#c7dfec1c');
    arc(r, -2.55 + a, -2.36 + a, '#e1f8ff9e');
    arc(r, 0.17 + a, 0.36 + a, '#d3fc5d99');
    for (let i = 0; i < 144; i++) {
      let angle = (i * TAU) / 144 + a;
      const c = Math.cos(angle),
        s = Math.sin(angle),
        end = r + (i % 12 === 0 ? 10 : i % 3 === 0 ? 6 : 3);
      ctx.strokeStyle = i % 12 === 0 ? '#f2faff85' : '#d4edff36';
      ctx.beginPath();
      ctx.moveTo((r + 1) * c, (r + 1) * s);
      ctx.lineTo(end * c, end * s);
      ctx.stroke();
    }
    arc(r * 1.368, -0.92, 3.38, '#c5e6f731', 0.368, -0.48 + 0.06 * Math.cos(time * 0.19));
    arc(r * 1.37, 3.51, 5.19, '#deeef81d', 0.368, -0.48 + 0.06 * Math.cos(time * 0.19));
    for (const [u, v, j, k] of dots) {
      const b = TAU * u + time * (0.018 + 0.021 * k),
        rad = r * (0.54 + v * 1.32),
        dx = rad * Math.cos(b) * 1.13,
        dy = rad * Math.sin(b) * 0.73;
      const intensity = Math.min(
        1,
        Math.max(0, 1.85 - Math.abs(dx) / r),
        Math.max(0, (h * 0.438 - Math.abs(dy)) / 65),
      );
      if (intensity <= 0) continue;
      ctx.globalAlpha = (0.16 + 0.65 * j * j) * (0.67 + 0.33 * Math.sin(time * 1.18 + u * 54)) * intensity;
      ctx.fillStyle = k > 0.908 ? '#d3ff51' : '#e0ecf4';
      const size = (j > 0.963 ? 2 : j > 0.6 ? 1.43 : 1) * (compact ? 0.8 : 1);
      ctx.fillRect(dx, dy, size, size);
    }
    // A thin wave of points trails off either side of the optics.
    for (let row = 0; row < 20; row++) {
      for (let i = -55; i <= 55; i++) {
        const u = i / 28,
          j = row / 20,
          dx = r * u,
          dy =
            r *
            (0.51 +
              0.13 * Math.sin(3.3 * u - 2.4 * j + time * 0.35) +
              0.23 * Math.sin(2 * u + j + 1.2) +
              j * 0.44);
        ctx.globalAlpha =
          Math.max(0, 1 - u * u * 0.25) *
          Math.max(0, 1 - j) *
          0.48 *
          Math.max(0, Math.min(1, (h * 0.46 - dy) / 44));
        ctx.fillStyle = '#c8dfed';
        ctx.fillRect(dx, dy, 1.18, 1.18);
      }
    }
    ctx.restore();
  }
  function refresh() {
    cancelAnimationFrame(frame);
    const dpr = Math.min(2, devicePixelRatio || 1);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stamp = 0;
    render(performance.now());
  }
  function label() {
    motion.classList.toggle('off', still);
    motion.querySelector('use').setAttribute('href', still ? '#play' : '#pause');
    const title =
      document.documentElement.lang === 'en'
        ? still
          ? 'Play particle motion'
          : 'Pause particle motion'
        : still
          ? '播放粒子动效'
          : '暂停粒子动效';
    motion.title = title;
    motion.setAttribute('aria-label', title);
  }
  motion.onclick = () => {
    still = !still;
    label();
    refresh();
  };
  reduced.onchange = (e) => {
    still = e.matches;
    label();
    refresh();
  };
  shell.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || still) return;
    const box = shell.getBoundingClientRect();
    tx = ((e.clientX - box.left) / box.width) * 2 - 1;
    ty = ((e.clientY - box.top) / box.height) * 2 - 1;
  });
  shell.onpointerleave = () => {
    tx = ty = 0;
  };
  new ResizeObserver(refresh).observe(shell);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    refresh();
  }).observe(shell);
  document.addEventListener('visibilitychange', refresh);
  document.addEventListener('languagechange', label);
  label();
})();
