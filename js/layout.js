/* Header, footer and shared page pieces */
const NAV = [
  { to: '/search', label: 'Find artisans', icon: 'search' },
  { to: '/safety', label: 'Safety tips', icon: 'shieldCheck' },
  { to: '/support', label: 'Support', icon: 'help' },
  { to: '/become-artisan', label: 'Become an artisan', icon: 'briefcase' },
];
// The phone menu also lists About (the desktop header has no room for it; it is in the footer there).
const MOBILE_NAV = [NAV[0], NAV[1], NAV[2], { to: '/about', label: 'About', icon: 'info' }, NAV[3]];
const isActive = (path, to) => path === to || path.startsWith(to + '/') || (to === '/search' && path.startsWith('/artisan/'));

// Set while logging out, so pages that need an account send you home instead of to the login page.
let LOGGING_OUT = false;
function doLogout() {
  LOGGING_OUT = true; setTimeout(() => { LOGGING_OUT = false; }, 1000);
  API.signOut();
  toast('You have been logged out');
  navigate('/');
}

function Header({ route }) {
  const s = useStore();
  const u = currentUser(s);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef();
  const toggleRef = useRef();
  useEffect(() => { setOpen(false); setMenu(false); }, [route.path]);
  useEffect(() => {
    const c = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenu(false);
    document.addEventListener('mousedown', c); return () => document.removeEventListener('mousedown', c);
  }, []);
  // While the phone menu is open: lock page scroll, close on Escape, and close if the screen gets wide.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const k = (e) => { if (e.key === 'Escape') { setOpen(false); toggleRef.current?.focus(); } };
    const r = () => { if (window.innerWidth > 980) setOpen(false); };
    document.addEventListener('keydown', k); window.addEventListener('resize', r);
    return () => { document.body.style.overflow = prev; document.removeEventListener('keydown', k); window.removeEventListener('resize', r); };
  }, [open]);
  const msgs = unreadMessages(u, s);
  const artisan = u?.role === 'artisan';
  const userLinks = !u ? [] : artisan
    ? [[homeFor(u), 'Dashboard', 'dashboard'], ...(u.artisanId ? [['/artisan/' + u.artisanId, 'My public profile', 'eye'], ['/pro/setup', 'Edit profile', 'edit']] : []), ['/messages', 'Messages', 'message']]
    : [['/saved', 'Saved', 'heart'], ['/messages', 'Messages', 'message']];
  const close = () => setOpen(false);

  return html`<header class="header">
    <div class="container header-inner">
      <${Logo} />
      <nav class="nav" aria-label="Main">${NAV.map(n => html`<a key=${n.to} href=${'#' + n.to} class=${isActive(route.path, n.to) ? 'active' : ''}>${n.label}</a>`)}</nav>
      <div class="header-actions">
        ${!u && html`
          <a class="btn btn-ghost hide-m" href="#/login">Log in</a>
          <a class="btn btn-primary hide-m" href="#/signup">Sign up</a>`}
        ${u && html`
          ${!artisan && html`<a class="icon-btn hide-m" href="#/saved" aria-label="Saved artisans"><${Icon} name="heart" />${u.saved.length > 0 && html`<span class="dot dot-muted">${u.saved.length}</span>`}</a>`}
          <a class="icon-btn" href="#/messages" aria-label=${'Messages' + (msgs ? `, ${msgs} unread` : '')}><${Icon} name="message" />${msgs > 0 && html`<span class="dot">${msgs}</span>`}</a>
          <div class="user-menu hide-m" ref=${menuRef}>
            <button class="user-trigger" onClick=${() => setMenu(!menu)} aria-expanded=${menu}>
              <${Avatar} src=${u.avatar} name=${u.name} size=${32} /><span>${u.name.split(' ')[0]}</span><${Icon} name="chevronDown" size=${16} />
            </button>
            ${menu && html`<div class="dropdown">
              <div class="dd-head"><div class="bold">${u.name}</div><div class="xs muted">${u.email}</div><span class="badge badge-blue mt8">${artisan ? 'Artisan account' : 'Customer account'}</span></div>
              ${userLinks.map(([to, label, icon]) => html`<a key=${to} href=${'#' + to}><${Icon} name=${icon} />${label === 'Saved' ? 'Saved artisans' : label}</a>`)}
              <button onClick=${doLogout}><${Icon} name="logout" />Log out</button>
            </div>`}
          </div>`}
        <button ref=${toggleRef} class="icon-btn menu-toggle" onClick=${() => setOpen(!open)} aria-expanded=${open} aria-controls="mobile-menu" aria-label=${open ? 'Close menu' : 'Open menu'}><${Icon} name=${open ? 'x' : 'menu'} /></button>
      </div>
    </div>
    ${open && html`<div class="mnav" onClick=${(e) => e.target === e.currentTarget && close()}>
      <nav class="mnav-panel" id="mobile-menu" aria-label="Menu">
        ${u && html`<div class="mnav-user"><${Avatar} src=${u.avatar} name=${u.name} size=${40} /><div style=${{ minWidth: 0 }}><div class="bold truncate">${u.name}</div><div class="xs muted truncate">${u.email}</div></div></div>`}
        ${MOBILE_NAV.map(n => html`<a key=${n.to} class=${'mlink' + (isActive(route.path, n.to) ? ' active' : '')} href=${'#' + n.to} onClick=${close}><${Icon} name=${n.icon} />${n.label}</a>`)}
        <hr class="divider" />
        ${u ? html`
          ${userLinks.map(([to, label, icon]) => html`<a key=${to} class=${'mlink' + (route.path === to ? ' active' : '')} href=${'#' + to} onClick=${close}><${Icon} name=${icon} />${label}${to === '/messages' && msgs > 0 && html` <span class="badge badge-blue">${msgs} new</span>`}${to === '/saved' && u.saved.length > 0 && html` <span class="badge">${u.saved.length}</span>`}</a>`)}
          <button class="mlink" onClick=${() => { close(); doLogout(); }}><${Icon} name="logout" />Log out</button>` : html`
          <div class="mnav-auth">
            <a class="btn btn-outline btn-lg" href="#/login" onClick=${close}>Log in</a>
            <a class="btn btn-primary btn-lg" href="#/signup" onClick=${close}>Sign up</a>
          </div>`}
      </nav>
    </div>`}
  </header>`;
}

