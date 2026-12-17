// Build nhattran.life: đọc content/*.md, xuất HTML tĩnh vào public/.
// Chạy: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { SITE, SPACES, SPACE_ALIAS, PERSONAS, JOURNEY, VIEWS, SKILLS, TALKS, TRIPS, COURSES, COLLAB, SPACE_CTA } from './src/data.mjs';

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(ROOT, 'public');
const VERSION = Date.now().toString(36);

// ---------- helpers ----------
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');
const MONTHS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
const viDate = (d) => { const [y, m, dd] = d.split('-'); return `${+dd} tháng ${+m}, ${y}`; };
const WEEKDAY = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const webp = (h) => h.replace(/(\/img\/(?:sm\/)?[\w-]+)\.(?:jpg|png)/g, '$1.webp');
const write = (rel, html) => { if (rel.endsWith('.html')) html = webp(html); const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); };
const space = (k) => SPACES.find((s) => s.key === (SPACE_ALIAS[k] || k));

function parse(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const meta = {};
  m[1].split('\n').forEach((l) => { const i = l.indexOf(':'); if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
  return { meta, body: m[2].trim() };
}

function md(src) {
  const lines = src.split('\n');
  let html = '', list = null, para = [], li = 0, h2 = 0;
  const flushP = () => { if (para.length) { html += `<p>${inline(para.join(' '))}</p>\n`; para = []; } };
  const flushL = () => { if (list) { html += list.type === 'ol' ? `<ol class="steps">${list.items.join('')}</ol>\n` : `<ul>${list.items.join('')}</ul>\n`; list = null; } };
  for (const line of lines) {
    const t = line.trim();
    if (!t) { flushP(); flushL(); continue; }
    let mm;
    if ((mm = t.match(/^(\d+)\.\s+(.*)$/))) {
      flushP(); if (!list || list.type !== 'ol') { flushL(); list = { type: 'ol', items: [] }; }
      const b = mm[2].match(/^\*\*(.+?)\*\*\s*(.*)$/);
      li++; list.items.push(b ? `<li id="y-${li}"><span class="n">${mm[1]}</span><div><strong>${inline(b[1])}</strong> <span>${inline(b[2])}</span></div></li>` : `<li id="y-${li}"><span class="n">${mm[1]}</span><div>${inline(mm[2])}</div></li>`);
    } else if ((mm = t.match(/^[-*]\s+(.*)$/)) && t !== '---') {
      flushP(); if (!list || list.type !== 'ul') { flushL(); list = { type: 'ul', items: [] }; }
      list.items.push(`<li>${inline(mm[1])}</li>`);
    } else if (t === '---') { flushP(); flushL(); html += '<hr>\n'; }
    else if (t.startsWith('> ')) { flushP(); flushL(); html += `<blockquote><p>${inline(t.slice(2))}</p></blockquote>\n`; }
    else if (t.startsWith('## ')) { flushP(); flushL(); h2++; html += `<h2 id="phan-${h2}">${inline(t.slice(3))}</h2>\n`; }
    else { flushL(); para.push(t); }
  }
  flushP(); flushL();
  return html;
}

function toc(body) {
  const out = []; let li = 0, h2 = 0;
  for (const l of body.split('\n')) {
    const t = l.trim(); let m;
    if (t.startsWith('## ')) { h2++; out.push({ lvl: 2, id: `phan-${h2}`, text: t.slice(3) }); }
    else if ((m = t.match(/^\d+\.\s+\*\*(.+?)\*\*/))) { li++; out.push({ lvl: 3, id: `y-${li}`, text: m[1].replace(/\.$/, '') }); }
  }
  return out;
}

// ---------- content ----------
const posts = fs.readdirSync(path.join(ROOT, 'content/bai')).filter((f) => f.endsWith('.md')).map((f) => {
  const { meta, body } = parse(path.join(ROOT, 'content/bai', f));
  const sp = space(meta.space);
  return { slug: f.replace(/\.md$/, ''), ...meta, space: sp.key, spaceName: sp.name, read: Math.max(2, Math.round(body.split(/\s+/).length / 200)), body, html: md(body), toc: toc(body), og: fs.existsSync(path.join(OUT, 'og', f.replace(/\.md$/, '.jpg'))) ? `/og/${f.replace(/\.md$/, '.jpg')}` : '/og/default.jpg' };
}).sort((a, b) => b.date.localeCompare(a.date));
const bySlug = Object.fromEntries(posts.map((p) => [p.slug, p]));

const notes = fs.readdirSync(path.join(ROOT, 'content/nhat-ky')).filter((f) => f.endsWith('.md')).map((f) => {
  const { meta, body } = parse(path.join(ROOT, 'content/nhat-ky', f));
  const sp = space(meta.space);
  return { date: meta.date, space: sp.key, spaceName: sp.name, source: meta.source || 'Viết trên blog', text: body };
}).sort((a, b) => b.date.localeCompare(a.date));

// ngày có viết (bài + nhật ký), cường độ theo số lượng
const dayCount = {};
[...posts.map((p) => p.date), ...notes.map((n) => n.date)].forEach((d) => { dayCount[d] = (dayCount[d] || 0) + 1; });
const today = new Date(Date.UTC(...(() => { const d = new Date(); return [d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()]; })()));
function heatmap(weeks) {
  const end = new Date(today); end.setUTCDate(end.getUTCDate() + (6 - end.getUTCDay()));
  const start = new Date(end); start.setUTCDate(start.getUTCDate() - weeks * 7 + 1);
  let cells = '', written = 0;
  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const k = d.toISOString().slice(0, 10);
    const c = dayCount[k] || 0; if (c) written++;
    const lv = d > today ? 'f' : Math.min(c, 4);
    cells += `<span class="hm l${lv}" title="${c ? viDate(k) + ': ' + c + ' bài' : viDate(k)}"></span>`;
  }
  return { cells, written };
}
let streak = 0; { const d = new Date(today); for (;;) { const k = d.toISOString().slice(0, 10); if (dayCount[k]) { streak++; d.setUTCDate(d.getUTCDate() - 1); } else break; } }

// ---------- partials ----------
const ICON = (d, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
  home: 'M3 11l9-7 9 7M5 10v10h14V10', diary: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7', cap: 'M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5', gift: 'M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C10 5 7 5 7 7s3 2 5 2c2 0 5 0 5-2s-3-2-5 2', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4-6 8-6s7 2 8 6',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4', mail: 'M3 6h18v12H3zM3 7l9 6 9-6', chat: 'M4 5h16v11H9l-5 4z', menu: 'M4 6h16M4 12h16M4 18h16',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z', share: 'M12 3v12M7 8l5-5 5 5M5 13v7h14v-7', link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
};
const FB = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/></svg>';

function sidebar(active) {
  const item = (key, label, href, icon) => `<a class="nav-item${key === active ? ' on' : ''}" href="${href}"${key === active ? ' aria-current="page"' : ''}>${ICON(icon)}<span>${label}</span></a>`;
  return `<aside class="side" id="side" aria-label="Menu chính">
<a class="brand" href="/" aria-label="Nhattran.Life, về trang chủ"><span class="brand-a">Nhattran</span><span class="brand-b">.Life</span></a>
<nav class="nav">
${item('home', 'Trang chủ', '/', I.home)}
${SPACES.map((s) => item(s.key, s.name, `/khong-gian/${s.key}/`, s.icon)).join('\n')}
<span class="nav-sep" role="separator"></span>
${item('nhat-ky', 'Nhật ký', '/nhat-ky/', I.diary)}
${item('khoa-hoc', 'Khóa học', '/khoa-hoc/', I.cap)}
${item('dich-vu', 'Dịch vụ', '/khoa-hoc/#hop-tac', I.layers)}
${item('qua-tang', 'Quà tặng', '/qua-tang/', I.gift)}
${item('gioi-thieu', 'Giới thiệu', '/gioi-thieu/', I.user)}
</nav>
<div class="side-stats">
<span class="muted">Đã viết</span>
<span class="stat"><strong>${posts.length}</strong> bài · <strong>${notes.length}</strong> nhật ký</span>
<span class="muted">Chuỗi viết hiện tại: <strong class="cu">${streak} ngày</strong></span>
</div>
</aside>`;
}

const topbar = () => `<header class="top">
<button class="icon-btn menu-btn" type="button" data-menu aria-label="Mở menu" aria-controls="side" aria-expanded="false">${ICON(I.menu)}</button>
<div class="search" role="search">${ICON(I.search, 18)}<label class="sr" for="q">Tìm bài viết</label><input id="q" type="search" placeholder="Tìm bài viết..." autocomplete="off"><div class="search-results" hidden></div></div>
<a class="pill-soft" href="/#thu-tuan">${ICON(I.mail, 18)}<span>Nhận thư mỗi tuần</span></a>
<nav class="social" aria-label="Kết nối">
<a class="circle" href="${SITE.facebook}" aria-label="Facebook">${FB}</a>
<a class="circle" href="${SITE.zalo}" aria-label="Zalo">${ICON(I.chat, 18)}</a>
<a class="circle" href="mailto:${SITE.email}" aria-label="Email">${ICON(I.mail, 18)}</a>
<a class="circle" href="/khoa-hoc/" aria-label="Khóa học">${ICON(I.cap, 18)}</a>
</nav>
<button class="theme-btn" type="button" data-theme-toggle aria-label="Đổi giao diện sáng hoặc tối">${ICON(I.moon, 18)}<span data-theme-label>Tối</span></button>
</header>`;

const footer = () => `<footer class="foot">
<p class="foot-tag">${SITE.tagline}</p>
<nav aria-label="Liên kết cuối trang">
<a href="${SITE.facebook}">Facebook</a><a href="${SITE.zalo}">Zalo</a><a href="mailto:${SITE.email}">Email</a><a href="/nhat-ky/">Nhật ký</a><a href="/khoa-hoc/">Khóa học</a><a href="/khoa-hoc/#hop-tac">Dịch vụ</a><a href="/qua-tang/">Quà tặng</a><a href="/gioi-thieu/">Giới thiệu</a><a href="/rss.xml">RSS</a>
</nav>
<span class="foot-small">Đà Nẵng · © ${today.getUTCFullYear()} nhattran.life</span>
</footer>`;

function layout({ title, desc, active, body, path: p = '/', image = '/og/default.jpg', progress = false, type = 'website', jsonld = null }) {
  const full = title ? `${title} · Nhattran.Life` : SITE.title;
  return `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc || SITE.description)}">
<link rel="canonical" href="${SITE.url}${p}">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(desc || SITE.description)}">
<meta property="og:image" content="${SITE.url}${image}">
<meta property="og:url" content="${SITE.url}${p}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:locale" content="vi_VN"><meta property="og:site_name" content="Nhattran.Life">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(jsonld || PERSON).replace(/</g, "\\u003c")}</script>
<meta name="theme-color" content="#23382D">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="Nhattran.Life" href="/rss.xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=Lora:ital,wght@0,600;0,700;1,500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css?v=${VERSION}">
<script>try{var t=localStorage.getItem('nt-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.dataset.theme='dark'}catch(e){}</script>
</head>
<body>
<a class="skip" href="#main">Bỏ qua menu</a>
<div class="shell">
${sidebar(active)}
<div class="col">
${topbar()}
${progress ? '<div class="progress" role="progressbar" aria-label="Tiến độ đọc" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="progress-bar"></div></div>' : ''}
<main id="main" class="main">
${body}
</main>
${footer()}
</div>
</div>
<div class="scrim" data-scrim hidden></div>
<button class="to-top" type="button" data-to-top hidden aria-label="Lên đầu trang">↑</button>
<script src="/assets/site.js?v=${VERSION}" defer></script>
</body>
</html>`;
}

const PERSON = { '@context': 'https://schema.org', '@type': 'Person', name: 'Nhật Trần', url: SITE.url, image: SITE.url + '/img/chan-dung-micro.webp', jobTitle: 'Founder & CEO Gendigi', worksFor: [{ '@type': 'Organization', name: 'Gendigi' }, { '@type': 'Organization', name: 'LevelUp Việt Nam' }], address: { '@type': 'PostalAddress', addressLocality: 'Đà Nẵng', addressCountry: 'VN' }, sameAs: [SITE.facebook] };
const kicker = (t) => `<p class="kicker">${t}</p>`;
const postMeta = (p) => `<p class="meta"><a href="/khong-gian/${p.space}/">${esc(p.spaceName)}</a><span>${esc(p.label || '')}</span><time datetime="${p.date}">${viDate(p.date)}</time><span>${p.read} phút đọc</span></p>`;
const postItem = (p) => `<article class="post-item">${postMeta(p)}<h3><a href="/bai/${p.slug}/">${esc(p.title)}</a></h3><p>${esc(p.excerpt)}</p></article>`;
const noteItem = (n) => `<article class="post-item note"><p class="meta"><a href="/khong-gian/${n.space}/">${esc(n.spaceName)}</a><span>${esc(n.source)}</span><time datetime="${n.date}">${viDate(n.date)}</time></p><p>${esc(n.text)}</p></article>`;

const newsletter = (intro = 'Mỗi sáng Chủ nhật, một lá thư ngắn về điều mình học được trong tuần, cả chỗ làm đúng lẫn chỗ làm sai.') => `<section id="thu-tuan" class="letter">
<h2>Thư tuần</h2>
<p>${intro}</p>
<p class="small"><strong>Quà khi đăng ký:</strong> ${esc(SITE.gift)}.</p>
<form class="subscribe" data-subscribe data-gift="${SITE.giftFile}">
<label class="sr" for="em-${Math.random().toString(36).slice(2, 7)}">Email của bạn</label>
<input type="email" name="email" required placeholder="ban@email.com" autocomplete="email">
<button class="btn" type="submit">Nhận thư</button>
<p class="form-msg" role="status" aria-live="polite"></p>
</form>
</section>`;

const legend = '<span class="legend">Ít<span class="hm l0"></span><span class="hm l1"></span><span class="hm l2"></span><span class="hm l3"></span><span class="hm l4"></span>Nhiều</span>';

// ---------- pages ----------
function home() {
  const hm = heatmap(26);
  const journeyPoints = JOURNEY.map((j, i) => `<circle class="jp" cx="${j.x}" cy="${j.y}" r="6"/>`).join('');
  const personaData = PERSONAS.map((p) => ({ key: p.key, note: p.note, posts: p.posts.map((s) => ({ href: `/bai/${s}/`, title: bySlug[s].title, meta: `${bySlug[s].spaceName} · ${bySlug[s].read} phút đọc` })) }));
  const body = `
<section class="hero">
<div class="hero-top"><span>Chào bạn, mình là</span><span>Founder &amp; CEO Gendigi · Project Manager LevelUp</span></div>
<h1 class="hero-name">NHẬT TRẦN</h1>
<img class="hero-photo" src="/img/chan-dung-micro.png" alt="Nhật Trần cầm micro, khoanh tay" width="712" height="1120" fetchpriority="high">
<div class="hero-copy">
<p class="lead">Mình làm <span class="hl">marketing và thương mại điện tử</span>, và ghi lại ở đây những gì mình làm đúng, làm sai, và vẫn đang học.</p>
<p class="voice">Mình không chia sẻ vì mình đã đến đích.<br>Mình chia sẻ vì những gì mình vấp trên đường có thể giúp người khác đi nhanh hơn.</p>
<div class="btns"><a class="btn" href="#bai-moi">Đọc bài viết ↓</a><a class="btn-o" href="/gioi-thieu/">Về Nhật Trần</a></div>
</div>
</section>

<section class="stats card" aria-label="Con số">
<div><span class="eyebrow">Châm ngôn</span><strong class="big-s">1% BETTER EVERY DAY</strong></div>
<div><strong class="big">8 năm</strong><span class="muted">trong marketing và thương mại điện tử</span></div>
<a href="${SITE.facebook}"><strong class="big">70K+</strong><span class="muted">thành viên cộng đồng GenZ Chuyện Làm Ads ↗</span></a>
</section>

<section class="persona" aria-label="Gợi ý bài theo người đọc" data-persona='${esc(JSON.stringify(personaData))}'>
${kicker('Bắt đầu từ đâu')}
<h2 class="h2 sm">Bạn đang là ai?</h2>
<div class="chips" role="group" aria-label="Chọn vai trò">${PERSONAS.map((p, i) => `<button type="button" class="chip${i ? '' : ' on'}" aria-pressed="${i ? 'false' : 'true'}" data-key="${p.key}">${p.label}</button>`).join('')}</div>
<p class="muted" data-persona-note>${PERSONAS[0].note}</p>
<ol class="recs" data-persona-list>${personaData[0].posts.map((r, i) => `<li><a href="${r.href}"><span class="num">0${i + 1}</span><span><span class="t">${esc(r.title)}</span><span class="muted">${esc(r.meta)}</span></span></a></li>`).join('')}</ol>
</section>

<section class="spaces" aria-label="Không gian">
${SPACES.map((s) => `<a class="space card" href="/khong-gian/${s.key}/"><span class="t">${s.name} →</span><span class="muted">${s.tag}</span></a>`).join('')}
<a class="space card dark" href="/nhat-ky/"><span class="t">Nhật ký →</span><span>Vài dòng mỗi ngày, không cần hoàn hảo</span></a>
</section>

<section class="journey" id="hanh-trinh" data-journey='${esc(JSON.stringify(JOURNEY))}'>
${kicker('Đường hành trình 1%')}
<h2 class="h2">Mình không bắt đầu với một bản kế hoạch hoàn hảo. Mình bắt đầu bằng việc làm.</h2>
<p class="muted">Bấm vào từng năm để đọc chuyện năm đó.</p>
<svg class="jchart" viewBox="0 0 760 230" role="img" aria-label="Đường hành trình từ 2019 tới 2026: lên cao năm 2022, xuống đáy năm 2023 khi mất gần 1 tỷ, rồi đi lên lại tới 2026">
<path class="j-area" d="M40 160 C100 160 100 60 170 60 C240 60 240 196 300 196 C360 196 360 124 430 124 C500 124 500 92 560 92 C620 92 620 52 680 52 L680 215 L40 215 Z"/>
<path class="j-line" d="M40 160 C100 160 100 60 170 60 C240 60 240 196 300 196 C360 196 360 124 430 124 C500 124 500 92 560 92 C620 92 620 52 680 52"/>
<path class="j-next" d="M680 52 C705 45 720 34 740 22"/>
<text x="740" y="14" text-anchor="end" class="j-lbl muted-f">PHÍA TRƯỚC…</text>
<text x="170" y="44" text-anchor="middle" class="j-lbl">40TR+/THÁNG</text>
<text x="288" y="213" text-anchor="end" class="j-lbl">−1 TỶ</text>
${journeyPoints}
<circle class="j-halo" data-j-halo cx="680" cy="52" r="14"/><circle class="j-dot" data-j-dot cx="680" cy="52" r="7"/>
</svg>
<div class="years" role="group" aria-label="Chọn năm">${JOURNEY.map((j, i) => `<button type="button" class="year${i === JOURNEY.length - 1 ? ' on' : ''}" aria-pressed="${i === JOURNEY.length - 1}" data-i="${i}">${j.year}</button>`).join('')}</div>
<div class="jpanel card" aria-live="polite">
<div class="jhead"><span class="jyear" data-j="year">${JOURNEY.at(-1).year}</span><span class="badge" data-j="badge">${JOURNEY.at(-1).badge}</span></div>
<h3 data-j="title">${JOURNEY.at(-1).title}</h3>
<p data-j="text">${JOURNEY.at(-1).text}</p>
<p class="lesson"><strong>BÀI HỌC</strong><span data-j="lesson">${JOURNEY.at(-1).lesson}</span></p>
</div>
</section>

<section class="list" id="bai-moi">
<div class="row-head">${kicker('Bài mới')}<a class="more" href="/bai/">Tất cả bài viết →</a></div>
${posts.slice(0, 6).map(postItem).join('\n')}
</section>

<section class="list">
<div class="row-head">${kicker('Nhật ký mỗi ngày')}<a class="more" href="/nhat-ky/">Xem tất cả →</a></div>
<div class="heat card"><div class="heat-head"><strong>${hm.written} ngày có viết trong 26 tuần qua</strong><span class="muted">Mỗi ô là một ngày</span></div><div class="hm-grid" aria-hidden="true">${hm.cells}</div>${legend}</div>
${notes.slice(0, 3).map((n) => `<a class="note-row" href="/nhat-ky/"><time datetime="${n.date}">${n.date.slice(8, 10)}/${n.date.slice(5, 7)}</time><span>${esc(n.text)}</span></a>`).join('')}
</section>

<section class="list">
${kicker('Học và làm cùng Nhật')}
<div class="two">
<a class="promo dark" href="/khoa-hoc/"><span class="eyebrow">Khóa học</span><span class="t">${COURSES.main.name}</span><span>Đưa AI vào việc marketing hằng ngày, từ đọc insight khách hàng tới chạy và đo quảng cáo. Xem khoá học →</span></a>
<a class="promo card" href="/khoa-hoc/#hop-tac"><span class="eyebrow cu">Hợp tác</span><span class="t">Coaching, Gendigi, diễn giả</span><span>Nếu bạn đang xây gì đó và cần một người đã từng đi qua. Xem các hình thức →</span></a>
</div>
</section>

${newsletter()}`;
  write('index.html', layout({ title: '', active: 'home', body }));
}

function midCta(p) {
  const c = SPACE_CTA[p.space];
  const box = c ? `<aside class="mid-cta"><span class="eyebrow">${c.eyebrow}</span><p class="t">${esc(c.title)}</p><p>${esc(c.text)}</p><a class="btn sm" href="${c.href}">${esc(c.cta)} →</a></aside>` : '';
  const end = p.html.indexOf('</ol>');
  if (end < 0) return p.html + box;
  const start = p.html.lastIndexOf('<ol', end);
  const items = [...p.html.slice(start, end).matchAll(/<\/li>/g)];
  if (items.length >= 8) { // đặt giữa danh sách dài
    const at = start + items[Math.ceil(items.length / 2) - 1].index + 5;
    return p.html.slice(0, at) + '</ol>' + box + '<ol class="steps">' + p.html.slice(at);
  }
  return p.html.slice(0, end + 5) + box + p.html.slice(end + 5);
}

function postPage(p, i) {
  const prev = posts[i + 1], next = posts[i - 1];
  const related = posts.filter((x) => x.slug !== p.slug && x.space === p.space).concat(posts.filter((x) => x.slug !== p.slug && x.space !== p.space)).slice(0, 3);
  const url = `${SITE.url}/bai/${p.slug}/`;
  const body = `
<article class="article" data-article data-slug="${p.slug}">
<header class="a-head">
${postMeta(p)}
<h1>${esc(p.title)}</h1>
<p class="muted small">Bôi đen một câu bất kỳ để chia sẻ thành thẻ trích dẫn</p>
</header>
${p.cover ? `<figure class="a-cover"><img src="/img/${p.cover}" alt="" loading="eager"></figure>` : ''}
${p.toc.length > 4 ? `<details class="toc card"><summary><span>Trong bài này</span><span class="muted">${p.toc.filter((t) => t.lvl === 3).length} ý · ${p.read} phút đọc</span></summary><ol>${p.toc.map((t) => `<li class="l${t.lvl}"><a href="#${t.id}">${esc(t.text)}</a></li>`).join('')}</ol></details>` : ''}
<div class="prose" data-prose>
${midCta(p)}
</div>
<section class="reply card" aria-label="Trả lời bài viết">
<div><span class="t">Bạn nghĩ sao về bài này?</span><span class="muted">Mình đọc hết tin nhắn, chỉ trả lời chậm một chút.</span></div>
<div class="btns left"><a class="btn sm" href="${SITE.zalo}">Trả lời qua Zalo</a><a class="btn-o sm" href="${SITE.facebook}">Nhắn Facebook</a></div>
</section>
<section class="plus1" data-plus1 hidden>
<div><span class="t">Bạn vừa tốt hơn 1% hôm nay</span><span>Chuỗi đọc của bạn: <strong data-streak>1 ngày</strong></span></div>
<div class="dots" aria-hidden="true" data-dots></div>
</section>
<div class="a-foot">
<time datetime="${p.date}">${viDate(p.date)}</time>
<span class="share" role="group" aria-label="Chia sẻ bài này">
<a class="circle" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}" target="_blank" rel="noopener" aria-label="Chia sẻ lên Facebook">${FB}</a>
<button class="circle" type="button" data-native-share aria-label="Chia sẻ qua Zalo, Messenger và ứng dụng khác">${ICON(I.share, 18)}</button>
<button class="circle" type="button" data-copy-link aria-label="Sao chép link bài">${ICON(I.link, 18)}</button>
</span>
</div>
<nav class="pnav" aria-label="Bài khác">
${prev ? `<a href="/bai/${prev.slug}/"><span class="muted">← Bài trước</span><span>${esc(prev.title)}</span></a>` : '<span></span>'}
<a class="btn-o sm" href="/ngau-nhien/">Ngẫu nhiên</a>
${next ? `<a class="r" href="/bai/${next.slug}/"><span class="muted">Bài sau →</span><span>${esc(next.title)}</span></a>` : '<span></span>'}
</nav>
<aside class="author card">
<img src="/img/chan-dung-micro.png" alt="" width="84" height="84">
<div><p class="t">Nhật Trần</p><p>Founder &amp; CEO Gendigi, Project Manager tại LevelUp Việt Nam. Mình ghi lại ở đây những gì mình làm đúng, làm sai, và vẫn đang học.</p><a href="/gioi-thieu/">Đọc thêm về mình →</a></div>
</aside>
</article>
${newsletter('Thích bài này? Mỗi sáng Chủ nhật mình gửi một lá thư ngắn như thế, kèm một bài đáng đọc trong tuần.')}
<section class="list wide">
${kicker('Đọc tiếp')}
<div class="cards3">${related.map((r) => `<a class="card rel" href="/bai/${r.slug}/"><span class="eyebrow cu">${esc(r.spaceName)}</span><span class="t">${esc(r.title)}</span><span class="muted">${viDate(r.date)} · ${r.read} phút đọc</span></a>`).join('')}</div>
</section>
<div class="sel-bar" data-selbar hidden role="toolbar" aria-label="Chia sẻ câu đang chọn"><span>Chia sẻ câu này</span><button type="button" data-sel="fb">Facebook</button><button type="button" data-sel="share">Zalo</button><button type="button" data-sel="copy">Sao chép</button></div>`;
  const ld = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.excerpt, image: SITE.url + p.og, datePublished: p.date + 'T07:00:00+07:00', dateModified: p.date + 'T07:00:00+07:00', inLanguage: 'vi', articleSection: p.spaceName, wordCount: p.body.split(/\s+/).length, author: { '@type': 'Person', name: 'Nhật Trần', url: SITE.url + '/gioi-thieu/' }, publisher: { '@type': 'Person', name: 'Nhật Trần', url: SITE.url }, mainEntityOfPage: url };
  write(`bai/${p.slug}/index.html`, layout({ title: p.title, desc: p.excerpt, active: p.space, body, path: `/bai/${p.slug}/`, image: p.og, progress: true, type: 'article', jsonld: ld }));
}

