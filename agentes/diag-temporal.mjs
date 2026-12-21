const r = await fetch('https://federaciondecafeteros.org/', { headers: { 'user-agent': 'Mozilla/5.0 (StateOrigen mercado)', accept: 'text/html,application/json' } });
const h = await r.text(); console.log('DIAG status', r.status, r.url, h.length);
const i = h.search(/precio interno/i); console.log('DIAG idx', i);
const t = h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const j = t.search(/precio interno/i); console.log('DIAG texto', j, JSON.stringify(t.slice(Math.max(0,j-100), j+500)));
const k = h.search(/precio/i); console.log('DIAG raw', JSON.stringify(h.slice(Math.max(0,(i>0?i:k)-300),(i>0?i:k)+700)));
