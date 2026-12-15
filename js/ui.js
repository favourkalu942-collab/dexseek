/* DexSeek shared UI components */
const ICONS = {
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  shieldCheck: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  arrowLeft: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  settings: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  clip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54z"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61M2 2l20 20"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
  zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  droplet: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12"/>',
  brush: '<path d="m9.06 11.9 8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"/><path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z"/>',
  hammer: '<path d="m15 12-8.5 8.5a2.12 2.12 0 1 1-3-3L12 9"/><path d="M17.64 15 22 10.64M20.91 11.7l-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91"/>',
  sparkles: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/><path d="M5 3v4M3 5h4M19 17v4M17 19h4"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  shirt: '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>',
  roller: '<rect x="2" y="2" width="16" height="6" rx="2"/><path d="M10 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="8" y="16" width="4" height="6" rx="1"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
  trending: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  wallet: '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>',
  locate: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  file: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  layout: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  tag: '<path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>',
  more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
  instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  twitter: '<path d="M4 4l11.7 16H20L8.3 4z"/><path d="M4 20l6.8-6.8M13.2 10.8 20 4"/>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
  dashboard: '<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
  whatsapp: '<path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>',
  quote: '<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.76-2.02-2-2H4c-1.25 0-2 .75-2 1.97V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .01-1 1.03V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.76-2.02-2-2h-4c-1.25 0-2 .75-2 1.97V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/>',
};
function Icon({ name, size, cls = '', fill }) {
  const style = size ? { width: size, height: size } : null;
  return html`<svg class=${'icon ' + cls} style=${style} viewBox="0 0 24 24" fill=${fill || 'none'} stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: ICONS[name] || ICONS.info }}></svg>`;
}

