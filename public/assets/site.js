/* nhattran.life · tương tác */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  const toast = (msg) => { const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2200); };
  const copy = async (text, msg) => { try { await navigator.clipboard.writeText(text); toast(msg); } catch (e) { prompt('Sao chép:', text); } };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  // giao diện sáng / tối
  const root = document.documentElement;
  const label = $('[data-theme-label]');
  const syncTheme = () => { const d = root.dataset.theme === 'dark'; if (label) label.textContent = d ? 'Sáng' : 'Tối'; };
  syncTheme();
  $('[data-theme-toggle]')?.addEventListener('click', () => {
    const d = root.dataset.theme === 'dark';
    if (d) delete root.dataset.theme; else root.dataset.theme = 'dark';
    try { localStorage.setItem('nt-theme', d ? 'light' : 'dark'); } catch (e) {}
    syncTheme();
  });

  // menu trên điện thoại
  const side = $('#side'), scrim = $('[data-scrim]'), menuBtn = $('[data-menu]');
  const setMenu = (open) => { side?.classList.toggle('open', open); if (scrim) scrim.hidden = !open; menuBtn?.setAttribute('aria-expanded', String(open)); };
  menuBtn?.addEventListener('click', () => setMenu(!side.classList.contains('open')));
  scrim?.addEventListener('click', () => setMenu(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // tìm kiếm
  const q = $('#q'), box = $('.search-results');
  let index = null;
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  q?.addEventListener('focus', () => { if (!index) fetch('/search.json').then((r) => r.json()).then((a) => { index = a; }); });
  q?.addEventListener('input', () => {
    const v = norm(q.value.trim());
    if (!v || !index) { box.hidden = true; return; }
    const hits = index.filter((p) => norm(p.title + ' ' + p.excerpt + ' ' + p.space).includes(v)).slice(0, 6);
    box.innerHTML = hits.length ? hits.map((p) => `<a href="${p.url}"><span class="t">${esc(p.title)}</span><span class="muted">${esc(p.space)} · ${esc(p.date)}</span></a>`).join('') : '<p class="muted" style="margin:8px 12px">Chưa có bài nào khớp.</p>';
    box.hidden = false;
  });
  document.addEventListener('click', (e) => { if (box && !e.target.closest('.search')) box.hidden = true; });

  // bạn đang là ai?
  const per = $('[data-persona]');
  if (per) {
    const data = JSON.parse(per.dataset.persona);
    $$('.chip', per).forEach((b) => b.addEventListener('click', () => {
      const d = data.find((x) => x.key === b.dataset.key);
      $$('.chip', per).forEach((c) => { c.classList.toggle('on', c === b); c.setAttribute('aria-pressed', String(c === b)); });
      $('[data-persona-note]', per).textContent = d.note;
      $('[data-persona-list]', per).innerHTML = d.posts.map((r, i) => `<li><a href="${r.href}"><span class="num">0${i + 1}</span><span><span class="t">${esc(r.title)}</span><span class="muted">${esc(r.meta)}</span></span></a></li>`).join('');
      store.set('nt-persona', d.key);
    }));
    const saved = store.get('nt-persona', null);
    if (saved) $(`.chip[data-key="${saved}"]`, per)?.click();
  }

  // đường hành trình
  const jr = $('[data-journey]');
  if (jr) {
    const J = JSON.parse(jr.dataset.journey);
    const set = (i) => {
      const j = J[i];
      ['year', 'badge', 'title', 'text', 'lesson'].forEach((k) => { $(`[data-j="${k}"]`, jr).textContent = j[k]; });
      ['[data-j-halo]', '[data-j-dot]'].forEach((s) => { const c = $(s, jr); c.setAttribute('cx', j.x); c.setAttribute('cy', j.y); });
      $$('.year', jr).forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', String(k === i)); });
    };
    $$('.year', jr).forEach((b) => b.addEventListener('click', () => set(+b.dataset.i)));
    $$('.jp', jr).forEach((c, i) => { c.style.cursor = 'pointer'; c.addEventListener('click', () => set(i)); });
  }

  // lọc nhật ký theo tháng
  const mchips = $$('[data-month]');
  mchips.forEach((b) => b.addEventListener('click', () => {
    mchips.forEach((c) => { c.classList.toggle('on', c === b); c.setAttribute('aria-pressed', String(c === b)); });
    $$('[data-month-group]').forEach((g) => { g.hidden = b.dataset.month !== 'all' && g.dataset.monthGroup !== b.dataset.month; });
  }));

  // tab quan điểm
  const tabs = $('[data-tabs]');
  if (tabs) {
    const list = $$('[role=tab]', tabs);
    const sel = (t) => { list.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; }); };
    list.forEach((t, i) => {
      t.addEventListener('click', () => sel(t));
      t.addEventListener('keydown', (e) => { const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); const n = list[(i + d + list.length) % list.length]; sel(n); n.focus(); } });
    });
  }

  // chuyên môn mở / đóng
  $$('.acc-item button').forEach((b) => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    $$('.acc-item button').forEach((o) => { o.setAttribute('aria-expanded', 'false'); $('#' + o.getAttribute('aria-controls')).hidden = true; });
    b.setAttribute('aria-expanded', String(open)); $('#' + b.getAttribute('aria-controls')).hidden = !open;
  }));

  // bàn ảnh kéo thả + xem lớn
  $$('[data-table]').forEach((table) => {
    const cards = $$('.polaroid', table);
    let z = 10;
    cards.forEach((card) => {
      let sx, sy, ox, oy, moved = false;
      card.addEventListener('pointerdown', (e) => {
        if (getComputedStyle(card).position !== 'absolute') return;
        card.setPointerCapture(e.pointerId); card.classList.add('drag'); card.style.zIndex = ++z; moved = false;
        sx = e.clientX; sy = e.clientY; ox = card.offsetLeft; oy = card.offsetTop;
      });
      card.addEventListener('pointermove', (e) => {
        if (!card.classList.contains('drag')) return;
        const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
        const maxX = table.clientWidth - card.offsetWidth, maxY = table.clientHeight - card.offsetHeight;
        card.style.left = Math.max(0, Math.min(maxX, ox + dx)) + 'px'; card.style.top = Math.max(0, Math.min(maxY, oy + dy)) + 'px';
      });
      const end = () => { card.classList.remove('drag'); };
      card.addEventListener('pointerup', (e) => { end(); if (!moved) open(card); });
      card.addEventListener('pointercancel', end);
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(card); } });
    });
    table.nextElementSibling?.querySelector('[data-table-reset]')?.addEventListener('click', () => cards.forEach((c) => { const [l, t, r] = c.dataset.orig.split('|'); c.style.left = l + '%'; c.style.top = t + 'px'; c.style.setProperty('--r', r + 'deg'); }));
  });
  function open(card) {
    const img = $('img', card), cap = $('figcaption', card).textContent;
    const lb = document.createElement('div'); lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', cap);
    lb.innerHTML = `<img src="${img.dataset.full || img.src}" alt="${esc(img.alt)}"><p>${esc(cap)}</p><button class="circle" type="button" aria-label="Đóng">✕</button>`;
    const close = () => { lb.remove(); card.focus(); };
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('button')) close(); });
    lb.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    document.body.appendChild(lb); $('button', lb).focus();
  }

  // bài viết: tiến độ đọc, +1%, chia sẻ
  const art = $('[data-article]');
  if (art) {
    const bar = $('.progress-bar'), pb = $('.progress'), prose = $('[data-prose]');
    const plus = $('[data-plus1]');
    let done = false;
    const onScroll = () => {
      const r = prose.getBoundingClientRect();
      const total = r.height - innerHeight * 0.6;
      const p = Math.max(0, Math.min(1, (-r.top + innerHeight * 0.2) / Math.max(1, total)));
      if (bar) bar.style.width = (p * 100).toFixed(1) + '%';
      pb?.setAttribute('aria-valuenow', Math.round(p * 100));
      if (p > 0.92 && !done) { done = true; markRead(); }
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    function markRead() {
      const today = new Date().toISOString().slice(0, 10);
      const days = new Set(store.get('nt-read-days', []));
      days.add(today); const list = [...days].sort().slice(-60); store.set('nt-read-days', list);
      let streak = 0; const d = new Date();
      while (days.has(d.toISOString().slice(0, 10))) { streak++; d.setDate(d.getDate() - 1); }
      $('[data-streak]', plus).textContent = streak + ' ngày liên tiếp';
      const dots = $('[data-dots]', plus); dots.innerHTML = '';
      for (let i = 6; i >= 0; i--) { const x = new Date(); x.setDate(x.getDate() - i); const k = x.toISOString().slice(0, 10); const s = document.createElement('span'); if (days.has(k)) s.className = i === 0 ? 'today' : 'on'; dots.appendChild(s); }
      plus.hidden = false;
    }
    const url = location.href.split('#')[0];
    const title = $('h1', art).textContent;
    const share = async (text) => { if (navigator.share) { try { await navigator.share({ title, text, url }); } catch (e) {} } else copy((text ? '“' + text + '” ' : '') + url, 'Đã sao chép, bạn dán vào Zalo hoặc Messenger nhé'); };
    $('[data-copy-link]')?.addEventListener('click', () => copy(url, 'Đã sao chép link bài'));
    $('[data-native-share]')?.addEventListener('click', () => share(''));

    // bôi đen để chia sẻ
    const sb = $('[data-selbar]');
    let picked = '';
    document.addEventListener('selectionchange', () => {
      const s = getSelection(); const t = s.toString().trim();
      if (!t || t.length < 12 || !s.rangeCount || !prose.contains(s.anchorNode)) { if (!sb.matches(':hover')) sb.hidden = true; return; }
      const rect = s.getRangeAt(0).getBoundingClientRect();
      picked = t.slice(0, 280);
      sb.style.left = (rect.left + rect.width / 2 + scrollX) + 'px'; sb.style.top = (rect.top + scrollY - 52) + 'px'; sb.hidden = false;
    });
    sb?.addEventListener('mousedown', (e) => e.preventDefault());
    $$('[data-sel]', sb).forEach((b) => b.addEventListener('click', () => {
      const quote = '“' + picked + '” · Nhật Trần';
      if (b.dataset.sel === 'fb') open_(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(quote)}`);
      if (b.dataset.sel === 'share') share(picked);
      if (b.dataset.sel === 'copy') copy(quote + '\n' + url, 'Đã sao chép câu trích kèm link');
      sb.hidden = true;
    }));
  }
  function open_(u) { window.open(u, '_blank', 'noopener,width=640,height=560'); }

  // nút lên đầu trang
  const top = $('[data-to-top]');
  if (top) {
    const tick = () => { top.hidden = scrollY < 700; };
    addEventListener('scroll', tick, { passive: true }); tick();
    top.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' }));
  }

  // đăng ký thư tuần
  $$('[data-subscribe]').forEach((f) => f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = $('.form-msg', f), email = f.email.value.trim();
    msg.textContent = 'Đang gửi...';
    try {
      const r = await fetch('/api/subscribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, page: location.pathname }) });
      if (!r.ok) throw new Error();
      msg.innerHTML = 'Xong rồi. Quà của bạn đây, lá thư đầu tiên tới hộp thư sáng Chủ nhật này.<br><a class="btn sm" href="' + (f.dataset.gift || '/qua-tang/') + '" download data-track="tai-qua">Tải checklist (PDF)</a>'; f.reset();
      track('dang-ky', location.pathname);
    } catch (err) {
      if (window.NT_BASE !== undefined) { msg.innerHTML = 'Bản xem trước chưa lưu email. Bạn vẫn tải thử quà ở đây.<br><a class="btn sm" href="' + window.NT_BASE + (f.dataset.gift || '').replace(/^\//, '') + '" download>Tải checklist (PDF)</a>'; return; }
      msg.innerHTML = 'Chưa gửi được. Bạn nhắn mình qua <a href="https://zalo.me/0382885519">Zalo</a> giúp nhé.';
    }
  }));
})();

/* đếm lượt xem và lượt bấm: gửi về /api/hit, không cookie, không lưu IP */
function track(kind, target) {
  try {
    const ref = document.referrer && !document.referrer.startsWith(location.origin) ? new URL(document.referrer).hostname : '';
    const data = JSON.stringify({ p: location.pathname, k: kind, t: target || '', r: ref });
    if (!/^(localhost|127\.)/.test(location.hostname) && location.protocol === 'https:' && window.NT_BASE === undefined) navigator.sendBeacon('/api/hit', new Blob([data], { type: 'application/json' }));
  } catch (e) {}
}
track('xem');
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]'); if (!a) return;
  const href = a.getAttribute('href') || '';
  const label = a.dataset.track
    || (a.closest('.mid-cta') && 'goi-y-giua-bai')
    || (a.closest('.reply') && 'tra-loi-bai')
    || (/zalo\.me/.test(href) && 'zalo') || (/facebook\.com/.test(href) && 'facebook')
    || (/^https?:/.test(href) && !href.includes(location.hostname) && 'link-ngoai')
    || (a.matches('.btn,.btn-o') && 'nut') || '';
  if (label) track('bam', label + ' ' + href.slice(0, 120));
});

/* trang thống kê riêng */
(() => {
  const f = document.querySelector('[data-stats]'); if (!f) return;
  const out = document.querySelector('[data-stats-out]'), msg = document.querySelector('[data-stats-msg]');
  let saved = ''; try { saved = localStorage.getItem('nt-stats-key') || ''; } catch (e) {}
  if (saved) f.key.value = saved;
  const li = (rows, a, b) => rows.length ? rows.map((r) => `<li><span>${String(r[a] || '(trực tiếp)').replace(/</g, '&lt;')}</span><b>${r[b]}</b></li>`).join('') : '<li class="muted">Chưa có dữ liệu</li>';
  const load = async () => {
    msg.textContent = 'Đang tải...';
    try {
      const r = await fetch('/api/thong-ke?ngay=' + f.ngay.value, { headers: { 'x-stats-key': f.key.value } });
      const d = await r.json();
      if (!d.ok) { msg.textContent = d.error === 'key' ? 'Sai mật khẩu, hoặc chưa đặt STATS_KEY.' : 'Chưa gắn cơ sở dữ liệu D1.'; out.hidden = true; return; }
      try { localStorage.setItem('nt-stats-key', f.key.value); } catch (e) {}
      const sum = (k) => d.byDay.reduce((a, x) => a + (x[k] || 0), 0);
      out.querySelector('[data-k=xem]').textContent = sum('xem').toLocaleString('vi-VN');
      out.querySelector('[data-k=bam]').textContent = sum('bam').toLocaleString('vi-VN');
      out.querySelector('[data-k=sub]').textContent = d.subscribers.toLocaleString('vi-VN');
      const max = Math.max(1, ...d.byDay.map((x) => x.xem));
      out.querySelector('[data-spark]').innerHTML = d.byDay.map((x) => `<i title="${x.day}: ${x.xem} lượt xem" style="height:${Math.max(3, x.xem / max * 100)}%"></i>`).join('');
      out.querySelector('[data-t=pages]').innerHTML = li(d.pages, 'path', 'n');
      out.querySelector('[data-t=clicks]').innerHTML = li(d.clicks, 'target', 'n');
      out.querySelector('[data-t=refs]').innerHTML = li(d.refs, 'ref', 'n');
      out.querySelector('[data-t=subs]').innerHTML = li(d.subscribersByPage, 'page', 'n');
      out.hidden = false; msg.textContent = `${d.days} ngày gần nhất, giờ Việt Nam.`;
    } catch (e) { msg.textContent = 'Không tải được. Trang đã chạy trên Cloudflare chưa?'; }
  };
  f.addEventListener('submit', (e) => { e.preventDefault(); load(); });
  if (saved) load();
})();