function listPage({ rel, title, intro, active, items, kick = 'Không gian' }) {
  const body = `
<header class="page-head">${kicker(kick)}<h1><span class="hl">${esc(title)}</span></h1><p class="voice">${esc(intro)}</p></header>
<section class="list">${items.length ? items.map(postItem).join('\n') : '<p class="muted">Bài đầu tiên của không gian này đang được viết.</p>'}</section>
${newsletter()}`;
  write(rel, layout({ title, desc: intro, active, body, path: '/' + rel.replace('index.html', '') }));
}

function diary() {
  const hm = heatmap(52);
  const months = {};
  notes.forEach((n) => { const k = n.date.slice(0, 7); (months[k] = months[k] || []).push(n); });
  const keys = Object.keys(months).sort().reverse();
  const body = `
<header class="page-head">${kicker('Không gian')}<h1><span class="hl">Nhật ký</span></h1><p class="voice">Vài dòng mỗi ngày. Có ngày viết được nhiều, có ngày chỉ một câu.</p></header>
<section class="heat card wide" aria-label="Lịch viết cả năm">
<div class="heat-head"><strong class="t">${hm.written} ngày có viết trong 12 tháng qua</strong><span class="muted">Chuỗi hiện tại: <strong class="cu">${streak} ngày</strong></span></div>
<div class="hm-scroll"><div class="hm-grid lg" aria-hidden="true">${hm.cells}</div></div>
<div class="heat-foot"><span class="muted">Mỗi ô là một ngày, tính cả bài viết và nhật ký. Màu càng đậm là hôm đó viết càng nhiều.</span>${legend}</div>
</section>
<div class="chips center" role="group" aria-label="Lọc theo tháng"><button type="button" class="chip on" aria-pressed="true" data-month="all">Tất cả</button>${keys.map((k) => `<button type="button" class="chip" aria-pressed="false" data-month="${k}">Tháng ${+k.slice(5)}</button>`).join('')}</div>
${keys.map((k) => `<section class="list" data-month-group="${k}"><h2 class="kicker">Tháng ${+k.slice(5)}, ${k.slice(0, 4)}</h2>${months[k].map(noteItem).join('')}</section>`).join('\n')}
${newsletter('Không kịp đọc mỗi ngày? Sáng Chủ nhật mình gom những dòng đáng nhớ nhất trong tuần vào một lá thư.')}`;
  write('nhat-ky/index.html', layout({ title: 'Nhật ký', desc: 'Vài dòng mỗi ngày của Nhật Trần.', active: 'nhat-ky', body, path: '/nhat-ky/' }));
}

