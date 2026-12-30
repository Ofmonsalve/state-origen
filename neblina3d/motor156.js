// State Origen · motor 3D con el estilo de Neblina (Three.js): relieve de Colombia con niebla y nubes, y la finca con sus lotes reales.
// v156: copia de motor.js con el atlas de cuatro escalas al final (Colombia, Santander, entorno de la finca); motor.js queda igual.
// El mapa nacional y sus utilidades vienen del motor de Neblina; createFinca es nuevo y recibe la finca ya armada por la app.
import * as THREE from './lib/three.module.min.js';
import { OrbitControls } from './lib/OrbitControls.js';
import { Sky } from './lib/Sky.js';

const KM_LAT = 110.57;
let ASSETS = null;

// ---------- utilidades ----------
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function makeNoise(seed) {
  const r = mulberry(seed), p = new Uint8Array(512), g = [];
  const perm = [...Array(256).keys()].sort(() => r() - .5);
  for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
  for (let i = 0; i < 256; i++) { const a = r() * Math.PI * 2; g.push([Math.cos(a), Math.sin(a)]); }
  const f = t => t * t * t * (t * (t * 6 - 15) + 10);
  const n = (x, y) => {
    const X = Math.floor(x), Y = Math.floor(y), xf = x - X, yf = y - Y, xi = X & 255, yi = Y & 255;
    const d = (ix, iy, dx, dy) => { const q = g[p[p[ix] + iy]]; return q[0] * dx + q[1] * dy; };
    const u = f(xf), v = f(yf);
    const a = d(xi, yi, xf, yf), b = d(xi + 1, yi, xf - 1, yf), c = d(xi, yi + 1, xf, yf - 1), e = d(xi + 1, yi + 1, xf - 1, yf - 1);
    return (a + (b - a) * u) + ((c + (e - c) * u) - (a + (b - a) * u)) * v;
  };
  n.fbm = (x, y, o = 5, gain = .5) => { let s = 0, a = 1, t = 0, fq = 1; for (let i = 0; i < o; i++) { s += a * n(x * fq, y * fq); t += a; a *= gain; fq *= 2.03; } return s / t; };
  return n;
}
function cloudTexture(seed, size = 512, soft = false) {
  const n = makeNoise(seed), c = document.createElement('canvas'); c.width = c.height = size;
  const ctx = c.getContext('2d'), img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    // ruido periódico (tileable) por mezcla de cuatro muestras
    const u = x / size, v = y / size, S = 6;
    const s = (a, b) => n.fbm(a * S, b * S, 6, .55);
    const val = s(u, v) * (1 - u) * (1 - v) + s(u - 1, v) * u * (1 - v) + s(u, v - 1) * (1 - u) * v + s(u - 1, v - 1) * u * v;
    let a = soft ? Math.max(0, Math.min(1, (val + .15) * 1.6)) : Math.max(0, Math.min(1, (val - .02) * 3.2));
    a = a * a * (3 - 2 * a);
    const i = (y * size + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = a * 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
function dotTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.beginPath(); x.arc(64, 64, 50, 0, Math.PI * 2); x.fillStyle = '#fff'; x.fill();
  x.lineWidth = 10; x.strokeStyle = 'rgba(255,255,255,1)'; x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

async function fetchProgress(url, onp, type) {
  const r = await fetch(url); const total = +r.headers.get('Content-Length') || 0;
  if (!r.body || !r.body.getReader) { const b = await r.arrayBuffer(); onp(b.byteLength, b.byteLength); return b; }
  const rd = r.body.getReader(), parts = []; let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onp(got, total); }
  const out = new Uint8Array(got); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out.buffer;
}
async function loadAssets(onp = () => {}) {
  if (ASSETS) return ASSETS;
  const U0 = n => new URL(n, import.meta.url).href;
  const meta = await (await fetch(U0('terrain.json'))).json();
  let a = 0, b = 0, ta = 0, tb = 0; const rep = () => onp(a + b, (ta || 730000) + (tb || 600000));
  const [hb, ib] = await Promise.all([
    fetchProgress(U0('height.png'), (g, t) => { a = g; ta = t; rep(); }),
    fetchProgress(U0('albedo.jpg'), (g, t) => { b = g; tb = t; rep(); })
  ]);
  const hbm = await createImageBitmap(new Blob([hb], { type: 'image/png' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const cv = document.createElement('canvas'); cv.width = hbm.width; cv.height = hbm.height; const cx2 = cv.getContext('2d', { willReadFrequently: true }); cx2.drawImage(hbm, 0, 0);
  const px = cx2.getImageData(0, 0, cv.width, cv.height).data, H = new Float32Array(cv.width * cv.height);
  for (let i = 0; i < H.length; i++) H[i] = px[i * 4] * 256 + px[i * 4 + 1] - meta.off;
  const bmp = await createImageBitmap(new Blob([ib], { type: 'image/jpeg' }), { imageOrientation: 'flipY' });
  ASSETS = { meta, H, bmp }; return ASSETS;
}

function baseRenderer(el) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .62;
  renderer.domElement.className = 'gl';
  el.prepend(renderer.domElement);
  return renderer;
}
function sunVector(hour) {
  // hora 6–18 → elevación y azimut
  const t = (hour - 6) / 12, elev = Math.max(-4, Math.sin(t * Math.PI) * 68), az = 95 + t * 170;
  const phi = THREE.MathUtils.degToRad(90 - elev), th = THREE.MathUtils.degToRad(az);
  return { v: new THREE.Vector3().setFromSphericalCoords(1, phi, th), elev };
}

// ================= MAPA NACIONAL =================
export async function createNational(el, opt = {}) {
  const A = await loadAssets(opt.onProgress);
  const { meta, H, bmp } = A, [L0, B0, L1, B1] = meta.bounds, gw = meta.w, gh = meta.h;
  const lat0 = (B0 + B1) / 2, KM_LON = 111.32 * Math.cos(lat0 * Math.PI / 180);
  const Wkm = (L1 - L0) * KM_LON, Hkm = (B1 - B0) * KM_LAT, cx = (L0 + L1) / 2, cy = (B0 + B1) / 2;
  let EX = opt.exag || 9;
  const toXZ = (lon, lat) => [(lon - cx) * KM_LON, -(lat - cy) * KM_LAT];
  const hAt = (lon, lat) => {
    const fx = (lon - L0) / (L1 - L0) * (gw - 1), fy = (B1 - lat) / (B1 - B0) * (gh - 1);
    const x = Math.max(0, Math.min(gw - 2, Math.floor(fx))), y = Math.max(0, Math.min(gh - 2, Math.floor(fy))), u = fx - x, v = fy - y, i = y * gw + x;
    return H[i] * (1 - u) * (1 - v) + H[i + 1] * u * (1 - v) + H[i + gw] * (1 - u) * v + H[i + gw + 1] * u * v;
  };
  const yOf = h => h >= 0 ? h / 1000 * EX : h / 1000 * EX * .08;

  const renderer = baseRenderer(el), scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 1, 40000);
  const mobile = matchMedia('(max-width: 800px)').matches;
  renderer.shadowMap.enabled = !mobile; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // cielo físico
  const sky = new Sky(); sky.scale.setScalar(30000); scene.add(sky);
  const su = sky.material.uniforms; su.turbidity.value = 6; su.rayleigh.value = 1.6; su.mieCoefficient.value = .006; su.mieDirectionalG.value = .86;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const fog = new THREE.FogExp2(0xc8d6dc, .00019); scene.fog = fog;

  // terreno
  const geo = new THREE.PlaneGeometry(Wkm, Hkm, gw - 1, gh - 1); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const setHeights = () => { for (let i = 0; i < pos.count; i++) pos.setY(i, yOf(H[i])); pos.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); };
  setHeights();
  const tex = new THREE.Texture(bmp); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy(); tex.flipY = false; tex.needsUpdate = true;
  const U = { uEx: { value: EX }, uBelt: { value: opt.belt ? 1 : 0 }, uContour: { value: 0 } };
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: .93, metalness: 0 });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvY = position.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vY;uniform float uEx;uniform float uBelt;uniform float uContour;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        float hm = vY / uEx * 1000.0;
        if (uBelt > .5) { float b = smoothstep(1150.0, 1250.0, hm) * (1.0 - smoothstep(2150.0, 2250.0, hm));
          diffuseColor.rgb = mix(diffuseColor.rgb * vec3(.62,.66,.70), diffuseColor.rgb * vec3(1.18,1.08,.82) + vec3(.06,.03,0.), b);
          float e = abs(hm - 1200.0) < 14.0 || abs(hm - 2200.0) < 14.0 ? 1.0 : 0.0; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.,.82,.45), e * .9); }
        if (uContour > .5 && hm > 0.0) { float st = 500.0; float d = abs(fract(hm / st + .5) - .5) * st; float w = fwidth(hm) * 1.1;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), (1.0 - smoothstep(0.0, w, d)) * .35); }`);
  };
  const terrain = new THREE.Mesh(geo, mat); terrain.receiveShadow = true; terrain.castShadow = true; scene.add(terrain);

  // agua
  const water = new THREE.Mesh(new THREE.PlaneGeometry(Wkm * 3, Hkm * 3).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x0d3550, roughness: .16, metalness: .3, transparent: true, opacity: .5 }));
  water.position.y = .02; scene.add(water);
  const seabed = new THREE.Mesh(new THREE.PlaneGeometry(Wkm * 3, Hkm * 3).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x0b2f47 })); seabed.position.y = -1.2; scene.add(seabed);

  // luces
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.6); sun.castShadow = !mobile;
  sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -Wkm * .62; sc.right = Wkm * .62; sc.top = Hkm * .62; sc.bottom = -Hkm * .62; sc.near = 100; sc.far = 6000; sun.shadow.bias = -.0006; sun.shadow.normalBias = 1.2;
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight(0xcfe2ff, 0x3a4532, .75); scene.add(hemi);

  // nubes y niebla
  const cloudT = cloudTexture(11), mistT = cloudTexture(23, 512, true);
  const cloud = new THREE.Mesh(new THREE.PlaneGeometry(Wkm * 1.6, Hkm * 1.6).rotateX(-Math.PI / 2),
    new THREE.MeshLambertMaterial({ map: cloudT, transparent: true, opacity: .72, depthWrite: false }));
  cloudT.repeat.set(2.2, 2.6); scene.add(cloud);
  const cloudShadowMat = new THREE.MeshBasicMaterial({ map: cloudT, color: 0x000000, transparent: true, opacity: .16, depthWrite: false });
  const mists = [];
  [[1.6, .2, 5.5], [2.5, .12, 3.6]].forEach(([km, op, rep]) => {
    const t = mistT.clone(); t.needsUpdate = true; t.repeat.set(rep, rep * 1.3);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(Wkm * 1.2, Hkm * 1.2).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: t, transparent: true, opacity: op, depthWrite: false, color: 0xf6f8f5 }));
    m.userData = { km, t }; mists.push(m); scene.add(m);
  });
  const placeAtmos = () => { cloud.position.y = 4.4 * EX; mists.forEach(m => m.position.y = m.userData.km * EX); };
  placeAtmos();

  // pines
  const dot = dotTexture(), pinG = new THREE.Group(); scene.add(pinG);
  const lblLayer = document.createElement('div'); lblLayer.className = 'gl-labels'; el.appendChild(lblLayer);
  let pins = [], hoverId = null, selId = null;
  function setPins(list) {
    pinG.clear(); lblLayer.innerHTML = ''; pins = [];
    list.forEach(p => {
      const [x, z] = toXZ(p.lon, p.lat), y = yOf(Math.max(0, hAt(p.lon, p.lat))), stem = 4 + (p.top ? 6 : 2);
      const col = new THREE.Color(p.color || '#d9472b');
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: col, depthTest: false, transparent: true, opacity: p.dim ? .45 : 1, sizeAttenuation: false }));
      sp.position.set(x, y + stem, z); sp.renderOrder = 10; sp.userData = { id: p.id, base: (p.size || .016) * .55 };
      const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, y, z), new THREE.Vector3(x, y + stem, z)]), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: p.dim ? .3 : .85, depthTest: true }));
      pinG.add(sp, ln);
      let lbl = null;
      if (p.label) { lbl = document.createElement('div'); lbl.className = 'gl-lbl' + (p.top ? ' top' : '') + (p.dim ? ' dim' : ''); lbl.innerHTML = `<b></b><span></span>`; lbl.firstChild.textContent = p.label; lbl.lastChild.textContent = p.sub || ''; lblLayer.appendChild(lbl); lbl.onclick = () => opt.onSelect && opt.onSelect(p.id); }
      pins.push({ p, sp, ln, lbl, v: new THREE.Vector3(x, y + stem, z) });
    });
  }
  function moveCam(target, dist, polar, az, dur = 1400) {
    const c0 = camera.position.clone(), t0 = controls.target.clone(), t1 = target.clone();
    const off = new THREE.Vector3().setFromSphericalCoords(dist, polar, az), c1 = t1.clone().add(off), st = performance.now();
    anim = now => { const k = Math.min(1, (now - st) / dur), e = ease(k); controls.target.lerpVectors(t0, t1, e);
      const lift = Math.sin(k * Math.PI) * c0.distanceTo(c1) * .25; camera.position.lerpVectors(c0, c1, e).y += lift; if (k >= 1) anim = null; };
  }
  function flyTo(lon, lat, dist = 70) { const [x, z] = toXZ(lon, lat), y = yOf(Math.max(0, hAt(lon, lat))); moveCam(new THREE.Vector3(x, y, z), dist, THREE.MathUtils.degToRad(58), controls.getAzimuthalAngle() || .35); }
  function home(dur) { const [x, z] = toXZ(-75.2, 4.6); moveCam(new THREE.Vector3(x, 1.2 * EX, z), 980, THREE.MathUtils.degToRad(50), THREE.MathUtils.degToRad(-12), dur); }
  function select(id) { selId = id; pins.forEach(q => q.lbl && q.lbl.classList.toggle('sel', q.p.id === id)); }

  // cámara y controles
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = .08; controls.screenSpacePanning = false;
  controls.minDistance = 6; controls.maxDistance = 4200; controls.maxPolarAngle = THREE.MathUtils.degToRad(82);
  controls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
  controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };
  controls.zoomToCursor = true;
  camera.position.set(0, 1400, 1500); controls.target.set(0, 0, 0); controls.update();
  let anim = null; home(10);
  if (opt.interactive === false) { controls.enabled = false; controls.autoRotate = !matchMedia('(prefers-reduced-motion: reduce)').matches; controls.autoRotateSpeed = .22; }

  // hora del día
  let envRT = null;
  function setHour(h) {
    const s = sunVector(h); su.sunPosition.value.copy(s.v); sun.position.copy(s.v).multiplyScalar(3000); sun.target.position.set(0, 0, 0);
    const warm = 1 - Math.min(1, Math.max(0, s.elev / 35));
    sun.color.setHSL(.09, .5 + warm * .4, .78 - warm * .12); sun.intensity = Math.max(.15, Math.min(2.8, s.elev / 12));
    hemi.intensity = .35 + Math.max(0, s.elev) / 90; fog.color.setHSL(.55 - warm * .48, .2 + warm * .15, .62 + Math.min(.18, s.elev / 300));
    renderer.toneMappingExposure = .5 + Math.min(.22, Math.max(0, s.elev) / 200);
    if (envRT) envRT.dispose(); const tmp = new THREE.Scene(); tmp.add(sky.clone()); envRT = pmrem.fromScene(tmp); scene.environment = envRT.texture;
  }
  setHour(opt.hour ?? 8.5);

  // interacción
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(ev) { const r = renderer.domElement.getBoundingClientRect(); ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -(ev.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera); }
  let downAt = null, lastMove = 0;
  renderer.domElement.addEventListener('pointerdown', e => downAt = [e.clientX, e.clientY]);
  renderer.domElement.addEventListener('pointerup', e => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return; pick(e);
    const hit = ray.intersectObjects(pins.map(q => q.sp))[0]; if (hit && opt.onSelect) opt.onSelect(hit.object.userData.id); else if (opt.onBackground) opt.onBackground();
  });
  renderer.domElement.addEventListener('pointermove', e => {
    const now = performance.now(); if (now - lastMove < 60) return; lastMove = now; pick(e);
    const hp = ray.intersectObjects(pins.map(q => q.sp))[0], id = hp ? hp.object.userData.id : null;
    if (id !== hoverId) { hoverId = id; renderer.domElement.style.cursor = id ? 'pointer' : ''; opt.onHover && opt.onHover(id, e); }
    else if (id && opt.onHover) opt.onHover(id, e);
    if (opt.onCursor) { const t = ray.intersectObject(terrain)[0]; if (t) { const lon = cx + t.point.x / KM_LON, lat = cy - t.point.z / KM_LAT; opt.onCursor(lon, lat, hAt(lon, lat)); } }
  });

  // tamaño y bucle
  const ro = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px'; camera.aspect = w / h; camera.updateProjectionMatrix(); });
  ro.observe(el);
  let raf = 0, alive = true, t0 = performance.now(); const v = new THREE.Vector3();
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    if (document.hidden) return;
    if (anim) anim(now); controls.update();
    const t = (now - t0) / 1000; cloudT.offset.set(t * .0016, t * .0007); mists.forEach((m, i) => m.userData.t.offset.set(t * .0009 * (i ? -1 : 1), t * .0005));
    const dist = camera.position.distanceTo(controls.target);
    cloud.material.opacity = Math.min(.6, Math.max(0, (dist - 500) / 1400)) * (L.clouds ? 1 : 0); cloud.visible = cloud.material.opacity > .01;
    mists.forEach((m, i) => { m.visible = L.mist; m.material.opacity = (i ? .12 : .22) * Math.min(1, Math.max(.25, 1 - (dist - 150) / 1500)); });
    const w = el.clientWidth, h = el.clientHeight;
    pins.forEach(q => {
      const s = q.sp.userData.base * (q.p.id === selId ? 1.7 : q.p.id === hoverId ? 1.35 : 1); q.sp.scale.set(s, s, 1);
      if (q.lbl) { v.copy(q.v).project(camera); const vis = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05 && (L.labels || q.p.id === selId) && (q.p.top || dist < 520 || q.p.id === selId);
        q.lbl.style.display = vis ? '' : 'none'; if (vis) q.lbl.style.transform = `translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px)`; }
    });
    if (opt.onFrame) opt.onFrame(camera, controls);
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);
  const L = { clouds: true, mist: true, labels: true };
  return {
    setPins, flyTo, home, select,
    setInteractive(on) { controls.enabled = on; controls.autoRotate = !on && !matchMedia('(prefers-reduced-motion: reduce)').matches; },
    setHour,
    setExag(e) { EX = e; U.uEx.value = e; setHeights(); placeAtmos(); setPins(pins.map(q => q.p)); },
    setLayer(k, on) { if (k === 'belt') U.uBelt.value = on ? 1 : 0; else if (k === 'contour') U.uContour.value = on ? 1 : 0; else L[k] = on; },
    zoom(f) { const d = camera.position.clone().sub(controls.target); moveCam(controls.target.clone(), d.length() * f, controls.getPolarAngle(), controls.getAzimuthalAngle(), 500); },
    tilt() { const p = controls.getPolarAngle(); moveCam(controls.target.clone(), camera.position.distanceTo(controls.target), p > .3 ? .02 : THREE.MathUtils.degToRad(55), controls.getAzimuthalAngle(), 800); },
    north() { moveCam(controls.target.clone(), camera.position.distanceTo(controls.target), controls.getPolarAngle(), 0, 700); },
    heading() { return controls.getAzimuthalAngle(); },
    screenOf(lon, lat) { const [x, z] = toXZ(lon, lat); v.set(x, yOf(Math.max(0, hAt(lon, lat))), z).project(camera); return [(v.x + 1) / 2 * el.clientWidth, (1 - v.y) / 2 * el.clientHeight]; },
    altAt: hAt,
    snapshot() { renderer.render(scene, camera); return renderer.domElement.toDataURL('image/jpeg', .9); },
    dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); renderer.dispose(); pmrem.dispose(); if (envRT) envRT.dispose(); geo.dispose(); try { renderer.forceContextLoss(); } catch (e) {} renderer.domElement.remove(); lblLayer.remove(); }
  };
}


// ================= FINCA CON SUS LOTES REALES =================
// D: { size, cx, cy, H(x,y) altitud en m, zRef, tex (canvas norte arriba que cubre la ventana), r (radio de la finca),
//      lotes:[{id,nombre,sub,x,y}], puntos:[{nombre,tipo,x,y}], arboles:[{x,y,r,alto,col}], bordes:[[x,y]...] (límite de la finca) }
// Coordenadas del mundo: x al oriente y y al norte, en metros. En la escena: X = x - cx, Z = -(y - cy), Y = (altitud - zRef) * exag.
export async function createFinca(el, D, opt = {}) {
  const SIZE = D.size, G = Math.min(240, Math.max(120, Math.round(SIZE / 7)));
  let EX = opt.exag || 1.4; const zRef = D.zRef;
  const mobile = matchMedia('(max-width: 800px)').matches;
  const toS = (x, y) => [x - D.cx, -(y - D.cy)];
  const yOf = (x, y) => (D.H(x, y) - zRef) * EX;

  const renderer = baseRenderer(el), scene = new THREE.Scene();
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const camera = new THREE.PerspectiveCamera(40, 1, .5, 20000);
  const sky = new Sky(); sky.scale.setScalar(9000); scene.add(sky); const su = sky.material.uniforms; su.turbidity.value = 5; su.rayleigh.value = 1.4; su.mieCoefficient.value = .005; su.mieDirectionalG.value = .85;
  scene.fog = new THREE.FogExp2(0xd5dfe2, .66 / SIZE);

  // terreno con la textura que pinta la app
  const geo = new THREE.PlaneGeometry(SIZE, SIZE, G, G); geo.rotateX(-Math.PI / 2);
  const pa = geo.attributes.position, alt = new Float32Array(pa.count);
  for (let i = 0; i < pa.count; i++) alt[i] = D.H(pa.getX(i) + D.cx, -pa.getZ(i) + D.cy);
  const setHeights = () => { for (let i = 0; i < pa.count; i++) pa.setY(i, (alt[i] - zRef) * EX); pa.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); };
  setHeights();
  let tex = new THREE.CanvasTexture(D.tex); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const U = { uEx: { value: EX }, uRef: { value: zRef }, uStep: { value: D.paso || 10 }, uContour: { value: opt.contour ? 1 : 0 } };
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: .95 });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvY = position.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vY;uniform float uEx;uniform float uRef;uniform float uStep;uniform float uContour;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        if (uContour > .5) { float hm = vY / uEx + uRef; float d = abs(fract(hm / uStep + .5) - .5) * uStep; float w = fwidth(hm) * 1.2;
          float mayor = abs(fract(hm / (uStep * 5.0) + .5) - .5) * uStep * 5.0 < w ? .55 : .3;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, .97, .88), (1.0 - smoothstep(0.0, w, d)) * mayor); }`);
  };
  const terrain = new THREE.Mesh(geo, mat); terrain.receiveShadow = true; scene.add(terrain);
  // faldón: el bloque de tierra bajo el terreno, como una maqueta
  const skirtM = new THREE.MeshStandardMaterial({ color: 0x3b3328, roughness: 1, side: THREE.DoubleSide });
  let skirt = null;
  const buildSkirt = () => {
    if (skirt) { scene.remove(skirt); skirt.geometry.dispose(); }
    const pts = [], h = SIZE / 2, n = G, base = -Math.max(30, (Math.max(...alt) - Math.min(...alt)) * .25) * EX + (Math.min(...alt) - zRef) * EX;
    const edge = (x0, z0, x1, z1) => { for (let k = 0; k < n; k++) { const xa = x0 + (x1 - x0) * k / n, za = z0 + (z1 - z0) * k / n, xb = x0 + (x1 - x0) * (k + 1) / n, zb = z0 + (z1 - z0) * (k + 1) / n;
      const ya = yOf(xa + D.cx, -za + D.cy), yb = yOf(xb + D.cx, -zb + D.cy); pts.push(xa, ya, za, xb, yb, zb, xb, base, zb, xa, ya, za, xb, base, zb, xa, base, za); } };
    edge(-h, -h, h, -h); edge(h, -h, h, h); edge(h, h, -h, h); edge(-h, h, -h, -h);
    const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g2.computeVertexNormals();
    skirt = new THREE.Mesh(g2, skirtM); scene.add(skirt);
  };
  buildSkirt();

  // árboles: sombrío de la finca y bosque alrededor
  const treeGeo = new THREE.IcosahedronGeometry(1, 1), treeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .9, flatShading: true });
  const arb = (D.arboles || []).slice(0, mobile ? 1400 : 3200);
  const trees = new THREE.InstancedMesh(treeGeo, treeMat, Math.max(1, arb.length)); trees.castShadow = true; trees.receiveShadow = true;
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), sv = new THREE.Vector3(), pv = new THREE.Vector3(), colT = new THREE.Color();
  const placeTrees = () => { arb.forEach((t, i) => { const [x, z] = toS(t.x, t.y), s = t.r || 3, a = t.alto || s * 1.6; pv.set(x, yOf(t.x, t.y) + Math.max(s * .7, a * EX - s * .6), z); sv.set(s, s * (.85 + (i % 7) * .05) * Math.max(.8, Math.min(1.4, EX)), s); m4.compose(pv, q4, sv); trees.setMatrixAt(i, m4); }); trees.count = arb.length; trees.instanceMatrix.needsUpdate = true; };
  arb.forEach((t, i) => trees.setColorAt(i, colT.set(t.col || '#2c4a2a'))); placeTrees(); scene.add(trees);
  // troncos de los árboles grandes
  const trunkGeo = new THREE.CylinderGeometry(.16, .24, 1, 6), trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3626, roughness: 1 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, Math.max(1, arb.length)); trunks.castShadow = true;
  const placeTrunks = () => { let n = 0; arb.forEach((t, i) => { const s = t.r || 3, a = t.alto || s * 1.6; const hT = Math.max(s * .7, a * EX - s * .6); if (hT < 1.2) return; const [x, z] = toS(t.x, t.y);
    pv.set(x, yOf(t.x, t.y) + hT / 2, z); sv.set(s * .9, hT, s * .9); m4.compose(pv, q4, sv); trunks.setMatrixAt(n++, m4); }); trunks.count = n; trunks.instanceMatrix.needsUpdate = true; };
  placeTrunks(); scene.add(trunks);
  // cafetos: cada planta del lote, en sus surcos
  const shrubGeo = new THREE.IcosahedronGeometry(1, mobile ? 0 : 1), shrubMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .85, flatShading: true });
  let plantas = [], shrubs = null, plantSel = null;
  function setPlantas(list) {
    plantas = list || []; if (shrubs) { scene.remove(shrubs); shrubs.dispose(); shrubs = null; } if (!plantas.length) return;
    shrubs = new THREE.InstancedMesh(shrubGeo, shrubMat, plantas.length); shrubs.castShadow = !mobile || plantas.length < 6000; shrubs.receiveShadow = true;
    plantas.forEach((p, i) => shrubs.setColorAt(i, colT.set(p.col || '#2f5e2a'))); placeShrubs(); scene.add(shrubs);
  }
  function placeShrubs() { if (!shrubs) return; plantas.forEach((p, i) => { const [x, z] = toS(p.x, p.y), r = (p.r || .62) * (p.cod === plantSel ? 1.6 : 1), h = (p.h || 1.7) * (p.cod === plantSel ? 1.25 : 1);
    pv.set(x, yOf(p.x, p.y) + h * .5 * Math.max(1, EX * .75), z); sv.set(r, h * .5 * Math.max(1, EX * .75), r); m4.compose(pv, q4, sv); shrubs.setMatrixAt(i, m4); }); shrubs.instanceMatrix.needsUpdate = true; }
  function colorPlantas(fn) { if (!shrubs) return; plantas.forEach((p, i) => { const c = fn(p); if (c) { p.col = c; shrubs.setColorAt(i, colT.set(c)); } }); if (shrubs.instanceColor) shrubs.instanceColor.needsUpdate = true; }
  setPlantas(D.plantas);

  // construcciones de los puntos de la finca
  const grpB = new THREE.Group(); scene.add(grpB);
  const box = (g, w, h, d, col, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: col, roughness: .8 })); m.position.set(x, y + h / 2, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const roofOn = (g, w, d, y, col) => { const r = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(w, d) / 2 * 1.02, Math.min(w, d) * .42, 4), new THREE.MeshStandardMaterial({ color: col, roughness: .7 })); r.position.set(0, y + Math.min(w, d) * .21, 0); r.rotation.y = Math.PI / 4; r.scale.set(w / Math.hypot(w, d) * 1.41, 1, d / Math.hypot(w, d) * 1.41); r.castShadow = true; g.add(r); };
  const placeBuild = () => {
    grpB.clear();
    (D.puntos || []).forEach(p => {
      const g = new THREE.Group(), [x, z] = toS(p.x, p.y); g.position.set(x, yOf(p.x, p.y) - .3, z); g.rotation.y = p.rot || 0; const t = (p.tipo || '').toLowerCase();
      if (/casa|vivienda/.test(t)) { if (p.w) { box(g, p.w, 2.5, p.d, 0xe6dccb, 0, 0, 0); roofOn(g, p.w * 1.12, p.d * 1.18, 2.5, p.techo ? new THREE.Color(p.techo).getHex() : 0xa4472a); } else { box(g, 11, 3.2, 8, 0xf1ece2, 0, 0, 0); roofOn(g, 12.4, 9.4, 3.2, 0xa4472a); } }
      else if (/benefici/.test(t)) { box(g, 8, 2.8, 6, 0xe8e2d6, 0, 0, 0); roofOn(g, 9, 7, 2.8, 0x8f5a3c); }
      else if (/marquesina|secad|elba|paseras/.test(t)) { const dome = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 14, 20, 1, true, 0, Math.PI), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .55, roughness: .1, side: THREE.DoubleSide }));
        dome.rotation.z = Math.PI / 2; dome.rotation.x = Math.PI / 2; dome.position.y = .2; g.add(dome); box(g, 14, .3, 6.2, 0x8c7a5c, 0, 0, 0); }
      else if (/agua|nacim|tanque|quebrad/.test(t)) { const w = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, .5, 24), new THREE.MeshStandardMaterial({ color: 0x3f7fa6, roughness: .2, metalness: .2 })); w.position.y = .2; g.add(w); }
      else { const pst = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, 3, 8), new THREE.MeshStandardMaterial({ color: 0xe0442a })); pst.position.y = 1.5; g.add(pst); }
      g.scale.setScalar(Math.max(1, Math.min(1.6, EX * .8))); grpB.add(g);
    });
  };
  placeBuild();

  // luces y cielo
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.4); sun.castShadow = true; sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  const scam = sun.shadow.camera, sh = Math.min(SIZE / 2, Math.max(260, (D.r || 120) * 3.4)); scam.left = -sh; scam.right = sh; scam.top = sh; scam.bottom = -sh; scam.near = 10; scam.far = 6000; sun.shadow.bias = -.0004; sun.shadow.normalBias = .6;
  scene.add(sun, sun.target); const hemi = new THREE.HemisphereLight(0xd6e6ff, 0x44513a, .8); scene.add(hemi);
  const pmrem = new THREE.PMREMGenerator(renderer); let envRT = null;
  function setHour(hh) { const s = sunVector(hh); su.sunPosition.value.copy(s.v); sun.position.copy(s.v).multiplyScalar(2200); sun.target.position.set(0, 0, 0); sun.intensity = Math.max(.2, Math.min(2.6, s.elev / 12)); const warm = 1 - Math.min(1, Math.max(0, s.elev / 35)); sun.color.setHSL(.09, .5 + warm * .4, .78 - warm * .1);
    hemi.intensity = .4 + Math.max(0, s.elev) / 100; scene.fog.color.setHSL(.55 - warm * .48, .18 + warm * .15, .7); renderer.toneMappingExposure = .52 + Math.min(.2, Math.max(0, s.elev) / 200);
    if (envRT) envRT.dispose(); const tmp = new THREE.Scene(); tmp.add(sky.clone()); envRT = pmrem.fromScene(tmp); scene.environment = envRT.texture; }
  setHour(opt.hour ?? 7.2);

  // neblina baja que corre por el cañón, como en Neblina
  const mistT = cloudTexture(((D.seed || 7) % 97) + 5, 512, true); mistT.repeat.set(1.4, 1.4);
  const mist = new THREE.Mesh(new THREE.PlaneGeometry(SIZE * 1.6, SIZE * 1.6).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: mistT, transparent: true, opacity: .42, depthWrite: false, color: 0xffffff }));
  const mist2 = mist.clone(); mist2.material = mist.material.clone(); mist2.material.opacity = .24;
  const placeMist = () => { const lo = D.mistZ != null ? D.mistZ : D.zMin; mist.position.y = (lo - zRef + 8) * EX; mist2.position.y = mist.position.y + Math.max(30, (D.zMax - D.zMin) * .35) * EX; };
  placeMist(); scene.add(mist, mist2);

  // rótulos de lotes y construcciones
  const layer = document.createElement('div'); layer.className = 'gl-labels'; el.appendChild(layer);
  let tags = [], selId = null; const Lyr = { labels: true, mist: true };
  function buildTags() {
    layer.innerHTML = ''; tags = [];
    (D.lotes || []).forEach(l => { const d = document.createElement('button'); d.type = 'button'; d.className = 'gl-lbl lot'; d.innerHTML = '<b></b><span></span>'; d.firstChild.textContent = l.nombre; d.lastChild.textContent = l.sub || '';
      d.onclick = () => opt.onSelect && opt.onSelect(l.id); layer.appendChild(d); tags.push({ id: l.id, d, w: [l.x, l.y], lift: 7 }); });
    (D.puntos || []).filter(p => p.nombre).forEach(p => { const d = document.createElement('div'); d.className = 'gl-lbl home'; d.innerHTML = '<b></b>'; d.firstChild.textContent = p.nombre; layer.appendChild(d); tags.push({ d, w: [p.x, p.y], lift: 11, home: true }); });
    tags.forEach(t => { const [x, z] = toS(t.w[0], t.w[1]); t.v = new THREE.Vector3(x, yOf(t.w[0], t.w[1]) + t.lift * Math.max(1, EX * .8), z); });
  }
  buildTags();
  function select(id) { selId = id; tags.forEach(t => t.id && t.d.classList.toggle('sel', t.id === id)); }

  // controles (como Neblina: un dedo mueve, dos giran y acercan; en computador el clic derecho gira)
  const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.dampingFactor = .08;
  controls.maxPolarAngle = THREE.MathUtils.degToRad(82); controls.minDistance = 25; controls.maxDistance = SIZE * 1.6; controls.screenSpacePanning = false; controls.zoomToCursor = true;
  controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
  controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
  let anim = null;
  function moveCam(target, dist, polar, az, dur = 1200) {
    const c0 = camera.position.clone(), t0 = controls.target.clone(), t1 = target.clone();
    const c1 = t1.clone().add(new THREE.Vector3().setFromSphericalCoords(dist, polar, az)), st = performance.now();
    anim = now => { const k = Math.min(1, (now - st) / dur), e = ease(k); controls.target.lerpVectors(t0, t1, e); camera.position.lerpVectors(c0, c1, e).y += Math.sin(k * Math.PI) * c0.distanceTo(c1) * .15; if (k >= 1) anim = null; };
  }
  const center = () => { const [x, z] = toS(D.fx ?? D.cx, D.fy ?? D.cy); return new THREE.Vector3(x, yOf(D.fx ?? D.cx, D.fy ?? D.cy), z); };
  const homeDist = () => Math.min(SIZE * .85, (D.r || 120) * .62 * 4.2 + 200) * (el.clientWidth < 520 ? 1.08 : 1);
  function home(dur = 1200) { moveCam(center(), homeDist(), THREE.MathUtils.degToRad(60), D.az ?? .6, dur); }
  controls.target.copy(center()); camera.position.copy(controls.target).add(new THREE.Vector3().setFromSphericalCoords(homeDist() * 1.5, THREE.MathUtils.degToRad(64), (D.az ?? .6) - .5)); controls.update();
  home(1800);
  controls.autoRotate = false; controls.autoRotateSpeed = .35;
  function flyTo(x, y, dist, polar) { const [sx, sz] = toS(x, y); moveCam(new THREE.Vector3(sx, yOf(x, y), sz), dist || Math.max(90, (D.r || 120) * 1.4), THREE.MathUtils.degToRad(polar || 52), controls.getAzimuthalAngle()); }

  // clic sobre el terreno: la app decide qué lote es
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const pick = ev => { const r = renderer.domElement.getBoundingClientRect(); ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -(ev.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera); const t = ray.intersectObject(terrain)[0]; return t ? [t.point.x + D.cx, -t.point.z + D.cy] : null; };
  let downAt = null, lastMove = 0;
  renderer.domElement.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; controls.autoRotate = false; });
  renderer.domElement.addEventListener('pointerup', e => { if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return; const w = pick(e);
    if (shrubs && opt.onPlant) { const h = ray.intersectObject(shrubs)[0]; if (h && h.instanceId != null && plantas[h.instanceId]) { opt.onPlant(plantas[h.instanceId].cod); return; } }
    if (w && opt.onPick) opt.onPick(w[0], w[1]); });
  renderer.domElement.addEventListener('pointermove', e => { const now = performance.now(); if (now - lastMove < 70 || e.buttons) return; lastMove = now; if (!opt.onCursor) return; const w = pick(e); if (w) opt.onCursor(w[0], w[1], D.H(w[0], w[1])); });

  // tamaño y bucle
  const ro = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px'; camera.aspect = w / h; camera.updateProjectionMatrix(); });
  ro.observe(el);
  let raf = 0, alive = true; const v = new THREE.Vector3(), t0 = performance.now();
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame); if (document.hidden) return;
    if (anim) anim(now); controls.update(); const t = (now - t0) / 1000; mistT.offset.set(t * .004, t * .002);
    mist.visible = mist2.visible = Lyr.mist;
    const w = el.clientWidth, h = el.clientHeight, dist = camera.position.distanceTo(controls.target);
    tags.forEach(g => { v.copy(g.v).project(camera); const vis = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05 && (Lyr.labels || g.id === selId) && (!g.home || dist < (D.r || 120) * 2.4) && !(g.home && dist < (D.r || 120) * .9 && g.d.textContent !== (D.puntos[0] || {}).nombre);
      g.d.style.display = vis ? '' : 'none'; if (vis) g.d.style.transform = `translate(${(v.x + 1) / 2 * w}px,${(1 - v.y) / 2 * h}px)`; });
    if (opt.onFrame) opt.onFrame();
    renderer.render(scene, camera);
  }
  // curvas de nivel dentro del lindero: flotan ~3 m sobre el suelo, por encima del cafetal y del sombrío, con la cota de cada maestra
  let curvG = null, curvData = null, curvVis = true;
  const rotulo = t => { const c = document.createElement('canvas'); c.width = 160; c.height = 56; const x = c.getContext('2d'); x.font = '600 34px "JetBrains Mono", ui-monospace, monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const w = x.measureText(t).width; x.fillStyle = 'rgba(27,38,33,.82)'; x.beginPath(); if (x.roundRect) x.roundRect(80 - w / 2 - 10, 6, w + 20, 44, 10); else x.rect(80 - w / 2 - 10, 6, w + 20, 44); x.fill(); x.fillStyle = '#F6EBCB'; x.fillText(t, 80, 29); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; };
  const buildCurvas = () => {
    if (curvG) { scene.remove(curvG); curvG.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); curvG = null; }
    if (!curvData || !curvData.length) return; curvG = new THREE.Group();
    const mM = new THREE.LineBasicMaterial({ color: 0xfff4d6, transparent: true, opacity: .96, depthWrite: false, depthTest: false }), mN = new THREE.LineBasicMaterial({ color: 0xf6ebcb, transparent: true, opacity: .62, depthWrite: false, depthTest: false });
    curvData.forEach(c => { const pos = []; c.pts.forEach(([x, y]) => { const [sx, sz] = toS(x, y); pos.push(sx, yOf(x, y) + (c.alto ?? 3) * EX, sz); });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const ln = new THREE.Line(g, c.mayor ? mM : mN); ln.renderOrder = 6; curvG.add(ln);
      if (c.rotulo) { const [x, y] = c.rotulo.p, [sx, sz] = toS(x, y); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: rotulo(c.rotulo.t), transparent: true, depthWrite: false, depthTest: false })); sp.scale.set(13, 4.55, 1); sp.position.set(sx, yOf(x, y) + ((c.alto ?? 3) + 2.6) * EX, sz); sp.renderOrder = 7; curvG.add(sp); } });
    curvG.visible = curvVis; scene.add(curvG); };
  raf = requestAnimationFrame(frame);
  return {
    setHour, home, flyTo, select, setPlantas, colorPlantas,
    selPlanta(cod) { plantSel = cod; placeShrubs(); },
    _cam() { return { polar: controls.getPolarAngle() * 180 / Math.PI, dist: camera.position.distanceTo(controls.target), ty: controls.target.y, cy: camera.position.y, size: SIZE, ex: EX, zr: [D.zMin, D.zRef, D.zMax] }; },
    homeAt(x, y, dist, polar) { D.fx = x; D.fy = y; const [sx, sz] = toS(x, y); moveCam(new THREE.Vector3(sx, yOf(x, y), sz), dist, THREE.MathUtils.degToRad(polar || 55), controls.getAzimuthalAngle()); },
    setCurvas(list) { curvData = list; buildCurvas(); },
    setCurvasVisible(on) { curvVis = !!on; if (curvG) curvG.visible = curvVis; },
    setExag(e) { EX = e; U.uEx.value = e; setHeights(); buildSkirt(); buildCurvas(); placeTrees(); placeTrunks(); placeShrubs(); placeBuild(); placeMist(); buildTags(); select(selId); },
    setLayer(k, on) { if (k === 'contour') U.uContour.value = on ? 1 : 0; else Lyr[k] = on; },
    setTexture(cv) { const nt = new THREE.CanvasTexture(cv); nt.colorSpace = THREE.SRGBColorSpace; nt.anisotropy = tex.anisotropy; mat.map = nt; mat.needsUpdate = true; tex.dispose(); tex = nt; },
    spin(on) { controls.autoRotate = on; },
    zoom(f) { const d = camera.position.clone().sub(controls.target); moveCam(controls.target.clone(), d.length() * f, controls.getPolarAngle(), controls.getAzimuthalAngle(), 450); },
    tilt() { const p = controls.getPolarAngle(); moveCam(controls.target.clone(), camera.position.distanceTo(controls.target), p > .3 ? .02 : THREE.MathUtils.degToRad(54), controls.getAzimuthalAngle(), 800); },
    north() { moveCam(controls.target.clone(), camera.position.distanceTo(controls.target), controls.getPolarAngle(), 0, 700); },
    heading() { return controls.getAzimuthalAngle(); },
    snapshot() { renderer.render(scene, camera); return renderer.domElement.toDataURL('image/jpeg', .9); },
    dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); if (shrubs) shrubs.dispose(); trees.dispose(); trunks.dispose(); renderer.dispose(); pmrem.dispose(); envRT && envRT.dispose(); geo.dispose(); tex.dispose(); try { renderer.forceContextLoss(); } catch (e) {} renderer.domElement.remove(); layer.remove(); }
  };
}

