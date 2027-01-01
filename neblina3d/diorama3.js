// State Origen · Origen III · maqueta 3D de la finca (Three.js, licencia MIT).
// Recibe la finca ya armada por la app: la foto aérea en un lienzo, el lindero, los lotes y el rectángulo de la foto,
// todo en las mismas coordenadas de un lienzo cuadrado. Devuelve una imagen con fondo transparente y la posición en
// pantalla del centro de cada lote, para poner encima sus rótulos de vidrio. Se pinta una sola vez y la app la guarda.
import * as THREE from './lib/three.module.min.js';

function dentro(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { if (((P[i].y > y) !== (P[j].y > y)) && (x < (P[j].x - P[i].x) * (y - P[i].y) / (P[j].y - P[i].y) + P[i].x)) c = !c; } return c; }
function azar(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function escena(o) {
  const W = o.w || 900, H = o.h || 900, S = o.lado || 1024, luz = o.luz || 'noche'; const rnd = azar(o.semilla || 7);
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'low-power' }); R.setPixelRatio(1); R.setSize(W, H, false);
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = luz === 'dia' ? 1.05 : 1.15; R.outputColorSpace = THREE.SRGBColorSpace;
  const E = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(28, W / H, .1, 100);
  E.add(new THREE.HemisphereLight(luz === 'dia' ? 0xfff4e6 : 0xffe9d2, luz === 'dia' ? 0xb9a68a : 0x2a2018, luz === 'dia' ? 1.1 : .75));
  const sol = new THREE.DirectionalLight(0xfff0dc, luz === 'dia' ? 2.6 : 3.2); sol.position.set(-4, 8, 5); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 6; sol.shadow.bias = -.0004;
  Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: .5, far: 30 }); E.add(sol);
  const borde = new THREE.DirectionalLight(luz === 'dia' ? 0xffffff : 0xffb38a, luz === 'dia' ? .6 : 1.4); borde.position.set(5, 3, -6); E.add(borde);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: luz === 'dia' ? .22 : .5 })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; E.add(piso);
  /* la escala sigue al tamaño del lindero: un lote pequeño se ve tan grande como la finca, sin volverse una columna */
  const L0 = o.lindero || []; const xs = L0.map(p => p[0]), ys = L0.map(p => p[1]); const ex = Math.max(1, Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const k = 4.6 / ex, cx0 = (Math.max(...xs) + Math.min(...xs)) / 2, cy0 = (Math.max(...ys) + Math.min(...ys)) / 2; const V = ([x, y]) => new THREE.Vector2((x - cx0) * k, -(y - cy0) * k);
  const P = (o.lindero || []).map(V); if (P.length < 3) return null;
  const sh = new THREE.Shape(P); const alto = .62; const grupo = new THREE.Group(); E.add(grupo);
  [[0, .22, 0x3a281c], [.22, .42, 0x5c3f28], [.42, .56, 0x8a6240], [.56, alto, 0x34402a]].forEach(([z0, z1, col]) => { const g = new THREE.ExtrudeGeometry(sh, { depth: z1 - z0, bevelEnabled: false, curveSegments: 2 }); g.rotateX(-Math.PI / 2); g.translate(0, z0, 0);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, roughness: .95 })); m.castShadow = m.receiveShadow = true; grupo.add(m); });
  const tex = new THREE.CanvasTexture(o.foto); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const gT = new THREE.ShapeGeometry(sh, 4); const uv = gT.attributes.uv, pos = gT.attributes.position;
  for (let i = 0; i < pos.count; i++) { const X = pos.getX(i) / k + cx0, Y = -pos.getY(i) / k + cy0; uv.setXY(i, X / S, 1 - Y / S); }
  gT.rotateX(-Math.PI / 2); gT.translate(0, alto + .002, 0); const top = new THREE.Mesh(gT, new THREE.MeshStandardMaterial({ map: tex, roughness: .9 })); top.receiveShadow = true; grupo.add(top);
  /* los linderos de los lotes, en línea fina de pergamino sobre la foto */
  (o.lotes || []).forEach(l => { const q = l.poly.map(V); const pts = q.concat([q[0]]).map(v => new THREE.Vector3(v.x, alto + .01, -v.y));
    grupo.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xF4EDE1, transparent: true, opacity: .55 }))); });
  const arb = []; const paso = o.cafetos === false ? 99 : 1;
  for (let y = -3.2; y < 3.2; y += .16 * paso) for (let x = -3.6; x < 3.6; x += .1 * paso) { const xx = x + Math.sin(y * 7) * .02; if (dentro(P, xx, y) && rnd() > .55) arb.push([xx, y]); }
  if (arb.length) { const I = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.042, 1), new THREE.MeshStandardMaterial({ color: 0x3a6a34, roughness: .8, flatShading: true }), arb.length); const M = new THREE.Matrix4(), col = new THREE.Color();
    arb.forEach(([x, y], i) => { const s = .8 + rnd() * .5; M.compose(new THREE.Vector3(x, alto + .05 * s, -y), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rnd() * 6, 0)), new THREE.Vector3(s, s * 1.15, s)); I.setMatrixAt(i, M); col.setRGB(.55 + rnd() * .35, .6 + rnd() * .3, .5 + rnd() * .25); I.setColorAt(i, col); });
    I.castShadow = I.receiveShadow = true; grupo.add(I); }
  const bb = new THREE.Box3().setFromObject(top); const cc = bb.getCenter(new THREE.Vector3()); const tam = bb.getSize(new THREE.Vector3()); const ext = Math.max(tam.x, tam.z);
  const apunta = (az, el, d) => { cam.position.set(cc.x + Math.sin(az) * d * Math.cos(el), Math.sin(el) * d, cc.z + Math.cos(az) * d * Math.cos(el)); cam.lookAt(cc.x, alto * .4, cc.z + .2); };
  const vista = { az: o.az != null ? o.az : -.5, el: o.el != null ? o.el : .78, d: o.d || ext * 1.95 + 2.6 }; apunta(vista.az, vista.el, vista.d);
  const pinta = () => { R.render(E, cam); };
  const rotulos = () => (o.lotes || []).map(l => { let sx = 0, sy = 0; l.poly.forEach(p => { sx += p[0]; sy += p[1]; }); const v = V([sx / l.poly.length, sy / l.poly.length]);
    const p = new THREE.Vector3(v.x, alto + .05, -v.y).project(cam); return { id: l.id, x: (p.x + 1) / 2, y: (1 - p.y) / 2 }; });
  const techo = () => { let mn = 1; P.forEach(v => { const q = new THREE.Vector3(v.x, alto, -v.y).project(cam); mn = Math.min(mn, (1 - q.y) / 2); }); return mn; };
  return { R, E, cam, vista, apunta, pinta, rotulos, techo, lienzo: R.domElement, fin: () => { try { R.dispose(); tex.dispose(); R.forceContextLoss(); } catch (e) {} } };
}

/* una imagen fija para poner en la portada: se pinta una vez y se suelta la GPU */
export async function imagen(o) { const s = escena(o); if (!s) return null; s.pinta(); const url = s.lienzo.toDataURL(o.tipo || 'image/webp', .86); const rot = s.rotulos(); const techo = s.techo(); s.fin(); return { url, rot, techo }; }