function Footer() {
  return html`<footer class="footer">
    <div class="container footer-top">
      <div>
        <${Logo} light />
        <p class="mt16" style=${{ maxWidth: 340 }}>Find the right hands for every job. Compare skilled artisans and contact them directly by call, WhatsApp or message.</p>
      </div>
      <div><h4>Customers</h4><a href="#/search">Find artisans</a><a href="#/saved">Saved artisans</a><a href="#/safety">Safety tips</a></div>
      <div><h4>Artisans</h4><a href="#/become-artisan">Become an artisan</a><a href="#/join">Create artisan account</a><a href="#/pro">Artisan dashboard</a></div>
      <div><h4>Company</h4><a href="#/about">About</a><a href="#/support">Support</a><a href="#/terms">Terms and Conditions</a><a href="#/privacy">Privacy Policy</a></div>
    </div>
    <div class="container footer-bottom">
      <span>© ${new Date().getFullYear()} DexSeek. Prototype: artisans, reviews and stats shown are sample data.</span>
      <span>We don’t take payments. You pay the artisan directly.</span>
    </div>
  </footer>`;
}

function PageHead({ crumbs, title, sub, children }) {
  return html`<div class="page-hero"><div class="container">
    ${crumbs && html`<${Breadcrumbs} items=${crumbs} />`}
    <h1 style=${{ fontSize: 'clamp(1.8rem,4vw,2.6rem)' }}>${title}</h1>${sub && html`<p>${sub}</p>`}${children}
  </div></div>`;
}
function DashTitle({ title, sub, actions }) {
  return html`<div class="dash-title"><div><h1>${title}</h1>${sub && html`<p>${sub}</p>`}</div>${actions && html`<div class="row-wrap">${actions}</div>`}</div>`;
}
function Kpi({ icon, value, label, tone = '' }) {
  return html`<div class="kpi"><div class=${'k-ico ' + tone}><${Icon} name=${icon} /></div><div><b>${value}</b><span>${label}</span></div></div>`;
}
