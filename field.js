// Decorative orbital dust and engraved angle ticks. These are not sensor data.
(() => {
  const shell = $('scanner'),
    canvas = $('field'),
    ctx = canvas.getContext('2d');
  const stars = Array.from({ length: 1900 }, () => [
    Math.random() * Math.PI * 2,
    Math.random(),
    Math.random(),
    Math.random(),
  ]);
  let w,
    h,
    raf = 0,
    visible = true,
    last = 0,
    moveX = 0,
    moveY = 0,
    targetX = 0,
    targetY = 0;
  function render(ms = 0) {
    raf = 0;
    if (!visible) return;
    if (!still) {
      raf = requestAnimationFrame(render);
      if (ms - last < 33 && ms > 0) return;
      last = ms;
    }
    const time = still ? 0 : ms * 0.0001;
    moveX = still ? 0 : moveX + (targetX - moveX) * 0.08;
    moveY = still ? 0 : moveY + (targetY - moveY) * 0.08;
    $('heroShot').style.transform =
      `translate(${moveX * 9}px,${moveY * 6 + (still ? 0 : Math.sin(time * 7) * 3)}px) rotate(${moveX * 1.4}deg)`;
    const r = Math.min(h * 0.417, w * 0.375);
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w * 0.51 - moveX * 6, h * 0.46 - moveY * 4);
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(180,208,246,.18)';
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 180; i++) {
      const a = (i * Math.PI) / 90 + time * 0.15;
      let u = r + (i % 15 ? (i % 5 ? 3 : 6) : 12);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r + 1), Math.sin(a) * (r + 1));
      ctx.lineTo(Math.cos(a) * u, Math.sin(a) * u);
      ctx.strokeStyle = i % 15 ? '#cfddff42' : '#e4eeffae';
      ctx.stroke();
    }
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate((i - 1) * 0.86 + time * 0.12);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.39, r * (0.5 + 0.13 * i), 0, 0, Math.PI * 2);
      ctx.strokeStyle = i === 1 ? '#fda26f45' : '#a6caff38';
      ctx.stroke();
      ctx.restore();
    }
    for (const [a, k, j, q] of stars) {
      const b = a + time * (0.3 + k * 0.45),
        dist = r * (0.64 + j * 0.98),
        x = Math.cos(b) * dist * 1.1,
        y = Math.sin(b) * dist * (0.34 + 0.7 * q);
      const size = k > 0.97 ? 2 : 1;
      ctx.fillStyle = k > 0.94 ? '#ffab6d' : '#afd0ff';
      ctx.globalAlpha =
        (0.09 + 0.73 * k * k) *
        (0.75 + 0.25 * Math.cos(time * 10 + a * 20)) *
        Math.max(0, Math.min(1, (w / 2 - Math.abs(x)) / 60));
      ctx.fillRect(x, y, size, size);
    }
    ctx.restore();
  }
  function refresh() {
    cancelAnimationFrame(raf);
    const d = Math.min(devicePixelRatio, 2);
    w = shell.clientWidth;
    h = shell.clientHeight;
    canvas.width = w * d;
    canvas.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    render();
  }
  document.addEventListener('motionchange', refresh);
  new ResizeObserver(refresh).observe(shell);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    refresh();
  }).observe(shell);
  shell.onpointermove = (e) => {
    let rect = shell.getBoundingClientRect();
    targetX = ((e.clientX - rect.left) / w) * 2 - 1;
    targetY = ((e.clientY - rect.top) / h) * 2 - 1;
  };
  shell.onpointerleave = () => {
    targetX = targetY = 0;
  };
  for (const b of all('[data-shot]'))
    b.onclick = () => {
      shell.classList.toggle('rig', b.dataset.shot === 'fixture');
      all('[data-shot]').forEach((el) => el.setAttribute('aria-pressed', b === el));
    };
})();
