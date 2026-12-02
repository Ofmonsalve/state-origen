rep("const APP_VERSION = '80.0';", "const APP_VERSION = '81.0';")
rep("""      <button id="per-recolectores" class="active" onclick="showPer('recolectores')">Recolectores (jornal)</button>
      <button id="per-empleados" onclick="showPer('empleados')">Empleados fijos (nómina)</button>
    </div>
""", """      <button id="per-resumen" class="active" onclick="showPer('resumen')">Resumen</button>
      <button id="per-nomina" onclick="showPer('nomina')">Nómina mensual</button>
      <button id="per-prestaciones" onclick="showPer('prestaciones')">Prestaciones y obligaciones</button>
      <button id="per-recolectores" onclick="showPer('recolectores')">Recolectores y jornaleros</button>
      <button id="per-empleados" onclick="showPer('empleados')">Registro rápido de empleados</button>
    </div>
    <div class="subview active" id="perview-resumen"></div><div class="subview" id="perview-nomina"></div><div class="subview" id="perview-prestaciones"></div>
""")
rep('<div class="subview active" id="perview-recolectores">', '<div class="subview" id="perview-recolectores">')
rep("personal:   { t:'Personal',       s:'Recolectores, adelantos, tirillas de pago y nómina fija' }", "personal:   { t:'Personal',       s:'Equipo, nómina mensual con aportes y prestaciones, recolectores y jornaleros' }")
