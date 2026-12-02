def demo70():
    return {
      'floraciones': [
        {'id': 'fl1', 'loteId': 'l1', 'fecha': '2025-09-22', 'intensidad': 'Media', 'principal': False, 'obs': 'Floración de mitaca tras las lluvias de septiembre'},
        {'id': 'fl2', 'loteId': 'l1', 'fecha': '2026-02-18', 'intensidad': 'Alta', 'principal': True, 'obs': 'Floración principal pareja en todo el lote'},
        {'id': 'fl3', 'loteId': 'l1', 'fecha': '2026-03-10', 'intensidad': 'Media', 'principal': False, 'obs': 'Segunda floración, parte alta del lote'},
        {'id': 'fl4', 'loteId': 'l1', 'fecha': '2026-08-28', 'intensidad': 'Media', 'principal': False, 'obs': 'Floración de mitaca 2027'},
        {'id': 'fl5', 'loteId': 'l1', 'fecha': '2026-10-05', 'intensidad': 'Baja', 'principal': False, 'obs': 'Floración dispersa'}],
      'fenologia': [
        {'id': 'fe1', 'loteId': 'l1', 'fecha': '2026-02-24', 'bbch': '65', 'pct': 70, 'obs': ''},
        {'id': 'fe2', 'loteId': 'l1', 'fecha': '2026-03-12', 'bbch': '70', 'pct': 80, 'obs': 'Buen cuajado'},
        {'id': 'fe3', 'loteId': 'l1', 'fecha': '2026-05-20', 'bbch': '75', 'pct': 75, 'obs': ''},
        {'id': 'fe4', 'loteId': 'l1', 'fecha': '2026-07-18', 'bbch': '79', 'pct': 70, 'obs': 'Endospermo duro: periodo crítico de broca'},
        {'id': 'fe5', 'loteId': 'l1', 'fecha': '2026-09-08', 'bbch': '85', 'pct': 55, 'obs': 'Pintones en la parte baja'},
        {'id': 'fe6', 'loteId': 'l1', 'fecha': '2026-10-02', 'bbch': '88', 'pct': 60, 'obs': 'Pico de maduración'},
        {'id': 'fe7', 'loteId': 'l1', 'fecha': '2026-11-20', 'bbch': '89', 'pct': 35, 'obs': 'Sobremaduros y secos en las ramas: repase'}],
      'conteos': [
        {'id': 'cn1', 'loteId': 'l1', 'fecha': '2026-06-10', 'arboles': 30, 'ramas': 22, 'frutos': 27, 'perdidas': 8, 'obs': 'Conteo a los 112 días de la floración principal; 30 árboles en zigzag'}],
      'arvenses': [
        {'id': 'ar1', 'loteId': 'l1', 'fecha': '2026-08-20', 'zona': 'Calles 1 a 40', 'especies': 'Pasto, coquito, Commelina', 'agresivas': 45, 'nobles': 40},
        {'id': 'ar2', 'loteId': 'l1', 'fecha': '2026-11-15', 'zona': 'Lote completo', 'especies': 'Commelina, Oxalis, pasto en bordes', 'agresivas': 20, 'nobles': 70}],
    }