function courses() {
  const c = COURSES;
  const chip = (t) => `<span class="tag">${t}</span>`;
  const body = `
<header class="page-head">${kicker('Khóa học &amp; Hợp tác')}<h1>Học và <span class="hl">làm cùng</span> Nhật</h1>
<p>Những gì mình đang dạy và đang làm cùng doanh nghiệp. Trang này để bạn xem qua. Muốn đăng ký học thì bấm sang trang khoá học, muốn làm việc cùng thì nhắn thẳng cho mình.</p>
<div class="btns"><a class="btn" href="#khoa-hoc">Xem khóa học ↓</a><a class="btn-o" href="#hop-tac">Các hình thức hợp tác ↓</a></div></header>
<section class="list wide" id="khoa-hoc">
${kicker('Khóa học')}
<article class="course card">
<img src="/img/sm/${c.main.img}" alt="Nhật Trần chia sẻ cùng sinh viên" loading="lazy">
<div>
<p class="eyebrow cu">${c.main.org}</p>
<h2 class="h2">${c.main.name}</h2>
<p>${c.main.text}</p>
<dl class="facts"><div><dt>Dành cho</dt><dd>${c.main.who}</dd></div><div><dt>Hình thức</dt><dd>${c.main.format}</dd></div><div><dt>Lịch học</dt><dd>${c.main.schedule}</dd></div></dl>
<div class="btns left"><a class="btn" href="${c.main.url}" target="_blank" rel="noopener">Xem chi tiết &amp; đăng ký ↗</a><a class="btn-o" href="${SITE.zalo}">Hỏi qua Zalo</a></div>
</div>
</article>
<div class="two">
<article class="card pad"><p class="eyebrow cu">Cộng đồng trên Skool</p><h3 class="h3">${c.community.name}</h3><p>${c.community.text}</p><a href="${c.community.url}" target="_blank" rel="noopener">Tham gia cộng đồng ↗</a></article>
<article class="promo dark"><span class="eyebrow">Sắp mở</span><span class="t">${c.soon.name}</span><span>${c.soon.text}</span><a href="#thu-tuan">Nhận thông báo khi mở →</a></article>
</div>
</section>
<section class="list" id="hop-tac">
${kicker('Hợp tác')}
<h2 class="h2">Nếu bạn đang xây gì đó và cần một người đã từng đi qua.</h2>
<div class="collab">${COLLAB.map(([t, d], i) => `<article><span class="num">0${i + 1}</span><div><h3 class="h3">${esc(t)}</h3><p>${esc(d)}</p>${i === 1 ? '<a href="https://gendigi.vn" target="_blank" rel="noopener">Xem Gendigi ↗</a>' : ''}${i === 2 ? `<div class="tags">${['AI ứng dụng trong marketing', 'Performance Marketing thực chiến', 'Thương mại điện tử', 'Chuyển đổi số cho doanh nghiệp'].map(chip).join('')}</div><p class="muted small">Đã chia sẻ tại Đại học Kinh tế (ĐH Đà Nẵng), Đại học Đông Á, Đại học Duy Tân, Đại học FPT và Hiệp hội Thương mại Điện tử Việt Nam (VECOM).</p>` : ''}</div></article>`).join('')}</div>
</section>
${coffee()}
${newsletter()}`;
  write('khoa-hoc/index.html', layout({ title: 'Khóa học & Hợp tác', desc: 'Khoá học AI Marketing Bootcamp, coaching, dịch vụ marketing qua Gendigi và diễn giả.', active: 'khoa-hoc', body, path: '/khoa-hoc/' }));
}

