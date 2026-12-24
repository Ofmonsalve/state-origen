// Capturas v116 en celular: código de trazabilidad en la ficha y registro de la planta con concepto técnico de la IA.
// Herramienta de revisión (no corre sola). Uso: node capturas116.mjs <url de state-origen-preview116.html> <carpeta-salida>
// La IA se simula con una respuesta fija y la foto es un dibujo de la planta hecho por la misma app (vista previa con datos de ejemplo).
import { chromium } from 'playwright';
import fs from 'fs';
const [, , URL0, OUT] = process.argv; fs.mkdirSync(OUT, { recursive: true });
const RES = { estado: 'Con problema', vigor: 4, problemas: ['Roya'], severidad: 'leve', follaje: 'Verde normal', estadio: 'Fruto verde', frutos: { carga: 'media', maduracion: 'verde' }, altura_m: 1.7,
  concepto: 'Planta con buena arquitectura: tallo recto y ramas productivas completas hasta la base. Follaje verde normal y denso en el tercio alto; en las hojas bajeras se ven unas pocas pústulas anaranjadas de roya. Carga media de fruto verde, pareja en las ramas.',
  recomendacion: 'Revise la incidencia de roya del lote en los próximos 15 días y mantenga el plateo antes de la próxima fertilización.', calidadFoto: 'buena', confianza: 0.84 };
const INIT = `(() => { const RES = ${JSON.stringify(RES)}; const sample = async () => ({ text: '' }); sample.json = async () => { await new Promise(r => setTimeout(r, window.__demoraIA || 1200)); return JSON.parse(JSON.stringify(RES)); };
  window.claude = { use: async k => k === 'sample' ? sample : null }; window.alert = () => {}; window.confirm = () => false; window.prompt = () => null; })();`;
