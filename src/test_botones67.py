import asyncio, json, sys
from playwright.async_api import async_playwright
JS_PREP = """
window.__ev=[]; window.ofrecerDescarga=(n)=>window.__ev.push('descarga:'+n); window.open=(u)=>{window.__ev.push('open:'+u); return null};
window.__sig=()=>{const a=document.querySelector('.view.active'); const m=document.getElementById('modal-overlay'); const ov=[...document.querySelectorAll('.j44.open,#cr57.open,.dlg61,#r55,#i41,.cmd-overlay.open,.menu27,.toast')].length; const c=document.getElementById('content'); return (a&&a.id)+'|'+(m&&m.classList.contains('open'))+'|'+ov+'|'+(c?c.innerHTML.length:0)+'|'+document.body.innerHTML.length+'|'+window.__ev.length+'|'+location.hash;};
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width':1440,'height':900})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
        pg.on('dialog', lambda d: asyncio.ensure_future(d.dismiss()))
        await pg.goto('file:///home/claude/state-origen/src/state-origen-preview.html'); await pg.wait_for_timeout(2600)
        await pg.evaluate(JS_PREP)
        vistas = await pg.evaluate("[...document.querySelectorAll('.view')].map(v=>v.id.replace('view-',''))")
        malos=[]; total=0
        for v in vistas:
            await pg.evaluate(f"try{{closeModal()}}catch(e){{}};ir('{v}')"); await pg.wait_for_timeout(300)
            n = await pg.evaluate("(window.__bs=[...document.querySelectorAll('.view.active button, .view.active [role=button], .view.active [onclick]')].filter(b=>b.offsetParent&&!b.disabled)).length")
            for i in range(min(n, 60)):
                info = await pg.evaluate(f"""(()=>{{const b=window.__bs[{i}]; if(!b||!b.isConnected) return null; return (b.textContent||b.title||b.getAttribute('aria-label')||'').trim().replace(/\\s+/g,' ').slice(0,40)+' ['+(b.getAttribute('onclick')||'').slice(0,50)+']'}})()""")
                if info is None: continue
                e0=len(errs); s0 = await pg.evaluate("__sig()")
                try: await pg.evaluate(f"window.__bs[{i}].click()")
                except Exception as ex: errs.append('click:'+str(ex)[:100])
                await pg.wait_for_timeout(180)
                s1 = await pg.evaluate("__sig()"); total+=1
                mo = await pg.evaluate("document.getElementById('modal-overlay').classList.contains('open')")
                if mo:
                    nb = await pg.evaluate("(window.__mb=[...document.querySelectorAll('#modal-box button')].filter(b=>b.offsetParent&&!b.disabled&&!/guardar|eliminar|borrar|liquidar|pagar|aplicar|registrar|crear|anular|cerrar el|confirmar|quitar|descartar/i.test(b.textContent))).length")
                    for j in range(min(nb,25)):
                        ok = await pg.evaluate(f"!!(window.__mb[{j}]&&window.__mb[{j}].isConnected)")
                        if not ok: continue
                        t = await pg.evaluate(f"window.__mb[{j}].textContent.trim().slice(0,30)")
                        m0=await pg.evaluate("__sig()+document.getElementById('modal-box').innerHTML.length"); e1=len(errs)
                        await pg.evaluate(f"window.__mb[{j}].click()"); await pg.wait_for_timeout(150)
                        m1=await pg.evaluate("__sig()+document.getElementById('modal-box').innerHTML.length"); total+=1
                        if len(errs)>e1: malos.append((v,info+' › '+t,'ERROR '+errs[-1]))
                        elif m0==m1: malos.append((v,info+' › '+t,'sin efecto (ventana)'))
                        if not await pg.evaluate("document.getElementById('modal-overlay').classList.contains('open')"): break
                if len(errs)>e0: malos.append((v,info,'ERROR '+errs[-1]))
                elif s0==s1: malos.append((v,info,'sin efecto'))
                await pg.evaluate("try{document.querySelectorAll('.dlg61').forEach(x=>x.remove());closeModal();cerrarCR57();}catch(e){}; try{document.querySelectorAll('.j44.open').forEach(x=>x.classList.remove('open'))}catch(e){}")
                cur = await pg.evaluate("(document.querySelector('.view.active')||{}).id")
                if cur != 'view-'+v:
                    await pg.evaluate(f"ir('{v}')"); await pg.wait_for_timeout(250)
                    await pg.evaluate("window.__bs=[...document.querySelectorAll('.view.active button, .view.active [role=button], .view.active [onclick]')].filter(b=>b.offsetParent&&!b.disabled)")
        print('probados', total)
        for m in malos: print(' | '.join(m))
        await b.close()
asyncio.run(main())