const coffee = () => `<section class="coffee" id="ket-noi">
<h2>Một ly cà phê?</h2>
<p>Mình không hứa sẽ có sẵn câu trả lời cho bạn, nhưng mình hứa sẽ nghe hết câu chuyện của bạn trước khi nói bất cứ điều gì, và nói thật những gì mình nghĩ. Mình ở Đà Nẵng, bạn ở xa thì một cuộc gọi Zalo cũng được.</p>
<div class="contact">
<a href="${SITE.zalo}"><span><span class="eyebrow cu">Zalo</span><strong>${SITE.zaloText}</strong></span><span aria-hidden="true">↗</span></a>
<a href="${SITE.facebook}"><span><span class="eyebrow cu">Facebook</span><strong>facebook.com/tvnnhattran</strong></span><span aria-hidden="true">↗</span></a>
<a href="mailto:${SITE.email}"><span><span class="eyebrow cu">Email</span><strong>${SITE.email}</strong></span><span aria-hidden="true">↗</span></a>
</div>
</section>`;

function photoTable(items, name) {
  const pos = [[0, 20, -4], [25, 0, 3], [50, 26, -2], [75, 4, 4], [8, 270, 2], [33, 250, -3], [58, 280, 3], [80, 262, -4]];
  return `<div class="table" data-table aria-label="${name}">${items.map(([src, cap], i) => { const [l, t, r] = pos[i % pos.length]; return `<figure class="polaroid" style="left:${l}%;top:${t}px;--r:${r}deg" data-orig="${l}|${t}|${r}" tabindex="0"><img src="/img/sm/${src}" data-full="/img/${src}" alt="${esc(cap)}" loading="lazy" draggable="false"><figcaption>${esc(cap)}</figcaption></figure>`; }).join('')}</div>
<div class="table-foot"><span>Kéo ảnh để bày lại bàn ảnh · chạm để xem lớn</span><button type="button" data-table-reset>↺ Xếp lại</button></div>`;
}

