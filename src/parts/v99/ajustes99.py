# v99: cosecha principal y entrecosecha
rep("const CICLO_TXT = t => t === 'Secundaria' ? 'Mitaca' : (t || 'Principal');", "const CICLO_TXT = t => t === 'Secundaria' ? 'Entrecosecha' : 'Cosecha principal';")
rep("[['Todos', 'Principal y mitaca'], ['Principal', 'Cosecha principal'], ['Secundaria', 'Mitaca']].map(([v, t]) => `<option value=\"${v}\" ${v === csSt.ciclo ? 'selected' : ''}>${t}</option>`).join('')}</select></div>",
    "[['Todos', 'Principal y entrecosecha'], ['Principal', 'Cosecha principal'], ['Secundaria', 'Entrecosecha (mitaca)']].map(([v, t]) => `<option value=\"${v}\" ${v === csSt.ciclo ? 'selected' : ''}>${t}</option>`).join('')}</select></div>")
