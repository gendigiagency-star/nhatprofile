// Cloudflare Worker cho nhattran.life: phục vụ trang tĩnh trong public/, API đăng ký thư tuần và đếm lượt xem, lượt bấm.
// Dữ liệu nằm trong D1 (binding DB). Chưa gắn D1 thì trang vẫn chạy, chỉ là không lưu.
// Không dùng cookie, không lưu IP hay thông tin trình duyệt.

const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS subscribers (email TEXT PRIMARY KEY, page TEXT, created_at TEXT)',
  'CREATE TABLE IF NOT EXISTS hits (day TEXT, path TEXT, kind TEXT, target TEXT, ref TEXT, n INTEGER DEFAULT 0, PRIMARY KEY (day, path, kind, target, ref))',
];
let ready = false;
async function setup(db) {
  if (ready) return;
  await db.batch(SCHEMA.map((q) => db.prepare(q)));
  ready = true;
}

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
      await setup(env.DB);
      await env.DB.prepare('INSERT OR IGNORE INTO subscribers (email, page, created_at) VALUES (?, ?, ?)')
        .bind(email, clip(body.page, 200), new Date().toISOString()).run();
      return json({ ok: true });
    }

    if (url.pathname === '/api/hit') {
      if (request.method !== 'POST') return new Response(null, { status: 405 });
      if (!env.DB) return new Response(null, { status: 204 });
      let b;
      try { b = JSON.parse(await request.text()); } catch { return new Response(null, { status: 400 }); }
      const kind = ['xem', 'bam', 'dang-ky'].includes(b.k) ? b.k : null;
      const path = clip(b.p, 200);
      if (!kind || !path.startsWith('/')) return new Response(null, { status: 400 });
      const day = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); // giờ Việt Nam
      await setup(env.DB);
      await env.DB.prepare(
        'INSERT INTO hits (day, path, kind, target, ref, n) VALUES (?, ?, ?, ?, ?, 1) ON CONFLICT (day, path, kind, target, ref) DO UPDATE SET n = n + 1'
      ).bind(day, path, kind, clip(b.t, 160), clip(b.r, 80).toLowerCase()).run();
      return new Response(null, { status: 204 });
    }

    if (url.pathname === '/api/thong-ke') {
      // Chỉ chủ trang xem được: đặt mật khẩu bằng `npx wrangler secret put STATS_KEY`.
      const key = request.headers.get('x-stats-key') || '';
      if (!env.STATS_KEY || key !== env.STATS_KEY) return json({ ok: false, error: 'key' }, 401);
      if (!env.DB) return json({ ok: false, error: 'not_configured' }, 503);
      await setup(env.DB);
      const days = Math.min(365, Math.max(1, parseInt(url.searchParams.get('ngay') || '30', 10)));
      const from = new Date(Date.now() + 7 * 3600e3 - days * 86400e3).toISOString().slice(0, 10);
      const q = (sql) => env.DB.prepare(sql).bind(from).all().then((r) => r.results);
      const [byDay, pages, clicks, refs, subs, subsNew] = await Promise.all([
        q("SELECT day, SUM(CASE WHEN kind='xem' THEN n ELSE 0 END) AS xem, SUM(CASE WHEN kind='bam' THEN n ELSE 0 END) AS bam FROM hits WHERE day >= ? GROUP BY day ORDER BY day"),
        q("SELECT path, SUM(n) AS n FROM hits WHERE day >= ? AND kind='xem' GROUP BY path ORDER BY n DESC LIMIT 30"),
        q("SELECT target, SUM(n) AS n FROM hits WHERE day >= ? AND kind='bam' GROUP BY target ORDER BY n DESC LIMIT 30"),
        q("SELECT ref, SUM(n) AS n FROM hits WHERE day >= ? AND kind='xem' AND ref != '' GROUP BY ref ORDER BY n DESC LIMIT 20"),
        env.DB.prepare('SELECT COUNT(*) AS n FROM subscribers').first(),
        q('SELECT page, COUNT(*) AS n FROM subscribers WHERE created_at >= ? GROUP BY page ORDER BY n DESC'),
      ]);
      return json({ ok: true, days, byDay, pages, clicks, refs, subscribers: subs.n, subscribersByPage: subsNew });
    }

    return env.ASSETS.fetch(request);
  },
};

const clip = (v, n) => String(v || '').slice(0, n);
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
