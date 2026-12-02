rep("const APP_VERSION = '64.0';", "const APP_VERSION = '65.0';")
s = '<meta charset="utf-8">\n' + s if not s.startswith('<meta charset') else s