function about() {
  const body = `
<header class="page-head">${kicker('Giới thiệu')}<h1>Chào bạn, mình là <span class="hl">Nhật Trần</span>.</h1>
<p>Founder &amp; CEO Gendigi, Project Manager tại LevelUp Việt Nam. 8 năm xây dựng, vận hành và đồng hành cùng doanh nghiệp trong marketing và thương mại điện tử. Mình sống và làm việc ở Đà Nẵng.</p>
<img class="about-photo" src="/img/chan-dung-micro.png" alt="Nhật Trần cầm micro, khoanh tay" width="712" height="1120"></header>

<section class="list narrow">
${kicker('Câu chuyện')}
<h2 class="h2">8 năm xây dựng, vận hành và đồng hành cùng doanh nghiệp.</h2>
<div class="prose">
<p>Bạn đã bao giờ bị ai đó hỏi một câu mà nghe xong không trả lời được liền, và câu hỏi đó cứ đi theo bạn mấy ngày, mấy tuần, thậm chí mấy tháng sau vẫn còn vang lên trong đầu những lúc ở một mình chưa?</p>
<p>Mình từng bị như vậy. Có một bữa ngồi nhậu với ông anh chí cốt, hai anh em uống cũng khá rồi, câu chuyện bắt đầu đi vào mấy thứ sâu hơn bình thường, thì ảnh nhìn mình và hỏi một câu mà tới giờ mình vẫn nhớ nguyên văn. Mình ngồi đó cầm ly bia, nghĩ một hồi lâu mà không biết nói gì cho đàng hoàng, vì mình nhận ra bấy lâu nay mình cứ chạy, cứ làm, cứ nhảy từ thứ này sang thứ khác mà chưa bao giờ dừng lại tự hỏi câu đó một cách nghiêm túc.</p>
<blockquote><p>“10 năm, 20 năm nữa, em hình dung em đang là ai?”</p></blockquote>
</div>
<div class="photo-pair"><img src="/img/sm/cung-ly.jpg" alt="Nhật Trần cụng ly cùng một người anh trong một buổi tối" loading="lazy"><img src="/img/sm/gala.jpg" alt="Nhật Trần chụp ảnh cùng người quen tại một buổi gala" loading="lazy"></div>
<p><a href="/bai/10-nam-20-nam-nua/">Đọc tiếp câu chuyện →</a></p>
<div class="why"><span class="eyebrow cu">Vì sao có trang này</span><p>Mình không chia sẻ vì mình đã đến đích. Mình chia sẻ vì những gì mình vấp trên đường có thể giúp người khác đi nhanh hơn.</p></div>
<div class="photo-pair"><img src="/img/sm/bang-trang.jpg" alt="Nhật Trần đứng cạnh bảng trắng, khoanh tay suy nghĩ trong buổi làm việc cùng đội ngũ" loading="lazy"><img src="/img/sm/nhin-bien.jpg" alt="Nhật Trần đứng một mình bên lan can, nhìn ra biển rộng" loading="lazy"></div>
</section>

<section class="list wide" id="quan-diem">
${kicker('Quan điểm')}
<h2 class="h2">Những điều mình tin sau khi đã trả giá đủ để hiểu.</h2>
<div class="tabs" data-tabs>
<div role="tablist" aria-label="Chủ đề quan điểm">${VIEWS.map(([l], i) => `<button type="button" role="tab" id="tab-${i}" aria-controls="panel-${i}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}"><span class="n">0${i + 1}</span>${l}</button>`).join('')}</div>
${VIEWS.map(([l, big, t], i) => `<div role="tabpanel" id="panel-${i}" aria-labelledby="tab-${i}" ${i ? 'hidden' : ''}><span class="eyebrow">0${i + 1} · ${l}</span><p class="big-q">${big}</p><p>${t}</p></div>`).join('')}
</div>
</section>

<section class="list" id="chuyen-mon">
${kicker('Chuyên môn')}
<h2 class="h2">Mỗi thứ mình biết đều đến từ một lần trả giá.</h2>
<div class="acc">${SKILLS.map(([t, d], i) => `<div class="acc-item"><button type="button" aria-expanded="${i === 0}" aria-controls="acc-${i}"><span class="n">0${i + 1}</span><span class="t">${esc(t)}</span><span class="sign" aria-hidden="true">+</span></button><div id="acc-${i}" class="acc-body" ${i ? 'hidden' : ''}><p>${esc(d)}</p></div></div>`).join('')}</div>
</section>

<section class="list wide" id="chia-se">
${kicker('Chia sẻ &amp; Đào tạo')}
<h2 class="h2">Từ phòng họp đến giảng đường.</h2>
<p class="lead-s">Mỗi lần đứng trước một nhóm sinh viên hay một hội trường, mình có cảm giác đang được nói những điều mà hồi bằng tuổi các bạn, mình rất muốn có ai đó nói với mình. Nếu xuống sân khấu mà không ai đổi cách nghĩ hay cách làm gì, thì với mình buổi chia sẻ đó chưa thành công.</p>
${photoTable(TALKS, 'Bàn ảnh các buổi chia sẻ')}
</section>

<section class="list wide">
${kicker('Đang làm')}
<h2 class="h2">Ba thứ mình dành thời gian mỗi ngày.</h2>
<div class="cards3">
<article class="card work"><img src="/img/sm/gendigi.jpg" alt="Nhật Trần trong áo Gendigi" loading="lazy"><div><span class="eyebrow cu">Founder &amp; CEO</span><h3 class="h3">Gendigi · Growth Marketing Partner</h3><p>Giúp doanh nghiệp hiểu người mua, thiết kế offer đúng và xây funnel đo lường được. Không hứa phép màu, chỉ cam kết làm đúng quy trình.</p></div></article>
<article class="card work"><img src="/img/sm/levelup.jpg" alt="Đội ngũ LevelUp Việt Nam" loading="lazy"><div><span class="eyebrow cu">Project Manager</span><h3 class="h3">LevelUp Việt Nam</h3><p>Quản lý đội ngũ và vận hành dự án bán hàng ra thị trường quốc tế, giải bài toán tăng trưởng trên đơn hàng thật.</p></div></article>
<article class="card work"><img src="/img/sm/laptop-da-nang.jpg" alt="Laptop bên cửa kính nhìn ra Đà Nẵng một chiều mưa" loading="lazy"><div><span class="eyebrow cu">Chia sẻ</span><h3 class="h3">Nội dung &amp; thương hiệu cá nhân</h3><p>Viết về hành trình xây dựng, marketing, thương mại điện tử và những sai lầm mình đã mắc.</p></div></article>
</div>
</section>

<section class="list wide" id="ngoai-gio">
${kicker('Ngoài giờ')}
<h2 class="h2">Phía sau những dự án là một người rất bình thường.</h2>
<h3 class="h4">01 · Thích khám phá</h3>
<p class="lead-s">Mình thích những chuyến đi không có lịch trình quá kín, vì chỉ khi đứng ở một nơi hoàn toàn lạ, không ai biết mình là ai và cũng không có tin nhắn nào bắt buộc phải trả lời ngay, mình mới nghe rõ được suy nghĩ của chính mình.</p>
${photoTable(TRIPS, 'Bàn ảnh những chuyến đi')}
<div class="family"><div><h3 class="h4">02 · Hướng về gia đình</h3><p>Nơi làm mình thấy yên nhất vẫn là nhà, là một bữa cơm có đủ mặt mọi người, nơi không ai quan tâm tháng này doanh thu bao nhiêu, chỉ hỏi dạo này con ăn uống ra sao, ngủ có đủ giấc không. Đó là chỗ duy nhất mình không cần phải chứng minh điều gì.</p></div><img src="/img/sm/gia-dinh-thien-mu.jpg" alt="Nhật Trần cùng gia đình trước tháp Phước Duyên, chùa Thiên Mụ" loading="lazy"></div>
</section>
${coffee()}`;
  write('gioi-thieu/index.html', layout({ title: 'Giới thiệu', desc: 'Nhật Trần: Founder & CEO Gendigi, Project Manager LevelUp Việt Nam. 8 năm trong marketing và thương mại điện tử.', active: 'gioi-thieu', body, path: '/gioi-thieu/', image: '/img/gendigi.jpg' }));
}

