// ---------- Arranque en Google: habla con el servidor, recuerda en qué parte de la página estás y pone las palabras de esta versión
const INICIO = /*INICIO*/null || { rol: 'equipo', k: '', vista: '', url: '' };
// Las tarjetas del equipo (Tarjetas.html). Si no se pueden leer, la torre sigue y dice qué pasó y en qué renglón.
const PROPIAS = {
  fallas: [], dentro: false, renglon: 0,
  abre(pila) { this.dentro = true; this.renglon = +(/:(\d+):\d+\)?\s*$/.exec(String(pila).trim()) || [])[1] || 0; },
  cierra() { this.dentro = false; },
};
addEventListener('error', e => { if (PROPIAS.dentro && e.message) PROPIAS.fallas.push({ dice: e.message.replace(/^Uncaught\s+/, ''), renglon: PROPIAS.renglon && e.lineno >= PROPIAS.renglon ? e.lineno - PROPIAS.renglon + 1 : 0 }); });
const Servidor = {
  // Toda petición al servidor pasa por aquí. Si Google no contesta en 90 segundos, se dice.
  pedir(que, mas = {}, alTardar = 'Google tardó demasiado en contestar. Recarga la página y revisa si quedó.') {
    return new Promise((si, no) => {
      const reloj = setTimeout(() => no(Object.assign(new Error(alTardar), { red: true })), 90000);
      const falla = e => { clearTimeout(reloj); no(e); };
      if (!window.google?.script?.run) return falla(new Error('Esta página solo funciona abierta desde su enlace de Google.'));
      google.script.run.withSuccessHandler(t => {
        clearTimeout(reloj);
        try {
          const x = JSON.parse(t);
          if (x.ok) si(x); else no(Object.assign(new Error(x.error || 'Algo falló en la hoja.'), { tipo: x.tipo, code: x.codigo }));
        } catch (e) { no(new Error('La hoja contestó algo que la página no entiende. Recarga la página.')); }
      }).withFailureHandler(e => falla(Object.assign(new Error('No hubo respuesta de Google. Revisa tu conexión y recarga la página.'), { red: true, detalle: e?.message })))
        .api(JSON.stringify({ k: INICIO.k, que, ...mas }));
    });
  },
};
{
  let vista = INICIO.vista;
  const cambia = v => { vista = v; dispatchEvent(new Event('hashchange')); };
  const ruta = {
    leer: () => vista,
    poner(v) {
      if (v !== vista) try { google.script.history.push({ v }, { k: INICIO.k, v }, ''); } catch (e) { /* sin historial del navegador */ }
      cambia(v);
    },
  };
  try { google.script.history.setChangeHandler(e => cambia(e.state?.v ?? e.location?.parameter?.v ?? '')); } catch (e) { /* sin historial del navegador */ }
  // Dentro de Google un enlace con # sacaría a la persona de la página
  addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'); if (a && !e.ctrlKey && !e.metaKey) { e.preventDefault(); ruta.poner(a.getAttribute('href').slice(1)); } });
  // Los avisos llegan sin clave: este navegador recuerda la del equipo para abrirlos.
  if (INICIO.rol === 'equipo' && INICIO.k) try { localStorage.setItem('torre-enlace', INICIO.k); } catch (e) { /* sin memoria */ }
  window.TORRE = {
    ia: 'la IA', chat: 'tu chat de IA', cuenta: 'Lo que pegues viaja a la IA de Google con la llave del equipo. No pegues datos personales ni secretos.',
    base: 'Hoja compartida', donde: 'Se guarda en la hoja de Google del equipo. Todos ven los cambios en unos segundos.',
    rol: INICIO.rol, libres: ['datos', 'mensajes', 'conexiones'], archivos: true, ruta,
  };
}
