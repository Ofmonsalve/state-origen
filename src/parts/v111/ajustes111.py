# v111: Nueva York dice de qué mes es el contrato C (p. ej. «Contrato C de marzo 2027»)
rep("'Contrato C · ' + horaDato108(M.bolsaHora) + ' · unos 15 min de retraso'",
    "'Contrato C' + (M.bolsaContrato ? ' de ' + M.bolsaContrato : '') + ' · ' + horaDato108(M.bolsaHora) + ' · unos 15 min de retraso'")
rep("'Contrato C, ' + horaDato108(p.bolsaHora) + ', unos 15 min de retraso'",
    "'Contrato C' + (p.bolsaContrato ? ' de ' + p.bolsaContrato : '') + ', ' + horaDato108(p.bolsaHora) + ', unos 15 min de retraso'")
