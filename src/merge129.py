#!/usr/bin/env python3
# Ensambla state-origen-v129.html: la v128 + parts/v129 (diseño del cultivo según el terreno: modelos, producción y finanzas,
# distribución de lotes a curva de nivel y variedades de alta calidad frente a tradicionales).
import os, subprocess, sys
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge128.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v128.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v129', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v129.css") + s[i:]
rep("(es53.tab === 'renovacion' ? vistaRenovacion53() : vistaSiembra53())", "(es53.tab === 'renovacion' ? vistaRenovacion53() : es53.tab === 'terreno' ? '' : vistaSiembra53())")
# Trazar la finca, paso Listo: llevar al diseño
rep("""<button class="btn primary" onclick="const id=T128.fid;T128=null;closeModal();abrir3D121(id)">Ver la maqueta 3D</button>`;""", """<button class="btn ghost" onclick="const id=T128.fid;T128=null;closeModal();abrirDiseno129(id)">Diseñar el cultivo</button><button class="btn primary" onclick="const id=T128.fid;T128=null;closeModal();abrir3D121(id)">Ver la maqueta 3D</button>`;""")
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('diseno129.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v129.html'), 'w', encoding='utf-8').write(s)
print('v129 ok', len(s))
