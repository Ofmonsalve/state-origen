#!/usr/bin/env python3
# Ensambla state-origen-v137.html: la v136 + parts/v137 (El Tesoro trazada sola con su plano y mapa realista de finca y lotes).
import os, subprocess, json
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge136.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v136.html'), encoding='utf-8').read()
P = lambda n, v='v137': open(os.path.join(B, 'parts', v, n), encoding='utf-8').read()
def rep(a, b, cnt=1, t=None):
    global s
    x = s if t is None else t
    assert x.count(a) == cnt, (a[:90], x.count(a)); x = x.replace(a, b)
    if t is None: s = x
    return x
enc = lambda h: json.dumps(h, ensure_ascii=False).replace('</', '<\\/').replace('<!--', '<\\!--').replace('<script', '<\\x73cript').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
h0 = P('el-tesoro-3d.html', 'v136'); h = h0
h = rep('</style>', P('emb137.css') + '\n</style>', 1, h)
h = rep("const $=id=>document.getElementById(id);", "const $=id=>document.getElementById(id);\nconst EMB=window.__EMB__||null;if(EMB&&EMB.embed)document.body.classList.add('emb');", 1, h)
h = rep("build(true);setTime(+$('hora').value);", P('emb137.js') + "\nbuild(true);setTime(+$('hora').value);\nLOTES137.forEach(l=>{const o=mk('lt',l.n,l.ha,l.c[0],l.c[1],5.5);o.userData.lid=l.id;lotLab.push(o)});lotes137();", 1, h)
h = rep("R.setAnimationLoop(now=>{", "const LOOP137=now=>{", 1, h)
h = rep("L2.render(scene,cam)});", "L2.render(scene,cam)};R.setAnimationLoop(LOOP137);\naddEventListener('message',e=>{const d=e.data;if(d&&Object.prototype.hasOwnProperty.call(d,'pausa137'))R.setAnimationLoop(d.pausa137?null:LOOP137)});", 1, h)
h = rep("go('aerea',true);", "go('aerea',true);\nif(EMB&&EMB.foco)foco137(EMB.foco,true);\naddEventListener('message',e=>{const d=e.data;if(d&&Object.prototype.hasOwnProperty.call(d,'foco137'))foco137(d.foco137)});", 1, h)
rep("window.__MAQUETA136__ = " + enc(h0) + ";", "window.__MAQUETA136__ = " + enc(h) + ";")
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v137.css") + s[i:]
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('mapa137.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v137.html'), 'w', encoding='utf-8').write(s)
print('v137 ok', len(s))
