/* ================= v108 · Mercado del café con la hora de cada dato =================
   El documento «mercado/fnc» ahora lo llena cada 15 minutos una acción gratis de GitHub (agentes/mercado.mjs):
   precio FNC del boletín, contrato C de Nueva York y dólar con unos 15 minutos de retraso, y TRM oficial.
   Aquí solo se muestra la hora de Bogotá de cada dato, para que se vea qué tan fresco es. */
function horaDato108(iso) {
  const t = Date.parse(iso); if (!isFinite(t)) return '';
  const zona = { timeZone: 'America/Bogota' };
  const dia = x => new Intl.DateTimeFormat('en-CA', Object.assign({ year: 'numeric', month: '2-digit', day: '2-digit' }, zona)).format(x);
  const hora = new Intl.DateTimeFormat('es-CO', Object.assign({ hour: 'numeric', minute: '2-digit' }, zona)).format(t);
  if (dia(t) === dia(Date.now())) return 'hoy ' + hora;
  if (dia(t) === dia(Date.now() - 864e5)) return 'ayer ' + hora;
  return new Intl.DateTimeFormat('es-CO', Object.assign({ weekday: 'short', day: 'numeric', month: 'short' }, zona)).format(t).replace(/\./g, '') + ', ' + hora;
}
