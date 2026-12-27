// The scan is sampled from the RIFT CAD surfaces and hard edges, grouped by assembly.
// Two passes keep far-side samples from washing out details on the visible surfaces.
(() => {
  const canvas = $('field'),
    shell = $('scanner'),
    toggle = $('explode');
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: true,
    premultipliedAlpha: true,
  });
  function fallback() {
    shell.classList.remove('scanning');
    canvas.hidden = true;
    $('motion').hidden = true;
    const img = $('staticScan'),
      base = img.src;
    let expanded = false;
    const update = () => {
      toggle.querySelector('span').textContent = expanded ? t('合拢', 'Assemble') : t('分解', 'Explode');
      toggle.setAttribute('aria-pressed', expanded);
    };
    toggle.onclick = () => {
      expanded = !expanded;
      img.src = expanded ? img.dataset.split : base;
      update();
    };
    document.addEventListener('language', update);
    update();
  }
  if (!gl || !window.scanBuffer) {
    fallback();
    return;
  }
  const offsets = [
    [34, 0, 0],
    [-27, 0, 0],
    [0, 0, -10],
    [0, 0, 6],
    [0, 0, 13],
    [0, 0, 24],
    [0, 0, 34],
    [0, 0, 59],
    [0, 0, 72],
    [0, 0, 58],
    [0, 0, 85],
    [0, 0, 76],
    [0, -39, 0],
    [0, 39, 0],
    [0, -64, 0],
    [0, 64, 0],
    [0, -64, 0],
    [0, 64, 0],
  ];
  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    return s;
  }
  const program = gl.createProgram();
  const vert = `#version 300 es
 precision highp float;
 layout(location=0) in vec4 sampleData;
 uniform vec3 offset[18];
 uniform vec2 bounds,angle;
 uniform float clock,dpi,zoom,spread;
 uniform int mode;
 out vec3 tint;
 float hash(float p){return fract(sin(mod(p,2171.5)*176.2)*3121.31);}
 void main(){
   float id=float(gl_VertexID), rand=hash(id*.01257), r2=hash(id*.341+.2);
   vec3 pos=sampleData.xyz*.01;
   int tag=int(sampleData.w)/256,group=tag%32,material=tag/32;
   float power=mod(sampleData.w,256.)/150.;
   pos+=offset[group]*spread;
   pos-=vec3(-11.,0.,33.+spread*39.);
   vec2 c=cos(angle),s=sin(angle);
   float range=s.x*pos.x+c.x*pos.y;
   float z=c.y*range+s.y*pos.z;
   vec2 xy=vec2(-c.x*pos.x+s.x*pos.y,c.y*pos.z-s.y*range);
   float focus=1.+z/1250.;
   float dotSize=(.78+rand*.64)*dpi;
   float t=clock+rand*5.;
   float shine=.93+.07*cos(t*1.65+r2*22.);
   vec3 ice=mix(vec3(.36,.61,1.),vec3(.94,.98,1.),.18+.82*rand);
   if(material==1)ice=mix(vec3(.32,.55,1.),vec3(.75,.87,1.),rand);
   if(material==2)ice=vec3(.94,1.,1.)*1.6;
   float sweep=exp(-pow(abs((xy.x-180.*sin(clock*.54))*.055),2.));
   tint=ice*power*(.38+rand*.61)*shine*(1.+.3*sweep);
   vec2 projected=2.*xy*zoom*focus/bounds;
   if(mode==2){
     float radius=hash(id*.7235+89.);
     float theta=6.283185*r2;
     vec2 delta=vec2(cos(theta),sin(theta))*radius*radius*(.15+.48*rand);
     projected+=delta+vec2(.022*sin(t+theta),.021*cos(t*.72+theta));
     dotSize=dpi*(.48+1.45*pow(rand,6.));
     tint=ice*pow(hash(id*.0217),2.)*(.53+.28*sin(t*1.4+theta));
     if(rand>.986) tint*=2.;
   }
   projected.y+=.137;projected.x+=smoothstep(1.33,1.55,bounds.x/bounds.y)*.078;gl_Position=vec4(projected,-z/425.+(mode==0?.027:0.),1.);
   gl_PointSize=mode==0?max(2.,zoom*1.94):max(1.,dotSize);
 }`;
  const frag = `#version 300 es
 precision highp float;
 in vec3 tint;
 out vec4 outColor;
 void main(){vec2 d=gl_PointCoord*2.-1.;float a=1.-smoothstep(.05,1.2,dot(d,d));outColor=vec4(tint*a,0.);}`;
  try {
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vert));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  } catch (e) {
    console.warn(e);
    fallback();
    return;
  }
  gl.useProgram(program);
  const uniforms = Object.fromEntries(
    ['angle', 'bounds', 'clock', 'dpi', 'zoom', 'offset', 'mode', 'spread'].map((k) => [
      k,
      gl.getUniformLocation(program, k),
    ]),
  );
  gl.uniform3fv(uniforms.offset, offsets.flat());
  const bytes = Uint8Array.from(atob(window.scanBuffer), (c) => c.charCodeAt(0));
  delete window.scanBuffer;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 4, gl.SHORT, false, 8, 0);
  gl.enableVertexAttribArray(0);
  const count = bytes.byteLength / 8;
  // Composite the additive samples over the stage without a black canvas rectangle.
  canvas.style.mixBlendMode = 'screen';
  gl.clearColor(0, 0, 0, 0);
  gl.blendFunc(gl.ONE, gl.ONE);
  let w,
    h,
    dpr,
    request,
    visible = false,
    tm = 0,
    last = 0,
    amount = 0,
    userSpread = false,
    autoSpread = 0,
    yaw = 0.67,
    tilt = 0.37,
    grab = null,
    hover = 0;
  function render(now) {
    request = 0;
    if (!visible || !w || !h || document.hidden) return;
    const diff = Math.min(64, now - last);
    if (!still && !grab && diff < 32) {
      schedule();
      return;
    }
    last = now;
    if (!still && !grab) tm += diff * 0.001;
    const target = userSpread ? 1 : still ? 0 : autoSpread;
    amount += still ? target - amount : (target - amount) * (1 - Math.exp(-diff * 0.008));
    let y = yaw + (still ? 0 : 0.165 * Math.sin(tm * 0.38) + hover),
      x = tilt + (still ? 0 : 0.04 * Math.sin(tm * 0.53));
    const zoom = Math.min(w / ((w / h < 1.54 ? 352 : 409) + 77 * amount), h / (237 + 127 * amount));
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(uniforms.bounds, w, h);
    gl.uniform2f(uniforms.angle, y, x);
    gl.uniform1f(uniforms.spread, amount);
    gl.uniform1f(uniforms.clock, tm);
    gl.uniform1f(uniforms.zoom, zoom);
    gl.uniform1f(uniforms.dpi, Math.min(2.7, Math.max(0.785, zoom * 0.64)));
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.colorMask(false, false, false, false);
    gl.uniform1i(uniforms.mode, 0);
    gl.drawArrays(gl.POINTS, 0, count);
    gl.colorMask(true, true, true, true);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.uniform1i(uniforms.mode, 1);
    gl.drawArrays(gl.POINTS, 0, count);
    gl.disable(gl.DEPTH_TEST);
    gl.uniform1i(uniforms.mode, 2);
    gl.drawArrays(gl.POINTS, 0, 19500);
    gl.depthMask(true);
    shell.classList.add('scanning');
    if (!still && !grab) schedule();
  }
  function schedule() {
    if (!request && visible && !document.hidden) request = requestAnimationFrame(render);
  }
  new ResizeObserver(() => {
    dpr = Math.min(devicePixelRatio, 1.75);
    canvas.width = w = Math.round(shell.clientWidth * dpr);
    canvas.height = h = Math.round(shell.clientHeight * dpr);
    schedule();
  }).observe(shell);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    schedule();
  }).observe(shell);
  function caption() {
    const txt = userSpread ? t('合拢', 'Assemble') : t('分解', 'Explode');
    toggle.querySelector('span').textContent = txt;
    toggle.setAttribute('aria-pressed', userSpread);
  }
  toggle.onclick = () => {
    userSpread = !userSpread;
    caption();
    schedule();
  };
  canvas.addEventListener('webglcontextlost', () => {
    visible = false;
    fallback();
  });
  canvas.onpointerdown = (e) => {
    grab = e.pointerId;
    canvas.setPointerCapture(grab);
  };
  canvas.onpointermove = (e) => {
    if (e.pointerId === grab) {
      yaw += e.movementX * 0.008;
      tilt = Math.min(1.28, Math.max(-0.84, tilt + e.movementY * 0.008));
      schedule();
    } else if (!still && e.pointerType === 'mouse') hover = (e.offsetX / shell.clientWidth - 0.5) * 0.13;
  };
  canvas.onlostpointercapture = canvas.onpointercancel = () => {
    grab = null;
    schedule();
  };
  canvas.onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    yaw += e.key === 'ArrowLeft' ? -0.12 : e.key === 'ArrowRight' ? 0.12 : 0;
    tilt += e.key === 'ArrowUp' ? 0.1 : e.key === 'ArrowDown' ? -0.1 : 0;
    schedule();
  };
  document.addEventListener('language', caption);
  document.addEventListener('motionchange', schedule);
  document.addEventListener('visibilitychange', schedule);
  addEventListener(
    'scroll',
    () => {
      autoSpread = Math.min(1, Math.max(0, (scrollY / hero.clientHeight - 0.07) * 1.7));
    },
    { passive: true },
  );
})();
