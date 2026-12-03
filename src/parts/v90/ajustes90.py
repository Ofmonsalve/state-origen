rep("const APP_VERSION = '89.0';", "const APP_VERSION = '90.0';")
rep("  const k = _versionDatos + '|' + hoyLocal();\n  if (_libroCache.k === k)", "  const k = _versionDatos + '|' + hoyLocal() + '|' + (window.__scope90 || '');\n  if (_libroCache.k === k)")
