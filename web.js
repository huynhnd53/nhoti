/* Nhờ Tí – trang web công khai: Khám phá (chợ người làm) và hồ sơ từng người. Dùng chung data.js và i18n.js với app. */
(function () {
  'use strict';
  const D = window.NHOTI_DATA;
  const CAT = Object.fromEntries(D.catalog.map(c => [c.id, c]));
  const PEOPLE = D.people;
  const KEY = 'nhoti-demo-v1';
  let S = null;
  try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.v === 1) S = x; } catch (e) { }
  let wp = {}; try { wp = JSON.parse(localStorage.getItem('nhoti-web-prefs') || '{}') || {}; } catch (e) { }
  { const nl = String(navigator.language || 'vi').toLowerCase(); const base = S || {}; S = Object.assign({}, base); S.lang = base.lang || wp.lang || (nl.startsWith('vi') ? 'vi' : 'en'); S.region = base.region || wp.region || (nl === 'en-us' ? 'US' : 'VN'); }

  /* ---------- tiện ích ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* ---------- ngôn ngữ, tiền tệ, khu vực ---------- */
  const isEN = () => !!S && S.lang === 'en';
  const isUS = () => !!S && S.region === 'US';
  const loc = () => isEN() ? 'en-US' : 'vi-VN';
  const RATE = 5000; // 1 USD ≈ 5.000 "đồng demo" (đã nhân sức mua: 150k ≈ $30)
  const usd = n => { const v = n / RATE; return '$' + (Number.isInteger(v) || v >= 100 ? Math.round(v).toLocaleString('en-US') : v.toFixed(2)); };
  const vnd = n => isUS() ? usd(n) : Math.round(n).toLocaleString(loc()) + 'đ';
  const k = n => isUS() ? (n >= 5000000 ? '$' + (n / RATE / 1000).toLocaleString('en-US', { maximumFractionDigits: 1 }) + 'k' : usd(n)) : (n >= 1000000 ? (n / 1000000).toLocaleString(loc(), { maximumFractionDigits: 1 }) + (isEN() ? 'M' : 'tr') : Math.round(n / 1000) + 'k');
  const csym = () => isUS() ? '$' : 'đ';
  const toDisp = v => isUS() ? Math.round(v / RATE) : v;
  const fromDisp = v => isUS() ? v * RATE : v;
  const EN = window.NHOTI_EN || {};
  const EN_KW = window.NHOTI_EN_KW || {};
  let enRe = null, enMap = null, enExact = null;
  const enCache = new Map();
  function enInit() {
    enMap = {};
    enExact = {};
    Object.keys(EN).forEach(k0 => { const k1 = k0.trim(); if (k1) { enExact[k1] = EN[k0]; if (enMap[k1.toLowerCase()] === undefined) enMap[k1.toLowerCase()] = EN[k0]; } });
    const keys = Array.from(new Set(Object.keys(enMap).concat(Object.keys(enExact)))).sort((a, b) => b.length - a.length);
    const q = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    enRe = new RegExp(keys.map(x => (/^\p{L}/u.test(x) ? '(?<!\\p{L})' : '') + q(x) + (/\p{L}$/u.test(x) ? '(?!\\p{L})' : '')).join('|'), 'giu');
  }
  function enCase(m, v) {
    const c0 = m.charAt(0), v0 = v.charAt(0);
    const lowerM = c0 === c0.toLowerCase() && c0 !== c0.toUpperCase();
    const upperM = c0 === c0.toUpperCase() && c0 !== c0.toLowerCase();
    if (lowerM && v0 !== v0.toLowerCase() && /^[A-Z][a-z]/.test(v) && !/^(Nhờ|I'|I )/.test(v)) return v0.toLowerCase() + v.slice(1);
    if (upperM && v0 !== v0.toUpperCase()) return v0.toUpperCase() + v.slice(1);
    return v;
  }
  function xlate(t) {
    let r = enCache.get(t); if (r !== undefined) return r;
    r = t;
    if (isEN() && /\p{L}/u.test(t)) { (window.NHOTI_EN_RULES || []).forEach(([re, to]) => { r = r.replace(re, to); }); if (!enRe) enInit(); r = r.replace(enRe, m => { if (enExact[m] !== undefined) return enExact[m]; const v = enMap[m.toLowerCase()]; return v === undefined ? m : enCase(m, v); }); (window.NHOTI_EN_POST || []).forEach(([re, to]) => { r = r.replace(re, to); }); }
    if (isUS()) r = r.replace(/(\d+(?:[.,]\d+)?) km\b/g, (m, d) => (parseFloat(d.replace(',', '.')) * 0.621).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' mi').replace(/(\d{1,3}(?:[.,]\d{3})+)\s?đ/g, (m, d) => usd(+d.replace(/[.,]/g, ''))).replace(/(\d+)k\b/g, (m, d) => usd(+d * 1000));
    if (enCache.size > 6000) enCache.clear();
    enCache.set(t, r); return r;
  }
  function xlateTree(root) {
    if (!isEN() && !isUS()) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) {
      const p = n.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName) || (p.closest && p.closest('[data-u]'))) continue;
      const v = xlate(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v;
    }
    root.querySelectorAll('[placeholder],[aria-label],[title],[alt]').forEach(el => ['placeholder', 'aria-label', 'title', 'alt'].forEach(a => { const x = el.getAttribute(a); if (x) { const v = xlate(x); if (v !== x) el.setAttribute(a, v); } }));
  }

  /* ======== Trang web công khai ======== */
  const norm = s => (' ' + String(s || '') + ' ').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const slugOf = id => norm(PEOPLE[id].name).trim().replace(/\s+/g, '');
  const SLUG = {}; Object.keys(PEOPLE).forEach(id => { if (!PEOPLE[id].hirer) SLUG[slugOf(id)] = id; });
  const blocked = () => (S && S.blocked) || [];
  const workers = () => Object.entries(PEOPLE).filter(([id, p]) => !p.hirer && !blocked().includes(id)).map(([id, p]) => ({ id, p }));
  const root = document.getElementById('root');
  const W = { tab: 'people', svc: '', ready: false, verified: false, sort: 'fit', q: '', pf: { sid: '', text: '', when: 'Ngay bây giờ' }, gate: null };
  const WHEN = ['Ngay bây giờ', 'Tối nay', 'Ngày mai', 'Cuối tuần'];

  const ICO = {
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', back: '<path d="M15 5l-7 7 7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', bolt: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
    shield: '<path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', cash: '<rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.5"/>'
  };
  const ic = (n, s, o) => `<svg width="${s || 18}" height="${s || 18}" viewBox="0 0 24 24" fill="${(o && o.fill) || 'none'}" stroke="${(o && o.stroke) || 'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[n]}</svg>`;
  const star = n => n.toLocaleString(loc(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const km = d => d === 0 ? 'online' : isUS() ? (d * 0.621).toLocaleString(loc(), { maximumFractionDigits: 1 }) + ' mi' : d.toLocaleString(loc()) + ' km';
  const vbadge = (s) => `<svg class="vb" role="img" aria-label="Đã xác minh" width="${s || 18}" height="${s || 18}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#121212"/><path d="M8 12.5l2.6 2.5L16 9.5" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const prem = (s) => `<span class="prem" title="Gói trả phí" style="width:${s || 18}px;height:${s || 18}px"><svg width="${(s || 18) * 0.6}" height="${(s || 18) * 0.6}" viewBox="0 0 24 24" fill="#C8F43C"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9z"/></svg></span>`;
  const starIc = (s) => `<svg width="${s || 14}" height="${s || 14}" viewBox="0 0 24 24" fill="#121212" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9z"/></svg>`;
  const lastWord = s => String(s || '?').trim().split(/\s+/).pop();
  const minPrice = (p, sid) => Math.min(...p.services.filter(x => !sid || x.s === sid).flatMap(x => x.prices.map(y => y[0])));
  const statusPill = (p) => p.status === 'ready' ? '<span class="pill lime"><i class="dot"></i>Đang rảnh</span>' : '<span class="pill"><i class="dot hollow"></i>Online 20 phút trước</span>';
  const avatar = (id, size) => { const p = PEOPLE[id]; return `<span class="av" style="width:${size}px;height:${size}px;background:${p.color};font-size:${Math.round(size * 0.4)}px">${esc(lastWord(p.name).charAt(0))}</span>`; };

  /* tìm kiếm: khớp dịch vụ, tên, giới thiệu */
  function matchSvcs(q) {
    const n = norm(q); if (!n.trim()) return null; const out = [];
    D.catalog.forEach(c => { let hit = n.includes(norm(c.name).trim()); (EN_KW[c.id] || []).forEach(w => { if (n.includes(w)) hit = true; }); c.kw.forEach(w => { if (n.includes(' ' + w.trim()) || n.includes(w)) hit = true; }); if (hit) out.push(c.id); });
    return out;
  }
  function filtered() {
    let L = workers(); const q = W.q.trim();
    if (q) { const ms = matchSvcs(q) || []; const nq = norm(q).trim(); L = L.filter(({ p }) => ms.some(s => p.services.some(x => x.s === s)) || norm(p.name).includes(nq) || norm(p.intro).includes(nq)); }
    if (W.svc) L = L.filter(({ p }) => p.services.some(x => x.s === W.svc));
    if (W.ready) L = L.filter(({ p }) => p.status === 'ready');
    if (W.verified) L = L.filter(({ p }) => p.verified);
    const ms = W.q.trim() ? (matchSvcs(W.q) || []) : [];
    const sid = W.svc || (ms.length === 1 ? ms[0] : '');
    const price = x => minPrice(x.p, sid && x.p.services.some(s => s.s === sid) ? sid : '');
    L.forEach(x => { x.sid = sid && x.p.services.some(s => s.s === sid) ? sid : ''; });
    const rd = x => x.p.status === 'ready' ? 0 : 1;
    if (W.sort === 'price') L.sort((a, b) => price(a) - price(b));
    else if (W.sort === 'star') L.sort((a, b) => b.p.star - a.p.star || b.p.reviews - a.p.reviews);
    else if (W.sort === 'near') L.sort((a, b) => a.p.dist - b.p.dist);
    else L.sort((a, b) => rd(a) - rd(b) || (b.p.premium ? 1 : 0) - (a.p.premium ? 1 : 0) || b.p.reviews - a.p.reviews);
    return L;
  }
  function jobsList() {
    let L = D.jobs.filter(j => !blocked().includes(j.by));
    if (W.svc) L = L.filter(j => j.s === W.svc);
    const q = W.q.trim(); if (q) { const ms = matchSvcs(q) || []; const nq = norm(q).trim(); L = L.filter(j => ms.includes(j.s) || norm(j.title).includes(nq)); }
    return L;
  }

  /* ---------- khung chung ---------- */
  function header() {
    return `<header class="hd"><div class="wrap hd-in">
      <a class="logo" href="#/explore" aria-label="Nhờ Tí"><span class="logo-mark"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#121212" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span>Nhờ Tí</span></a>
      <nav class="hd-nav"><a href="#/explore">Khám phá</a><a href="index.html#/welcome" data-app>Nhận việc kiếm tiền</a></nav>
      <span class="grow"></span>
      <button class="chip-btn" data-a="region" title="Khu vực" aria-label="Khu vực">${isUS() ? '$ USD' : '₫ VND'}</button>
      <button class="chip-btn" data-a="lang" aria-label="Ngôn ngữ">${ic('globe', 16)}${isEN() ? 'English' : 'Tiếng Việt'}</button>
      <a class="btn dark sm hd-app" href="index.html#/${S && S.authed ? 'home' : 'welcome'}">${S && S.authed ? 'Mở app' : 'Đăng nhập'}</a>
    </div></header>`;
  }
  function footer() {
    return `<section class="band"><div class="wrap band-in"><div><h2>Có việc nhỏ cần làm ngay?</h2><p>Bấm Nhờ, người ở gần tới trong 15 phút. Trả tiền trực tiếp cho người làm, Nhờ Tí không giữ tiền và không thu phí.</p></div>
      <div class="band-btns"><a class="btn lime lg" href="index.html#/welcome">Đăng việc trong app</a><a class="btn ghost lg" href="index.html#/welcome">Tôi muốn nhận việc</a></div></div></section>
      <footer class="ft"><div class="wrap ft-in"><span><b>Nhờ Tí</b> · nhoti.vn</span><span class="t-xs">Bản demo bấm thử. Người làm và địa điểm đều là dữ liệu mẫu.</span></div></footer>`;
  }

  /* ---------- Explore ---------- */
  function workerCard({ id, p, sid }) {
    const sv = sid ? p.services.find(x => x.s === sid) : null;
    const chips = (sv ? [sv].concat(p.services.filter(x => x !== sv)) : p.services).slice(0, 3);
    const more = p.services.length - chips.length;
    const price = minPrice(p, sid);
    const main = CAT[(sv || p.services[0]).s];
    return `<a class="wc" href="#/u/${slugOf(id)}${sid ? '?s=' + sid : ''}">
      <div class="wc-cover" style="background:linear-gradient(180deg,rgba(18,18,18,0) 60%,rgba(18,18,18,.14)),${p.color}"><span class="wc-ini">${esc(lastWord(p.name).charAt(0))}</span><span class="wc-st">${statusPill(p)}</span><span class="wc-ic emo">${main.icon}</span></div>
      <div class="wc-body"><div class="row gap6"><b class="wc-name">${esc(p.name)}</b>${p.verified ? vbadge(16) : ''}${p.premium ? prem(16) : ''}</div>
        <div class="row gap6 t-sm">${starIc(13)}<b>${star(p.star)}</b><span class="mut">· ${p.reviews} đánh giá · ${km(p.dist)}</span></div>
        ${sv && sv.note ? `<p class="wc-note">${esc(sv.note)}</p>` : `<p class="wc-note">${esc(p.intro)}</p>`}
        <div class="chips">${chips.map(x => `<span class="chip s"><span class="emo">${CAT[x.s].icon}</span>${esc(CAT[x.s].name)}</span>`).join('')}${more > 0 ? `<span class="chip s mut">+${more}</span>` : ''}</div>
        <div class="wc-foot"><span class="price"><small>từ</small>${k(price)}</span><span class="wc-go">Xem hồ sơ ${ic('arrow', 16)}</span></div></div></a>`;
  }
  function jobCard(j) {
    const by = PEOPLE[j.by];
    return `<div class="jc"><div class="row gap12" style="align-items:flex-start"><span class="ico emo">${CAT[j.s].icon}</span><div class="col grow gap4"><b class="jc-t">${esc(j.title)}</b><span class="t-sm mut">${j.urgent ? '⚡ ' : ''}${esc(j.when)} · ${esc(j.place)}${j.online ? '' : ' · ' + km(j.dist)}</span></div><span class="price">${k(j.price)}<small style="margin-left:3px">/ ${esc(j.unit)}</small></span></div>
      <p class="t-sm" style="margin:10px 0 12px">${esc(j.desc)}</p>
      <div class="row gap8">${avatar(j.by, 28)}<span class="t-sm grow">${esc(by.name)}${by.verified ? ' ' + vbadge(14) : ''} <span class="mut">· ${j.applicants} người đã bấm Để tôi</span></span><button class="btn lime sm" style="width:auto" data-a="job" data-v="${j.id}">Để tôi</button></div></div>`;
  }
  function listHtml() {
    if (W.tab === 'jobs') {
      const L = jobsList();
      return L.length ? `<div class="jgrid">${L.map(jobCard).join('')}</div>` : emptyHtml('Chưa có việc nào ở mục này', 'Đăng nhập app để xem việc mới ngay khi có.');
    }
    const L = filtered();
    return L.length ? `<div class="grid">${L.map(workerCard).join('')}</div>` : emptyHtml('Chưa có ai khớp bộ lọc này', 'Thử bỏ bớt bộ lọc, hoặc đăng việc trong app để người làm tìm đến bạn.');
  }
  const emptyHtml = (t, s) => `<div class="empty"><span class="emo" style="font-size:36px">🔍</span><b>${t}</b><span class="mut">${s}</span><a class="btn pri sm" style="width:auto" href="index.html#/welcome">Đăng việc trong app</a></div>`;
  function countLine() { return W.tab === 'jobs' ? jobsList().length : filtered().length; }
  function pageExplore() {
    const nP = workers().length, nJ = D.jobs.filter(j => !blocked().includes(j.by)).length;
    document.title = isEN() ? 'Explore · Nhờ Tí' : 'Khám phá · Nhờ Tí';
    return `${header()}<main>
      <section class="hero"><div class="wrap">
        <h1>Việc nhỏ,<br>có người <mark>ngay</mark>.</h1>
        <p class="hero-sub">Xem người làm quanh bạn, bấm Nhờ là có người tới. Hoặc nhận việc nhỏ gần nhà để kiếm thêm.</p>
        <form class="sbar" data-form="search" role="search"><span class="sbar-ic">${ic('search', 20)}</span><input id="q" type="search" autocomplete="off" placeholder="Gõ việc cần thuê, vd: khiêng tủ" value="${esc(W.q)}" aria-label="Tìm"><button class="btn pri" type="submit" style="width:auto">Tìm</button></form>
      </div></section>
      <section class="wrap"><div class="cats" role="tablist">${[{ id: '', name: 'Tất cả', icon: '✨' }].concat(D.catalog).map(c => `<button class="cat${W.svc === c.id ? ' on' : ''}" data-a="svc" data-v="${c.id}"><span class="emo">${c.icon}</span>${esc(c.name)}</button>`).join('')}</div>
        <div class="bar"><div class="tabs"><button class="${W.tab === 'people' ? 'on' : ''}" data-a="tab" data-v="people">Người làm <i>${nP}</i></button><button class="${W.tab === 'jobs' ? 'on' : ''}" data-a="tab" data-v="jobs">Việc đang cần người <i>${nJ}</i></button></div>
          <span class="grow"></span>
          ${W.tab === 'people' ? `<label class="tg${W.ready ? ' on' : ''}"><input type="checkbox" data-a="ready" ${W.ready ? 'checked' : ''}><span class="sw"></span>Đang rảnh</label><label class="tg${W.verified ? ' on' : ''}"><input type="checkbox" data-a="verified" ${W.verified ? 'checked' : ''}><span class="sw"></span>Đã xác minh</label>
          <select data-a="sort" aria-label="Sắp xếp"><option value="fit"${W.sort === 'fit' ? ' selected' : ''}>Phù hợp nhất</option><option value="near"${W.sort === 'near' ? ' selected' : ''}>Gần nhất</option><option value="price"${W.sort === 'price' ? ' selected' : ''}>Giá thấp nhất</option><option value="star"${W.sort === 'star' ? ' selected' : ''}>Đánh giá cao</option></select>` : ''}
        </div>
        <p class="t-sm mut" id="cnt" style="margin:4px 0 14px">${countLine()} ${W.tab === 'jobs' ? 'việc' : 'người'} quanh Dịch Vọng Hậu</p>
        <div id="list">${listHtml()}</div></section></main>${footer()}`;
  }

  /* ---------- Hồ sơ công khai ---------- */
  function pageProfile(slug, q) {
    const id = SLUG[slug]; if (!id || blocked().includes(id)) return pageNotFound();
    const p = PEOPLE[id]; const sid0 = q.s && p.services.some(x => x.s === q.s) ? q.s : p.services[0].s;
    if (!W.pf.sid || W.pfId !== id) { W.pf = { sid: sid0, text: '', when: 'Ngay bây giờ' }; W.pfId = id; }
    const sid = W.pf.sid; const sv = p.services.find(x => x.s === sid) || p.services[0];
    const url = 'nhoti.vn/' + slug;
    document.title = p.name + ' · Nhờ Tí';
    const ready = p.status === 'ready';
    const left = `<div class="pf-main">
      <div class="card pad"><div class="stats"><div><b>${starIc(16)} ${star(p.star)}</b><span class="t-xs mut">${p.reviews} đánh giá</span></div><div><b>${p.connects}</b><span class="t-xs mut">kết nối</span></div><div><b>${p.reply}</b><span class="t-xs mut">phản hồi</span></div><div><b>${km(p.dist)}</b><span class="t-xs mut">cách bạn</span></div></div></div>
      <div class="card pad"><h3>Giới thiệu</h3><p class="body-t">${esc(p.intro)}</p></div>
      <div class="card"><h3 style="padding:20px 20px 6px">Dịch vụ của ${esc(p.name)} · ${p.services.length}</h3>${p.services.map(x => `<button class="svc${x.s === sid ? ' on' : ''}" data-a="pfsvc" data-v="${x.s}"><span class="ico emo">${CAT[x.s].icon}</span><span class="col grow" style="text-align:left"><b>${esc(CAT[x.s].name)}</b>${x.note ? `<span class="t-sm mut">${esc(x.note)}</span>` : ''}</span><span class="col" style="align-items:flex-end;gap:2px">${x.prices.map(y => `<span class="b">${k(y[0])}<span class="mut" style="font-weight:500"> / ${esc(y[1])}</span></span>`).join('')}</span></button>`).join('')}</div>
      <div class="card pad"><div class="row"><h3 class="grow">Nhận xét</h3><span class="row gap6 t-sm">${starIc(14)}<b>${star(p.star)}</b> · ${p.reviews}</span></div>${D.reviews.map(rv => `<div class="rv"><div class="row gap8"><span class="av" style="width:30px;height:30px;background:var(--soft);font-size:12px">${esc(lastWord(rv.by).charAt(0))}</span><b>${esc(rv.by)}</b><span class="mut t-xs">· ${esc(rv.when)}</span><span class="grow"></span><span class="row gap6 t-sm">${starIc(13)}<b>${rv.star}</b></span></div><p class="body-t" style="margin:6px 0 0 38px">${esc(rv.text)}</p></div>`).join('')}</div></div>`;
    const form = `<aside class="pf-side"><div class="card pad req" id="req"><h3>Gửi lời nhờ cho ${esc(lastWord(p.name))}</h3>
      <label class="lbl">Bạn cần gì?</label><div class="chips wrap-c">${p.services.map(x => `<button class="chip pick${x.s === sid ? ' on' : ''}" data-a="pfsvc" data-v="${x.s}"><span class="emo">${CAT[x.s].icon}</span>${esc(CAT[x.s].name)}</button>`).join('')}</div>
      <label class="lbl" for="rq">Mô tả việc</label><textarea id="rq" rows="3" placeholder="Vd: Khiêng tủ 2 cánh lên tầng 3, không có thang máy" data-in="text">${esc(W.pf.text)}</textarea>
      <label class="lbl">Khi nào</label><div class="chips wrap-c">${WHEN.map(w => `<button class="chip pick${W.pf.when === w ? ' on' : ''}" data-a="pfwhen" data-v="${w}">${w}</button>`).join('')}</div>
      <div class="quote"><span class="mut t-sm">Giá của ${esc(lastWord(p.name))}</span><span class="b" style="font-size:18px">${sv.prices.map(y => k(y[0]) + ' / ' + esc(y[1])).join(' · ')}</span></div>
      <button class="btn lime lg" data-a="ask" style="justify-content:space-between;padding:0 22px">Nhờ ${esc(lastWord(p.name))} ngay ${ic('arrow', 20)}</button>
      <ul class="notes"><li>${ic('check', 15)} Người làm xác nhận trước, bạn chưa mất gì.</li><li>${ic('cash', 15)} Trả trực tiếp cho người làm sau khi xong. Nhờ Tí không giữ tiền.</li></ul></div></aside>`;
    return `${header()}<main class="wrap pf">
      <a class="backlk" href="#/explore">${ic('back', 16)} Khám phá</a>
      <section class="pf-hero" style="--c:${p.color}"><div class="pf-hero-bg"><span class="pf-bigini">${esc(lastWord(p.name).charAt(0))}</span></div>
        <div class="pf-hero-in">${avatar(id, 96)}<div class="col grow gap8"><div class="row gap8 wrap-r"><h1>${esc(p.name)}</h1>${p.verified ? vbadge(26) : ''}${p.premium ? prem(26) : ''}</div>
          <div class="row gap8 wrap-r">${statusPill(p)}<span class="pill">${ic('pin', 14)} Dịch Vọng Hậu · ${km(p.dist)}</span>${p.verified ? `<span class="pill">${ic('shield', 14)} Đã xác minh</span>` : ''}</div></div>
          <div class="pf-link"><span>${url}</span><button class="icon-btn" data-a="copy" data-v="${slug}" aria-label="Sao chép link">${ic('copy', 16)}</button></div></div></section>
      <div class="pf-cols">${left}${form}</div></main>
      <div class="mbar"><button class="btn lime lg" data-a="gotoReq">Nhờ ${esc(lastWord(p.name))} ngay ${ic('arrow', 20)}</button></div>${footer()}`;
  }
  function pageNotFound() { return `${header()}<main class="wrap"><div class="empty" style="margin:80px 0"><span class="emo" style="font-size:40px">🤷</span><b>Không tìm thấy trang này</b><span class="mut">Link có thể đã đổi hoặc người này đã tắt nhận việc.</span><a class="btn pri sm" style="width:auto" href="#/explore">Về trang Khám phá</a></div></main>${footer()}`; }

  /* ---------- hộp thoại đăng nhập ---------- */
  function gateHtml() {
    const g = W.gate; if (!g) return '';
    const authed = !!(S && S.authed);
    let body;
    if (g.type === 'job') { const j = D.jobs.find(x => x.id === g.id); body = `<div class="sum"><span class="ico emo">${CAT[j.s].icon}</span><div class="col"><b>${esc(j.title)}</b><span class="t-sm mut">${esc(j.when)} · ${k(j.price)} / ${esc(j.unit)}</span></div></div>`; }
    else { const p = PEOPLE[g.pid]; body = `<div class="sum">${avatar(g.pid, 44)}<div class="col grow"><b>${esc(CAT[g.sid].name)} · ${esc(p.name)}</b><span class="t-sm mut">${esc(g.when)}${g.q ? ' · <span data-u="1">' + esc(g.q) + '</span>' : ''}</span></div></div>`; }
    const who = g.type === 'job' ? 'nhận việc này' : 'nhờ ' + lastWord(PEOPLE[g.pid].name);
    return `<div class="ov" data-a="gateClose"><div class="modal" role="dialog" aria-modal="true"><button class="icon-btn mx" data-a="gateClose" aria-label="Đóng">${ic('x', 18)}</button>
      <h2>${authed ? 'Tiếp tục trong app để ' + who : 'Đăng nhập để ' + who}</h2>
      <p class="mut">${authed ? 'Bạn đã đăng nhập. Mở app, Nhờ Tí gửi yêu cầu này đi ngay.' : 'Yêu cầu của bạn được giữ lại. Đăng nhập hoặc tạo tài khoản xong, app gửi đi ngay, không phải gõ lại.'}</p>${body}
      <button class="btn lime lg" data-a="gateGo" style="justify-content:space-between;padding:0 22px">${authed ? 'Mở app và gửi' : 'Đăng nhập hoặc tạo tài khoản'} ${ic('arrow', 20)}</button>
      <button class="btn ghost" data-a="gateClose" style="margin-top:8px">Để sau</button><p class="t-xs mut center" style="margin:12px 0 0">Bản demo sẽ mở app trong khung điện thoại.</p></div></div>`;
  }

  /* ---------- vẽ và điều hướng ---------- */
  function parse() { const h = location.hash.slice(1) || '/explore'; const [path, qs] = h.split('?'); const parts = path.split('/').filter(Boolean); return { name: parts[0] || 'explore', id: parts[1] || '', q: Object.fromEntries(new URLSearchParams(qs || '')) }; }
  function render(keepScroll) {
    const r = parse(); const y = window.scrollY;
    root.innerHTML = (r.name === 'u' ? pageProfile(r.id, r.q) : pageExplore()) + '<div id="gate">' + gateHtml() + '</div><div id="tst"></div>';
    xlateTree(root); document.documentElement.lang = isEN() ? 'en' : 'vi';
    if (keepScroll) window.scrollTo(0, y);
  }
  function renderList() { const l = document.getElementById('list'); if (!l) return; l.innerHTML = listHtml(); xlateTree(l); const c = document.getElementById('cnt'); if (c) { c.textContent = countLine() + ' ' + (W.tab === 'jobs' ? 'việc' : 'người') + ' quanh Dịch Vọng Hậu'; xlateTree(c.parentNode); } }
  function toast(t) { const el = document.getElementById('tst'); if (!el) return; el.innerHTML = `<div class="toast">${esc(t)}</div>`; xlateTree(el); clearTimeout(toast.t); toast.t = setTimeout(() => { el.innerHTML = ''; }, 2200); }
  function savePrefs() {
    try { localStorage.setItem('nhoti-web-prefs', JSON.stringify({ lang: S.lang, region: S.region })); } catch (e) { }
    try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.v === 1) { x.lang = S.lang; if (x.region !== S.region) { x.region = S.region; if (x.me) x.me.bank = null; } localStorage.setItem(KEY, JSON.stringify(x)); } } catch (e) { }
    enCache.clear();
  }
  function handoff(h) { h.t = Date.now(); try { localStorage.setItem('nhoti-handoff', JSON.stringify(h)); } catch (e) { } location.href = 'index.html#/' + (S && S.authed ? 'home' : 'welcome'); }

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-a]'); if (!t) return; const a = t.dataset.a, v = t.dataset.v;
    if (t.tagName === 'INPUT' || t.tagName === 'SELECT') return;
    if (t.classList.contains('ov') && e.target !== t) return;
    if (a === 'lang') { S.lang = isEN() ? 'vi' : 'en'; savePrefs(); render(true); }
    else if (a === 'region') { S.region = isUS() ? 'VN' : 'US'; savePrefs(); render(true); }
    else if (a === 'svc') { W.svc = v; render(true); }
    else if (a === 'tab') { W.tab = v; render(true); }
    else if (a === 'pfsvc') { W.pf.sid = v; render(true); }
    else if (a === 'pfwhen') { W.pf.when = v; render(true); }
    else if (a === 'gotoReq') { const el = document.getElementById('req'); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); const rq = document.getElementById('rq'); if (rq) setTimeout(() => rq.focus({ preventScroll: true }), 400); } }
    else if (a === 'copy') { const u = location.href.split('#')[0] + '#/u/' + v; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toast('Đã sao chép link'), () => toast('Link: nhoti.vn/' + v)); }
    else if (a === 'ask') { const r = parse(); const id = SLUG[r.id]; W.gate = { type: 'req', pid: id, sid: W.pf.sid, q: W.pf.text.trim(), when: W.pf.when }; render(true); }
    else if (a === 'job') { W.gate = { type: 'job', id: v }; render(true); }
    else if (a === 'gateClose') { W.gate = null; render(true); }
    else if (a === 'gateGo') { const g = W.gate; handoff(g.type === 'job' ? { type: 'job', id: g.id } : { type: 'req', pid: g.pid, sid: g.sid, q: g.q, when: g.when }); }
  });
  document.addEventListener('change', e => { const t = e.target; if (!t.dataset || !t.dataset.a) return;
    if (t.dataset.a === 'ready') { W.ready = t.checked; render(true); } else if (t.dataset.a === 'verified') { W.verified = t.checked; render(true); } else if (t.dataset.a === 'sort') { W.sort = t.value; render(true); } });
  document.addEventListener('input', e => { const t = e.target;
    if (t.id === 'q') { W.q = t.value; renderList(); } else if (t.dataset && t.dataset.in === 'text') W.pf.text = t.value; });
  document.addEventListener('submit', e => { e.preventDefault(); if (e.target.dataset.form === 'search') { const i = document.getElementById('q'); if (i) i.blur(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && W.gate) { W.gate = null; render(true); } });
  window.addEventListener('hashchange', () => { W.gate = null; render(false); window.scrollTo(0, 0); });
  if (!location.hash) location.replace('#/explore');
  render(false);
  window.__web = { W, S: () => S };
})();
