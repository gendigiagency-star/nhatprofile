// Cloudflare Worker cho nhattran.life: phục vụ trang tĩnh trong public/ và API đăng ký thư tuần.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/subscribe') {
      if (request.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
      let body;
      try { body = await request.json(); } catch { return json({ ok: false, error: 'json' }, 400); }
      const email = String(body.email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return json({ ok: false, error: 'email' }, 400);
      if (!env.DB) return json({ ok: false, error: 'not_configured' }, 503);
      await env.DB.prepare('CREATE TABLE IF NOT EXISTS subscribers (email TEXT PRIMARY KEY, page TEXT, created_at TEXT)').run();
      await env.DB.prepare('INSERT OR IGNORE INTO subscribers (email, page, created_at) VALUES (?, ?, ?)')
        .bind(email, String(body.page || '').slice(0, 200), new Date().toISOString()).run();
      return json({ ok: true });
    }
    return env.ASSETS.fetch(request);
  },
};
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });
