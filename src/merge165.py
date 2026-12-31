#!/usr/bin/env python3
# v165 · Ventas con el recibo leído y documento de venta (pedido de Omar, 31 dic). Corre antes de tema163 para que el modo día
# también tome sus estilos; la versión la sube version165.py al final.
import os, sys
B = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(B, sys.argv[1] if len(sys.argv) > 1 else 'state-origen-v157map.html')
s = open(p, encoding='utf-8').read()
def R(a, b):
    global s
    assert s.count(a) == 1, 'no se encontró: ' + a[:80]
    s = s.replace(a, b)
# Ventas: botón para leer el recibo junto a + Venta
R('<button class="btn ghost small" onclick="abrirPartida()">+ Lote comercial</button><button class="btn primary small" onclick="abrirVenta()">+ Venta</button>',
  '<button class="btn ghost small" onclick="abrirPartida()">+ Lote comercial</button><button class="btn ghost small" onclick="leerRecibo165()">Leer recibo</button><button class="btn primary small" onclick="abrirVenta()">+ Venta</button>')
# Cada venta: su documento
R("""<button class="btn ghost small" onclick="abrirVenta('${v.id}')">Editar</button><button class="btn danger-ghost" onclick="eliminarVenta('${v.id}')">✕</button>""",
  """<button class="btn ghost small" onclick="docVenta165('${v.id}')">Documento de venta</button>${v.recibo165 && v.recibo165.imagen ? `<button class="btn ghost small" onclick="verRecibo165('${v.id}')">Recibo</button>` : ''}<button class="btn ghost small" onclick="abrirVenta('${v.id}')">Editar</button><button class="btn danger-ghost" onclick="eliminarVenta('${v.id}')">✕</button>""")
# Registrar y el buscador de acciones
R("{ ic: 'i-venta', t: 'Venta de café', s: 'Con su partida, comprador y forma de pago', fn: () => { ir('comercial'); abrirVenta(); } },",
  "{ ic: 'i-venta', t: 'Venta de café', s: 'Con su partida, comprador y forma de pago', fn: () => { ir('comercial'); abrirVenta(); } },\n    { ic: 'i-venta', t: 'Venta con el recibo del comprador', s: 'Foto o PDF: la app lo lee y lo revisa antes de guardar', fn: () => { ir('comercial'); leerRecibo165(); } },")
R("{ k: 'venta', g: 'Beneficio y venta', t: 'Venta de café', s: 'Comprador, partida, precio y pago', p: 'venta cafe comprador cooperativa', fn: () => { ir('comercial'); abrirVenta(); } },",
  "{ k: 'venta', g: 'Beneficio y venta', t: 'Venta de café', s: 'Comprador, partida, precio y pago', p: 'venta cafe comprador cooperativa', fn: () => { ir('comercial'); abrirVenta(); } },\n  { k: 'recibo165', g: 'Beneficio y venta', t: 'Venta con el recibo del comprador', s: 'Foto o PDF de la liquidación: se lee y se revisa', p: 'recibo escanear liquidacion federacion cooperativa foto pdf leer', fn: () => { ir('comercial'); leerRecibo165(); } },")
R("acc('Registrar venta', 'Partida, comprador y cobro', () => { ir('comercial'); abrirVenta(); }, 'i-venta');",
  "acc('Registrar venta', 'Partida, comprador y cobro', () => { ir('comercial'); abrirVenta(); }, 'i-venta');\n    acc('Leer el recibo de una venta', 'Foto o PDF de la cooperativa o el comprador', () => { ir('comercial'); leerRecibo165(); }, 'i-venta');")
# Reportes: el documento de venta junto a la remisión
R("""      gen: () => { const o = typeof TZ !== 'undefined' ? ult(TZ.pedidos) : null; if (!o) return 'Sale cuando registre un pedido.'; return remision26(o.id); } },""",
  """      gen: () => { const o = typeof TZ !== 'undefined' ? ult(TZ.pedidos) : null; if (!o) return 'Sale cuando registre un pedido.'; return remision26(o.id); } },
    { id: 'docventa', cat: 'Comercial', ic: 'i-venta', t: 'Documento de venta de café', d: 'Para el comprador particular: partes, café con su origen y calidad, liquidación, valor en letras, QR de verificación y firmas.', donde: 'Venta de pergamino y verde › una venta', v: 'comercial',
      gen: () => { const v = (ventas || []).slice().sort((a, b) => String(a.fecha).localeCompare(String(b.fecha))).pop(); if (!v) return 'Sale cuando registre una venta.'; return docVenta165(v.id); } },""")
css = open(os.path.join(B, 'parts', 'v165', 'ventas165.css'), encoding='utf-8').read()
js = open(os.path.join(B, 'parts', 'v165', 'ventas165.js'), encoding='utf-8').read()
assert 'id="js-ventas165"' not in s
s = s.rstrip() + '\n<style id="css-ventas165">\n' + css + '\n</style>\n<script id="js-ventas165">\n' + js + '\n</script>\n'
open(p, 'w', encoding='utf-8').write(s)
print('v165 ventas ok')
