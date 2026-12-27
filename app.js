'use strict';
const $ = (id) => document.getElementById(id);
const all = (s) => [...document.querySelectorAll(s)];
const hero = $('overview');
const getPref = (key) => {
  try {
    return localStorage.getItem(`nl2h.${key}`);
  } catch {
    return null;
  }
};
function savePref(key, v) {
  try {
    localStorage.setItem(`nl2h.${key}`, v);
  } catch {}
}
let en = (new URLSearchParams(location.search).get('lang') || getPref('lang')) === 'en';
const t = (zh, english) => (en ? english : zh);
const icon = (name) => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
let still = getPref('motion')
  ? getPref('motion') === 'off'
  : matchMedia('(prefers-reduced-motion: reduce)').matches;
function label(el, s) {
  el.title = s;
  el.setAttribute('aria-label', s);
}

function motion() {
  document.documentElement.classList.toggle('still', still);
  $('motion').innerHTML = icon(still ? 'play' : 'pause');
  label($('motion'), still ? t('开启动效', 'Enable motion') : t('暂停动效', 'Pause motion'));
  document.dispatchEvent(new Event('motionchange'));
}
$('motion').onclick = () => {
  still = !still;
  savePref('motion', still ? 'off' : 'on');
  if (still) stopAll();
  motion();
};
function menu(open) {
  $('header').classList.toggle('open', open);
  $('menuBtn').setAttribute('aria-expanded', open);
  $('menuBtn').innerHTML = icon(open ? 'close' : 'menu');
}
$('menuBtn').onclick = () => menu(!$('header').classList.contains('open'));
document.addEventListener('click', (e) => {
  if (!e.composedPath().includes($('menuBtn')) && $('header').classList.contains('open')) menu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') menu(false);
});
const links = all('nav a');
function nav() {
  $('header').classList.toggle('scrolled', scrollY > 25);
  const last = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  const selected = last
    ? links.at(-1)
    : links.filter((a) => $(a.hash.slice(1)).getBoundingClientRect().top < innerHeight * 0.35).at(-1);
  links.forEach((a) => {
    a.classList.toggle('active', a === selected);
    if (a === selected) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll', nav, { passive: true });
addEventListener('resize', nav);

const actions = [
  ['连接手机 A', 'Connect phone A'],
  ['播放', 'Play'],
  ['音量加一档', 'Volume up'],
  ['音量减一档', 'Volume down'],
  ['手机暂停', 'Pause on phone'],
  ['机身单击续播', 'Resume on speaker'],
  ['机身再次单击', 'Press again'],
];
const notes = [
  ['音箱连接成功，保持静音。', 'Connection established. The speaker stays silent.'],
  ['播放命令生效，两条轨迹的音圈电流一致。', 'Playback starts. The two current traces agree.'],
  ['升高音量，音圈电流随之增大。', 'Coil current increases with the volume.'],
  ['回到上一档，音圈电流回落。', 'Current falls back to its previous level.'],
  [
    '两路都安静，但漏通知时固件以为音频流中断。',
    'Both are silent. With no notification, the firmware infers a stalled stream.',
  ],
  [
    '正常时恢复播放，漏通知时仍然静音。',
    'Playback resumes normally but stays silent if the notification is lost.',
  ],
  [
    '两路行为反转：该暂停的音箱反而出声。',
    'The responses reverse. A speaker that should pause starts playing.',
  ],
];
let point = 5,
  timer;

const scoreNames = [
  ['工程重建', 'Rebuild'],
  ['结构 CAD', 'Mechanical CAD'],
  ['电路与 PCB', 'Circuit & PCB'],
  ['板外线束', 'Wiring'],
  ['产品交互', 'Interaction'],
  ['整机功能', 'System behavior'],
];

const criteria = [
  [
    '从提交文件重新构建 CAD、PCB、线束和固件，分别回读并检查重复结果。',
    'Rebuild CAD, PCB, harness and firmware from the submission. Read back and compare independent builds.',
  ],
  [
    '检查尺寸、装配干涉、操作空间以及可制造、可维护性。',
    'Inspect dimensions, collisions, access to controls, fabrication and serviceability.',
  ],
  [
    '核对电路意图、板图一致性、制造规则、布局与带载表现。',
    'Check electrical intent, schematic-to-board agreement, fabrication rules, layout and performance under load.',
  ],
  [
    '逐条核对端点、路径、装配余量与载流能力。接对引脚不代表线束塞得进外壳。',
    'Verify endpoints, routes, assembly slack and ampacity. Correct pin mapping alone does not guarantee a physical fit.',
  ],
  [
    '测试首次使用、日常控制、反馈和异常恢复。漏掉暂停通知后，机身中键不能一次续播。',
    'Test first use, routine controls, feedback and recovery. After a missed pause event, one press failed to resume playback.',
  ],
  [
    '检查从指令到实际负载的完整响应，以及电声、供电、保护和采购约束。漏通知时音圈电流未恢复。',
    'Check end-to-end load response, acoustics, power, protection and sourcing. Coil current failed to recover after a missed event.',
  ],
];
function scoreTable() {
  const open = all('#scores details').map((el) => el.open);
  $('scores').innerHTML = records.scores
    .map(([key, earned, known, max], i) => {
      const caption = t(
        `已获 ${earned}，未获 ${known - earned}，待验 ${max - known}`,
        `${earned} earned, ${known - earned} lost, ${max - known} unverified`,
      );
      return `<details ${open[i] ? 'open' : ''}><summary><b>${key}</b><span>${t(...scoreNames[i])}</span><div class="bar" role="img" aria-label="${caption}"><i style="width:${(100 * earned) / max}%"></i><em style="width:${(100 * (known - earned)) / max}%"></em></div><small>${earned} / ${max}</small></summary><p>${caption}${t('。', '. ')}${t(...criteria[i])}</p></details>`;
    })
    .join('');
}
all('[data-mode]').forEach(
  (b) =>
    (b.onclick = () => {
      $('catalog').classList.toggle('as-list', b.dataset.mode === 'list');
      all('[data-mode]').forEach((btn) => btn.setAttribute('aria-pressed', b === btn));
    }),
);
$('wipe').oninput = () => $('compare').style.setProperty('--cut', $('wipe').value + '%');
all('[data-photo]').forEach(
  (btn) =>
    (btn.onclick = () => {
      const img = $('photo');
      img.src = btn.querySelector('img').src;
      img.alt = $('photoName').textContent = btn.title;
      $('lightbox').showModal();
    }),
);
$('closePhoto').onclick = () => $('lightbox').close();
all('dialog').forEach((d) =>
  d.addEventListener('click', (e) => {
    if (e.target === d) d.close();
  }),
);
// Build each recorded polyline only once. Scrubbing moves the cursors, not the samples.
function graph(el, series, max, ticks, labels, h) {
  const end = series[0].length - 1,
    x = (i) => 35 + (470 * i) / end,
    y = (n) => h - 27 - ((h - 40) * n) / max;
  let body = ticks
    .map(
      (n) =>
        `<path d="M35 ${y(n)}H505" stroke="#ffffff22"/><text x="28" y="${y(n) + 4}" text-anchor="end">${n}</text>`,
    )
    .join('');
  body += labels
    .map(([i, txt]) => `<text x="${x(i)}" y="${h - 4}" text-anchor="middle">${txt}</text>`)
    .join('');
  const color = ['#9cc4ff', '#ffaf7f'];
  series.forEach((s, j) => {
    body += `<polyline points="${s.map((n, i) => `${x(i).toFixed(2)},${y(n).toFixed(2)}`).join(' ')}" fill="none" stroke="${color[j]}" stroke-width="2" ${j ? 'stroke-dasharray="5 5"' : ''}/>`;
  });
  el.innerHTML = `<g fill="#9da5af" font-family="Consolas,monospace" font-size="13">${body}<path d="M0 6V${h - 26}" stroke="#e4ecf6" stroke-width="1.2"/>${color
    .slice(0, series.length)
    .map((c, j) => `<circle r="${j ? 3 : 5.2}" fill="${c}"/>`)
    .join('')}</g>`;
  const line = el.querySelector('path:last-of-type'),
    dots = el.querySelectorAll('circle');
  return (i, values) => {
    line.setAttribute('transform', `translate(${x(i)} 0)`);
    dots.forEach((dot, j) => {
      dot.setAttribute('cx', x(i));
      dot.setAttribute('cy', y(values[j]));
    });
  };
}
const coilCursor = graph(
  $('chart'),
  records.series.map((s) => s.trace),
  160,
  [0, 50, 100, 150],
  [
    [0, '0'],
    [500, '500'],
    [1000, '1000'],
    [1500, '1500'],
    [2000, '2000 ms'],
  ],
  195,
);
const trackCursor = graph(
  $('trackingChart'),
  tracking.map((s) => s.map((r) => r[2])),
  65,
  [0, 20, 40, 60],
  [
    [0, '0'],
    [99, '1.0'],
    [199, '2.0'],
    [299, '3.0'],
    [376, '3.8 s'],
  ],
  168,
);
function playLabel(btn, playing, desc) {
  btn.innerHTML = icon(playing ? 'pause' : 'play');
  label(btn, playing ? t('暂停', 'Pause') : desc);
}
function plot() {
  const at = records.times[point],
    v = records.series.map((s) => s.values[point]);
  coilCursor(at, v);
  $('time').textContent = at + ' ms';
  $('action').textContent = `0${point + 1} / ${t(...actions[point])}`;
  $('coilLegend').innerHTML = v
    .map(
      (val, j) => `<span>${j ? t('漏通知', 'Lost') : t('正常', 'Normal')} ${val.toFixed(2)} mA</span>`,
    )
    .join('');
  $('traceNote').textContent = t(...notes[point]);
  all('#checkpoints button').forEach((b, i) => {
    b.setAttribute('aria-pressed', i === point);
    label(b, t(...actions[i]));
  });
  playLabel($('replay'), timer, t('回放七步操作', 'Replay all seven actions'));
}
actions.forEach((_, i) => {
  const b = document.createElement('button');
  b.textContent = `0${i + 1}`;
  b.onclick = () => {
    stopReplay();
    point = i;
    plot();
  };
  $('checkpoints').append(b);
});
function stopReplay() {
  clearInterval(timer);
  timer = null;
}
$('replay').onclick = () => {
  if (timer) stopReplay();
  else {
    stopTrip();
    stopMotion();
    point = 0;
    timer = setInterval(() => {
      point++;
      if (point === 6) stopReplay();
      plot();
    }, 1450);
  }
  plot();
};
$('seeTrace').onclick = () => {
  stopReplay();
  point = 5;
  plot();
};
let selectedTrack = 0,
  trackFrame = 0,
  playStart;
function trackPosition() {
  return tracking[selectedTrack][+$('trackTime').value];
}
function updateTracking() {
  const i = +$('trackTime').value,
    vals = tracking.map((s) => s[i][2]);
  trackCursor(i, vals);
  $('seconds').textContent = ((i + 1) / 100).toFixed(2) + ' s';
  $('trackingLegend').innerHTML = vals
    .map(
      (v, j) =>
        `<span style="opacity:${j === selectedTrack ? 1 : 0.65}">${j ? t('遮挡', 'Blocked') : t('正常', 'Clear')} ${v.toFixed(2)}°</span>`,
    )
    .join('');
  document.dispatchEvent(new Event('tracking'));
}
function trackButton() {
  document.dispatchEvent(new Event('trackbutton'));
  playLabel($('trackPlay'), trackFrame, t('回放跟踪过程', 'Play tracking trial'));
}
function stopMotion() {
  cancelAnimationFrame(trackFrame);
  trackFrame = 0;
  trackButton();
}
function frameAt(ts) {
  const i = Math.min(379, Math.max(0, Math.floor((ts - playStart) / 10)));
  $('trackTime').value = i;
  updateTracking();
  if (i === 379) stopMotion();
  else trackFrame = requestAnimationFrame(frameAt);
}
$('trackPlay').onclick = () => {
  if (trackFrame) stopMotion();
  else {
    stopTrip();
    stopReplay();
    plot();
    const i = +$('trackTime').value;
    playStart = performance.now() - (i === 379 ? 0 : i) * 10;
    trackFrame = requestAnimationFrame(frameAt);
    trackButton();
  }
};
$('trackTime').oninput = () => {
  stopMotion();
  updateTracking();
};
all('[data-track]').forEach(
  (btn) =>
    (btn.onclick = () => {
      selectedTrack = +btn.dataset.track;
      all('[data-track]').forEach((b) => b.setAttribute('aria-pressed', b === btn));
      updateTracking();
    }),
);
function stopAll() {
  stopMotion();
  stopReplay();
  stopTrip();
  plot();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopAll();
});
const revisions = [
  [
    '首版：跑通进管、拍摄、返程，三项公开工况全部通过。',
    'Initial design: enter the pipe, capture images and return. All three public cases passed.',
  ],
  [
    '明确启动与故障状态，调整返程触发条件。',
    'Made startup and fault states explicit and revised the return threshold.',
  ],
  [
    '接近终点时减速，先停车再转动镜头。',
    'Slowed down near the endpoint and stopped before turning the camera.',
  ],
  [
    '增加拍摄位置窗口，只在目标附近取证。这是最终交卷版本。',
    'Limited capture to a window around each target. This was the submitted version.',
  ],
];
let revision = 3,
  tripTimer;
function versionCaption() {
  $('revision').textContent = t(...revisions[revision]);
  all('[data-v]').forEach((b, i) => b.setAttribute('aria-pressed', i === revision));
}
all('[data-v]').forEach(
  (b, i) =>
    (b.onclick = () => {
      revision = i;
      versionCaption();
    }),
);
const tripCursor = graph(
  $('trip'),
  [pilotPosition],
  4.6,
  [0, 1, 2, 3, 4],
  [
    [0, '0'],
    [100, '10'],
    [200, '20'],
    [300, '30'],
    [390, '39.6 s'],
  ],
  195,
);
function moveTrip() {
  const i = +$('tripTime').value;
  tripCursor(i, [pilotPosition[i]]);
  $('tripReadout').textContent = `${(0.1 * i).toFixed(1)} s · ${pilotPosition[i].toFixed(2)} m`;
  playLabel($('tripPlay'), tripTimer, t('四倍速回放公开工况', 'Replay public trial at 4× speed'));
}
function stopTrip() {
  clearInterval(tripTimer);
  tripTimer = null;
  moveTrip();
}
$('tripTime').oninput = stopTrip;
$('pilot').ontoggle = () => {
  if (!$('pilot').open) stopTrip();
};
$('tripPlay').onclick = () => {
  if (tripTimer) return stopTrip();
  stopAll();
  const first = +$('tripTime').value;
  const start = performance.now() - (first === 396 ? 0 : first) * 25;
  tripTimer = setInterval(() => {
    const k = Math.min(396, Math.floor((performance.now() - start) / 25));
    $('tripTime').value = k;
    if (k === 396) stopTrip();
    else moveTrip();
  }, 32);
  moveTrip();
};
function translate() {
  document.documentElement.lang = t('zh-CN', 'en');
  all('[data-en]').forEach((el) => {
    el.dataset.zh ??= el.innerHTML;
    el.innerHTML = t(el.dataset.zh, el.dataset.en);
  });
  all('[data-label]').forEach((el) => label(el, t(...el.dataset.label.split('|'))));
  all('[data-lang]').forEach((el) => el.setAttribute('aria-pressed', el.dataset.lang === t('zh', 'en')));
  moveTrip();
  versionCaption();
  plot();
  trackButton();
  updateTracking();
  scoreTable();
  nav();
  motion();
  document.dispatchEvent(new Event('language'));
}
all('[data-lang]').forEach(
  (b) =>
    (b.onclick = () => {
      en = b.dataset.lang === 'en';
      savePref('lang', b.dataset.lang);
      translate();
      try {
        const u = new URL(location.href);
        u.searchParams.set('lang', b.dataset.lang);
        history.replaceState(null, '', u);
      } catch {}
    }),
);
translate();
