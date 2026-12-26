const PANTALLAS = {
  inicio: 'Inicio',
  indicadores: '¿Vamos bien?',
  riesgos: '¿Qué viene?',
  cambios: '¿Qué cambia?',
  decidir: '¿Quién decide?',
  mensajes: 'Mensajes',
  datos: 'Datos',
};
const $ = s => document.querySelector(s);
// Todo texto que venga de una persona o de la IA pasa por aquí antes de entrar a la página.
const limpio = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const enPantalla = () => PANTALLAS[location.hash.slice(1)] ? location.hash.slice(1) : 'inicio';

function pintar() {
  const p = enPantalla();
  $('#barra').innerHTML = `<a class="nombre" href="#inicio">${limpio(Guardar.datos.ficha.proyecto || 'Torre de control')}</a>
    <span class="guardado ${Guardar.modo}">${Guardar.modo === 'compartida' ? 'Compartida con tu equipo' : 'Se guarda solo en este navegador'}</span>`;
  $('#menu').innerHTML = Object.entries(PANTALLAS).map(([k, t]) => `<a href="#${k}" ${k === p ? 'aria-current="page"' : ''}>${t}</a>`).join('');
  $('#vista').innerHTML = `<div class="bienvenida"><h1>${p === 'inicio' ? 'Tu torre está vacía' : PANTALLAS[p]}</h1>
    <p>Esta pantalla todavía no existe. Constrúyela con Claude.</p></div>`;
}

addEventListener('hashchange', pintar);
Guardar.abrir({
  clave: 'torre-1',
  colecciones: { indicadores: 'I', mediciones: '', riesgos: 'R', supuestos: 'S', hitos: 'H', avance: '', gasto: '', senales: 'N', cambios: 'C', decisiones: 'D', peticiones: 'Q', permisos: 'P', propuestas: 'X' },
  alCambiar: pintar,
  alFallar: e => { $('#aviso').textContent = e.message; $('#aviso').className = 'aviso ver mal'; },
});