function gifts() {
  const body = `
<header class="page-head">${kicker('Quà tặng')}<h1><span class="hl">Quà</span> cho người đọc</h1><p>Tài liệu mình dùng trong công việc, gửi miễn phí cho bạn đăng ký thư tuần.</p></header>
<section class="list"><div class="gift card pad gift-row">
<div class="gift-copy"><span class="eyebrow cu">Checklist · PDF 3 trang</span><h2 class="h3">${esc(SITE.gift)}</h2>
<p>15 mục chia làm 5 nhóm: offer, trang đích, đo lường, tệp khách và bước tăng tiền. Mỗi mục chừng một phút. Có công thức tính chi phí mỗi đơn tối đa, bảng đọc kết quả và một trang để ghi chú khi soát.</p>
<ul class="gift-list"><li>In ra, cầm bút đánh dấu từng mục</li><li>Mục nào chưa qua thì sửa mục đó trước</li><li>Hợp với shop nhỏ và doanh nghiệp chạy Facebook, Instagram</li></ul>
<a class="btn" href="#thu-tuan">Nhận quà ↓</a></div>
<div class="gift-pages"><img src="/img/checklist-trang-1.webp" alt="Trang 1 của checklist" width="640" height="905" ><img src="/img/checklist-trang-2.webp" alt="Trang 2 của checklist" width="640" height="905" loading="lazy"></div>
</div></section>
${newsletter('Điền email, bấm Nhận thư là tải được checklist ngay. Sáng Chủ nhật mình gửi lá thư đầu tiên.')}`;
  write('qua-tang/index.html', layout({ title: 'Quà tặng', active: 'qua-tang', body, path: '/qua-tang/', desc: SITE.gift }));
}