export function supported() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }


// =====================================================================================================
// v156 · ATLAS DE CUATRO ESCALAS: Colombia → Santander → entorno de la finca (la finca usa createFinca)
// Datos: el relieve de Neblina para Colombia; Terrain Tiles (AWS Open Data, formato Terrarium, SRTM de la NASA)
// para Santander y el entorno, con un relieve sintético de respaldo; la textura se pinta aquí mismo con el
// relieve (bosque, potrero, cultivos, páramo, cañones secos, ríos por acumulación de flujo y sombreado suave).
// =====================================================================================================
const KM_LON0 = lat => 111.32 * Math.cos(lat * Math.PI / 180);
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

let NAC156 = null;
export async function nacional156(onp = () => {}) {
  if (NAC156) return NAC156;
  const U0 = n => new URL(n, import.meta.url).href;
  const meta = await (await fetch(U0('terrain.json'))).json();
  let a = 0, b = 0, ta = 0, tb = 0; const rep = () => onp(a + b, (ta || 380000) + (tb || 680000));
  const [hb, ib] = await Promise.all([fetchProgress(U0('height.png'), (g, t) => { a = g; ta = t; rep(); }), fetchProgress(U0('albedo.jpg'), (g, t) => { b = g; tb = t; rep(); })]);
  const hbm = await createImageBitmap(new Blob([hb], { type: 'image/png' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const cv = document.createElement('canvas'); cv.width = hbm.width; cv.height = hbm.height; const c2 = cv.getContext('2d', { willReadFrequently: true }); c2.drawImage(hbm, 0, 0);
  const px = c2.getImageData(0, 0, cv.width, cv.height).data, H = new Float32Array(cv.width * cv.height);
  for (let i = 0; i < H.length; i++) H[i] = px[i * 4] * 256 + px[i * 4 + 1] - meta.off;
  const img = await createImageBitmap(new Blob([ib], { type: 'image/jpeg' }));
  const [L0, B0, L1, B1] = meta.bounds, gw = meta.w, gh = meta.h;
  const at = (lon, lat) => { const fx = (lon - L0) / (L1 - L0) * (gw - 1), fy = (B1 - lat) / (B1 - B0) * (gh - 1);
    const x = Math.max(0, Math.min(gw - 2, Math.floor(fx))), y = Math.max(0, Math.min(gh - 2, Math.floor(fy))), u = clamp01(fx - x), v = clamp01(fy - y), i = y * gw + x;
    return H[i] * (1 - u) * (1 - v) + H[i + 1] * u * (1 - v) + H[i + gw] * (1 - u) * v + H[i + gw + 1] * u * v; };
  NAC156 = { meta, H, img, w: gw, h: gh, bounds: meta.bounds, at }; return NAC156;
}

// ---- Terrain Tiles (Terrarium): gratis y sin clave ----
const TX = (lon, z) => (lon + 180) / 360 * 2 ** z;
const TY = (lat, z) => { const p = lat * Math.PI / 180; return (1 - Math.log(Math.tan(p) + 1 / Math.cos(p)) / Math.PI) / 2 * 2 ** z; };
export async function terrarium156(bounds, z, o = {}) {
  const [L0, B0, L1, B1] = bounds;
  const X0 = Math.floor(TX(L0, z)), X1 = Math.floor(TX(L1, z)), Y0 = Math.floor(TY(B1, z)), Y1 = Math.floor(TY(B0, z));
  const nx = X1 - X0 + 1, ny = Y1 - Y0 + 1; if (nx * ny > (o.max || 40)) throw new Error('demasiadas teselas ' + nx * ny);
  const W = nx * 256, Hh = ny * 256, cv = document.createElement('canvas'); cv.width = W; cv.height = Hh; const cx = cv.getContext('2d', { willReadFrequently: true });
  const ctl = new AbortController(), tope = setTimeout(() => ctl.abort(), o.ms || 12000); let hechas = 0;
  try {
    await Promise.all([...Array(nx * ny).keys()].map(async k => { const x = X0 + k % nx, y = Y0 + Math.floor(k / nx);
      const r = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`, { signal: ctl.signal, mode: 'cors' }); if (!r.ok) throw new Error('tesela ' + r.status);
      const bm = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); cx.drawImage(bm, (x - X0) * 256, (y - Y0) * 256); hechas++; o.onp && o.onp(hechas, nx * ny); }));
  } finally { clearTimeout(tope); }
  const px = cx.getImageData(0, 0, W, Hh).data, E = new Float32Array(W * Hh);
  for (let i = 0; i < E.length; i++) E[i] = px[i * 4] * 256 + px[i * 4 + 1] + px[i * 4 + 2] / 256 - 32768;
  return (lon, lat) => { const fx = (TX(lon, z) - X0) * 256 - .5, fy = (TY(lat, z) - Y0) * 256 - .5;
    const ix = Math.max(0, Math.min(W - 2, Math.floor(fx))), iy = Math.max(0, Math.min(Hh - 2, Math.floor(fy))), u = clamp01(fx - ix), v = clamp01(fy - iy), i = iy * W + ix;
    return E[i] * (1 - u) * (1 - v) + E[i + 1] * u * (1 - v) + E[i + W] * (1 - u) * v + E[i + W + 1] * u * v; };
}
export function grilla156(fn, bounds, w, h) {
  const [L0, B0, L1, B1] = bounds, H = new Float32Array(w * h);
  for (let j = 0; j < h; j++) { const la = B1 - (B1 - B0) * j / (h - 1); for (let i = 0; i < w; i++) H[j * w + i] = fn(L0 + (L1 - L0) * i / (w - 1), la); }
  return H;
}
// relieve de respaldo: el modelo nacional ampliado con detalle fractal (crestas y cañadas) que crece con la montaña
export function fractal156(H, w, h, bounds, seed, k = {}) {
  const N = makeNoise(seed), [L0, B0, L1, B1] = bounds, lat0 = (B0 + B1) / 2, kmx = (L1 - L0) * KM_LON0(lat0) / (w - 1), kmy = (B1 - B0) * KM_LAT / (h - 1);
  const esc = k.esc || 18, amp = k.amp || 1, out = new Float32Array(H.length);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = i * kmx / esc, y = j * kmy / esc, b = H[j * w + i];
    let r = 0, a = 1, f = 1, t = 0; for (let o = 0; o < 6; o++) { const n = 1 - Math.abs(N(x * f + o * 7.1, y * f - o * 3.3)); r += a * n * n; t += a; a *= .5; f *= 2.07; }
    r = r / t - .42; const m = sstep(150, 1400, b) * .85 + .15;
    out[j * w + i] = b + r * (k.base || 900) * m * amp + N.fbm(x * .35 + 40, y * .35, 4) * 260 * m * amp;
  }
  return out;
}

// ---- hidrología: relleno de depresiones por prioridad (Barnes) y acumulación de flujo ----
function flujo156(H, w, h) {
  const n = w * h, Z = new Float32Array(H), done = new Uint8Array(n), par = new Int32Array(n).fill(-1), orden = new Int32Array(n);
  const hp = new Int32Array(n); let hs = 0;
  const up = i => { const v = hp[i], zv = Z[v]; while (i > 0) { const p = (i - 1) >> 1; if (Z[hp[p]] <= zv) break; hp[i] = hp[p]; i = p; } hp[i] = v; };
  const push = v => { hp[hs] = v; up(hs++); };
  const pop = () => { const top = hp[0], last = hp[--hs]; if (hs > 0) { let i = 0; const zl = Z[last]; for (;;) { let c = 2 * i + 1; if (c >= hs) break; if (c + 1 < hs && Z[hp[c + 1]] < Z[hp[c]]) c++; if (Z[hp[c]] >= zl) break; hp[i] = hp[c]; i = c; } hp[i] = last; } return top; };
  for (let i = 0; i < w; i++) { [i, (h - 1) * w + i].forEach(v => { if (!done[v]) { done[v] = 1; push(v); } }); }
  for (let j = 1; j < h - 1; j++) { [j * w, j * w + w - 1].forEach(v => { if (!done[v]) { done[v] = 1; push(v); } }); }
  let k = 0; const D = [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1];
  while (hs) { const c = pop(); orden[k++] = c; const cx = c % w;
    for (let d = 0; d < 8; d++) { const nb = c + D[d]; if (nb < 0 || nb >= n) continue; const nx = nb % w; if (Math.abs(nx - cx) > 1 || done[nb]) continue;
      done[nb] = 1; par[nb] = c; if (Z[nb] <= Z[c]) Z[nb] = Z[c] + 1e-3; push(nb); } }
  const acc = new Float32Array(n).fill(1);
  for (let q = n - 1; q >= 0; q--) { const c = orden[q], p = par[c]; if (p >= 0) acc[p] += acc[c]; }
  return { acc, par };
}
function cajaBlur(A, w, h, r) {
  const t = new Float32Array(A.length), o = new Float32Array(A.length);
  for (let j = 0; j < h; j++) { let s = 0; const row = j * w; for (let i = -r; i <= r; i++) s += A[row + Math.max(0, Math.min(w - 1, i))];
    for (let i = 0; i < w; i++) { t[row + i] = s / (2 * r + 1); s += A[row + Math.min(w - 1, i + r + 1)] - A[row + Math.max(0, i - r)]; } }
  for (let i = 0; i < w; i++) { let s = 0; for (let j = -r; j <= r; j++) s += t[Math.max(0, Math.min(h - 1, j)) * w + i];
    for (let j = 0; j < h; j++) { o[j * w + i] = s / (2 * r + 1); s += t[Math.min(h - 1, j + r + 1) * w + i] - t[Math.max(0, j - r) * w + i]; } }
  return o;
}
function blur3(A, w, h, r) { let b = A; for (let k = 0; k < 3; k++) b = cajaBlur(b, w, h, r); return b; }
function tablaRuido(seed, S = 256) {
  const N = makeNoise(seed), T = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S, v = y / S, P = 8, s = (a, b) => N.fbm(a * P, b * P, 5, .55);
    T[y * S + x] = s(u, v) * (1 - u) * (1 - v) + s(u - 1, v) * u * (1 - v) + s(u, v - 1) * (1 - u) * v + s(u - 1, v - 1) * u * v; }
  const f = (x, y) => { x = ((x % S) + S) % S; y = ((y % S) + S) % S; const ix = x | 0, iy = y | 0, u = x - ix, v = y - iy, i1 = (ix + 1) % S, j1 = (iy + 1) % S;
    return T[iy * S + ix] * (1 - u) * (1 - v) + T[iy * S + i1] * u * (1 - v) + T[j1 * S + ix] * (1 - u) * v + T[j1 * S + i1] * u * v; };
  return f;
}
function hash2(x, y, s) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

// ---- textura pintada con el relieve ----
// o: { TW, modo: 'region'|'entorno', seed, rio: { umbral, ancho }, pueblos:[{lon,lat,r(m)}] }
export function pintar156(H, w, h, bounds, o = {}) {
  const [L0, B0, L1, B1] = bounds, lat0 = (B0 + B1) / 2, dxm = (L1 - L0) * KM_LON0(lat0) * 1000 / (w - 1), dym = (B1 - B0) * KM_LAT * 1000 / (h - 1);
  const TW = o.TW || 2048, TH = Math.round(TW * ((B1 - B0) * KM_LAT) / ((L1 - L0) * KM_LON0(lat0))), ent = o.modo === 'entorno';
  const mpp = (L1 - L0) * KM_LON0(lat0) * 1000 / TW, seed = o.seed || 7;
  // campos por celda
  const n = w * h, SL = new Float32Array(n), SH = new Float32Array(n);
  const Lx = -.5, Ly = .55, Lz = .67; // luz horneada desde el noroccidente
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const a = H[j * w + Math.max(0, i - 1)], b = H[j * w + Math.min(w - 1, i + 1)], c = H[Math.max(0, j - 1) * w + i], d = H[Math.min(h - 1, j + 1) * w + i];
    const gx = (b - a) / (2 * dxm), gy = (c - d) / (2 * dym), m = Math.hypot(gx, gy); SL[j * w + i] = m;
    const inv = 1 / Math.sqrt(gx * gx + gy * gy + 1); SH[j * w + i] = (-gx * Lx - gy * Ly + Lz) * inv;
  }
  const rad = Math.max(2, Math.round((ent ? 700 : 9000) / dxm)), BL = blur3(H, w, h, Math.max(1, Math.round(rad / 2))), REL = new Float32Array(n);
  for (let i = 0; i < n; i++) REL[i] = H[i] - BL[i];
  const FL = flujo156(H, w, h), ACC = FL.acc, cellKm2 = dxm * dym / 1e6;
  const LA = new Float32Array(n); for (let i = 0; i < n; i++) LA[i] = Math.log10(ACC[i] * cellKm2 + 1e-6); // log10 del área drenada en km²
  const NZ = tablaRuido(seed), NZ2 = tablaRuido(seed + 31);
  const cv = document.createElement('canvas'); cv.width = TW; cv.height = TH; const ctx = cv.getContext('2d'); const img = ctx.createImageData(TW, TH), D = img.data;
  const smp = (A, gx, gy) => { const ix = Math.min(w - 2, gx | 0), iy = Math.min(h - 2, gy | 0), u = gx - ix, v = gy - iy, i = iy * w + ix; return A[i] * (1 - u) * (1 - v) + A[i + 1] * u * (1 - v) + A[i + w] * (1 - u) * v + A[i + w + 1] * u * v; };
  // paleta (sRGB) pensada para los Andes de Santander
  const C = { potrero: [148, 158, 96], potrero2: [126, 144, 80], selva: [44, 76, 42], bosque: [38, 66, 40], cafe: [62, 96, 48], cafeSom: [50, 84, 44], cana: [132, 162, 78],
    rastrojo: [112, 120, 70], nubl: [36, 58, 48], paramo: [138, 128, 88], paramo2: [118, 112, 80], roca: [128, 122, 112], seco: [182, 154, 108], seco2: [160, 132, 92], barbecho: [150, 126, 90] };
  const pueblos = (o.pueblos || []).map(p => ({ x: (p.lon - L0) / (L1 - L0) * TW, y: (B1 - p.lat) / (B1 - B0) * TH, r: (p.r || 450) / mpp }));
  const cel = ent ? Math.max(6, 150 / mpp) : 0;
  for (let py = 0; py < TH; py++) {
    const gy = py / (TH - 1) * (h - 1);
    for (let px = 0; px < TW; px++) {
      const gx = px / (TW - 1) * (w - 1);
      const a = smp(H, gx, gy), s = smp(SL, gx, gy), rel = smp(REL, gx, gy), sh = smp(SH, gx, gy), la = smp(LA, gx, gy);
      const wx = px * mpp, wy = py * mpp; // metros
      const n1 = NZ(wx / (ent ? 1800 : 26000) * 32, wy / (ent ? 1800 : 26000) * 32), n2 = NZ2(wx / (ent ? 260 : 3800) * 32, wy / (ent ? 260 : 3800) * 32), n3 = NZ(wx / (ent ? 40 : 700) * 32 + 50, wy / (ent ? 40 : 700) * 32);
      let col;
      // bosque: pendientes fuertes, cañadas con agua y manchas al azar
      const ripa = ent ? sstep(-1.2, -.4, la) : sstep(1.4, 2.4, la) * .35;
      let fb = .28 + sstep(.35, .95, s) * .75 + n1 * .55 + ripa * .5 - (a < 450 ? .18 : 0);
      if (!ent) {
        const f = sstep(.46, .56, fb + n2 * .35);
        const bajo = mixc(mixc(C.potrero, C.potrero2, clamp01(.5 + n2)), C.selva, f);
        const medio = mixc(mixc(C.cafe, C.rastrojo, clamp01(.45 + n2 * 1.2)), C.bosque, f);
        const alto = mixc(C.nubl, C.bosque, clamp01(.4 + n2));
        const par = mixc(mixc(C.paramo, C.paramo2, clamp01(.5 + n2)), C.roca, sstep(.5, 1.1, s));
        col = bajo; col = mixc(col, medio, sstep(700, 1100, a + n1 * 150)); col = mixc(col, alto, sstep(2300, 2700, a + n1 * 180)); col = mixc(col, par, sstep(3050, 3350, a + n1 * 160));
        const seca = sstep(-260, -720, rel) * sstep(250, 650, a) * (1 - sstep(1700, 2200, a)) * (.55 + .45 * sstep(.15, .5, s));
        col = mixc(col, mixc(C.seco, C.seco2, clamp01(.5 + n2)), clamp01(seca * 1.15));
        const k = .92 + n3 * .16; col = [col[0] * k, col[1] * k, col[2] * k];
      } else {
        // zonas de uso coherentes (bosque en cañadas y filos empinados, cafetal en la franja, potrero y caña) partidas en parcelas con cercas vivas
        const wq = NZ2(wx / 1400 * 32 + 9, wy / 1400 * 32) * 1.1, jx = wx / 175 + wq, jy = wy / 120 + NZ(wx / 1400 * 32 - 5, wy / 1400 * 32 + 3) * 1.1, ix = Math.floor(jx), iy = Math.floor(jy); let d1 = 9, d2 = 9, id = 0;
        for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) { const qx = ix + xx, qy = iy + yy, cx = qx + hash2(qx, qy, seed), cy = qy + hash2(qx, qy, seed + 1), d = (jx - cx) ** 2 + (jy - cy) ** 2;
          if (d < d1) { d2 = d1; d1 = d; id = qx * 7919 + qy; } else if (d < d2) d2 = d; }
        const r = hash2(id, 3, seed + 2), r2 = hash2(id, 5, seed + 3), borde = Math.sqrt(d2) - Math.sqrt(d1);
        const zona = clamp01(.5 + NZ(wx / 2200 * 32 + 21, wy / 2200 * 32 - 7) * 1.5 + NZ2(wx / 700 * 32 - 4, wy / 700 * 32 + 8) * .35 + (r - .5) * .16);
        const copa = clamp01(.5 + NZ(wx / 46 * 32 + 3, wy / 46 * 32 + 11) * 1.4 + NZ2(wx / 18 * 32, wy / 18 * 32) * .6);
        if (fb + (r - .5) * .12 > .8 || a > 2750) { col = mixc(mixc(C.bosque, C.selva, clamp01(.5 + n2 * .9)), C.nubl, sstep(2450, 2900, a)); const k2 = .74 + copa * .5; col = [col[0] * k2, col[1] * k2, col[2] * k2]; }
        else if (a > 3150) col = mixc(C.paramo, C.paramo2, clamp01(.5 + n2));
        else { const caf = sstep(1150, 1350, a) * (1 - sstep(2150, 2350, a));
          if (zona < .22 + caf * .26) { col = mixc(C.cafe, C.cafeSom, r2); const k2 = .84 + copa * .3; col = [col[0] * k2, col[1] * k2, col[2] * k2]; }
          else if (zona < .31 + caf * .26 && a < 2050) col = mixc(C.cana, C.potrero, r * .35);
          else { col = mixc(C.potrero, C.potrero2, clamp01(r2 * .45 + .25 + n2 * .45)); if (r > .975) col = mixc(col, C.barbecho, .55); col = mixc(col, C.rastrojo, clamp01(n3 * .9 + .1) * .3); const g2 = .95 + copa * .1; col = [col[0] * g2, col[1] * g2, col[2] * g2]; } }
        if (borde < .045) col = mixc(col, [58, 84, 48], .36 * (1 - borde / .045));
        for (const p of pueblos) { const dd = Math.hypot(px - p.x, py - p.y); if (dd < p.r * (1 + n2 * .35)) { const bx = Math.floor(wx / 28), by = Math.floor(wy / 28), q = hash2(bx, by, 9);
          const calle = (wx % 28 < 5) || (wy % 28 < 5); col = calle ? [158, 152, 140] : q < .62 ? [176, 102, 74] : q < .85 ? [214, 206, 192] : [96, 120, 70]; } }
        const k = .94 + n3 * .12; col = [col[0] * k, col[1] * k, col[2] * k];
      }
      // sombreado horneado suave, oclusión en cañadas y brillo en filos
      const ao = 1 + Math.max(-.22, Math.min(.12, rel / (ent ? 260 : 2200)));
      const L = (.68 + .42 * Math.max(0, sh)) * ao;
      const i4 = (py * TW + px) * 4; D[i4] = Math.min(255, col[0] * L); D[i4 + 1] = Math.min(255, col[1] * L); D[i4 + 2] = Math.min(255, col[2] * L); D[i4 + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  // ríos y quebradas: siguen la red de drenaje, con curvas suaves y ancho según el área que drenan
  const um = o.rio && o.rio.umbral != null ? o.rio.umbral : (ent ? .35 : 1.6), anc = o.rio && o.rio.ancho || (ent ? 1 : 1);
  const sx = TW / (w - 1), sy = TH / (h - 1), pos = i => [(i % w) * sx, Math.floor(i / w) * sy];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const tramos = [];
  for (let i = 0; i < n; i++) { if (LA[i] < um) continue; const p = FL.par[i]; if (p < 0) continue; const q = FL.par[p]; tramos.push([i, p, q, LA[i]]); }
  tramos.sort((a, b) => a[3] - b[3]);
  tramos.forEach(([i, p, q, l]) => { const A = pos(i), B = pos(p), Cq = q >= 0 ? pos(q) : B, m1 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], m2 = [(B[0] + Cq[0]) / 2, (B[1] + Cq[1]) / 2];
    const t = (l - um), wdt = ent ? Math.max(.9, Math.min(7, (.8 + t * 1.9) * anc * 2048 / TW * (TW / 2048))) : Math.max(.8, Math.min(9, .7 + t * 1.35 * anc));
    ctx.strokeStyle = ent ? `rgba(${66 - t * 6},${100 + t * 4},${108 + t * 8},${Math.min(.9, .42 + t * .3)})` : `rgba(${84 - t * 10},${118 - t * 2},${130 + t * 4},${Math.min(.92, .32 + t * .3)})`;
    ctx.lineWidth = wdt; ctx.beginPath(); ctx.moveTo(m1[0], m1[1]); ctx.quadraticCurveTo(B[0], B[1], m2[0], m2[1]); ctx.stroke(); });
  return { cv, TW, TH, acc: ACC, la: LA };
}
// dibuja una línea en coordenadas geográficas sobre una textura norte arriba
export function trazo156(cv, bounds, pts, est = {}) {
  const [L0, B0, L1, B1] = bounds, ctx = cv.getContext('2d'), X = lon => (lon - L0) / (L1 - L0) * cv.width, Y = lat => (B1 - lat) / (B1 - B0) * cv.height;
  const ruta = () => { ctx.beginPath(); pts.forEach(([lo, la], k) => k ? ctx.lineTo(X(lo), Y(la)) : ctx.moveTo(X(lo), Y(la))); if (est.cerrar !== false) ctx.closePath(); };
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (est.relleno) { ruta(); ctx.fillStyle = est.relleno; ctx.fill(); }
  if (est.halo) { ruta(); ctx.strokeStyle = est.halo; ctx.lineWidth = (est.ancho || 3) * 4; ctx.globalAlpha = .35; ctx.stroke(); ctx.globalAlpha = 1; }
  ruta(); ctx.strokeStyle = est.color || '#E9C77E'; ctx.lineWidth = est.ancho || 3; if (est.guion) ctx.setLineDash(est.guion); ctx.stroke(); ctx.restore();
}


// ---- paisaje procedural (v157): uso del suelo dibujado en la tarjeta de video con el mismo cálculo que siembra los árboles ----
// Hash exacto en coma flotante (permutación módulo 289): da lo mismo en el teléfono, en el computador y en JavaScript,
// así los árboles 3D caen justo sobre el bosque, las cercas vivas y el sombrío que pinta el sombreador.
const md157 = x => ((x % 289) + 289) % 289;
const pm157 = x => md157((x * 34 + 1) * x);
const hh157 = (x, y) => pm157(pm157(md157(x)) + md157(y)) / 289;
const hj157 = (x, y) => pm157(pm157(md157(y + 113) + 11) + md157(x + 71)) / 289;
const ss157 = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function vn157(x, y) { const ix = Math.floor(x), iy = Math.floor(y); let fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hh157(ix, iy), b = hh157(ix + 1, iy), c = hh157(ix, iy + 1), d = hh157(ix + 1, iy + 1); return (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy; }
function fb157(x, y) { let s = 0, a = .5; for (let i = 0; i < 4; i++) { s += a * vn157(x, y); x = x * 2.03 + 17.3; y = y * 2.03 + 9.1; a *= .5; } return s; }
function vor157(x, y) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy; let d1 = 9, d2 = 9, cx = 0, cy = 0;
  for (let gy = -1; gy <= 1; gy++) for (let gx = -1; gx <= 1; gx++) { const ox = hh157(ix + gx, iy + gy) * .85 + .075, oy = hj157(ix + gx, iy + gy) * .85 + .075, rx = gx + ox - fx, ry = gy + oy - fy, d = rx * rx + ry * ry;
    if (d < d1) { d2 = d1; d1 = d; cx = ix + gx; cy = iy + gy; } else if (d < d2) d2 = d; }
  return [Math.sqrt(d2) - Math.sqrt(d1), hj157(cx + 5, cy + 3), hh157(cx + 41, cy + 7)]; }
// uso del suelo en un punto (metros desde el centro, z hacia el sur): 0 potrero, 1 bosque, 2 cafetal, 3 caña, 4 rastrojo, 5 tierra
export function uso157(wx, wz, hm, slope, rib) {
  const cellM = 240 + (125 - 240) * ss157(600, 1600, hm); let qx = wx / cellM, qz = wz / cellM;
  const ux = fb157(qx * .55 + 3.1, qz * .55 + 3.1), uz = fb157(qx * .55 - 7.3, qz * .55 - 7.3); qx += ux * 1.1; qz += uz * 1.1;
  const z = vor157(qx / 2.3 + 11.0, qz / 2.3 + 11.0), v = vor157(qx, qz), steep = ss157(.45, .75, slope), belt = ss157(1150, 1300, hm) * (1 - ss157(2050, 2250, hm));
  const cold = ss157(2200, 2700, hm), warm = 1 - ss157(800, 1200, hm), r = z[1];
  const pF = .14 + (.36 - .14) * cold + steep * .75 + rib * .7, pC = belt * .44, pK = (1 - cold) * (belt * .10 + warm * .16), pR = .08;
  let c = 0; if (r < pF) c = 1; else if (r < pF + pC) c = 2; else if (r < pF + pC + pK) c = 3; else if (r < pF + pC + pK + pR) c = 4; else if (v[2] < .1) c = 5;
  const cerca = z[0] < .03 || (v[0] < .03 && v[1] > .55);
  return { c, borde: cerca ? 0 : 1, tono: v[2], cellM, som: c === 2 ? ss157(.62, .7, fb157(wx / 9 + v[2] * 9, wz / 9 + v[2] * 9)) : 0 };
}
const GLSL157 = `
float md7(float x){return mod(x,289.0);}
float pm7(float x){return md7((x*34.0+1.0)*x);}
float hh7(vec2 i){return pm7(pm7(md7(i.x))+md7(i.y))/289.0;}
float hj7(vec2 i){return pm7(pm7(md7(i.y+113.0)+11.0)+md7(i.x+71.0))/289.0;}
float vn7(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);float a=hh7(i),b=hh7(i+vec2(1,0)),c=hh7(i+vec2(0,1)),d=hh7(i+vec2(1,1));return (a+(b-a)*f.x)+((c+(d-c)*f.x)-(a+(b-a)*f.x))*f.y;}
float fb7(vec2 p){float s=0.0,a=.5;for(int i=0;i<4;i++){s+=a*vn7(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return s;}
vec3 vor7(vec2 p){vec2 i=floor(p),f=fract(p);float d1=9.0,d2=9.0;vec2 id=vec2(0);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=vec2(hh7(i+g),hj7(i+g))*.85+.075;vec2 r=g+o-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=i+g;}else if(d<d2)d2=d;}
 return vec3(sqrt(d2)-sqrt(d1),hj7(id+vec2(5.0,3.0)),hh7(id+vec2(41.0,7.0)));}`;
const PROC157 = `
 vec3 base7 = diffuseColor.rgb;
 float hm = vY7 / uEx7 * 1000.0 + uBase7;
 vec2 wm = vW * 1000.0;
 float px = length(fwidth(wm));
 vec4 mk = texture2D(uMask7, vEd);
 vec4 ov = texture2D(uOver7, vEd);
 float nB = fb7(wm / 700.0), nS = fb7(wm / 90.0);
 vec3 pal = mix(vec3(.60, .64, .34), vec3(.30, .52, .20), smoothstep(300.0, 1100.0, hm + nB * 250.0));
 pal = mix(pal, vec3(.15, .39, .15), smoothstep(1500.0, 2300.0, hm + nB * 300.0));
 pal = mix(pal, vec3(.47, .49, .29), smoothstep(2900.0, 3500.0, hm + nB * 250.0));
 pal = mix(pal, vec3(.92, .94, .96), smoothstep(4700.0, 4900.0, hm + nS * 200.0));
 float ridge = clamp(vC7, 0.0, 1.0), valley = clamp(-vC7, 0.0, 1.0);
 pal = mix(pal, vec3(.66, .66, .42), ridge * .55 * (1.0 - smoothstep(4500.0, 4800.0, hm)));
 pal = mix(pal, pal * vec3(.55, .78, .55), valley * .6);
 pal *= .9 + .2 * nS;
 vec3 col = mix(pow(pal, vec3(2.2)), base7, uBaseMix7);
 float cellM = mix(240.0, 125.0, smoothstep(600.0, 1600.0, hm));
 vec2 wq = wm / cellM; wq += vec2(fb7(wq * .55 + 3.1), fb7(wq * .55 - 7.3)) * 1.1;
 vec3 zv = vor7(wq / 2.3 + 11.0), vv = vor7(wq);
 float det = uDet7 * (1.0 - smoothstep(cellM * .06, cellM * .35, px));
 float steep = smoothstep(.45, .75, vS7), cliff = smoothstep(.95, 1.35, vS7);
 float belt = smoothstep(1150.0, 1300.0, hm) * (1.0 - smoothstep(2050.0, 2250.0, hm));
 float cold = smoothstep(2200.0, 2700.0, hm), paramo = smoothstep(3200.0, 3500.0, hm), warm = 1.0 - smoothstep(800.0, 1200.0, hm);
 float r = zv.y;
 float pF = mix(.14, .36, cold) + steep * .75 + mk.g * .7, pC = belt * .44, pK = (1.0 - cold) * (belt * .10 + warm * .16), pR = .08;
 float m1 = fb7(wm / 7.0), m2 = fb7(wm / 2.3), tz = mix(zv.z, vv.z, .4);
 vec3 cF = vec3(.08, .19, .08) * (.5 + 1.0 * fb7(wm / 6.0)) * (.8 + .4 * m2);
 vec3 lu = mix(vec3(.38, .46, .22), vec3(.48, .50, .27), tz) * (.8 + .32 * fb7(wm / 16.0)) * (.94 + .12 * m2) * (.94 + .1 * nB);
 float terr = .5 + .5 * sin(hm * 1.7 + fb7(wm / 25.0) * 5.0);
 bool forest = r < pF;
 if (forest) lu = cF; else if (r >= pF + pC + pK + pR && vv.z >= .1) lu *= mix(1.0, .9 + .1 * terr, (1.0 - smoothstep(.3, 1.3, px)) * smoothstep(.15, .4, vS7));
 else if (r < pF + pC) { lu = vec3(.13, .27, .11) * (.88 + .2 * tz) * (.9 + .25 * m2); float rows = .5 + .5 * sin(hm * 9.0 + fb7(wm / 30.0) * 6.0); lu *= mix(1.0, .8 + .32 * rows, 1.0 - smoothstep(.25, .9, px));
   float som = smoothstep(.62, .7, fb7(wm / 9.0 + vv.z * 9.0)); lu = mix(lu, cF * 1.1, som * .8); }
 else if (r < pF + pC + pK) lu = vec3(.48, .54, .24) * (.9 + .12 * m2) * (.92 + .1 * tz);
 else if (r < pF + pC + pK + pR) lu = mix(vec3(.26, .34, .15), vec3(.36, .40, .20), m1);
 else if (vv.z < .1) { lu = mix(vec3(.42, .33, .23), vec3(.50, .40, .29), m2); float rows = .5 + .5 * sin((wm.x * .7 + wm.y * .7) * 1.6); lu *= mix(1.0, .86 + .22 * rows, 1.0 - smoothstep(.5, 1.6, px)); }
 lu = mix(lu, mix(vec3(.40, .40, .25), vec3(.50, .46, .30), m1), paramo);
 // cercas vivas: el borde de cada zona siempre y, dentro, solo algunas divisiones; con huecos, como en el campo
 float ew = .03 + px / cellM * 1.4, gap = smoothstep(.25, .45, fb7(wm / 45.0));
 float hedge = max(1.0 - smoothstep(.0, ew, zv.x), (1.0 - smoothstep(.0, ew, vv.x)) * step(.55, vv.y)) * gap;
 float faint = (1.0 - smoothstep(.0, ew * .6, vv.x)) * .25;
 if (!forest) { lu = mix(lu, cF * .95, hedge * .9 * (1.0 - paramo)); lu *= 1.0 - faint * (1.0 - hedge); }
 lu = mix(lu, lu * vec3(1.12, 1.08, .92), ridge * .4); lu = mix(lu, lu * .78, valley * .5);
 col = mix(col, pow(lu, vec3(2.2)), det);
 col = mix(col, pow(vec3(.47, .44, .36) * (.8 + .3 * fb7(wm / 40.0)), vec3(2.2)), cliff * (1.0 - paramo * .5));
 col = mix(col, col * vec3(.7, .85, .7), clamp(mk.g * 1.4, 0.0, 1.0) * .75 * (1.0 - det));
 col = mix(col, pow(vec3(.36, .58, .70), vec3(2.2)), clamp(mk.r * 1.15, 0.0, 1.0) * .92);
 if (mk.b > .02) { float fu = smoothstep(.12, .55, mk.b);
   vec2 q = wm / 46.0; vec2 qi = floor(q), qf = fract(q); float calle = 1.0 - step(.11, qf.x) * step(.11, qf.y) * step(qf.x, .97) * step(qf.y, .97);
   vec2 c = (wm / 46.0 - qi) * 5.0; vec2 ci = floor(c), cf = fract(c); float casa = step(.08, cf.x) * step(.08, cf.y) * step(.5, hh7(qi * 5.0 + ci) * .6 + .5 * (1.0 - smoothstep(.0, 1.0, abs(cf.y - .5) * 2.0)));
   vec3 teja = mix(vec3(.56, .27, .17), vec3(.66, .36, .22), hh7(qi * 5.0 + ci + 3.0)); teja = mix(teja, vec3(.82, .80, .76), step(.82, hh7(qi * 5.0 + ci + 9.0)));
   vec3 urb = mix(vec3(.34, .40, .22) * (.8 + .4 * m1), teja, casa * fu); urb = mix(urb, vec3(.50, .48, .44), calle * smoothstep(.3, .6, mk.b));
   vec3 lejos = mix(col, pow(vec3(.52, .45, .39), vec3(2.2)), fu * .6);
   col = mix(col, mix(lejos, pow(urb, vec3(2.2)), 1.0 - smoothstep(2.0, 9.0, px)), fu); }
 if (uBelt7 > .5) { float bb = smoothstep(1150.0, 1250.0, hm) * (1.0 - smoothstep(2150.0, 2250.0, hm));
   col = mix(col * vec3(.62,.66,.70), col * vec3(1.18,1.08,.82) + vec3(.03,.015,0.), bb); }
 if (uCont7 > .5) { float d = abs(fract(hm / uStep7 + .5) - .5) * uStep7; float w = fwidth(hm) * 1.1; col = mix(col, vec3(1.0), (1.0 - smoothstep(0.0, w, d)) * .3); }
 col = mix(col, pow(ov.rgb, vec3(2.2)), ov.a);
 if (uHasDec7 > .5) { vec2 dq = (vW - uDecB7.xy) / (uDecB7.zw - uDecB7.xy); if (dq.x > 0.0 && dq.y > 0.0 && dq.x < 1.0 && dq.y < 1.0) { vec4 dc = texture2D(uDec7, vec2(dq.x, 1.0 - dq.y)); col = mix(col, pow(dc.rgb, vec3(2.2)), dc.a); } }
 diffuseColor.rgb = col;`;
// máscara: ríos (R), ribera con bosque (G) y pueblos (B), norte arriba
export function mascara157(H, w, h, bounds, o = {}) {
  const [L0, B0, L1, B1] = bounds, lat0 = (B0 + B1) / 2, Wkm = (L1 - L0) * KM_LON0(lat0), Hkm = (B1 - B0) * KM_LAT;
  const TW = o.TW || 2048, TH = Math.round(TW * Hkm / Wkm), cv = document.createElement('canvas'); cv.width = TW; cv.height = TH;
  const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, TW, TH);
  const ent = o.modo === 'entorno', cell = (Wkm / (w - 1)) * (Hkm / (h - 1)), thr = o.umbral || (ent ? .35 : 70), pxkm = TW / Wkm;
  const P = i => [(i % w) / (w - 1) * TW, Math.floor(i / w) / (h - 1) * TH];
  let acc = null;
  try { const F = flujo156(H, w, h); acc = F.acc; const par = F.par, segs = [];
    for (let i = 0; i < w * h; i++) { const A = acc[i] * cell; if (A >= thr && par[i] >= 0) segs.push([i, A]); }
    segs.sort((a, b) => a[1] - b[1]); x.lineCap = 'round'; x.globalCompositeOperation = 'lighter';
    segs.forEach(([i, A]) => { const a = P(i), b = P(par[i]), t = Math.log10(A / thr + 1);
      const wk = ent ? .003 + .006 * t : .03 + .12 * t;
      x.strokeStyle = `rgba(0,255,0,${ent ? .45 : .3})`; x.lineWidth = Math.max(2, wk * pxkm * (ent ? 7 : 5)); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
      if (!ent || A > thr * 6) { x.strokeStyle = `rgba(255,0,0,${Math.min(1, .45 + .25 * t)})`; x.lineWidth = Math.max(.7, wk * pxkm); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); } });
  } catch (e) {}
  const rnd = (s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(7);
  x.globalCompositeOperation = 'lighter';
  (o.pueblos || []).forEach(p => { const u = (p.lon - L0) / (L1 - L0) * TW, v = (B1 - p.lat) / (B1 - B0) * TH, rk = (p.km || .5) * pxkm;
    for (let k = 0; k < 26; k++) { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * rk * .75, rr = rk * (.18 + rnd() * .28), X = u + Math.cos(a) * d, Y = v + Math.sin(a) * d;
      const g = x.createRadialGradient(X, Y, 0, X, Y, rr); g.addColorStop(0, 'rgba(0,0,255,1)'); g.addColorStop(.7, 'rgba(0,0,255,.7)'); g.addColorStop(1, 'rgba(0,0,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, rr, 0, 7); x.fill(); } });
  x.globalCompositeOperation = 'source-over';
  return { cv, acc };
}
// colores de fondo: el albedo de Colombia de Neblina recortado a la caja
export function base157(N, bounds, size = 512) {
  const [L0, B0, L1, B1] = bounds, [a0, b0, a1, b1] = N.bounds, c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
  const sx = (L0 - a0) / (a1 - a0) * N.img.width, sw = (L1 - L0) / (a1 - a0) * N.img.width, sy = (b1 - B1) / (b1 - b0) * N.img.height, sh = (B1 - B0) / (b1 - b0) * N.img.height;
  x.fillStyle = '#4e6b3c'; x.fillRect(0, 0, size, size); x.imageSmoothingQuality = 'high';
  x.filter = sw < 6 ? 'blur(' + Math.round(size / 6) + 'px)' : sw < 40 ? 'blur(' + Math.round(size / 40) + 'px)' : 'none';
  x.drawImage(N.img, sx, sy, Math.max(.5, sw), Math.max(.5, sh), -size * .1, -size * .1, size * 1.2, size * 1.2); x.filter = 'none'; return c;
}
// árboles del entorno donde el sombreador pinta bosque, cercas vivas, ribera o sombrío del cafetal
export function arboles157(H, w, h, bounds, mask, o = {}) {
  const [L0, B0, L1, B1] = bounds, lat0 = (B0 + B1) / 2, KL = KM_LON0(lat0), Wkm = (L1 - L0) * KL, Hkm = (B1 - B0) * KM_LAT, cx = (L0 + L1) / 2, cy = (B0 + B1) / 2;
  const md = mask.getContext('2d').getImageData(0, 0, mask.width, mask.height).data, MW = mask.width, MH = mask.height;
  const hAt = (lon, lat) => { const fx = (lon - L0) / (L1 - L0) * (w - 1), fy = (B1 - lat) / (B1 - B0) * (h - 1); const i = Math.max(0, Math.min(w - 2, Math.floor(fx))), j = Math.max(0, Math.min(h - 2, Math.floor(fy))), u = fx - i, v = fy - j, k = j * w + i;
    return H[k] * (1 - u) * (1 - v) + H[k + 1] * u * (1 - v) + H[k + w] * (1 - u) * v + H[k + w + 1] * u * v; };
  const dxm = Wkm * 1000 / (w - 1), dzm = Hkm * 1000 / (h - 1), rnd = (s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(o.seed || 3);
  const R = (o.radioKm || 1.2) * 1000, [fx, fz] = [((o.foco ? o.foco.lon : cx) - cx) * KL * 1000, -((o.foco ? o.foco.lat : cy) - cy) * KM_LAT * 1000], tope = o.tope || 12000, out = [];
  const fuera = o.fuera || null, dentro = (lon, lat, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) c = !c; } return c; };
  let intentos = 0; const paso = o.pasoM || 7;
  while (out.length < tope && intentos < tope * 14) { intentos++;
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * R, wx = fx + Math.cos(a) * d, wz = fz + Math.sin(a) * d, lon = cx + wx / 1000 / KL, lat = cy - wz / 1000 / KM_LAT;
    if (lon <= L0 || lon >= L1 || lat <= B0 || lat >= B1) continue;
    if (fuera && fuera.some(P => dentro(lon, lat, P))) continue;
    if (o.claro && Math.hypot((lon - o.claro.lon) * KL * 1000, (lat - o.claro.lat) * KM_LAT * 1000) < o.claro.r) continue;
    const hm = hAt(lon, lat), sx = (hAt(lon + dxm / 1000 / KL, lat) - hAt(lon - dxm / 1000 / KL, lat)) / (2 * dxm), sz = (hAt(lon, lat + dzm / 1000 / KM_LAT) - hAt(lon, lat - dzm / 1000 / KM_LAT)) / (2 * dzm);
    const mi = (Math.min(MH - 1, Math.max(0, Math.round((B1 - lat) / (B1 - B0) * (MH - 1)))) * MW + Math.min(MW - 1, Math.max(0, Math.round((lon - L0) / (L1 - L0) * (MW - 1))))) * 4;
    if (md[mi] > 120 || md[mi + 2] > 40) continue; // ni en el agua ni en el pueblo
    const u = uso157(wx, wz, hm, Math.min(1, Math.hypot(sx, sz)), md[mi + 1] / 255);
    let p = 0; if (u.c === 1) p = 1; else if (u.borde < .5) p = .75; else if (u.som > .5) p = .55; else if (u.c === 0) p = .012; else if (u.c === 4) p = .12;
    if (rnd() > p) continue;
    const k = rnd(), alto = u.c === 1 ? 13 + k * 15 : u.som > .5 ? 8 + k * 6 : 6 + k * 9, ancho = alto * (u.c === 1 ? .62 + rnd() * .25 : .5 + rnd() * .25);
    out.push({ lon, lat, hm, alto, ancho, t: rnd(), clase: u.c === 1 ? 'bosque' : u.som > .5 ? 'sombrio' : 'cerca' });
  }
  return out;
}

// ---- la escena: relieve con cielo, niebla, nubes con su sombra, borde dorado, rótulos y el faro de la finca ----
// R: { w, h, H, bounds, tex (canvas o imagen norte arriba), exag, mar, caida, nieblas:[{m, op}], nubes:{m, op, rep}, borde:[[lon,lat]], rotulos:[{lon,lat,t,s,k,max,pri}],
//      pin:{lon,lat,t,s}, home:{lon,lat,dist,polar,az}, fog, minDist }
export async function createRelieve(el, R, opt = {}) {
  const [L0, B0, L1, B1] = R.bounds, gw = R.w, gh = R.h, Hd = R.H;
  const lat0 = (B0 + B1) / 2, KLON = KM_LON0(lat0), Wkm = (L1 - L0) * KLON, Hkm = (B1 - B0) * KM_LAT, cx = (L0 + L1) / 2, cy = (B0 + B1) / 2, S = Math.max(Wkm, Hkm);
  let EX = R.exag || 1; const mobile = matchMedia('(max-width: 800px)').matches;
  const toXZ = (lon, lat) => [(lon - cx) * KLON, -(lat - cy) * KM_LAT];
  const hAt = (lon, lat) => { const fx = (lon - L0) / (L1 - L0) * (gw - 1), fy = (B1 - lat) / (B1 - B0) * (gh - 1);
    const x = Math.max(0, Math.min(gw - 2, Math.floor(fx))), y = Math.max(0, Math.min(gh - 2, Math.floor(fy))), u = clamp01(fx - x), v = clamp01(fy - y), i = y * gw + x;
    return Hd[i] * (1 - u) * (1 - v) + Hd[i + 1] * u * (1 - v) + Hd[i + gw] * (1 - u) * v + Hd[i + gw + 1] * u * v; };
  let hMin = Infinity, hMax = -Infinity; for (let i = 0; i < Hd.length; i += 3) { const v = Hd[i]; if (v < hMin) hMin = v; if (v > hMax) hMax = v; }
  const base = R.mar ? 0 : hMin, caida = R.caida ?? .07;
  const fall = (u, v) => caida ? sstep(0, caida, Math.min(u, 1 - u, v, 1 - v)) : 1;
  const altY = (h, u, v) => R.mar ? (h >= 0 ? h : h * .08) / 1000 * EX : (h - base) * fall(u, v) / 1000 * EX;
  const yLL = (lon, lat) => altY(hAt(lon, lat), (lon - L0) / (L1 - L0), (B1 - lat) / (B1 - B0));

  const renderer = baseRenderer(el), scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(R.fov || 36, 1, S / 4000, S * 40);
  const sombras = !mobile && opt.sombras !== false; renderer.shadowMap.enabled = sombras; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const sky = new Sky(); sky.scale.setScalar(S * 16); scene.add(sky);
  const su = sky.material.uniforms; su.turbidity.value = R.turb || 6.5; su.rayleigh.value = R.rayleigh || 1.5; su.mieCoefficient.value = .006; su.mieDirectionalG.value = .86;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const fog = new THREE.FogExp2(0xc8d6dc, (R.fog || .42) / S); scene.fog = fog;

  // terreno
  const geo = new THREE.PlaneGeometry(Wkm, Hkm, gw - 1, gh - 1); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const setHeights = () => { for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const k = j * gw + i; pos.setY(k, altY(Hd[k], i / (gw - 1), j / (gh - 1))); } pos.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); };
  setHeights();
  const PR = R.proc || null; let maskT = null, overT = null, decT = null; const decB = new THREE.Vector4(0, 0, 0, 0);
  if (PR) {
    const dxm = Wkm * 1000 / (gw - 1), dzm = Hkm * 1000 / (gh - 1), sl = new Float32Array(gw * gh), cu = new Float32Array(gw * gh), rr = PR.radio || 3, nrm = PR.curva || 120;
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const k = j * gw + i, a = Hd[j * gw + Math.max(0, i - 1)], b = Hd[j * gw + Math.min(gw - 1, i + 1)], c = Hd[Math.max(0, j - 1) * gw + i], d = Hd[Math.min(gh - 1, j + 1) * gw + i];
      sl[k] = Math.min(1.5, Math.hypot((b - a) / (2 * dxm), (d - c) / (2 * dzm))); let sm = 0, n = 0;
      for (const [p, q] of [[-rr, 0], [rr, 0], [0, -rr], [0, rr], [-rr, -rr], [rr, rr], [-rr, rr], [rr, -rr]]) { const ii = i + p, jj = j + q; if (ii < 0 || jj < 0 || ii >= gw || jj >= gh) continue; sm += Hd[jj * gw + ii]; n++; }
      cu[k] = n ? Math.max(-1, Math.min(1, (Hd[k] - sm / n) / nrm)) : 0; }
    geo.setAttribute('aS7', new THREE.BufferAttribute(sl, 1)); geo.setAttribute('aC7', new THREE.BufferAttribute(cu, 1));
    maskT = new THREE.CanvasTexture(PR.mask); maskT.colorSpace = THREE.NoColorSpace;
    const oc = PR.over || (() => { const c = document.createElement('canvas'); c.width = c.height = 4; return c; })(); overT = new THREE.CanvasTexture(oc); overT.colorSpace = THREE.NoColorSpace;
    if (PR.calco) { decT = new THREE.CanvasTexture(PR.calco.cv); decT.colorSpace = THREE.NoColorSpace; decT.anisotropy = 8; const [a0, a1] = toXZ(PR.calco.caja[0], PR.calco.caja[3]), [c0, c1] = toXZ(PR.calco.caja[2], PR.calco.caja[1]); decB.set(a0, a1, c0, c1); }
  }
  const tex = R.tex instanceof HTMLCanvasElement ? new THREE.CanvasTexture(R.tex) : new THREE.Texture(R.tex); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy(); tex.needsUpdate = true;
  const cloudT = cloudTexture((R.seed || 11) + 3), mistT = cloudTexture((R.seed || 11) + 17, 512, true);
  const nubes = R.nubes || { m: 3800, op: .55, rep: 2.4 }, Pn = S * 1.8;
  const U = { uCloud: { value: cloudT }, uCP: { value: new THREE.Vector3(1 / Pn, nubes.rep, nubes.rep * 1.2) }, uCO: { value: new THREE.Vector2() }, uCSh: { value: R.sombraNubes ?? .22 }, uEdge: { value: 1 }, uCaida: { value: Math.max(.001, R.mar ? .03 : caida) }, uEC: { value: new THREE.Color(0xc8d6dc) }, uEM: { value: R.mar ? 1 : 0 } };
  if (PR) Object.assign(U, { uEx7: { value: EX }, uBase7: { value: base }, uMask7: { value: maskT }, uOver7: { value: overT }, uDet7: { value: 1 }, uBaseMix7: { value: PR.baseMix ?? .18 }, uBelt7: { value: 0 }, uCont7: { value: 0 }, uStep7: { value: PR.paso || 500 }, uDec7: { value: decT || overT }, uDecB7: { value: decB }, uHasDec7: { value: decT ? 1 : 0 } });
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: .94, metalness: 0 });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW; varying vec2 vEd;' + (PR ? 'attribute float aS7; attribute float aC7; varying float vS7; varying float vC7; varying float vY7;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xz; vEd = uv;' + (PR ? 'vS7 = aS7; vC7 = aC7; vY7 = position.y;' : ''));
    if (PR) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vS7; varying float vC7; varying float vY7; uniform float uEx7; uniform float uBase7; uniform sampler2D uMask7; uniform sampler2D uOver7; uniform float uDet7; uniform float uBaseMix7; uniform float uBelt7; uniform float uCont7; uniform float uStep7; uniform sampler2D uDec7; uniform vec4 uDecB7; uniform float uHasDec7;' + GLSL157);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vW; varying vec2 vEd; uniform sampler2D uCloud; uniform vec3 uCP; uniform vec2 uCO; uniform float uCSh; uniform float uEdge; uniform float uCaida; uniform vec3 uEC; uniform float uEM;')
      
      .replace('#include <map_fragment>', `#include <map_fragment>
        ${PR ? PROC157 : ''}
        vec2 cuv = vec2(vW.x * uCP.x + .5, .5 - vW.y * uCP.x) * uCP.yz + uCO;
        float cs = texture2D(uCloud, cuv).a; diffuseColor.rgb *= 1.0 - cs * uCSh;
        float ed0 = min(min(vEd.x, 1.0 - vEd.x), min(vEd.y, 1.0 - vEd.y)); diffuseColor.rgb = mix(diffuseColor.rgb, uEC, uEM * (1.0 - smoothstep(0.0, uCaida, ed0)));`)
      .replace('#include <fog_fragment>', `#include <fog_fragment>
        float ed = min(min(vEd.x, 1.0 - vEd.x), min(vEd.y, 1.0 - vEd.y)); float ef = 1.0 - smoothstep(0.0, uCaida * 1.25, ed);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, ef * uEdge * (1.0 - uEM));`);
  };
  const terrain = new THREE.Mesh(geo, mat); terrain.receiveShadow = true; terrain.castShadow = sombras; scene.add(terrain);
  // suelo de bruma debajo (para que el borde se disuelva) o el mar
  let water = null;
  if (R.mar) {
    water = new THREE.Mesh(new THREE.PlaneGeometry(Wkm * 3, Hkm * 3).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x0d3550, roughness: .16, metalness: .3, transparent: true, opacity: .5 }));
    water.position.y = .02; scene.add(water);
    // el fondo del mar con el mismo color y la misma luz que el mar de la textura, para que el borde no se note
    let mc = [11, 47, 71]; try { const c2 = R.tex.getContext('2d'), W2 = R.tex.width, H2 = R.tex.height, acc = [0, 0, 0]; let nn = 0;
      [[.01, .02], [.02, .3], [.015, .6], [.3, .01], [.5, .012], [.12, .02], [.05, .12], [.08, .45]].forEach(([u, v]) => { const d = c2.getImageData(Math.floor(u * W2), Math.floor(v * H2), 4, 4).data; for (let q = 0; q < d.length; q += 4) { acc[0] += d[q]; acc[1] += d[q + 1]; acc[2] += d[q + 2]; nn++; } });
      if (nn) mc = acc.map(x => x / nn); } catch (e) {}
    const segC = new THREE.Color().setRGB(mc[0] / 255, mc[1] / 255, mc[2] / 255, THREE.SRGBColorSpace); U.uEC.value.copy(segC);
    const seabed = new THREE.Mesh(new THREE.PlaneGeometry(Wkm * 3, Hkm * 3).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: segC, roughness: .94, metalness: 0 })); seabed.position.y = -S * .0006; seabed.receiveShadow = true; scene.add(seabed);
  } else {
    const suelo = new THREE.Mesh(new THREE.PlaneGeometry(S * 30, S * 30).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xc8d6dc, fog: true }));
    suelo.position.y = -S * .002; suelo.userData.suelo = true; scene.add(suelo); R._suelo = suelo;
  }
  // luces
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.6); sun.castShadow = sombras;
  sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -Wkm * .62; sc.right = Wkm * .62; sc.top = Hkm * .62; sc.bottom = -Hkm * .62; sc.near = S * .05; sc.far = S * 4; sun.shadow.bias = -.0006; sun.shadow.normalBias = S * .0007;
  scene.add(sun, sun.target); const hemi = new THREE.HemisphereLight(0xcfe2ff, 0x3a4532, .75); scene.add(hemi);
  // nubes y neblina
  const cloud = new THREE.Mesh(new THREE.PlaneGeometry(Pn, Pn).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: cloudT, transparent: true, opacity: nubes.op, depthWrite: false }));
  cloudT.repeat.set(nubes.rep, nubes.rep * 1.2); scene.add(cloud);
  const mists = [];
  (R.nieblas || []).forEach(({ m, op, rep }, k) => { const t = mistT.clone(); t.needsUpdate = true; t.repeat.set(rep || 4, (rep || 4) * 1.3);
    const me = new THREE.Mesh(new THREE.PlaneGeometry(Wkm * 1.15, Hkm * 1.15).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: t, transparent: true, opacity: op, depthWrite: false, color: 0xf6f8f5 }));
    me.userData = { m, op, t, k }; mists.push(me); scene.add(me); });
  const placeAtmos = () => { cloud.position.y = altY(nubes.m, .5, .5); mists.forEach(me => me.position.y = altY(me.userData.m, .5, .5)); };
  placeAtmos();

  // borde del departamento: una cortina de luz dorada que se desvanece hacia arriba
  let cortina = null;
  const buildCortina = () => {
    if (cortina) { scene.remove(cortina); cortina.geometry.dispose(); }
    if (!R.borde || R.borde.length < 3) return;
    const pts = [], uvs = [], hw = R.cortina || S * .012, paso = S / 420, P = R.borde.concat([R.borde[0]]);
    for (let k = 0; k < P.length - 1; k++) { const [a0, b0] = P[k], [a1, b1] = P[k + 1], [x0, z0] = toXZ(a0, b0), [x1, z1] = toXZ(a1, b1), m = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / paso));
      for (let q = 0; q < m; q++) { const t0 = q / m, t1 = (q + 1) / m, la = a0 + (a1 - a0) * t0, lb = b0 + (b1 - b0) * t0, lc = a0 + (a1 - a0) * t1, ld = b0 + (b1 - b0) * t1;
        const [xa, za] = toXZ(la, lb), [xb, zb] = toXZ(lc, ld), ya = yLL(la, lb), yb = yLL(lc, ld);
        pts.push(xa, ya, za, xb, yb, zb, xb, yb + hw, zb, xa, ya, za, xb, yb + hw, zb, xa, ya + hw, za); uvs.push(0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Color(0xE9C77E) }, uA: { value: .55 } },
      vertexShader: 'varying float vV; void main(){ vV = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 uC; uniform float uA; varying float vV; void main(){ float a = pow(1.0 - vV, 2.2) * uA; gl_FragColor = vec4(uC * a, a); }' });
    cortina = new THREE.Mesh(g, m); cortina.renderOrder = 4; scene.add(cortina);
  };
  buildCortina();

  // el faro de la finca: haz de luz, anillo que late y punto
  const pinG = new THREE.Group(); scene.add(pinG); let pin = null;
  const buildPin = () => {
    pinG.clear(); pin = null; if (!R.pin) return;
    const [x, z] = toXZ(R.pin.lon, R.pin.lat), y = yLL(R.pin.lon, R.pin.lat), hz = R.faro || S * .06, rb = S * .0016 * (R.anillo || 1);
    const haz = new THREE.Mesh(new THREE.CylinderGeometry(rb * .35, rb, hz, 16, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uC: { value: new THREE.Color(0xF3D58F) } }, vertexShader: 'varying float vV; void main(){ vV = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 uC; varying float vV; void main(){ float a = pow(1.0 - vV, 1.6) * .9; gl_FragColor = vec4(uC * a, a); }' }));
    haz.position.set(x, y + hz / 2, z); haz.renderOrder = 8;
    const KR = R.anillo || 1; const ringM = new THREE.MeshBasicMaterial({ color: 0xE9C77E, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(S * .0045 * KR, S * .0058 * KR, 64).rotateX(-Math.PI / 2), ringM); ring.position.set(x, y + S * .0012, z); ring.renderOrder = 9;
    const ring2 = new THREE.Mesh(new THREE.RingGeometry(S * .0016 * KR, S * .0024 * KR, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xFFF1CF, transparent: true, opacity: .95, depthWrite: false, depthTest: false, side: THREE.DoubleSide, fog: false }));
    ring2.position.copy(ring.position); ring2.renderOrder = 11;
    const dot = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), color: 0xF3D58F, depthTest: false, transparent: true, sizeAttenuation: false, fog: false })); dot.scale.set(.016, .016, 1); dot.position.set(x, y + S * .0015, z); dot.renderOrder = 12;
    pinG.add(haz, ring, ring2, dot); pin = { ring, v: new THREE.Vector3(x, y + S * .002, z), x, y, z };
  };
  buildPin();

  // árboles 3D del entorno (copas facetadas con tronco), donde el paisaje pinta bosque, cercas vivas o sombrío
  let bosque = null;
  const buildBosque = () => {
    if (bosque) { scene.remove(bosque); bosque.children.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); bosque = null; }
    const A = PR && PR.arboles; if (!A || !A.length) return;
    bosque = new THREE.Group(); const n = A.length;
    const gC = new THREE.IcosahedronGeometry(1, 1); gC.translate(0, 1, 0); const gT = new THREE.CylinderGeometry(.08, .12, 1, 5); gT.translate(0, .5, 0);
    const mC = new THREE.MeshStandardMaterial({ roughness: .95, metalness: 0, flatShading: true, envMapIntensity: .3 }), mT = new THREE.MeshStandardMaterial({ color: 0x4a3a2a, roughness: 1 });
    const copas = new THREE.InstancedMesh(gC, mC, n), troncos = new THREE.InstancedMesh(gT, mT, n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(), C = new THREE.Color();
    A.forEach((t, i) => { const [x, z] = toXZ(t.lon, t.lat), y = altY(t.hm, (t.lon - L0) / (L1 - L0), (B1 - t.lat) / (B1 - B0)), al = t.alto / 1000, an = t.ancho / 1000, tr = al * (t.clase === 'cafe' ? .12 : .38);
      Q.setFromAxisAngle(V.set(0, 1, 0), t.t * 6.283); M.compose(V.set(x, y + tr * .85, z), Q, Sc.set(an / 2, (al - tr) / 2, an / 2)); copas.setMatrixAt(i, M);
      M.compose(V.set(x, y - al * .05, z), Q, Sc.set(an * .5, tr, an * .5)); troncos.setMatrixAt(i, M);
      const hue = t.clase === 'cafe' ? .30 + t.t * .03 : t.clase === 'sombrio' ? .27 + t.t * .04 : t.clase === 'cerca' ? .24 + t.t * .06 : .28 + t.t * .07; C.setHSL(hue, .38 + t.t * .16, .085 + t.t * .055); copas.setColorAt(i, C); });
    copas.instanceMatrix.needsUpdate = true; troncos.instanceMatrix.needsUpdate = true; if (copas.instanceColor) copas.instanceColor.needsUpdate = true;
    copas.castShadow = sombras; copas.receiveShadow = sombras; copas.frustumCulled = false; troncos.frustumCulled = false;
    bosque.add(troncos, copas); scene.add(bosque);
  };
  buildBosque();
  // construcciones de la finca: casa con techo de teja, beneficio y marquesina
  const casasG = new THREE.Group(); scene.add(casasG);
  (PR && PR.casas || []).forEach(c => { const [x, z] = toXZ(c.lon, c.lat), y = yLL(c.lon, c.lat), g = new THREE.Group(), k = 1 / 1000;
    const caja = (w, h, d, col, yy) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w * k, h * k, d * k), new THREE.MeshStandardMaterial({ color: col, roughness: .9 })); m.position.y = (yy + h / 2) * k; m.castShadow = m.receiveShadow = sombras; g.add(m); return m; };
    const techo = (w, d, h0, col) => { const sh = new THREE.Shape(); sh.moveTo(-d / 2 * 1.1, 0); sh.lineTo(0, d * .38); sh.lineTo(d / 2 * 1.1, 0); sh.closePath(); const ge = new THREE.ExtrudeGeometry(sh, { depth: w * 1.08, bevelEnabled: false }); ge.translate(0, 0, -w * 1.08 / 2); ge.rotateY(Math.PI / 2); ge.scale(k, k, k); const m = new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ color: col, roughness: .8 })); m.position.y = h0 * k; m.castShadow = sombras; g.add(m); };
    if (c.tipo === 'casa') { caja(11, 3, 8, 0xe9dfcc, 0); techo(11, 8, 3, 0xa4472a); }
    else if (c.tipo === 'beneficio') { caja(8, 2.8, 6, 0xe8e2d6, 0); techo(8, 6, 2.8, 0x8f5a3c); }
    else if (c.tipo === 'marquesina') { caja(14, .4, 6, 0x8c7a5c, 0); const dm = new THREE.Mesh(new THREE.CylinderGeometry(3.1 * k, 3.1 * k, 14 * k, 18, 1, true, 0, Math.PI), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .55, roughness: .15, side: THREE.DoubleSide })); dm.rotation.z = Math.PI / 2; dm.position.y = .4 * k; g.add(dm); }
    else return;
    g.position.set(x, y, z); g.rotation.y = c.rot || 0; casasG.add(g); });

  // rótulos
  const lblLayer = document.createElement('div'); lblLayer.className = 'gl-labels at156-lbls'; el.appendChild(lblLayer);
  let rot = [];
  const buildRotulos = () => {
    lblLayer.innerHTML = ''; rot = [];
    (R.rotulos || []).forEach(r => { const d = document.createElement('div'); d.className = 'at156-r k-' + (r.k || 'ciudad'); d.innerHTML = '<div class="in"><b></b>' + (r.s ? '<span></span>' : '') + '</div>'; const inn = d.firstChild; inn.firstChild.textContent = r.t; if (r.s) inn.lastChild.textContent = r.s;
      if (r.on) { d.classList.add('toca'); d.onclick = e => { e.stopPropagation(); r.on(); }; }
      lblLayer.appendChild(d); const [x, z] = toXZ(r.lon, r.lat); rot.push({ r, d, v: new THREE.Vector3(x, yLL(r.lon, r.lat) + (r.k === 'dep' || r.k === 'mar' ? S * .02 : S * .002), z), w: 0, hgt: 0 }); });
    if (R.pin) { const d = document.createElement('div'); d.className = 'at156-pin'; d.innerHTML = '<i></i><b></b><span></span>'; d.children[1].textContent = R.pin.t || 'La finca'; d.children[2].textContent = R.pin.s || '';
      d.onclick = () => opt.onPin && opt.onPin(); lblLayer.appendChild(d); rot.pinD = d; }
  };
  buildRotulos();

  // cámara y controles (como Neblina: un dedo mueve, dos giran y acercan; en computador el clic derecho gira)
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = .08; controls.screenSpacePanning = false;
  controls.minDistance = R.minDist || S * .02; controls.maxDistance = S * 2.4; controls.maxPolarAngle = THREE.MathUtils.degToRad(80);
  controls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
  controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE }; controls.zoomToCursor = true;
  controls.addEventListener('change', () => { const t = controls.target, lx = Wkm * .55, lz = Hkm * .55; if (Math.abs(t.x) > lx || Math.abs(t.z) > lz) { const dx = Math.max(-lx, Math.min(lx, t.x)) - t.x, dz = Math.max(-lz, Math.min(lz, t.z)) - t.z; t.x += dx; t.z += dz; camera.position.x += dx; camera.position.z += dz; } });
  let anim = null, animFin = null;
  function moveCam(target, dist, polar, az, dur = 1400, arco = .25) {
    return new Promise(res => { if (animFin) animFin(); const c0 = camera.position.clone(), t0 = controls.target.clone(), t1 = target.clone();
      const c1 = t1.clone().add(new THREE.Vector3().setFromSphericalCoords(dist, polar, az)), st = performance.now(); animFin = res;
      if (dur <= 0) { controls.target.copy(t1); camera.position.copy(c1); anim = null; animFin = null; res(); return; }
      anim = now => { const k = Math.min(1, (now - st) / dur), e = ease(k); controls.target.lerpVectors(t0, t1, e);
        // la distancia viaja en escala logarítmica: así el acercamiento se siente como un vuelo y no como un salto
        const d0 = c0.distanceTo(t0), d1 = dist, dl = Math.exp(Math.log(d0) + (Math.log(d1) - Math.log(d0)) * e);
        const s0 = new THREE.Spherical().setFromVector3(c0.clone().sub(t0)), s1 = new THREE.Spherical(dist, polar, az);
        let da = s1.theta - s0.theta; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
        const sp = new THREE.Spherical(dl, s0.phi + (s1.phi - s0.phi) * e, s0.theta + da * e);
        camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(sp)); camera.position.y += Math.sin(k * Math.PI) * Math.abs(d1 - d0) * arco * .12;
        if (k >= 1) { anim = null; const f = animFin; animFin = null; f && f(); } };
    });
  }
  const H0 = R.home || {};
  const homeT = () => { const lon = H0.lon ?? cx, lat = H0.lat ?? cy, [x, z] = toXZ(lon, lat); return new THREE.Vector3(x, H0.y != null ? H0.y : yLL(lon, lat), z); };
  const homeDist = () => { const a = Math.max(.4, el.clientWidth / Math.max(1, el.clientHeight)); return (H0.dist || S * .9) * (a < .75 ? (H0.distV || 1.55) : a < 1.1 ? 1.2 : 1); };
  const homePolar = () => THREE.MathUtils.degToRad((el.clientWidth / Math.max(1, el.clientHeight) < .75 && H0.polarV) || H0.polar || 52), homeAz = () => H0.az ?? THREE.MathUtils.degToRad(-10);
  // la niebla se ajusta a la distancia de la vista inicial: en un teléfono vertical la cámara va más lejos y no debe quedar lavada
  const ajustaNiebla = () => { fog.density = (R.fog || .42) / S * Math.pow((H0.dist || S * .9) / homeDist(), .85); };
  function home(dur = 1400) { ajustaNiebla(); return moveCam(homeT(), homeDist(), homePolar(), homeAz(), dur); }
  camera.position.set(0, S, S); controls.target.set(0, 0, 0); controls.update();
  moveCam(homeT(), homeDist(), homePolar(), homeAz(), 0);
  // entrar: desde arriba (se acerca desde lejos) o desde abajo (sale desde la finca)
  function entrar(desde, dur = 1900) {
    const t = homeT();
    if (desde === 'arriba') moveCam(t, homeDist() * 4.2, THREE.MathUtils.degToRad(30), homeAz() - .35, 0);
    else if (desde === 'abajo' && pin) moveCam(pin.v.clone(), homeDist() * .14, THREE.MathUtils.degToRad(58), homeAz() + .3, 0);
    return home(dur);
  }
  // salir: hacia la finca (se clava en el faro) o hacia arriba (se aleja)
  function salir(hacia, dur = 1100) {
    if (hacia === 'abajo' && pin) return moveCam(pin.v.clone(), camera.position.distanceTo(controls.target) * .16, THREE.MathUtils.degToRad(48), controls.getAzimuthalAngle(), dur);
    return moveCam(controls.target.clone(), camera.position.distanceTo(controls.target) * 3.2, THREE.MathUtils.degToRad(28), controls.getAzimuthalAngle() - .3, dur);
  }

  // hora del día
  let envRT = null;
  function setHour(hh) {
    const s = sunVector(hh); su.sunPosition.value.copy(s.v); sun.position.copy(s.v).multiplyScalar(S * 1.6); sun.target.position.set(0, 0, 0);
    const warm = 1 - Math.min(1, Math.max(0, s.elev / 35));
    sun.color.setHSL(.09, .5 + warm * .4, .78 - warm * .12); sun.intensity = Math.max(.15, Math.min(2.8, s.elev / 12));
    hemi.intensity = .35 + Math.max(0, s.elev) / 90; fog.color.setHSL(.55 - warm * .48, .2 + warm * .15, .62 + Math.min(.18, s.elev / 300));
    if (R._suelo) R._suelo.material.color.copy(fog.color);
    renderer.toneMappingExposure = .5 + Math.min(.22, Math.max(0, s.elev) / 200);
    if (envRT) envRT.dispose(); const tmp = new THREE.Scene(); tmp.add(sky.clone()); envRT = pmrem.fromScene(tmp); scene.environment = envRT.texture;
    sunDir.copy(s.v);
  }
  const sunDir = new THREE.Vector3(0, 1, 0);
  setHour(opt.hour ?? 8.2);

  // cursor: coordenadas y altitud
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let lastMove = 0, downAt = null;
  renderer.domElement.addEventListener('pointerdown', e => downAt = [e.clientX, e.clientY]);
  renderer.domElement.addEventListener('pointermove', e => { const now = performance.now(); if (now - lastMove < 80 || e.buttons || !opt.onCursor) return; lastMove = now;
    const r = renderer.domElement.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera);
    const t = ray.intersectObject(terrain)[0]; if (t) { const lon = cx + t.point.x / KLON, lat = cy - t.point.z / KM_LAT; opt.onCursor(lon, lat, hAt(lon, lat)); } });

  // tamaño y bucle
  const ro = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px'; camera.aspect = w / h; camera.updateProjectionMatrix(); ajustaNiebla(); });
  ro.observe(el);
  const L = { clouds: true, mist: true, labels: true };
  let raf = 0, alive = true; const t0 = performance.now(), v = new THREE.Vector3(), cajas = [];
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame); if (document.hidden) return;
    if (anim) anim(now); controls.update();
    const t = (now - t0) / 1000; cloudT.offset.set(t * .0016, t * .0007); U.uCO.value.set(cloudT.offset.x + sunDir.x / Math.max(.2, sunDir.y) * (cloud.position.y) / Pn * nubes.rep, cloudT.offset.y - sunDir.z / Math.max(.2, sunDir.y) * cloud.position.y / Pn * nubes.rep * 1.2);
    mists.forEach((m, i) => m.userData.t.offset.set(t * .0011 * (i % 2 ? -1 : 1), t * .0006));
    const dist = camera.position.distanceTo(controls.target);
    cloud.material.opacity = nubes.op * Math.min(1, Math.max(0, (dist - S * .25) / (S * .7))) * (L.clouds ? 1 : 0); cloud.visible = cloud.material.opacity > .01;
    mists.forEach(m => { m.visible = L.mist; m.material.opacity = m.userData.op * Math.min(1, Math.max(.45, 1 - (dist - S * .3) / (S * 2))); });
    if (pin) { const p = (t % 2.6) / 2.6, sc = 1 + p * 2.4 * Math.min(1.6, Math.max(.35, dist / (S * .8))); pin.ring.scale.set(sc, 1, sc); pin.ring.material.opacity = .85 * (1 - p); }
    // rótulos con reparto para que no se tapen
    const w = el.clientWidth, h = el.clientHeight; cajas.length = 0;
    if (rot.pinD && pin) { v.copy(pin.v).project(camera); let X = (v.x + 1) / 2 * w, Y = (1 - v.y) / 2 * h; const fuera = v.z > 1 || X < 14 || X > w - 14 || Y < 70 || Y > h - 120;
      if (v.z > 1) { X = w - X; Y = h - 130; } X = Math.max(18, Math.min(w - 18, X)); Y = Math.max(78, Math.min(h - 130, Y));
      rot.pinD.classList.toggle('fuera', fuera); rot.pinD.style.transform = `translate(${X}px,${Y}px)`; cajas.push(fuera ? [X - 70, Y - 30, X + 70, Y + 20] : [X - 84, Y - 98, X + 84, Y + 6]); }
    const orden = rot.filter(q => q.r).sort((a, b) => (b.r.pri || 0) - (a.r.pri || 0));
    orden.forEach(q => { v.copy(q.v).project(camera); const X = (v.x + 1) / 2 * w, Y = (1 - v.y) / 2 * h;
      let vis = L.labels && v.z < 1 && X > -40 && X < w + 40 && Y > (opt.arriba || 40) && Y < h - (opt.abajo || 90) && (!q.r.max || dist < q.r.max) && (!q.r.min || dist > q.r.min);
      if (vis) { if (!q.w) { q.w = q.d.firstChild.offsetWidth || 90; q.hgt = q.d.firstChild.offsetHeight || 18; } const big = q.r.k === 'dep' || q.r.k === 'mar', bx = big ? [X - q.w / 2, Y - q.hgt / 2, X + q.w / 2, Y + q.hgt / 2] : [X - 6, Y - q.hgt / 2, X + q.w + 6, Y + q.hgt / 2];
        if (cajas.some(c => bx[0] < c[2] && bx[2] > c[0] && bx[1] < c[3] && bx[3] > c[1])) vis = false; else cajas.push(bx); }
      q.d.classList.toggle('on', vis); if (vis) q.d.style.transform = `translate(${X}px,${Y}px)`; });
    if (opt.onFrame) opt.onFrame(camera, controls);
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);
  return {
    setHour, home, entrar, salir,
    setLayer(k, on) { L[k] = on; if (k === 'borde' && cortina) cortina.visible = on; if (PR && k === 'belt') U.uBelt7.value = on ? 1 : 0; if (PR && k === 'contour') U.uCont7.value = on ? 1 : 0; if (PR && k === 'detail') U.uDet7.value = on ? 1 : 0; if (k === 'arboles' && bosque) bosque.visible = on; },
    setExag(e) { EX = e; if (PR) U.uEx7.value = e; setHeights(); placeAtmos(); buildCortina(); buildPin(); buildRotulos(); buildBosque(); },
    zoom(f) { const d = camera.position.clone().sub(controls.target); moveCam(controls.target.clone(), d.length() * f, controls.getPolarAngle(), controls.getAzimuthalAngle(), 500); },
    tilt() { const p = controls.getPolarAngle(); moveCam(controls.target.clone(), camera.position.distanceTo(controls.target), p > .3 ? .02 : THREE.MathUtils.degToRad(55), controls.getAzimuthalAngle(), 800); },
    north() { moveCam(controls.target.clone(), camera.position.distanceTo(controls.target), controls.getPolarAngle(), 0, 700); },
    alPin() { if (pin) moveCam(pin.v.clone(), homeDist() * .35, THREE.MathUtils.degToRad(55), controls.getAzimuthalAngle(), 1200); },
    heading() { return controls.getAzimuthalAngle(); },
    altAt: hAt, km: S,
    snapshot() { renderer.render(scene, camera); return renderer.domElement.toDataURL('image/jpeg', .9); },
    dispose() { if (decT) decT.dispose(); if (maskT) maskT.dispose(); if (overT) overT.dispose(); if (bosque) bosque.children.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); alive = false; cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); tex.dispose(); cloudT.dispose(); mistT.dispose(); renderer.dispose(); pmrem.dispose(); if (envRT) envRT.dispose(); geo.dispose(); try { renderer.forceContextLoss(); } catch (e) {} renderer.domElement.remove(); lblLayer.remove(); }
  };
}
