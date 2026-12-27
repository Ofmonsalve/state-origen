#!/usr/bin/env python3
# Ensambla state-origen-v136.html: la v135 + parts/v136 (maqueta 3D georreferenciada de El Tesoro dentro de la app).
import os, subprocess, json
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge135.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v135.html'), encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v136', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v136.css") + s[i:]
maq = json.dumps(P('el-tesoro-3d.html'), ensure_ascii=False).replace('</', '<\\/').replace('<!--', '<\\!--').replace('<script', '<\\x73cript').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, "window.__MAQUETA136__ = " + maq + ";\n" + P('maqueta136.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v136.html'), 'w', encoding='utf-8').write(s)
print('v136 ok', len(s))
