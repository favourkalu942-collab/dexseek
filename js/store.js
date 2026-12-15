/* DexSeek store: local state + simulated backend persisted to localStorage */
const html = htm.bind(React.createElement);
const { useState, useEffect, useMemo, useRef, useSyncExternalStore, Fragment } = React;
const D = window.DS_DATA;
const STORAGE_KEY = 'dexseek_state_v2';
const BRAND = 'DexSeek';

/* ---------------- helpers ---------------- */
const uid = (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const photo = (src, w = 800, h) => !src ? '' : (src.startsWith('http') || src.startsWith('data:')) ? src : D.U(src, w, h);
const naira = (n) => '₦' + Math.round(Number(n) || 0).toLocaleString('en-NG');
const DAY = 86400000;
const iso = (d) => new Date(d).toISOString();
const fmtDate = (d, opts) => d ? new Date(d).toLocaleDateString('en-GB', opts || { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
const fmtTime = (d) => new Date(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const timeAgo = (d) => {
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return Math.floor(s / 60) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  if (s < 86400 * 7) return Math.floor(s / 86400) + 'd ago';
  return fmtDate(d);
};
const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();
const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e).trim());
const phoneOk = (p) => /^(\+?234|0)[789][01]\d{8}$/.test(String(p).replace(/[\s-]/g, ''));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const genCode = () => String(Math.floor(100000 + Math.random() * 900000));
const clone = (o) => JSON.parse(JSON.stringify(o));
const intlPhone = (p) => { const d = String(p).replace(/\D/g, ''); return d.startsWith('234') ? d : d.startsWith('0') ? '234' + d.slice(1) : d; };

/* Copy to clipboard with a fallback message if the browser blocks or never answers */
async function copyText(text, okMsg) {
  try {
    if (!navigator.clipboard) throw new Error('no clipboard');
    await Promise.race([navigator.clipboard.writeText(text), sleep(1500).then(() => { throw new Error('timeout'); })]);
    toast(okMsg);
  } catch (e) { toast('Couldn’t copy automatically. Here it is: ' + text, 'info'); }
}

function priceLabel(s) {
  if (!s) return '';
  if (s.priceType === 'ask') return 'Price on request';
  if (s.priceType === 'from') return 'From ' + naira(s.price);
  return naira(s.price) + (s.unit ? ' ' + s.unit : '');
}
function startingPrice(a) {
  const p = a.services.filter(s => s.priceType === 'from' && s.price > 0).map(s => s.price);
  return p.length ? Math.min(...p) : null;
}

/* image file -> resized dataURL (keeps localStorage small) */
function fileToDataUrl(file, max = 900, q = 0.72) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Please choose an image file (JPG or PNG).'));
    if (file.size > 12 * 1024 * 1024) return reject(new Error('Image is too large (max 12MB).'));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read that file.'));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const sc = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', q));
      };
      img.onerror = () => reject(new Error('That image could not be opened.'));
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/* ---------------- seed ---------------- */
const emptyStats = () => ({ views: Array(8).fill(0), call: Array(8).fill(0), whatsapp: Array(8).fill(0), message: Array(8).fill(0) });
function seed() {
  const now = Date.now();
  const at = (days, h = 10, m = 0) => { const d = new Date(now + days * DAY); d.setHours(h, m, 0, 0); return iso(d); };
  const wave = (seedN, base, spread) => Array.from({ length: 8 }, (_, i) => base + ((seedN * (i + 3) * 7) % spread));

  const artisans = D.ARTISANS.map((a, i) => {
    const { n, ...rest } = clone(a);
    return {
      ...rest,
      sample: true, published: true, ownerUserId: a.id === 'a1' ? 'u2' : null,
      joined: at(-(120 + i * 23)),
      services: a.services.map((s, j) => ({ id: `s_${a.id}_${j}`, ...s })),
      portfolio: a.portfolio.map(([src, caption], j) => ({ id: `p_${a.id}_${j}`, src, caption })),
      verifyRequest: a.verification === 'pending' ? { idType: 'NIN slip', at: at(-2) } : null,
      // Sample analytics for the artisan dashboard (clearly labelled as sample data in the UI)
      stats: { views: wave(i + 5, 40, 60), call: wave(i + 2, 3, 8), whatsapp: wave(i + 4, 5, 10), message: wave(i + 1, 1, 5) },
    };
  });

  const reviews = [];
  artisans.forEach((a, i) => {
    const texts = D.REVIEW_TEXT[a.category] || D.REVIEW_TEXT.other;
    texts.forEach((t, j) => {
      const rating = j === 3 ? 4 : (j === 2 && i % 3 === 0 ? 4 : 5);
      reviews.push({ id: `rv_${a.id}_${j}`, artisanId: a.id, author: D.AUTHORS[(i * 3 + j) % D.AUTHORS.length], rating, text: t, date: at(-(4 + j * 9 + i)), sample: true });
    });
  });
  reviews.find(r => r.id === 'rv_a1_0').reply = { text: 'Thank you! It was a tricky one. Glad the kitchen is safe now.', at: at(-3) };

  const users = [
    { id: 'u1', role: 'customer', name: 'Ada Okoro', email: 'ada@example.com', phone: '08005550001', password: 'password123', avatar: '1597450766109-d8d60d1fc044', createdAt: at(-120), saved: ['a5', 'a18', 'a13'], sample: true },
    { id: 'u2', role: 'artisan', name: 'Adebayo Ogunleye', email: 'adebayo@example.com', phone: '08005550101', password: 'password123', artisanId: 'a1', avatar: '1621905252507-b35492cc74b4', createdAt: at(-600), saved: [], sample: true },
    { id: 'u4', role: 'customer', name: 'Kunle Adeyemi', email: 'kunle@example.com', phone: '08005550002', password: 'password123', avatar: '1574487086609-ae8c9be52e44', createdAt: at(-90), saved: [], sample: true },
  ];

  const conversations = [
    { id: 'c1', customerId: 'u1', artisanId: 'a1', unread: { customer: 1, artisan: 0 }, messages: [
      { id: 'm1', from: 'customer', text: 'Good morning Adebayo. The kitchen breaker keeps tripping when the microwave and kettle are on together. Can you come and check it this week?', at: at(-2, 9, 16) },
      { id: 'm2', from: 'artisan', text: 'Good morning ma. Yes, I can come on Thursday by 10am. The inspection is ₦10,000. Please don’t use the kettle and microwave together until I come.', at: at(-2, 10, 3) },
      { id: 'm3', from: 'customer', text: 'Thursday 10am works. Thank you!', at: at(-2, 10, 9) },
      { id: 'm4', from: 'artisan', text: 'You’re welcome. I will call when I am close to Bodija.', at: at(-1, 18, 40) },
    ] },
    { id: 'c2', customerId: 'u1', artisanId: 'a7', unread: { customer: 0, artisan: 0 }, messages: [
      { id: 'm5', from: 'customer', text: 'Hi Blessing, do you have space on Saturday for medium knotless braids?', at: at(-8, 11) },
      { id: 'm6', from: 'artisan', text: 'Yes, Saturday 9am is free. Bring your attachments (colour 1B). See you!', at: at(-8, 12, 30) },
    ] },
    { id: 'c3', customerId: 'u4', artisanId: 'a1', unread: { customer: 0, artisan: 1 }, messages: [
      { id: 'm7', from: 'customer', text: 'Hello, I need 6 sockets replaced on Ring Road. Some are loose and one is burnt. Do you supply the sockets or should I buy them?', at: at(0, 7, 55) },
    ] },
  ];

  return { version: 1, session: null, users, artisans, reviews, conversations, reports: [], waitlist: [] };
}

