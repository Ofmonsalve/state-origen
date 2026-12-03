rep("const APP_VERSION = '93.0';", "const APP_VERSION = '94.0';")
# panel lateral 73: los escuchas quedaban pegados a la ventana y se disparaban en formularios ajenos
rep("if (hit) { const fn = () => { try { hit[1](); } catch (e) { dlog('✗ panel 73: ' + e.message, 'err'); } };", "if (hit) { const fn = () => { if (!box.querySelector('#' + hit[0])) return; try { hit[1](); } catch (e) { dlog('✗ panel 73: ' + e.message, 'err'); } };")
# carnés en PDF: quien no tiene foto lleva su avatar
rep("const fotos = await Promise.all(L.map(x => leerImg32(x.p.fotoId)));", "const fotos = await Promise.all(L.map(x => x.p.fotoId ? leerImg32(x.p.fotoId) : avatarPNG94(x.p)));")
