#!/usr/bin/env python3
# Ensambla state-origen-v132.html: la v131 + parts/v132 (órdenes de trabajo con ficha técnica completa).
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge131.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v131.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v132', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v132.css") + s[i:]
# PDF de la orden: ficha técnica antes del paso a paso
rep("R.seccion(3, 'Cómo hacerla, paso a paso');", "pdfFicha132(R, o); R.seccion(5, 'Cómo hacerla, paso a paso');")
rep("R.seccion(4, 'Calidad y seguridad');", "R.seccion(6, 'Calidad y seguridad');")
rep("R.seccion(5, D.form.n, 'Diligenciar cada día de trabajo y entregar al jefe de campo con las fotos.');", "R.seccion(7, D.form.n, 'Diligenciar cada día de trabajo y entregar al jefe de campo con las fotos.');")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('ordenes132.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v132.html'), 'w', encoding='utf-8').write(s)
print('v132 ok', len(s))
