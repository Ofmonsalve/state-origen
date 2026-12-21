# v114 · Identidad «Origen»: letras propias (Fraunces para títulos y cifras, Instrument Sans para leer),
# color de la barra del navegador acorde a la paleta y la marca nueva (un grano de café entre curvas de nivel).
rep('<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&family=IBM+Plex+Sans+Condensed:wght@500;600;700&family=Barlow:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Barlow+Condensed:wght@500;600;700&family=Barlow+Semi+Condensed:wght@500;600&display=swap" rel="stylesheet">',
    '<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..600&family=Instrument+Sans:ital,wght@0,400..700;1,400&display=swap" rel="stylesheet">')
rep('<meta name="theme-color" content="#0E1411">', '<meta name="theme-color" content="#16110D">')
rep("m.content = A.sol ? '#F4F2EA' : '#0B0E0D'", "m.content = A.sol ? '#F3EEE4' : '#16110D'")
i = s.find('<svg class="marca64"'); j = s.find('</svg>', i) + 6
assert s.count('<svg class="marca64"') == 1 and i > 0
s = s[:i] + ('<svg class="marca64" width="38" height="38" viewBox="0 0 38 38" aria-hidden="true">'
  '<rect x=".5" y=".5" width="37" height="37" rx="10" fill="#21170F" stroke="rgba(201,151,63,.45)"/>'
  '<path d="M5.5 25.5c4-2.2 7.6-1.4 11 .4s7.8 2.9 16-1.3" fill="none" stroke="rgba(201,151,63,.32)" stroke-width="1"/>'
  '<path d="M5.5 30c4.6-2 8.3-1 11.6.7s7.3 2.3 15.4-1.7" fill="none" stroke="rgba(201,151,63,.22)" stroke-width="1"/>'
  '<ellipse cx="19" cy="15.6" rx="6.6" ry="8.6" transform="rotate(28 19 15.6)" fill="#C9973F"/>'
  '<path d="M22.3 8.9c-3.6 2.3-4.7 5.4-3.3 8.2s.6 5.6-2.4 7.2" fill="none" stroke="#21170F" stroke-width="1.5" stroke-linecap="round"/>'
  '</svg>') + s[j:]
