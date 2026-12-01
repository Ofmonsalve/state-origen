rep("const APP_VERSION = '48.0';", "const APP_VERSION = '49.0';")
rep("const rend = b.kgEntrada>0 ? (b.kgSalida/b.kgEntrada*100).toFixed(1)+'%' : '—';", "const rend = b.kgEntrada>0 && b.kgSalida>0 ? num(redondear(b.kgSalida/b.kgEntrada*100,1))+' % · factor '+num(redondear(b.kgEntrada/b.kgSalida,2)) : '—';")
