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
