// State Origen · motor 3D con el estilo de Neblina (Three.js): relieve de Colombia con niebla y nubes, y la finca con sus lotes reales.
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
    dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); renderer.dispose(); pmrem.dispose(); if (envRT) envRT.dispose(); geo.dispose(); renderer.domElement.remove(); lblLayer.remove(); }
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
    dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); if (shrubs) shrubs.dispose(); trees.dispose(); trunks.dispose(); renderer.dispose(); pmrem.dispose(); envRT && envRT.dispose(); geo.dispose(); tex.dispose(); renderer.domElement.remove(); layer.remove(); }
  };
}

export function supported() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