function LogoMark({ size = 34 }) {
  return html`<svg width=${size} height=${size} viewBox="0 0 40 40" aria-hidden="true">
    <rect width="40" height="40" rx="11" fill="#0B2A59"/>
    <path d="M20 7.5 30 11v8.2c0 6.4-4.3 11.2-10 13.3-5.7-2.1-10-6.9-10-13.3V11z" fill="#1456D9"/>
    <path d="m15.2 19.6 3.4 3.4 6.4-6.6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}
function Logo({ light, to = '/' }) {
  return html`<a href=${'#' + to} class=${'logo' + (light ? ' light' : '')} aria-label="DexSeek home"><${LogoMark} /><span><span class="dex">Dex</span><span class="seek">Seek</span></span></a>`;
}
function SampleTag({ text = 'Sample data', title = 'Illustrative data for this prototype' }) {
  return html`<span class="sample-tag" title=${title}><${Icon} name="info" size=${12} />${text}</span>`;
}
function LiveNote({ light }) {
  return html`<span class=${'live-note' + (light ? ' light' : '')}><span class="live-dot"></span>Live in ${D.LIVE_CITY} · More cities coming soon</span>`;
}

/* "Not live in your city yet" message with a Notify me form. Saves to the browser via API.joinWaitlist. */
function WaitlistBox({ place, role = 'customer', defaultEmail = '', extra = {}, initialDone = null, children }) {
  const [email, setEmail] = useState(defaultEmail);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(initialDone);
  const lastPlace = useRef(place);
  useEffect(() => { if (lastPlace.current !== place) { lastPlace.current = place; setDone(null); setErr(''); } }, [place]);
  const submit = async (e) => {
    e.preventDefault();
    if (!emailOk(email)) return setErr('Enter a valid email address.');
    setBusy(true);
    try { const r = await API.joinWaitlist({ email, city: place, role, ...extra }); setDone(r); }
    catch (x) { setErr(x.message); }
    setBusy(false);
  };
  return html`<div class="waitlist">
    <div class="e-ico"><${Icon} name="pin" cls="lg" /></div>
    <h3>No artisans in ${place} yet</h3>
    <p class="muted">DexSeek is live in ${D.LIVE_CITY} first. Leave your email and we’ll tell you when we launch there.</p>
    ${done ? html`<div class="notice success" role="status"><${Icon} name="checkCircle" /><span><b>Thank you!</b> ${done === 'exists' ? `You’re already on the list for ${place}.` : `We’ll email ${email.trim().toLowerCase()} when DexSeek launches in ${place}.`}</span></div>`
      : html`<form class="waitlist-form" onSubmit=${submit} noValidate>
        <label class="sr-only" for=${'wl-' + role}>Email address</label>
        <input id=${'wl-' + role} class=${'input' + (err ? ' invalid' : '')} type="email" value=${email} onInput=${(e) => { setEmail(e.target.value); setErr(''); }} placeholder="you@example.com" autoComplete="email" />
        <${Btn} type="submit" loading=${busy} icon="bell">Notify me<//>
      </form>
      ${err && html`<p class="small mt8 mb0" style=${{ color: 'var(--danger)', fontWeight: 600 }} role="alert">${err}</p>`}`}
    ${children}
  </div>`;
}

function Stars({ value = 0, size }) {
  return html`<span class="stars" aria-label=${value + ' out of 5 stars'}>${[1, 2, 3, 4, 5].map(i => html`<${Icon} key=${i} name="star" size=${size} fill=${value >= i - 0.25 ? 'currentColor' : 'none'} />`)}</span>`;
}
function Rating({ a, compact }) {
  const s = useStore();
  const { rating, count } = artisanStats(a, s);
  if (!count) return html`<span class="badge badge-blue">New</span>`;
  return html`<span class="rating"><${Icon} name="star" cls="sm" fill="currentColor" size=${16} /> <span style=${{ color: 'var(--text)' }}>${rating.toFixed(1)}</span> <span class="muted">(${count}${compact ? '' : ' reviews'})</span></span>`;
}
function Avatar({ src, name, size = 44, cls = '' }) {
  const [err, setErr] = useState(false);
  const st = { width: size, height: size, fontSize: size * 0.38 };
  if (src && !err) return html`<img class=${'avatar ' + cls} style=${st} src=${photo(src, Math.max(120, size * 2), Math.max(120, size * 2))} alt=${name} onError=${() => setErr(true)} loading="lazy" />`;
  return html`<span class=${'avatar ' + cls} style=${st}>${initials(name)}</span>`;
}
function VerifyBadge({ a, showNone }) {
  if (a.verification === 'verified') return html`<span class="badge badge-verified" title="ID checked by DexSeek"><${Icon} name="checkCircle" /> Verified</span>`;
  if (a.verification === 'pending') return html`<span class="badge badge-amber" title="ID submitted, check in progress"><${Icon} name="clock" /> ID check pending</span>`;
  return showNone ? html`<span class="badge" title="This artisan hasn’t done the optional ID check"><${Icon} name="shield" /> ID not checked</span>` : null;
}
function AvailBadge({ a }) {
  return a.availability?.status === 'busy'
    ? html`<span class="badge badge-amber">Limited availability</span>`
    : html`<span class="badge badge-green"><span style=${{ width: 7, height: 7, borderRadius: 9, background: 'currentColor', display: 'inline-block' }}></span> Available</span>`;
}

function Spinner({ sm }) { return html`<span class=${'spinner' + (sm ? ' sm' : '')} role="status" aria-label="Loading"></span>`; }
function Btn({ kind = 'primary', size, block, loading, icon, iconRight, children, cls = '', disabled, type = 'button', ...rest }) {
  return html`<button type=${type} class=${`btn btn-${kind}${size ? ' btn-' + size : ''}${block ? ' btn-block' : ''} ${cls}`} disabled=${!!(loading || disabled)} ...${rest}>
    ${loading ? html`<${Spinner} sm />` : icon && html`<${Icon} name=${icon} />`}${children}${iconRight && !loading && html`<${Icon} name=${iconRight} />`}
  </button>`;
}
function LinkBtn({ to, kind = 'primary', size, block, icon, iconRight, children, cls = '' }) {
  return html`<a href=${'#' + to} class=${`btn btn-${kind}${size ? ' btn-' + size : ''}${block ? ' btn-block' : ''} ${cls}`}>${icon && html`<${Icon} name=${icon} />`}${children}${iconRight && html`<${Icon} name=${iconRight} />`}</a>`;
}

function Field({ label, error, hint, children, htmlFor, optional }) {
  return html`<div class="field">
    ${label && html`<label for=${htmlFor}>${label}${optional && html` <span class="muted" style=${{ fontWeight: 500 }}>(optional)</span>`}</label>`}
    ${children}
    ${error ? html`<span class="err" role="alert">${error}</span>` : hint && html`<span class="hint">${hint}</span>`}
  </div>`;
}
function PasswordInput({ value, onInput, invalid, id, placeholder = 'Enter password', autoComplete = 'current-password' }) {
  const [show, setShow] = useState(false);
  return html`<div style=${{ position: 'relative' }}>
    <input id=${id} class=${'input' + (invalid ? ' invalid' : '')} type=${show ? 'text' : 'password'} value=${value} onInput=${onInput} placeholder=${placeholder} autoComplete=${autoComplete} style=${{ paddingRight: 48 }} />
    <button type="button" class="icon-btn" style=${{ position: 'absolute', right: 3, top: 3, border: 0, background: 'transparent' }} onClick=${() => setShow(!show)} aria-label=${show ? 'Hide password' : 'Show password'}><${Icon} name=${show ? 'eyeOff' : 'eye'} /></button>
  </div>`;
}
function pwStrength(p) { let s = 0; if (p.length >= 8) s++; if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++; if (/\d/.test(p) && p.length >= 10 || /[^A-Za-z0-9]/.test(p)) s++; return s; }
function PwMeter({ value }) {
  const s = pwStrength(value);
  if (!value) return null;
  return html`<div><div class="pw-meter">${[1, 2, 3].map(i => html`<i key=${i} class=${s >= i ? 'on' + s : ''}></i>`)}</div><span class="hint xs">${['Too weak', 'Weak', 'Good', 'Strong'][s]} password</span></div>`;
}

/* Modal */
function Modal({ title, onClose, children, footer, size }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose && onClose();
    document.addEventListener('keydown', k);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, []);
  return html`<div class="modal-wrap" onMouseDown=${(e) => e.target === e.currentTarget && onClose && onClose()}>
    <div class=${'modal' + (size ? ' ' + size : '')} role="dialog" aria-modal="true" aria-label=${title}>
      <div class="modal-head"><h3>${title}</h3><button class="icon-btn" onClick=${onClose} aria-label="Close"><${Icon} name="x" /></button></div>
      <div class="modal-body">${children}</div>
      ${footer && html`<div class="modal-foot">${footer}</div>`}
    </div>
  </div>`;
}
function Confirm({ title, message, confirmText = 'Confirm', danger, onConfirm, onClose, children, loading }) {
  return html`<${Modal} title=${title} onClose=${onClose} footer=${html`
    <${Btn} kind="outline" onClick=${onClose}>Go back<//>
    <${Btn} kind=${danger ? 'danger' : 'primary'} loading=${loading} onClick=${onConfirm}>${confirmText}<//>`}>
    ${message && html`<p class="muted">${message}</p>`}${children}
  <//>`;
}

