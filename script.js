// ---------- Данные настройки внешности (по 4 варианта) ----------
const OPTS = {
  face:  {t:'Форма лица',  n:['Овальное','Круглое','Узкое','Сердце'], v:[[1,1.08],[1.12,1],[.9,1.14],[1.05,1.02]]},
  eyes:  {t:'Глаза',       n:['Круглые','Миндаль','Большие','Узкие'], v:[[1,1],[1.3,.7],[1.2,1.3],[1.4,.5]]},
  nose:  {t:'Нос',         n:['Маленький','Прямой','Курносый','Широкий'], v:[[.7,.7],[.8,1.1],[.8,.6],[1.3,.9]]},
  mouth: {t:'Рот',         n:['Обычный','Пухлый','Тонкий','Широкий'], v:[[1,1],[1,1.8],[1,.5],[1.5,1]]},
  hair:  {t:'Причёска',    n:['Каре','Длинные','Хвост','Пучок']},
  hairC: {t:'Цвет волос',  c:[0x2a1b12,0x8a5a2b,0xe6c27a,0xb02a30]},
  skin:  {t:'Цвет кожи',   c:[0xffdcc4,0xe8b896,0xc58c64,0x8a5a3c]},
  body:  {t:'Фигура',      n:['Стройная','Песочные часы','Спортивная','Пышная'], v:[[1,1],[1,1.25],[1.15,1.08],[1.2,1.4]]}
};
const S = {face:0, eyes:0, nose:0, mouth:0, hair:0, hairC:0, skin:0, body:0, life:null};

// ---------- Сцена ----------
const box = document.getElementById('scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ec9e8);
const cam = new THREE.PerspectiveCamera(50, innerWidth/innerHeight, .1, 200);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth, innerHeight);
box.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff, 0x556655, .9));
const sun = new THREE.DirectionalLight(0xffffff, .6); sun.position.set(5,10,6); scene.add(sun);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(200,200), new THREE.MeshStandardMaterial({color:0x6f9f5a}));
ground.rotation.x = -Math.PI/2; scene.add(ground);

const mat = c => new THREE.MeshStandardMaterial({color:c});
function mesh(geo, c, x=0, y=0, z=0, parent){
  const m = new THREE.Mesh(geo, mat(c)); m.position.set(x,y,z); (parent||scene).add(m); return m;
}

// ---------- Девушка (временная модель из фигур, потом заменим твоей) ----------
let girl, legL, legR, armL, armR;
function buildGirl(){
  if (girl) scene.remove(girl);
  girl = new THREE.Group();
  const skin = OPTS.skin.c[S.skin], hairC = OPTS.hairC.c[S.hairC];
  const [fx,fy] = OPTS.face.v[S.face], [bw,hw] = OPTS.body.v[S.body];
  const [ex,ey] = OPTS.eyes.v[S.eyes], [nx,ny] = OPTS.nose.v[S.nose], [mx,my] = OPTS.mouth.v[S.mouth];

  // ноги и руки на "суставах" — их качаем при ходьбе
  const mkLimb = (x, y, len, r, c, skinEnd) => {
    const p = new THREE.Group(); p.position.set(x,y,0);
    mesh(new THREE.CylinderGeometry(r, r*.8, len, 12), c, 0, -len/2, 0, p);
    if (skinEnd) mesh(new THREE.SphereGeometry(r*.85,12,8), skin, 0, -len, 0, p);
    girl.add(p); return p;
  };
  legL = mkLimb(-.08*hw, .86, .84, .07*hw, 0x2f4a73);
  legR = mkLimb( .08*hw, .86, .84, .07*hw, 0x2f4a73);
  armL = mkLimb(-.17*bw, 1.4, .6, .04, skin);
  armR = mkLimb( .17*bw, 1.4, .6, .04, skin);

  mesh(new THREE.CylinderGeometry(.14*bw, .16*hw, .55, 16), 0xd9667a, 0, 1.12, 0, girl);   // торс
  mesh(new THREE.CylinderGeometry(.04, .045, .08, 10), skin, 0, 1.43, 0, girl);            // шея

  const head = new THREE.Group(); head.position.set(0,1.58,0); girl.add(head);
  const h = mesh(new THREE.SphereGeometry(.11,24,18), skin, 0,0,0, head); h.scale.set(fx,fy,1);
  [-1,1].forEach(s => {
    const e = mesh(new THREE.SphereGeometry(.018,12,8), 0xffffff, s*.045*fx, .015, .098, head); e.scale.set(ex,ey,.5);
    const i = mesh(new THREE.SphereGeometry(.01,10,8), 0x3a5a3a, s*.045*fx, .015, .106, head); i.scale.set(ex,ey,.5);
  });
  const n = mesh(new THREE.SphereGeometry(.014,10,8), skin, 0, -.015, .112, head); n.scale.set(nx,ny,1.3);
  const m = mesh(new THREE.SphereGeometry(.02,12,8), 0xb03a4a, 0, -.055, .1, head); m.scale.set(mx*1.2,.3*my,.5);

  // волосы
  const cap = mesh(new THREE.SphereGeometry(.118,24,16,0,Math.PI*2,0,Math.PI*.58), hairC, 0,.005,-.012, head);
  cap.scale.set(fx,fy,1.02); cap.rotation.x = -.35;
  const t = S.hair;
  if (t === 0) { const b = mesh(new THREE.SphereGeometry(.125,16,12), hairC, 0,-.02,-.035, head); b.scale.set(fx,.8,1); }
  if (t === 1) mesh(new THREE.CylinderGeometry(.12*fx,.1,.42,16), hairC, 0,-.15,-.05, head);
  if (t === 2) { mesh(new THREE.SphereGeometry(.04,10,8), hairC, 0,.0,-.13, head); mesh(new THREE.CylinderGeometry(.03,.015,.3,8), hairC, 0,-.17,-.14, head); }
  if (t === 3) mesh(new THREE.SphereGeometry(.06,12,10), hairC, 0,.12,-.05, head);

  scene.add(girl);
}

