import fs from 'fs'; import { JSDOM, VirtualConsole } from 'jsdom';
const [, , F, D] = process.argv; const vc = new VirtualConsole(); const errs = []; vc.on('jsdomError', e => errs.push(String(e.message).slice(0, 160)));
const dom = new JSDOM(fs.readFileSync(F, 'utf8'), { runScripts: 'dangerously', pretendToBeVisual: true, url: 'http://127.0.0.1:8765/', virtualConsole: vc });
const w = dom.window; await new Promise(r => setTimeout(r, 2500));
const out = w.eval(`(() => { try { aplicarEstado(${JSON.stringify(fs.readFileSync(D, 'utf8'))}.constructor === String ? JSON.parse(${JSON.stringify(fs.readFileSync(D, 'utf8'))}) : null); } catch (e) { return 'aplicar ' + e.message; }
 datosCargados = true; const ls = lotesFinca154(); const t0 = Date.now(); try { abrirRZ155(ls[0].id); } catch (e) { return 'abrir ' + e.stack.slice(0, 600); }
 const R = RZ.res; const tabs = ['alternativas','variedades','flujo','riesgo','supuestos']; const fall = []; tabs.forEach(t => { try { RZ.tab = t; pintarRZ155(); } catch (e) { fall.push(t + ': ' + e.message); } });
 return JSON.stringify({ ms: Date.now() - t0, lote: RZ.st.nombre, st: { ha: RZ.st.ha, dens: RZ.st.dens, edad: RZ.st.edad, fase: RZ.st.fase, zocas: RZ.st.zocas, vari: RZ.st.vari, kgObs: RZ.st.kgObs }, A: R.A, cal: R.cal, gana: R.mejor.t, alts: R.alts.map(a => [a.t, a.bloq || '', a.R ? Math.round(a.R.media / 1e6 * 10) / 10 : null, a.M ? Math.round(a.M.inv0 / 1e6 * 10) / 10 : null, a.M ? Math.round(a.M.cargas) : null]), vars: R.porVar.map(x => [x.V.n, x.mejor.ds, x.mejor.dp, x.mejor.arr, x.mejor.dens, Math.round(x.mejor.M.vpn / 1e6 * 10) / 10]), por: R.por, fall, precio: R.S.precioCarga }, null, 1); })()`);
console.log(out); console.log('errs', errs.slice(0, 6)); process.exit(0);