/* Toasts */
function Toasts() {
  const [list, setList] = useState([]);
  useEffect(() => {
    const f = (t) => { setList(l => [...l, t]); setTimeout(() => setList(l => l.filter(x => x.id !== t.id)), 3800); };
    toastSubs.add(f); return () => toastSubs.delete(f);
  }, []);
  return html`<div class="toasts" aria-live="polite">${list.map(t => html`<div key=${t.id} class=${'toast ' + t.type}><${Icon} name=${t.type === 'error' ? 'alert' : t.type === 'info' ? 'bell' : 'checkCircle'} />${t.text}</div>`)}</div>`;
}

function Empty({ icon = 'search', title, text, action }) {
  return html`<div class="empty"><div class="e-ico"><${Icon} name=${icon} cls="lg" /></div><h3>${title}</h3>${text && html`<p>${text}</p>`}${action}</div>`;
}

/* Lightbox */
function Lightbox({ items, index, onClose }) {
  const [i, setI] = useState(index);
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') setI(x => (x + 1) % items.length); if (e.key === 'ArrowLeft') setI(x => (x - 1 + items.length) % items.length); };
    document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k);
  }, []);
  const it = items[i];
  return html`<div class="lightbox" onClick=${(e) => e.target === e.currentTarget && onClose()}>
    <button class="icon-btn lb-close" onClick=${onClose} aria-label="Close"><${Icon} name="x" /></button>
    ${items.length > 1 && html`<button class="icon-btn lb-nav lb-prev" onClick=${() => setI((i - 1 + items.length) % items.length)} aria-label="Previous"><${Icon} name="chevronLeft" /></button>
    <button class="icon-btn lb-nav lb-next" onClick=${() => setI((i + 1) % items.length)} aria-label="Next"><${Icon} name="chevronRight" /></button>`}
    <div><img src=${photo(it.src, 1400)} alt=${it.caption || ''} /><div class="lb-cap">${it.caption} <span style=${{ opacity: .6 }}>· ${i + 1} / ${items.length}</span></div></div>
  </div>`;
}

