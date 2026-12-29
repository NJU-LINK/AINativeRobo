// All imagery is illustrative. These proposed checks are not measurements.
const concepts = [
  {
    id: 'luma',
    type: 'science',
    image: 'assets/luma.webp',
    detail: 'assets/luma-detail.webp',
    name: ['光学检测台', 'Optical inspection station'],
    brief: [
      '让同一块金属片在不同光线下接受检查，分清真正的划痕和反光。',
      'Inspect the same piece of metal under different lighting. Can a fine scratch be distinguished from a reflection?',
    ],
    design: [
      '用双轴载台定位样片，镜头保持固定。环形光源可以分区点亮，便于从多个方向观察同一处表面。',
      'A two-axis stage positions the sample under a fixed lens. Independently controlled segments of the ring light illuminate the same patch from different directions.',
    ],
    check: [
      '准备标好划痕位置的样片和无划痕对照。锁定曝光，比较不同照明方式下漏掉了多少划痕、又有多少反光被误认成划痕。',
      'Use samples with independently marked scratches alongside scratch-free controls. Lock exposure and compare missed scratches and false alarms under each lighting setup.',
    ],
  },
  {
    id: 'roam',
    type: 'product',
    image: 'assets/roam.webp',
    detail: 'assets/roam-detail.webp',
    name: ['离线导航器', 'Offline trail navigator'],
    brief: [
      '冬天徒步，戴着手套、没有移动网络，也想单手标记岔路口并找到原路。',
      'On a winter hike, mark a fork in the trail and retrace the route with one gloved hand and no mobile data.',
    ],
    design: [
      '用有刻度感的旋钮缩放离线地图，用独立按键存路标。屏幕把实时定位和上次有效位置分开显示，震动反馈让操作不必一直盯着屏幕。',
      'A detented dial zooms the offline map. A dedicated key saves waypoints with haptic feedback. The display distinguishes a live fix from the last known position.',
    ],
    check: [
      '让戴手套的使用者走一条陌生路线。途中断开网络、遮挡卫星信号，再恢复定位，检查路标能否保留，旧位置会不会被误认为实时位置。',
      'Have hikers follow an unfamiliar route in gloves. Interrupt network and satellite reception separately, then check waypoint retention and whether anyone mistakes a stale fix for a live one.',
    ],
  },
  {
    id: 'vento',
    type: 'science',
    image: 'assets/vento.webp',
    detail: 'assets/vento-detail.webp',
    name: ['桌面风洞', 'Benchtop wind tunnel'],
    brief: [
      '如果只改变一片机翼迎向气流的角度，它受到的升力会怎样变化？',
      'How does lift change when the only adjustment is the angle of a wing in the airflow?',
    ],
    design: [
      '透明测试段内装一片可转动的翼型。支架连接测力元件，风机与风速探头配合调速，让不同角度的读数可以相互比较。',
      'A pivoting airfoil sits inside a clear test section. Its mount links to a force sensor. A probe and fan controller keep airspeed comparable across angles.',
    ],
    check: [
      '先测空支架的受力，再装上机翼。按升序和降序各扫一次角度，对比同一风速下的读数，检查支架干扰和回程偏差。',
      'Measure the empty mount first, then install the wing. Sweep the angles in both directions at matched airspeed to look for mount interference and hysteresis.',
    ],
  },
  {
    id: 'mora',
    type: 'product',
    image: 'assets/mora.webp',
    detail: 'assets/mora-detail.webp',
    name: ['半自动咖啡机', 'Compact espresso machine'],
    brief: [
      '在狭窄的厨房台面上，怎样让两杯连续萃取的咖啡尽量一致？',
      'How could a small kitchen machine make two consecutive espresso shots more consistent?',
    ],
    design: [
      '把水路、加热组件和压力表收进紧凑的机身。按键分别反馈预热、就绪与萃取状态，蒸汽旋钮与冲煮操作分开。',
      'Package the water path, heater and pressure gauge in a compact body. Lit controls distinguish warm-up, ready and brewing states, separate from the steam dial.',
    ],
    check: [
      '固定粉量和研磨条件，记录连续两杯的出液量、温度变化和等待时间。取走水箱时，检查设备能否停泵并让人看懂原因。',
      'Hold dose and grind constant. Compare output mass, temperature profiles and wait time for consecutive shots. Remove the tank to check pump cutoff and the warning shown to the user.',
    ],
  },
  {
    id: 'flex',
    type: 'science',
    image: 'assets/flex.webp',
    detail: 'assets/flex-detail.webp',
    name: ['三点弯曲试验机', 'Three-point bend tester'],
    brief: [
      '两种同样厚的板材，哪一种在相同载荷下更不容易弯曲？',
      'Of two sheets with the same thickness, which bends less under the same load?',
    ],
    design: [
      '两只滚轮支撑试样，中央压头逐步施力。测力元件与位移传感器同步记录，支座的间距可以按试样长度调整。',
      'Two rollers support the specimen while a central nose applies force. Synchronized sensors capture load and deflection. The support span adjusts to the specimen length.',
    ],
    check: [
      '用相同宽度、厚度和支撑跨度的试样重复加载。扣除机架自身形变，再比较相同载荷下的挠度和卸载后的残余变形。',
      'Repeat with matched widths, thicknesses and spans. Correct for frame compliance, then compare deflection at equal load and any deformation left after unloading.',
    ],
  },
  {
    id: 'halo',
    type: 'product',
    image: 'assets/halo.webp',
    detail: 'assets/halo-detail.webp',
    name: ['配重工作灯', 'Counterbalanced task light'],
    brief: [
      '做精细装配时，能不能单手把灯移到工具旁，一松手它就停在那里？',
      'During delicate assembly work, could you move the light with one hand and have it stay exactly where you leave it?',
    ],
    design: [
      '用平行连杆和配重平衡灯头，底座旋钮负责调光。宽面扩散罩把光铺在工作区，减少手和工具压在零件上的阴影。',
      'A counterweight and parallel links balance the head. A dial in the base controls brightness. A broad diffuser softens shadows cast by hands and tools.',
    ],
    check: [
      '把灯头移到不同高度和伸展位置，松手后记录下沉量；再把工具放回桌面，比较工作区亮度、遮挡和眩光。',
      'Move the head to different heights and reaches. Record drift after release, then put the tools back and compare illumination, shadows and glare across the work area.',
    ],
  },
];
const workflow = [
  {
    pos: [28, 44],
    name: ['界定目标', 'Define the objective'],
    part: ['待检金属表面', 'Metal surface under inspection'],
    body: [
      '先约定要看清的划痕尺寸和可接受的误报。以人工独立标注的位置为参照，同时保留无划痕的对照样片。',
      'Specify the scratch sizes of interest and a tolerable false-alarm rate. Use independent annotations as a reference and include scratch-free controls.',
    ],
  },
  {
    pos: [39, 42],
    name: ['选择设备，搭建环境', 'Build the environment'],
    part: ['可调侧光源', 'Adjustable side light'],
    body: [
      '让 AI 为检测台配上可调侧光源、机械臂和样品盘。在仿真中一起检查照明方向、镜头视野和夹爪的运动范围，避免换样时碰到镜头。',
      'Pair the inspection station with side lights, a robot arm and a tray. Simulate the light path, field of view and gripper reach together to prevent collisions during sample changes.',
    ],
  },
  {
    pos: [68, 79],
    name: ['设计对照实验', 'Design the comparison'],
    part: ['样片与无划痕对照', 'Test and control samples'],
    body: [
      '用同一批样片对比环形正照和低角度侧照。固定曝光、对焦位置和样片方向，随机安排拍摄顺序，并预留一批样片不用来调参。',
      'Compare ring lighting and low-angle side lighting on the same samples. Fix exposure, focus and orientation. Randomize the order and reserve a separate set of samples for validation.',
    ],
  },
  {
    pos: [57, 48],
    name: ['执行操作，采集证据', 'Run and record'],
    part: ['机械臂与换样夹具', 'Robotic sample handler'],
    body: [
      '机械臂逐片取放，载台复位后再拍照。每张原图关联样片编号、灯位和位置记录；夹持偏差或失焦的图像单独标记，不能当成未检出。',
      'The arm swaps samples and the stage returns to position before each shot. Save raw frames with sample ID, light position and pose. Flag misalignment and blur separately from missed scratches.',
    ],
  },
  {
    pos: [27, 21],
    name: ['改进方案，独立复验', 'Refine and verify'],
    part: ['成像与复验', 'Imaging and validation'],
    body: [
      '对照标注比较漏检与误报。如果某个方向的划痕总被漏掉，就尝试换向照明。冻结选定方案，再用预留样片复验，说明结论适用于哪些表面。',
      'Compare misses and false alarms against the reference. If scratches in one direction disappear, try another light angle. Freeze the setup and repeat on held-out samples to establish where the finding applies.',
    ],
  },
];
const $ = (id) => document.getElementById(id);
const all = (q) => Array.from(document.querySelectorAll(q));
const two = (i) => String(i + 1).padStart(2, '0');
let en = new URL(location.href).searchParams.get('lang') === 'en',
  current = 0,
  selected = 0,
  active = 0;
