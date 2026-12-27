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
function animate(el) {
  el.classList.remove('swap');
  void el.offsetWidth;
  el.classList.add('swap');
}
function motion() {
  document.documentElement.classList.toggle('still', still);
  $('motion').textContent = still ? t('开启动效', 'Enable motion') : t('暂停动效', 'Pause motion');
  document.dispatchEvent(new Event('motionchange'));
}
$('motion').onclick = () => {
  still = !still;
  savePref('motion', still ? 'off' : 'on');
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
const methods = [
  [
    ['定义产品需求', 'Specify the product'],
    [
      '把使用者的意图写成可观察的任务。例如：在手机暂停音乐后，短按一次机身中键，扬声器应当恢复出声。',
      'Turn a user need into a testable action. Pause on a phone, press the speaker button once, then check whether sound resumes.',
    ],
    'echo',
    ['使用入口与产品边界', 'Product and user controls'],
  ],
  [
    ['设计机电系统', 'Design the assembly'],
    [
      '目标是让 Agent 一起设计外壳、主板、线束和固件。接口不只要在图上对齐，连接器还要插得进，线缆也要放得下。',
      'The goal is for an agent to design the enclosure, PCB, wiring and firmware together. Connectors need physical access and cables need room, not just matching pin names.',
    ],
    'split',
    ['音箱装配分解', 'Exploded speaker assembly'],
  ],
  [
    ['运行联合仿真', 'Run coupled simulations'],
    [
      '在音箱案例中，主机运行板端应用，ngspice 求解负载。音圈耗电会拉低电压，新的采样值又能触发固件的欠压保护。',
      'The host runs the speaker firmware while ngspice solves the load. Coil current lowers the supply voltage, and the new reading can trip the firmware’s undervoltage protection.',
    ],
    'pcb',
    ['主板、线束与负载', 'Board, wiring and load'],
  ],
  [
    ['核对整机行为', 'Verify the outcome'],
    [
      '比较固件指令和负载响应。我们曾在对照实验中断开扬声器，功放端口仍有电压，但音圈电流降至近零。单看播放状态就会误判。',
      'Check the load, not just the command. When we simulated a disconnected speaker, the amplifier still had voltage at its output but coil current fell to nearly zero.',
    ],
    'inner',
    ['后舱与真实接线位置', 'Rear compartment and wiring'],
  ],
];
let phase = 1;
function method() {
  $('steps').innerHTML = methods
    .map(
      ([title, copy], i) =>
        `<button class="step" aria-expanded="${i === phase}"><span>0${i + 1}</span>${t(...title)}<i aria-hidden="true">${i === phase ? '−' : '+'}</i><p ${i === phase ? '' : 'hidden'}>${t(...copy)}</p></button>`,
    )
    .join('');
  all('.step').forEach(
    (b, i) =>
      (b.onclick = () => {
        if (i === phase) return;
        phase = i;
        method();
        all('.step')[i].focus({ preventScroll: true });
        animate($('methodImg'));
      }),
  );
  $('methodImg').src = `assets/${methods[phase][2]}.webp`;
  $('methodCaption').textContent = t(...methods[phase][3]);
  $('figureNum').textContent = `0${phase + 1} / 04`;
}
const views = [
  [
    'exploded',
    ['装配分解', 'Exploded assembly'],
    [
      '巡检车要能穿过狭窄管道，还要能拆开检修。轮拱、提取桥、检修舱盖和回转光学头分别建模，使用同一套装配基准。',
      'The rover must fit a narrow pipe and still open for service. Wheel guards, lift handle, hatch and rotating camera are modeled separately against shared assembly datums.',
    ],
  ],
  [
    'head',
    ['回转光学头', 'Optical head'],
    [
      '镜窗和十个补光单元各自建模。按最大回转半径和零件高度估计，光学头与检修组件的保守间距下界为 5.50 mm。',
      'The lens window and ten lights are separate parts. A conservative sweep of the rotating head leaves at least 5.50 mm to the service assembly.',
    ],
  ],
  [
    'side',
    ['轮拱净空', 'Wheel clearance'],
    [
      '四个车轮的保护量规与静止外壳都没有交叠。轮拱采样得到的最小径向间隙约为 2.21 mm，尚未计入轮胎变形与装配公差。',
      'All four wheel gauges clear the static body. The smallest sampled radial gap is 2.21 mm, before tire deformation or assembly tolerances.',
    ],
  ],
  [
    'back',
    ['尾部与提取桥', 'Rear and lift handle'],
    [
      '提取桥下预留手指通道，四个紧固件上方留出工具空间。尾部只建模了一段缆线护套，整条缆线的动态弯折仍需验证。',
      'A finger gauge fits under the handle and tools can reach all four fasteners. Only the strain-relief stub is modeled; dynamic bending of the full tether is untested.',
    ],
  ],
];
let viewIndex = 0;
function gallery() {
  const [src, name, copy] = views[viewIndex];
  $('galleryPlate').classList.toggle('detail', src === 'head');
  $('galleryImage').src = `assets/${src}.webp`;
  $('galleryImage').alt = t(...name);
  $('galleryTag').textContent = `0${viewIndex + 1} / ${t(...name)}`;
  $('galleryBody').textContent = t(...copy);
  if (!$('thumbs').childElementCount) {
    views.forEach(([key], i) => {
      const btn = document.createElement('button');
      btn.innerHTML = `<img src="assets/${key}.webp" alt="" loading="lazy">`;
      btn.onclick = () => {
        viewIndex = i;
        gallery();
        animate($('galleryImage'));
      };
      $('thumbs').append(btn);
    });
  }
  all('#thumbs button').forEach((b, i) => {
    label(b, t(...views[i][1]));
    b.setAttribute('aria-pressed', i === viewIndex);
  });
}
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
function plot() {
  const end = records.series[0].trace.length - 1,
    x = (a) => 46 + (539 * a) / end,
    y = (a) => 201 - 1.08 * a;
  const at = records.times[point];
  let html = '';
  for (const n of [0, 50, 100, 150])
    html += `<path stroke="#ffffff21" stroke-width="1" d="M46 ${y(n)}H585"/><text x="36" y="${y(n) + 5}" text-anchor="end">${n}</text>`;
  for (const n of [0, 500, 1000, 1500, 2000])
    html += `<text x="${x(n)}" y="228" text-anchor="middle">${n}</text>`;
  html += '<text x="585" y="228" text-anchor="end">ms</text>';
  html += `<path stroke="#fff8" stroke-width="1.2" d="M${x(at)} 12V201"/>`;
  for (const [j, s] of records.series.entries()) {
    const color = j ? '#ff7037' : '#d9e8ef';
    const d = s.trace.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(2)}`).join(' ');
    html += `<polyline stroke="${color}" stroke-width="${j ? 2.7 : 3.3}" ${j ? 'stroke-dasharray="6 7"' : ''} points="${d}"/><circle cx="${x(at)}" cy="${y(s.values[point])}" r="${j ? 4.6 : 7}" fill="${color}"/>`;
  }
  $('chart').innerHTML =
    `<g font-size="16" font-family="Consolas,monospace" fill="#9399a6">${html.replaceAll('<polyline ', '<polyline fill="none" ')}</g>`;
  $('time').textContent = `${at} ms`;
  $('action').textContent = `0${point + 1} · ${t(...actions[point])}`;
  all('.legend span').forEach(
    (node, i) =>
      (node.textContent =
        [t('正常', 'Normal'), t('漏通知', 'Lost')][i] + `  ${records.series[i].values[point].toFixed(2)} mA`),
  );
  $('traceNote').textContent = t(...notes[point]);
  if (!$('checkpoints').childElementCount)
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
  all('#checkpoints button').forEach((b, i) => {
    b.setAttribute('aria-pressed', i === point);
    label(b, t(...actions[i]));
  });
  $('replay').innerHTML =
    icon(timer ? 'pause' : 'play') +
    t(timer ? '停止回放' : '回放七步操作', timer ? 'Stop replay' : 'Replay all seven steps');
}
function stopReplay() {
  clearInterval(timer);
  timer = null;
}
$('replay').onclick = () => {
  if (timer) stopReplay();
  else {
    point = 0;
    timer = setInterval(() => {
      if (++point === 6) stopReplay();
      plot();
    }, 1700);
  }
  plot();
};
function selectCase(name) {
  stopReplay();
  $('riftCase').hidden = name !== 'rift';
  $('echoCase').hidden = name !== 'echo';
  if (name === 'echo') plot();
  all('[data-case]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.case === name));
}
all('[data-case]').forEach(
  (b) =>
    (b.onclick = () => {
      selectCase(b.dataset.case);
      animate($(b.dataset.case + 'Case'));
    }),
);
$('seeTrace').onclick = () => {
  point = 5;
  selectCase('echo');
  $('caseTabs').scrollIntoView({ block: 'start' });
  $('caseTabs').querySelector('[data-case=echo]').focus({ preventScroll: true });
};
function slide() {
  const rift = hero.dataset.product === 'rift';
  $('slideNum').textContent = rift ? '01' : '02';
  $('modelName').textContent = rift ? 'RIFT C4' : 'ECHO';
  $('modelDesc').textContent = rift
    ? t('管道巡检车', 'Inspection rover')
    : t('蓝牙音箱', 'Bluetooth speaker');
}
function switchSlide() {
  hero.dataset.product = hero.dataset.product === 'rift' ? 'echo' : 'rift';
  slide();
  selectCase(hero.dataset.product);
}
$('prev').onclick = $('next').onclick = switchSlide;
hero.querySelector('.primary').onclick = () => selectCase(hero.dataset.product);
const scoreNames = [
  ['工程重建', 'Rebuild'],
  ['结构 CAD', 'Mechanical CAD'],
  ['电路与 PCB', 'Circuit & PCB'],
  ['板外线束', 'Wiring'],
  ['产品交互', 'Interaction'],
  ['整机功能', 'System behavior'],
];
function translate() {
  document.documentElement.lang = t('zh-CN', 'en');
  all('[data-en]').forEach((el) => {
    el.dataset.zh ??= el.textContent;
    el.textContent = t(el.dataset.zh, el.dataset.en);
  });
  all('[data-label]').forEach((el) => label(el, t(...el.dataset.label.split('|'))));
  all('[data-lang]').forEach((el) => el.setAttribute('aria-pressed', el.dataset.lang === t('zh', 'en')));
  $('scores').innerHTML = records.scores
    .map(
      ([key, earned, known, max], i) =>
        `<div class="dimension"><b>${key}</b><span>${t(...scoreNames[i])}</span><div class="bar" role="img" aria-label="${t(`已获 ${earned}，未获 ${known - earned}，待验 ${max - known}`, `Earned ${earned}, lost ${known - earned}, pending ${max - known}`)}"><i style="width:${(earned / max) * 100}%"></i><em style="width:${((known - earned) / max) * 100}%"></em></div><small>${earned} / ${max}</small></div>`,
    )
    .join('');
  method();
  gallery();
  slide();
  plot();
  nav();
  motion();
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