/* Image picker -> dataURLs */
function ImagePicker({ value = [], onChange, max = 6, label = 'Upload photos', hint = 'JPG or PNG, up to 12MB each' }) {
  const [busy, setBusy] = useState(false);
  const ref = useRef();
  const add = async (files) => {
    const room = max - value.length;
    if (room <= 0) { toast(`You can upload up to ${max} photos.`, 'error'); return; }
    setBusy(true);
    const out = [];
    for (const f of Array.from(files).slice(0, room)) {
      try { out.push(await fileToDataUrl(f)); } catch (e) { toast(e.message, 'error'); }
    }
    setBusy(false);
    if (out.length) { onChange([...value, ...out]); toast(`${out.length} photo${out.length > 1 ? 's' : ''} added`); }
    if (ref.current) ref.current.value = '';
  };
  return html`<div>
    <label class="dropzone" onDragOver=${(e) => e.preventDefault()} onDrop=${(e) => { e.preventDefault(); add(e.dataTransfer.files); }}>
      <input ref=${ref} type="file" accept="image/*" multiple hidden onChange=${(e) => add(e.target.files)} />
      ${busy ? html`<${Spinner} />` : html`<${Icon} name="upload" cls="lg" />`}
      <div class="bold mt8" style=${{ color: 'var(--text)' }}>${label}</div>
      <div class="small">Drag and drop or click to browse · ${hint} · ${value.length}/${max}</div>
    </label>
    ${value.length > 0 && html`<div class="thumbs">${value.map((src, i) => html`<div class="thumb" key=${i}><img src=${photo(src, 300)} alt=${'Upload ' + (i + 1)} /><button type="button" aria-label="Remove photo" onClick=${() => onChange(value.filter((_, j) => j !== i))}><${Icon} name="x" size=${14} /></button></div>`)}</div>`}
  </div>`;
}

/* Save (heart) button */
function SaveBtn({ aid, cls = '' }) {
  const s = useStore();
  const u = currentUser(s);
  const on = u && u.saved?.includes(aid);
  const click = (e) => {
    e.stopPropagation(); e.preventDefault();
    if (!u) { toast('Sign in to save artisans to your list', 'info'); navigate('/signin' + qs({ next: location.hash.slice(1) })); return; }
    if (u.role !== 'customer') { toast('Saving artisans is available on customer accounts', 'info'); return; }
    const res = API.toggleSave(aid);
    toast(res ? 'Saved to your list' : 'Removed from saved artisans');
  };
  return html`<button class=${'icon-btn ' + (on ? 'active ' : '') + cls} onClick=${click} aria-label=${on ? 'Remove from saved' : 'Save artisan'} aria-pressed=${!!on}><${Icon} name="heart" fill=${on ? 'currentColor' : 'none'} /></button>`;
}

