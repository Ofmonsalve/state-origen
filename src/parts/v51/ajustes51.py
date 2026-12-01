rep("const APP_VERSION = '50.0';", "const APP_VERSION = '51.0';")
# «Jornales presupuestados» y «N.º de trabajadores» son cantidades, no dinero
rep("const RE_NO_MONEDA31 = /(%|", "const RE_NO_MONEDA31 = /(jornales\\b|trabajadores|personas|%|")
rep("return `<span class=\"${d>5?'neg':(d<-5?'pos':'')}\">${d>0?'+':''}${d.toFixed(1)}%</span>`; }", "return `<span class=\"${d>5?'neg':(d<-5?'pos':'')}\">${d>0?'+':''}${num(redondear(d,1))} %</span>`; }")
