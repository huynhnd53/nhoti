/* Nhờ Tí – bản demo bấm thử. Dữ liệu cố định trong data.js, trạng thái lưu trong máy (localStorage). */
(function () {
  'use strict';
  const D = window.NHOTI_DATA;
  const CAT = Object.fromEntries(D.catalog.map(c => [c.id, c]));
  const PEOPLE = D.people;
  const KEY = 'nhoti-demo-v1';
  const UNITS = ['giờ', 'chuyến', 'lần', 'căn', 'm²', 'kg', 'đơn', 'buổi', 'bữa', 'ngày', 'ca', 'mẫu', 'trang', 'ảnh', 'máy'];
  const AREA = 'Dịch Vọng Hậu';
  const VERSION = '1.17 · 31/12';
  const view = document.getElementById('view');
  const layer = document.getElementById('layer');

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
  function applyLang() { enCache.clear(); document.documentElement.lang = isEN() ? 'en' : 'vi'; document.title = 'Nhờ Tí'; }
  const norm = s => (' ' + String(s || '') + ' ').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const hhmm = (t) => { const d = t ? new Date(t) : new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const km = d => d === 0 ? 'online' : isUS() ? (d * 0.621).toLocaleString(loc(), { maximumFractionDigits: 1 }) + ' mi' : d.toLocaleString(loc()) + ' km';
  const star = n => n.toLocaleString(loc(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const upperNoMark = s => norm(s).trim().toUpperCase();
  const clone = o => JSON.parse(JSON.stringify(o));
  const cleanQ = q => String(q || '').trim().replace(/^(i need|i want|i'm looking for|looking for|need|find me|find|hire|get)( a| an| some| someone to| someone for| help with)?\s+/i, '').replace(/^(mình |tôi |em |anh |chị )?(đang |muốn )?(cần|tìm|nhờ|thuê|kiếm)( người| ai| bạn| thợ)?( để| giúp| đến| tới)?\s+/i, '').trim() || String(q || '').trim();
  const lastWord = s => String(s || '?').trim().split(/\s+/).pop();

  /* ---------- biểu tượng ---------- */
  const PATHS = {
    back: '<path d="M15 5l-7 7 7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    history: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5"/><path d="M3.5 3.5v5h5"/><path d="M12 7.5V12l3 2"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15 9l-2 5-4 1 2-5z"/>',
    clip: '<rect x="5" y="5.5" width="14" height="15.5" rx="3.6"/><path d="M9.2 3.8h5.6v3.4H9.2z"/><path d="M8.8 13.6l2.3 2.3 4.2-4.5"/>',
    person: '<circle cx="12" cy="8" r="3.9"/><path d="M4.8 19.6c1.4-3.6 4-5.4 7.2-5.4s5.8 1.8 7.2 5.4z"/>',
    bag: '<rect x="3.5" y="7" width="17" height="12.5" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"/><path d="M3.5 12.5h17"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    note: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h5"/>', bolt: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
    warn: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17.5v.3"/>', chevR: '<path d="M9 6l6 6-6 6"/>', chevD: '<path d="M6 9l6 6 6-6"/>', chevU: '<path d="M6 15l6-6 6 6"/>',
    share: '<path d="M12 4v11M7 9l5-5 5 5"/><path d="M5 14v5h14v-5"/>', eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', card: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
    logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 8l-4 4 4 4M6 12h10"/>', refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M20 16l-5-5-8 8.5"/>',
    shield: '<path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>', crown: '<path d="M4 18h16M5 15l-1-9 5 4 3-6 3 6 5-4-1 9z"/>',
    cash: '<rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.5"/>', chat: '<path d="M5 18.5l-1.5 3 4-1.5A9 9 0 1 0 3 12c0 2.4.8 4.6 2 6.5z"/>',
    more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
    trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.2"/>', gift: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7s-1.5-4-4-4-2.5 4 4 4zm0 0s1.5-4 4-4 2.5 4-4 4z"/>'
  };
  function ic(n, size, o) {
    o = o || {};
    return `<svg width="${size || 20}" height="${size || 20}" viewBox="0 0 24 24" fill="${o.fill || 'none'}" stroke="${o.stroke || 'currentColor'}" stroke-width="${o.sw || 2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${o.style ? ` style="${o.style}"` : ''}>${PATHS[n]}</svg>`;
  }
  const starIc = (size, fill) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill || '#121212'}" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9z"/></svg>`;
  const vbadge = (size) => `<svg class="vbadge" role="img" aria-label="Đã xác minh" width="${size || 16}" height="${size || 16}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#121212"/><path d="M8 12.5l2.6 2.5L16 9.5" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const premium = (size) => `<span title="Gói trả phí" style="display:inline-flex;width:${size || 18}px;height:${size || 18}px;border-radius:99px;background:#121212;align-items:center;justify-content:center">${starIc((size || 18) * 0.6, '#C8F43C')}</span>`;
  const googleG = '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';

  /* ---------- trạng thái ---------- */
  let S, ui = {}, ctx;
  const typing = {};
  function myServices() { return S.me.services; }
  function seedConvos() {
    const t = Date.now();
    const M = (f, x, k, extra) => Object.assign({ f, x, k, t: hhmm() }, extra || {});
    return [
      { id: 'c1', role: 'B', pid: 'a1', s: 'khieng', title: 'Khiêng tủ gỗ 3 cánh xuống tầng 1', desc: 'Tủ gỗ 3 cánh, từ tầng 3 xuống tầng 1, không có thang máy. Cần 2 người.', units: [[150000, 'chuyến'], [80000, 'giờ']], ui: 0, qty: 1, when: 'Ngay bây giờ', place: 'Dịch Vọng · cách 0,8 km', addr: 'Số 12, ngõ 68 Dịch Vọng Hậu', st: 'incoming', deadline: t + 13 * 60000, t: t - 60000,
        msgs: [M('sys', 'Chị Mai gửi lời nhờ'), M('them', 'Mình cần khiêng tủ 2 người ngay bây giờ, 150k nhé. Bạn tới được không?')] },
      { id: 'c2', role: 'A', pid: 'b2', s: 'khieng', title: 'Khiêng tủ lên tầng 3', desc: 'Tủ quần áo 2 cánh lên tầng 3.', units: [[150000, 'chuyến']], ui: 0, qty: 1, when: 'Hôm nay, 21:20', place: AREA, addr: 'Nhà bạn · ' + AREA, st: 'reported', t: t - 120000,
        msgs: [M('sys', 'Đã chốt đơn · 150.000đ'), M('them', 'Mình đang đến, 10 phút nữa nhé.'), M('me', 'Ok bạn, nhà ở tầng 3, không có thang máy nhé.'), M('sys', 'Quốc Bảo bắt đầu làm'), M('them', 'Mình xong rồi nha, bạn kiểm tra giúp mình.'), M('them', '', 'pay')] },
      { id: 'c3', role: 'B', pid: 'a2', s: 'muaho', title: 'Mua hộ', desc: '6 cơm gà', buy: { items: [{ n: 'cơm gà', q: 6 }], shop: 'Quán đầu ngõ', km: 11, max: 250000, real: 240000, got: true }, units: [[60000, 'đơn']], ui: 0, qty: 1, when: 'Hôm nay, 18:30', place: 'Nghĩa Tân', addr: 'Số 5, ngõ 2 Nghĩa Tân', st: 'billSent', t: t - 300000,
        msgs: [M('sys', 'Đã chốt đơn · 60.000đ'), M('me', 'Mình mua xong rồi, đang mang tới.'), M('me', '', 'pay'), M('them', 'Mình chuyển rồi nhé, bạn kiểm tra giúp mình.'), M('them', '', 'bill')] },
      { id: 'c4', role: 'A', pid: 'b4', s: 'dondep', title: 'Dọn nhà 2 phòng trước khi có khách', desc: 'Lau sàn, dọn bếp, phòng khách.', units: [[90000, 'giờ'], [700000, 'căn']], ui: 0, qty: 3, when: 'Tối nay, 19:00', place: AREA, addr: 'Nhà bạn · ' + AREA, st: 'sent', deadline: t + 11 * 3600000 + 50 * 60000, t: t - 400000,
        msgs: [M('sys', 'Bạn đã gửi lời nhờ cho Lan Anh'), M('me', 'Chị dọn giúp em nhà 2 phòng tối nay được không ạ?')] },
      { id: 'c5', role: 'B', pid: 'a3', s: 'giatui', title: 'Giặt ủi 4kg quần áo', desc: 'Áo sơ mi cần ủi phẳng.', units: [[30000, 'kg']], ui: 0, qty: 4, when: 'Hôm nay', place: 'Quan Hoa', addr: 'Số 21 Quan Hoa', st: 'working', t: t - 900000,
        msgs: [M('sys', 'Đã chốt đơn · 120.000đ'), M('them', 'Cô để đồ ở bảo vệ nhé cháu.'), M('me', 'Dạ cháu lấy rồi ạ, chiều cháu mang trả.')] },
      { id: 'c6', role: 'A', pid: 'b7', s: 'thietke', title: 'Thiết kế banner quán', desc: 'Banner khai trương 2m x 1m.', units: [[100000, 'mẫu']], ui: 0, qty: 1, when: 'Hôm qua', place: 'Online', addr: 'Online', st: 'paid', reviewed: 5, t: t - 86400000,
        msgs: [M('sys', 'Đã chốt đơn · 100.000đ'), M('them', 'Mình gửi file rồi nhé.'), M('sys', 'Đã thanh toán · đơn hoàn thành')] },
      { id: 'c7', role: 'B', pid: 'a6', s: 'dondep', title: 'Dọn bếp sau tiệc', desc: '', units: [[80000, 'giờ']], ui: 0, qty: 2, when: 'Hôm qua', place: 'Mai Dịch', addr: 'Mai Dịch', st: 'paid', t: t - 90000000,
        msgs: [M('sys', 'Đã chốt đơn · 160.000đ'), M('them', 'Cảm ơn bạn nhiều nhé!'), M('sys', 'Đã nhận tiền · đơn hoàn thành')] }
    ];
  }
  function fresh() {
    return {
      v: 1, authed: false, seq: 100, cancels: 2, blocked: [], blockAfter: [], hist: [], taken: [], reports: [], lang: (S && S.lang) || undefined, region: (S && S.region) || undefined,
      me: { name: '', email: '', working: true, verifiedOnly: false, bank: null,
        services: [{ s: 'khieng', note: 'Có xe ba gác', prices: [[150000, 'chuyến'], [80000, 'giờ']] }, { s: 'dondep', note: '', prices: [[80000, 'giờ'], [600000, 'căn']] }] },
      convos: seedConvos(), myJobs: [], ctx: { mode: 'nguoi', q: '' }
    };
  }
  function load() { try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.v === 1) return x; } catch (e) { } return fresh(); }
  /* Chặn khi đang có đơn làm dở: ghi nhận, xong đơn mới chặn */
  const LIVE_ST = ['working', 'reported', 'billSent'];
  const liveWith = pid => S.convos.some(c => c.pid === pid && LIVE_ST.includes(c.st));
  const willBlock = pid => (S.blockAfter || []).includes(pid);
  function flushBlocks() {
    if (!S || !S.blockAfter || !S.blockAfter.length) return;
    S.blockAfter.filter(pid => !liveWith(pid)).forEach(pid => {
      S.blockAfter = S.blockAfter.filter(x => x !== pid); closeOpen(pid); if (!isBlocked(pid)) S.blocked.push(pid);
      setTimeout(() => toast('Đã chặn ' + person(pid).name, 'Đơn đã xong nên lệnh chặn có hiệu lực.', { emoji: '🚫' }), 900);
    });
  }
  // Lời nhờ còn chờ, chưa chốt: đóng luôn khi chặn
  function closeOpen(pid) {
    S.convos.filter(c => c.pid === pid).forEach(c => {
      const to = c.role === 'A' ? { sent: 'cancelled', accepted: 'cancelled', proposed: 'cancelled' }[c.st] : { incoming: 'declinedMe', applied: 'notChosen', accepted: 'cancelled', proposed: 'cancelled' }[c.st];
      if (to) { c.st = to; c.deadline = 0; }
    });
  }
  function save() { flushBlocks(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  S = load(); S.blocked = S.blocked || []; S.reports = S.reports || []; S.blockAfter = S.blockAfter || []; S.hist = S.hist || []; S.taken = S.taken || []; S.myJobs.forEach(j => { if (j.st === 'open') j.applicants = []; });
  { const nl = String(navigator.language || 'vi').toLowerCase(); let wp = {}; try { wp = JSON.parse(localStorage.getItem('nhoti-web-prefs') || '{}') || {}; } catch (e) { } if (!S.lang) S.lang = wp.lang || (nl.startsWith('vi') ? 'vi' : 'en'); if (!S.region) S.region = wp.region || (nl === 'en-us' ? 'US' : 'VN'); }
  ctx = S.ctx;
  const convo = id => S.convos.find(c => c.id === id);
  const person = pid => PEOPLE[pid] || { name: '?', color: '#eee', star: 5, reviews: 0 };
  const nid = p => p + (++S.seq);
  // Đơn mua hộ có c.buy = { items, shop, km, max: tiền món tối đa, real: tiền món thật, got: đã mua }
  const total = c => c.units[c.ui][0] * c.qty + (c.buy ? (c.buy.real || c.buy.max) : 0);
  const earned = c => c.role === 'B' && c.buy ? c.units[c.ui][0] * c.qty : total(c); // thu nhập không tính tiền món đã ứng
  const buyFee = kmv => { const f = 15000 + Math.max(0, kmv - 2) * 5000; return f; };
  const BUY_MAX = 300000; // người làm ứng tiền món nên có mức trần
  const itemsTxt = b => b.items.map(x => (x.q > 1 || !/^\d/.test(x.n) ? x.q + ' ' : '') + x.n).join(', ');
  // Tên hiển thị của đơn: mua hộ chỉ ghi số món, món cụ thể nằm ở danh sách bên dưới
  const ttl = o => o.buy ? 'Mua hộ · ' + o.buy.items.length + ' món' : o.title;
  // Danh sách món. max: rút gọn; tick: người làm bấm đánh dấu món đã lấy
  const buyList = (b, o = {}) => {
    const its = o.max && b.items.length > o.max ? b.items.slice(0, o.max - 1) : b.items, rest = b.items.length - its.length;
    return `<div class="blist">${its.map((x, i) => { const tag = o.tick ? 'button' : 'div'; return `<${tag} class="bl${o.tick && x.ok ? ' ok' : ''}"${o.tick ? ` data-a="tickItem" data-v="${o.tick}|${i}" aria-pressed="${!!x.ok}"` : ''}>${o.tick ? `<i>${x.ok ? ic('check', 14, { stroke: '#C8F43C', sw: 3 }) : ''}</i>` : ''}<b>${x.q}×</b><span${x.u ? ' data-u="1"' : ''}>${esc(x.n)}</span></${tag}>`; }).join('')}${rest ? `<div class="bl more">và ${rest} món nữa</div>` : ''}</div>`;
  };
  const shopTxt = b => b.shop || 'Quán nào gần cũng được';
  let prefill = null; // giữ dữ liệu khi mở form đăng từ màn khác
  const unitP = c => c.units[c.ui][0];
  const unitN = c => c.units[c.ui][1];
  const NR_MS = 10 * 60000;
  /* Hạn trả lời: việc cần ngay 15 phút, việc hẹn giờ 12 giờ */
  const isNowWhen = (w) => !w || /^(Ngay bây giờ|Cần ngay)/.test(w);
  const replyMs = (w) => isNowWhen(w) ? 15 * 60000 : 12 * 3600000;
  const isBlocked = pid => (S.blocked || []).includes(pid);
  function addMsg(c, f, x, kind) { c.msgs.push({ f, x, k: kind, t: hhmm() }); c.t = Date.now(); ui.toBottom = true; }

  /* ---------- điều hướng ---------- */
  let stack = [], pending = null;
  const AUTH = ['welcome', 'email', 'otp', 'name', 'forgot'];
  function parse() {
    const h = location.hash.slice(1) || '/home';
    const [path, qs] = h.split('?');
    const parts = path.split('/').filter(Boolean);
    return { h, name: parts[0] || 'home', id: parts[1] ? decodeURIComponent(parts[1]) : '', q: Object.fromEntries(new URLSearchParams(qs || '')) };
  }
  function go(h, mode) {
    pending = mode || 'push';
    if ('#' + h === location.hash) { onRoute(); return; }
    if (mode === 'replace' || mode === 'tab') location.replace('#' + h); else location.hash = h;
  }
  function back(fallback) { if (stack.length > 1) { pending = 'pop'; history.back(); } else go(fallback || '/home', 'replace'); }
  function onRoute() {
    const h = location.hash.slice(1) || '/home';
    const m = pending; pending = null; let anim;
    if (m === 'tab') { stack = [h]; anim = 'fade'; }
    else if (m === 'replace') { stack[Math.max(0, stack.length - 1)] = h; anim = 'fade'; }
    else if (m === 'pop' || (stack.length > 1 && stack[stack.length - 2] === h)) { if (stack.length > 1) stack.pop(); anim = 'back'; }
    else if (m === 'push') { stack.push(h); anim = 'fwd'; }
    else { const i = stack.lastIndexOf(h); if (i >= 0) { stack = stack.slice(0, i + 1); anim = 'back'; } else { stack.push(h); anim = 'fwd'; } }
    ui = {}; render(anim);
  }
  window.addEventListener('hashchange', () => { onRoute(); try { if (S && S.authed && localStorage.getItem('nhoti-handoff')) setTimeout(consumeHandoff, 300); } catch (e) { } });

  /* ---------- vẽ ---------- */
  let cur = null;
  function build(r, anim) {
    const fn = SCR[r.name] || SCR.home;
    const el = document.createElement('div');
    el.className = 'scr' + (anim ? ' in-' + anim : '');
    el.innerHTML = fn(r) + sheetHtml(r);
    xlateTree(el);
    return el;
  }
  function render(anim) {
    let r = parse();
    if (!S.authed && /[?&]auto=1/.test(location.search)) { S.me.name = S.me.name || 'Minh'; S.me.email = S.me.email || 'ban@gmail.com'; S.authed = true; save(); }
    if (!S.authed && !AUTH.includes(r.name)) { pending = 'tab'; location.replace('#/welcome'); return; }
    if (S.authed && AUTH.includes(r.name) && r.name !== 'forgot') { pending = 'tab'; location.replace('#/home'); return; }
    cur = r;
    const el = build(r, anim);
    view.replaceChildren(el);
    after(r, anim);
    if (anim && SCR[r.name] && SCR[r.name].focus && window.innerWidth >= 560) { const f = el.querySelector(SCR[r.name].focus); if (f) setTimeout(() => f.focus(), 280); }
    if (anim && r.name === 'chat') { const c = convo(r.id); if (c) arm(c); }
  }
  function after(r, anim) {
    const b = view.querySelector('.body');
    if (b && (ui.toBottom || (anim && r.name === 'chat'))) b.scrollTop = b.scrollHeight;
    ui.toBottom = false; ui.sheetAnim = false;
    tick();
  }
  // Vá phần thay đổi thay vì vẽ lại cả màn: giữ ô đang gõ, giữ vị trí cuộn
  function morph(a, b) {
    if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) { a.replaceWith(b); return; }
    if (a.nodeType === 3 || a.nodeType === 8) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    if (a.nodeType !== 1) return;
    for (const at of Array.from(a.attributes)) if (!b.hasAttribute(at.name)) a.removeAttribute(at.name);
    for (const at of Array.from(b.attributes)) if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value);
    const tag = a.tagName;
    if (tag === 'INPUT') { if (a.type === 'checkbox') a.checked = b.checked; else if (a !== document.activeElement && a.value !== b.value) a.value = b.value; return; }
    if (tag === 'TEXTAREA') { if (a !== document.activeElement && a.value !== b.value) a.value = b.value; return; }
    const ac = Array.from(a.childNodes), bc = Array.from(b.childNodes);
    for (let i = 0; i < bc.length; i++) { if (i < ac.length) morph(ac[i], bc[i]); else a.appendChild(bc[i]); }
    for (let i = bc.length; i < ac.length; i++) ac[i].remove();
    if (tag === 'SELECT' && a !== document.activeElement) a.value = b.value;
  }
  function refresh() {
    if (!cur || !view.firstChild) { render(null); return; }
    const el = build(cur, null);
    morph(view.firstChild, el);
    after(cur, null);
  }

  /* ---------- thông báo trong app ---------- */
  let toastTimer;
  function toast(title, text, opts) {
    opts = opts || {};
    clearTimeout(toastTimer);
    const icon = opts.pid ? av(opts.pid, 40) : `<span class="ico lime emo" style="width:40px;height:40px;font-size:20px">${opts.emoji || '🔔'}</span>`;
    layer.innerHTML = `<button class="toast" ${opts.go ? `data-go="${opts.go}"` : 'data-a="hideToast"'}>${icon}<span class="col grow gap4"><span class="b" style="font-size:14px">${esc(title)}</span>${text ? `<span class="t-xs ell" style="color:#3a3a37">${esc(text)}</span>` : ''}</span></button>`;
    xlateTree(layer);
    toastTimer = setTimeout(hideToast, opts.ms || 3600);
  }
  function hideToast() { const t = layer.querySelector('.toast'); if (t) { t.classList.add('hide'); setTimeout(() => { if (t.parentNode) t.remove(); }, 260); } }
  function notify(c, text) {
    if (cur && cur.name === 'chat' && cur.id === c.id) return;
    toast(person(c.pid).name, text, { pid: c.pid, go: '/chat/' + c.id });
  }

  /* ---------- hết giờ ---------- */
  function suggestIds(c) {
    const pr = providers(c.s).filter(x => x.id !== c.pid);
    return pr.filter(x => x.p.status === 'ready').concat(pr.filter(x => x.p.status !== 'ready')).slice(0, 3).map(x => x.id);
  }
  function expireCheck(quiet) {
    if (!S || !S.authed) return;
    const now = Date.now(); let ch = false;
    S.convos.forEach(c => {
      const A = c.role === 'A', n = person(c.pid).name;
      if (c.nr && !c.nrOver && c.nrDl && c.nrDl <= now && c.st === 'billSent') {
        c.nrOver = true; ch = true; c.t = now;
        if (!A && !quiet) toast('Chưa thấy tiền', 'Đã quá 10 phút. Bạn có thể nhắn hoặc khiếu nại.', { emoji: '⏰', go: '/chat/' + c.id });
      }
      if (!c.deadline || c.deadline > now) return;
      let msg = null, exp = null, sug = false, note = '';
      if (A && c.st === 'sent') { exp = 'them'; sug = true; msg = n + ' chưa trả lời · lời nhờ đã đóng'; note = 'Hết giờ. Có 3 người khác đang rảnh.'; }
      else if (A && c.st === 'proposed') { exp = 'me'; msg = 'Chốt đơn hết hạn vì bạn chưa đồng ý'; note = 'Chốt đơn của ' + n + ' đã hết hạn.'; }
      else if (!A && c.st === 'incoming') { exp = 'me'; msg = 'Hết giờ · bạn chưa trả lời, lời nhờ đã đóng'; note = 'Lời nhờ của ' + n + ' đã đóng.'; }
      else if (!A && c.st === 'applied') { exp = 'them'; msg = 'Hết giờ · ' + n + ' chưa chọn ai'; note = n + ' chưa chọn ai.'; }
      else if (!A && c.st === 'proposed') { exp = 'them'; msg = 'Chốt đơn hết hạn · ' + n + ' chưa đồng ý'; note = n + ' chưa đồng ý chốt.'; }
      if (!msg) return;
      c.st = 'expired'; c.exp = exp; c.deadline = 0; c.t = now; ch = true;
      sys(c, msg);
      if (sug) c.msgs.push({ f: 'sys', k: 'sug', ids: suggestIds(c), t: hhmm() });
      if (!quiet) notify(c, note);
    });
    S.myJobs.forEach(j => {
      if (j.st === 'open' && j.deadline && j.deadline <= now) {
        j.st = 'expired'; ch = true;
        if (!quiet) toast('Việc của bạn hết giờ', 'Chưa ai nhận. Bạn đăng lại nhé.', { emoji: '⏰', go: '/myjob/' + j.id });
      }
    });
    if (ch) { save(); if (cur) refresh(); }
  }

  /* ---------- đếm ngược ---------- */
  function tick() {
    view.querySelectorAll('[data-cd]').forEach(el => {
      const ms = +el.dataset.cd - Date.now();
      if (ms <= 0) { el.textContent = isEN() ? "time's up" : 'hết giờ'; return; }
      const m = Math.floor(ms / 60000), s = Math.floor(ms % 60000 / 1000);
      const h = Math.floor(m / 60);
      const mm = h ? (isEN() ? h + 'h ' + (m % 60) + 'm' : h + ' giờ ' + (m % 60) + ' phút') : m + ':' + String(s).padStart(2, '0');
      el.textContent = isEN() ? mm + ' left' : (el.hasAttribute('data-short') ? '' : 'còn ') + mm;
    });
    view.querySelectorAll('[data-ring]').forEach(el => { const c = +el.dataset.c; el.setAttribute('stroke-dashoffset', c * (1 - Math.max(0, Math.min(1, (+el.dataset.ring - Date.now()) / ((+el.dataset.ring - Date.now()) > 900000 ? 43200000 : 900000))))); });
    view.querySelectorAll('[data-rs]').forEach(el => {
      const ms = +el.dataset.rs - Date.now();
      el.textContent = ms > 0 ? (isEN() ? 'Resend code in 0:' : 'Gửi lại mã sau 0:') + String(Math.ceil(ms / 1000)).padStart(2, '0') : '';
      const btn = view.querySelector('[data-a="resend"]'); if (btn) btn.style.display = ms > 0 ? 'none' : '';
    });
  }
  setInterval(tick, 1000);

  /* ---------- mảnh giao diện dùng chung ---------- */
  function av(pid, size, o) {
    o = o || {};
    const p = pid === 'me' ? { name: S.me.name || 'Bạn', color: '#C8F43C', photo: S.me.photo } : person(pid);
    const ini = lastWord(p.name).charAt(0).toUpperCase();
    return `<span class="av${o.ring ? ' ring' : ''}" style="width:${size}px;height:${size}px;background:${p.color};font-size:${Math.round(size * 0.4)}px">${p.photo ? `<img src="${p.photo}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">` : esc(ini)}${o.badge ? `<span class="badge">${o.badge}</span>` : ''}</span>`;
  }
  const svcIco = (sid, size, lime) => `<span class="ico emo${lime ? ' lime' : ''}" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.5)}px">${(CAT[sid] || {}).icon || '✨'}</span>`;
  const backBtn = (fb) => `<button class="ib" data-back="${fb || '/home'}" aria-label="Quay lại">${ic('back')}</button>`;
  function top(title, o) {
    o = o || {};
    return `<div class="top">${o.noBack ? '' : backBtn(o.fb)}${title ? `<h1>${title}</h1>` : '<span class="grow"></span>'}${o.right || ''}</div>`;
  }
  function needCount() { return S.convos.filter(c => !isBlocked(c.pid) && status(c).grp === 'need').length; }
  function tabbar(active) {
    const n = needCount();
    const t = (id, icon, label) => `<button class="${active === id ? 'on' : ''}" data-a="tab" data-v="${id}" aria-label="${label}">${active === id ? `<span style="position:relative;display:block;width:28px;height:28px">${ic(icon, 28, { fill: id === 'me' ? '#C8F43C' : 'none', stroke: '#C8F43C', sw: 2.6, style: 'position:absolute;left:2px;top:2px' })}${ic(icon, 28, { fill: id === 'me' ? '#121212' : 'none', sw: 2.2, style: 'position:absolute;left:0;top:0' })}</span>` : ic(icon, 28)}${id === 'activity' && n ? `<span class="cnt">${n}</span>` : ''}</button>`;
    return `<div class="tabbar"><nav>${t('home', 'compass', 'Khám phá')}${t('activity', 'clip', 'Hoạt động')}${t('me', 'person', 'Cá nhân')}</nav><button class="fab" data-go="/post" aria-label="Đăng việc">${ic('plus', 28, { sw: 2.4 })}</button></div>`;
  }
  function modeSw() {
    const on = ctx.mode;
    return `<button class="modeSw" data-a="toggleMode" aria-label="Đổi giữa tìm người và tìm việc"><span class="${on === 'nguoi' ? 'on' : ''}">${ic('person', 18, { stroke: on === 'nguoi' ? '#C8F43C' : '#121212' })}</span><span class="${on === 'viec' ? 'on' : ''}">${ic('bag', 18, { stroke: on === 'viec' ? '#C8F43C' : '#121212' })}</span></button>`;
  }
  function searchComposer(val) {
    const ph = ctx.mode === 'nguoi' ? 'Gõ việc cần thuê, vd: khiêng tủ' : 'Gõ việc bạn muốn nhận, vd: dọn nhà';
    return `<div class="composer">${modeSw()}<input id="q" data-m="q" data-enter="search" enterkeyhint="search" autocomplete="off" placeholder="${ph}" value="${esc(ui.q || '')}"><button class="send" data-a="search" aria-label="Tìm">${ic('arrow', 20, { stroke: '#C8F43C', sw: 2.5 })}</button></div>`;
  }
  function providers(sid) {
    return Object.entries(PEOPLE).filter(([id, p]) => !p.hirer && !isBlocked(id) && p.services.some(x => x.s === sid))
      .map(([id, p]) => ({ id, p, sv: p.services.find(x => x.s === sid) }))
      .sort((a, b) => (a.p.status === 'ready' ? 0 : 1) - (b.p.status === 'ready' ? 0 : 1) || (a.p.verified ? 0 : 1) - (b.p.verified ? 0 : 1) || a.p.dist - b.p.dist);
  }
  function svcSummary(sid) {
    const pr = providers(sid);
    if (!pr.length) return { sub: 'chưa có người quanh đây', n: 0 };
    const min = Math.min(...pr.map(x => Math.min(...x.sv.prices.map(p => p[0]))));
    return { sub: 'từ ' + k(min) + ' · ' + km(Math.min(...pr.map(x => x.p.dist))), n: pr.length, min };
  }
  function matchService(q) {
    const n = norm(q); let best = null, score = 0;
    D.catalog.forEach(c => {
      let sc = 0;
      if (n.includes(norm(c.name).trim())) sc += 5;
      (EN_KW[c.id] || []).forEach(w => { if (n.includes(w)) sc += w.length > 4 ? 2 : 1; });
      c.kw.forEach(w => { if (n.includes(' ' + w.trim()) || n.includes(w)) sc += w.length > 4 ? 2 : 1; });
      if (sc > score) { score = sc; best = c.id; }
    });
    return score >= 1 ? best : null;
  }

  /* ---------- trạng thái đơn ---------- */
  function status(c) {
    const n = person(c.pid).name; const A = c.role === 'A';
    let m = {
      A: {
        sent: ['wait', 'Chờ trả lời'], declined: ['need', 'Bị từ chối', 'Tìm người khác'], accepted: ['wait', 'Chờ chốt đơn'], proposed: ['need', 'Chốt đơn', 'Xem chốt đơn'],
        working: ['doing', 'Đang làm'], reported: ['need', 'Cần thanh toán', 'Thanh toán'], billSent: ['wait', 'Chờ xác nhận tiền'], paid: c.reviewed ? ['done', 'Xong'] : ['need', 'Chưa đánh giá', 'Đánh giá'], cancelled: ['done', 'Đã hủy'], expired: ['done', 'Hết giờ']
      },
      B: {
        incoming: ['need', 'Lời nhờ mới', 'Xem và nhận'], declinedMe: ['done', 'Bạn đã từ chối'], applied: ['wait', 'Chờ được chọn'], notChosen: ['done', 'Không được chọn'], accepted: ['need', 'Gửi chốt đơn', 'Chốt đơn'],
        proposed: ['wait', 'Chờ đồng ý chốt'], working: ['doing', 'Đang làm', 'Báo xong'], reported: ['wait', 'Chờ chuyển tiền'], billSent: ['need', 'Kiểm tra tiền', 'Nhận tiền'], paid: c.reviewed ? ['done', 'Xong'] : ['need', 'Chưa đánh giá', 'Đánh giá'], cancelled: ['done', 'Đã hủy'], expired: ['done', 'Hết giờ']
      }
    }[c.role][c.st] || ['done', c.st];
    if (c.st === 'billSent') {
      if (c.disputed) m = ['wait', 'Đang khiếu nại'];
      else if (c.nr) m = A ? ['need', 'Báo chưa thấy tiền', 'Kiểm tra lại'] : (c.nrOver ? ['need', 'Chưa thấy tiền', 'Khiếu nại'] : ['wait', 'Chờ kiểm tra lại']);
    }
    return { grp: m[0], label: m[1], act: m[2], who: n, A };
  }

  /* ---------- giả lập phía bên kia ---------- */
  const armed = new Set();
  function themSay(c, text, ms, then, kind) {
    setTimeout(() => { typing[c.id] = true; refreshIf(c); }, Math.max(0, ms - 1600));
    setTimeout(() => {
      typing[c.id] = false;
      if (text != null) addMsg(c, 'them', text, kind);
      if (then) then();
      save(); refreshIf(c, true);
      if (text) notify(c, kind === 'chot' ? 'Đã gửi thẻ chốt đơn' : kind === 'bill' ? 'Đã gửi ảnh bill chuyển khoản' : text);
    }, ms);
  }
  function refreshIf(c, any) { if (!cur) return; if (any || (cur.name === 'chat' && cur.id === c.id)) refresh(); }
  function sys(c, x) { addMsg(c, 'sys', x); }
  function arm(c) {
    const key = c.id + ':' + c.st + (c.buy && c.buy.got ? 'g' : '');
    if (armed.has(key)) return; armed.add(key);
    const p = person(c.pid); const n = p.name;
    if (c.role === 'A') {
      if (c.st === 'sent') {
        if (p.silent) { /* không trả lời: để thử hết giờ */ }
        else if (p.willDecline) themSay(c, 'Xin lỗi bạn, giờ mình bận mất rồi 🙏', 4200, () => { c.st = 'declined'; sys(c, n + ' đã từ chối · bạn có thể nhờ người khác'); });
        else if (c.buy) themSay(c, 'Ok bạn, mình đi mua luôn nhé.', 3000, () => { c.st = 'working'; c.deadline = 0; sys(c, n + ' đã nhận · địa chỉ đã được gửi'); arm(c); });
        else themSay(c, 'Ok bạn, mình nhận nhé. Mình gửi chốt đơn liền.', 3000, () => { c.st = 'accepted'; sys(c, n + ' đã nhận lời nhờ'); arm(c); });
      } else if (c.st === 'accepted') {
        themSay(c, null, 2600, () => {
          c.st = 'proposed'; c.deadline = Date.now() + replyMs(c.when);
          if (!c.fromJob) { const sv = p.services && p.services.find(x => x.s === c.s); if (sv) { c.units = clone(sv.prices); c.ui = 0; c.qty = c.qty || 1; } }
          addMsg(c, 'them', '', 'chot'); notify(c, 'Đã gửi thẻ chốt đơn · chờ bạn đồng ý');
        });
      } else if (c.st === 'working' && c.buy && !c.buy.got) {
        themSay(c, null, 7000, () => { c.buy.got = true; c.buy.real = Math.max(1000, Math.round(c.buy.max * 0.92 / 1000) * 1000); addMsg(c, 'them', '', 'rcpt'); addMsg(c, 'them', 'Mình mua xong rồi, đang mang qua nhé.'); notify(c, 'Đã mua xong · tiền món ' + vnd(c.buy.real)); arm(c); });
      } else if (c.st === 'working' && c.buy) {
        themSay(c, 'Mình tới nơi rồi, bạn ra nhận đồ nhé.', 7000, () => { c.st = 'reported'; sys(c, n + ' đã tới · nhận đồ rồi trả tiền'); addMsg(c, 'them', '', 'pay'); });
      } else if (c.st === 'working') {
        themSay(c, 'Mình xong rồi nha, bạn kiểm tra giúp mình.', 8000, () => { c.st = 'reported'; sys(c, n + ' báo xong'); addMsg(c, 'them', '', 'pay'); });
      } else if (c.st === 'billSent') {
        if (p.lateMoney && !c.nrDone) { c.nrDone = true; themSay(c, 'Mình chưa thấy tiền về bạn ơi, bạn kiểm tra lại giúp mình với.', 3600, () => { c.nr = Date.now(); c.nrDl = Date.now() + NR_MS; sys(c, n + ' báo chưa thấy tiền'); }); }
        else themSay(c, 'Mình nhận được tiền rồi, cảm ơn bạn nhiều!', 3600, () => { c.st = 'paid'; sys(c, 'Đã thanh toán · đơn hoàn thành'); });
      }
    } else {
      if (c.st === 'applied') {
        themSay(c, 'Bạn tới được trong bao lâu?', 4500, () => { c.st = 'accepted'; sys(c, n + ' đã chọn bạn 🎉 · gửi thẻ chốt đơn để bắt đầu'); });
      } else if (c.st === 'proposed') {
        themSay(c, 'Ok, mình đồng ý nhé.', 3200, () => { c.st = 'working'; sys(c, 'Đã chốt đơn · địa chỉ: ' + c.addr); });
      } else if (c.st === 'reported') {
        themSay(c, 'Mình chuyển rồi nhé, bạn kiểm tra giúp mình.', 4600, () => { c.st = 'billSent'; addMsg(c, 'them', '', 'bill'); });
      }
    }
  }
  /* Việc đăng lên: ai nhận trước thì được */
  const SWAP_MS = 2 * 60000; // người nhờ được đổi người trong 2 phút đầu
  function armJob(j) {
    const key = j.id + ':' + (j.skip || []).length;
    if (armed.has(key)) return; armed.add(key);
    const first = providers(j.s).find(x => x.p.status === 'ready' && !x.p.silent && !x.p.willDecline && !(j.skip || []).includes(x.id) && (!j.vo || x.p.verified));
    if (!first) return; // không ai rảnh: chờ tới hết giờ
    setTimeout(() => { if (j.st === 'open' && S.myJobs.includes(j)) takeJob(j, first.id); }, 4500);
  }
  function takeJob(j, pid) {
    const p = person(pid);
    const c = { id: nid('c'), role: 'A', pid, s: j.s, buy: j.buy ? clone(j.buy) : undefined, tu: j.tu, title: j.title, desc: j.desc || j.title, units: [[j.price, j.unit]], ui: 0, qty: 1, when: j.when, place: j.place, addr: 'Nhà bạn · số 8 ngõ 120 ' + AREA, st: 'working', fromJob: true, myJob: j.id, tookAt: Date.now(), t: Date.now(), msgs: [] };
    sys(c, p.name + ' nhận trước · ' + (j.buy ? 'tiền công ' : '') + vnd(j.price)); addMsg(c, 'them', j.buy && isNowWhen(j.when) ? 'Mình nhận rồi nhé, đang chạy đi mua đây.' : isNowWhen(j.when) ? 'Mình nhận rồi nhé, tới trong ~10 phút.' : 'Mình nhận rồi nhé, tới giờ mình qua.');
    j.st = 'taken'; j.convoId = c.id; S.convos.unshift(c); save();
    const here = cur && cur.name === 'myjob' && cur.id === j.id;
    if (here || (cur && cur.name === 'activity')) refresh();
    if (!here) toast(p.name + ' đã nhận việc', ttl(j), { pid, go: '/chat/' + c.id });
  }

  /* ---------- tấm trượt ---------- */
  function openSheet(type, extra) { ui.sheet = Object.assign({ type }, extra || {}); ui.sheetAnim = true; refresh(); }
  function sheetHtml(r) {
    if (!ui.sheet) return '';
    const f = SHEETS[ui.sheet.type]; if (!f) return '';
    const anim = ui.sheetAnim ? '' : ' style="animation:none"';
    return `<div class="backdrop" data-a="closeSheet"${anim}></div><div class="sheet"${anim}><div class="grab"></div>${f(r, ui.sheet)}</div>`;
  }

  /* ================= MÀN HÌNH ================= */
  const SCR = {};

  /* S01 Chào mừng */
  SCR.welcome = () => {
    const card = (sid, t1, t2, p, x, y, rot) => `<div class="tile" style="position:absolute;left:${x}px;top:${y}px;transform:rotate(${rot}deg);box-shadow:0 10px 30px rgba(18,18,18,.1)">${svcIco(sid, 44, sid === 'khieng')}<span class="col" style="padding-right:4px"><span class="t1">${t1}</span><span class="t2">${t2}</span></span><span class="price">${p}</span></div>`;
    return `<div class="body" style="display:flex;flex-direction:column">
      <div style="position:relative;height:300px;margin-top:calc(var(--st) + 24px)"><button class="langBtn" data-a="toggleLang" aria-label="Language">${S.lang === 'en' ? 'Tiếng Việt' : 'English'}</button>${card('khieng', 'Khiêng tủ 2 người', 'cách 0,5 km · cần ngay', '150k', 20, 20, -4)}${card('dondep', 'Dọn nhà', 'có người ~10 phút', '200k', 110, 110, 3)}${card('muaho', 'Mua hộ đồ ăn', 'gần nhất 0,8 km', '30k', 40, 200, -2)}</div>
      <div class="pad" style="margin-top:auto"><h1 class="h-xl" style="font-size:32px">Việc nhỏ,<br>có người <span style="background:var(--lime);padding:0 6px;border-radius:8px">ngay</span>.</h1>
      <p class="t-sm" style="font-size:16px;margin:12px 0 0">Nhờ người ở gần làm giúp, hoặc nhận việc khi bạn rảnh.</p></div></div>
      <div class="foot"><button class="btn white lg" data-a="google">${googleG} Tiếp tục với Google</button><button class="btn pri lg" data-go="/email">Dùng email</button>
      <p class="t-xs center" style="margin:4px 0 0">Khi tiếp tục, bạn đồng ý với <u>Điều khoản</u> và <u>Chính sách riêng tư</u>.</p></div>`;
  };
  /* S02 Email */
  SCR.email = () => {
    const ok = /.+@.+\..+/.test(ui.em || '') && (ui.pw || '').length >= 8;
    return `${top('', { fb: '/welcome' })}<div class="body pad"><h1 class="h-xl mt16">Đăng nhập hoặc tạo tài khoản</h1><p class="t-sm mt8">Email chưa có tài khoản sẽ nhận một mã xác minh.</p>
      <label class="lbl mt24" for="em">Email</label><div class="field"><input id="em" type="email" inputmode="email" autocomplete="email" data-m="em" data-r placeholder="ban@gmail.com" value="${esc(ui.em || '')}"></div>
      <label class="lbl mt16" for="pw">Mật khẩu</label><div class="field"><input id="pw" type="${ui.showPw ? 'text' : 'password'}" data-m="pw" data-r placeholder="Ít nhất 8 ký tự" value="${esc(ui.pw || '')}" data-enter="emailNext"><button class="ib plain" data-a="togglePw" aria-label="Hiện mật khẩu" style="width:36px;height:36px">${ic(ui.showPw ? 'eyeOff' : 'eye')}</button></div>
      <button class="link mt16" data-go="/forgot">Quên mật khẩu?</button>
      <p class="t-xs mt24">Bản demo: gõ email bất kỳ và mật khẩu từ 8 ký tự.</p></div>
      <div class="foot"><button class="btn pri lg" data-a="emailNext" ${ok ? '' : 'disabled'}>Tiếp tục</button></div>`;
  };
  SCR.email.focus = '#em';
  /* S03 OTP */
  SCR.otp = () => {
    if (!ui.rs) ui.rs = Date.now() + 42000;
    const v = (ui.otp || '').slice(0, 6);
    const boxes = Array.from({ length: 6 }, (_, i) => `<span class="${i === v.length ? 'on' : ''}">${esc(v[i] || '')}</span>`).join('');
    return `${top('', { fb: '/email' })}<div class="body pad"><h1 class="h-xl mt16">Kiểm tra email</h1><p class="t-sm mt8">Mã 6 số đã gửi tới <b style="color:var(--ink)">${esc(S.pendingEmail || 'ban@gmail.com')}</b>. Mã dùng được trong 10 phút.</p>
      <label style="position:relative;display:block;margin-top:24px"><div class="otp">${boxes}</div><input id="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" data-m="otp" data-r data-enter="otpNext" value="${esc(v)}" style="position:absolute;inset:0;opacity:0;font-size:16px" aria-label="Mã xác minh"></label>
      <div class="row mt16" style="justify-content:space-between"><span class="t-sm" data-rs="${ui.rs}"></span><button class="link" data-a="resend" style="display:none">Gửi lại mã</button><button class="link" data-back="/email">Đổi email</button></div>
      <p class="t-xs mt16">Không thấy mã? Xem thư mục Spam hoặc Quảng cáo.</p><p class="t-xs">Bản demo: nhập 6 số bất kỳ.</p></div>
      <div class="foot"><button class="btn pri lg" data-a="otpNext" ${v.length === 6 ? '' : 'disabled'}>Xác nhận</button></div>`;
  };
  SCR.otp.focus = '#otp';
  const avatarPick = () => `<button data-a="pickAvatar" aria-label="Chọn ảnh đại diện" style="position:relative;width:104px;height:104px;border-radius:999px;background:var(--vio);border:none;padding:0">${ui.ph ? `<img src="${ui.ph}" alt="" style="width:104px;height:104px;border-radius:999px;object-fit:cover;display:block">` : ui.nm ? `<span style="font-size:40px;font-weight:700">${esc(lastWord(ui.nm).charAt(0).toUpperCase())}</span>` : ''}<span style="position:absolute;right:0;bottom:0;width:36px;height:36px;border-radius:99px;background:var(--ink);display:flex;align-items:center;justify-content:center;border:3px solid var(--bg)">${ic('camera', 16, { stroke: '#C8F43C' })}</span></button>`;
  const slugOf = pid => norm(person(pid).name).trim().replace(/[^a-z0-9]+/g, '');
  // Link trang web của mình; trùng tên người khác thì thêm số
  const mySlug = () => { const b = norm(S.me.name).trim().replace(/[^a-z0-9]+/g, '') || 'toi'; return Object.keys(PEOPLE).some(id => !PEOPLE[id].hirer && slugOf(id) === b) ? b + '2' : b; };
  const SOCS = [['facebook', 'Facebook', 'ten.cua.ban'], ['instagram', 'Instagram', 'ten.cua.ban'], ['tiktok', 'TikTok', '@tencuaban'], ['zalo', 'Zalo', '09•• ••• 123']];
  /* Sửa hồ sơ: dùng chung cho app và trang web công khai */
  SCR.edit = () => {
    const me = S.me;
    if (ui.nm === undefined) { ui.nm = me.name; ui.ph = me.photo || ''; ui.mt = me.tag || ''; ui.mi = me.intro || ''; SOCS.forEach(([key]) => { ui['so_' + key] = (me.social || {})[key] || ''; }); }
    return `${top('Sửa hồ sơ', { fb: '/me' })}<div class="body pad" style="padding-top:12px;padding-bottom:16px">
      <div class="col" style="align-items:center;gap:8px">${avatarPick()}${ui.ph ? '<button class="link" data-a="rmAvatar">Bỏ ảnh</button>' : '<span class="t-sm">Ảnh thật dễ được nhờ hơn</span>'}</div>
      <label class="lbl mt16" for="nm">Tên hiển thị</label><div class="field"><input id="nm" data-m="nm" data-r autocomplete="given-name" value="${esc(ui.nm)}"></div>
      <label class="lbl mt16" for="mt">Câu nổi bật <span class="t-xs">(không bắt buộc)</span></label><div class="field"><input id="mt" data-m="mt" maxlength="60" placeholder="Vd: Có xe ba gác, tới trong 15 phút" value="${esc(ui.mt)}"></div>
      <label class="lbl mt16" for="mi">Giới thiệu <span class="t-xs">(không bắt buộc)</span></label><div class="field ta"><textarea id="mi" data-m="mi" rows="3" placeholder="Bạn làm được gì, kinh nghiệm bao lâu…">${esc(ui.mi)}</textarea></div>
      <p class="lbl mt16">Mạng xã hội <span class="t-xs">(hiện trên trang web của bạn)</span></p><div class="col gap8">${SOCS.map(([key, l, ph]) => `<label class="field"><span class="t-sm s" style="width:84px;flex-shrink:0;color:var(--ink)">${l}</span><input data-m="so_${key}" autocapitalize="off" autocomplete="off" placeholder="${ph}" value="${esc(ui['so_' + key])}"></label>`).join('')}</div></div>
      <div class="foot"><button class="btn pri lg" data-a="saveMe" ${(ui.nm || '').trim().length >= 2 ? '' : 'disabled'}>Lưu</button></div>`;
  };
  /* S04 Tên */
  SCR.name = () => `${top('', { fb: '/welcome' })}<div class="body pad"><h1 class="h-xl mt16">Mọi người sẽ gọi bạn là gì?</h1><p class="t-sm mt8">Tên hiện trên hồ sơ và trong trò chuyện. Đổi được sau trong Cá nhân.</p>
      <div class="col" style="align-items:center;margin-top:28px;gap:10px">${avatarPick()}<span class="t-sm">Thêm ảnh (không bắt buộc)</span></div>
      <label class="lbl mt24" for="nm">Tên hiển thị</label><div class="field"><input id="nm" data-m="nm" data-r autocomplete="given-name" placeholder="Ví dụ: Minh" value="${esc(ui.nm || '')}" data-enter="finishName"></div></div>
      <div class="foot"><button class="btn pri lg" data-a="finishName" ${(ui.nm || '').trim().length >= 2 ? '' : 'disabled'}>Bắt đầu</button></div>`;
  SCR.name.focus = '#nm';
  /* S05 Quên mật khẩu */
  SCR.forgot = () => {
    const st = ui.step || 1;
    const bar = [1, 2, 3].map(i => `<span style="flex:1;height:4px;border-radius:9px;background:${i <= st ? 'var(--ink)' : 'var(--line)'}"></span>`).join('');
    let body, btn, ok;
    if (st === 1) { ok = /.+@.+\..+/.test(ui.fe || ''); body = `<h1 class="h-xl mt16">Quên mật khẩu</h1><p class="t-sm mt8">Nhập email đã đăng ký, mình gửi mã để đặt lại mật khẩu.</p><label class="lbl mt24" for="fe">Email</label><div class="field"><input id="fe" type="email" data-m="fe" data-r placeholder="ban@gmail.com" value="${esc(ui.fe || '')}"></div>`; btn = 'Gửi mã'; }
    else if (st === 2) { const v = (ui.fo || '').slice(0, 6); ok = v.length === 6; body = `<h1 class="h-xl mt16">Nhập mã</h1><p class="t-sm mt8">Mã 6 số đã gửi tới <b style="color:var(--ink)">${esc(ui.fe)}</b>.</p><label style="position:relative;display:block;margin-top:24px"><div class="otp">${Array.from({ length: 6 }, (_, i) => `<span class="${i === v.length ? 'on' : ''}">${esc(v[i] || '')}</span>`).join('')}</div><input id="fo" inputmode="numeric" maxlength="6" data-m="fo" data-r value="${esc(v)}" style="position:absolute;inset:0;opacity:0;font-size:16px" aria-label="Mã"></label><p class="t-xs mt16">Bản demo: nhập 6 số bất kỳ.</p>`; btn = 'Tiếp tục'; }
    else { ok = (ui.np || '').length >= 8; body = `<h1 class="h-xl mt16">Mật khẩu mới</h1><p class="t-sm mt8">Ít nhất 8 ký tự.</p><label class="lbl mt24" for="np">Mật khẩu mới</label><div class="field"><input id="np" type="${ui.showPw ? 'text' : 'password'}" data-m="np" data-r value="${esc(ui.np || '')}"><button class="ib plain" data-a="togglePw" aria-label="Hiện mật khẩu" style="width:36px;height:36px">${ic(ui.showPw ? 'eyeOff' : 'eye')}</button></div>`; btn = 'Lưu mật khẩu'; }
    return `<div class="top">${st > 1 ? `<button class="ib" data-a="forgotBack" aria-label="Quay lại">${ic('back')}</button>` : backBtn('/email')}<div class="row grow" style="gap:6px">${bar}</div><span class="t-xs">${st}/3</span></div>
      <div class="body pad">${body}</div><div class="foot"><button class="btn pri lg" data-a="forgotNext" ${ok ? '' : 'disabled'}>${btn}</button></div>`;
  };

  /* Khám phá – trang chủ */
  SCR.home = () => {
    const h = new Date().getHours();
    const when = h < 11 ? 'Sáng nay' : h < 14 ? 'Trưa nay' : h < 18 ? 'Chiều nay' : 'Tối nay';
    const job = id => { const j = D.jobs.find(x => x.id === id); return `<button class="tile job" data-go="/job/${j.id}">${svcIco(j.s, 44)}<span class="col"><span class="t1">${esc(CAT[j.s].name)}</span><span class="t2">${isTaken(j) ? 'Đã có người nhận' : j.urgent ? 'Cần ngay' : esc(j.when)} · ${j.online ? 'online' : km(j.dist)}</span></span><span class="price">${k(j.price)}</span></button>`; };
    const svc = sid => { const x = svcSummary(sid); return `<button class="tile" data-a="pickService" data-v="${sid}" style="padding-right:18px">${svcIco(sid, 44)}<span class="col"><span class="t1">${esc(CAT[sid].name)}</span><span class="t2">${esc(x.sub)}</span></span></button>`; };
    const rows = [[job('j7'), job('j6'), job('j1'), svc('khieng'), svc('dondep'), job('j5'), svc('chuyennha')], [svc('dichtl'), job('j2'), svc('cuuho'), svc('lamnail'), svc('chupanh')], [svc('daykem'), job('j3'), svc('thucung'), job('j4'), svc('dienthoai')], [svc('giaoho'), svc('diennuoc'), svc('giatui'), svc('trongbe'), svc('nauan')]];
    return `<div class="body" style="padding-top:calc(var(--st) + 20px)"><div class="pad"><div class="row t-sm s" style="gap:8px"><span class="dot"></span>${hhmm()} · ${AREA}</div><h1 class="h-xl mt8">${when}, nhờ tí gì?</h1></div>
      <div class="pad mt16"><button class="buyhero" data-go="/buy"><span class="col grow" style="gap:4px;min-width:0"><b style="font-size:20px;line-height:1.2">Mua hộ đồ ăn, đồ dùng</b><span style="font-size:14px;line-height:1.4">Quán nào cũng được. Nhận đồ rồi mới trả tiền.</span></span><span class="bh-e emo" aria-hidden="true">🍜</span></button><div class="hs" style="padding:8px 0 0;margin:0">${BUY_Q.slice(0, 6).map(x => `<button class="chip" data-a="buyQuick" data-v="${x[1]}"><span class="emo">${x[0]}</span>${x[2]}</button>`).join('')}</div></div>
      <div class="col gap8 mt16">${rows.map(r => `<div class="hs">${r.join('')}</div>`).join('')}</div>
      <div class="pad mt20"><div class="row t-xs" style="gap:14px"><span class="row" style="gap:6px"><span style="width:14px;height:14px;border-radius:5px;border:2px solid var(--ink)"></span>Việc đang cần người</span><span class="row" style="gap:6px"><span style="width:14px;height:14px;border-radius:5px;border:1px solid var(--line);background:#fff"></span>Dịch vụ có người làm</span></div></div><div style="height:16px"></div></div>
      <div class="pad" style="padding-bottom:4px"><button class="composer" data-go="/search" style="width:100%;text-align:left;padding:0 6px 0 18px">${ic('search', 20, { stroke: '#5B5B57' })}<span class="grow t-sm" style="font-size:16px">Gõ việc cần làm, vd: khiêng tủ…</span><span class="send">${ic('arrow', 20, { stroke: '#C8F43C', sw: 2.5 })}</span></button></div>
      ${tabbar('home')}`;
  };

  const BUY_Q = [['🍚', 'cơm suất', 'Cơm'], ['🍜', 'bún, phở', 'Bún, phở'], ['🥖', 'bánh mì', 'Bánh mì'], ['🧋', 'trà sữa', 'Trà sữa'], ['☕', 'cà phê', 'Cà phê'], ['🥬', 'rau, thịt', 'Đi chợ'], ['💊', 'thuốc', 'Thuốc']];
  /* Mua hộ: tiền món và tiền công tách riêng, nhận đồ rồi mới trả */
  SCR.buy = (r) => {
    if (ui.bi === undefined) {
      const f = prefill || {}; prefill = null;
      ui.bi = f.items ? clone(f.items) : []; ui.bt = f.text || r.q.q || ''; ui.bs = f.shop || ''; ui.bso = !!f.shop; ui.be = f.max || 100000; ui.beo = ![50000, 100000, 200000, 300000].includes(ui.be); ui.bkm = f.km || 3; ui.pw = f.when || 'Ngay bây giờ';
    }
    const to = r.q.p && PEOPLE[r.q.p] ? person(r.q.p) : null;
    const fee = buyFee(+ui.bkm), over = ui.be > BUY_MAX, has = ui.bi.length || (ui.bt || '').trim();
    const ok = has && ui.be >= 10000 && !over && (!ui.bso || (ui.bs || '').trim());
    const chip = (on, act, v, l) => `<button class="chip${on ? ' on' : ''}" data-a="${act}" data-v="${v}">${l}</button>`;
    return `${top(to ? 'Nhờ ' + esc(to.name) + ' mua hộ' : 'Mua hộ', { fb: '/home' })}
      <div class="body pad" style="padding-top:12px;padding-bottom:12px">
      <label class="lbl" for="bt">Mua gì</label>
      ${ui.bi.length ? `<div class="card" style="padding:2px 6px 2px 14px;margin-bottom:8px">${ui.bi.map((x, i) => `<div class="row" style="gap:4px;min-height:52px;${i ? 'border-top:1px solid var(--line)' : ''}"><b class="grow" style="font-size:15px"${x.u ? ' data-u="1"' : ''}>${esc(x.n)}</b><button class="ib plain" data-a="buyQty" data-v="${i}|-1" aria-label="Bớt">${x.q > 1 ? '<span style="font-size:22px">−</span>' : ic('x', 16)}</button><b style="min-width:20px;text-align:center">${x.q}</b><button class="ib plain" data-a="buyQty" data-v="${i}|1" aria-label="Thêm"><span style="font-size:22px">+</span></button></div>`).join('')}</div>` : ''}
      <div class="field"><input id="bt" data-m="bt" data-r data-enter="buyAdd" autocomplete="off" placeholder="${ui.bi.length ? 'Thêm món khác' : 'Vd: 2 bún chả nhiều rau'}" value="${esc(ui.bt || '')}">${(ui.bt || '').trim() ? '<button class="link" data-a="buyAdd" style="padding:0 4px">Thêm</button>' : ''}</div>
      <div class="hs" style="padding:8px 0 0;margin:0">${BUY_Q.map(x => `<button class="chip" data-a="buyPick" data-v="${x[1]}"><span class="emo">${x[0]}</span>${x[2]}</button>`).join('')}</div>
      <span class="lbl mt20">Mua ở đâu</span><div class="row" style="flex-wrap:wrap;gap:8px">${chip(!ui.bso, 'buyShop', '', 'Quán nào gần cũng được')}${chip(ui.bso, 'buyShop', '1', 'Quán cụ thể')}</div>
      ${ui.bso ? `<div class="field mt8">${ic('pin', 18)}<input id="bs" data-m="bs" data-r autocomplete="off" placeholder="Tên quán, gần chỗ nào" value="${esc(ui.bs || '')}"></div>` : ''}
      <span class="lbl mt20">Quán cách chỗ bạn khoảng</span><div class="row" style="flex-wrap:wrap;gap:8px">${[2, 3, 5, 10].map(x => chip(+ui.bkm === x, 'buyKm', x, x + ' km')).join('')}</div>
      <span class="lbl mt20">Tiền món tối đa</span><div class="row" style="flex-wrap:wrap;gap:8px">${[50000, 100000, 200000, 300000].map(x => chip(!ui.beo && ui.be === x, 'buyMax', x, k(x))).join('')}<button class="chip${ui.beo ? ' on' : ''}" style="${ui.beo ? '' : 'border:1.5px dashed var(--ink)'}" data-a="buyMax" data-v="other">Khác…</button></div>
      ${ui.beo ? `<div class="field mt8"><input id="be" inputmode="numeric" data-money="be" placeholder="${isUS() ? 'Vd: 30' : 'Vd: 150.000'}" value="${ui.be ? toDisp(ui.be).toLocaleString(loc()) : ''}"><span class="t-sm s">${csym()}</span></div>` : ''}
      <p class="t-xs" style="margin:6px 0 0;${over ? 'color:#C0392B;font-weight:600' : ''}">${over ? `Người làm ứng tiền trước nên mỗi đơn tối đa ${vnd(BUY_MAX)}.` : 'Quá mức này người làm phải hỏi bạn trước. Bạn trả theo giá thật.'}</p>
      <span class="lbl mt20">Khi nào</span><div class="row" style="flex-wrap:wrap;gap:8px">${['Ngay bây giờ', 'Tối nay', 'Ngày mai'].map(x => chip(ui.pw === x, 'postWhen', x, x)).join('')}</div>
      <span class="lbl mt20">Giao tới</span><div class="field">${ic('pin', 18)}<input data-m="pa" value="${esc(ui.pa !== undefined ? ui.pa : (isEN() ? 'Current location · ' : 'Vị trí hiện tại · ') + AREA)}"></div>
      <div class="card mt20" style="padding:6px 16px 10px"><div class="kv" style="padding-top:8px"><span>Tiền món</span><span>tối đa ${vnd(ui.be || 0)}</span></div><div class="kv" style="padding-top:8px"><span>Tiền công, ${km(+ui.bkm)}</span><span>${vnd(fee)}</span></div><div class="row" style="justify-content:space-between;border-top:1px solid var(--line);margin-top:10px;padding-top:10px"><b>Nhiều nhất</b><b style="font-size:20px">${vnd((ui.be || 0) + fee)}</b></div></div></div>
      <div class="foot" style="padding-top:8px"><button class="btn pri lg" data-a="buySend" data-v="${to ? r.q.p : ''}" ${ok ? '' : 'disabled'}>${!has ? 'Ghi món cần mua' : to ? 'Nhờ ' + esc(to.name) + ' mua' : 'Nhờ mua ngay'}</button><p class="t-xs center" style="margin:0">Nhận đồ rồi mới trả tiền.</p></div>`;
  };

  /* Tìm kiếm – bắt đầu */
  SCR.search = () => {
    const nguoi = ctx.mode === 'nguoi';
    const items = nguoi
      ? ['dondep', 'khieng', 'muaho', 'thucung', 'nauan', 'chupanh', 'diennuoc', 'giaoho'].map(sid => { const x = svcSummary(sid); return `<button class="tile" data-a="pickService" data-v="${sid}" style="width:100%;border-radius:20px;padding-right:10px">${svcIco(sid, 40)}<span class="col grow" style="min-width:0"><span class="t1 ell">${esc(CAT[sid].name)}</span><span class="t2 ell">${x.n ? x.n + ' người · ' + k(x.min) : 'chưa có người'}</span></span></button>`; })
      : D.jobs.filter(j => !isBlocked(j.by) && !isTaken(j)).map(j => `<button class="tile" data-go="/job/${j.id}" style="width:100%;border-radius:20px;padding-right:10px">${svcIco(j.s, 40)}<span class="col grow" style="min-width:0"><span class="t1 ell">${esc(CAT[j.s].name)}</span><span class="t2 ell">${k(j.price)} · ${j.online ? 'online' : km(j.dist)}</span></span></button>`);
    return `${top('', { right: `<button class="ib" data-a="openSheetBtn" data-v="hist" aria-label="Lịch sử">${ic('history')}</button>` })}
      <div class="body pad" style="padding-top:20px"><p class="t-sm s" style="margin:0 0 10px">${nguoi ? 'Mọi người hay nhờ' : 'Việc quanh bạn'}</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${items.join('')}</div></div>
      <div class="pad" style="padding-bottom:calc(var(--sb) + 14px)"><div style="margin-bottom:10px;padding:10px 14px;border-radius:14px;background:var(--ink);color:#fff;font-size:12px;line-height:1.45">${nguoi ? 'Đang tìm <b>người làm</b>. Bấm nút bên trái để chuyển sang tìm việc.' : 'Đang tìm <b>việc để nhận</b>. Bấm nút bên trái để chuyển sang tìm người.'}</div>${searchComposer()}</div>`;
  };
  SCR.search.focus = '#q';

  /* Kết quả tìm */
  SCR.results = (r) => {
    const sid = r.id; const c = CAT[sid]; const q = r.q.q || c.name;
    const nguoi = ctx.mode === 'nguoi';
    let list;
    if (nguoi) {
      const all = providers(sid), po = !!ctx.premOnly && isPrem();
      const pr = po ? all.filter(x => x.p.premium) : all;
      const pf = all.length ? `<div class="row mt12" style="gap:8px"><button class="chip${po ? ' on' : ''}" data-a="premFilter">${starIc(13, po ? '#C8F43C' : '#121212')} Chỉ người dùng Premium${isPrem() ? '' : ' ' + ic('crown', 13)}</button></div>` : '';
      const bh = sid === 'muaho' ? `<button class="buyhero mt12" data-go="/buy${r.q.q ? '?q=' + encodeURIComponent(buyText(r.q.q)) : ''}"><span class="col grow" style="gap:4px"><b style="font-size:18px">Nhờ mua ngay</b><span style="font-size:14px">Báo cho mọi người đang rảnh, ai nhận trước thì mua.</span></span>${ic('arrow', 24)}</button>` : '';
      list = bh + pf + (!pr.length && po ? `<div class="empty card mt16">${premium(40)}<b style="font-size:18px">Chưa có người dùng Premium nhận ${esc(c.name.toLowerCase())}</b><span class="t-sm">Tắt bộ lọc để xem tất cả ${all.length} người.</span><button class="btn pri sm auto mt8" data-a="premFilter">Xem tất cả</button></div>` : '') + (pr.length ? `<p style="font-size:16px;line-height:1.5;margin:10px 0 14px">Mình hiểu bạn đang tìm <b>người làm</b>. ${pr.length} người nhận ${esc(c.name.toLowerCase())}, ai sẵn sàng ở trên:</p><div class="col gap12">` + pr.map(({ id, p, sv }) => {
        const ready = p.status === 'ready';
        return `<div class="pc" data-go="/p/${id}?s=${sid}">${av(id, 64, { ring: ready, badge: p.premium ? starIc(10, '#C8F43C') : '' })}<span class="col grow gap4"><span class="row" style="gap:6px;font-size:16px;font-weight:700">${esc(p.name)}${p.verified ? vbadge() : ''}</span><span class="row t-sm" style="gap:6px;color:var(--ink)">${starIc(13)} <b>${star(p.star)}</b> · ${km(p.dist)}</span><span class="row t-xs s" style="gap:6px;color:${ready ? '#4E7000' : 'var(--mut)'}"><span class="dot ${ready ? '' : 'hollow'}"></span>${ready ? 'Sẵn sàng' : 'Online 20 phút trước'}</span></span>
          <span class="col" style="align-items:flex-end;gap:8px"><span class="price" style="background:#FFD86B"><small>từ</small>${k(Math.min(...sv.prices.map(x => x[0])))}</span><button class="btn sm ${ready ? 'lime' : 'out'} auto" data-a="request" data-v="${id}|${sid}">Nhờ tí</button></span></div>`;
      }).join('') + '</div>'
        : po ? '' : `<div class="empty card mt16">${svcIco(sid, 56)}<b style="font-size:18px">Chưa có ai nhận ${esc(c.name.toLowerCase())} quanh bạn</b><span class="t-sm">Đăng việc để người ở gần thấy. Ai nhận trước thì làm.</span><button class="btn pri sm auto mt8" data-go="/post?s=${sid}">Đăng việc ${esc(c.name.toLowerCase())}</button></div>`);
    } else {
      const js = D.jobs.filter(j => j.s === sid && !isBlocked(j.by) && !isTaken(j));
      list = js.length ? `<p style="font-size:16px;line-height:1.5;margin:10px 0 14px">Có ${js.length} việc ${esc(c.name.toLowerCase())} quanh bạn:</p><div class="col gap12">` + js.map(jobCard).join('') + '</div>'
        : `<div class="empty card mt16">${svcIco(sid, 56)}<b style="font-size:18px">Chưa có việc ${esc(c.name.toLowerCase())} quanh bạn</b><span class="t-sm">Bật Nhận việc và thêm dịch vụ này để được báo khi có người cần.</span><button class="btn pri sm auto mt8" data-go="/services">Thêm vào dịch vụ của bạn</button></div>`;
    }
    const whens = ['Ngay bây giờ', 'Tối nay', 'Cuối tuần', 'Chọn giờ…'];
    const wsel = ctx.when || 'Ngay bây giờ';
    return `${top('', { fb: '/search', right: `<button class="ib" data-a="openSheetBtn" data-v="hist" aria-label="Lịch sử">${ic('history')}</button>` })}
      <div class="body pad" style="padding-top:12px;padding-bottom:16px"><div class="bub out" style="margin-left:auto;width:fit-content">${esc(q)}</div>
      <div class="row mt16" style="gap:8px"><span class="dot"></span><span class="pill vio">Đang tìm: ${nguoi ? 'Người làm' : 'Việc để nhận'}</span><span class="pill">${c.icon} ${esc(c.name)}</span></div>${list}
      ${nguoi && providers(sid).length ? `<p class="t-sm s mt20" style="margin-bottom:8px">Bạn cần lúc nào?</p><div class="qr">${whens.map(w => `<button style="${w === wsel ? 'background:var(--ink);color:#fff;border-color:var(--ink)' : ''}" data-a="setWhen" data-v="${w}">${w}</button>`).join('')}</div>` : ''}</div>
      <div class="pad" style="padding-bottom:calc(var(--sb) + 14px);padding-top:8px">${searchComposer()}</div>`;
  };
  const isTaken = j => S.taken.includes(j.id); // việc mẫu đã có người khác nhận mất
  function jobCard(j) {
    const ap = S.convos.find(c => c.jobId === j.id);
    return `<div class="pc" data-go="/job/${j.id}">${svcIco(j.s, 52)}<span class="col grow gap4" style="min-width:0"><span class="b" style="font-size:16px;line-height:1.3">${esc(ttl(j))}</span>${j.buy ? buyList(j.buy, { max: 3 }) : ''}<span class="row t-xs" style="gap:6px">${j.urgent ? `<span class="s" style="color:var(--ink)">⚡ Cần ngay</span> · ` : esc(j.when) + ' · '}${j.online ? 'online' : km(j.dist)}</span><span class="t-xs">${esc(person(j.by).name)} · ★ ${star(person(j.by).star)}</span></span><span class="col" style="align-items:flex-end;gap:8px"><span class="price">${k(j.price)}</span><button class="btn sm ${ap ? 'out' : 'lime'} auto" ${ap ? `data-go="/chat/${ap.id}"` : `data-go="/job/${j.id}"`}>${ap ? 'Đã nhận' : 'Xem việc'}</button></span></div>`;
  }

  /* Hỏi lại khi chưa hiểu */
  SCR.ask = (r) => {
    const q = r.q.q || '';
    const sug = (r.q.s || 'khieng,giaoho').split(',');
    return `${top('', { fb: '/search' })}<div class="body pad" style="padding-top:12px"><div class="bub out" style="margin-left:auto;width:fit-content">${esc(q)}</div>
      <div class="row mt16" style="gap:8px"><span class="dot"></span><span class="pill vio">Đang tìm: ${ctx.mode === 'nguoi' ? 'Người làm' : 'Việc để nhận'}</span></div>
      <p style="font-size:16px;line-height:1.5;margin:10px 0 14px">Mình chưa chắc ý bạn. Có phải bạn cần:</p>
      <div class="row" style="flex-wrap:wrap;gap:8px">${sug.map(s => `<button class="chip" style="height:52px;font-size:16px" data-a="pickService" data-v="${s}"><span class="emo" style="font-size:20px">${CAT[s].icon}</span>${esc(CAT[s].name)}</button>`).join('')}<button class="chip" style="height:52px;font-size:16px;border:1.5px dashed var(--ink)" data-a="openCatalog" data-v="pickService">Khác…</button></div>
      <p class="t-xs mt16">Chọn xong là mình tìm luôn. Lựa chọn này giúp Nhờ Tí hiểu những câu tương tự tốt hơn lần sau.</p></div>
      <div class="pad" style="padding-bottom:calc(var(--sb) + 14px)">${searchComposer()}</div>`;
  };

  /* Hồ sơ người làm (3b) */
  SCR.p = (r) => {
    const pid = r.id; const p = person(pid); const sid = r.q.s;
    const ready = p.status === 'ready';
    const dark = `linear-gradient(180deg,rgba(18,18,18,0) 45%,rgba(18,18,18,.55)),${p.color}`;
    const photo = `<div class="pf-photo" style="background:${dark}"><span style="font-size:180px;font-weight:700;color:rgba(18,18,18,.12);margin-top:-40px">${esc(lastWord(p.name).charAt(0))}</span>
      <div style="position:absolute;left:16px;right:16px;top:calc(var(--st) + 12px);display:flex;gap:4px">${[0, 1, 2].map(i => `<span style="flex:1;height:3px;border-radius:9px;background:rgba(255,255,255,${i ? '.45' : '.95'})"></span>`).join('')}</div>
      <div style="position:absolute;left:20px;right:20px;bottom:76px;color:#fff"><div class="row" style="gap:8px"><span style="font-size:32px;font-weight:700">${esc(p.name)}</span>${p.verified ? vbadge(22).replace('#121212', '#C8F43C').replace('#fff', '#121212') : ''}${p.premium ? premium(22) : ''}</div>
      <div class="row mt8" style="gap:8px">${p.hirer ? `<span class="pill" style="background:rgba(255,255,255,.9)">Người nhờ</span>` : `<span class="pill ${ready ? 'lime' : ''}" style="${ready ? '' : 'background:rgba(255,255,255,.9)'}"><span class="dot ${ready ? '' : 'hollow'}" style="width:6px;height:6px"></span>${ready ? 'Đang rảnh' : 'Online 20 phút trước'}</span><span style="font-size:14px">cách ${km(p.dist)}</span>`}</div></div></div>`;
    const stats = `<div class="card stats">${p.hirer ? `<div><b>${starIc(16)} ${star(p.star)}</b><span class="t-xs">${p.reviews} đánh giá</span></div><div><b>${p.connects}</b><span class="t-xs">việc đã nhờ</span></div><div><b>${p.reply}</b><span class="t-xs">phản hồi</span></div>` : `<div><b>${starIc(16)} ${star(p.star)}</b><span class="t-xs">${p.reviews} đánh giá</span></div><div><b>${p.connects}</b><span class="t-xs">lượt kết nối</span></div><div><b>${p.reply}</b><span class="t-xs">phản hồi</span></div>`}</div>`;
    const intro = p.intro ? `<div class="card mt12" style="padding:16px"><b style="font-size:16px">Giới thiệu</b><p class="t-sm" style="margin:6px 0 0;color:var(--ink)">${esc(p.intro)}</p></div>` : '';
    const svcs = p.services ? `<div class="card mt12" style="padding:14px 0 6px"><b style="font-size:16px;padding:0 16px">Dịch vụ của ${esc(p.name)} · ${p.services.length}</b>
      ${[...p.services].sort((a, b) => (a.s === sid ? -1 : 0) - (b.s === sid ? -1 : 0)).map((sv, i) => `<button class="svc${sv.s === sid ? ' hit' : ''}" data-a="setPfSvc" data-v="${sv.s}" style="width:${sv.s === sid ? 'calc(100% - 16px)' : '100%'};background:${sv.s === sid ? '#F6FCE3' : 'transparent'};border-left:none;border-right:none;border-bottom:none;text-align:left;${i === 0 && sv.s !== sid ? 'border-top:none' : ''}">${sv.s === sid ? '<span class="tag">Bạn đang tìm</span>' : ''}${svcIco(sv.s, 40)}<span class="col grow" style="min-width:0"><b style="font-size:16px">${esc(CAT[sv.s].name)}</b>${sv.note ? `<span class="t-xs">${esc(sv.note)}</span>` : ''}</span><span class="col" style="align-items:flex-end">${sv.prices.map((x, j) => `<span style="font-size:${j ? 12 : 14}px;font-weight:${j ? 500 : 700};color:${j ? 'var(--mut)' : 'var(--ink)'};white-space:nowrap">${vnd(x[0])}<span style="font-weight:500;color:var(--mut)"> / ${esc(x[1])}</span></span>`).join('')}</span></button>`).join('')}</div>` : '';
    const revs = `<div class="card mt12" style="padding:16px"><div class="row"><b style="font-size:16px" class="grow">Đánh giá</b><span class="row t-sm" style="gap:4px;color:var(--ink)">${starIc(14)}<b>${star(p.star)}</b> · ${p.reviews}</span></div>${D.reviews.map(rv => `<div class="mt16"><div class="row" style="gap:8px"><span class="av" style="width:28px;height:28px;background:var(--soft);font-size:12px">${esc(lastWord(rv.by).charAt(0))}</span><b style="font-size:14px" class="grow">${esc(rv.by)}</b><span class="t-xs">${esc(rv.when)}</span></div><div class="row mt8" style="gap:2px">${Array.from({ length: 5 }, (_, i) => starIc(12, i < rv.star ? '#121212' : '#D4D2CA')).join('')}<span class="t-xs" style="margin-left:6px">${esc(CAT[rv.s].name)}</span></div><p style="font-size:14px;line-height:1.5;margin:6px 0 0">${esc(rv.text)}</p></div>`).join('')}</div>`;
    const chosen = ui.pfSvc || sid || (p.services && p.services[0].s);
    const sticky = isBlocked(pid) ? `<div class="sticky"><button class="btn out lg" style="background:#fff" data-a="unblock" data-v="${pid}">Bạn đã chặn người này · Bỏ chặn</button></div>` : p.hirer ? '' : `<div class="sticky"><div class="card row" style="padding:0 6px 0 14px;height:48px;margin-bottom:8px;border-radius:999px;gap:8px"><span class="emo">${CAT[chosen].icon}</span><span class="grow ell" style="font-size:14px;font-weight:600">${esc(CAT[chosen].name)} · ${esc(ctx.when || 'Ngay bây giờ')}</span><button class="link" data-a="openSheetBtn" data-v="pfEdit" style="padding:0 10px">Sửa</button></div><button class="btn lime lg" data-a="request" data-v="${pid}|${chosen}" style="justify-content:space-between;padding:0 22px">Nhờ ${esc(p.name)} ngay ${ic('arrow')}</button></div>`;
    return `${photo}<div class="body" style="position:relative;z-index:2"><div class="pf-sheet">${stats}${intro}${svcs}${revs}</div></div>
      <div style="position:absolute;left:16px;right:16px;top:calc(var(--st) + 26px);display:flex;justify-content:space-between;z-index:4">${backBtn('/home')}<button class="ib" data-a="openMenu" data-v="${pid}" aria-label="Thêm">${ic('more', 20, { fill: '#121212' })}</button></div>${sticky}`;
  };

  /* Chi tiết việc người khác đăng (S22) */
  SCR.job = (r) => {
    const j = D.jobs.find(x => x.id === r.id); if (!j) return SCR.home(r);
    const p = person(j.by); const ap = S.convos.find(c => c.jobId === j.id);
    const row = (icon, l, v, sub) => `<div class="row" style="align-items:flex-start;gap:12px;padding:12px 0;border-top:1px solid var(--line)"><span class="ico" style="width:36px;height:36px;border-radius:10px">${ic(icon, 18)}</span><span class="col"><span class="t-xs">${l}</span><b style="font-size:14px;line-height:1.45">${v}</b>${sub ? `<span class="t-xs">${sub}</span>` : ''}</span></div>`;
    return `${top('', { fb: '/home', right: `<button class="ib" data-a="shareJ" data-v="${j.id}" aria-label="Chia sẻ">${ic('share')}</button>` })}
      <div class="body pad" style="padding-top:16px;padding-bottom:16px"><div class="row" style="gap:14px;align-items:flex-start">${svcIco(j.s, 64, true)}<div class="col gap4"><h1 class="h-lg">${esc(ttl(j))}</h1><span class="row t-sm" style="gap:6px;color:var(--ink)">${j.urgent ? ic('bolt', 16, { fill: '#FFB938', stroke: '#FFB938' }) + '<b>Cần ngay</b> · ' : ''}đăng ${esc(j.posted)}</span></div></div>
      ${j.buy ? `<div class="card mt16" style="padding:16px"><div class="row" style="align-items:baseline;gap:8px"><span class="t-sm">Bạn được</span><span style="font-size:28px;font-weight:700">${vnd(j.price)}</span></div><p class="t-sm" style="margin:8px 0 0;color:var(--ink)">Bạn ứng tiền món trước, <b>tối đa ${vnd(j.buy.max)}</b>. Lúc giao, người nhờ trả lại đủ tiền món và tiền công.</p></div>` : `<div class="card mt16" style="padding:16px"><span style="font-size:28px;font-weight:700">${vnd(j.price)}</span><span class="t-sm"> / ${esc(j.unit)}</span></div>`}
      <div class="card mt12" style="padding:0 16px">${j.buy ? `<div style="padding:14px 0 12px"><span class="t-xs">Danh sách món</span>${buyList(j.buy)}${j.desc && j.desc !== itemsTxt(j.buy) ? `<p class="t-sm" style="margin:8px 0 0">${esc(j.desc)}</p>` : ''}</div>` : ''}${j.buy ? row('clock', 'Khi nào', esc(j.when)) : row('clock', 'Khi nào', esc(j.when)).replace('border-top:1px solid var(--line)', '')}${j.buy ? row('search', 'Mua ở đâu', esc(shopTxt(j.buy))) : ''}${row('pin', j.buy ? 'Giao tới' : 'Ở đâu', esc(j.place) + (j.online ? '' : ', ' + km(j.dist) + ' cách bạn'), j.online ? '' : 'Địa chỉ đầy đủ hiện khi bạn nhận việc')}${j.buy ? '' : row('note', 'Mô tả', esc(j.desc))}</div>
      <button class="card mt12 row" data-go="/p/${j.by}" style="padding:12px 16px;width:100%;text-align:left">${av(j.by, 44)}<span class="col grow"><span class="row" style="gap:6px;font-weight:700">${esc(p.name)}${p.verified ? vbadge() : ''}</span><span class="t-xs">★ ${star(p.star)} · đã nhờ ${p.connects} việc</span></span>${ic('chevR')}</button>
      </div>
      <div class="foot">${ap ? `<button class="btn pri lg" data-go="/chat/${ap.id}">Xem trò chuyện</button>` : isTaken(j) ? `<b class="center" style="font-size:16px">Đã có người nhận việc này</b><button class="btn pri lg" data-a="moreJobs">Xem việc khác</button>` : `<button class="btn lime lg" data-a="apply" data-v="${j.id}" style="justify-content:space-between;padding:0 22px">${j.buy ? 'Để tôi · được ' : 'Để tôi · '}${k(j.price)} ${ic('arrow')}</button><p class="t-xs center" style="margin:0">Ai bấm trước thì được. Bấm là nhận việc luôn, giá như trên.</p>`}</div>`;
  };

  /* Việc mình đăng – ai nhận trước thì được */
  SCR.myjob = (r) => {
    const j = S.myJobs.find(x => x.id === r.id); if (!j) return SCR.activity(r);
    if (j.st === 'open') armJob(j);
    const c = j.convoId ? convo(j.convoId) : null; const p = c && person(c.pid);
    const n = providers(j.s).filter(x => x.p.status === 'ready' && (!j.vo || x.p.verified)).length;
    const job = `<div class="card" style="padding:14px 16px"><div class="row" style="gap:12px">${svcIco(j.s, 48, true)}<span class="col grow"><b style="font-size:16px">${esc(ttl(j))}</b><span class="t-xs">${j.buy ? 'Món tối đa ' + k(j.buy.max) + ' · công ' + k(j.price) : esc(j.when) + ' · ' + esc(j.place)}</span></span><span class="price">${k(j.price + (j.buy ? j.buy.max : 0))}</span></div>${j.buy ? `<div class="bsep">${buyList(j.buy, { max: 5 })}</div>` : ''}</div>`;
    let body, foot = '';
    if (j.st === 'open') {
      body = `<div class="col" style="align-items:center;text-align:center;gap:10px;padding:44px 0 20px"><span class="find">${svcIco(j.s, 72, true)}</span><b style="font-size:20px;margin-top:22px">Đang tìm người nhận…</b><span class="t-sm" style="max-width:280px">${n ? `Đã báo cho ${n} người đang rảnh quanh bạn. ${j.buy ? 'Ai nhận trước thì mua.' : 'Ai nhận trước thì làm.'}` : 'Chưa có ai rảnh lúc này. Có người rảnh là họ thấy việc của bạn ngay.'}</span><span class="pill">${ic('clock', 14)}<span data-cd="${j.deadline}"></span></span></div>`;
      foot = `<div class="foot"><button class="btn out" data-a="cancelJob" data-v="${j.id}">Hủy việc này</button></div>`;
    } else if (c && c.st !== 'cancelled' && (j.st === 'taken' || j.st === 'chosen')) {
      body = `<div class="card mt16" style="padding:20px 16px 16px;border:1.5px solid var(--lime)"><div class="col" style="align-items:center;text-align:center;gap:6px"><button data-go="/p/${c.pid}?s=${j.s}" style="border:none;background:none;padding:0" aria-label="Xem hồ sơ">${av(c.pid, 72, { ring: true })}</button><b class="row" style="font-size:20px;gap:6px;margin-top:6px">${esc(p.name)}${p.verified ? vbadge(20) : ''}</b><span class="t-sm" style="color:var(--ink)">★ ${star(p.star)} · ${p.reviews} đánh giá · cách ${km(p.dist)}</span><b style="font-size:16px;margin-top:8px">Đã nhận việc của bạn</b><span class="t-sm">Địa chỉ đã được gửi cho ${esc(p.name)}.</span></div></div>`;
      foot = `<div class="foot"><button class="btn pri lg" data-go="/chat/${c.id}">Mở trò chuyện</button>${canSwap(c) ? `<button class="link" style="align-self:center" data-a="swap" data-v="${c.id}">Đổi người khác</button><p class="t-xs center" style="margin:0">Đổi miễn phí trong 2 phút đầu.</p>` : ''}</div>`;
    } else {
      const ex = j.st === 'expired';
      body = `<div class="empty"><b style="font-size:18px">${ex ? 'Hết giờ, chưa ai nhận' : 'Việc đã hủy'}</b>${ex ? '<span class="t-sm">Thử tăng giá một chút rồi đăng lại, hoặc nhờ trực tiếp một người.</span>' : ''}</div>`;
      foot = `<div class="foot"><button class="btn pri lg" data-a="repost" data-v="${j.id}">Đăng lại việc này</button>${ex ? `<button class="btn out" data-go="/results/${j.s}">Nhờ trực tiếp một người</button>` : ''}</div>`;
    }
    return `${top('Việc bạn đăng', { fb: '/activity' })}<div class="body pad" style="padding-top:14px;padding-bottom:20px">${job}${body}</div>${foot}`;
  };
  const canSwap = c => c.fromJob && c.role === 'A' && c.st === 'working' && Date.now() - (c.tookAt || 0) < SWAP_MS;

  /* Đăng việc nhanh */
  const POST_EX = { khieng: 'khiêng tủ xuống tầng 1', dondep: 'dọn căn hộ 2 phòng ngủ', muaho: 'mua 2 ly cà phê và bánh mì', giaoho: 'giao tài liệu trong quận', diennuoc: 'sửa vòi nước bị rỉ', trongbe: 'trông bé 5 tuổi buổi tối' };
  function postPresets(sid) {
    const step = isUS() ? 25000 : 10000; const r = (v) => Math.max(step, Math.ceil(v / step - 0.001) * step);
    const sm = sid ? svcSummary(sid) : null; const b = sm && sm.min ? r(sm.min) : 100000;
    return [...new Set([b, r(b * 1.5), r(b * 2)])];
  }
  SCR.post = (r) => {
    if (ui.ps === undefined) { const f = prefill || {}; prefill = null; ui.ps = f.s || r.q.s || ''; if (f.price) ui.price = f.price; if (f.title) ui.pt = f.title; ui.pw = 'Ngay bây giờ'; ui.pr = isUS() ? 'Trong 5 mi' : 'Trong 5 km'; if (ui.ps && !ui.price) ui.price = postPresets(ui.ps)[0]; }
    if (ui.price && ui.pother === undefined) ui.pother = !postPresets(ui.ps).includes(ui.price);
    const top6 = ['khieng', 'dondep', 'muaho', 'giaoho', 'diennuoc', 'trongbe'];
    if (ui.ps && !top6.includes(ui.ps)) top6.unshift(ui.ps);
    const ok = ui.ps && (ui.price || 0) >= 10000;
    const pp = postPresets(ui.ps);
    const chips = (arr, key, act) => arr.map(x => `<button class="chip${ui[key] === x ? ' on' : ''}" data-a="${act}" data-v="${x}">${x}</button>`).join('');
    return `<div style="height:calc(var(--st) + 40px);flex-shrink:0;background:rgba(18,18,18,.38)" data-back="/home"></div>
      <div class="scr" style="position:relative;flex:1;border-radius:28px 28px 0 0;margin-top:-28px;box-shadow:0 -10px 40px rgba(0,0,0,.12)"><div class="grab" style="width:40px;height:5px;border-radius:9px;background:#D4D2CA;margin:10px auto 0"></div>
      <div class="row" style="padding:10px 20px 0"><div class="col grow"><h1 class="h-lg">Đăng việc</h1><span class="t-sm">Người ở gần thấy ngay. Ai nhận trước thì làm.</span></div><button class="ib" data-back="/home" aria-label="Đóng">${ic('x')}</button></div>
      <div class="body pad" style="padding-top:16px;padding-bottom:12px">
      <span class="lbl">Loại việc</span><div class="row" style="flex-wrap:wrap;gap:8px">${top6.map(s => `<button class="chip${ui.ps === s ? ' on' : ''}" data-a="postSvc" data-v="${s}"><span class="emo">${CAT[s].icon}</span>${esc(CAT[s].name)}</button>`).join('')}<button class="chip" style="border:1.5px dashed var(--ink)" data-a="openCatalog" data-v="postSvc">Khác…</button></div>
      <label class="lbl mt20" for="pt">Việc cụ thể <span class="t-xs">(không bắt buộc)</span></label><div class="field"><input id="pt" data-m="pt" placeholder="${ui.ps ? 'Vd: ' + esc(POST_EX[ui.ps] || CAT[ui.ps].name.toLowerCase()) : 'Vd: khiêng tủ xuống tầng 1'}" value="${esc(ui.pt || '')}"></div>
      <span class="lbl mt20">Khi nào</span><div class="row" style="flex-wrap:wrap;gap:8px">${chips(['Ngay bây giờ', 'Tối nay', 'Ngày mai'], 'pw', 'postWhen')}</div>
      <span class="lbl mt20">Bao nhiêu tiền</span><div class="row" style="flex-wrap:wrap;gap:8px">${pp.map((v, i) => `<button class="chip${!ui.pother && ui.price === v ? ' on' : ''}" data-a="postAmt" data-v="${v}">${k(v)}${i === 0 && ui.ps && svcSummary(ui.ps).n ? '<span class="t-xs" style="margin-left:6px;color:inherit;opacity:.7">giá chung</span>' : ''}</button>`).join('')}<button class="chip${ui.pother ? ' on' : ''}" style="${ui.pother ? '' : 'border:1.5px dashed var(--ink)'}" data-a="postAmt" data-v="other">Khác…</button></div>
      ${ui.pother ? `<div class="field mt8"><input id="pp" inputmode="numeric" data-money="price" data-r placeholder="${isUS() ? 'Vd: 30' : 'Vd: 150.000'}" value="${ui.price ? toDisp(ui.price).toLocaleString(loc()) : ''}"><span class="t-sm s">${csym()}</span></div>` : ''}
      ${ui.ps ? `<p class="t-xs" style="margin:6px 0 0">Người quanh đây thường lấy ${svcSummary(ui.ps).n ? 'từ ' + vnd(svcSummary(ui.ps).min) : 'khoảng 100.000đ'} cho việc này.</p>` : ''}
      <span class="lbl mt20">Ở đâu</span><div class="field">${ic('pin', 18)}<input data-m="pa" value="${esc(ui.pa !== undefined ? ui.pa : (isEN() ? 'Current location · ' : 'Vị trí hiện tại · ') + AREA)}"></div>
      <div class="row mt8" style="flex-wrap:wrap;gap:8px">${chips([3, 5, 10].map(x => `Trong ${x} ${isUS() ? 'mi' : 'km'}`), 'pr', 'postRad')}</div>
      <label class="lbl mt20" for="pd">Mô tả thêm <span class="t-xs">(không bắt buộc)</span></label><div class="field ta"><textarea id="pd" data-m="pd" rows="3" placeholder="Tầng mấy, có thang máy không, cần mang gì…">${esc(ui.pd || '')}</textarea></div>
      <label class="chk mt12"><input type="checkbox" data-m="pv" ${ui.pv ? 'checked' : ''}> Chỉ nhận người đã xác minh</label></div>
      <div class="foot" style="padding-top:8px"><button class="btn pri lg" data-a="postJob" ${ok ? '' : 'disabled'}>${ok ? 'Đăng việc · ' + k(ui.price) : 'Chọn loại việc và giá'}</button></div></div>`;
  };


  /* Hoạt động */
  SCR.activity = () => {
    const now = Date.now();
    const items = S.convos.filter(c => !isBlocked(c.pid)).map(c => ({ c, s: status(c), t: c.t, A: c.role === 'A', dl: c.deadline || 0 }))
      .concat(S.myJobs.filter(j => j.st === 'open' || j.st === 'expired').map(j => ({ j, A: true, t: j.t, dl: j.deadline || 0, s: j.st === 'expired' ? { grp: 'done', act: '' } : { grp: 'wait', act: '' } })))
      .filter(x => ui.as === undefined || !norm(ui.as).trim() || norm([(x.j || x.c).title, (x.j || x.c).buy ? itemsTxt((x.j || x.c).buy) : '', CAT[x.j ? x.j.s : x.c.s].name, x.c ? person(x.c.pid).name : ''].join(' ') + ' ' + xlate(CAT[x.j ? x.j.s : x.c.s].name)).includes(norm(ui.as).trim()));
    const seeking = ui.as !== undefined;
    const need = items.filter(x => x.s.grp === 'need').sort((a, b) => ((a.dl > now ? a.dl : 9e15) - (b.dl > now ? b.dl : 9e15)) || b.t - a.t);
    const live = items.filter(x => x.s.grp === 'wait' || x.s.grp === 'doing').sort((a, b) => b.t - a.t);
    const done = items.filter(x => x.s.grp === 'done').sort((a, b) => b.t - a.t);
    // biểu tượng dịch vụ kèm dấu vai trò ở góc: người = bạn nhờ, cặp = bạn làm
    const icon = (sid, A, size) => `<span style="position:relative;display:flex;flex-shrink:0">${svcIco(sid, size)}<span title="${A ? 'Bạn nhờ' : 'Bạn làm'}" style="position:absolute;right:-4px;bottom:-4px;width:20px;height:20px;border-radius:99px;border:2px solid #fff;background:${A ? 'var(--ink)' : 'var(--lime)'};display:flex;align-items:center;justify-content:center">${A ? ic('person', 11, { fill: '#fff', stroke: '#fff' }) : ic('bag', 11, { sw: 2.4 })}</span></span>`;
    const title = x => esc(ttl(x.j || x.c));
    const price = x => k(x.j ? x.j.price : total(x.c));
    const go = x => x.j ? `/myjob/${x.j.id}` : `/chat/${x.c.id}`;
    const name = x => x.j ? 'Bạn đăng' : esc(person(x.c.pid).name);
    // trạng thái ngắn, 2–3 chữ
    const short = x => {
      if (x.j) return x.j.st === 'expired' ? 'Hết giờ' : 'Đang tìm người';
      const c = x.c;
      if (c.st === 'billSent' && c.disputed) return 'Đang khiếu nại';
      if (c.st === 'billSent' && c.nr) return x.A ? 'Chưa thấy tiền' : (c.nrOver ? 'Chưa có tiền' : 'Chờ kiểm tra');
      const T = x.A ? { sent: 'Chờ trả lời', declined: 'Đã từ chối', accepted: 'Chờ chốt đơn', proposed: 'Đã gửi chốt đơn', working: 'Đang làm', reported: 'Đã báo xong', billSent: 'Chờ xác nhận', paid: c.reviewed ? 'Hoàn thành' : 'Chưa đánh giá', cancelled: 'Đã hủy' }
        : { incoming: 'Lời nhờ mới', declinedMe: 'Bạn từ chối', applied: 'Chờ được chọn', notChosen: 'Không được chọn', accepted: 'Được chọn', proposed: 'Chờ đồng ý', working: 'Đang làm', reported: 'Chờ chuyển tiền', billSent: 'Đã chuyển tiền', paid: c.reviewed ? 'Hoàn thành' : 'Chưa đánh giá', cancelled: 'Đã hủy' };
      return T[c.st] || '';
    };
    const btn = x => {
      if (x.j) return '';
      const c = x.c;
      if (c.st === 'billSent' && (c.nr || c.disputed)) return x.s.grp === 'need' ? x.s.act : '';
      return x.A ? { declined: 'Tìm khác', proposed: 'Chốt đơn', reported: 'Trả tiền', paid: 'Đánh giá' }[c.st] : { incoming: 'Trả lời', accepted: 'Chốt đơn', billSent: 'Nhận tiền', paid: 'Đánh giá' }[c.st];
    };
    const head = (t, n, extra) => `<div class="row" style="margin:22px 4px 10px;gap:8px"><b style="font-size:18px">${t}</b>${n ? `<span class="t-sm s">${n}</span>` : ''}<span class="grow"></span>${extra || ''}</div>`;
    let body = '';
    const sid = x => x.j ? x.j.s : x.c.s;
    // Theo dõi trực tiếp – việc gấp nhất to ở trên, tiền +/− thay cho nhãn vai trò, vòng đếm ngược quanh biểu tượng
    if (items.length) {
      const day = 86400000; const t0 = new Date(); t0.setHours(0, 0, 0, 0);
      const amt = x => x.j ? x.j.price + (x.j.buy ? x.j.buy.max : 0) : earned(x.c);
      const money = (x, size, faded) => `<b style="font-size:${size || 15}px;white-space:nowrap;color:${faded ? 'var(--mut)' : x.A ? 'var(--ink)' : '#4E7000'}">${x.A ? '−' : '+'}${k(amt(x))}</b>`;
      const ring = (x, size) => {
        const live = x.dl > now && (!x.c || ['sent', 'incoming', 'proposed', 'applied'].includes(x.c.st)) && x.s.grp !== 'done';
        const R = size / 2 + 4, C = 2 * Math.PI * R, W = size + 12;
        const ico = icon(sid(x), x.A, size);
        if (!live) return `<span style="flex-shrink:0;padding:6px">${ico}</span>`;
        return `<span style="position:relative;flex-shrink:0;width:${W}px;height:${W}px;display:flex;align-items:center;justify-content:center"><svg width="${W}" height="${W}" style="position:absolute;inset:0;transform:rotate(-90deg)"><circle cx="${W / 2}" cy="${W / 2}" r="${R}" fill="none" stroke="var(--line)" stroke-width="3"/><circle data-ring="${x.dl}" data-c="${C}" cx="${W / 2}" cy="${W / 2}" r="${R}" fill="none" stroke="var(--amber)" stroke-width="3" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - Math.min(1, (x.dl - now) / 900000))}"/></svg>${ico}</span>`;
      };
      const step = x => { if (x.j) return 0; return ({ proposed: 1, working: 2, reported: 3, billSent: 3, paid: 4 })[x.c.st] || 0; };
      const say = x => {
        if (x.j) return 'Đã báo cho người quanh bạn, ai nhận trước thì làm';
        const c = x.c, n = `<b>${esc(person(c.pid).name)}</b>`, v = `<b>${vnd(total(c))}</b>`;
        const T = x.A ? { sent: `Đã nhờ ${n}, đang chờ trả lời`, declined: `${n} đang bận, nhờ người khác nhé`, accepted: `${n} đã nhận, đang soạn chốt đơn`, proposed: `${n} gửi chốt đơn ${v}, chờ bạn đồng ý`, working: `${n} đang làm cho bạn`, reported: `${n} làm xong rồi, chuyển ${v} nhé`, billSent: `Đã chuyển tiền, chờ ${n} xác nhận`, paid: `Xong việc, đánh giá ${n} nhé` }
          : { incoming: `${n} nhờ bạn, ${esc(c.when.toLowerCase())}, ${esc(c.place)}`, accepted: `${n} đã chọn bạn, gửi chốt đơn để bắt đầu`, proposed: `Chờ ${n} đồng ý chốt`, working: `Bạn đang làm cho ${n}`, reported: `Chờ ${n} chuyển ${v}`, billSent: `${n} báo đã chuyển ${v}, kiểm tra tài khoản nhé`, paid: `Xong việc, đánh giá ${n} nhé` };
        if (c.st === 'billSent' && c.disputed) return `Đã gửi khiếu nại về ${v}, Nhờ Tí sẽ liên hệ trong 24 giờ`;
        if (c.st === 'billSent' && c.nr) return x.A ? `${n} báo chưa thấy ${v}, bạn kiểm tra lại nhé` : (c.nrOver ? `Đã quá 10 phút mà chưa thấy ${v}` : `Đã nhắc ${n} kiểm tra lại ${v}`);
        return T[c.st] || short(x);
      };
      const steps = x => { const n = step(x); return `<div class="row" style="gap:6px;margin-top:14px">${['Nhờ', 'Chốt', 'Làm', 'Tiền'].map((l, i) => `<span class="col grow" style="gap:6px"><span class="${i === n ? 'stepnow' : ''}" style="height:5px;border-radius:9px;transition:background .6s ease;background:${i < n ? 'var(--ink)' : i === n ? 'var(--lime)' : 'var(--line)'}"></span><span style="font-size:12px;font-weight:${i === n ? 700 : 500};color:${i <= n ? 'var(--ink)' : 'var(--mut)'}">${l}</span></span>`).join('')}</div>`; };
      const act = (x, cls, h) => { const b2 = btn(x); if (!b2) return ''; return x.j ? `<span class="btn ${cls}" style="height:${h}px">${b2}</span>` : `<button class="btn ${cls}" style="height:${h}px" data-a="quick" data-v="${x.c.id}">${b2}</button>`; };
      const hero = need[0] || live.find(x => x.s.grp === 'doing') || live[0];
      const rest = need.filter(x => x !== hero);
      const waiting = live.filter(x => x !== hero);
      const heroHtml = hero ? `<div class="card" data-go="${go(hero)}" style="margin-top:14px;padding:16px;cursor:pointer;box-shadow:0 8px 28px rgba(18,18,18,.08)${hero.s.grp === 'need' ? ';border:1.5px solid var(--lime)' : ''}">
        <div class="row" style="gap:12px;align-items:flex-start">${ring(hero, 52)}<span class="col grow" style="min-width:0;gap:4px;padding-top:6px"><b style="font-size:18px;line-height:1.3">${title(hero)}</b><span class="row t-xs" style="gap:6px">${hero.dl > now && hero.s.grp !== 'done' && (!hero.c || ['sent', 'incoming', 'proposed', 'applied'].includes(hero.c.st)) ? `${ic('clock', 12)}<span data-cd="${hero.dl}"></span>` : esc(hero.c ? hero.c.when : hero.j.when)}</span></span><span style="padding-top:8px">${money(hero, 20)}</span></div>
        <p style="margin:12px 0 0;font-size:15px;line-height:1.45">${say(hero)}</p>${steps(hero)}
        ${hero.s.grp === 'need' ? `<div style="margin-top:14px">${act(hero, 'pri', 48)}</div>` : ''}</div>` : '';
      const row = (x, i, kind) => `<div class="row" data-go="${go(x)}" style="gap:8px;padding:6px 8px 6px 4px;cursor:pointer;${i ? 'border-top:1px solid var(--line);' : ''}${kind === 'done' ? 'opacity:.6;' : ''}">${ring(x, 38)}<span class="col grow" style="min-width:0;gap:2px"><b class="ell" style="font-size:15px">${title(x)}</b><span class="t-xs ell">${name(x)} · ${kind === 'need' ? money(x, 12) : short(x)}</span></span>${kind === 'need' ? act(x, 'sm lime auto', 36).replace(/height:36px/, 'height:36px;padding:0 14px') : money(x, 15, kind === 'done')}</div>`;
      const wk = items.filter(x => x.c && x.c.st === 'paid' && x.t > now - 7 * day);
      const earn = wk.filter(x => !x.A).reduce((a, x) => a + amt(x), 0), spend = wk.filter(x => x.A).reduce((a, x) => a + amt(x), 0);
      const grp = (arr) => { const g = {}; arr.forEach(x => { const l = x.t >= t0 ? 'Hôm nay' : x.t >= t0 - day ? 'Hôm qua' : 'Trước đó'; (g[l] = g[l] || []).push(x); }); return g; };
      if (seeking) { const all = need.concat(live, done); body = `<p class="t-sm s" style="margin:14px 4px 10px">${all.length} việc</p><div class="card" style="overflow:hidden">${all.map((x, i) => row(x, i, x.s.grp === 'need' ? 'need' : x.s.grp === 'done' ? 'done' : 'live')).join('')}</div>`; } else {
      body = heroHtml;
      if (rest.length) body += head('Cũng cần bạn', rest.length) + `<div class="card" style="overflow:hidden">${rest.map((x, i) => row(x, i, 'need')).join('')}</div>`;
      if (waiting.length) body += head('Đang chờ người khác', waiting.length) + `<div class="card" style="overflow:hidden">${waiting.map((x, i) => row(x, i, 'live')).join('')}</div>`;
      if (done.length) { body += head('Lịch sử', '', `<button class="link" data-a="toggleDone">${ui.showDone ? 'Ẩn' : 'Xem'}</button>`); if (ui.showDone) { const g = grp(done); body += Object.keys(g).map(l => `<p class="t-xs s" style="margin:4px 4px 6px">${l}</p><div class="card" style="overflow:hidden;margin-bottom:10px">${g[l].map((x, i) => row(x, i, 'done')).join('')}</div>`).join(''); } }
      body = `<div class="row" data-go="/income" style="gap:8px;margin-top:12px;cursor:pointer"><span class="pill" style="background:#EEF8D6;color:#4E7000;height:32px;padding:0 12px;font-size:13px">7 ngày · kiếm +${k(earn)}</span><span class="pill" style="height:32px;padding:0 12px;font-size:13px">chi −${k(spend)}</span>${ic('chevR', 16)}</div>` + body;
      }
    }
    if (!items.length) body = `<div class="empty">${ic('clip', 40)}<b>${seeking ? 'Không tìm thấy việc nào' : 'Chưa có gì ở đây'}</b><span class="t-sm">${seeking ? 'Thử tên người hoặc tên việc khác.' : 'Việc bạn nhờ và việc bạn nhận sẽ hiện ở đây.'}</span></div>`;
    else if (!need.length && !seeking) body = `<div class="row" style="margin-top:16px;gap:10px;padding:12px 14px;border-radius:16px;background:#F6FCE3"><span class="dot"></span><span style="font-size:14px;font-weight:600">Không có gì cần bạn lúc này</span></div>` + body;
    return `<div class="top" style="padding-top:calc(var(--st) + 16px)">${seeking ? `<div class="field grow" style="height:48px;margin:0">${ic('search', 18)}<input id="as" data-m="as" data-r autocomplete="off" enterkeyhint="search" placeholder="Tên người hoặc tên việc" value="${esc(ui.as)}"></div>` : '<h1 class="h-xl grow">Hoạt động</h1>'}<button class="ib" data-a="actSearch" aria-label="${seeking ? 'Đóng tìm' : 'Tìm'}">${ic(seeking ? 'x' : 'search')}</button></div>
      <div class="body pad" style="padding-bottom:16px">${body}</div>
      ${tabbar('activity')}`;
  };

  /* Trò chuyện – đơn ghim ở đầu */
  SCR.chat = (r) => {
    const c = convo(r.id); if (!c) return SCR.activity(r);
    const p = person(c.pid); const A = c.role === 'A'; const n = p.name;
    const live = ['working', 'reported', 'billSent'].includes(c.st);
    const sub = A ? (c.st === 'sent' ? `<span class="dot hollow"></span>Thường trả lời ${p.reply}` : live ? `<span class="dot"></span>${c.st === 'working' ? 'Đang làm việc của bạn' : 'Đã báo xong'}` : (p.status === 'ready' ? `<span class="dot"></span>Sẵn sàng` : `<span class="dot hollow"></span>Online 20 phút trước`)) : `<span class="dot"></span>Online · ★ ${star(p.star)}`;
    const head = `<div class="top">${backBtn('/activity')}<button data-go="/p/${c.pid}${A ? '?s=' + c.s : ''}" style="border:none;background:none;padding:0" aria-label="Xem hồ sơ">${av(c.pid, 40, { ring: A && live })}</button><div class="col grow gap4" style="min-width:0"><span class="row" style="gap:5px;font-size:16px;font-weight:700">${esc(n)}${p.verified ? vbadge() : ''}</span><span class="row t-xs s" style="gap:6px">${sub}</span></div><button class="ib" data-a="openMenu" data-v="${c.id}" aria-label="Tuỳ chọn">${ic('more', 20, { fill: '#121212' })}</button></div>`;
    // trạng thái ghim
    const S2 = pinAct(c);
    const subline = c.buy && c.st !== 'paid' ? (c.buy.real ? 'Món ' + k(c.buy.real) : 'Món tối đa ' + k(c.buy.max)) + ' · công ' + k(unitP(c)) : c.st === 'working' ? 'Đang làm · ' + esc(c.when) : c.st === 'paid' ? 'Hoàn thành' : esc(c.when) + ' · ' + esc(c.place);
    const pin = `<div class="pin"><button class="row" data-a="togglePin" style="width:100%;gap:12px;padding:12px 14px;border:none;background:none;text-align:left">${svcIco(c.s, 44, !['cancelled', 'declined', 'declinedMe', 'notChosen', 'expired'].includes(c.st))}<span class="col grow" style="min-width:0;gap:2px"><b class="ell" style="font-size:16px"${c.tu && !c.buy ? ' data-u="1"' : ''}>${esc(ttl(c))}</b><span class="t-xs ell">${subline}</span></span><span class="price">${k(total(c))}</span>${ic(ui.pinOpen ? 'chevU' : 'chevD', 20)}</button>
      ${c.buy && (ui.pinOpen || !['paid', 'cancelled', 'expired', 'declined', 'declinedMe'].includes(c.st)) ? `<div class="bsep" style="margin:0 14px;padding:8px 0 10px">${buyList(c.buy, { max: ui.pinOpen || (!A && c.st === 'working' && !c.buy.got) ? 0 : 4, tick: !A && c.st === 'working' && !c.buy.got ? c.id : '' })}</div>` : ''}
      ${ui.pinOpen ? `<div class="col gap8" style="padding:4px 14px 14px;border-top:1px dashed var(--line)">${c.buy ? '' : `<div class="kv mt8"><span>Việc</span><span${c.tu ? ' data-u="1"' : ''}>${esc(c.desc || c.title)}</span></div>`}<div class="kv"><span>Khi nào</span><span>${esc(c.when)}</span></div><div class="kv"><span>Ở đâu</span><span>${['working', 'reported', 'billSent', 'paid'].includes(c.st) ? esc(c.addr) : esc(c.place) + '<br><span class="t-xs">Địa chỉ đầy đủ hiện khi hai bên chốt đơn</span>'}</span></div>${c.buy ? `<div class="kv"><span>Mua ở đâu</span><span${c.tu && c.buy.shop ? ' data-u="1"' : ''}>${esc(shopTxt(c.buy))}</span></div><div class="kv"><span>Tiền món</span><span>${c.buy.real ? vnd(c.buy.real) : 'tối đa ' + vnd(c.buy.max)}</span></div><div class="kv"><span>Tiền công</span><span>${vnd(unitP(c))}</span></div>` : `<div class="kv"><span>Giá</span><span>${vnd(unitP(c))} / ${esc(unitN(c))}${c.qty > 1 ? ' × ' + c.qty : ''}</span></div>`}<div class="kv"><span>${A ? 'Người làm' : 'Người nhờ'}</span><span>★ ${star(p.star)}${p.verified ? ' · đã xác minh CCCD' : ''}</span></div></div>` : ''}
      ${S2 ? `<div class="act"><div class="msg"><span class="dot ${S2.dot || ''}"></span><span class="grow">${S2.text}</span>${S2.cd ? `<span class="t-xs b" style="color:var(--ink)" data-cd="${S2.cd}"></span>` : ''}</div>${S2.btns && S2.btns.length ? `<div class="${S2.btns.filter(b => b[1] !== 'lnk').length > 1 ? 'g2' : 'col gap8'}">${S2.btns.map(b => `<button class="btn sm ${b[1]}" data-a="${b[2]}" data-v="${c.id}">${b[0]}</button>`).join('')}</div>` : ''}</div>` : ''}</div>`;
    const msgs = c.msgs.map((m, i) => msgHtml(c, m, i)).join('') + (typing[c.id] ? '<div class="typing"><i></i><i></i><i></i></div>' : '');
    const qrs = quickReplies(c);
    const wb = willBlock(c.pid) ? `<div class="row" style="gap:10px;margin:8px 20px 0;padding:8px 8px 8px 14px;border-radius:14px;background:var(--soft)">${ic('clock', 16)}<span class="grow" style="font-size:13px;line-height:1.4">Sẽ chặn ${esc(n)} khi xong đơn này</span><button class="btn sm out auto" style="height:32px" data-a="cancelBlock" data-v="${c.pid}">Bỏ</button></div>` : '';
    if (isBlocked(c.pid)) return `${head}${pin}<div class="body"><div class="msgs">${msgs}</div></div><div class="foot"><p class="t-sm center" style="margin:0">Bạn đã chặn ${esc(n)}. Hai bên không nhắn được cho nhau.</p><button class="btn out" data-a="unblock" data-v="${c.pid}">Bỏ chặn</button></div>`;
    return `${head}${pin}${wb}<div class="body"><div class="msgs">${msgs}</div></div>
      <div class="pad" style="padding-top:6px;padding-bottom:calc(var(--sb) + 14px);display:flex;flex-direction:column;gap:10px">${qrs.length ? `<div class="qr">${qrs.map(q => `<button data-a="say" data-v="${esc(q)}">${esc(q)}</button>`).join('')}</div>` : ''}
      <div class="composer"><button class="plus" data-a="sendPhoto" aria-label="Gửi ảnh">${ic('image')}</button><input id="msg" data-m="msg" data-enter="send" enterkeyhint="send" autocomplete="off" placeholder="Nhắn cho ${esc(n)}…" value="${esc(ui.msg || '')}"><button class="send" data-a="send" aria-label="Gửi">${ic('arrow', 20, { stroke: '#C8F43C', sw: 2.5 })}</button></div></div>`;
  };
  function pinAct(c) {
    const n = person(c.pid).name;
    if (c.buy && c.role === 'A') {
      if (c.st === 'working' && !c.buy.got) return { text: esc(n) + ' đang đi mua', btns: canSwap(c) ? [['Hủy đơn', 'out', 'askCancel'], ['Đổi người khác', 'out', 'swap']] : [['Hủy đơn', 'out', 'askCancel']] };
      if (c.st === 'working') return { text: 'Đã mua xong · đang mang tới. Đơn không hủy được nữa.' };
      if (c.st === 'reported') return { text: esc(n) + ' đã tới · nhận đồ rồi trả ' + vnd(total(c)), btns: [['Có vấn đề', 'out', 'issue'], ['Trả tiền', 'pri', 'openPay']] };
    }
    if (c.buy && c.role === 'B') {
      if (c.st === 'working' && !c.buy.got) return { text: 'Đi mua, đừng quá ' + vnd(c.buy.max), btns: [['Đã mua xong', 'pri', 'openBought'], ['Không làm được nữa', 'lnk', 'askCancel']] };
      if (c.st === 'working') return { text: 'Mang tới giao, thu ' + vnd(total(c)), btns: [['Nhận tiền mặt', 'out', 'cash'], ['Đã giao, gửi QR', 'pri', 'report'], ['Người nhờ không nhận đồ', 'lnk', 'openNoShow']] };
    }
    const T = {
      A: {
        sent: { dot: 'amber', text: 'Đã gửi · chờ ' + esc(n) + ' trả lời', cd: c.deadline, btns: [['Hủy nhờ', 'out', 'askCancel']] },
        declined: { dot: 'grey', text: esc(n) + ' đã từ chối', btns: [['Tìm người khác', 'pri', 'findOther']] },
        accepted: { dot: 'amber', text: esc(n) + ' đã nhận · đang soạn chốt đơn' },
        proposed: { dot: 'amber', text: esc(n) + ' gửi chốt đơn · chờ bạn đồng ý', cd: c.deadline },
        working: { text: (c.fromJob ? esc(n) + ' đã nhận việc' : 'Đã chốt · ' + esc(n) + ' đang làm'), btns: canSwap(c) ? [['Hủy đơn', 'out', 'askCancel'], ['Đổi người khác', 'out', 'swap']] : [['Hủy đơn', 'out', 'askCancel']] },
        reported: { text: esc(n) + ' báo xong · chờ bạn thanh toán', btns: [['Có vấn đề', 'out', 'issue'], ['Xem thanh toán', 'pri', 'openPay']] },
        billSent: c.nr ? { dot: 'amber', text: esc(n) + ' báo chưa thấy tiền · kiểm tra lại giúp nhé', btns: [['Gửi lại bill', 'pri', 'resendBill']] } : { dot: 'amber', text: 'Đã gửi bill · chờ ' + esc(n) + ' xác nhận' },
        paid: c.reviewed ? { text: 'Hoàn thành · bạn đã đánh giá ' + '★'.repeat(c.reviewed) } : { text: 'Đã thanh toán · hoàn thành', btns: [['Đánh giá ' + esc(n), 'pri', 'review']] },
        cancelled: { dot: 'grey', text: 'Đơn đã hủy' + (c.reason ? ' · ' + esc(c.reason) : ''), btns: [['Nhờ lại', 'out', 'reRequest']] },
        expired: c.exp === 'me' ? { dot: 'grey', text: 'Chốt đơn hết hạn · bạn chưa đồng ý', btns: [['Nhờ lại', 'pri', 'reRequest']] } : { dot: 'grey', text: 'Hết giờ · ' + esc(n) + ' chưa trả lời', btns: [['Tìm người khác', 'pri', 'findOther']] }
      },
      B: {
        incoming: { dot: 'amber', text: esc(n) + ' nhờ bạn · trả lời trước khi hết giờ', cd: c.deadline, btns: [['Từ chối', 'out', 'decline'], ['Nhận việc', 'pri', 'accept']] },
        declinedMe: { dot: 'grey', text: 'Bạn đã từ chối · người nhờ được báo để tìm người khác', btns: [['Hoàn tác', 'out', 'undoDecline']] },
        applied: { dot: 'amber', text: 'Đã bấm Để tôi · chờ người nhờ chọn', cd: c.deadline, btns: [['Rút lại', 'out', 'withdraw']] },
        notChosen: { dot: 'grey', text: 'Người nhờ đã chọn người khác' },
        accepted: { text: 'Bạn đã nhận · gửi thẻ Chốt đơn để bắt đầu', btns: [['Gửi thẻ Chốt đơn', 'pri', 'composeChot']] },
        proposed: { dot: 'amber', text: 'Đã gửi chốt đơn · chờ ' + esc(n) + ' đồng ý', cd: c.deadline },
        working: { text: 'Bạn đang làm việc này', btns: [['Nhận tiền mặt', 'out', 'cash'], ['Báo xong', 'pri', 'report'], ['Không làm được nữa', 'lnk', 'askCancel']] },
        reported: { dot: 'amber', text: 'Đã gửi thông tin thanh toán · chờ ' + esc(n) + ' chuyển tiền' },
        billSent: c.disputed ? { dot: 'amber', text: 'Đã gửi khiếu nại · Nhờ Tí sẽ liên hệ hai bên trong 24 giờ', btns: [['Đã nhận được tiền', 'lime', 'gotMoney']] }
          : c.nrOver ? { dot: 'amber', text: 'Quá 10 phút mà chưa thấy tiền', btns: [['Nhắn ' + esc(n), 'out', 'nudge'], ['Khiếu nại', 'pri', 'openDispute'], ['Đã nhận tiền', 'lnk', 'gotMoney']] }
          : c.nr ? { dot: 'amber', text: 'Đã nhắc ' + esc(n) + ' · chờ kiểm tra lại', cd: c.nrDl, btns: [['Đã nhận tiền', 'lime', 'gotMoney']] }
          : { text: esc(n) + ' đã gửi bill · kiểm tra tài khoản rồi xác nhận', btns: [['Chưa thấy tiền', 'out', 'notYet'], ['Đã nhận tiền', 'lime', 'gotMoney']] },
        paid: c.reviewed ? { text: 'Hoàn thành · bạn đã đánh giá ' + '★'.repeat(c.reviewed) } : { text: 'Đã nhận tiền · hoàn thành', btns: [['Đánh giá ' + esc(n), 'pri', 'review']] },
        cancelled: { dot: 'grey', text: 'Đơn đã hủy' + (c.reason ? ' · ' + esc(c.reason) : '') },
        expired: { dot: 'grey', text: c.exp === 'me' ? 'Hết giờ · lời nhờ đã đóng vì bạn chưa trả lời' : 'Hết giờ · ' + esc(n) + ' chưa phản hồi' }
      }
    };
    return T[c.role][c.st];
  }
  function quickReplies(c) {
    const A = c.role === 'A';
    const m = A ? { sent: ['Bạn tới được không?', 'Giá này ổn chứ?'], proposed: ['Bạn tới lúc mấy giờ?', 'Có cần chuẩn bị gì không?'], working: c.buy ? ['Bạn tới chưa?', 'Tới nơi gọi mình nhé', 'Cho mình thêm đũa, tương ớt'] : ['Bạn tới chưa?', 'Nhà ở tầng 3 nhé', 'Mình để cửa mở'], reported: ['Đã nhận, cảm ơn bạn', 'Chưa ổn, mình nhắn lại'], billSent: ['Bạn kiểm tra giúp mình'] }
      : { incoming: ['Hỏi thêm chi tiết', 'Đề xuất giá khác', 'Hẹn giờ khác'], accepted: ['Mình tới trong ~10 phút', 'Cần mang dụng cụ không?'], applied: ['Mình tới trong ~10 phút'], working: c.buy ? ['Quán hết món này, đổi món khác nhé?', 'Mình đang mang tới', 'Mình tới rồi'] : ['Mình đang tới', 'Mình tới rồi', 'Gửi ảnh việc đã làm'], reported: ['Bạn kiểm tra giúp mình'], billSent: ['Mình nhận được rồi, cảm ơn'] };
    if (c.st === 'billSent' && c.nr) return A ? ['Mình gửi lại bill nhé'] : ['Bạn xem lại giúp mình nhé'];
    return m[c.st] || [];
  }
  function msgHtml(c, m, i) {
    const n = person(c.pid).name; const A = c.role === 'A';
    if (m.k === 'sug') {
      const ids = (m.ids || []).filter(pid => !isBlocked(pid));
      return `<div class="card" style="align-self:stretch;overflow:hidden"><div style="padding:12px 14px 6px"><b style="font-size:15px">${ids.length} người khác đang rảnh gần bạn</b></div>${ids.map(pid => { const q = person(pid); return `<button class="row" data-go="/p/${pid}?s=${c.s}" style="width:100%;gap:12px;padding:10px 14px;border:none;border-top:1px solid var(--line);background:none;text-align:left">${av(pid, 40)}<span class="col grow" style="min-width:0;gap:2px"><span class="row" style="gap:5px;font-weight:700;font-size:15px">${esc(q.name)}${q.verified ? vbadge(14) : ''}</span><span class="t-xs">★ ${star(q.star)} · ${km(q.dist)} · ${q.status === 'ready' ? 'sẵn sàng' : 'đang bận'}</span></span><span class="btn sm out auto" style="height:36px">Nhờ</span></button>`; }).join('')}</div>`;
    }
    if (m.f === 'sys') return `<span class="sys">${esc(m.x)} · ${m.t}</span>`;
    if (m.k === 'chot') return chotCard(c, m, i);
    if (m.k === 'pay') {
      const mine = m.f === 'me';
      return `<button class="card row" ${!mine ? 'data-a="openPay" data-v="' + c.id + '"' : ''} style="align-self:${mine ? 'flex-end' : 'flex-start'};max-width:84%;padding:12px 14px;gap:12px;text-align:left"><span class="ico lime" style="width:40px;height:40px;border-radius:99px">${ic('card', 20)}</span><span class="col grow"><b style="font-size:14px">${mine ? 'Bạn đã gửi thông tin thanh toán' : esc(n) + ' đã gửi thông tin thanh toán'}</b><span class="t-xs">${vnd(total(c))}${mine ? ' · ' + esc((S.me.bank || {}).bank || 'tiền mặt') : ' · bấm để xem'}</span></span>${mine ? '' : ic('chevR', 18)}</button>`;
    }
    if (m.k === 'bill') {
      const mine = m.f === 'me';
      return `<div class="col" style="align-self:${mine ? 'flex-end' : 'flex-start'};gap:4px"><div style="width:180px;height:210px;border-radius:16px;background:linear-gradient(160deg,#EDEBE4,#DCD9CF);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;border:1px solid var(--hair)">${ic('image', 32, { stroke: '#8A8880' })}<span class="t-xs center">Ảnh bill chuyển khoản<br><b style="color:var(--ink)">${vnd(total(c))}</b></span></div><span class="t-xs" style="text-align:${mine ? 'right' : 'left'}">${m.t}</span></div>`;
    }
    if (m.k === 'rcpt') { const mine = m.f === 'me'; return `<div class="card row" style="align-self:${mine ? 'flex-end' : 'flex-start'};width:84%;padding:12px 14px;gap:12px">${m.src ? `<img src="${m.src}" alt="Ảnh hóa đơn" style="width:56px;height:72px;object-fit:cover;border-radius:10px;flex-shrink:0">` : `<span style="width:56px;height:72px;border-radius:10px;background:var(--soft);display:flex;align-items:center;justify-content:center;flex-shrink:0">${ic('image', 22, { stroke: '#8A8880' })}</span>`}<span class="col grow" style="gap:2px"><b style="font-size:15px">Đã mua xong</b><span class="t-xs">Tiền món ${vnd(c.buy.real)}</span><span class="t-xs">Công ${vnd(unitP(c))}</span><b style="font-size:15px">Tổng ${vnd(total(c))}</b></span></div>`; }
    if (m.k === 'photo') return m.src ? `<button data-a="viewPhoto" data-v="${c.id}|${i}" aria-label="Xem ảnh" style="align-self:${m.f === 'me' ? 'flex-end' : 'flex-start'};max-width:62%;padding:0;border:none;background:none"><img src="${m.src}" alt="Ảnh đã gửi" style="display:block;max-width:100%;max-height:260px;border-radius:18px"></button>` : `<div class="bub out">Ảnh cũ, bản demo không giữ lại</div>`;
    return `<div class="bub ${m.f === 'me' ? 'out' : 'in'}"${m.u ? ' data-u="1"' : ''}>${esc(m.x)}</div>`;
  }
  function chotCard(c, m, i) {
    const lastChot = c.msgs.map(x => x.k).lastIndexOf('chot') === i;
    const n = person(c.pid).name; const A = c.role === 'A';
    const done = ['working', 'reported', 'billSent', 'paid'].includes(c.st) && lastChot;
    const editable = A && c.st === 'proposed' && lastChot;
    const cancelled = c.st === 'cancelled' && lastChot;
    const from = m.f === 'me' ? 'bạn' : n;
    let body = `<div class="row" style="gap:12px;padding:12px 0">${svcIco(c.s, 40)}<span class="col"><b style="font-size:16px">${esc(CAT[c.s].name)}</b><span class="t-xs">${esc(c.title)}</span></span></div>`;
    if (editable) {
      body += (c.units.length > 1 ? `<div class="col gap8" style="padding:12px 0;border-top:1px solid var(--line)"><span class="t-sm">Tính theo</span><div class="seg">${c.units.map((u, j) => `<button class="${c.ui === j ? 'on' : ''}" data-a="chotUnit" data-v="${c.id}|${j}">${esc(u[1].charAt(0).toUpperCase() + u[1].slice(1))} · ${k(u[0])}</button>`).join('')}</div></div>` : '')
        + `<div class="ln"><span>Số lượng</span><div class="stepper"><button data-a="chotQty" data-v="${c.id}|-1" aria-label="Bớt">${ic('minus', 16)}</button><span>${c.qty} ${esc(unitN(c))}</span><button data-a="chotQty" data-v="${c.id}|1" aria-label="Thêm">${ic('plus', 16)}</button></div></div>`;
    } else {
      body += `<div class="ln"><span>Tính theo</span><span>${c.qty} ${esc(unitN(c))} × ${vnd(unitP(c))}</span></div>`;
    }
    body += `<div class="ln"><span>Khi nào</span><span>${esc(c.when)}</span></div><div class="ln"><span>Ở đâu</span><span>${done ? esc(c.addr) : A ? 'Gửi ' + esc(n) + ' khi bạn đồng ý' : 'Hiện khi người nhờ đồng ý'}</span></div>
      <div class="row" style="justify-content:space-between;align-items:baseline;padding:12px 0 4px;border-top:1px solid var(--line)"><b style="font-size:16px">Tổng</b><span style="font-size:28px;font-weight:700;letter-spacing:-.01em">${vnd(total(c))}</span></div>`;
    if (editable) body += `<span class="t-xs" style="display:block;padding-bottom:12px">Sửa số lượng sẽ gửi lại cho ${esc(n)} xem.</span><div class="g2w"><button class="btn sm out" data-a="askCancel" data-v="${c.id}">Hủy đơn</button><button class="btn sm pri" data-a="agree" data-v="${c.id}">Đồng ý chốt</button></div>`;
    const head = done ? `<div class="head done"><b class="grow" style="font-size:16px">Đã chốt đơn</b><span class="t-xs s" style="color:var(--ink)">${m.t}</span></div>` : `<div class="head"><b class="grow" style="font-size:16px">${cancelled ? 'Đơn đã hủy' : 'Đề xuất chốt đơn'}</b><span class="t-xs s">từ ${esc(from)}</span></div>`;
    return `<div class="card chot" id="chot" style="align-self:stretch;overflow:hidden;${!lastChot || cancelled ? 'opacity:.6' : ''}">${head}<div class="col" style="padding:4px 16px 16px">${body}</div></div>`;
  }

  /* Đánh giá */
  SCR.review = (r) => {
    const c = convo(r.id); if (!c) return SCR.activity(r);
    const p = person(c.pid); const v = ui.stars || 0;
    const tags = c.role === 'A' ? ['Đúng giờ', 'Nhiệt tình', 'Cẩn thận', 'Giá hợp lý'] : ['Rõ ràng', 'Trả tiền nhanh', 'Thân thiện', 'Đúng mô tả'];
    const sel = ui.tags || [];
    return `${top('', { fb: '/chat/' + c.id })}<div class="body pad" style="padding-top:8px">
      <div class="col" style="align-items:center;gap:10px;padding:8px 0 20px;border-bottom:1px solid var(--line)"><span style="width:72px;height:72px;border-radius:99px;border:2px solid var(--ink);display:flex;align-items:center;justify-content:center">${ic('check', 30)}</span><h1 class="h-lg">Hoàn thành</h1><span class="t-sm">${esc(CAT[c.s].name)} · ${vnd(total(c))} · ${c.role === 'A' ? 'đã thanh toán' : 'đã nhận tiền'}</span></div>
      <p class="center b" style="font-size:16px;margin:24px 0 12px">Bạn thấy ${esc(p.name)} thế nào?</p>
      <div class="stars">${[1, 2, 3, 4, 5].map(i => `<button data-a="setStars" data-v="${i}" aria-label="${i} sao">${i <= v ? starIc(38) : `<svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#121212" stroke-width="1.6" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8L3.5 9.7l5.9-.9z"/></svg>`}</button>`).join('')}</div>
      ${v ? `<div class="row mt20" style="flex-wrap:wrap;gap:8px;justify-content:center">${tags.map(t => `<button class="chip${sel.includes(t) ? ' on' : ''}" style="height:40px" data-a="toggleTag" data-v="${t}">${t}</button>`).join('')}</div>` : ''}
      <label class="lbl mt24" for="rc">Một dòng nhận xét <span class="t-xs">(không bắt buộc)</span></label><div class="field ta"><textarea id="rc" data-m="rc" rows="3">${esc(ui.rc || '')}</textarea></div>
      <p class="t-xs center mt16">Điểm của hai bên chỉ hiện khi cả hai đã chấm xong.</p></div>
      <div class="foot"><button class="btn pri lg" data-a="sendReview" data-v="${c.id}" ${v ? '' : 'disabled'}>Gửi đánh giá</button><button class="link" style="align-self:center" data-back="/activity">Để sau</button></div>`;
  };


  /* ---------- Gói trả phí: giới hạn lượt chủ động ---------- */
  const FREE_LIMIT = 3;
  const dkey = (t) => { const d = t ? new Date(t) : new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const usedToday = () => (S.usage && S.usage.d === dkey()) ? S.usage.n : 0;
  const isPrem = () => !!(S.me && S.me.premium);
  const premPrice = () => isUS() ? '$7.99' : '199.000đ';
  function gate() { if (isPrem() || usedToday() < FREE_LIMIT) return true; openSheet('limit'); return false; }
  function spend() { if (isPrem()) return; S.usage = { d: dkey(), n: usedToday() + 1 }; }
  const ID_TYPES = [['id', 'Căn cước / ID card'], ['pp', 'Hộ chiếu / Passport'], ['dl', 'Bằng lái / Driver licence']];
  const idDone = () => S.me.idv && S.me.idv.st === 'ok';
  if (S.me && S.me.idv && S.me.idv.st === 'review') S.me.idv.st = 'ok';

  /* Thu nhập: gom các đơn mình làm đã được trả, cộng thêm lịch sử mẫu để biểu đồ không trống */
  const INC_SEED_DAY = [0, 240000, 0, 180000, 360000, 120000, 0];     // 7 ngày trước (từ xa tới gần, không gồm hôm nay)
  const INC_SEED_WEEK = [820000, 1150000, 640000, 1380000];            // 4 tuần trước đó
  function incomeData(mode) {
    const paid = S.convos.filter(c => c.role === 'B' && c.st === 'paid');
    const now = new Date(); const day0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const D1 = 86400000; const bars = [];
    if (mode === 'day') {
      for (let i = 6; i >= 0; i--) { const a = day0 - i * D1; const sum = paid.filter(c => c.t >= a && c.t < a + D1).reduce((x, c) => x + earned(c), 0) + (i > 0 ? INC_SEED_DAY[6 - i] : 0); bars.push({ l: i === 0 ? 'Nay' : ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][new Date(a).getDay()], v: sum }); }
    } else {
      for (let w = 4; w >= 0; w--) { const a = day0 - (w * 7 + 6) * D1, b = a + 7 * D1; const sum = paid.filter(c => c.t >= a && c.t < b).reduce((x, c) => x + earned(c), 0) + (w > 0 ? INC_SEED_WEEK[4 - w] : 0); bars.push({ l: w === 0 ? 'Tuần này' : w + ' tuần trước', v: sum }); }
    }
    const jobs = paid.filter(c => c.t >= day0 - (mode === 'day' ? 6 : 34) * D1).sort((a, b) => b.t - a.t);
    return { bars, jobs, sum: bars.reduce((x, b) => x + b.v, 0) };
  }

  /* Cá nhân */
  SCR.me = () => {
    const me = S.me;
    const li = (icon, label, right, act) => `<button class="li" ${act} style="width:100%;border-left:none;border-right:none;border-bottom:none;background:none;text-align:left">${ic(icon, 20)}<span class="grow">${label}</span>${right}</button>`;
    return `<div class="body pad" style="padding-top:calc(var(--st) + 20px);padding-bottom:16px">
      <div class="row" data-go="/edit" style="gap:14px;cursor:pointer">${av('me', 64)}<div class="col grow gap4" style="min-width:0"><span class="h-lg row" style="gap:6px">${esc(me.name)}${idDone() ? vbadge(20) : ''}${isPrem() ? premium(20) : ''}</span><span class="t-sm">${esc(me.email)} · ★ ${star(4.8)}</span></div><button class="btn sm out auto" style="height:36px" data-go="/edit">Sửa</button></div>
      <div class="row mt20" style="gap:12px;padding:16px;border-radius:24px;background:var(--ink);color:#fff"><span class="col grow gap4"><b style="font-size:16px">Sẵn sàng nhận việc</b><span class="t-xs" style="color:#D9D9D4">${me.working ? 'Bạn đang hiện trong kết quả tìm người và được báo việc mới quanh đây' : 'Đang tắt · bạn không nhận lời nhờ mới'}</span></span><button class="sw${me.working ? ' on' : ''}" data-a="toggleWorking" aria-label="Bật tắt nhận việc"></button></div>
      <div class="card mt12" style="padding:14px 16px"><div class="row"><b class="grow" style="font-size:16px">Dịch vụ của bạn</b><button class="link" data-go="/services">Sửa</button></div><div class="col mt8">${me.services.length ? me.services.map(sv => `<div class="row" style="gap:10px;padding:8px 0;border-top:1px solid var(--line)"><span class="emo" style="font-size:20px">${CAT[sv.s].icon}</span><span class="grow s" style="font-size:14px">${esc(CAT[sv.s].name)}</span><span class="t-sm" style="color:var(--ink)">${sv.prices.map(p => k(p[0]) + '/' + p[1]).join(' · ')}</span></div>`).join('') : '<span class="t-sm">Chưa có dịch vụ nào. Thêm để người quanh đây tìm thấy bạn.</span>'}</div></div>
      <div class="card list mt12" style="overflow:hidden">${li('card', 'Tài khoản nhận tiền', `<span class="t-sm s" style="color:var(--ink)">${me.bank ? esc(me.bank.bank) + ' ···· ' + esc(me.bank.no.slice(-4)) : 'Chưa thêm'}</span>${ic('chevR', 16)}`, 'data-go="/bank"')}
      ${li('globe', 'Trang web của bạn', `<span class="t-sm s ell" style="color:var(--ink);max-width:150px" data-u="1">nhoti.vn/${mySlug()}</span>${ic('chevR', 16)}`, 'data-a="openSheetBtn" data-v="myweb"')}
      ${li('cash', 'Thu nhập', ic('chevR', 16), 'data-go="/income"')}
      ${li('shield', 'Xác minh ID / Passport', idDone() ? '<span class="pill lime" style="height:28px">Đã xác minh</span>' : (S.me.idv ? '<span class="t-sm s" style="color:var(--ink)">Đang kiểm tra</span>' : '<span class="btn sm out auto" style="height:36px">Xác minh</span>'), 'data-go="/verify"')}
      ${li('crown', 'Gói trả phí', isPrem() ? '<span class="pill lime" style="height:28px">Premium</span>' : `<span class="t-sm s" style="color:var(--ink)">Còn ${Math.max(0, FREE_LIMIT - usedToday())}/${FREE_LIMIT} lượt hôm nay</span>${ic('chevR', 16)}`, 'data-go="/premium"')}
      ${li('check', 'Chỉ nhận việc từ người đã xác minh', `<span class="sw${me.verifiedOnly ? ' on' : ''}"></span>`, 'data-a="toggleVerified"')}
      ${S.blocked.length + S.blockAfter.length ? li('x', 'Người đã chặn', `<span class="t-sm s" style="color:var(--ink)">${S.blocked.length + S.blockAfter.length}</span>${ic('chevR', 16)}`, 'data-a="openSheetBtn" data-v="blocked"') : ''}
      ${li('globe', 'Ngôn ngữ và khu vực', `<span class="t-sm s" style="color:var(--ink)">${S.lang === 'en' ? 'English' : 'Tiếng Việt'} · ${S.region === 'US' ? 'United States' : 'Việt Nam'}</span>${ic('chevR', 16)}`, 'data-a="openSheetBtn" data-v="lang"')}
      ${li('history', 'Lịch sử việc', ic('chevR', 16), 'data-a="history"')}</div>
      <div class="card list mt12" style="overflow:hidden">${li('info', 'Về bản demo này', ic('chevR', 16), 'data-a="openSheetBtn" data-v="about"')}${li('clock', 'Tua nhanh 15 phút', '<span class="t-xs">để thử hết giờ</span>', 'data-a="ff"')}${li('refresh', 'Đặt lại dữ liệu demo', '', 'data-a="reset"')}${li('logout', 'Đăng xuất', '', 'data-a="logout"')}</div><p class="t-xs center mt16">Bản demo ${VERSION}</p></div>
      ${tabbar('me')}`;
  };


  /* Xác minh ID / Passport (tự nguyện) */
  SCR.verify = () => {
    const v = S.me.idv;
    if (v && v.st === 'ok') return `${top('Xác minh ID / Passport', { fb: '/me' })}<div class="body pad" style="padding-top:24px"><div class="col" style="align-items:center;text-align:center;gap:12px"><span class="ico lime" style="width:72px;height:72px;border-radius:99px">${ic('shield', 34)}</span><h2 class="h-lg" style="margin:0">Bạn đã được xác minh</h2><p class="t-sm" style="margin:0">Huy hiệu ${vbadge(16)} hiện cạnh tên bạn ở trang cá nhân, kết quả tìm người và trong cuộc trò chuyện. Giấy tờ chỉ dùng để đối chiếu, không hiện cho ai.</p></div></div><div class="foot"><button class="btn pri lg" data-back="/me">Xong</button></div>`;
    if (v && v.st === 'review') return `${top('Xác minh ID / Passport', { fb: '/me' })}<div class="body pad" style="padding-top:40px"><div class="col" style="align-items:center;text-align:center;gap:12px"><span class="ico lime" style="width:72px;height:72px;border-radius:99px">${ic('clock', 34)}</span><h2 class="h-lg" style="margin:0">Đang kiểm tra</h2><p class="t-sm" style="margin:0">Thường mất vài phút. Có kết quả, bạn sẽ được báo.</p></div></div>`;
    const t = ui.vt || 'id'; const need = t === 'pp' ? 1 : 2; const got = (ui.vf || 0);
    const slot = (i, label) => `<button class="card row" data-a="vShot" data-v="${i}" style="padding:14px 16px;gap:12px;width:100%;text-align:left;border:1.5px ${got > i ? 'solid var(--ink)' : 'dashed var(--line)'}"><span class="ico ${got > i ? 'lime' : ''}" style="width:44px;height:44px;border-radius:14px;background:${got > i ? '' : 'var(--soft)'}">${ic(got > i ? 'check' : 'plus', 20)}</span><span class="col grow gap4"><b style="font-size:15px">${label}</b><span class="t-xs">${got > i ? 'Đã chụp (ảnh mẫu)' : 'Bấm để chụp'}</span></span></button>`;
    const selfie = ui.vs;
    return `${top('Xác minh ID / Passport', { fb: '/me' })}<div class="body pad" style="padding-top:10px;padding-bottom:16px"><p class="t-sm" style="margin:0">Không bắt buộc. Xác minh xong bạn có huy hiệu ${vbadge(16)}, dễ được tin và được nhờ nhiều hơn. Giấy tờ nước nào cũng được.</p>
      <p class="lbl mt16">Loại giấy tờ</p><div class="col gap8">${ID_TYPES.map(([id, l]) => `<button class="radio${t === id ? ' on' : ''}" data-a="vType" data-v="${id}"><i></i>${l}</button>`).join('')}</div>
      <p class="lbl mt16">Ảnh giấy tờ</p><div class="col gap8">${slot(0, t === 'pp' ? 'Trang có ảnh' : 'Mặt trước')}${need > 1 ? slot(1, 'Mặt sau') : ''}${`<button class="card row" data-a="vSelfie" style="padding:14px 16px;gap:12px;width:100%;text-align:left;border:1.5px ${selfie ? 'solid var(--ink)' : 'dashed var(--line)'}"><span class="ico ${selfie ? 'lime' : ''}" style="width:44px;height:44px;border-radius:14px;background:${selfie ? '' : 'var(--soft)'}">${ic(selfie ? 'check' : 'plus', 20)}</span><span class="col grow gap4"><b style="font-size:15px">Ảnh chân dung</b><span class="t-xs">${selfie ? 'Đã chụp (ảnh mẫu)' : 'Để đối chiếu với giấy tờ'}</span></span></button>`}</div>
      <p class="t-xs mt16">Ảnh chỉ dùng để đối chiếu một lần và được giữ kín. Bản demo không gửi ảnh đi đâu.</p></div>
      <div class="foot"><button class="btn pri lg" data-a="vSubmit" ${got >= need && selfie ? '' : 'disabled'}>Gửi để kiểm tra</button></div>`;
  };

  /* Thu nhập theo ngày / tuần */
  SCR.income = () => {
    const mode = ui.im || 'day'; const d = incomeData(mode); const max = Math.max(1, ...d.bars.map(b => b.v));
    const bars = d.bars.map((b, i) => `<div class="col grow" style="align-items:center;gap:6px;min-width:0"><span class="t-xs" style="font-size:11px;height:14px">${b.v ? k(b.v).replace(/\.000đ$/, 'k') : ''}</span><div style="width:100%;height:120px;display:flex;align-items:flex-end"><div style="width:100%;border-radius:10px 10px 4px 4px;height:${Math.max(4, Math.round(b.v / max * 120))}px;background:${i === d.bars.length - 1 ? 'var(--lime)' : 'var(--ink)'};opacity:${b.v ? 1 : .15}"></div></div><span class="t-xs" style="font-size:11px;white-space:nowrap">${b.l}</span></div>`).join('');
    const list = d.jobs.length ? d.jobs.map(c => `<div class="row" style="gap:12px;padding:12px 0;border-top:1px solid var(--line)"><span class="col grow gap4"><b style="font-size:15px">${esc(ttl(c))}</b><span class="t-xs">${esc(person(c.pid).name)} · ${hhmm(c.t)}</span></span><b>${k(earned(c))}</b></div>`).join('') : '<p class="t-sm center mt12">Chưa có đơn nào hoàn thành trong khoảng này.</p>';
    return `${top('Thu nhập', { fb: '/me' })}<div class="body pad" style="padding-top:10px;padding-bottom:16px">
      <div class="seg"><button class="${mode === 'day' ? 'on' : ''}" data-a="incMode" data-v="day">7 ngày</button><button class="${mode === 'week' ? 'on' : ''}" data-a="incMode" data-v="week">5 tuần</button></div>
      <div class="card mt16" style="padding:18px"><span class="t-sm">Tổng ${mode === 'day' ? '7 ngày qua' : '5 tuần qua'}</span><div class="h-x" style="margin:4px 0 0;font-size:34px;font-weight:700">${k(d.sum)}</div><div class="row mt16" style="gap:6px;align-items:flex-end">${bars}</div></div>
      <p class="t-xs mt12">Chỉ tính đơn đã nhận đủ tiền. Tiền mặt tính khi bạn bấm đã nhận. Ứng dụng không giữ tiền của bạn. Các cột trước hôm nay có một phần là số mẫu.</p>
      <div class="card mt12" style="padding:6px 16px 10px"><b style="font-size:16px;display:block;padding-top:10px">Đơn đã hoàn thành</b>${list}</div></div>${tabbar('me')}`;
  };

  /* Gói trả phí */
  SCR.premium = () => {
    const on = isPrem(); const left = Math.max(0, FREE_LIMIT - usedToday());
    const perk = (t, sub) => `<div class="row" style="gap:12px;align-items:flex-start"><span class="ico lime" style="width:28px;height:28px;border-radius:99px;flex:none">${ic('check', 16)}</span><span class="col gap4"><b style="font-size:15px">${t}</b><span class="t-xs">${sub}</span></span></div>`;
    return `${top('Gói trả phí', { fb: '/me' })}<div class="body pad" style="padding-top:10px;padding-bottom:16px">
      <div class="col" style="padding:20px;border-radius:24px;background:var(--ink);color:#fff;gap:6px"><span class="row" style="gap:8px"><b style="font-size:22px">Premium</b>${premium(22)}</span><span style="font-size:32px;font-weight:700">${premPrice()}<span style="font-size:15px;font-weight:500"> / tháng</span></span><span class="t-xs" style="color:#D9D9D4">Dùng cho cả hai vai: người nhờ và người làm. Hủy lúc nào cũng được.</span></div>
      <div class="col gap16 mt20">${perk('Không giới hạn lượt chủ động', 'Nhờ người, đăng việc, bấm “Để tôi” thoải mái.')}${perk('Huy hiệu Premium', 'Nổi bật hơn trong kết quả và trên trang cá nhân.')}${perk('Ưu tiên khi cần gấp', 'Lời nhờ của bạn được đẩy lên đầu danh sách của người nhận.')}</div>
      <div class="card mt20" style="padding:14px 16px"><b style="font-size:15px">Gói miễn phí</b><p class="t-sm" style="margin:6px 0 0">${FREE_LIMIT} lượt chủ động mỗi ngày (nhờ người, đăng việc, bấm “Để tôi”). Nhận lời nhờ từ người khác luôn miễn phí. ${on ? '' : `Hôm nay bạn còn ${left}/${FREE_LIMIT} lượt.`}</p></div></div>
      <div class="foot">${on ? `<button class="btn white lg" data-a="premOff">Hủy Premium</button>` : `<button class="btn pri lg" data-a="premOn">Dùng thử Premium · ${premPrice()}/tháng</button>`}<p class="t-xs center" style="margin:0">Bản demo: không thu tiền thật.</p></div>`;
  };

  /* Thiết lập dịch vụ */
  SCR.services = () => {
    if (!ui.draft) ui.draft = clone(S.me.services);
    const d = ui.draft;
    const card = (sv, i) => `<div class="card" style="padding:14px 16px"><div class="row" style="gap:12px">${svcIco(sv.s, 40)}<b class="grow" style="font-size:16px">${esc(CAT[sv.s].name)}</b><button class="ib plain" data-a="rmSvc" data-v="${i}" aria-label="Bỏ dịch vụ">${ic('x')}</button></div>
      <div class="row t-xs mt12" style="gap:8px"><span style="width:132px;padding-left:6px">Giá</span><span style="width:16px"></span><span>Đơn vị tính</span></div>
      ${sv.prices.map((p, j) => `<div class="row mt8" style="gap:8px"><div class="field" style="width:132px;height:48px;padding:0 12px;border-radius:999px;background:var(--soft);border:none"><input inputmode="numeric" id="pr${i}_${j}" data-price="${i}|${j}" value="${p[0] ? toDisp(p[0]).toLocaleString(loc()) : ''}" placeholder="0" style="text-align:right;font-weight:700"><span class="s">${csym()}</span></div><span class="t-sm">/</span><div class="field sel grow" style="height:48px;border-radius:999px;background:var(--soft);border:none"><select data-unit="${i}|${j}" aria-label="Đơn vị">${UNITS.map(u => `<option value="${u}"${u === p[1] ? ' selected' : ''}>${u}</option>`).join('')}</select></div>${sv.prices.length > 1 ? `<button class="ib plain" data-a="rmUnit" data-v="${i}|${j}" aria-label="Bỏ đơn vị" style="width:32px">${ic('x', 18)}</button>` : '<span style="width:32px"></span>'}</div>`).join('')}
      ${sv.prices.length < 3 ? `<button class="row mt12 s" data-a="addUnit" data-v="${i}" style="border:none;background:none;padding:6px 0;font-size:14px;gap:8px">${ic('plus', 18)} Thêm đơn vị tính khác</button>` : ''}
      <div class="field mt8" style="height:44px;background:var(--soft);border:none"><input data-note="${i}" placeholder="Mô tả ngắn, vd: có xe, có dụng cụ" value="${esc(sv.note || '')}" style="font-size:14px"></div></div>`;
    return `${top('Dịch vụ của bạn', { fb: '/me' })}<div class="body pad" style="padding-top:10px;padding-bottom:16px"><p class="t-sm" style="margin:0">Chọn loại dịch vụ bạn nhận. Mỗi dịch vụ có thể đặt giá theo nhiều đơn vị, ví dụ theo chuyến, theo giờ hoặc theo m².</p>
      <div class="row mt16" style="gap:8px"><b style="font-size:16px">Đang nhận</b><span class="pill lime" style="height:22px">${d.length}</span></div>
      <div class="col gap12 mt12">${d.map(card).join('')}</div>
      <button class="btn white mt12" data-a="openCatalog" data-v="addSvc">${ic('plus', 18)} Thêm loại dịch vụ</button></div>
      <div class="foot"><button class="btn pri lg" data-a="saveSvcs">Lưu · ${d.length} dịch vụ</button></div>`;
  };

  /* Tài khoản nhận tiền (S26) */
  const WALLETS = ['Zelle', 'Venmo', 'Cash App', 'PayPal'];
  SCR.bank = (r) => {
    const US = isUS();
    if (ui.bk === undefined) { const b = S.me.bank || {}; ui.bk = b.bank || ''; ui.bn = b.no || ''; ui.bh = b.holder || (US ? (S.me.name || '') : upperNoMark(S.me.name)); }
    const ok = ui.bk && (US ? (ui.bn || '').trim().length >= 3 : (ui.bn || '').replace(/\D/g, '').length >= 6) && (ui.bh || '').trim().length >= 3;
    const list = US ? WALLETS : D.banks;
    const L = US ? ['Cách nhận tiền', 'Chọn cách nhận tiền', 'Email, số điện thoại hoặc @tên', 'Nhập email, số điện thoại hoặc @tên', 'Tên hiện cho người trả', 'Cách trả', 'Gửi tới', 'Tên'] : ['Ngân hàng', 'Chọn ngân hàng', 'Số tài khoản', 'Nhập số tài khoản', 'Tên chủ tài khoản', 'Ngân hàng', 'Số tài khoản', 'Chủ tài khoản'];
    return `${top('Tài khoản nhận tiền', { fb: '/me' })}<div class="body pad" style="padding-top:10px;padding-bottom:16px"><p class="t-sm" style="margin:0">Khi bạn báo xong việc, app gửi thông tin này cho người nhờ để họ chuyển khoản thẳng cho bạn. App không giữ tiền, không thu phí.</p>
      <label class="lbl mt20" for="bk">${L[0]}</label><div class="field sel"><select id="bk" data-m="bk" data-r><option value="">${L[1]}</option>${list.map(b => `<option${b === ui.bk ? ' selected' : ''}>${b}</option>`).join('')}</select></div>
      <label class="lbl mt16" for="bn">${L[2]}</label><div class="field"><input id="bn" ${US ? '' : 'inputmode="numeric" '}data-m="bn" data-r placeholder="${L[3]}" value="${esc(ui.bn)}"></div>
      <label class="lbl mt16" for="bh">${L[4]}</label><div class="field"><input id="bh" data-m="bh" data-r ${US ? '' : 'data-upper style="text-transform:uppercase" '}placeholder="${US ? 'Minh Nguyen' : 'NGUYEN VAN A'}" value="${esc(ui.bh)}"></div>${US ? '' : '<p class="t-xs" style="margin:6px 0 0">Viết hoa, không dấu, đúng như ở ngân hàng.</p>'}
      <p class="lbl mt20">Người nhờ sẽ thấy</p><div class="card" style="overflow:hidden"><div class="row" style="padding:10px 14px;background:var(--lime)"><b class="grow" style="font-size:14px">Thông tin thanh toán</b><b style="font-size:14px">${k(150000)}</b></div><div class="col gap4" style="padding:12px 14px;font-size:14px"><div class="kv"><span>${L[5]}</span><span>${esc(ui.bk || '—')}</span></div><div class="kv"><span>${L[7]}</span><span>${esc((US ? (ui.bh || '') : upperNoMark(ui.bh || '')) || '—')}</span></div><div class="kv"><span>${L[6]}</span><span>${esc(ui.bn || '—')}</span></div></div></div>
      <p class="t-xs mt8">${US ? 'Người nhờ sẽ mở app này để trả tiền cho bạn. Nhờ Tí không giữ tiền, không thu phí.' : 'Mã VietQR tạo từ thông tin này, có sẵn số tiền của từng đơn.'}</p></div>
      <div class="foot"><button class="btn pri lg" data-a="saveBank" data-v="${esc(r.q.then || '')}" ${ok ? '' : 'disabled'}>Lưu tài khoản</button></div>`;
  };

  /* ---------- các tấm trượt ---------- */
  const SHEETS = {};
  SHEETS.cancel = (r, sh) => {
    const c = convo(sh.id); const n = person(c.pid).name;
    const before = ['sent', 'applied', 'accepted', 'proposed', 'incoming'].includes(c.st);
    const reasons = c.role === 'A' ? ['Không cần nữa', 'Tìm được người khác', 'Người làm chưa đến', 'Giá không như đã chốt', 'Lý do khác'] : ['Có việc đột xuất', 'Không tới kịp', 'Việc khác mô tả', 'Giá không như đã chốt', 'Lý do khác'];
    const sel = ui.reason;
    if (before && c.st !== 'proposed') {
      return `<div class="sbody"><h2 class="h-lg">${c.st === 'applied' ? 'Rút lại Để tôi?' : 'Hủy lời nhờ?'}</h2><p class="t-sm mt8">Chưa chốt đơn nên hủy lúc này không bị tính vào số lần hủy.</p></div><div class="foot"><div class="g2"><button class="btn out" data-a="closeSheet">Giữ lại</button><button class="btn danger" data-a="doCancel" data-v="${c.id}">${c.st === 'applied' ? 'Rút lại' : 'Hủy lời nhờ'}</button></div></div>`;
    }
    return `<div class="sbody"><h2 class="h-lg">Hủy đơn này?</h2><p class="t-sm mt8">${c.st === 'proposed' ? 'Bạn chưa đồng ý chốt.' : (c.fromJob && c.role === 'B' ? 'Bạn đã nhận việc nên cần chọn lý do. Việc sẽ mở lại cho người khác.' : 'Đơn đã chốt nên cần chọn lý do.')} ${esc(n)} sẽ được báo ngay.</p>
      <div class="col gap8 mt16">${reasons.map(x => `<button class="radio${sel === x ? ' on' : ''}" data-a="setReason" data-v="${x}"><i></i>${x}</button>`).join('')}</div>
      ${S.cancels >= 2 && c.st !== 'proposed' ? `<div class="warn mt16">${ic('warn', 20)}<span>Bạn đã hủy ${S.cancels} đơn trong 30 ngày. Hủy thêm lần này sẽ <b>tạm khóa nhờ và nhận việc 24 giờ</b>.</span></div>` : ''}</div>
      <div class="foot"><div class="g2"><button class="btn out" data-a="closeSheet">Giữ đơn</button><button class="btn danger" data-a="doCancel" data-v="${c.id}" ${sel || c.st === 'proposed' ? '' : 'disabled'}>Hủy đơn</button></div></div>`;
  };
  SHEETS.pay = (r, sh) => {
    const c = convo(sh.id); const p = person(c.pid); const US = isUS();
    const base = upperNoMark(p.name).toLowerCase().replace(/\s+/g, '');
    const wal = ['Zelle', 'Venmo', 'Cash App'][c.pid.charCodeAt(1) % 3];
    const rows = US
      ? [['Cách trả', wal, 0], ['Gửi tới', wal === 'Zelle' ? base + '@email.com' : '@' + base, 1], ['Tên', p.name, 0], ['Ghi chú', 'NHOTI ' + c.id.toUpperCase(), 1]]
      : [['Ngân hàng', ['Vietcombank', 'Techcombank', 'MB Bank'][c.pid.charCodeAt(1) % 3], 0], ['Chủ tài khoản', upperNoMark(p.name), 0], ['Số tài khoản', '0' + (451000390 + c.pid.charCodeAt(1) * 7919).toString().slice(0, 9), 1], ['Nội dung', 'NHOTI ' + c.id.toUpperCase(), 1]];
    return `<div class="sbody"><div class="row"><h2 class="h-lg grow">Thanh toán cho ${esc(p.name)}</h2><button class="ib" data-a="closeSheet" aria-label="Đóng">${ic('x')}</button></div>
      <div class="col mt16" style="align-items:center;gap:10px">${US ? '' : `<div class="qrbox">${fakeQR(c.id)}</div>`}<span class="t-xs">${US ? 'Mở app và gửi đúng số tiền' : 'Quét bằng app ngân hàng · số tiền đã điền sẵn'}</span><span style="font-size:32px;font-weight:700">${vnd(total(c))}</span>${c.buy ? `<span class="t-sm">Tiền món ${vnd(c.buy.real)} + công ${vnd(unitP(c))}</span>` : ''}</div>
      <div class="card mt16" style="padding:4px 14px">${rows.map(([a, b, cp], i) => `<div class="row" style="min-height:48px;${i ? 'border-top:1px solid var(--line)' : ''}"><span class="t-sm" style="width:110px">${a}</span><b class="grow" style="font-size:14px">${esc(b)}</b>${cp ? `<button class="ib plain" data-a="copy" data-v="${esc(b)}" aria-label="Sao chép" style="width:36px;height:36px">${ic('copy', 18)}</button>` : ''}</div>`).join('')}</div>
      <p class="t-xs mt8">Tiền chuyển thẳng cho ${esc(p.name)}. Nhờ Tí không giữ tiền.</p></div>
      <div class="foot"><button class="btn pri lg" data-a="sentBill" data-v="${c.id}">Tôi đã chuyển · gửi ảnh bill</button><button class="link" style="align-self:center" data-a="paidCash" data-v="${c.id}">Mình trả tiền mặt</button></div>`;
  };
  SHEETS.compose = (r, sh) => {
    const c = convo(sh.id); const n = person(c.pid).name;
    if (ui.cu === undefined) { const my = S.me.services.find(x => x.s === c.s); ui.units = my ? clone(my.prices) : clone(c.units); ui.cu = 0; ui.cq = c.qty || 1; }
    const u = ui.units[ui.cu];
    return `<div class="sbody"><h2 class="h-lg">Gửi thẻ chốt đơn</h2><p class="t-sm mt8">${esc(n)} xem và bấm Đồng ý là đơn bắt đầu. Giá lấy từ dịch vụ của bạn.</p>
      <div class="card chot mt16" style="padding:4px 16px 12px"><div class="row" style="gap:12px;padding:12px 0">${svcIco(c.s, 40)}<span class="col"><b style="font-size:16px">${esc(CAT[c.s].name)}</b><span class="t-xs">${esc(c.title)}</span></span></div>
      ${ui.units.length > 1 ? `<div class="col gap8" style="padding:12px 0;border-top:1px solid var(--line)"><span class="t-sm">Tính theo</span><div class="seg">${ui.units.map((x, j) => `<button class="${ui.cu === j ? 'on' : ''}" data-a="cUnit" data-v="${j}">${esc(x[1].charAt(0).toUpperCase() + x[1].slice(1))} · ${k(x[0])}</button>`).join('')}</div></div>` : ''}
      <div class="ln"><span>Số lượng</span><div class="stepper"><button data-a="cQty" data-v="-1" aria-label="Bớt">${ic('minus', 16)}</button><span>${ui.cq} ${esc(u[1])}</span><button data-a="cQty" data-v="1" aria-label="Thêm">${ic('plus', 16)}</button></div></div>
      <div class="ln"><span>Khi nào</span><span>${esc(c.when)}</span></div>
      <div class="row" style="justify-content:space-between;align-items:baseline;padding:12px 0 0;border-top:1px solid var(--line)"><b style="font-size:16px">Tổng</b><span style="font-size:28px;font-weight:700">${vnd(u[0] * ui.cq)}</span></div></div></div>
      <div class="foot"><button class="btn pri lg" data-a="sendChot" data-v="${c.id}">Gửi cho ${esc(n)}</button></div>`;
  };
  SHEETS.needBank = (r, sh) => `<div class="sbody"><span class="ico lime" style="width:56px;height:56px;border-radius:99px">${ic('card', 26)}</span><h2 class="h-lg mt16">Thêm tài khoản nhận tiền</h2><p class="t-sm mt8">Để người nhờ chuyển khoản cho bạn, app cần số tài khoản của bạn. Chỉ làm một lần.</p></div>
    <div class="foot"><button class="btn pri lg" data-a="goBank" data-v="${sh.id}">Thêm tài khoản</button><button class="btn out" data-a="cash" data-v="${sh.id}">Lần này nhận tiền mặt</button></div>`;
  SHEETS.bought = (r, sh) => {
    const c = convo(sh.id), n = person(c.pid).name, v = ui.br || 0, over = v > c.buy.max;
    return `<div class="sbody"><h2 class="h-lg">Đã mua hết bao nhiêu?</h2><p class="t-sm mt8">Nhập đúng số trên hóa đơn. ${esc(n)} trả lại bạn số này cộng ${vnd(unitP(c))} tiền công.</p>
      <div class="field mt16"><input id="br" inputmode="numeric" data-money="br" placeholder="${isUS() ? 'Vd: 15' : 'Vd: 85.000'}" value="${v ? toDisp(v).toLocaleString(loc()) : ''}"><span class="t-sm s">${csym()}</span></div>
      ${over ? `<div class="warn mt12">${ic('warn', 20)}<span>Cao hơn mức tối đa ${vnd(c.buy.max)}. Hỏi ${esc(n)} trước khi mua nhé.</span></div>` : ''}
      <button class="card row mt12" data-a="buyPhoto" style="width:100%;padding:10px 14px;gap:12px;text-align:left">${ui.bp ? `<img src="${ui.bp}" alt="" style="width:44px;height:44px;border-radius:10px;object-fit:cover">` : `<span class="ico" style="width:44px;height:44px;border-radius:10px">${ic('camera', 20)}</span>`}<span class="col grow"><b style="font-size:15px">${ui.bp ? 'Đã thêm ảnh, bấm để đổi' : 'Chụp hóa đơn hoặc món'}</b><span class="t-xs">Không bắt buộc, có ảnh thì đỡ hỏi lại</span></span></button></div>
      <div class="foot">${over ? `<button class="btn pri lg" data-a="askOver" data-v="${c.id}">Hỏi ${esc(n)}</button>` : `<button class="btn pri lg" data-a="boughtOk" data-v="${c.id}" ${v >= 1000 ? '' : 'disabled'}>${v >= 1000 ? 'Xong · thu ' + vnd(v + unitP(c)) : 'Nhập tiền món'}</button>`}</div>`;
  };
  SHEETS.noshow = (r, sh) => { const c = convo(sh.id), n = person(c.pid).name; return `<div class="sbody"><h2 class="h-lg">${esc(n)} không nhận đồ?</h2><p class="t-sm mt8">Gọi hoặc nhắn thêm một lần trước đã. Nếu báo, ${esc(n)} bị ghi vào hồ sơ và tạm khóa nhờ người khác tới khi trả lại tiền món cho bạn.</p></div><div class="foot"><div class="g2"><button class="btn out" data-a="closeSheet">Chờ thêm</button><button class="btn danger" data-a="noShow" data-v="${c.id}">Báo không nhận</button></div></div>`; };
  SHEETS.cash = (r, sh) => { const c = convo(sh.id); return `<div class="sbody"><span class="ico lime" style="width:56px;height:56px;border-radius:99px">${ic('cash', 26)}</span><h2 class="h-lg mt16">Nhận tiền mặt ${vnd(total(c))}?</h2><p class="t-sm mt8">Bấm xác nhận khi bạn đã cầm đủ tiền. Đơn sẽ chuyển sang Hoàn thành.</p></div>
    <div class="foot"><div class="g2"><button class="btn out" data-a="closeSheet">Chưa</button><button class="btn pri" data-a="cashDone" data-v="${c.id}">Đã nhận đủ</button></div></div>`; };
  SHEETS.issue = (r, sh) => `<div class="sbody"><h2 class="h-lg">Có vấn đề gì?</h2><p class="t-sm mt8">Mình nhắn cho người làm để hai bên xử lý trước khi thanh toán.</p><div class="col gap8 mt16">${['Chưa xong hết việc', 'Làm chưa đúng như mô tả', 'Có đồ bị hư hỏng', 'Vấn đề khác'].map(x => `<button class="radio" data-a="sendIssue" data-v="${sh.id}|${x}"><i></i>${x}</button>`).join('')}</div></div><div class="foot"><button class="btn out" data-a="closeSheet">Đóng</button></div>`;
  const pidOf = id => { const c = convo(id); return c ? c.pid : id; }; // menu mở được từ trò chuyện (mã đơn) hoặc hồ sơ (mã người)
  const lirow = (icon, label, act) => `<button class="li" ${act} style="width:100%;border-left:none;border-right:none;border-bottom:none;background:none;text-align:left">${ic(icon, 20)}<span class="grow">${label}</span>${ic('chevR', 16)}</button>`;
  SHEETS.lang = () => {
    const rad = (on, act, v, label) => `<button class="radio${on ? ' on' : ''}" data-a="${act}" data-v="${v}"><i></i>${label}</button>`;
    return `<div class="sbody"><h2 class="h-lg">Ngôn ngữ và khu vực</h2><p class="t-xs mt8">Khu vực quyết định tiền tệ, đơn vị khoảng cách và cách trả tiền. Bản demo: giá được quy đổi tạm, địa điểm mẫu vẫn ở Hà Nội.</p>
      <p class="lbl mt16">Ngôn ngữ</p><div class="col gap8">${rad(S.lang !== 'en', 'setLang', 'vi', 'Tiếng Việt')}${rad(S.lang === 'en', 'setLang', 'en', 'English')}</div>
      <p class="lbl mt16">Khu vực</p><div class="col gap8">${rad(S.region !== 'US', 'setRegion', 'VN', 'Việt Nam · VND · VietQR')}${rad(S.region === 'US', 'setRegion', 'US', 'United States · USD · Zelle, Venmo…')}</div></div><div class="foot"><button class="btn pri lg" data-a="closeSheet">Đóng</button></div>`;
  };
  SHEETS.more = (r, sh) => { const pid = pidOf(sh.id), P = person(pid), n = P.name; return `<div class="sbody"><h2 class="h-lg">${esc(n)}</h2><div class="card list mt16" style="overflow:hidden">${P.hirer ? '' : lirow('share', 'Chia sẻ hồ sơ', 'data-a="shareP" data-v="' + pid + '"')}${lirow('warn', 'Báo cáo ' + esc(n), 'data-a="openReport" data-v="' + sh.id + '"')}${isBlocked(pid) ? lirow('x', 'Bỏ chặn ' + esc(n), 'data-a="unblock" data-v="' + pid + '"') : willBlock(pid) ? lirow('x', 'Bỏ lệnh chặn', 'data-a="cancelBlock" data-v="' + pid + '"') : lirow('x', 'Chặn ' + esc(n), 'data-a="openBlock" data-v="' + sh.id + '"')}</div></div><div class="foot"><button class="btn out" data-a="closeSheet">Đóng</button></div>`; };
  SHEETS.hist = () => `<div class="sbody"><div class="row"><h2 class="h-lg grow">Lịch sử tìm kiếm</h2>${S.hist.length ? '<button class="link" data-a="histClear">Xóa hết</button>' : ''}</div>${S.hist.length ? `<div class="col mt12">${S.hist.map((h, i) => `<div class="row" style="gap:4px;border-top:1px solid var(--line)"><button class="row grow" data-a="histGo" data-v="${i}" style="gap:12px;padding:10px 0;border:none;background:none;text-align:left;min-width:0">${h.s ? svcIco(h.s, 40) : `<span class="ico" style="width:40px;height:40px">${ic('search', 18)}</span>`}<span class="col grow" style="min-width:0"><b class="ell" style="font-size:15px" data-u="1">${esc(h.q)}</b><span class="t-xs">${h.m === 'nguoi' ? 'Tìm người làm' : 'Tìm việc để nhận'}</span></span></button><button class="ib plain" data-a="histDel" data-v="${i}" aria-label="Xóa khỏi lịch sử">${ic('x', 18)}</button></div>`).join('')}</div>` : '<p class="t-sm mt12">Chưa có gì. Những câu bạn gõ tìm sẽ hiện ở đây để tìm lại nhanh.</p>'}</div><div class="foot"><button class="btn out" data-a="closeSheet">Đóng</button></div>`;
  SHEETS.myweb = () => `<div class="sbody"><h2 class="h-lg">Trang web của bạn</h2><p class="t-sm mt8">Ai có link cũng xem được dịch vụ, giá, đánh giá của bạn và bấm Nhờ, không cần cài app.</p><div class="row mt16" style="gap:12px;padding:14px 16px;border-radius:20px;background:var(--ink);color:#fff">${av('me', 48)}<span class="col grow" style="min-width:0"><b class="ell">${esc(S.me.name)}</b><span class="t-xs ell" style="color:#C8F43C" data-u="1">nhoti.vn/${mySlug()}</span></span></div><p class="t-xs mt12">Bản demo: dữ liệu nằm trên máy này nên người khác mở link chưa thấy trang của bạn.</p></div><div class="foot"><button class="btn pri lg" data-a="openWeb">Xem trang</button><div class="g2"><button class="btn out" data-go="/edit">Sửa hồ sơ</button><button class="btn out" data-a="shareMe">Chia sẻ</button></div></div>`;
  SHEETS.photo = (r, sh) => { const c = convo(sh.id), m = c && c.msgs[sh.i]; return `<div class="sbody"><img src="${m && m.src || ''}" alt="Ảnh trong trò chuyện" style="display:block;width:100%;max-height:62vh;object-fit:contain;border-radius:16px;background:var(--soft)"></div><div class="foot"><button class="btn out" data-a="closeSheet">Đóng</button></div>`; };
  SHEETS.report = (r, sh) => {
    const n = person(pidOf(sh.id)).name; const sel = ui.rr;
    const reasons = ['Thái độ không tốt', 'Không đến như đã hẹn', 'Đòi thêm tiền', 'Quấy rối', 'Lừa đảo', 'Lý do khác'];
    return `<div class="sbody"><h2 class="h-lg">Báo cáo ${esc(n)}</h2><p class="t-sm mt8">Chọn một lý do. ${esc(n)} sẽ không biết ai đã báo cáo.</p><div class="col gap8 mt16">${reasons.map(x => `<button class="radio${sel === x ? ' on' : ''}" data-a="setRR" data-v="${x}"><i></i>${x}</button>`).join('')}</div><label class="chk mt16"><input type="checkbox" data-m="rblock" ${ui.rblock !== false ? 'checked' : ''}> ${liveWith(pidOf(sh.id)) ? 'Chặn ' + esc(n) + ' khi xong đơn đang làm' : 'Chặn luôn ' + esc(n)}</label></div><div class="foot"><div class="g2"><button class="btn out" data-a="closeSheet">Hủy</button><button class="btn pri" data-a="sendReport" data-v="${sh.id}" ${sel ? '' : 'disabled'}>Gửi báo cáo</button></div></div>`;
  };
  SHEETS.block = (r, sh) => { const pid = pidOf(sh.id), n = person(pid).name, lv = liveWith(pid); return `<div class="sbody"><h2 class="h-lg">Chặn ${esc(n)}?</h2>${lv ? `<div class="row mt12" style="gap:12px;padding:12px 14px;border-radius:16px;background:var(--soft);align-items:flex-start">${ic('clock', 20)}<span class="grow" style="font-size:14px;line-height:1.45"><b>Hai bạn đang có đơn làm dở.</b> Đơn vẫn chạy tới khi trả tiền xong, sau đó mới chặn.</span></div>` : ''}<p class="t-sm mt12">Khi đã chặn, hai bên không tìm thấy nhau, không nhắn tin, không nhận lời nhờ của nhau. Bạn có thể bỏ chặn trong Cá nhân.</p></div><div class="foot"><div class="g2"><button class="btn out" data-a="closeSheet">Hủy</button><button class="btn danger" data-a="doBlock" data-v="${sh.id}">${lv ? 'Chặn khi xong đơn' : 'Chặn'}</button></div></div>`; };
  SHEETS.blocked = () => { const line = (pid, sub, act, l) => `<div class="row" style="gap:12px;padding:10px 0;border-top:1px solid var(--line)">${av(pid, 40)}<span class="col grow" style="min-width:0"><b style="font-size:15px">${esc(person(pid).name)}</b>${sub ? `<span class="t-xs">${sub}</span>` : ''}</span><button class="btn sm out auto" style="height:36px" data-a="${act}" data-v="${pid}">${l}</button></div>`; return `<div class="sbody"><h2 class="h-lg">Người đã chặn</h2><div class="col mt12">${S.blockAfter.map(pid => line(pid, 'Sẽ chặn khi xong đơn đang làm', 'cancelBlock', 'Bỏ')).join('')}${S.blocked.map(pid => line(pid, '', 'unblock', 'Bỏ chặn')).join('')}${S.blocked.length + S.blockAfter.length ? '' : '<p class="t-sm">Chưa chặn ai.</p>'}</div></div><div class="foot"><button class="btn out" data-a="closeSheet">Đóng</button></div>`; };
  SHEETS.dispute = (r, sh) => {
    const c = convo(sh.id); const n = person(c.pid).name; const sel = ui.dr;
    const reasons = [n + ' nói đã chuyển nhưng tôi không thấy', n + ' không trả lời', 'Số tiền chuyển thiếu', 'Lý do khác'];
    return `<div class="sbody"><h2 class="h-lg">Khiếu nại về khoản tiền</h2><p class="t-sm mt8">Nhờ Tí sẽ xem lại bill và liên hệ hai bên trong 24 giờ. App không giữ tiền nên không hoàn tiền thay ai.</p><div class="col gap8 mt16">${reasons.map(x => `<button class="radio${sel === x ? ' on' : ''}" data-a="setDR" data-v="${esc(x)}"><i></i>${esc(x)}</button>`).join('')}</div></div><div class="foot"><div class="g2"><button class="btn out" data-a="closeSheet">Đóng</button><button class="btn pri" data-a="sendDispute" data-v="${c.id}" ${sel ? '' : 'disabled'}>Gửi khiếu nại</button></div></div>`;
  };
  SHEETS.catalog = (r, sh) => {
    const q = norm(ui.cq2 || '');
    const exclude = sh.exclude || [];
    const items = D.catalog.filter(c => !exclude.includes(c.id) && (!q.trim() || norm(c.name).includes(q.trim()) || c.kw.some(w => w.includes(q.trim()))));
    return `<div class="sbody"><h2 class="h-lg">Chọn loại dịch vụ</h2><div class="field mt12">${ic('search', 18, { stroke: '#5B5B57' })}<input id="cq2" data-m="cq2" data-r placeholder="Tìm loại dịch vụ" value="${esc(ui.cq2 || '')}"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px;padding-bottom:20px">${items.map(c => `<button class="tile" data-a="catPick" data-v="${c.id}" style="width:100%;border-radius:16px;height:56px">${svcIco(c.id, 40)}<span class="t1 ell">${esc(c.name)}</span></button>`).join('') || '<span class="t-sm">Không thấy. Thử từ khác.</span>'}</div></div>`;
  };
  SHEETS.pfEdit = (r, sh) => {
    const p = person(r.id); const chosen = ui.pfSvc || r.q.s || p.services[0].s;
    return `<div class="sbody"><h2 class="h-lg">Nhờ ${esc(p.name)} việc gì?</h2><div class="col gap8 mt16">${p.services.map(sv => `<button class="radio${chosen === sv.s ? ' on' : ''}" data-a="setPfSvc" data-v="${sv.s}"><i></i><span class="emo">${CAT[sv.s].icon}</span><span class="grow">${esc(CAT[sv.s].name)}</span><span class="t-sm">${k(sv.prices[0][0])}/${sv.prices[0][1]}</span></button>`).join('')}</div>
      <p class="lbl mt20">Khi nào</p><div class="row" style="flex-wrap:wrap;gap:8px">${['Ngay bây giờ', 'Tối nay', 'Ngày mai', 'Cuối tuần'].map(w => `<button class="chip${(ctx.when || 'Ngay bây giờ') === w ? ' on' : ''}" data-a="setWhen" data-v="${w}">${w}</button>`).join('')}</div></div>
      <div class="foot"><button class="btn pri lg" data-a="closeSheet">Xong</button></div>`;
  };
  SHEETS.limit = () => `<div class="sbody center"><span class="ico lime" style="width:56px;height:56px;border-radius:99px;margin:0 auto">${ic('crown', 26)}</span><h2 class="h-lg mt12">Hôm nay bạn dùng hết ${FREE_LIMIT} lượt rồi</h2><p class="t-sm mt8">Gói miễn phí có ${FREE_LIMIT} lượt chủ động mỗi ngày. Lượt mới sẽ có lại vào ngày mai. Nhận lời nhờ từ người khác vẫn miễn phí.</p></div>
    <div class="foot"><button class="btn pri lg" data-a="goPremium">Xem Premium · ${premPrice()}/tháng</button><button class="link" style="align-self:center" data-a="closeSheet">Để mai</button></div>`;
  SHEETS.premOnly = () => `<div class="sbody center"><span class="ico lime" style="width:56px;height:56px;border-radius:99px;margin:0 auto">${ic('crown', 26)}</span><h2 class="h-lg mt12">Lọc người dùng Premium</h2><p class="t-sm mt8">Bộ lọc này dành cho tài khoản Premium. Người dùng Premium trả phí hằng tháng nên thường trả lời nhanh và nhận việc nghiêm túc hơn.</p></div>
    <div class="foot"><button class="btn pri lg" data-a="goPremium">Xem Premium · ${premPrice()}/tháng</button><button class="link" style="align-self:center" data-a="closeSheet">Để sau</button></div>`;
  SHEETS.about = () => `<div class="sbody"><h2 class="h-lg">Về bản demo này</h2><div class="col gap12 mt12 t-sm" style="color:var(--ink);font-size:15px">
    <p style="margin:0">Đây là bản bấm thử để kiểm tra trải nghiệm. Dữ liệu là dữ liệu mẫu cố định, không có máy chủ, không gửi tin nhắn hay tiền thật.</p>
    <p style="margin:0"><b>Phía bên kia là giả lập:</b> khi bạn nhờ ai, vài giây sau họ tự trả lời, gửi chốt đơn, báo xong, xác nhận tiền. Thu Hà luôn từ chối. Hoàng Nam không bao giờ trả lời (nhờ anh ấy rồi bấm <b>Tua nhanh 15 phút</b> trong Cá nhân để thử hết giờ). Quốc Bảo lần đầu luôn báo chưa thấy tiền.</p>
    <p style="margin:0"><b>Thử cả hai vai:</b> trong Hoạt động có sẵn việc bạn nhờ (biểu tượng người) và việc bạn làm (biểu tượng cặp).</p>
    <p style="margin:0">Trạng thái lưu trong trình duyệt của máy này. Bấm <b>Đặt lại dữ liệu demo</b> để làm lại từ đầu.</p></div></div>
    <div class="foot"><button class="btn pri lg" data-a="closeSheet">Đã hiểu</button></div>`;

  function fakeQR(seed) {
    let h = 0; for (const ch of seed + 'nhoti') h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const N = 25; let cells = '';
    const rnd = () => (h = (h * 1103515245 + 12345) >>> 0) / 4294967296;
    const finder = (x, y) => (x < 7 && y < 7) || (x > N - 8 && y < 7) || (x < 7 && y > N - 8);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (finder(x, y)) continue; if (rnd() > 0.52) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`; }
    const f = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="none" stroke="#121212" stroke-width="1" transform="translate(.5 .5) scale(.857)" /><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
    return `<svg viewBox="0 0 ${N} ${N}" width="100%" height="100%" fill="#121212" shape-rendering="crispEdges">${cells}<g>${[[0, 0], [N - 7, 0], [0, N - 7]].map(([x, y]) => `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`).join('')}</g></svg>`;
  }

  /* ================= HÀNH ĐỘNG ================= */
  const A = {};
  A.hideToast = hideToast;
  A.vType = (v) => { ui.vt = v; ui.vf = 0; refresh(); };
  A.vShot = (v) => { const i = +v; ui.vf = Math.max(ui.vf || 0, i + 1); refresh(); };
  A.vSelfie = () => { ui.vs = 1; refresh(); };
  A.vSubmit = () => { S.me.idv = { type: ui.vt || 'id', st: 'review', t: Date.now() }; save(); refresh(); setTimeout(() => { if (S.me.idv && S.me.idv.st === 'review') { S.me.idv.st = 'ok'; save(); if (parse().name === 'verify') refresh(); toast('Đã xác minh', 'Huy hiệu đã hiện cạnh tên bạn.', { emoji: '✅' }); } }, 2500); };
  A.incMode = (v) => { ui.im = v; refresh(); };
  A.premOn = () => { S.me.premium = true; save(); refresh(); toast('Đã bật Premium', 'Dùng không giới hạn lượt chủ động.', { emoji: '⭐' }); };
  A.premOff = () => { S.me.premium = false; save(); refresh(); };
  A.goPremium = () => { ui.sheet = null; go('/premium'); };
  // Chọn ảnh từ máy (iPhone hỏi chụp mới hay lấy từ thư viện), thu nhỏ rồi trả về dạng data URL
  function pickPhoto(max, square, cb) {
    const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.id = 'pickPhoto'; f.style.display = 'none';
    f.onchange = () => {
      const file = f.files && f.files[0]; f.remove(); if (!file) return;
      const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => {
        const w = im.naturalWidth, h = im.naturalHeight, side = Math.min(w, h), cv = document.createElement('canvas');
        const z = Math.min(1, max / (square ? side : Math.max(w, h)));
        cv.width = Math.round((square ? side : w) * z); cv.height = Math.round((square ? side : h) * z);
        const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
        if (square) g.drawImage(im, (w - side) / 2, (h - side) / 2, side, side, 0, 0, cv.width, cv.height); else g.drawImage(im, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(url); cb(cv.toDataURL('image/jpeg', 0.72));
      };
      im.onerror = () => { URL.revokeObjectURL(url); toast('Không mở được ảnh này', 'Thử ảnh khác nhé.', { emoji: '🖼️' }); };
      im.src = url;
    };
    document.body.appendChild(f); f.click();
  }
  A.sendPhoto = () => { const id = cur.id; pickPhoto(900, false, src => {
    const c = convo(id); if (!c) return; addMsg(c, 'me', 'Ảnh', 'photo'); c.msgs[c.msgs.length - 1].src = src;
    // chỉ giữ 12 ảnh gần nhất để không đầy bộ nhớ trình duyệt
    const all = S.convos.flatMap(x => x.msgs.filter(m => m.src)); if (all.length > 12) { const others = S.convos.filter(x => x !== c).flatMap(x => x.msgs.filter(m => m.src)); (others[0] || c.msgs.find(m => m.src)).src = ''; }
    save(); refresh(); replyTo(c, ['Mình thấy ảnh rồi nhé.', 'Ok, mình xem ảnh rồi.']);
  }); };
  A.viewPhoto = (v) => { const [id, i] = v.split('|'); openSheet('photo', { id, i: +i }); };
  A.pickAvatar = () => pickPhoto(320, true, src => { ui.ph = src; refresh(); });
  A.rmAvatar = () => { ui.ph = ''; refresh(); };
  A.saveMe = () => {
    const n = (ui.nm || '').trim(); if (n.length < 2) return; const me = S.me;
    me.name = n; me.photo = ui.ph || ''; me.tag = (ui.mt || '').trim(); me.intro = (ui.mi || '').trim();
    me.social = {}; SOCS.forEach(([key]) => { const v = (ui['so_' + key] || '').trim(); if (v) me.social[key] = v; });
    save(); toast('Đã lưu hồ sơ', 'Trang web của bạn cũng đổi theo.', { emoji: '✅' }); back('/me');
  };
  A.actSearch = () => { if (ui.as === undefined) { ui.as = ''; refresh(); const e = document.getElementById('as'); if (e) e.focus(); } else { ui.as = undefined; refresh(); } };
  const BASE = location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '');
  function share(title, url) {
    ui.sheet = null; refresh();
    if (navigator.share) { navigator.share({ title, url }).catch(() => { }); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast('Đã sao chép link', title, { emoji: '🔗' }), () => toast('Link để chia sẻ', url, { emoji: '🔗', ms: 6000 }));
  }
  A.shareP = (pid) => share(person(pid).name + ' · Nhờ Tí', BASE + 'web.html#/u/' + slugOf(pid));
  A.shareJ = (jid) => { const j = D.jobs.find(x => x.id === jid); share(ttl(j) + ' · Nhờ Tí', BASE + 'index.html#/job/' + jid); };
  A.shareMe = () => share(S.me.name + ' · Nhờ Tí', BASE + 'web.html#/u/' + mySlug());
  A.openWeb = () => { location.href = 'web.html#/u/' + mySlug(); };
  A.soon = (v) => toast(v || 'Sắp có', 'Phần này chưa làm trong bản demo.', { emoji: '🛠️' });
  A.tab = (v) => go('/' + v, 'tab');
  A.closeSheet = () => { ui.sheet = null; refresh(); };
  A.openSheetBtn = (v) => openSheet(v);
  A.togglePw = () => { ui.showPw = !ui.showPw; refresh(); };
  A.google = () => { S.pendingEmail = 'ban@gmail.com'; toast('Đã kết nối Google', 'ban@gmail.com', { emoji: '✅', ms: 1800 }); go('/name'); };
  A.emailNext = () => { if (!(/.+@.+\..+/.test(ui.em || '') && (ui.pw || '').length >= 8)) return; S.pendingEmail = ui.em.trim(); go('/otp'); };
  A.otpNext = () => { if ((ui.otp || '').length < 6) return; go('/name'); };
  A.resend = () => { ui.rs = Date.now() + 42000; toast('Đã gửi lại mã', S.pendingEmail, { emoji: '✉️' }); refresh(); };
  A.finishName = () => { const n = (ui.nm || '').trim(); if (n.length < 2) return; S.me.name = n; if (ui.ph) S.me.photo = ui.ph; S.me.email = S.pendingEmail || 'ban@gmail.com'; S.authed = true; save(); stack = []; go('/home', 'tab'); setTimeout(consumeHandoff, 300); setTimeout(() => toast('Chào ' + n + ' 👋', 'Bạn có 3 việc cần xem trong Hoạt động.', { emoji: '🙌', go: '/activity' }), 600); };
  A.forgotNext = () => { const st = ui.step || 1; if (st < 3) { ui.step = st + 1; refresh(); } else { toast('Đã đổi mật khẩu', 'Đăng nhập bằng mật khẩu mới nhé.', { emoji: '🔒' }); back('/email'); } };
  A.forgotBack = () => { ui.step = (ui.step || 2) - 1; refresh(); };
  A.toggleMode = () => { ctx.mode = ctx.mode === 'nguoi' ? 'viec' : 'nguoi'; save(); if (cur.name === 'results') go('/results/' + cur.id + '?q=' + encodeURIComponent(cur.q.q || ''), 'replace'); else refresh(); };
  function addHist(q, sid) { S.hist = [{ q, s: sid || '', m: ctx.mode, t: Date.now() }].concat(S.hist.filter(x => !(norm(x.q) === norm(q) && x.m === ctx.mode))).slice(0, 20); }
  A.histGo = (i) => { const h = S.hist[+i]; if (!h) return; ctx.mode = h.m; ctx.q = h.q; ui.sheet = null; addHist(h.q, h.s); save(); go((h.s ? '/results/' + h.s + '?q=' : '/ask?q=') + encodeURIComponent(h.q)); };
  A.histDel = (i) => { S.hist.splice(+i, 1); save(); refresh(); };
  A.histClear = () => { S.hist = []; save(); refresh(); };
  A.search = () => {
    const q = (ui.q || '').trim(); if (!q) { const i = document.getElementById('q'); if (i) i.focus(); return; }
    const sid = matchService(q); ctx.q = q; addHist(q, sid); save();
    if (sid) go('/results/' + sid + '?q=' + encodeURIComponent(q));
    else go('/ask?q=' + encodeURIComponent(q));
  };
  A.pickService = (sid) => { if (cur.name === 'search' || cur.name === 'home' || cur.name === 'ask') go('/results/' + sid + (cur.name === 'ask' ? '?q=' + encodeURIComponent(cur.q.q || '') : '')); };
  A.openCatalog = (v) => { const ex = v === 'addSvc' ? (ui.draft || []).map(x => x.s) : []; ui.cq2 = ''; openSheet('catalog', { then: v, exclude: ex }); };
  A.catPick = (sid) => {
    const then = ui.sheet.then; ui.sheet = null;
    if (then === 'pickService') { ui.sheet = null; go('/results/' + sid + '?q=' + encodeURIComponent(cur.q.q || CAT[sid].name)); }
    else if (then === 'postSvc') { ui.ps = sid; refresh(); }
    else if (then === 'addSvc') { const my = providers(sid)[0]; ui.draft.push({ s: sid, note: '', prices: [[my ? my.sv.prices[0][0] : 100000, my ? my.sv.prices[0][1] : 'lần']] }); refresh(); }
  };
  A.setWhen = (w) => { ctx.when = w; save(); refresh(); };
  A.premFilter = () => { if (!isPrem()) { openSheet('premOnly'); return; } ctx.premOnly = !ctx.premOnly; save(); refresh(); };
  A.setPfSvc = (s) => { ui.pfSvc = s; refresh(); };
  const buyText = q => String(q).replace(/^\s*(nhờ\s+)?(mua hộ|mua giúp|đi mua|mua)(\s+(đồ ăn|đồ))?\s*/i, '').trim();
  A.request = (v, ov) => {
    const [pid, sid] = v.split('|'); const p = person(pid); const sv = p.services.find(x => x.s === sid) || p.services[0];
    const exist = S.convos.find(c => c.role === 'A' && c.pid === pid && ['sent', 'accepted', 'proposed', 'working', 'reported', 'billSent'].includes(c.st));
    if (exist) { toast('Bạn đang có đơn với ' + p.name, 'Mở lại trò chuyện', { pid, go: '/chat/' + exist.id }); go('/chat/' + exist.id); return; }
    if (sid === 'muaho') { prefill = { text: ov && ov.q ? ov.q : ctx.q && matchService(ctx.q) === 'muaho' ? buyText(ctx.q) : '', when: ov && ov.when }; go('/buy?p=' + pid); return; }
    if (!gate()) return;
    const q = (ov && ov.q) || (ctx.q && matchService(ctx.q) === sv.s ? cleanQ(ctx.q) : CAT[sv.s].name);
    const when = (ov && ov.when) || ctx.when || 'Ngay bây giờ';
    const c = { id: nid('c'), role: 'A', pid, s: sv.s, tu: ov && ov.q ? 1 : 0, title: q.charAt(0).toUpperCase() + q.slice(1), desc: q, units: clone(sv.prices), ui: 0, qty: 1, when, place: AREA, addr: 'Nhà bạn · số 8 ngõ 120 ' + AREA, st: 'sent', deadline: Date.now() + replyMs(when), t: Date.now(), msgs: [] };
    sys(c, 'Bạn đã gửi lời nhờ cho ' + p.name);
    if (ov && ov.q) { addMsg(c, 'me', ov.q); c.msgs[c.msgs.length - 1].u = 1; addMsg(c, 'me', `${when}, ${k(sv.prices[0][0])}/${sv.prices[0][1]} nhé. Bạn tới được không?`); }
    else addMsg(c, 'me', `Mình cần ${q.toLowerCase()} ${when.toLowerCase()}, ${k(sv.prices[0][0])}/${sv.prices[0][1]} nhé. Bạn tới được không?`);
    spend(); S.convos.unshift(c); save(); go('/chat/' + c.id);
  };
  A.findOther = (id) => { const c = convo(id); go('/results/' + c.s); };
  A.reRequest = (id) => { const c = convo(id); go('/p/' + c.pid + '?s=' + c.s); };
  A.togglePin = () => { ui.pinOpen = !ui.pinOpen; refresh(); };
  A.say = (t) => t === 'Gửi ảnh việc đã làm' ? A.sendPhoto() : sendText(t);
  A.send = () => { const t = (ui.msg || '').trim(); if (!t) return; ui.msg = ''; sendText(t, true); };
  function replyTo(c, rep) {
    if (['cancelled', 'declined', 'declinedMe', 'notChosen', 'expired'].includes(c.st) || Math.random() >= 0.85) return;
    themSay(c, rep[c.msgs.length % rep.length], 2400);
  }
  function sendText(t, typed) {
    const c = convo(cur.id); if (!c) return;
    addMsg(c, 'me', t); if (typed) c.msgs[c.msgs.length - 1].u = 1; save(); refresh();
    replyTo(c, ['Dạ ok bạn 👍', 'Ok, mình nắm rồi nhé.', 'Vâng, để mình xem ạ.', 'Được bạn ơi.']);
  }
  A.quick = (id) => {
    const c = convo(id); const s = status(c);
    go('/chat/' + id);
    setTimeout(() => {
      if (s.act === 'Thanh toán') A.openPay(id);
      else if (s.act === 'Đánh giá') go('/review/' + id);
      else if (s.act === 'Chốt đơn') A.composeChot(id);
      else if (s.act === 'Khiếu nại') A.openDispute(id);
      else if (s.act === 'Báo xong') A.report(id);
      else if (s.act === 'Xem chốt đơn') { const e = document.getElementById('chot'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    }, 320);
  };
  // phía người nhờ
  A.askCancel = (id) => { ui.reason = null; openSheet('cancel', { id }); };
  A.setReason = (x) => { ui.reason = x; refresh(); };
  A.doCancel = (id) => {
    const c = convo(id); const before = ['sent', 'applied', 'incoming'].includes(c.st);
    if (c.st === 'applied') { c.st = 'notChosen'; sys(c, 'Bạn đã rút lại'); }
    else { c.st = 'cancelled'; c.reason = ui.reason || ''; if (!before && c.reason) S.cancels++; sys(c, 'Đơn đã hủy' + (ui.reason ? ' · ' + ui.reason : '')); }
    ui.sheet = null; save(); refresh(); toast('Đã hủy', person(c.pid).name + ' đã được báo.', { emoji: '🛑' });
  };
  A.chotUnit = (v) => { const [id, j] = v.split('|'); const c = convo(id); c.ui = +j; c.qty = 1; save(); refresh(); };
  A.chotQty = (v) => { const [id, d] = v.split('|'); const c = convo(id); c.qty = Math.min(20, Math.max(1, c.qty + +d)); save(); refresh(); };
  A.agree = (id) => { const c = convo(id); c.st = 'working'; sys(c, 'Đã chốt đơn · ' + vnd(total(c)) + ' · địa chỉ đã gửi cho ' + person(c.pid).name); save(); refresh(); arm(c); };
  A.openPay = (id) => openSheet('pay', { id });
  A.copy = (v) => { try { navigator.clipboard.writeText(v); } catch (e) { } toast('Đã sao chép', v, { emoji: '📋', ms: 1600 }); };
  A.sentBill = (id) => { const c = convo(id); ui.sheet = null; c.st = 'billSent'; addMsg(c, 'me', 'Mình chuyển rồi nhé, bạn kiểm tra giúp mình.'); addMsg(c, 'me', '', 'bill'); save(); refresh(); arm(c); };
  A.paidCash = (id) => { const c = convo(id); ui.sheet = null; c.st = 'billSent'; addMsg(c, 'me', 'Mình đã trả tiền mặt ' + vnd(total(c)) + ' nhé.'); save(); refresh(); arm(c); };
  A.issue = (id) => openSheet('issue', { id });
  A.sendIssue = (v) => { const [id, x] = v.split('|'); const c = convo(id); ui.sheet = null; addMsg(c, 'me', 'Mình thấy có vấn đề: ' + x.toLowerCase() + '. Bạn xem lại giúp mình nhé.'); save(); refresh(); themSay(c, 'Dạ để mình xem lại ngay ạ, xin lỗi bạn.', 2600); };
  A.review = (id) => go('/review/' + id);
  A.setStars = (v) => { ui.stars = +v; refresh(); };
  A.toggleTag = (t) => { ui.tags = ui.tags || []; ui.tags = ui.tags.includes(t) ? ui.tags.filter(x => x !== t) : ui.tags.concat(t); refresh(); };
  A.sendReview = (id) => { const c = convo(id); c.reviewed = ui.stars; sys(c, 'Bạn đã đánh giá ' + '★'.repeat(ui.stars)); save(); toast('Cảm ơn bạn!', 'Đánh giá giúp mọi người chọn đúng người hơn.', { emoji: '⭐' }); go('/activity', 'tab'); };
  // phía người làm
  A.accept = (id) => { const c = convo(id); c.st = 'accepted'; sys(c, 'Bạn đã nhận lời nhờ'); save(); refresh(); };
  A.decline = (id) => { const c = convo(id); c.st = 'declinedMe'; sys(c, 'Bạn đã từ chối'); save(); refresh(); };
  A.undoDecline = (id) => { const c = convo(id); c.st = 'incoming'; c.msgs.pop(); save(); refresh(); };
  A.withdraw = (id) => A.askCancel(id);
  A.composeChot = (id) => { ui.cu = undefined; openSheet('compose', { id }); };
  A.cUnit = (j) => { ui.cu = +j; ui.cq = 1; refresh(); };
  A.cQty = (d) => { ui.cq = Math.min(20, Math.max(1, ui.cq + +d)); refresh(); };
  A.sendChot = (id) => { const c = convo(id); c.units = clone(ui.units); c.ui = ui.cu; c.qty = ui.cq; c.st = 'proposed'; c.deadline = Date.now() + replyMs(c.when); ui.sheet = null; addMsg(c, 'me', '', 'chot'); save(); refresh(); arm(c); };
  A.report = (id) => { if (!S.me.bank) { openSheet('needBank', { id }); return; } reportDone(id); };
  function reportDone(id) { const c = convo(id); c.st = 'reported'; sys(c, 'Bạn báo xong'); addMsg(c, 'me', '', 'pay'); save(); refresh(); arm(c); }
  A.goBank = (id) => { ui.sheet = null; go('/bank?then=' + id); };
  const addItem = (n, u) => { n = n.trim(); if (!n) return; let q = 1; const m = n.match(/^(\d{1,2})\s+(.+)$/); if (m && +m[1] > 0) { q = Math.min(20, +m[1]); n = m[2]; } const e = ui.bi.find(x => norm(x.n) === norm(n)); if (e) e.q = Math.min(20, e.q + q); else ui.bi.push({ n, q, u }); };
  A.buyQuick = (n) => { prefill = { items: [{ n, q: 1 }] }; go('/buy'); };
  A.buyPick = (n) => { addItem(n); refresh(); };
  A.buyAdd = () => { addItem(ui.bt || '', 1); ui.bt = ''; const e = document.getElementById('bt'); if (e) e.value = ''; refresh(); };
  A.buyQty = (v) => { const [i, d] = v.split('|').map(Number); const x = ui.bi[i]; x.q = Math.min(20, x.q + d); if (x.q < 1) ui.bi.splice(i, 1); refresh(); };
  A.buyShop = (v) => { ui.bso = !!v; if (!v) ui.bs = ''; refresh(); if (v) { const e = document.getElementById('bs'); if (e) e.focus(); } };
  A.buyKm = (v) => { ui.bkm = +v; refresh(); };
  A.buyMax = (v) => { if (v === 'other') { ui.beo = true; ui.be = 0; refresh(); const e = document.getElementById('be'); if (e) e.focus(); } else { ui.beo = false; ui.be = +v; refresh(); } };
  A.buySend = (pid) => {
    if ((ui.bt || '').trim()) addItem(ui.bt, 1); ui.bt = '';
    if (!ui.bi.length || !gate()) return;
    const b = { items: ui.bi, shop: ui.bso ? ui.bs.trim() : '', km: +ui.bkm, max: ui.be, real: 0, got: false }, tx = itemsTxt(b);
    const base = { s: 'muaho', title: 'Mua hộ', desc: tx, when: ui.pw, place: AREA, t: Date.now(), deadline: Date.now() + replyMs(ui.pw), buy: b };
    spend();
    if (pid) {
      const c = Object.assign({ id: nid('c'), role: 'A', pid, units: [[buyFee(b.km), 'đơn']], ui: 0, qty: 1, addr: 'Nhà bạn · số 8 ngõ 120 ' + AREA, st: 'sent', msgs: [] }, base);
      sys(c, 'Bạn đã gửi lời nhờ cho ' + person(pid).name); addMsg(c, 'me', isEN() ? 'Could you buy these for me?' : 'Bạn mua giúp mình mấy món này nhé.');
      S.convos.unshift(c); save(); go('/chat/' + c.id, 'replace'); return;
    }
    const j = Object.assign({ id: nid('m'), price: buyFee(b.km), unit: 'đơn', st: 'open', applicants: [] }, base);
    S.myJobs.unshift(j); save(); go('/myjob/' + j.id, 'replace');
  };
  A.tickItem = (v) => { const [id, i] = v.split('|'); const x = convo(id).buy.items[+i]; x.ok = !x.ok; save(); refresh(); };
  A.openBought = (id) => { ui.br = 0; ui.bp = ''; openSheet('bought', { id }); };
  A.buyPhoto = () => pickPhoto(700, false, src => { ui.bp = src; refresh(); });
  A.boughtOk = (id) => { const c = convo(id); c.buy.real = ui.br; c.buy.got = true; addMsg(c, 'me', '', 'rcpt'); if (ui.bp) c.msgs[c.msgs.length - 1].src = ui.bp; addMsg(c, 'me', 'Mình mua xong rồi, đang mang qua nhé.'); ui.sheet = null; ui.toBottom = true; save(); refresh(); };
  A.askOver = (id) => { const c = convo(id), v = ui.br; addMsg(c, 'me', 'Món này hết ' + vnd(v) + ', cao hơn mức bạn đặt. Mình mua luôn nhé?'); ui.sheet = null; save(); refresh(); themSay(c, 'Ok bạn, mua luôn giúp mình.', 3000, () => { c.buy.max = v; sys(c, person(c.pid).name + ' đồng ý tiền món tới ' + vnd(v)); }); };
  A.openNoShow = (id) => openSheet('noshow', { id });
  A.noShow = (id) => { const c = convo(id); c.st = 'cancelled'; c.reason = 'Người nhờ không nhận đồ'; S.reports.push({ pid: c.pid, r: c.reason, t: Date.now() }); sys(c, 'Bạn đã báo người nhờ không nhận đồ'); ui.sheet = null; save(); refresh(); toast('Đã ghi vào hồ sơ ' + person(c.pid).name, 'Tạm khóa nhờ tới khi trả lại tiền món cho bạn.', { emoji: '🛑' }); };
  A.cash = (id) => openSheet('cash', { id });
  A.cashDone = (id) => { const c = convo(id); ui.sheet = null; c.st = 'paid'; sys(c, 'Bạn đã nhận tiền mặt · đơn hoàn thành'); save(); refresh(); };
  A.notYet = (id) => { const c = convo(id); c.nr = Date.now(); c.nrDl = Date.now() + NR_MS; c.nrOver = false; addMsg(c, 'me', 'Mình chưa thấy tiền về, bạn kiểm tra lại giúp mình nhé.'); sys(c, 'Bạn báo chưa nhận được tiền · chờ ' + person(c.pid).name + ' kiểm tra'); save(); refresh(); };
  A.nudge = (id) => { const c = convo(id); addMsg(c, 'me', 'Bạn ơi, mình vẫn chưa thấy tiền, bạn xem giúp mình nhé.'); save(); refresh(); themSay(c, 'Mình xin lỗi, để mình kiểm tra lại ngay ạ.', 2800); };
  A.openDispute = (id) => { ui.dr = null; openSheet('dispute', { id }); };
  A.setDR = (x) => { ui.dr = x; refresh(); };
  A.sendDispute = (id) => { const c = convo(id); c.disputed = true; c.t = Date.now(); ui.sheet = null; sys(c, 'Bạn đã gửi khiếu nại · Nhờ Tí sẽ liên hệ hai bên trong 24 giờ'); save(); refresh(); toast('Đã gửi khiếu nại', 'Nhờ Tí sẽ liên hệ trong 24 giờ.', { emoji: '📨' }); };
  A.resendBill = (id) => { const c = convo(id); addMsg(c, 'me', 'Mình gửi lại bill nhé, bạn xem giúp mình.'); addMsg(c, 'me', '', 'bill'); save(); refresh(); themSay(c, 'Có rồi bạn ơi, cảm ơn bạn nhiều!', 3200, () => { c.st = 'paid'; c.nr = 0; sys(c, 'Đã thanh toán · đơn hoàn thành'); }); };
  A.toggleLang = () => { S.lang = isEN() ? 'vi' : 'en'; applyLang(); save(); refresh(); };
  A.setLang = (v) => { S.lang = v; applyLang(); save(); refresh(); };
  A.setRegion = (v) => { if (S.region !== v) { S.region = v; S.me.bank = null; ui.bk = undefined; } applyLang(); save(); refresh(); };
  A.openMenu = (id) => openSheet('more', { id });
  A.openReport = (id) => { ui.rr = null; ui.rblock = true; openSheet('report', { id }); };
  A.setRR = (x) => { ui.rr = x; refresh(); };
  A.sendReport = (id) => { const pid = pidOf(id); S.reports.push({ pid, reason: ui.rr, at: Date.now() }); ui.sheet = null; if (ui.rblock !== false) { blockPid(pid); } else { save(); refresh(); toast('Đã gửi báo cáo', 'Nhờ Tí sẽ xem xét. ' + person(pid).name + ' không biết ai báo cáo.', { emoji: '📨' }); } };
  A.openBlock = (id) => openSheet('block', { id });
  function blockPid(pid) {
    ui.sheet = null; const n = person(pid).name;
    if (liveWith(pid)) { if (!willBlock(pid)) S.blockAfter.push(pid); save(); refresh(); toast('Sẽ chặn ' + n + ' khi xong đơn', 'Đơn đang làm vẫn chạy bình thường tới khi trả tiền xong.', { emoji: '⏳' }); return; }
    closeOpen(pid); if (!isBlocked(pid)) S.blocked.push(pid); save(); toast('Đã chặn ' + n, 'Hai bên sẽ không thấy nhau nữa.', { emoji: '🚫' }); go('/activity', 'tab');
  }
  A.cancelBlock = (pid) => { S.blockAfter = S.blockAfter.filter(x => x !== pid); save(); refresh(); toast('Đã bỏ lệnh chặn', person(pid).name + ' sẽ không bị chặn khi xong đơn.', { emoji: '👌' }); };
  A.doBlock = (id) => blockPid(pidOf(id));
  A.unblock = (pid) => { S.blocked = S.blocked.filter(x => x !== pid); save(); if (!S.blocked.length) ui.sheet = null; refresh(); toast('Đã bỏ chặn', person(pid).name, { emoji: '✅' }); };
  A.repost = (id) => { const j = S.myJobs.find(x => x.id === id); if (j.buy) { prefill = { items: j.buy.items, shop: j.buy.shop, km: j.buy.km, max: j.buy.max }; go('/buy'); return; } prefill = { s: j.s, price: j.price, title: j.title === CAT[j.s].name ? '' : j.title }; go('/post'); };
  A.ff = () => { const t = Date.now() + 1500; S.convos.forEach(c => { if (c.deadline > Date.now()) c.deadline = t; if (c.nrDl > Date.now()) c.nrDl = t; }); S.myJobs.forEach(j => { if (j.st === 'open' && j.deadline > Date.now()) j.deadline = t; }); save(); toast('Đã tua nhanh 15 phút', 'Các đơn đang đếm giờ sẽ hết giờ ngay.', { emoji: '⏩' }); };
  A.gotMoney = (id) => { const c = convo(id); c.nr = 0; c.st = 'paid'; sys(c, 'Bạn đã xác nhận nhận tiền · đơn hoàn thành'); save(); refresh(); };
  A.apply = (jid) => {
    if (!gate()) return;
    const j = D.jobs.find(x => x.id === jid); if (isTaken(j)) return;
    if (j.gone) { S.taken.push(j.id); save(); refresh(); toast('Chậm một chút rồi', 'Người khác vừa nhận việc này. Không tính vào lượt của bạn.', { emoji: '💨' }); return; }
    const c = { id: nid('c'), role: 'B', pid: j.by, jobId: j.id, fromJob: true, buy: j.buy ? clone(j.buy) : undefined, s: j.s, title: j.title, desc: j.desc, units: [[j.price, j.unit]], ui: 0, qty: 1, when: j.when, place: j.place, addr: j.online ? 'Online' : 'Số 30, ' + j.place, st: 'working', t: Date.now(), msgs: [] };
    sys(c, 'Bạn nhận trước · việc này là của bạn'); if (!j.online) sys(c, 'Địa chỉ: ' + c.addr);
    if (j.buy && j.desc) addMsg(c, 'them', j.desc);
    addMsg(c, 'me', j.buy ? 'Mình nhận nhé, đi mua luôn đây ạ.' : isNowWhen(j.urgent ? '' : j.when) && !j.online ? 'Mình nhận việc này, tới trong ~10 phút ạ.' : 'Mình nhận việc này nhé.');
    spend(); S.convos.unshift(c); save(); go('/chat/' + c.id); themSay(c, 'Ok bạn, mình chờ nhé.', 3000);
  };
  A.moreJobs = () => { ctx.mode = 'viec'; save(); go('/search'); };
  A.setF = (f) => { ui.f = f; refresh(); };
  A.toggleDone = () => { ui.showDone = !ui.showDone; refresh(); };
  // đăng việc
  A.postSvc = (s) => { if (s === 'muaho') { go('/buy', 'replace'); return; } const was = ui.ps && !ui.pother && postPresets(ui.ps)[0] === ui.price; ui.ps = s; if (!ui.pother && (!ui.price || was)) ui.price = postPresets(s)[0]; refresh(); };
  A.postAmt = (v) => { if (v === 'other') { ui.pother = true; ui.price = 0; refresh(); setTimeout(() => { const e = document.getElementById('pp'); if (e) e.focus(); }, 60); return; } ui.pother = false; ui.price = +v; refresh(); };
  A.postWhen = (w) => { ui.pw = w; refresh(); };
  A.postRad = (w) => { ui.pr = w; refresh(); };
  A.postJob = () => {
    const sid = ui.ps; if (!sid || !(ui.price >= 10000)) return;
    if (!gate()) return;
    const j = { id: nid('m'), s: sid, title: (ui.pt || '').trim() || CAT[sid].name, desc: ui.pd || '', price: ui.price, unit: 'lần', when: ui.pw, place: AREA, vo: !!ui.pv, st: 'open', applicants: [], t: Date.now(), deadline: Date.now() + replyMs(ui.pw) };
    spend(); S.myJobs.unshift(j); save(); go('/myjob/' + j.id, 'replace');
    
  };
  A.swap = (id) => {
    const c = convo(id), j = S.myJobs.find(x => x.id === c.myJob);
    if (!canSwap(c) || !j) { toast('Đã quá 2 phút', 'Bạn vẫn hủy đơn được, cần chọn lý do.', { emoji: '⏰' }); refresh(); return; }
    c.st = 'cancelled'; c.reason = 'Đổi người khác'; sys(c, 'Đơn đã hủy · đổi người khác');
    j.st = 'open'; j.convoId = ''; j.skip = (j.skip || []).concat(c.pid); j.deadline = Date.now() + replyMs(j.when); save(); go('/myjob/' + j.id, cur.name === 'chat' ? 'replace' : undefined);
    toast('Đang tìm người khác', person(c.pid).name + ' đã được báo.', { emoji: '🔎' });
  };
  A.cancelJob = (jid) => { const j = S.myJobs.find(x => x.id === jid); j.st = 'cancelled'; save(); toast('Đã hủy việc', j.title, { emoji: '🛑' }); back('/activity'); };
  // cá nhân
  A.toggleWorking = () => { S.me.working = !S.me.working; save(); refresh(); };
  A.toggleVerified = () => { S.me.verifiedOnly = !S.me.verifiedOnly; save(); refresh(); };
  A.history = () => { go('/activity', 'tab'); setTimeout(() => { ui.showDone = true; refresh(); const b = view.querySelector('.body'); if (b) b.scrollTop = b.scrollHeight; }, 50); };
  A.logout = () => { S.authed = false; save(); stack = []; go('/welcome', 'tab'); };
  A.reset = () => { if (!confirmReset()) return; const keep = { name: S.me.name, email: S.me.email }; S = fresh(); S.authed = true; S.me.name = keep.name; S.me.email = keep.email; ctx = S.ctx; armed.clear(); save(); toast('Đã đặt lại', 'Dữ liệu demo về như ban đầu.', { emoji: '🔄' }); go('/home', 'tab'); };
  function confirmReset() { if (ui.resetAsk) return true; ui.resetAsk = true; toast('Bấm lần nữa để đặt lại', 'Mọi đơn bạn đã thử sẽ mất.', { emoji: '⚠️' }); setTimeout(() => { ui.resetAsk = false; }, 4000); return false; }
  A.rmSvc = (i) => { ui.draft.splice(+i, 1); refresh(); };
  A.addUnit = (i) => { const sv = ui.draft[+i]; const used = sv.prices.map(p => p[1]); sv.prices.push([0, UNITS.find(u => !used.includes(u))]); refresh(); };
  A.rmUnit = (v) => { const [i, j] = v.split('|').map(Number); ui.draft[i].prices.splice(j, 1); refresh(); };
  A.saveSvcs = () => { const d = ui.draft.map(sv => Object.assign({}, sv, { prices: sv.prices.filter(p => p[0] > 0) })).filter(sv => sv.prices.length); S.me.services = d; save(); toast('Đã lưu dịch vụ', d.length + ' dịch vụ đang nhận', { emoji: '✅' }); back('/me'); };
  A.saveBank = (then) => {
    S.me.bank = { bank: ui.bk, no: ui.bn.replace(/\s/g, ''), holder: isUS() ? ui.bh.trim() : upperNoMark(ui.bh) }; save();
    if (then) { go('/chat/' + then, 'replace'); setTimeout(() => reportDone(then), 350); toast('Đã lưu tài khoản', 'Đã gửi thông tin thanh toán cho người nhờ.', { emoji: '✅' }); }
    else { toast('Đã lưu tài khoản', S.me.bank.bank + ' ···· ' + S.me.bank.no.slice(-4), { emoji: '✅' }); back('/me'); }
  };

  /* ---------- sự kiện ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-back],[data-go],[data-a]'); if (!t || t.disabled) return;
    if (t.dataset.back !== undefined) { e.preventDefault(); back(t.dataset.back); return; }
    if (t.dataset.go) { e.preventDefault(); go(t.dataset.go); return; }
    const fn = A[t.dataset.a]; if (fn) { e.preventDefault(); fn(t.dataset.v, t, e); }
  });
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.money) { const n = +t.value.replace(/\D/g, '').slice(0, 9); ui[t.dataset.money] = fromDisp(n); t.value = n ? n.toLocaleString(loc()) : ''; refresh(); return; }
    if (t.dataset.price) { const [i, j] = t.dataset.price.split('|').map(Number); const n = +t.value.replace(/\D/g, '').slice(0, 9); ui.draft[i].prices[j][0] = fromDisp(n); t.value = n ? n.toLocaleString(loc()) : ''; return; }
    if (t.dataset.note) { ui.draft[+t.dataset.note].note = t.value; return; }
    if (t.dataset.m) {
      let v = t.type === 'checkbox' ? t.checked : t.value;
      if (t.dataset.m === 'otp' || t.dataset.m === 'fo') { v = v.replace(/\D/g, '').slice(0, 6); t.value = v; }
      ui[t.dataset.m] = v;
      if (t.dataset.r !== undefined) refresh();
      if (t.dataset.m === 'otp' && v.length === 6) setTimeout(A.otpNext, 250);
    }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.unit) { const [i, j] = t.dataset.unit.split('|').map(Number); ui.draft[i].prices[j][1] = t.value; }
    else if (t.tagName === 'SELECT' && t.dataset.m) { ui[t.dataset.m] = t.value; refresh(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.dataset && e.target.dataset.enter) { e.preventDefault(); const fn = A[e.target.dataset.enter]; if (fn) fn(); }
  });

  /* ---------- nhận yêu cầu từ trang web công khai (web.html) ---------- */
  function consumeHandoff() {
    if (!S || !S.authed) return;
    let h = null; try { h = JSON.parse(localStorage.getItem('nhoti-handoff') || 'null'); } catch (e) { }
    if (!h) return;
    try { localStorage.removeItem('nhoti-handoff'); } catch (e) { }
    if (Date.now() - (h.t || 0) > 3600000) return;
    if (h.type === 'job') { if (D.jobs.some(j => j.id === h.id)) { stack = ['/home']; go('/job/' + h.id); } return; }
    if (!PEOPLE[h.pid] || isBlocked(h.pid)) return;
    const p = person(h.pid); if (!p.services || !p.services.some(x => x.s === h.sid)) h.sid = p.services[0].s;
    stack = ['/home'];
    setTimeout(() => A.request(h.pid + '|' + h.sid, { q: h.q ? h.q.charAt(0).toUpperCase() + h.q.slice(1) : '', when: h.when }), 200);
  }

  /* ---------- khởi động ---------- */
  applyLang();
  expireCheck(true);
  setInterval(expireCheck, 1000);
  if (!location.hash) location.replace('#' + (S.authed ? '/home' : '/welcome'));
  stack = [location.hash.slice(1)];
  render('fade');
  S.myJobs.filter(j => j.st === 'open').forEach(armJob);
  setTimeout(consumeHandoff, 120);
  window.__nhoti = { S: () => S, go };
})();
