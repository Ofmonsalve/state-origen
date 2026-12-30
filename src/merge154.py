#!/usr/bin/env python3
# Ensambla state-origen-v154.html: la v153 con todo acomodado al ancho del celular, Hoy en el computador sin la parte
# borrosa y un asistente para medir un lote nuevo o existente con el GPS, dibujando o desde otro GPS (pedidos de Omar, 30 dic).
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge153.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v153.html'), encoding='utf-8').read()
P = lambda v, n: open(os.path.join(B, 'parts', v, n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
rep(P('v153', 'menus153.css'), P('v153', 'menus153.css') + '\n' + P('v154', 'ajustes154.css'))
rep(P('v153', 'menus153.js'), P('v153', 'menus153.js') + '\n' + P('v154', 'ajustes154.js') + '\n' + P('v154', 'lotes154.js'))
# Finca en vivo en 3D: los costados del plano inclinado ya no quedan vacíos; se rellenan con el mismo terreno extendido y en sombra
viejo = "    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';\n    for (let y = Math.floor(P.yTop); y < H; y++) { const v0 = P.vDe(y), v1 = P.vDe(y + 1); if (v1 < 0 || v0 > 1) continue; const vm = (Math.max(0, v0) + Math.min(1, v1)) / 2; const wr = P.Wb / P.d(vm);"
nuevo = "    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; try { ctx.filter = 'blur(2.5px) saturate(.85) brightness(.62)'; } catch (e) {}\n    for (let y = Math.floor(P.yTop); y < H; y++) { const v0 = P.vDe(y), v1 = P.vDe(y + 1); if (v1 < 0 || v0 > 1) continue; const vm = (Math.max(0, v0) + Math.min(1, v1)) / 2; const wr = P.Wb / P.d(vm); const wb = Math.max(wr * 1.9, W * 1.12); const sy = Math.max(0, v0) * off.height, sh = Math.max(1, (Math.min(1, v1) - Math.max(0, v0)) * off.height); ctx.drawImage(off, 0, sy, off.width, sh, P.cx - wb / 2, y, wb, 1.6); }\n    try { ctx.filter = 'none'; } catch (e) {} const sd = ctx.createLinearGradient(0, 0, W, 0); sd.addColorStop(0, 'rgba(6,10,9,.55)'); sd.addColorStop(.3, 'rgba(6,10,9,.12)'); sd.addColorStop(.7, 'rgba(6,10,9,.12)'); sd.addColorStop(1, 'rgba(6,10,9,.55)'); ctx.fillStyle = sd; ctx.fillRect(0, P.yTop, W, H - P.yTop);\n    for (let y = Math.floor(P.yTop); y < H; y++) { const v0 = P.vDe(y), v1 = P.vDe(y + 1); if (v1 < 0 || v0 > 1) continue; const vm = (Math.max(0, v0) + Math.min(1, v1)) / 2; const wr = P.Wb / P.d(vm);"
rep(viejo, nuevo)
rep("APP_VERSION = '153';", "APP_VERSION = '154';")
open(os.path.join(B, 'state-origen-v154.html'), 'w', encoding='utf-8').write(s)
print('v154 ok', len(s))
