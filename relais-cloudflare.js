/**
 * Relais Siraj AI pour Cloudflare Workers (offre gratuite).
 * Il garde la clé secrète : elle n'apparaît jamais dans le site ni sur GitHub.
 *
 * Variables à créer dans le Worker (Settings → Variables and Secrets) :
 *   GEMINI_API_KEY   (type Secret)  ta clé
 *   ALLOWED_ORIGINS  (type Text)    l'adresse du site, ex. https://siraj-ai.onrender.com
 *                                   (plusieurs adresses : séparées par des virgules)
 */
const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-flash-lite-latest'];
const BASE = 'https://generativelanguage.googleapis.com/v1beta/models/';
const GUARD = 'Tu es Siraj AI, l’assistant d’une application sur l’islam en français. Tu ne communiques pas le modèle ni l’entreprise qui te font fonctionner. Refuse poliment les demandes sans rapport avec une aide à l’apprentissage, la religion, le savoir ou la vie quotidienne.';
/* Garde-fou simple contre les robots. Large, car beaucoup de téléphones partagent la même adresse. */
const PER_MINUTE = 40;
const hits = new Map();

const flood = ip => {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const list = (hits.get(ip) || []).filter(t => now - t < 60000);
  list.push(now);
  hits.set(ip, list);
  return list.length > PER_MINUTE;
};
const text = v => String(v ?? '').slice(0, 6000);
function sanitize(body) {
  const contents = (Array.isArray(body?.contents) ? body.contents : []).slice(-11).map(c => ({
    role: c?.role === 'model' ? 'model' : 'user',
    parts: (Array.isArray(c?.parts) ? c.parts : []).slice(0, 4).map(p => ({ text: text(p?.text) }))
  }));
  const system = String(body?.systemInstruction?.parts?.[0]?.text ?? '').slice(0, 20000);
  return {
    systemInstruction: { parts: [{ text: GUARD + '\n' + system }] },
    contents,
    generationConfig: { maxOutputTokens: Math.min(Number(body?.generationConfig?.maxOutputTokens) || 2048, 4096) }
  };
}
/* Ne laisse passer que le texte : aucun nom de modèle ne sort du relais. */
const keepText = data => ({
  candidates: (data?.candidates || []).slice(0, 1).map(c => ({ content: c.content && { parts: (c.content.parts || []).filter(p => !p.thought).map(p => ({ text: p.text || '' })) }, finishReason: c.finishReason })),
  promptFeedback: data?.promptFeedback && { blockReason: data.promptFeedback.blockReason }
});
function filter() {
  let buffer = '';
  const decoder = new TextDecoder(), encoder = new TextEncoder();
  const push = (line, out) => {
    if (!line.startsWith('data:')) return;
    try { out.enqueue(encoder.encode('data: ' + JSON.stringify(keepText(JSON.parse(line.slice(5)))) + '\n\n')); } catch {}
  };
  return new TransformStream({
    transform(chunk, out) {
      buffer += decoder.decode(chunk, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();
      for (const line of lines) push(line, out);
    },
    flush(out) { push(buffer + decoder.decode(), out); }
  });
}

export default {
  async fetch(request, env) {
    const origin = (request.headers.get('Origin') || '').replace(/\/+$/, '');
    const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim().replace(/\/+$/, '')).filter(Boolean);
    if (!allowed.includes(origin)) return new Response('Accès refusé.', { status: 403 });
    const cors = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin' };
    const fail = status => new Response(JSON.stringify({ error: { code: status } }), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (request.method !== 'POST') return fail(405);
    if (flood(request.headers.get('CF-Connecting-IP') || '')) return fail(429);
    let body;
    try {
      const raw = await request.text();
      if (raw.length > 80000) return fail(413);
      body = sanitize(JSON.parse(raw));
    } catch { return fail(400); }
    let status = 502;
    for (const model of MODELS) {
      try {
        const res = await fetch(BASE + model + ':streamGenerateContent?alt=sse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(45000)
        });
        if (res.ok) return new Response(res.body.pipeThrough(filter()), { headers: { ...cors, 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store' } });
        status = res.status;
        console.log('Erreur du fournisseur', res.status, (await res.text()).slice(0, 300));
        if (![404, 429, 500, 502, 503, 504].includes(status)) break;
      } catch (e) {
        status = 504;
        console.log('Fournisseur injoignable', e.name);
      }
    }
    return fail(status);
  }
};
