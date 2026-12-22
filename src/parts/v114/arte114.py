# v114: arma v114.css desde v114.plantilla.css, con los dibujos de la portada (cordillera, neblina, estrellas,
# curvas de nivel y granos de café) como SVG en línea. Uso: python3 arte114.py
import urllib.parse
def uri(svg): return 'url("data:image/svg+xml,' + urllib.parse.quote(svg, safe=" =:/;,'()-.") + '")'
def montes(far, mid, near, mist, op_mist):
    return f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 260' preserveAspectRatio='xMidYMax slice'>
<path fill='{far}' d='M0 150C110 128 200 138 320 112S540 70 690 98S930 140 1050 106S1160 86 1200 92V260H0Z'/>
<ellipse cx='420' cy='150' rx='520' ry='22' fill='{mist}' opacity='{op_mist}'/>
<ellipse cx='980' cy='142' rx='420' ry='18' fill='{mist}' opacity='{op_mist}'/>
<path fill='{mid}' d='M0 190C130 166 250 182 380 158S620 126 770 152S1010 188 1200 150V260H0Z'/>
<ellipse cx='260' cy='192' rx='460' ry='16' fill='{mist}' opacity='{op_mist*0.8:.2f}'/>
<path fill='{near}' d='M0 228C160 204 300 222 450 204S720 182 880 206S1080 230 1200 208V260H0Z'/>
</svg>"""
def curvas(color, base):
    ps=''.join(f"<path stroke-opacity='{base-i*0.015:.3f}' d='M-10 {150-i*24}c80-34 140-40 196-22s100 24 162-12 156-62 304-34 200 10 300-20'/>" for i in range(6))
    return f"<svg xmlns='http://www.w3.org/2000/svg' width='900' height='220' viewBox='0 0 900 220' fill='none' stroke='{color}' stroke-width='1'>{ps}</svg>"
def estrellas():
    import random; random.seed(7)
    c=''.join(f"<circle cx='{random.randint(0,1200)}' cy='{random.randint(4,120)}' r='{random.choice([.6,.8,1,1.2])}' fill='#F3EADB' opacity='{random.choice([.25,.4,.55,.7])}'/>" for _ in range(70))
    return f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 260' preserveAspectRatio='xMidYMin slice'>{c}</svg>"
def granos(color):
    return f"<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120' fill='none' stroke='{color}' stroke-width='1.1'><g transform='rotate(28 30 30)'><ellipse cx='30' cy='30' rx='9' ry='12'/><path d='M33 19c-5 3-6 7-4 11s1 8-3 10'/></g><g transform='rotate(-24 90 88)'><ellipse cx='90' cy='88' rx='9' ry='12'/><path d='M93 77c-5 3-6 7-4 11s1 8-3 10'/></g></svg>"
D = {
 'MONTES_DIA': uri(montes('#76916F','#41604B','#1D3528','#FFF1D2',0.24)),
 'MONTES_NOCHE': uri(montes('#284433','#1A3226','#0E1C15','#CFE0D2',0.09)),
 'CURVAS_ORO': uri(curvas('#E0B45E',0.16)),
 'CURVAS_PAPEL': uri(curvas('#A67A2E',0.13)),
 'ESTRELLAS': uri(estrellas()),
 'GRANOS': uri(granos('rgba(224,180,94,.16)')),
}
import os, re
B = os.path.dirname(os.path.abspath(__file__))
src=open(os.path.join(B, 'v114.plantilla.css'), encoding='utf-8').read()
for k,v in D.items(): src=src.replace('@@'+k+'@@', v)
assert '@@' not in src, re.findall('@@\\w+@@',src)
open(os.path.join(B, 'v114.css'), 'w', encoding='utf-8').write(src); print('v114.css', len(src))
