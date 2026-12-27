// Lo que hay del otro lado de internet: la IA, Jira, Slack y Teams de práctica.
const { spawnSync } = require('child_process'), { redReal } = require('./google.js');
const comoGemini = t => ({ estado: 200, cuerpo: { candidates: [{ content: { parts: [{ text: t }] }, finishReason: 'STOP' }] } });
const MODELOS = { models: ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-3-flash-preview'].map(n => ({ name: 'models/' + n, supportedGenerationMethods: ['generateContent'] })) };
// Un modelo de lenguaje de verdad que hace de Gemini cuando no hay llave. No es Gemini: sirve para probar con lectura real, no la conexión.
function otraIA(texto) {
  const r = spawnSync('claude', ['-p', '--model', 'haiku', '--tools', '', '--no-session-persistence'], { input: texto, encoding: 'utf8', cwd: '/tmp', timeout: 120000, maxBuffer: 1e7 });
  if (r.status !== 0) return { estado: 503, cuerpo: { error: { message: 'modelo suplente no disponible' } } };
  return comoGemini(r.stdout.trim().replace(/^```(?:json)?\s*|\s*```$/g, ''));
}
// ia: 'otra' | 'gemini' (de verdad) | función(prompt) → texto o {estado, cuerpo}
function crearRed({ ia = 'otra', jira = [], slack = [], publicado = [] } = {}) {
  const red = (url, p) => {
    const h = p.headers || {}, u = new URL(url), pedidas = red.pedidas; pedidas.push({ url, p });
    if (u.host === 'generativelanguage.googleapis.com') {
      if (red.ia === 'gemini') return redReal(url, p);
      const llave = h['x-goog-api-key'] || '';
      if (!/^\S{8,}$/.test(llave) || /mala/.test(llave)) return { estado: 400, cuerpo: { error: { message: 'API key not valid. Please pass a valid API key.' } } };
      if (/\/models$/.test(u.pathname)) return { estado: 200, cuerpo: MODELOS };
      const texto = JSON.parse(p.payload).contents[0].parts[0].text; if (red.ia === 'otra') return otraIA(texto);
      const r = red.ia(texto); return typeof r === 'string' ? comoGemini(r) : r;
    }
    if (u.host.endsWith('.atlassian.net')) { if (!/^Basic /.test(h.Authorization || '')) return { estado: 401, cuerpo: {} }; return { estado: 200, cuerpo: { issues: red.jira, isLast: true } }; }
    if (u.host === 'slack.com') return { estado: 200, cuerpo: /^Bearer xoxb-/.test(h.Authorization || '') ? { ok: true, messages: red.slack, has_more: false } : { ok: false, error: 'invalid_auth' } };
    if (u.host === 'hooks.slack.com' || /powerplatform|logic\.azure|webhook\.office/.test(u.host)) { publicado.push({ a: u.host, cuerpo: JSON.parse(p.payload) }); return { estado: u.host.startsWith('hooks') ? 200 : 202, cuerpo: 'ok' }; }
    return { falla: `DNS error: ${url}` };
  };
  return Object.assign(red, { ia, jira, slack, publicado, pedidas: [] });
}
module.exports = { crearRed, otraIA, comoGemini, MODELOS };
