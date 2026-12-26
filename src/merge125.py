#!/usr/bin/env python3
# Ensambla state-origen-v125.html: la versión anterior + parts/v125 (contabilidad alineada al PUC: plantaciones en 1564 por lote con su
# amortización en 1597, centros de costo, costo por carga, arroba y kg de excelso por lote y cosecha, costeo variable y comprobantes numerados).
import os, re, subprocess, sys
B = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) > 1: base = sys.argv[1]
else:
    prev = max(int(m.group(1)) for f in os.listdir(B) for m in [re.match(r'merge(\d+)\.py$', f)] if m and int(m.group(1)) < 125)
    subprocess.run(['python3', os.path.join(B, 'merge%d.py' % prev)], check=True, stdout=subprocess.DEVNULL)
    base = os.path.join(B, 'state-origen-v%d.html' % prev)
s = open(base, encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v125', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
# Plantaciones: la amortización sale de plant125 (en desarrollo, amortizable por cosechas, bajas) en lugar de la depreciación lineal
rep("activos.forEach(a => { const cta = cuentaActivo(a); if (!a.movId",
    "activos.forEach(a => { const cta = cuentaActivo(a); if (cta === '1580' && typeof plant125 === 'function') { try { plant125(a, asiento, ini, hoyS); } catch (e) { dlog('✗ plantación 125: ' + e.message, 'err'); } return; } if (!a.movId")
rep("nocorr = grp(['1504', '1516', '1520', '1540', '1580', '1592'])", "nocorr = grp(['1504', '1516', '1520', '1540', '156405', '156410', '1592', '1597'])")
rep("plantaciones ${fmt(cta('1580'))}", "plantaciones ${fmt(cta('156405') + cta('156410') + cta('1597'))}")
rep("const nomCuenta = cod => (cuentas().get(cod) || { nombre: cod }).nombre;",
    "const nomCuenta = cod => (cuentas().get(cod) || (typeof ALIAS125 !== 'undefined' && cuentas().get(ALIAS125[cod])) || { nombre: cod }).nombre;")
rep('<tr class="as-h"><td class="mono">${a.n}</td>', '<tr class="as-h"><td class="mono">${a.comp || a.n}</td>')
rep("['1580', 'Siembra o renovación de café']", "['1580', 'Siembra o renovación de café (cultivo en desarrollo del lote)']")
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v125.css") + s[i:]
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('conta125.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v125.html'), 'w', encoding='utf-8').write(s)
print('v125 ok', len(s))
