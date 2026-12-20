# v108: panel de mercado con la hora de cada dato y frecuencia de 15 minutos
rep("se actualiza solo cada hora", "se actualiza solo cada 15 minutos")
rep("<small class=\"m67-f\">Contrato C · cierre del ${M.fecha ? fechaCorta(M.fecha) : '—'}</small>",
    "<small class=\"m67-f\">${M.bolsaHora ? 'Contrato C · ' + horaDato108(M.bolsaHora) + ' · unos 15 min de retraso' : 'Contrato C · cierre del ' + (M.fecha ? fechaCorta(M.fecha) : '—')}</small>")
rep("${M.dolarHora ? ' · mercado ' + haceTxt67(M.dolarHora) : ''}",
    "${M.dolarHora ? ' · mercado ' + horaDato108(M.dolarHora) + ', unos 15 min de retraso' : ''}")
rep("tip: 'Contrato C, cierre del ' + fechaCorta(p.fecha)",
    "tip: p.bolsaHora ? 'Contrato C, ' + horaDato108(p.bolsaHora) + ', unos 15 min de retraso' : 'Contrato C, cierre del ' + fechaCorta(p.fecha)")