/* ---------------- store core ---------------- */
let STATE = (() => {
  try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) { const s = JSON.parse(raw); if (s && s.version === 1) return s; } } catch (e) { }
  return seed();
})();
const listeners = new Set();
let storageWarned = false;
function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(STATE)); }
  catch (e) { if (!storageWarned) { storageWarned = true; toast('Browser storage is full or blocked, so some changes may not be kept after you close this tab.', 'error'); } }
}
function update(fn) {
  const d = clone(STATE);
  const r = fn(d);
  STATE = d; persist();
  listeners.forEach(l => l());
  return r;
}
function useStore() { return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => STATE); }
function resetDemo() { STATE = seed(); persist(); listeners.forEach(l => l()); }

/* ephemeral UI state (typing indicators) */
const live = { typing: {} };
const liveListeners = new Set();
function setTyping(convId, v) { live.typing = { ...live.typing, [convId]: v }; liveListeners.forEach(l => l()); }
function useLive() { return useSyncExternalStore((cb) => { liveListeners.add(cb); return () => liveListeners.delete(cb); }, () => live.typing); }

/* ---------------- toasts ---------------- */
let toastId = 0; const toastSubs = new Set();
function toast(text, type = 'success') { const t = { id: ++toastId, text, type }; toastSubs.forEach(f => f(t)); }

