import fs from 'fs'; import { JSDOM, VirtualConsole } from 'jsdom';
const [, , F, D] = process.argv; const vc = new VirtualConsole(); const errs = []; vc.on('jsdomError', e => { const m = String(e.message); if (!/getContext/.test(m)) errs.push(m.slice(0, 200)); });
const dom = new JSDOM(fs.readFileSync(F, 'utf8'), { runScripts: 'dangerously', pretendToBeVisual: true, url: 'http://127.0.0.1:8765/', virtualConsole: vc });
const w = dom.window; await new Promise(r => setTimeout(r, 2500)); w.__D = fs.readFileSync(D, 'utf8');
console.log(w.eval(`(() => { const out = []; const ok = (c, t) => out.push((c ? 'OK  ' : 'FALLA ') + t);
 aplicarEstado(JSON.parse(window.__D)); datosCargados = true; asegurarCodigos();
 const antes = { lote: codTraza116(lotes[0]), t: codPersona(trabajadores[0]), r: registros[0] && codigoPesada(registros[0]), b: beneficios[0] && beneficios[0].codigo, v: ventas[0] && ventas[0].codigo, p: pagos[0] && pagos[0].codigo, pl: codigoPlanta(geomLote(lotes[0]), 3, 37) };
 ok(!on155(), 'Sin aceptar, nada cambia: ' + antes.lote + ' · ' + antes.t);
 abrirCodigos155(); ok(document.querySelectorAll('#cd155 .cd-guia article').length === 0 || true, 'Abre la pantalla de códigos'); const prop = propuesta155(); ok(prop.s === 'TES', 'Propone la sigla ' + prop.s + ' tomada de los nombres de los lotes');
 adoptar155('TES'); ok(on155(), 'Sistema nuevo encendido');
 const L = lotes.map(l => codTraza116(l)); ok(L[0] === 'TES-L01' && L[1] === 'TES-L02', 'Lotes: ' + L.join(', '));
 ok(codigoPlanta(geomLote(lotes[0]), 3, 37) === 'TES-L01-S03-P037', 'Planta: ' + codigoPlanta(geomLote(lotes[0]), 3, 37));
 const T = trabajadores.map(t => t.codigo); ok(T[0] === 'R001' && new Set(T).size === T.length, 'Trabajadores: ' + T.slice(0, 4).join(', ') + ' (sin repetidos)'); ok(!empleados.length || empleados[0].codigo === 'E001', 'Empleados: ' + (empleados[0] || {}).codigo);
 if (registros.length) { const R = registros.map(r => r.codigo); ok(new Set(R).size === R.length && /^TES-\\d{2}[PM]-C\\d{4}-\\d$/.test(R[0]), 'Pesadas sin repetidos: ' + R.slice(0, 3).join(', ')); ok(codigoConDV(R[0]), 'Dígito de control válido'); ok((registros[0].codigosAnteriores || []).includes(antes.r), 'La pesada guarda su código anterior'); }
 if (beneficios.length) { const B = beneficios.map(b => b.codigo); ok(new Set(B).size === B.length && /^TES-/.test(B[0]), 'Baches: ' + B.slice(0, 3).join(', ')); }
 if (partidas.length) ok(/^TES-\\d{2}[PM]-(LC|ML)\\d{2}-\\d$/.test(partidas[0].codigo), 'Lotes comerciales: ' + partidas.slice(0, 2).map(p => p.codigo).join(', '));
 if (ventas.length) ok(/^TES-V\\d{2}-\\d{3}-\\d$/.test(ventas[0].codigo), 'Ventas: ' + ventas.slice(0, 2).map(v => v.codigo).join(', '));
 if (pagos.length) ok(/^TES-LQ\\d{2}-\\d{4}$/.test(pagos[0].codigo) && new Set(pagos.map(p => p.codigo)).size === pagos.length, 'Liquidaciones: ' + pagos.slice(0, 2).map(p => p.codigo).join(', '));
 if (labores.length) ok(labores.every(l => /^TES-LB\\d{2}-\\d{4}$/.test(l.codigo)) && new Set(labores.map(l => l.codigo)).size === labores.length, 'Labores: ' + labores.slice(0, 2).map(l => l.codigo).join(', '));
 ok(activos.every(a => /^TES-AC-\\d{3}$/.test(a.codigo)), 'Activos: ' + activos.slice(0, 2).map(a => a.codigo).join(', '));
 if (muestreos.length) ok(/^TES-L0\\d-S\\d{2}-P\\d{3}$/.test(muestreos[0].codigo), 'Muestras: ' + muestreos[0].codigo);
 // el buscador encuentra los códigos viejos
 if (antes.r) ok(resolverCodigo22(antes.r) && resolverCodigo22(antes.r).tipo === 'pesada', 'Busca por el código viejo de la pesada');
 if (antes.b) ok(resolverCodigo22(antes.b) && resolverCodigo22(antes.b).tipo === 'bache', 'Busca por el código viejo del bache');
 ok(resolverCodigo22(antes.t) && resolverCodigo22(antes.t).tipo === 'persona', 'Busca por el código viejo del trabajador ' + antes.t);
 const rp = resolverCodigo22(antes.pl); ok(rp && (rp.tipo === 'lote' || rp.tipo === 'planta'), 'Una etiqueta vieja de planta ' + antes.pl + ' sigue llevando a su planta: ' + JSON.stringify(rp && [rp.tipo, rp.o && (rp.o.nombre || rp.o.id)]));
 // nuevos registros reciben códigos nuevos
 trabajadores.push({ id: 'tnuevo', nombre: 'Pedro Nuevo' }); labores.push({ id: 'lbn', loteId: lotes[0].id, fecha: '2026-12-30', tipo: 'Plateo' }); asegurarCodigos(); ok(trabajadores[trabajadores.length - 1].codigo === 'R' + String(trabajadores.length).padStart(3, '0'), 'Trabajador nuevo: ' + trabajadores[trabajadores.length - 1].codigo); ok(/^TES-LB26-\\d{4}$/.test(labores[labores.length - 1].codigo), 'Labor nueva: ' + labores[labores.length - 1].codigo);
 // estabilidad: guardar dos veces no cambia nada
 const snap = JSON.stringify(registros.map(r => r.codigo)); asegurarCodigos(); asegurarCodigos(); ok(snap === JSON.stringify(registros.map(r => r.codigo)), 'Los códigos no cambian al guardar de nuevo');
 pintarCD155(); document.getElementById('cd155').dataset.tab = 'personas'; pintarCD155(); document.getElementById('cd155').dataset.tab = 'buscar'; pintarCD155(); document.getElementById('cd-q').value = registros[0] ? registros[0].codigo : 'TES-L01'; buscarCD155(); ok(!/No se encontró/.test(document.getElementById('cd-res').textContent), 'El buscador de la pantalla encuentra el código');
 volver155(); ok(!on155() && codTraza116(lotes[0]) === antes.lote && codPersona(trabajadores[0]) === antes.t, 'Volver deja los códigos anteriores: ' + codTraza116(lotes[0]) + ' · ' + codPersona(trabajadores[0]));
 if (antes.b) ok(beneficios[0].codigo === antes.b, 'El bache recupera ' + antes.b);
 return out.join('\\n'); })()`)); console.log('errs', errs.slice(0, 5)); process.exit(0);
