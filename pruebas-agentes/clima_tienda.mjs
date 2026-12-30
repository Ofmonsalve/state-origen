// Arma una base de prueba con datos REALES de El Tesoro: corre agentes/clima.mjs contra Open-Meteo (con red) sobre una
// base en memoria, sin Firebase, y la deja en un JSON para las capturas y la prueba de la app. No escribe en ningún lado más.
// Uso: node clima_tienda.mjs salida.json
import fs from 'node:fs';
import * as C from '../agentes/clima.mjs';
const D = new Map(); const db = { doc: r => ({ get: async () => ({ exists: D.has(r), data: () => structuredClone(D.get(r)) }), set: async v => { D.set(r, JSON.parse(JSON.stringify(v))); } }) };
const UID = 'capturas';
D.set(`usuarios/${UID}/datos/maestros`, { fincas: [{ id: 'f1', nombre: 'El Tesoro', municipio: 'Charalá', departamento: 'Santander', hectareas: '0.775', altitud: 1970, geoRef: { lat: C.PRUEBA.lat, lon: C.PRUEBA.lon } }],
  variedades: [{ id: 'v1', nombre: 'Castillo' }], lotes: [{ id: 'l1', fincaId: 'f1', nombre: 'Lote 1', hectareas: '0.445', variedadId: 'v1', plantas: 2400 }, { id: 'l2', fincaId: 'f1', nombre: 'Lote 2', hectareas: '0.33', variedadId: 'v1', plantas: 1900 }],
  bloques: [], trabajadores: [], empleados: [], activos: [] });
const fincas = await C.fincasConPunto(db, UID);
const t0 = Date.now(); const r = await C.correrFinca(db, UID, fincas[0]);
// Una corrida más 30 minutos después no trae nada nuevo de la fuente, pero sí suma la lectura si cambió la hora
console.log('Corrida con historia en', Math.round((Date.now() - t0) / 1000), 's:', JSON.stringify(r).slice(0, 400));
const o = {}; for (const [k, v] of D) o[k.slice(`usuarios/${UID}/`.length)] = v;
fs.writeFileSync(process.argv[2] || 'clima_tienda.json', JSON.stringify(o));
const meta = o['climaMeta/f1'], nor = o['climaNormal/f1'];
console.log('Documentos:', Object.keys(o).length, '· normal', nor.periodo, nor.anios, 'años · ajuste T', JSON.stringify(nor.ajuste.t), '· lluvia ×', JSON.stringify(nor.ajuste.ll));
console.log('Normal mensual T', JSON.stringify(nor.mensual.t), '· lluvia', JSON.stringify(nor.mensual.ll));
console.log('Anual T', Object.entries(nor.anual).map(([a, x]) => a + ':' + x.t).join(' '));
console.log('Última lectura', JSON.stringify(meta.ultima));