const t = (pair) => pair[en ? 1 : 0];
const category = (type) =>
  type === 'science' ? t(['科学仪器', 'Scientific instrument']) : t(['日常产品', 'Everyday product']);
const staticTexts = all('[data-en]').map((el) => [el, [el.textContent, el.dataset.en]]);
const labels = all('[data-label]').map((el) => [el, el.dataset.label.split('|')]);
const desc = document.querySelector('meta[name=description]'),
  descriptions = [
    desc.content,
    'NL2Product by NJU-LINK: a research vision for AI agents that design whole products and build scientific experiments. Six industrial design concepts and a proposed optical lab.',
  ];
const art = $('heroProduct'),
  detail = $('detail');
const gridOrder = [1, 2, 3, 4, 5, 0];
for (const i of gridOrder) {
  const c = concepts[i];
  const card = document.createElement('button');
  card.className = 'card ' + c.id;
  card.dataset.type = c.type;
  card.dataset.i = i;
  card.setAttribute('aria-haspopup', 'dialog');
  card.innerHTML = `<span class="art"><img loading="lazy" src="${c.image}" alt=""/><span class="open"><svg><use href="#ne"/></svg></span></span><span class="card-title"><b>${c.id.toUpperCase()}</b><span></span></span>`;
  card.onclick = () => openDetail(i);
  $('grid').append(card);
}
concepts.forEach((c, i) => {
  const b = document.createElement('button');
  b.onclick = () => show(i);
  $('ticks').append(b);
});
function show(i) {
  current = (i + concepts.length) % concepts.length;
  const c = concepts[current];
  if (art.getAttribute('src') !== c.image) {
    art.src = c.image;
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches && !$('motion').classList.contains('off'))
      art.animate(
        [
          { opacity: 0.2, transform: 'translate(9px, 3px) scale(.98)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 460, easing: 'ease-out' },
      );
  }
  document.querySelector('.showcase').dataset.id = c.id;
  art.alt = c.id.toUpperCase();
  $('current').textContent = two(current);
  $('tagName').textContent = c.id.toUpperCase();
  $('tagTitle').textContent = en
    ? ['Optical scanner', 'Trail navigator', 'Wind tunnel', 'Espresso maker', 'Bend tester', 'Task light'][
        current
      ]
    : t(c.name);
  $('heroOpen').setAttribute(
    'aria-label',
    t(['查看概念：', 'View concept: ']) + c.id.toUpperCase() + ' · ' + t(c.name),
  );
  all('#ticks button').forEach((b, k) => {
    b.setAttribute('aria-label', t(concepts[k].name));
    b.setAttribute('aria-pressed', k === current);
  });
}
all('[data-step]').forEach((b) => (b.onclick = () => show(current + Number(b.dataset.step))));
$('tag').onclick = $('heroOpen').onclick = () => openDetail(current);
const carousel = document.querySelector('.showcase');
carousel.onkeydown = (e) => {
  if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault();
    show(current + (e.key === 'ArrowLeft' ? -1 : 1));
  }
};
let start = null;
carousel.addEventListener('touchstart', (e) => (start = e.touches[0]), { passive: true });
carousel.addEventListener('touchend', (e) => {
  if (!start) return;
  const dx = e.changedTouches[0].clientX - start.clientX,
    dy = e.changedTouches[0].clientY - start.clientY;
  start = null;
  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.65) show(current + (dx < 0 ? 1 : -1));
});
all('[data-filter]').forEach(
  (b) =>
    (b.onclick = () => {
      all('[data-filter]').forEach((el) => el.setAttribute('aria-pressed', el === b));
      all('.card').forEach(
        (el) => (el.hidden = b.dataset.filter !== 'all' && el.dataset.type !== b.dataset.filter),
      );
      document.querySelector('#galleryHeading sup').textContent = String(
        all('.card:not([hidden])').length,
      ).padStart(2, '0');
    }),
);
function changeView(view) {
  const c = concepts[selected],
    zoom = view === 'detail';
  $('photo').src = zoom ? c.detail : c.image;
  $('photo').alt = t(c.name) + (zoom ? t(['，细节特写', ', close-up']) : '');
  detail.classList.toggle('zoom', zoom);
  all('[data-view]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === view));
}
function openDetail(i) {
  selected = i;
  const c = concepts[i];
  $('dName').textContent = c.id.toUpperCase();
  $('dCategory').textContent = category(c.type) + '   /   ' + t(c.name);
  for (const key of ['Brief', 'Design', 'Check']) $('d' + key).textContent = t(c[key.toLowerCase()]);
  $('toLab').hidden = c.id !== 'luma';
  document.querySelector('.inspect').className = 'inspect ' + c.id;
  changeView('full');
  detail.showModal();
  detail.scrollTop = 0;
  document.documentElement.classList.add('modal');
}
all('[data-view]').forEach((b) => (b.onclick = () => changeView(b.dataset.view)));
$('close').onclick = $('toLab').onclick = () => detail.close();
detail.onclose = () => document.documentElement.classList.remove('modal');
detail.onclick = (e) => {
  if (e.target === detail) detail.close();
};
workflow.forEach((step, i) => {
  const b = document.createElement('button');
  b.id = 'step' + i;
  b.innerHTML = `<span>${two(i)}</span><b></b><svg><use href="#plus"/></svg>`;
  const body = document.createElement('p');
  body.id = 'body' + i;
  b.setAttribute('aria-controls', body.id);
  const div = document.createElement('div');
  div.append(b, body);
  $('steps').append(div);
  const p = document.createElement('button');
  p.textContent = two(i);
  p.style.left = step.pos[0] + '%';
  p.style.top = step.pos[1] + '%';
  $('points').append(p);
  b.onclick = p.onclick = () => setStage(i);
});
function setStage(i) {
  active = i;
  all('#steps button').forEach((b, k) => {
    b.setAttribute('aria-expanded', k === i);
    b.setAttribute('aria-disabled', k === i);
    $('body' + k).hidden = k !== i;
  });
  all('#points button').forEach((b, k) => b.setAttribute('aria-pressed', i === k));
  $('partNo').textContent = two(i);
  $('partTitle').textContent = t(workflow[i].part);
}
const menu = $('menu'),
  nav = $('nav');
function toggleNav(open) {
  menu.setAttribute('aria-expanded', open);
  menu.querySelector('use').setAttribute('href', open ? '#cross' : '#bars');
  nav.classList.toggle('open', open);
}
menu.onclick = (e) => {
  toggleNav(!nav.classList.contains('open'));
  if (e.detail === 0 && nav.classList.contains('open')) nav.querySelector('a').focus();
};
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleNav(false);
    menu.focus();
  }
});
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) toggleNav(false);
});
document.addEventListener('focusin', (e) => {
  if (!nav.contains(e.target) && !menu.contains(e.target)) toggleNav(false);
});
const links = all('#nav a');
function highlight() {
  let hash = '#top';
  for (const a of links)
    if ($(a.hash.slice(1)).getBoundingClientRect().top < innerHeight * 0.38) hash = a.hash;
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) hash = '#vision';
  for (const a of links)
    if (a.hash === hash) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
}
window.addEventListener('scroll', highlight, { passive: true });
window.addEventListener('resize', highlight);
function language() {
  document.documentElement.lang = en ? 'en' : 'zh-CN';
  desc.content = t(descriptions);
  for (const [el, pair] of staticTexts) el.textContent = t(pair);
  for (const [el, pair] of labels) el.setAttribute('aria-label', t(pair));
  all('[data-alt]').forEach((el) => (el.alt = t(el.dataset.alt.split('|'))));
  all('[data-lang]').forEach((el) => el.setAttribute('aria-pressed', (el.dataset.lang === 'en') === en));
  all('.card').forEach((el) => {
    const c = concepts[el.dataset.i];
    el.querySelector('.card-title span').textContent = t(c.name);
  });
  workflow.forEach((s, i) => {
    $('step' + i).querySelector('b').textContent = t(s.name);
    $('body' + i).textContent = t(s.body);
    const b = $('points').children[i];
    b.title = t(s.part);
    b.setAttribute('aria-label', two(i) + ' · ' + t(s.part) + ' · ' + t(s.name));
  });
  setStage(active);
  show(current);
  highlight();
  document.dispatchEvent(new Event('languagechange'));
}
all('[data-lang]').forEach(
  (b) =>
    (b.onclick = () => {
      en = b.dataset.lang === 'en';
      language();
      const u = new URL(location.href);
      u.searchParams.set('lang', b.dataset.lang);
      if (u.protocol.startsWith('http')) history.replaceState(null, '', u);
    }),
);
language();