/* Cards */
function ArtisanCard({ a }) {
  const cat = catById(a.category);
  const sp = startingPrice(a);
  const go = () => navigate('/artisan/' + a.id);
  const cover = a.avatar || (a.portfolio[0] || {}).src;
  return html`<article class="art-card">
    <div class="art-media" onClick=${go}>
      ${cover ? html`<img src=${photo(cover, 600, 480)} alt=${a.name + ', ' + artisanTradeName(a)} loading="lazy" />` : html`<div style=${{ height: '100%', display: 'grid', placeItems: 'center' }}><${Avatar} name=${a.name} size=${90} /></div>`}
      <div class="badges"><${VerifyBadge} a=${a} /></div>
      <div class="save"><${SaveBtn} aid=${a.id} /></div>
    </div>
    <div class="art-body">
      <div class="row between"><span class="xs bold" style=${{ color: 'var(--blue)', textTransform: 'uppercase', letterSpacing: '.05em' }}>${artisanTradeName(a)}</span><${Rating} a=${a} compact /></div>
      <h3><a href=${'#/artisan/' + a.id}>${a.name}</a></h3>
      <div class="art-meta"><span><${Icon} name="pin" />${a.area}, ${D.LIVE_CITY}</span><span><${Icon} name="briefcase" />${a.years} yrs</span></div>
      <p class="art-desc">${a.short}</p>
      <div class="art-foot">
        <div class="price-from">${sp != null ? html`Starting price<b>From ${naira(sp)}</b><span class="xs muted">Agree the price directly with the artisan.</span>` : html`<b>Price on request</b><span class="xs muted">Agree the price directly with the artisan.</span>`}</div>
        <a class="btn btn-outline btn-sm" href=${'#/artisan/' + a.id}>View profile</a>
      </div>
    </div>
  </article>`;
}
function ArtisanRow({ a }) {
  const cat = catById(a.category);
  const sp = startingPrice(a);
  const cover = a.avatar || (a.portfolio[0] || {}).src;
  return html`<article class="art-row">
    <div class="art-row-img" onClick=${() => navigate('/artisan/' + a.id)}>${cover ? html`<img src=${photo(cover, 400, 400)} alt=${a.name} loading="lazy" />` : html`<${Avatar} name=${a.name} size=${120} />`}</div>
    <div class="grow" style=${{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div class="row between" style=${{ alignItems: 'flex-start' }}>
        <div>
          <span class="xs bold" style=${{ color: 'var(--blue)', textTransform: 'uppercase', letterSpacing: '.05em' }}>${artisanTradeName(a)}</span>
          <h3 class="mb0" style=${{ marginTop: 2 }}><a href=${'#/artisan/' + a.id} style=${{ color: 'var(--text)' }}>${a.name}</a></h3>
          <div class="small muted">${a.business}</div>
        </div>
        <${SaveBtn} aid=${a.id} />
      </div>
      <div class="row-wrap"><${Rating} a=${a} /><${VerifyBadge} a=${a} /><${AvailBadge} a=${a} /></div>
      <div class="art-meta"><span><${Icon} name="pin" />${a.area}, ${D.LIVE_CITY}</span><span><${Icon} name="briefcase" />${a.years} yrs experience</span><span><${Icon} name="clock" />Usually replies ${a.response}</span></div>
      <p class="art-desc" style=${{ WebkitLineClamp: 2 }}>${a.short}</p>
      <div class="art-foot">
        <div class="price-from">${sp != null ? html`Starting price<b>From ${naira(sp)}</b><span class="xs muted">Agree the price directly with the artisan.</span>` : html`<b>Price on request</b><span class="xs muted">Agree the price directly with the artisan.</span>`}</div>
        <div class="row-wrap">
          <a class="btn btn-outline btn-sm" href=${'#/artisan/' + a.id}>View profile</a>
          <a class="btn btn-primary btn-sm" href=${'#/artisan/' + a.id + '?contact=1'}><${Icon} name="phone" />Contact</a>
        </div>
      </div>
    </div>
  </article>`;
}
function CategoryCard({ c, count }) {
  return html`<a class="cat-card" href=${'#/search' + qs({ cat: c.id })} aria-label=${c.name}>
    <img src=${photo(c.img, 600, 520)} alt=${c.name} loading="lazy" />
    <span class="cat-ico"><${Icon} name=${c.icon} /></span>
    <div class="cat-info"><h3>${c.name}</h3><span>${count} professional${count === 1 ? '' : 's'}</span></div>
  </a>`;
}

/* Tabs */
function Tabs({ tabs, value, onChange }) {
  return html`<div class="tabs" role="tablist">${tabs.map(t => html`<button key=${t.id} role="tab" aria-selected=${value === t.id} class=${'tab' + (value === t.id ? ' on' : '')} onClick=${() => onChange(t.id)}>${t.label}${t.count != null && html`<span class="badge">${t.count}</span>`}</button>`)}</div>`;
}

/* Star input */
function StarInput({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return html`<div class="row" style=${{ gap: 4 }} onMouseLeave=${() => setHover(0)}>
    ${[1, 2, 3, 4, 5].map(i => html`<button key=${i} type="button" aria-label=${i + ' stars'} onMouseEnter=${() => setHover(i)} onClick=${() => onChange(i)} style=${{ background: 'none', border: 0, padding: 2, cursor: 'pointer', color: 'var(--star)' }}><${Icon} name="star" size=${32} fill=${(hover || value) >= i ? 'currentColor' : 'none'} /></button>`)}
    <span class="muted small" style=${{ marginLeft: 8 }}>${['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'][hover || value] || 'Tap to rate'}</span>
  </div>`;
}

function Breadcrumbs({ items }) {
  return html`<nav class="crumbs" aria-label="Breadcrumb">${items.map((it, i) => html`<${Fragment} key=${i}>${i > 0 && html`<${Icon} name="chevronRight" size=${14} />`}${it.to ? html`<a href=${'#' + it.to}>${it.label}</a>` : html`<span>${it.label}</span>`}<//>`)}</nav>`;
}
