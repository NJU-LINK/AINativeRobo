// Original concept renders. Checks are proposed, not measurements.
const sectors = {
  home: {
    name: ['家居与家电', 'Home & appliances'],
    cover: 'mora',
    examples: ['工作灯、咖啡机、空气净化器', 'Task lights, espresso machines, air purifiers'],
    scene: ['在小厨房里连续做两杯浓缩咖啡。', 'Brew two espressos in a small kitchen.'],
  },
  personal: {
    name: ['个人与户外电子', 'Personal & outdoor electronics'],
    cover: 'roam',
    examples: ['导航器、运动手表、户外相机', 'Navigators, sports watches, outdoor cameras'],
    scene: ['在没有网络的山路上标记岔路口。', 'Mark a trail junction without cell service.'],
  },
  robotics: {
    name: ['具身机器人', 'Embodied robotics'],
    cover: 'talo',
    examples: ['移动操作机器人、机械臂、四足机器人', 'Mobile manipulators, robot arms, quadrupeds'],
    scene: ['从货架取出周转盒，送到交接点。', 'Pick a tote from a shelf and deliver it.'],
  },
  science: {
    name: ['科研仪器', 'Scientific instruments'],
    cover: 'luma',
    examples: ['光学检测台、风洞、材料试验机', 'Optical stations, wind tunnels, material testers'],
    scene: ['切换照明方向，找出金属表面的划痕。', 'Change the lighting to reveal scratches.'],
  },
  industry: {
    name: ['工业装备', 'Industrial equipment'],
    cover: 'kern',
    examples: ['数控机床、贴片机、包装设备', 'CNC mills, pick-and-place machines, packaging equipment'],
    scene: ['在桌面上加工小型精密零件。', 'Machine small precision parts on a bench.'],
  },
  transport: {
    name: ['车辆与交通', 'Vehicles & transport'],
    cover: 'sona',
    examples: ['乘用车、货运车、轨道车辆', 'Passenger cars, cargo vans, rail vehicles'],
    scene: ['收起后排座椅，腾出空间运送大件。', 'Fold the rear seats to make room for cargo.'],
  },
  power: {
    name: ['动力系统', 'Power systems'],
    cover: 'axon',
    examples: ['发动机、电驱总成、发电机组', 'Engines, electric drives, generator sets'],
    scene: ['为客机提供动力，方便日常检修。', 'Power an airliner and simplify servicing.'],
  },
  aerospace: {
    name: ['航空航天', 'Aerospace'],
    cover: 'nova',
    examples: ['民用飞机、卫星、运载火箭', 'Civil aircraft, satellites, launch vehicles'],
    scene: ['将商业卫星送入预定轨道。', 'Carry commercial satellites into orbit.'],
  },
};
const concepts = [
  {
    id: 'roam',
    type: 'personal',
    image: 'assets/roam.webp',
    detail: 'assets/roam-detail.webp',
    name: ['离线导航器', 'Offline trail navigator'],
    brief: [
      '定位有效时，使用者戴着手套也能单手离线标记岔路口。即使中途关机，重启后仍能查看路标并沿原路返回。',
      'With a valid position, hikers must be able to mark a junction offline with one gloved hand, then retrieve it and retrace their route after a restart.',
    ],
    design: [
      '用有刻度感的旋钮缩放离线地图，用独立按键存路标。屏幕把实时定位和上次有效位置分开显示，保存成功时以振动提示用户。',
      'A detented dial zooms the offline map. A dedicated key saves waypoints with haptic feedback. The display distinguishes a live fix from the last known position.',
    ],
    check: [
      '戴手套离线保存路标，重启后核对坐标。模拟卫星信号丢失，检查设备能否清楚区分当前位置和上次有效位置。',
      'Save a waypoint offline with gloves on and verify its coordinates after reboot. Drop the positioning signal and check whether a stale fix is clearly identified.',
    ],
    short: 'Trail GPS',
  },
  {
    id: 'talo',
    type: 'robotics',
    image: 'assets/talo.webp',
    detail: 'assets/talo-detail.webp',
    name: ['移动操作机器人', 'Mobile manipulator'],
    brief: [
      '在仓库中收到取件指令后，机器人应前往指定货架，抓取周转盒并送到交接点。有人靠近时要暂停。',
      'On request, the robot should travel to a shelf, pick up a tote and deliver it to a handoff point. It must pause when a person approaches.',
    ],
    design: [
      '底盘负责移动，腕部相机辅助夹爪对准周转盒。机械臂和底盘共用作业状态，操作员可在机身上暂停或确认恢复。',
      'A wheeled base carries a camera-guided arm. The base and gripper share a job state, and a physical control lets an operator pause or confirm a restart.',
    ],
    check: [
      '改变货架位置与周转盒朝向，检查抓取和交付。模拟行人靠近，检查暂停与恢复；再遮挡目标或中断抓取，确认机器人不会误报完成。',
      'Vary shelf position and tote orientation. Simulate a pedestrian approaching and check the pause and restart. Hide the target or interrupt the grasp and check for false delivery reports.',
    ],
    short: 'Mobile robot',
  },
  {
    id: 'mora',
    type: 'home',
    image: 'assets/mora.webp',
    detail: 'assets/mora-detail.webp',
    name: ['半自动咖啡机', 'Compact espresso machine'],
    brief: [
      '在狭小的厨房台面上连续制作两杯浓缩咖啡。设备应清楚提示何时可以萃取，在水箱缺水时停泵。',
      'Brew two consecutive espresso shots on a compact counter. Show when the machine is ready and stop the pump if the tank runs dry.',
    ],
    design: [
      '把水路、加热组件和压力表收进紧凑的机身。按键分别反馈预热、就绪与萃取状态，蒸汽旋钮与冲煮操作分开。',
      'Package the water path, heater and pressure gauge in a compact body. Lit controls distinguish warm-up, ready and brewing states, separate from the steam dial.',
    ],
    check: [
      '固定粉量和研磨条件，记录连续两杯的出液量、温度变化和等待时间。取走水箱时，检查设备能否停泵并让人看懂原因。',
      'Hold dose and grind constant. Compare output mass, temperature profiles and wait time for consecutive shots. Remove the tank to check pump cutoff and the warning shown to the user.',
    ],
    short: 'Espresso maker',
  },
  {
    id: 'luma',
    type: 'science',
    image: 'assets/luma.webp',
    detail: 'assets/luma-detail.webp',
    name: ['光学检测台', 'Optical inspection station'],
    brief: [
      '检测台应能定位金属表面的细微划痕，允许操作者切换照明方向，并在屏幕上查看同一位置的放大画面。',
      'The station should reveal fine scratches on metal. Operators must be able to change the direction of light and inspect a magnified view of the same spot.',
    ],
    design: [
      '用双轴载台定位样片，镜头保持固定。环形光源可以分区点亮，便于从多个方向观察同一处表面。',
      'A two-axis stage positions the sample under a fixed lens. Independently controlled segments of the ring light illuminate the same patch from different directions.',
    ],
    check: [
      '用已标记的标准样片核对定位与识别结果。切换照明方向，检查画面是否仍对准同一处，记录漏检和误报。',
      'Use marked reference samples to verify positioning and detection. Switch illumination and check image registration, missed defects and false positives.',
    ],
    short: 'Optical station',
  },
  {
    id: 'kern',
    type: 'industry',
    image: 'assets/kern.webp',
    detail: 'assets/kern-detail.webp',
    name: ['桌面数控铣床', 'Desktop CNC mill'],
    brief: [
      '操作者能在桌面设备上装夹小型零件，导入加工文件，预览行程。防护门未关好时不能启动。',
      'An operator should be able to clamp a small part, load a job and preview travel. The machine must not start with the guard open.',
    ],
    design: [
      '把主轴、三轴进给机构和夹具布置在封闭机身内。控制面板显示轴位置和门锁状态，急停按钮与常用旋钮分开。',
      'An enclosure surrounds the spindle, three-axis motion system and fixture. The panel shows axis positions and guard status, with the emergency stop separate from routine controls.',
    ],
    check: [
      '对照图纸检查样件尺寸与重复定位。用未关门、超行程和停电恢复场景检查联锁、告警与重新启动条件。',
      'Check the sample against its drawing and measure repeatability. Verify the guard interlock, travel warnings and restart behavior after power loss.',
    ],
    short: 'CNC mill',
  },
  {
    id: 'sona',
    type: 'transport',
    image: 'assets/sona.webp',
    detail: 'assets/sona-detail.webp',
    name: ['电动多用途车', 'Electric multipurpose vehicle'],
    brief: [
      '同一辆车应兼顾通勤与运货。第二排座椅可以收起，侧门在狭窄车位也能打开，驾驶员能看到车门和充电状态。',
      'The vehicle should carry passengers or cargo. Rear seats fold away, the side door opens in tight spaces, and the driver can see door and charging status.',
    ],
    design: [
      '协调地板下的电池、座椅折叠机构和滑门导轨。车门、座椅锁扣和充电口的状态传到仪表，提示驾驶员处理异常。',
      'Package the battery, folding seats and sliding-door tracks together. Route latch and charge-port signals to the instrument display so the driver can identify an incomplete action.',
    ],
    check: [
      '对比载人、载物两种布置的空间和运动干涉。检查门未关好、座椅未锁止和插枪充电时，仪表提示是否与实际状态一致。',
      'Check clearances in both seating and cargo layouts. Compare the dashboard with the physical state of an open door, an unlatched seat or a connected charging plug.',
    ],
    short: 'Electric MPV',
  },
  {
    id: 'axon',
    type: 'power',
    image: 'assets/axon.webp',
    detail: 'assets/axon-detail.webp',
    name: ['民航涡扇发动机', 'Civil turbofan engine'],
    brief: [
      '作为独立交付的动力产品，发动机要与指定机型的安装和监测接口匹配，维护人员能接近日常检查点。',
      'As a standalone power unit, the engine must fit the specified aircraft interfaces and make routine inspection points accessible to maintenance staff.',
    ],
    design: [
      '在统一装配模型中规划外部附件、管线和检修区域。把状态提示与零部件标识对应，让维护人员能从提示找到检查位置。',
      'Plan external accessories, service lines and access zones in a shared assembly. Map status notifications to component identifiers so a technician can locate the right inspection point.',
    ],
    check: [
      '将外形与接口清单逐项比对，检查检修空间、部件标识和告警对应关系。这里仅展示概念，不涉及适航认定。',
      'Compare the assembly with the interface list and review access, part identification and warning labels. This concept makes no airworthiness claim.',
    ],
    short: 'Turbofan',
  },
  {
    id: 'nova',
    type: 'aerospace',
    image: 'assets/nova.webp',
    detail: 'assets/nova-detail.webp',
    name: ['民用运载火箭', 'Civil launch vehicle'],
    brief: [
      '为商业卫星运输任务定义一款运载产品。交付说明要清楚标明载荷适配范围、地面设备接口和各方交接条件。',
      'Define a launch vehicle for commercial satellites. The specification should state payload compatibility, ground equipment interfaces and handover requirements.',
    ],
    design: [
      '把整箭外形、载荷适配关系和地面保障设备纳入同一产品定义。不同配置共用一套部件标识和交付清单，方便团队核对。',
      'Describe the vehicle, payload compatibility and ground support interfaces in a single product definition. Shared part IDs and checklists make configuration changes traceable.',
    ],
    check: [
      '以说明书核对各配置的边界、接口文件与交付清单是否一致。这是远期应用设想，不代表已经完成飞行设计或验证。',
      'Review configuration boundaries, interface documentation and delivery records against the specification. This long-term concept does not represent flight design or qualification.',
    ],
    short: 'Launch vehicle',
  },
  {
    id: 'halo',
    type: 'home',
    image: 'assets/halo.webp',
    detail: 'assets/halo-detail.webp',
    name: ['配重工作灯', 'Counterbalanced task light'],
    brief: [
      '使用者能单手调节灯头位置，松手后灯头保持不动。旋钮可以连续调光，工作区不能被灯臂遮住。',
      'A user must be able to position the lamp with one hand and have it stay put. A dial adjusts brightness continuously without the arm shadowing the work area.',
    ],
    design: [
      '用平行连杆和配重平衡灯头，底座旋钮负责调光。宽面扩散罩把光铺在工作区，减少手和工具压在零件上的阴影。',
      'A counterweight and parallel links balance the head. A dial in the base controls brightness. A broad diffuser softens shadows cast by hands and tools.',
    ],
    check: [
      '把灯头移到不同高度和伸展位置，松手后记录下沉量；再把工具放回桌面，比较工作区亮度、遮挡和眩光。',
      'Move the head to different heights and reaches. Record drift after release, then put the tools back and compare illumination, shadows and glare across the work area.',
    ],
    short: 'Task light',
  },
  {
    id: 'vento',
    type: 'science',
    image: 'assets/vento.webp',
    detail: 'assets/vento-detail.webp',
    name: ['桌面风洞', 'Benchtop wind tunnel'],
    brief: [
      '使用者可设定风速、调整机翼角度，并在同一界面读取实际风速、角度与升力。',
      'Users must be able to set airspeed, adjust wing angle and read measured speed, angle and lift on the same display.',
    ],
    design: [
      '透明测试段内装一片可转动的翼型。支架连接测力元件，风机与风速探头配合调速，让不同角度的读数可以相互比较。',
      'A pivoting airfoil sits inside a clear test section. Its mount links to a force sensor. A probe and fan controller keep airspeed comparable across angles.',
    ],
    check: [
      '用独立仪表核对风速，把翼型支架上的测力元件调零。逐档改变角度，核对屏幕和导出记录中的三项读数。',
      'Check airspeed with an independent instrument and zero the force sensor. Step through the angles and compare all three readings on screen with the exported record.',
    ],
    short: 'Wind tunnel',
  },
  {
    id: 'flex',
    type: 'science',
    image: 'assets/flex.webp',
    detail: 'assets/flex-detail.webp',
    name: ['三点弯曲试验机', 'Three-point bend tester'],
    brief: [
      '设备应能夹放不同长度的试样，以设定速度施加载荷，并同步记录载荷与挠度。',
      'The tester should accept samples of different lengths, move the loading head at a selected speed and record force and deflection together.',
    ],
    design: [
      '两只滚轮支撑试样，中央压头逐步施力。测力元件与位移传感器同步记录，支座的间距可以按试样长度调整。',
      'Two rollers support the specimen while a central nose applies force. Synchronized sensors capture load and deflection. The support span adjusts to the specimen length.',
    ],
    check: [
      '用参考测力计和位移计核对读数，重复装夹同一试样。检查加载速度、数据同步和限位停机是否符合说明书。',
      'Compare readings with reference instruments and remount the same specimen. Check speed, timestamp alignment and travel-limit shutdown against the specification.',
    ],
    short: 'Bend tester',
  },
];
const workflow = [
  {
    pos: [26, 85],
    name: ['把使用要求变成结构尺寸', 'Shape the physical controls'],
    part: ['实体按键与旋钮', 'Physical controls'],
    body: [
      '“戴手套、单手操作”决定了按键的位置、间距和行程。设计前壳时要给拇指留出按压空间，还要避免误触相邻的返回键。',
      'Gloves and one-handed use determine reach, spacing and key travel. The front housing needs room for a thumb to press MARK without activating BACK.',
    ],
  },
  {
    pos: [45, 47],
    name: ['布置器件，设计主板', 'Lay out the electronics'],
    part: ['定位模块与主板', 'Positioning module and PCB'],
    body: [
      '将 MARK 按键对准板上开关，安排定位模块、主控与存储器。先核对屏幕、电池和开关的占用空间，再确定板框和元件位置。',
      'Align the key with its switch, then locate the positioning receiver, controller and memory. Check display and battery clearances before fixing the board outline and component positions.',
    ],
  },
  {
    pos: [37, 62],
    name: ['连接排线，检查装配', 'Route cables and check fit'],
    part: ['屏幕排线与连接器', 'Display ribbon and connector'],
    body: [
      '从屏幕到主板规划排线路径，给接头和装配工具留出位置。合上后壳时，检查线束是否受压、旋钮是否仍能顺畅转动。',
      'Route the display ribbon to the PCB with space for the connector and assembly tools. When the housing closes, check for pinched wires and free movement of the dial.',
    ],
  },
  {
    pos: [19, 53],
    name: ['编写固件，确认保存结果', 'Implement save feedback'],
    part: ['屏幕与操作反馈', 'Display and user feedback'],
    body: [
      '按下 MARK 后，固件检查定位是否有效，再写入坐标和时间。只有读回的记录与写入内容一致，屏幕才提示“已保存”，并发出振动反馈。',
      'On a MARK press, firmware checks the position fix and writes coordinates and time. Show a confirmation and trigger a vibration only after reading back a matching record.',
    ],
  },
  {
    pos: [66, 55],
    name: ['重启整机，按说明书复验', 'Restart and verify'],
    part: ['电池与断电恢复', 'Power and recovery'],
    body: [
      '关闭移动网络，保存一个路标，再断电重启并核对坐标。另一次在写入中断电，检查旧路标是否完整、设备是否把未写完的记录误报为成功。',
      'With mobile data off, save a waypoint, restart the device and compare coordinates. Cut power during another save and check that old records survive and a partial write is not marked successful.',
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
const category = (type) => t(sectors[type].name);
const staticTexts = all('[data-en]').map((el) => [el, [el.textContent, el.dataset.en]]);
const labels = all('[data-label]').map((el) => [el, el.dataset.label.split('|')]);
const desc = document.querySelector('meta[name=description]'),
  descriptions = [
    desc.content,
    'NL2Product explores how AI could turn a product specification into a complete product, integrating industrial design, mechanics, electronics, wiring and software. Eight sectors, eleven concepts.',
  ];
const art = $('heroProduct'),
  detail = $('detail');
const byId = new Map(concepts.map((c, i) => [c.id, i]));
const featured = concepts.filter((c) => sectors[c.type].cover === c.id);
const gridOrder = Object.values(sectors).map((s) => byId.get(s.cover));
let mode = 'sectors';
function renderGallery() {
  const ids = mode === 'sectors' ? gridOrder : concepts.map((_, i) => i);
  $('grid').replaceChildren();
  $('grid').dataset.mode = mode;
  $('count').textContent = String(ids.length).padStart(2, '0');
  $('galleryHeading').firstElementChild.textContent =
    mode === 'sectors' ? t(['应用场景', 'Applications']) : t(['概念产品', 'Product concepts']);
  for (const i of ids) {
    const c = concepts[i];
    const card = document.createElement('button');
    card.className = 'card ' + c.id;
    card.dataset.type = c.type;
    card.dataset.i = i;
    card.setAttribute('aria-haspopup', 'dialog');
    const title = mode === 'sectors' ? category(c.type) : c.id.toUpperCase();
    const caption = mode === 'sectors' ? c.id.toUpperCase() + '  /  ' + t(c.name) : t(c.name);
    card.innerHTML = `<span class="art"><img loading="lazy" src="${c.image}" alt=""/><span class="open"><svg><use href="#ne"/></svg></span></span><span class="card-title"><b>${title}</b><span>${caption}</span></span>`;
    if (mode === 'sectors') {
      const scene = document.createElement('span');
      scene.className = 'use-case';
      scene.textContent = t(sectors[c.type].scene);
      card.append(scene);
    }
    card.onclick = () => openDetail(i);
    $('grid').append(card);
  }
}
all('[data-mode]').forEach(
  (b) =>
    (b.onclick = () => {
      mode = b.dataset.mode;
      all('[data-mode]').forEach((el) => el.setAttribute('aria-pressed', el === b));
      renderGallery();
    }),
);
$('total').textContent = String(featured.length).padStart(2, '0');
featured.forEach((c, i) => {
  const b = document.createElement('button');
  b.onclick = () => show(i);
  $('ticks').append(b);
});
function show(i) {
  current = (i + featured.length) % featured.length;
  const c = featured[current];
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
  $('tagTitle').textContent = en ? c.short : t(c.name);
  $('heroOpen').setAttribute(
    'aria-label',
    t(['查看概念：', 'View concept: ']) + c.id.toUpperCase() + ' · ' + t(c.name),
  );
  all('#ticks button').forEach((b, k) => {
    b.setAttribute('aria-label', t(featured[k].name));
    b.setAttribute('aria-pressed', k === current);
  });
}
all('[data-step]').forEach((b) => (b.onclick = () => show(current + Number(b.dataset.step))));
$('tag').onclick = $('heroOpen').onclick = () => openDetail(byId.get(featured[current].id));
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
  $('toProcess').hidden = c.id !== 'roam';
  $('dMore').textContent = t(['同类产品：', 'In this sector: ']) + t(sectors[c.type].examples);
  const related = concepts.filter((el) => el.type === c.type);
  $('related').replaceChildren();
  $('related').hidden = related.length < 2;
  if (related.length > 1)
    for (const entry of related) {
      const button = document.createElement('button');
      button.textContent = entry.id.toUpperCase();
      button.setAttribute('aria-pressed', entry === c);
      button.setAttribute('aria-label', entry.id.toUpperCase() + ' · ' + t(entry.name));
      button.onclick = () => {
        openDetail(byId.get(entry.id));
        $('related').querySelector('[aria-pressed=true]').focus({ preventScroll: true });
      };
      $('related').append(button);
    }

  document.querySelector('.inspect').className = 'inspect ' + c.id;
  changeView('full');
  if (!detail.open) detail.showModal();
  detail.scrollTop = 0;
  document.documentElement.classList.add('modal');
}
all('[data-view]').forEach((b) => (b.onclick = () => changeView(b.dataset.view)));
$('close').onclick = $('toProcess').onclick = () => detail.close();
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
  renderGallery();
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