function stats() {
  const body = `
<header class="page-head">${kicker('Riêng cho chủ trang')}<h1><span class="hl">Thống kê</span> nhattran.life</h1><p>Lượt xem, lượt bấm và người đăng ký thư tuần. Nhập mật khẩu thống kê (STATS_KEY) để xem, trình duyệt sẽ nhớ cho lần sau.</p></header>
<section class="st-panel card pad">
<form class="stats-form" data-stats><input type="password" name="key" placeholder="Mật khẩu thống kê" autocomplete="current-password" required><select name="ngay"><option value="7">7 ngày</option><option value="30" selected>30 ngày</option><option value="90">90 ngày</option></select><button class="btn" type="submit">Xem</button></form>
<p class="form-msg" data-stats-msg></p>
<div class="stats-out" data-stats-out hidden>
<div class="kpis"><div><b data-k="xem">0</b><span>lượt xem</span></div><div><b data-k="bam">0</b><span>lượt bấm</span></div><div><b data-k="sub">0</b><span>người nhận thư</span></div></div>
<div class="spark" data-spark></div>
<div class="stats-grid"><div><h3>Trang được xem nhiều</h3><ol data-t="pages"></ol></div><div><h3>Nút và link được bấm</h3><ol data-t="clicks"></ol></div><div><h3>Người đọc đến từ</h3><ol data-t="refs"></ol></div><div><h3>Đăng ký thư ở trang</h3><ol data-t="subs"></ol></div></div>
</div></section>`;
  write('thong-ke/index.html', layout({ title: 'Thống kê', active: '', body, path: '/thong-ke/' }).replace('<head>', '<head><meta name="robots" content="noindex,nofollow">'));
}

