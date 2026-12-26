#!/usr/bin/env python3
# Ensambla state-origen-v127.html: la versión anterior + parts/v127 (ajustes del primer pase: valor del kilo entre la planilla y el pase,
# comida descontada en Parámetros de pago, mensaje del día con lo que se paga, cuadre de la liquidación y un solo lugar para liquidar).
import os, re, subprocess, sys
B = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) > 1: base = sys.argv[1]
else:
    prev = max(int(m.group(1)) for f in os.listdir(B) for m in [re.match(r'merge(\d+)\.py$', f)] if m and int(m.group(1)) < 127)
    subprocess.run(['python3', os.path.join(B, 'merge%d.py' % prev)], check=True, stdout=subprocess.DEVNULL)
    base = os.path.join(B, 'state-origen-v%d.html' % prev)
s = open(base, encoding='utf-8').read()
P = lambda n: open(os.path.join(B, 'parts', 'v127', n), encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a)); s = s.replace(a, b)
# 1. La planilla guarda si el valor del kilo se escribió para el día o para una persona
rep("tarifaManual: r.modalidad === 'kilo' && (p.tarifa != null || !!J.tarifaTocada),",
    "tarifaManual: r.modalidad === 'kilo' && (p.tarifa != null || !!J.tarifaTocada), tarifaOrigen127: r.modalidad === 'kilo' ? (p.tarifa != null ? 'persona' : J.tarifaTocada ? 'dia' : 'auto') : null,")
# 2. La casilla del valor del kilo dice de dónde sale y abre Tarifas
rep("""data-f="tarifa" value="${J.tarifa || ''}" oninput="J.tarifa=Number(this.value)||0;J.tarifaTocada=true;guardarBorrador44();refrescarJ44()"></label>`""",
    """data-f="tarifa" value="${J.tarifa || ''}" oninput="J.tarifa=Number(this.value)||0;J.tarifaTocada=true;guardarBorrador44();refrescarJ44()"><small class="p127-src">${typeof fuenteJ127 === 'function' ? esc(fuenteJ127()) : ''}</small><button type="button" class="p127-tar" onclick="event.preventDefault();tarifasDesdeJ127()">Tarifas del pase</button></label>`""")
rep("Se propone la tarifa de la última jornada de esta cosecha.", "Se propone el valor del kilo del pase; si el pase no tiene, el de la última jornada.")
# 3. El mensaje del día dice lo que se le paga a la persona, con la comida descontada aparte
rep("const ant = adelantosPendientesDe(tid).reduce((a, x) => a + n0(x.valor), 0); const bruto = sin.reduce((a, r) => a + costoRegistro(r), 0);",
    "const ant = adelantosPendientesDe(tid).reduce((a, x) => a + n0(x.valor), 0); const bruto = sin.reduce((a, r) => a + pagoRegistro(r), 0); const com = rs.filter(r => r.alimModo === 'descuento').reduce((a, r) => a + alimRegistro(r), 0);")
rep("valor: rs.reduce((a, r) => a + costoRegistro(r), 0), kgAc:", "valor: rs.reduce((a, r) => a + pagoRegistro(r), 0), com, kgAc:")
rep("o.kg += n0(r.kg); o.h += n0(r.horas); o.v += costoRegistro(r); porLote.set(k, o); });",
    "o.kg += n0(r.kg); o.h += n0(r.horas); o.v += pagoRegistro(r) + (r.alimModo === 'descuento' ? alimRegistro(r) : 0); porLote.set(k, o); });")
rep("L.push('', '*Total del día: '", "if (R.com) L.push('• Comida descontada: −' + fmt(R.com)); L.push('', '*Total del día: '")
# 4. Parámetros de pago: la comida también se puede descontar para todos
rep("""<option value="dinero" ${c.alimModo === 'dinero' ? 'selected' : ''}>Se paga en dinero al trabajador</option></select>""",
    """<option value="dinero" ${c.alimModo === 'dinero' ? 'selected' : ''}>Se paga en dinero al trabajador</option><option value="descuento" ${c.alimModo === 'descuento' ? 'selected' : ''}>La da la finca y se le descuenta</option></select>""")
rep("""<option value="dinero" ${c.alimModo === 'dinero' ? 'selected' : ''}>Se paga en dinero</option></select>""",
    """<option value="dinero" ${c.alimModo === 'dinero' ? 'selected' : ''}>Se paga en dinero</option><option value="descuento" ${c.alimModo === 'descuento' ? 'selected' : ''}>La da la finca y se le descuenta</option></select>""")
i = s.rfind("\n</style>"); s = s[:i] + "\n" + P("v127.css") + s[i:]
M = "/* ================= APP SHELL: rutas, títulos, tema, avisos, deshacer ================= */"
rep(M, P('pase127.js') + "\n" + M)
open(os.path.join(B, 'state-origen-v127.html'), 'w', encoding='utf-8').write(s)
print('v127 ok', len(s))