/* ---------------- router ---------------- */
function parseHash() {
  const h = decodeURIComponent(location.hash.replace(/^#/, '')) || '/';
  const [path, q] = h.split('?');
  const query = Object.fromEntries(new URLSearchParams(q || ''));
  return { path: path || '/', query, parts: (path || '/').split('/').filter(Boolean) };
}
function navigate(to, opts = {}) {
  if (opts.replace) { history.replaceState(null, '', '#' + to); window.dispatchEvent(new HashChangeEvent('hashchange')); }
  else location.hash = to;
}
function useRoute() {
  const [r, setR] = useState(parseHash());
  useEffect(() => {
    const on = () => { const n = parseHash(); setR(prev => { if (prev.path !== n.path) window.scrollTo(0, 0); return n; }); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return r;
}
const qs = (obj) => { const p = new URLSearchParams(); Object.entries(obj).forEach(([k, v]) => { if (v !== '' && v != null && v !== false) p.set(k, v); }); const s = p.toString(); return s ? '?' + s : ''; };

/* ---------------- selectors ---------------- */
const currentUser = (s = STATE) => s.session ? s.users.find(u => u.id === s.session.userId) || null : null;
const artisanById = (id, s = STATE) => s.artisans.find(a => a.id === id);
const userById = (id, s = STATE) => s.users.find(u => u.id === id);
const catById = (id) => D.CATEGORIES.find(c => c.id === id) || { id, name: 'Other trades', icon: 'grid' };
const artisanTradeName = (a) => a.customTrade || catById(a.category).name;
const visibleArtisans = (s = STATE) => s.artisans.filter(a => a.published);
const reviewsFor = (aid, s = STATE) => s.reviews.filter(r => r.artisanId === aid).sort((x, y) => new Date(y.date) - new Date(x.date));
function artisanStats(a, s = STATE) {
  const rs = s.reviews.filter(r => r.artisanId === a.id);
  const count = rs.length;
  const rating = count ? rs.reduce((t, r) => t + r.rating, 0) / count : 0;
  return { rating: Math.round(rating * 10) / 10, count, sample: count > 0 && rs.every(r => r.sample) };
}
const last = (c) => c.messages[c.messages.length - 1];
function myConversations(user, s = STATE) {
  if (!user) return [];
  const list = user.role === 'artisan' ? s.conversations.filter(c => c.artisanId === user.artisanId) : s.conversations.filter(c => c.customerId === user.id);
  return list.slice().sort((a, b) => new Date(last(b)?.at || 0) - new Date(last(a)?.at || 0));
}
function unreadMessages(user, s = STATE) {
  if (!user) return 0;
  const side = user.role === 'artisan' ? 'artisan' : 'customer';
  return myConversations(user, s).reduce((t, c) => t + (c.unread?.[side] || 0), 0);
}
const homeFor = (u) => !u ? '/' : u.role === 'artisan' ? (u.artisanId ? '/pro' : '/pro/setup') : '/search';

/* Location: any Nigerian city or area is accepted as input, but only the live city has artisans.
   Returns { ok, area, place }. ok=false means "not live there yet"; place is a tidy name to show. */
const norm = (x) => String(x || '').toLowerCase().replace(/[,.]/g, ' ').replace(/[-‐]/g, ' ').replace(/\s+/g, ' ').trim();
const hasWord = (hay, needle) => (' ' + hay + ' ').includes(' ' + norm(needle) + ' ');
function parseLocation(loc) {
  const raw = String(loc || '').trim();
  const l = norm(raw);
  if (!l) return { ok: true, area: '', place: '' };
  // Values from the State > City > Area picker end in a state name, e.g. "Ikeja, Lagos" or "Bodija, Ibadan, Oyo".
  const parts = raw.split(',').map(p => p.trim()).filter(Boolean);
  const state = parts.length > 1 && D.NG_STATES.find(st => norm(st.name) === norm(parts[parts.length - 1]));
  if (state && state.name !== D.LIVE_STATE) return { ok: false, area: '', place: parts[0] };
  if (state && parts.length === 2 && norm(parts[0]) !== norm(D.LIVE_CITY)) return { ok: false, area: '', place: parts[0] };
  const area = D.AREAS.find(a => hasWord(l, a));
  if (area) return { ok: true, area, place: area };
  if (l.includes('other area') || l.includes('ibadan')) return { ok: true, area: '', place: raw.split(',')[0].trim() };
  if (hasWord(l, D.LIVE_CITY) || D.LIVE_CITY_EXTRA_AREAS.some(a => hasWord(l, a))) return { ok: true, area: '', place: raw.split(',')[0].trim() };
  const place = raw.split(',')[0].trim().replace(/\s+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  return { ok: false, area: '', place };
}

/* ---------------- auth ---------------- */
const API = {};
API.signIn = async (login, password) => {
  await sleep(600);
  const l = String(login).trim().toLowerCase().replace(/\s/g, '');
  const u = STATE.users.find(x => x.email.toLowerCase() === l || x.phone.replace(/\s/g, '') === l);
  if (!u || u.password !== password) throw new Error('Incorrect email/phone or password.');
  update(d => { d.session = { userId: u.id, at: iso(Date.now()) }; });
  return u;
};
API.signOut = () => update(d => { d.session = null; });
API.signUp = async ({ name, email, phone, password, role = 'customer', city = '', trade = '', specialties = '', customTrade = '' }) => {
  await sleep(700);
  const e = email.trim().toLowerCase();
  const p = phone.replace(/[\s-]/g, '');
  if (STATE.users.some(u => u.email.toLowerCase() === e)) throw new Error('An account with this email already exists. Try logging in.');
  if (STATE.users.some(u => u.phone.replace(/\s/g, '') === p)) throw new Error('This phone number is already registered.');
  const id = uid('u');
  update(d => {
    d.users.push({ id, role, name: name.trim(), email: e, phone: p, password, city: city.trim(), trade: trade, customTrade: customTrade.trim(), specialties: specialties.trim(), createdAt: iso(Date.now()), saved: [] });
    d.session = { userId: id, at: iso(Date.now()) };
  });
  return id;
};
API.requestReset = async (login) => {
  await sleep(600);
  const l = String(login).trim().toLowerCase().replace(/\s/g, '');
  const u = STATE.users.find(x => x.email.toLowerCase() === l || x.phone === l);
  if (!u) throw new Error('We couldn’t find an account with that email or phone number.');
  const code = genCode();
  update(d => { d.users.find(x => x.id === u.id).resetCode = code; });
  return { email: u.email, code };
};
API.resetPassword = async (email, code, password) => {
  await sleep(600);
  const u = STATE.users.find(x => x.email === email);
  if (!u || u.resetCode !== code) throw new Error('The reset code is wrong or has expired.');
  update(d => { const x = d.users.find(y => y.id === u.id); x.password = password; delete x.resetCode; });
};
API.updateUser = (patch) => update(d => { Object.assign(currentUser(d), patch); });

/* ---------------- saving, reviews, reports ---------------- */
API.toggleSave = (aid) => update(d => {
  const u = currentUser(d); if (!u) return null;
  const i = u.saved.indexOf(aid);
  if (i >= 0) { u.saved.splice(i, 1); return false; }
  u.saved.unshift(aid); return true;
});
API.saveReview = (aid, rating, text) => update(d => {
  const u = currentUser(d);
  const ex = d.reviews.find(r => r.artisanId === aid && r.authorId === u.id);
  if (ex) { ex.rating = rating; ex.text = text; ex.edited = iso(Date.now()); return 'updated'; }
  d.reviews.unshift({ id: uid('rv'), artisanId: aid, author: u.name, authorId: u.id, rating, text, date: iso(Date.now()) });
  return 'created';
});
API.deleteReview = (rid) => update(d => { d.reviews = d.reviews.filter(r => r.id !== rid); });
API.replyReview = (rid, text) => update(d => { const r = d.reviews.find(x => x.id === rid); r.reply = { text, at: iso(Date.now()) }; });
/* "Notify me when you launch in my city" waitlist, saved in this browser */
API.joinWaitlist = async ({ email, city, role = 'customer', name = '', phone = '', trade = '' }) => {
  await sleep(500);
  const e = String(email).trim().toLowerCase();
  if (!emailOk(e)) throw new Error('Enter a valid email address.');
  return update(d => {
    d.waitlist = d.waitlist || [];
    const dup = d.waitlist.find(w => w.email === e && norm(w.city) === norm(city) && w.role === role);
    if (dup) return 'exists';
    d.waitlist.unshift({ id: uid('w'), email: e, city, role, name, phone, trade, at: iso(Date.now()) });
    return 'added';
  });
};
API.report = (type, targetId, reason) => update(d => { d.reports.unshift({ id: uid('rp'), type, targetId, reason, by: currentUser(d)?.id || 'visitor', at: iso(Date.now()) }); });

/* ---------------- tracking (profile views + contact clicks) ---------------- */
function bump(d, aid, key) {
  const a = d.artisans.find(x => x.id === aid); if (!a) return;
  a.stats = a.stats || emptyStats();
  a.stats[key][7] = (a.stats[key][7] || 0) + 1;
}
API.trackView = (aid) => {
  const u = currentUser(); const a = artisanById(aid);
  if (!a || (u && u.artisanId === aid)) return; // owners viewing their own profile don't count
  const k = 'ds_viewed_' + aid;
  try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch (e) { }
  update(d => bump(d, aid, 'views'));
};
API.trackContact = (aid, kind) => { const u = currentUser(); if (u && u.artisanId === aid) return; update(d => bump(d, aid, kind)); };

/* ---------------- messaging ---------------- */
API.openConversation = (artisanId) => {
  const u = currentUser();
  const c = STATE.conversations.find(x => x.customerId === u.id && x.artisanId === artisanId);
  if (c) return c.id;
  const id = uid('c');
  update(d => { d.conversations.unshift({ id, customerId: u.id, artisanId, messages: [], unread: { customer: 0, artisan: 0 } }); });
  return id;
};
const AUTO_REPLIES = {
  artisan: ['Thanks for your message! Let me check my schedule and get back to you shortly.', 'Noted. I can come and take a look before we agree a final price.', 'Yes, that’s possible. Could you send a photo so I can see the work clearly?', 'Okay, no problem. I’ll confirm by evening.', 'Thank you. You can also call or WhatsApp me on the number on my profile.'],
  customer: ['Okay, thank you. That works for me.', 'Great, see you then.', 'Please call me when you’re on your way.', 'Alright, noted. Thanks!'],
};
API.sendMessage = (convId, text, attachment) => {
  const u = currentUser();
  const side = u.role === 'artisan' ? 'artisan' : 'customer';
  const other = side === 'artisan' ? 'customer' : 'artisan';
  update(d => {
    const c = d.conversations.find(x => x.id === convId);
    c.messages.push({ id: uid('m'), from: side, text, attachment: attachment || null, at: iso(Date.now()) });
    c.unread[other] = (c.unread[other] || 0) + 1;
  });
  const c = STATE.conversations.find(x => x.id === convId);
  // Only sample accounts reply automatically. A real account replies when its owner logs in.
  const otherIsSample = side === 'customer' ? !artisanById(c.artisanId)?.ownerUserId : !!userById(c.customerId)?.sample;
  if (!otherIsSample) return;
  setTimeout(() => setTyping(convId, true), 900);
  setTimeout(() => {
    setTyping(convId, false);
    const pool = AUTO_REPLIES[other];
    update(d => {
      const cc = d.conversations.find(x => x.id === convId);
      if (!cc) return;
      cc.messages.push({ id: uid('m'), from: other, text: pool[cc.messages.length % pool.length], at: iso(Date.now()) });
      cc.unread[side] = (cc.unread[side] || 0) + 1;
    });
  }, 2600 + Math.random() * 1200);
};
API.markConvRead = (convId) => {
  const u = currentUser(); if (!u) return;
  const side = u.role === 'artisan' ? 'artisan' : 'customer';
  const c = STATE.conversations.find(x => x.id === convId);
  if (c && c.unread[side]) update(d => { d.conversations.find(x => x.id === convId).unread[side] = 0; });
};

/* ---------------- artisan profile ---------------- */
API.saveDraft = (draft) => update(d => { currentUser(d).draft = draft; });
API.publishProfile = async (draft) => {
  await sleep(900);
  let aid = currentUser().artisanId;
  update(d => {
    const x = currentUser(d);
    const base = {
      name: draft.name.trim(), business: draft.business.trim() || draft.name.trim(), category: draft.category, customTrade: (draft.customTrade || '').trim(), specialties: (draft.specialties || '').trim(),
      area: draft.area, areas: Array.from(new Set([draft.area, ...draft.areas])), avatar: draft.avatar || '', cover: (draft.portfolio[0] || {}).src || '',
      short: draft.short.trim(), bio: draft.bio.trim(), years: Number(draft.years) || 0, languages: draft.languages,
      availability: { status: draft.status, days: draft.days, hours: `${draft.from} – ${draft.to}` },
      phone: draft.phone.trim(), whatsapp: (draft.whatsapp || draft.phone).trim(), email: draft.email.trim(),
      services: draft.services.map(s => ({ ...s, id: s.id || uid('s') })),
      portfolio: draft.portfolio.map(p => ({ id: p.id || uid('p'), src: p.src, caption: p.caption || 'Recent work' })),
    };
    const existing = aid && d.artisans.find(a => a.id === aid);
    if (existing) Object.assign(existing, base, { published: true });
    else {
      aid = uid('a');
      d.artisans.push({ id: aid, ...base, verification: 'none', verifyRequest: null, response: 'within a few hours', joined: iso(Date.now()), featured: false, published: true, ownerUserId: x.id, sample: false, stats: emptyStats() });
      x.artisanId = aid;
    }
    if (draft.verify && draft.verify.idType && draft.verify.count > 0) {
      const a = d.artisans.find(y => y.id === aid);
      if (a.verification !== 'verified') { a.verification = 'pending'; a.verifyRequest = { idType: draft.verify.idType, at: iso(Date.now()) }; }
    }
    x.name = base.name; if (draft.avatar) x.avatar = draft.avatar;
    delete x.draft;
  });
  return aid;
};
API.setPublished = (aid, v) => update(d => { d.artisans.find(a => a.id === aid).published = v; });
API.requestVerification = (aid, idType) => update(d => { const a = d.artisans.find(x => x.id === aid); a.verification = 'pending'; a.verifyRequest = { idType, at: iso(Date.now()) }; });