function misc() {
  write('ngau-nhien/index.html', `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Bài ngẫu nhiên</title><script>fetch('/search.json').then(r=>r.json()).then(a=>{location.replace(a[Math.floor(Math.random()*a.length)].url)}).catch(()=>location.replace('/bai/'))</script></head><body><p><a href="/bai/">Xem tất cả bài viết</a></p></body></html>`);
  write('404.html', layout({ title: 'Không tìm thấy trang', active: '', path: '/404', body: `<header class="page-head">${kicker('404')}<h1>Trang này <span class="hl">không có</span> ở đây.</h1><p>Có thể link đã đổi. Bạn thử tìm ở ô phía trên, hoặc đọc bài mới nhất nhé.</p><div class="btns"><a class="btn" href="/">Về trang chủ</a><a class="btn-o" href="/bai/">Tất cả bài viết</a></div></header>` }));
  write('search.json', JSON.stringify(posts.map((p) => ({ url: `/bai/${p.slug}/`, title: p.title, excerpt: p.excerpt, space: p.spaceName, date: viDate(p.date) }))));
  write('favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#23382D"/><text x="32" y="42" font-family="Arial,sans-serif" font-weight="800" font-size="28" fill="#F4F3EE" text-anchor="middle">NT</text></svg>');
  const rss = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Nhattran.Life</title><link>${SITE.url}</link><description>${esc(SITE.description)}</description><language>vi</language>${posts.map((p) => `<item><title>${esc(p.title)}</title><link>${SITE.url}/bai/${p.slug}/</link><guid>${SITE.url}/bai/${p.slug}/</guid><pubDate>${new Date(p.date + 'T07:00:00+07:00').toUTCString()}</pubDate><description>${esc(p.excerpt)}</description></item>`).join('')}</channel></rss>`;
  write('rss.xml', rss);
  const urls = ['/', '/bai/', '/nhat-ky/', '/khoa-hoc/', '/gioi-thieu/', '/qua-tang/', ...SPACES.map((s) => `/khong-gian/${s.key}/`), ...posts.map((p) => `/bai/${p.slug}/`)];
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${SITE.url}${u}</loc></url>`).join('')}</urlset>`);
  write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /thong-ke/\nSitemap: ${SITE.url}/sitemap.xml\n`);
}

// ---------- run ----------
for (const d of ['bai', 'khong-gian', 'nhat-ky', 'khoa-hoc', 'gioi-thieu', 'qua-tang', 'ngau-nhien', 'thong-ke']) fs.rmSync(path.join(OUT, d), { recursive: true, force: true });
home();
posts.forEach(postPage);
listPage({ rel: 'bai/index.html', title: 'Tất cả bài viết', intro: 'Bài dài, mỗi tuần. Mới nhất ở trên cùng.', active: '', items: posts, kick: 'Bài viết' });
SPACES.forEach((s) => listPage({ rel: `khong-gian/${s.key}/index.html`, title: s.name, intro: s.tag + '.', active: s.key, items: posts.filter((p) => p.space === s.key) }));
diary();
courses();
about();
gifts();
stats();
misc();
console.log(`Đã build ${posts.length} bài, ${notes.length} nhật ký → public/`);
