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
    // Gom khóa theo 2 chữ đầu, dài xếp trước. Nhanh hơn hẳn một biểu thức chính quy gộp ~2.000 câu (từng làm máy đứng vài giây).
    enRe = new Map();
    Array.from(new Set(Object.keys(enMap))).sort((a, b) => b.length - a.length).forEach(x => { const h = x.slice(0, 2); if (!enRe.has(h)) enRe.set(h, []); enRe.get(h).push(x); });
  }
  const isL = ch => !!ch && /\p{L}/u.test(ch);
  function enReplace(t, fn) {
    const low = t.toLowerCase(); if (low.length !== t.length) return t;
    let out = '', i = 0;
    while (i < t.length) {
      const L = enRe.get(low.substr(i, 2)) || enRe.get(low[i]); let hit = '';
      if (L) { const mid = i > 0 && isL(t[i - 1]); for (const x of L) if (low.startsWith(x, i) && !(mid && isL(x[0])) && !(isL(x[x.length - 1]) && isL(t[i + x.length]))) { hit = x; break; } }
      if (hit) { out += fn(t.substr(i, hit.length)); i += hit.length; } else out += t[i++];
    }
    return out;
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
    if (isEN() && /\p{L}/u.test(t)) { (window.NHOTI_EN_RULES || []).forEach(([re, to]) => { r = r.replace(re, to); }); if (!enRe) enInit(); r = enReplace(r, m => { if (enExact[m] !== undefined) return enExact[m]; const v = enMap[m.toLowerCase()]; return v === undefined ? m : enCase(m, v); }); (window.NHOTI_EN_POST || []).forEach(([re, to]) => { r = r.replace(re, to); }); }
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
  // Trang của chính người đang đăng nhập trên máy này, lấy từ dữ liệu app
  const slugBase = n => norm(n).trim().replace(/[^a-z0-9]+/g, '');
  const slugOf = id => id === 'me' ? (() => { const b = slugBase(PEOPLE.me.name) || 'toi'; return Object.keys(PEOPLE).some(x => x !== 'me' && !PEOPLE[x].hirer && slugBase(PEOPLE[x].name) === b) ? b + '2' : b; })() : slugBase(PEOPLE[id].name);
  if (S && S.authed && S.me && S.me.name && (S.me.services || []).length) {
    const m = S.me;
    PEOPLE.me = { name: m.name, color: '#C8F43C', photo: m.photo || '', verified: !!(m.idv && m.idv.st === 'ok'), premium: !!m.premium, star: 4.8, reviews: 9, connects: 9, reply: '~5 phút', dist: 0, status: m.working ? 'ready' : 'off', tag: m.tag || '', intro: m.intro || '', area: 'Cầu Giấy, Hà Nội', radius: 5, social: m.social || {}, services: m.services, mine: true };
  }
  const SLUG = {}; Object.keys(PEOPLE).forEach(id => { if (!PEOPLE[id].hirer) SLUG[slugOf(id)] = id; });
  const blocked = () => (S && S.blocked) || [];
  const workers = () => Object.entries(PEOPLE).filter(([id, p]) => !p.hirer && !blocked().includes(id) && p.status !== 'off').map(([id, p]) => ({ id, p }));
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
    if (q) { const ms = matchSvcs(q) || []; const nq = norm(q).trim(); L = L.filter(({ p }) => ms.some(s => p.services.some(x => x.s === s)) || norm(p.name).includes(nq) || norm(p.intro).includes(nq) || norm(p.tag).includes(nq)); }
    if (W.svc) L = L.filter(({ p }) => p.services.some(x => x.s === W.svc));
    const rd = x => x.p.status === 'ready' ? 0 : 1;
    return L.sort((a, b) => rd(a) - rd(b) || (b.p.premium ? 1 : 0) - (a.p.premium ? 1 : 0) || b.p.reviews - a.p.reviews);
  }

  /* ---------- khung chung ---------- */
  const LOGO = '<span class="logo-mark"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0b0b0c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>';
  function header(withSearch) {
    return `<header class="hd"><div class="hd-in">
      <a class="logo" href="#/explore" aria-label="Nhờ Tí">${LOGO}<span>nhờ tí</span></a>
      <a class="hd-ex" href="#/explore">${ic('globe', 18)}<span>Khám phá</span></a>
      ${withSearch ? `<form class="hd-s" data-form="search" role="search">${ic('search', 16)}<input id="q" type="search" autocomplete="off" placeholder="Tìm việc cần thuê, vd: khiêng tủ" value="${esc(W.q)}" aria-label="Tìm"></form>` : ''}
      <span class="grow"></span>
      <button class="hd-i" data-a="region" title="Khu vực" aria-label="Khu vực">${isUS() ? '$' : '₫'}</button>
      <button class="hd-i" data-a="lang" aria-label="Ngôn ngữ">${isEN() ? 'EN' : 'VI'}</button>
      ${S && S.authed ? '<a class="hd-lg" href="index.html#/home">Mở app</a>' : '<a class="hd-lg" href="index.html#/welcome">Đăng nhập</a><a class="hd-su" href="index.html#/welcome">Đăng ký</a>'}
    </div></header>`;
  }
  function footer() {
    return `<footer class="ft"><div class="ft-in"><span><b>nhờ tí</b> · nhoti.vn</span><span>Có việc nhỏ cần làm ngay? <a href="index.html#/welcome" style="color:var(--lime);font-weight:600">Đăng việc trong app</a> · Trả tiền trực tiếp cho người làm, Nhờ Tí không giữ tiền.</span><span class="t-xs">Bản demo bấm thử, dữ liệu mẫu.</span></div></footer>`;
  }
  const banner = p => `<div class="bn" style="--c:${p.color}"><span>${p.services.slice(0, 4).map(x => `<i class="emo">${CAT[x.s].icon}</i>`).join('')}</span></div>`;
  const avatar2 = (p, size) => `<span class="av2" style="width:${size}px;height:${size}px;background:${p.color};font-size:${Math.round(size * 0.42)}px">${p.photo ? `<img src="${p.photo}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">` : esc(lastWord(p.name).charAt(0))}</span>`;
  const rateTxt = p => `${starIc(13)}<b>${star(p.star)}</b><span class="mut">· ${p.reviews}</span>`;
  const stTag = p => p.status === 'ready' ? '<span class="tag on"><i class="dot"></i>Đang rảnh</span>' : '<span class="tag"><i class="dot hollow"></i>Online 20 phút trước</span>';

  /* ---------- Khám phá ---------- */
  function workerCard({ id, p }) {
    const slug = slugOf(id);
    return `<a class="wc" href="#/u/${slug}">
      ${banner(p)}
      <div class="wc-top">${avatar2(p, 112)}<span class="wc-ic">${p.services.slice(0, 2).map(x => `<i class="emo">${CAT[x.s].icon}</i>`).join('')}</span></div>
      <div class="wc-body"><h3 class="nm">${esc(p.name)}${p.verified ? vbadge(18) : ''}${p.premium ? prem(18) : ''}</h3>
        <div class="row gap8 wrap-r">${stTag(p)}<span class="rate">${rateTxt(p)}</span></div>
        <p class="bio"${p.mine ? ' data-u="1"' : ''}>${esc(p.tag)}</p>
        <span class="lnk">${LOGO}nhoti.vn/${slug}</span></div></a>`;
  }
  const emptyHtml = (t, s) => `<div class="empty"><span class="emo" style="font-size:36px">🔍</span><b>${t}</b><span class="mut">${s}</span><a class="btn lime sm" href="index.html#/welcome">Đăng việc trong app</a></div>`;
  function listHtml() {
    const L = filtered();
    return L.length ? `<div class="grid">${L.map(workerCard).join('')}</div>` : emptyHtml('Chưa có ai khớp tìm kiếm này', 'Thử từ khác, hoặc đăng việc trong app để người làm tìm đến bạn.');
  }
  function pageExplore() {
    document.title = isEN() ? 'Explore · Nhờ Tí' : 'Khám phá · Nhờ Tí';
    return `${header(true)}<main>
      <nav class="ctabs" aria-label="Danh mục">${[{ id: '', name: 'Tất cả', icon: '▦' }].concat(D.catalog).map(c => `<button class="ct${W.svc === c.id ? ' on' : ''}" data-a="svc" data-v="${c.id}"><span class="emo">${c.icon}</span><span class="ct-n">${esc(c.name)}</span></button>`).join('')}</nav>
      <section class="page"><div id="list">${listHtml()}</div></section></main>${footer()}`;
  }

  /* ---------- Hồ sơ công khai ---------- */
  function similarHtml(id) {
    const me = PEOPLE[id]; const mine = new Set(me.services.map(x => x.s));
    const list = workers().filter(w => w.id !== id).map(w => ({ w, n: w.p.services.filter(x => mine.has(x.s)).length })).sort((a, b) => b.n - a.n || b.w.p.star - a.w.p.star).slice(0, 6);
    return `<section class="sim"><h2 class="nm sm">Hồ sơ tương tự</h2><div class="sim-g">${list.map(({ w }) => `<a class="sim-c" href="#/u/${slugOf(w.id)}">${avatar2(w.p, 48)}<span class="col"><b>${esc(w.p.name)}</b><span class="mut">@${slugOf(w.id)}</span></span></a>`).join('')}</div></section>`;
  }
  function pageProfile(slug, q) {
    const id = SLUG[slug]; if (!id || blocked().includes(id)) return pageNotFound();
    const p = PEOPLE[id]; const sid0 = q.s && p.services.some(x => x.s === q.s) ? q.s : p.services[0].s;
    if (!W.pf.sid || W.pfId !== id) { W.pf = { sid: sid0, text: '', when: 'Ngay bây giờ' }; W.pfId = id; W.ptab = 'jobs'; }
    document.title = p.name + ' · Nhờ Tí';
    const MODE = { off: ['Tại chỗ', 'pin'], on: ['Online', 'globe'], both: ['Tại chỗ và online', 'globe'] };
    const SOC = { facebook: ['Facebook', 'f', 'facebook.com/'], instagram: ['Instagram', 'ig', 'instagram.com/'], tiktok: ['TikTok', 'tt', 'tiktok.com/'], zalo: ['Zalo', 'Z', ''], web: ['Website', 'www', ''] };
    const soc = Object.entries(p.social || {});
    const hasOn = p.services.some(x => CAT[x.s].mode !== 'off'), hasOff = p.services.some(x => CAT[x.s].mode !== 'on');
    const tab = W.ptab || 'jobs';
    const jobs = `<section class="blk"><h2 class="nm sm">Việc nhận <span class="mut">· ${p.services.length}</span></h2><div class="tiles">${p.services.map(x => { const m = MODE[CAT[x.s].mode]; return `<button class="tile" data-a="openReq" data-v="${x.s}"><span class="emo t-ic">${CAT[x.s].icon}</span><b class="t-n">${esc(CAT[x.s].name)}</b>${x.note ? `<span class="t-note">${esc(x.note)}</span>` : ''}<span class="mode ${CAT[x.s].mode}">${ic(m[1], 12)}${m[0]}</span><span class="t-p">${x.prices.map(y => `<span><b>${k(y[0])}</b><small> / ${esc(y[1])}</small></span>`).join('')}</span><span class="t-go">Nhờ ${ic('arrow', 14)}</span></button>`; }).join('')}</div></section>`;
    const area = `<section class="blk"><h2 class="nm sm">Khu vực và hình thức</h2><div class="kvs"><div>${ic('pin', 18)}<span><b>${esc(p.area)}</b>${p.radius ? `<span class="mut"> · nhận trong bán kính ${isUS() ? Math.round(p.radius * 0.621) + ' mi' : p.radius + ' km'}</span>` : ''}</span></div>
      ${hasOff ? `<div>${ic('pin', 18)}<span><b>Tại chỗ:</b> <span class="mut">người làm đến tận nơi</span></span></div>` : ''}
      ${hasOn ? `<div>${ic('globe', 18)}<span><b>Online:</b> <span class="mut">làm từ xa, nhận từ mọi nơi</span></span></div>` : ''}
      <div>${ic('clock', 18)}<span><b>Phản hồi:</b> <span class="mut">${esc(p.reply)}</span></span></div></div></section>`;
    const socs = `<section class="blk"><h2 class="nm sm">Mạng xã hội</h2>${soc.length ? `<div class="socs">${soc.map(([key, val]) => { const m = SOC[key]; return `<button class="soc" data-a="soc" title="Link mẫu"><span class="soc-i">${m[1]}</span><span class="col" style="text-align:left;min-width:0"><b>${m[0]}</b><span class="t-xs mut" data-u="1">${esc(m[2] + val)}</span></span></button>`; }).join('')}</div>` : '<p class="mut">Chưa thêm mạng xã hội.</p>'}</section>`;
    const body = tab === 'area' ? area : tab === 'soc' ? socs : jobs;
    const slugv = slug;
    return `${header(false)}<main class="pfw">
      <aside class="pc">${banner(p)}<div class="pc-top">${avatar2(p, 156)}</div>
        <div class="pc-body"><div class="row gap8 wrap-r"><h1 class="nm">${esc(p.name)}</h1>${p.verified ? vbadge(26) : ''}${p.premium ? prem(26) : ''}</div>
          <div class="row gap8 wrap-r" style="margin:10px 0 14px">${p.status === 'ready' ? '<span class="tag solid"><i class="dot"></i>Đang rảnh</span>' : p.status === 'off' ? '<span class="tag solid">Tạm nghỉ</span>' : '<span class="tag solid">Online 20 phút trước</span>'}<span class="vsep"></span><span class="row gap6 t-sm">${ic('pin', 15)}${esc(p.area)}</span></div>
          ${p.tag ? `<p class="bio-l"${p.mine ? ' data-u="1"' : ''}>${esc(p.tag)}</p>` : ''}
          ${p.intro ? `<p class="t-sm mut" style="margin:6px 0 0"${p.mine ? ' data-u="1"' : ''}>${esc(p.intro)}</p>` : p.mine ? '<p class="t-sm mut" style="margin:6px 0 0">Thêm phần giới thiệu để người ta dễ chọn bạn hơn.</p>' : ''}
          <div class="row gap6 t-sm" style="margin:14px 0">${rateTxt(p)}</div>
          ${soc.length ? `<div class="sicons">${soc.map(([key]) => `<button class="si" data-a="soc" aria-label="${SOC[key][0]}">${SOC[key][1]}</button>`).join('')}</div>` : ''}
          <div class="lnk big">${LOGO}<span class="grow">nhoti.vn/${slugv}</span><button class="icon-btn" data-a="copy" data-v="${slugv}" aria-label="Sao chép link">${ic('copy', 16)}</button></div>
          ${p.mine ? '<a class="btn lime lg" href="index.html#/edit" style="margin-top:14px">Sửa hồ sơ trong app</a><p class="t-xs mut center" style="margin:10px 0 0">Đây là trang của bạn. Người khác sẽ thấy nút Nhờ ở đây.</p>' : `<button class="btn lime lg" data-a="openReq" data-v="${W.pf.sid}" style="margin-top:14px">Nhờ ${esc(lastWord(p.name))} ngay ${ic('arrow', 20)}</button>`}</div></aside>
      <section class="pp"><nav class="ptabs">${[['jobs', 'Việc nhận'], ['area', 'Khu vực'], ['soc', 'Mạng xã hội']].map(([t, l]) => `<button class="${tab === t ? 'on' : ''}" data-a="ptab" data-v="${t}">${l}</button>`).join('')}</nav>${body}</section></main>
      ${similarHtml(id)}
      <div class="mbar">${p.mine ? '<a class="btn lime lg" href="index.html#/edit">Sửa hồ sơ trong app</a>' : `<button class="btn lime lg" data-a="openReq" data-v="${W.pf.sid}">Nhờ ${esc(lastWord(p.name))} ngay ${ic('arrow', 20)}</button>`}</div>${footer()}`;
  }
  function pageNotFound() { return `${header(false)}<main class="page"><div class="empty" style="margin:80px 0"><span class="emo" style="font-size:40px">🤷</span><b>Không tìm thấy trang này</b><span class="mut">Link có thể đã đổi hoặc người này đã tắt nhận việc.</span><a class="btn lime sm" href="#/explore">Về trang Khám phá</a></div></main>${footer()}`; }

  /* ---------- hộp thoại gửi lời nhờ và đăng nhập ---------- */
  function reqHtml() {
    const r = parse(); const id = SLUG[r.id]; if (!id) return '';
    const p = PEOPLE[id]; const sid = W.pf.sid; const sv = p.services.find(x => x.s === sid) || p.services[0];
    return `<div class="ov" data-a="reqClose"><div class="modal wide" role="dialog" aria-modal="true"><button class="icon-btn mx" data-a="reqClose" aria-label="Đóng">${ic('x', 18)}</button>
      <div class="row gap12" style="margin-bottom:6px">${avatar2(p, 48)}<div class="col"><h2 style="font-size:20px">Gửi lời nhờ cho ${esc(lastWord(p.name))}</h2><span class="t-sm mut">${esc(p.name)}</span></div></div>
      <label class="lbl">Bạn cần gì?</label><div class="chips">${p.services.map(x => `<button class="chip pick${x.s === sid ? ' on' : ''}" data-a="pfsvc" data-v="${x.s}"><span class="emo">${CAT[x.s].icon}</span>${esc(CAT[x.s].name)}</button>`).join('')}</div>
      <label class="lbl" for="rq">Mô tả việc</label><textarea id="rq" rows="3" placeholder="Vd: Khiêng tủ 2 cánh lên tầng 3, không có thang máy" data-in="text">${esc(W.pf.text)}</textarea>
      <label class="lbl">Khi nào</label><div class="chips">${WHEN.map(w => `<button class="chip pick${W.pf.when === w ? ' on' : ''}" data-a="pfwhen" data-v="${w}">${w}</button>`).join('')}</div>
      <div class="quote"><span class="mut t-sm">Giá của ${esc(lastWord(p.name))}</span><span class="b" style="font-size:18px">${sv.prices.map(y => k(y[0]) + ' / ' + esc(y[1])).join(' · ')}</span></div>
      <button class="btn lime lg" data-a="ask" style="justify-content:space-between;padding:0 22px">Nhờ ${esc(lastWord(p.name))} ngay ${ic('arrow', 20)}</button>
      <ul class="notes"><li>${ic('check', 15)} Người làm xác nhận trước, bạn chưa mất gì.</li><li>${ic('cash', 15)} Trả trực tiếp cho người làm sau khi xong. Nhờ Tí không giữ tiền.</li></ul></div></div>`;
  }
  function gateHtml() {
    if (W.modal) return reqHtml();
    const g = W.gate; if (!g) return '';
    const authed = !!(S && S.authed);
    let body;
    if (g.type === 'job') { const j = D.jobs.find(x => x.id === g.id); body = `<div class="sum"><span class="ico emo">${CAT[j.s].icon}</span><div class="col"><b>${esc(j.title)}</b><span class="t-sm mut">${esc(j.when)} · ${k(j.price)} / ${esc(j.unit)}</span></div></div>`; }
    else { const p = PEOPLE[g.pid]; body = `<div class="sum">${avatar2(p, 44)}<div class="col grow"><b>${esc(CAT[g.sid].name)} · ${esc(p.name)}</b><span class="t-sm mut">${esc(g.when)}${g.q ? ' · <span data-u="1">' + esc(g.q) + '</span>' : ''}</span></div></div>`; }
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
  function renderList() { const l = document.getElementById('list'); if (!l) return; l.innerHTML = listHtml(); xlateTree(l) }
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
    else if (a === 'pfsvc') { W.pf.sid = v; render(true); }
    else if (a === 'pfwhen') { W.pf.when = v; render(true); }
    else if (a === 'soc') toast('Link mạng xã hội mẫu, chưa mở được');
    else if (a === 'openReq') { const pp = PEOPLE[SLUG[parse().id]]; if (pp && pp.mine) { toast('Đây là trang của bạn, người khác bấm mới gửi được'); return; } if (v) W.pf.sid = v; W.modal = true; render(true); setTimeout(() => { const rq = document.getElementById('rq'); if (rq) rq.focus({ preventScroll: true }); }, 60); }
    else if (a === 'reqClose') { W.modal = false; render(true); }
    else if (a === 'ptab') { W.ptab = v; render(true); }
    else if (a === 'copy') { const u = location.href.split('#')[0] + '#/u/' + v; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toast('Đã sao chép link'), () => toast('Link: nhoti.vn/' + v)); }
    else if (a === 'ask') { const r = parse(); const id = SLUG[r.id]; W.gate = { type: 'req', pid: id, sid: W.pf.sid, q: W.pf.text.trim(), when: W.pf.when }; W.modal = false; render(true); }
    else if (a === 'gateClose') { W.gate = null; render(true); }
    else if (a === 'gateGo') { const g = W.gate; handoff(g.type === 'job' ? { type: 'job', id: g.id } : { type: 'req', pid: g.pid, sid: g.sid, q: g.q, when: g.when }); }
  });
  document.addEventListener('input', e => { const t = e.target;
    if (t.id === 'q') { W.q = t.value; renderList(); } else if (t.dataset && t.dataset.in === 'text') W.pf.text = t.value; });
  document.addEventListener('submit', e => { e.preventDefault(); if (e.target.dataset.form === 'search') { const i = document.getElementById('q'); if (i) i.blur(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && (W.gate || W.modal)) { W.gate = null; W.modal = false; render(true); } });
  window.addEventListener('hashchange', () => { W.gate = null; W.modal = false; render(false); window.scrollTo(0, 0); });
  if (!location.hash) location.replace('#/explore');
  render(false);
  window.__web = { W, S: () => S };
})();
