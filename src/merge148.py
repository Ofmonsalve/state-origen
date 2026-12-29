#!/usr/bin/env python3
# Ensambla state-origen-v148.html: la v147 y, al tocar Finca, un selector Finca en vivo / Lámina con Finca en vivo de primera.
import os, subprocess
B = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['python3', os.path.join(B, 'merge147.py')], check=True, stdout=subprocess.DEVNULL)
s = open(os.path.join(B, 'state-origen-v147.html'), encoding='utf-8').read()
P = lambda v, n: open(os.path.join(B, 'parts', v, n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
rep(P('v147', 'inversion147.js'), P('v147', 'inversion147.js') + '\n' + P('v148', 'finca148.js'))
rep(P('v147', 'vivo147.css'), P('v147', 'vivo147.css') + '\n' + P('v148', 'finca148.css'))
rep("APP_VERSION = '147';", "APP_VERSION = '148';")
open(os.path.join(B, 'state-origen-v148.html'), 'w', encoding='utf-8').write(s)
print('v148 ok', len(s))