// ---------- Жильё (пока просто коробки) ----------
const HOMES = {
  poor: {name:'Общага',            size:[10,5,6],   color:0x8a8a84, money:50},
  mid:  {name:'Съёмная квартира',  size:[8,4,6],    color:0xc9b79c, money:1500},
  rich: {name:'Особняк',           size:[18,8,10],  color:0xf0ede6, money:50000}
};
let home;
function buildHome(){
  const H = HOMES[S.life], [w,h,d] = H.size;
  home = new THREE.Group();
  mesh(new THREE.BoxGeometry(w,h,d), H.color, 0,h/2,-10, home);
  mesh(new THREE.BoxGeometry(1.2,2.2,.1), 0x4a3426, 0,1.1,-10+d/2+.05, home);
  scene.add(home);
  document.getElementById('place').textContent = H.name;
  document.getElementById('money').textContent = 'Деньги: ' + H.money.toLocaleString('ru') + ' ₽';
}

// ---------- Интерфейс ----------
const optBox = document.getElementById('options');
function hex(c){ return '#' + c.toString(16).padStart(6,'0'); }
Object.keys(OPTS).forEach(key => {
  const o = OPTS[key], wrap = document.createElement('div'); wrap.className = 'opt';
  wrap.innerHTML = `<p>${o.t}</p><div></div>`;
  for (let i=0;i<4;i++){
    const b = document.createElement('button');
    if (o.c) { b.className = 'sw'; b.style.background = hex(o.c[i]); } else b.textContent = o.n[i];
    if (i === S[key]) b.classList.add('on');
    b.onclick = () => { S[key] = i; wrap.querySelectorAll('button').forEach((x,j)=>x.classList.toggle('on', j===i)); buildGirl(); };
    wrap.lastChild.appendChild(b);
  }
  optBox.appendChild(wrap);
});

let mode = 'creator', zoom = 'body';
const $ = id => document.getElementById(id);
$('zoomFace').onclick = () => zoom = 'face';
$('zoomBody').onclick = () => zoom = 'body';
$('toStart').onclick = () => { $('creator').classList.add('hidden'); $('start').classList.remove('hidden'); mode = 'start'; };
document.querySelectorAll('.card').forEach(c => c.onclick = () => {
  S.life = c.dataset.life; $('start').classList.add('hidden'); $('hud').classList.remove('hidden');
  buildHome(); girl.rotation.y = 0; girl.position.set(0,0,0); mode = 'game';
});

// ---------- Управление ----------
const keys = {};
addEventListener('keydown', e => keys[e.code] = true);
addEventListener('keyup',   e => keys[e.code] = false);
addEventListener('resize', () => { cam.aspect = innerWidth/innerHeight; cam.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

// ---------- Цикл ----------
buildGirl();
let t = 0;
const look = new THREE.Vector3();
function loop(){
  requestAnimationFrame(loop);
  t += .016;
  let moving = false;
  if (mode === 'game') {
    const dx = (keys.KeyD||keys.ArrowRight ? 1:0) - (keys.KeyA||keys.ArrowLeft ? 1:0);
    const dz = (keys.KeyS||keys.ArrowDown ? 1:0) - (keys.KeyW||keys.ArrowUp ? 1:0);
    if (dx || dz) {
      moving = true;
      const len = Math.hypot(dx,dz);
      girl.position.x += dx/len*.07; girl.position.z += dz/len*.07;
      girl.rotation.y = Math.atan2(dx,dz);
    }
    cam.position.lerp(new THREE.Vector3(girl.position.x, girl.position.y+3.2, girl.position.z+6), .08);
    look.set(girl.position.x, 1.2, girl.position.z); cam.lookAt(look);
  } else {
    girl.rotation.y = Math.sin(t*.6)*.6;
    const target = zoom === 'face' ? new THREE.Vector3(-.4,1.6,1.1) : new THREE.Vector3(-.9,1.1,3.6);
    cam.position.lerp(target, .08);
    cam.lookAt(zoom === 'face' ? .0 : -.3, zoom === 'face' ? 1.58 : .9, 0);
  }
  const sw = moving ? Math.sin(t*10)*.7 : 0;
  legL.rotation.x = sw; legR.rotation.x = -sw; armL.rotation.x = -sw; armR.rotation.x = sw;
  renderer.render(scene, cam);
}
loop();
