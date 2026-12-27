#!/usr/bin/env python3
# Ensambla state-origen-v138.html: la v137 + parts/v138 (cuadrar una foto con el plano y ponerla sobre el terreno).
import os, subprocess, json
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge137.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v137.html'), encoding='utf-8').read()
P = lambda n, v='v138': open(os.path.join(B, 'parts', v, n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
enc = lambda h: json.dumps(h, ensure_ascii=False).replace('</', '<\\/').replace('<!--', '<\\!--').replace('<script', '<\\x73cript').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
# la maqueta de la v137 recibe el código de la foto cuadrada justo antes de armarse
i = s.find('window.__MAQUETA136__ = "'); j = s.find(';\n', i); h = json.loads(s[i + len('window.__MAQUETA136__ = '):j].replace('<\\/', '</').replace('<\\!--', '<!--').replace('<\\x73cript', '<script'))
k = "\nbuild(true);setTime(+$('hora').value);"; assert h.count(k) == 1; h = h.replace(k, "\n" + P('emb138.js') + k)
s = s[:i] + 'window.__MAQUETA136__ = ' + enc(h) + s[j:]
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v138.css") + s[i:]
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('cuadrar138.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v138.html'), 'w', encoding='utf-8').write(s)
print('v138 ok', len(s))