const br = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--no-sandbox', '--disable-gpu', '--use-gl=swiftshader'] } : {});
async function sesion(tema) {
  const ctx = await br.newContext({ viewport: { width: 412, height: 892 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: tema === 'noche' ? 'dark' : 'light', reducedMotion: 'reduce', locale: 'es-CO', timezoneId: 'America/Bogota',
    userAgent: 'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' });
  await ctx.addInitScript(INIT); await ctx.addInitScript(t => { try { localStorage.setItem('so-ap95', JSON.stringify({ sol: t === 'dia' })); localStorage.setItem('so-tema', t === 'dia' ? 'light' : 'dark'); } catch (e) {} }, tema); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  await p.goto(URL0 + '#campo', { waitUntil: 'load' }); await p.waitForTimeout(2200);
  await p.evaluate(async t => { asegurarCodigos();
    // Foto de ejemplo: el dibujo de la planta sobre un fondo de cafetal, pasado a JPEG como si viniera de la cámara
    const cod = codigoPlanta(geomLote(lotes[0]), 3, 37); const D = datosPlanta83(cod); D.est = 'P'; D.probs = ['Roya']; D.vigor = 4; D.edad = 4.2;
    const svg = dibujoPlanta83(D, 520).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="520" height="650" ');
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode();
    const c = document.createElement('canvas'); c.width = 900; c.height = 1125; const g = c.getContext('2d');
    let gr = g.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, '#9FB7A0'); gr.addColorStop(.45, '#5E7F55'); gr.addColorStop(.75, '#3E5A33'); gr.addColorStop(1, '#4A3A28'); g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
    g.filter = 'blur(14px)'; for (let i = 0; i < 70; i++) { g.fillStyle = ['#2F5A2E', '#3F6B35', '#5C8447', '#264A26'][i % 4]; g.beginPath(); g.ellipse(Math.random() * 900, 250 + Math.random() * 600, 40 + Math.random() * 90, 30 + Math.random() * 60, 0, 0, 7); g.fill(); }
    g.filter = 'none'; g.drawImage(img, 70, 120, 760, 950); g.fillStyle = 'rgba(255,240,200,.06)'; g.fillRect(0, 0, 900, 1125);
    window.__foto = c.toDataURL('image/jpeg', .86); window.__cod = cod;
    reducirImagen32 = async () => window.__foto; pedirFoto32 = async () => new Blob(['x'], { type: 'image/jpeg' }); }, tema);
  return { ctx, p, errs };
}
const caja = (p, y) => p.evaluate(y => { const b = document.getElementById('modal-box'); b.scrollTop = y === 'fin' ? b.scrollHeight : y; }, y);
const foto = (p, n) => p.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 80 });
{ const { ctx, p, errs } = await sesion('noche');
  await p.evaluate(() => fichaPlanta32(window.__cod)); await p.waitForTimeout(700); await caja(p, 0); await foto(p, '1-ficha-codigo');
  await p.evaluate(() => { const a = document.querySelector('.cp116-tr'); const b = document.getElementById('modal-box'); if (a) b.scrollTop = a.offsetTop - 160; }); await p.waitForTimeout(200); await foto(p, '2-ficha-registrar');
  await ctx.close(); }
{ const { ctx, p, errs } = await sesion('dia');
  await p.evaluate(() => abrirConcepto116(window.__cod)); await p.waitForTimeout(500); await foto(p, '3-registro-elegir');
  await p.evaluate(() => { window.__demoraIA = 6000; fotoConcepto116(true); }); await p.waitForTimeout(900); await foto(p, '4-analizando');
  await p.waitForFunction(() => CP116 && CP116.fase === 'editar', null, { timeout: 15000 }); await p.waitForTimeout(300); await caja(p, 0); await foto(p, '5-concepto-ia');
  await p.evaluate(() => campo116('severidad', 'moderada')); await p.waitForTimeout(200); await p.evaluate(() => { const b = document.getElementById('modal-box'); const f = [...b.querySelectorAll('.cp116-f')][2]; b.scrollTop = f.offsetTop - 70; }); await p.waitForTimeout(200); await foto(p, '6-concepto-corregir');
  await caja(p, 'fin'); await p.waitForTimeout(200); await foto(p, '7-concepto-guardar');
  await p.evaluate(() => guardarConcepto116()); await p.waitForTimeout(900); await p.evaluate(() => { const t = document.querySelector('.cpt116'); const b = document.getElementById('modal-box'); if (t) b.scrollTop = t.offsetTop - 150; }); await p.waitForTimeout(3500); await foto(p, '8-ficha-concepto-guardado');
  await p.evaluate(() => abrirConcepto116(window.__cod, { directo: 'manual' })); await p.waitForTimeout(300); await p.evaluate(() => { campo116('estado', 'Sana'); campo116('vigor', '5'); }); await p.waitForTimeout(200); await caja(p, 0); await foto(p, '9-a-mano');
  console.log('día', errs.length ? errs : 'sin errores'); await ctx.close(); }
{ const { ctx, p, errs } = await sesion('noche');
  await p.evaluate(() => abrirConcepto116(window.__cod)); await p.waitForTimeout(400); await foto(p, '10-noche-registro');
  await p.evaluate(() => { window.__demoraIA = 300; return fotoConcepto116(false); }); await p.waitForFunction(() => CP116 && CP116.fase === 'editar', null, { timeout: 15000 }); await p.waitForTimeout(300); await caja(p, 0); await foto(p, '11-noche-concepto');
  await p.evaluate(() => guardarConcepto116()); await p.waitForTimeout(800);
  // Fuera de Claude, antes de activar la IA en Firebase
  await p.evaluate(() => { CP116 = null; _sample32 = geminiIA116; IA116.m = { ai: {}, AI: { getGenerativeModel: () => ({ generateContent: async () => { const e = new Error('Firebase AI Logic API has not been used in project'); e.code = 'AI/api-not-enabled'; e.customErrorData = { status: 403 }; throw e; } }) } }; abrirConcepto116(window.__cod); });
  await p.waitForTimeout(300); await p.evaluate(() => fotoConcepto116(true)); await p.waitForFunction(() => CP116 && CP116.fase === 'editar', null, { timeout: 15000 }); await p.waitForTimeout(300); await caja(p, 0); await foto(p, '12-sin-activar-ia');
  await p.evaluate(() => { CP116 = null; closeModal(); fichaPlanta32(window.__cod); }); await p.waitForTimeout(600); await p.evaluate(() => { const t = document.querySelector('.cpt116'); const b = document.getElementById('modal-box'); if (t) b.scrollTop = t.offsetTop - 150; }); await p.waitForTimeout(300); await foto(p, '13-noche-ficha-concepto');
  console.log('noche', errs.length ? errs : 'sin errores'); await ctx.close(); }
await br.close();
