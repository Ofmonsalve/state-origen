# v104: fuera de Claude, la base de datos es Firebase (Firestore + inicio de sesión con Google)
rep("try { if (window.claude && window.claude.use) dbNS = await window.claude.use('db'); dlog(",
    "try { if (window.claude && window.claude.use) dbNS = await window.claude.use('db'); else dbNS = await conectarFirebase(); dlog(")
rep("document.getElementById('sync-label').textContent = 'Sincronizado en la nube';",
    "document.getElementById('sync-label').textContent = 'Sincronizado en la nube'; if (FB104) document.getElementById('sync-pill').title = 'Nube propia (Firebase) · ' + (FB104.user.email || '');")
rep("} else { dlog('· No había datos previos en la nube'); }",
    "} else if (FB104 && await fb104MigrarLocal()) { recordarEscrito(); } else { dlog('· No había datos previos en la nube'); }")
