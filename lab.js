// Public, resampled telemetry; the scoring program and private scenarios stay off-site.
(() => {
  $('arcPoints').textContent = arcData.points;
  $('arcPct').textContent = arcData.pass.pct;
  const reasons = [
    [
      '两次重建得到一致的轨迹摘要。还缺整机物料清单和端口的装配位置。',
      'Two builds produced identical trace digests. The full parts list and mounted port poses are missing.',
    ],
    [
      '横装台架通过初始干涉检查。竖装发生碰撞，且未交付可供外观评审的成品外壳。',
      'Horizontal fit passed. The portrait load intersects the cradle. No finished enclosure was submitted for industrial design review.',
    ],
    [
      '原理图、板图与采样一致。还需验证铜损、温升与实际开关波形。',
      'Schematics, board and sensing agree. Copper loss, temperature rise and switching waveforms remain open.',
    ],
    [
      '端口表和断线对照有效，但没有可装配的跨轴线束。',
      'Mapped ports and disconnection controls worked. Physical cross-axis wiring was not supplied.',
    ],
    [
      '模式、回中与故障码在控制器上生效，尚未验证实际屏幕、触觉与掉电恢复。',
      'Mode changes, centering and fault codes worked at controller level. Physical feedback and power cycling are unverified.',
    ],
    [
      '双负载锁定与跟随表现良好，但无法安全停驱，竖装复测也被结构冲突阻断。',
      'Both loads stabilized and followed the grip. Shutdown was unsafe, and interference blocked a real remount test.',
    ],
  ];
  const options = $('arcCase'),
    seek = $('arcTime'),
    play = $('arcPlay'),
    plotEl = $('arcPlot');
  const outcomes = {
    PASS: ['通过', 'Pass'],
    FAIL: ['失败', 'Fail'],
    INVALID: ['未激发', 'No trigger'],
    CONTROL: ['负对照', 'Control'],
  };
  const desc = {
    contact: [
      '在 0.947 秒碰到挡块，1.036 秒停驱。电流归零后镜头仍在转动。',
      'Contact at 0.947 s, shutdown at 1.036 s. The lens kept rotating after the current went to zero.',
    ],
    orientation90: [
      '将同一负载旋转 90°，光轴仍然稳定，但实体与橙色托架重叠 12,672 mm³。回放的是理想关节模型。',
      'After a 90° rotation, stabilization still worked in the ideal joint model. The solid load and orange cradle overlap by 12,672 mm³.',
    ],
    sleep: [
      '没有故障报警，但关机时也会失去支撑。重新开机回正，不能抵消中间的下坠。',
      'No fault was logged. The camera dropped when the drive went to sleep, even though it recentered on wake.',
    ],
    weak_pack: [
      '最低电压 9.423 V，高于 9.3 V，未能激发欠压保护，不计入通过率。',
      'The bus stayed above 9.3 V. This run did not trigger undervoltage and is excluded from the pass rate.',
    ],
    phase_unplug: [
      '主动断开 J3，有控制指令但航向电流为零。用于验证因果关系，不计入产品通过率。',
      'Disconnecting J3 left a command but no yaw current. This control is excluded from product runs.',
    ],
    mode_unplug: [
      '断开 MODE 按键后，同样转动 24°，镜头仍然锁定。该对照不计入产品通过率。',
      'With MODE disconnected, the same 24° input left the lens locked. This is a control, not a product run.',
    ],
    pf: [
      '手柄转过 24°，镜头末段航向为 24.04°，俯仰和横滚保持锁定。',
      'A 24° grip pan produced a 24.04° final heading while pitch and roll stayed locked.',
    ],
    ab_pause: [
      '两点间的有效运镜时间为 15 秒，暂停时航向极差 0.052°。只检测录制请求，没有实际录像。',
      'The move took 15 active seconds. Paused yaw spanned 0.052°. Recording requests were tested, not video capture.',
    ],
    latch: [
      '未扣紧时拒绝启动，模拟扣紧并按下确认后才允许电机运行。',
      'Start was inhibited until the simulated latch closed and the user confirmed.',
    ],
    record_cancel: [
      '取消运镜后回中，随后单独切换录制请求。',
      'The gimbal recentered after cancellation, then toggled the recording request.',
    ],
    trigger: [
      '长按时保持姿态，松开后双击回中。',
      'Hold the trigger to lock the view, then release and double-tap to recenter.',
    ],
  };
  let current = arcData.cases.find((c) => c.id === 'contact'),
    frame = 0,
    start = 0,
    axis = 2;
  const labels = [
    null,
    ['航向', 'Yaw'],
    ['俯仰', 'Pitch'],
    ['横滚', 'Roll'],
    null,
    null,
    null,
    null,
    null,
    null,
    ['航向电流', 'Yaw current'],
  ];
  const units = (i) => (i === 10 ? ' A' : '°');
  const at = () => current.rows[+seek.value];
  const X = (time) => 42 + (time / current.rows.at(-1)[0]) * 428;
  function chart() {
    let rows = current.rows,
      vals = rows.map((row) => row[axis]),
      low = Math.min(0, ...vals),
      high = Math.max(0, ...vals),
      pad = Math.max((high - low) * 0.12, axis === 10 ? 0.01 : 0.002);
    high += pad;
    low -= pad;
    const Y = (n) => 14 + 133 * (1 - (n - low) / (high - low));
    let text = '';
    for (let j = 0; j < 4; j++) {
      const v = low + ((high - low) * j) / 3,
        y = Y(v);
      text += `<path stroke="#ffffff21" d="M42 ${y}h428"/><text x="35" y="${y + 4}" text-anchor="end">${v.toFixed(high - low > 6 ? 0 : 2)}</text>`;
      const time = (rows.at(-1)[0] * j) / 3;
      text += `<text x="${X(time)}" y="170" text-anchor="${j === 0 ? 'start' : j === 3 ? 'end' : 'middle'}">${time.toFixed(1)}s</text>`;
    }
    if (current.event) {
      const x = X(current.event);
      text += `<rect x="${x}" y="12" width="${470 - x}" height="135" fill="#fd9c5b10"/><path d="M${x} 10v137" stroke="#ffac7f" stroke-dasharray="4 4"/><text x="${x + 6}" y="24" style="fill:#ffb791">${t('停驱', 'Off')} ${current.event.toFixed(3)}s</text>`;
    }
    text += `<polyline points="${rows.map((r) => X(r[0]).toFixed(2) + ',' + Y(r[axis]).toFixed(2)).join(' ')}" fill="none" stroke="#9cc4ff" stroke-width="1.9"/><path id="plumb" stroke="#f5faff" d="M0 10V148"/><circle id="datum" r="4.5" fill="#fff"/>`;
    plotEl.innerHTML = text;
    plotEl._y = Y;
  }
  function sync() {
    const row = at();
    window.arcPose = { row, id: current.id };
    const x = X(row[0]);
    $('plumb').setAttribute('transform', `translate(${x} 0)`);
    $('datum').setAttribute('cx', x);
    $('datum').setAttribute('cy', plotEl._y(row[axis]));
    for (const el of all('#liveValues b')) {
      const i = +el.dataset.i;
      el.textContent = row[i].toFixed(i === 10 ? 3 : 2) + units(i);
    }
    $('arcClock').textContent = row[0].toFixed(3) + ' s';
    document.dispatchEvent(new Event('arcpose'));
  }
  function buttons() {
    document.dispatchEvent(new CustomEvent('arcbutton', { detail: Boolean(frame) }));
    playLabel(play, frame, t('播放台架仿真', 'Play simulation'));
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    buttons();
  }
  function ui() {
    options.innerHTML = '';
    for (const c of arcData.cases) {
      const prefix = String(options.length + 1).padStart(2, '0');
      options.add(new Option(prefix + '  ' + t(...c.label), c.id));
    }
    options.value = current.id;
    const s = current.status;
    let note =
      desc[current.id] ||
      (s === 'PASS'
        ? [
            '原控制断言和适用的装配检查均通过。',
            'The original control checks and applicable fit checks passed.',
          ]
        : [
            '故障保护已触发，但相机没有保持原来的姿态。',
            'Protection tripped, but the load did not hold its pose.',
          ]);
    $('arcResult').textContent = t(...outcomes[s]);
    $('arcResult').className = s;
    $('arcNote').textContent =
      t(...note) +
      (current.drift !== null
        ? t(
            ` 停驱后 1 秒内最大偏转 ${current.drift.toFixed(2)}°。`,
            ` Peak drift in the next second: ${current.drift.toFixed(2)}°.`,
          )
        : '');
    for (const b of all('[data-arc]')) b.setAttribute('aria-pressed', b.dataset.arc === current.id);
    $('liveValues').innerHTML = [1, 2, 3, 10]
      .map(
        (i) =>
          `<button aria-pressed="${axis === i}" data-axis="${i}">${t(...labels[i])}<b data-i="${i}"></b></button>`,
      )
      .join('');
    for (const b of all('[data-axis]'))
      b.onclick = () => {
        axis = +b.dataset.axis;
        ui();
        $('liveValues').querySelector(`[data-axis="${axis}"]`).focus({ preventScroll: true });
      };
    chart();
    buttons();
    sync();
  }
  function choose(id) {
    stop();
    current = arcData.cases.find((c) => c.id === id);
    axis = current.event || id.includes('lock') ? 2 : 1;
    seek.max = current.rows.length - 1;
    seek.value = 0;
    ui();
  }
  function scrub(ms) {
    let i = 0,
      j = current.rows.length - 1;
    while (i < j) {
      const m = (i + j + 1) >> 1;
      if (current.rows[m][0] * 1000 <= ms) i = m;
      else j = m - 1;
    }
    seek.value = i;
    sync();
  }
  function advance(ms) {
    scrub(ms - start);
    if (+seek.value >= +seek.max) stop();
    else frame = requestAnimationFrame(advance);
  }
  play.onclick = () => {
    if (frame) return stop();
    stopMotion();
    stopReplay();
    plot();
    if (+seek.value === +seek.max) seek.value = 0;
    start = performance.now() - at()[0] * 1000;
    frame = requestAnimationFrame(advance);
    buttons();
  };
  seek.oninput = () => {
    stop();
    sync();
  };
  options.onchange = () => choose(options.value);
  plotEl.onclick = (e) => {
    stop();
    const f = ((e.offsetX / plotEl.getBoundingClientRect().width) * 480 - 42) / 428;
    scrub(Math.max(0, Math.min(1, f)) * current.rows.at(-1)[0] * 1000);
  };
  for (const b of all('[data-arc]')) b.onclick = () => choose(b.dataset.arc);
  $('seeMount').onclick = () => choose('orientation90');
  document.addEventListener('arcstop', stop);
  document.addEventListener('language', () => {
    ui();
    scoreTable('arcScores', arcData.scores, reasons);
  });
  choose('contact');
  scrub(990);
  scoreTable('arcScores', arcData.scores, reasons);
})();
