#!/usr/bin/env python3
# Ensambla state-origen-v142.html: la v141 + parts/v142 (plantillas de labor profesionales, conectadas con la bodega).
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge141.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v141.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v142', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v142.css") + s[i:]
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('plantillas142.js') + "\n" + M)
# La referencia de jornales de la orden sale de la plantilla cuando la orden viene de una
rep("const std = LABOR_STD[tipo]; const ref = std && std.jh ? std.jh * ha : 0;",
    "const std = LABOR_STD[tipo]; let ref = std && std.jh ? std.jh * ha : 0; try { const pT = typeof otDraft !== 'undefined' && otDraft && otDraft.plantillaId && plantillas.find(x => x.id === otDraft.plantillaId); if (pT) ref = lt && n0(lt.hectareas) ? jornalesLote142(normPl142(pT), lt) * ha / n0(lt.hectareas) : jornalesHa142(normPl142(pT)) * ha; } catch (e) {}")
open(os.path.join(B, 'state-origen-v142.html'), 'w', encoding='utf-8').write(s)
print('v142 ok', len(s))