INV80 = {
  'items': [
    {'id': 'in1', 'nombre': '17-6-18-2', 'cat': 'Fertilizantes y enmiendas', 'unidad': 'kg', 'minimo': 100, 'costo': 3500, 'ubic': 'Bodega del beneficiadero', 'alias': ['NPK 17-6-18', 'Triple 17']},
    {'id': 'in2', 'nombre': 'Urea', 'cat': 'Fertilizantes y enmiendas', 'unidad': 'kg', 'minimo': 50, 'costo': 2900, 'ubic': 'Bodega del beneficiadero'},
    {'id': 'in3', 'nombre': 'Sulfato de magnesio', 'cat': 'Fertilizantes y enmiendas', 'unidad': 'kg', 'minimo': 25, 'costo': 1900, 'ubic': 'Bodega del beneficiadero'},
    {'id': 'in4', 'nombre': 'Cal dolomita', 'cat': 'Fertilizantes y enmiendas', 'unidad': 'kg', 'costo': 600, 'ubic': 'Bodega del beneficiadero'},
    {'id': 'in5', 'nombre': 'Gasolina', 'cat': 'Combustibles y lubricantes', 'unidad': 'galón', 'minimo': 2, 'costo': 16500, 'ubic': 'Caseta de herramientas'},
    {'id': 'in6', 'nombre': 'Fungicida para roya', 'cat': 'Agroquímicos', 'unidad': 'L', 'minimo': 1, 'costo': 105000, 'ubic': 'Armario de agroquímicos (con llave)'},
    {'id': 'in7', 'nombre': 'Costales de fique', 'cat': 'Empaques y costales', 'unidad': 'unidad', 'minimo': 20, 'costo': 3500, 'ubic': 'Beneficiadero'},
    {'id': 'in8', 'nombre': 'Guantes de nitrilo', 'cat': 'Elementos de protección', 'unidad': 'par', 'minimo': 4, 'costo': 6000, 'ubic': 'Caseta de herramientas'}],
  'movs': [
    {'id': 'mi1', 'fecha': '2026-03-02', 'itemId': 'in1', 'tipo': 'entrada', 'cant': 500, 'costoUnit': 3400, 'ref': 'Factura 4410', 'proveedor': 'Almacén Agropecuario (ejemplo)'},
    {'id': 'mi2', 'fecha': '2026-03-02', 'itemId': 'in2', 'tipo': 'entrada', 'cant': 100, 'costoUnit': 2850, 'ref': 'Factura 4410', 'proveedor': 'Almacén Agropecuario (ejemplo)'},
    {'id': 'mi3', 'fecha': '2026-03-02', 'itemId': 'in3', 'tipo': 'entrada', 'cant': 75, 'costoUnit': 1900, 'ref': 'Factura 4410', 'proveedor': 'Almacén Agropecuario (ejemplo)'},
    {'id': 'mi4', 'fecha': '2026-03-20', 'itemId': 'in1', 'tipo': 'salida', 'cant': 240, 'ref': 'Fertilización edáfica de marzo', 'loteId': 'l1'},
    {'id': 'mi5', 'fecha': '2026-03-20', 'itemId': 'in2', 'tipo': 'salida', 'cant': 45, 'ref': 'Fertilización edáfica de marzo', 'loteId': 'l1'},
    {'id': 'mi6', 'fecha': '2026-03-20', 'itemId': 'in3', 'tipo': 'salida', 'cant': 35, 'ref': 'Fertilización edáfica de marzo', 'loteId': 'l1'},
    {'id': 'mi7', 'fecha': '2026-09-15', 'itemId': 'in5', 'tipo': 'entrada', 'cant': 6, 'costoUnit': 16500, 'ref': 'Estación de servicio'},
    {'id': 'mi8', 'fecha': '2026-09-08', 'itemId': 'in7', 'tipo': 'entrada', 'cant': 40, 'costoUnit': 3500, 'ref': 'Lonas y costales para la cosecha'},
    {'id': 'mi9', 'fecha': '2026-10-22', 'itemId': 'in7', 'tipo': 'salida', 'cant': 26, 'ref': 'Cosecha principal'},
    {'id': 'mi10', 'fecha': '2026-10-12', 'itemId': 'in6', 'tipo': 'entrada', 'cant': 2, 'costoUnit': 105000, 'ref': 'Fungicida preventivo para roya', 'proveedor': 'Almacén Agropecuario (ejemplo)'},
    {'id': 'mi11', 'fecha': '2026-10-14', 'itemId': 'in6', 'tipo': 'salida', 'cant': 1.5, 'ref': 'Aspersión preventiva de roya', 'loteId': 'l1'},
    {'id': 'mi12', 'fecha': '2026-06-01', 'itemId': 'in8', 'tipo': 'entrada', 'cant': 6, 'costoUnit': 6000, 'ref': 'Dotación'},
    {'id': 'mi13', 'fecha': '2026-10-14', 'itemId': 'in8', 'tipo': 'salida', 'cant': 3, 'ref': 'Aspersión preventiva de roya'}],
  'verif': {'a1': {'fecha': '2026-11-20', 'estado': 'Bueno'}, 'a2': {'fecha': '2026-11-20', 'estado': 'Regular'}}
}
ACT80 = [
  {'id': 'a5', 'nombre': 'Fumigadora de espalda 20 L', 'categoria': 'Herramientas', 'fecha': '2025-02-10', 'costo': 380000, 'vidaUtil': 4, 'valorResidual': 0, 'marca': 'Royal Cóndor', 'ubicacion': 'Caseta de herramientas', 'responsable': 'Jairo Díaz'},
  {'id': 'a6', 'nombre': 'Báscula digital 150 kg', 'categoria': 'Maquinaria y equipo', 'fecha': '2024-08-01', 'costo': 650000, 'vidaUtil': 6, 'valorResidual': 50000, 'serial': 'BD-150-2291', 'ubicacion': 'Beneficiadero', 'mantenimiento': '2027-01-15'},
  {'id': 'a7', 'nombre': 'Celular para registro en campo', 'categoria': 'Tecnología y cómputo', 'fecha': '2025-11-01', 'costo': 900000, 'vidaUtil': 3, 'valorResidual': 0, 'marca': 'Android gama media', 'responsable': 'Administración'},
  {'id': 'a8', 'nombre': 'Medidor de humedad de grano', 'categoria': 'Maquinaria y equipo', 'fecha': '2026-04-10', 'costo': 1150000, 'vidaUtil': 5, 'valorResidual': 0, 'ubicacion': 'Beneficiadero'}]
EMP81 = [
  {'id': 'emp1', 'nombre': 'Hernando Patiño', 'cedula': '1.098.455.210', 'telefono': '310 000 0001', 'cargo': 'Mayordomo', 'area': 'campo', 'contrato': 'Término indefinido', 'fechaIngreso': '2023-02-01', 'salario': 1750905, 'eps': 'Nueva EPS', 'pension': 'Colpensiones', 'cesantias': 'Porvenir', 'riesgo': 'II', 'vacTomadas': 30},
  {'id': 'emp2', 'nombre': 'Gloria Cárdenas', 'cedula': '1.101.230.778', 'telefono': '310 000 0002', 'cargo': 'Auxiliar de beneficio', 'area': 'campo', 'contrato': 'Término fijo', 'fechaIngreso': '2026-08-01', 'fechaFin': '2027-01-31', 'salario': 1750905, 'eps': 'Sanitas', 'pension': 'Protección', 'cesantias': 'Protección', 'riesgo': 'I'}]
NOM81 = {'nov': {'2026-11': {'emp1': {'hed': 6, 'desc': 100000, 'nota': 'Adelanto del 15'}, 'emp2': {'ausencias': 1}}}, 'pagos': {'2026-11': {'fecha': '2026-11-30', 'neto': 0}}}
