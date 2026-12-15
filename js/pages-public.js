/* Public pages: home, search, artisan profile, safety tips, support, become an artisan */
const catCount = (cid, s) => visibleArtisans(s).filter(a => a.category === cid).length;
/* Location picker: State > City > Area. Every state is listed; only Oyo > Ibadan has artisans for now.
   Typing still works: it searches states, cities and Ibadan areas, and any free text is accepted.
   parseLocation() decides what has results. */
const LIVE_STATE_OBJ = D.NG_STATES.find(st => st.name === D.LIVE_STATE);
const STATE_LIST = [LIVE_STATE_OBJ, ...D.NG_STATES.filter(st => st !== LIVE_STATE_OBJ)];
const LOC_INDEX = [
  ...D.NG_STATES.map(st => ({ kind: 'state', label: st.name + (st.name.startsWith('FCT') ? '' : ' State'), sub: 'State', state: st })),
  ...D.NG_STATES.flatMap(st => st.cities.map(c => ({ kind: 'city', label: c, sub: st.name + (st.name.startsWith('FCT') ? '' : ' State'), state: st, city: c }))),
  ...D.IBADAN_PICKER_AREAS.map(a => ({ kind: 'area', label: a, sub: `${D.LIVE_CITY}, ${D.LIVE_STATE} State`, state: LIVE_STATE_OBJ, city: D.LIVE_CITY, area: a })),
];
const stateLabel = (st) => st.name + (st.name.startsWith('FCT') ? '' : ' State');

function LocationPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [level, setLevel] = useState({}); // {} = states, { state } = cities, { state, city } = areas
  const [typing, setTyping] = useState(false);
  const wrap = useRef();
  useEffect(() => {
    if (!open) return;
    const off = (e) => { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', off); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', off); document.removeEventListener('keydown', esc); };
  }, [open]);
  const pick = (v) => { onChange(v); setOpen(false); setTyping(false); setLevel({}); };
  const isLive = (st, city) => st.name === D.LIVE_STATE && (!city || city === D.LIVE_CITY);
  const choose = (o) => {
    if (o.kind === 'state') { setTyping(false); setLevel({ state: o.state }); return; }
    if (o.kind === 'city') {
      if (o.city === D.LIVE_CITY) { setTyping(false); setLevel({ state: o.state, city: o.city }); return; }
      pick(`${o.city}, ${o.state.name}`); return;
    }
    pick(`${o.area}, ${D.LIVE_CITY}, ${D.LIVE_STATE}`);
  };
  const q = norm(value);
  const results = typing && q ? LOC_INDEX.filter(o => norm(o.label).includes(q) || norm(o.label + ' ' + o.sub).includes(q)).slice(0, 40) : null;
  const liveTag = html`<span class="lp-live">Live</span>`;
  const row = (key, label, sub, onClick, live, drill) => html`<li key=${key}><button type="button" class="lp-row" onClick=${onClick}>
      <span class="lp-text"><span class="lp-label">${label}</span>${sub ? html`<span class="lp-sub">${sub}</span>` : null}</span>
      ${live ? liveTag : null}${drill ? html`<${Icon} name="chevronRight" size=${16} />` : null}
    </button></li>`;

  let head, items;
  if (results) {
    head = html`<span class="lp-title">Matching places</span>`;
    items = results.length ? results.map((o, i) => row(i, o.label, o.sub, () => choose(o), isLive(o.state, o.city), o.kind === 'state' || o.city === D.LIVE_CITY && o.kind === 'city'))
      : [html`<li key="none" class="lp-empty">No match. Press Search to look for "${value}" anyway.</li>`];
  } else if (level.city) {
    head = html`<button type="button" class="lp-back" onClick=${() => setLevel({ state: level.state })}><${Icon} name="chevronLeft" size=${16} />${stateLabel(level.state)}</button><span class="lp-title">${level.city}</span>`;
    items = [row('all', `All of ${level.city}`, 'Every area', () => pick(`${level.city}, ${level.state.name}`), true),
      ...D.IBADAN_PICKER_AREAS.map(a => row(a, a, null, () => pick(`${a}, ${level.city}, ${level.state.name}`)))];
  } else if (level.state) {
    head = html`<button type="button" class="lp-back" onClick=${() => setLevel({})}><${Icon} name="chevronLeft" size=${16} />All states</button><span class="lp-title">${stateLabel(level.state)}</span>`;
    items = level.state.cities.map(c => row(c, c, isLive(level.state, c) ? 'Choose an area' : 'Coming soon', () => choose({ kind: 'city', state: level.state, city: c }), isLive(level.state, c), c === D.LIVE_CITY && level.state.name === D.LIVE_STATE));
  } else {
    head = html`<span class="lp-title">Choose your state</span>`;
    items = STATE_LIST.map(st => row(st.name, stateLabel(st), isLive(st) ? 'Artisans available in Ibadan' : 'Coming soon', () => setLevel({ state: st }), isLive(st), true));
  }

  return html`<div class="sb-field lp" ref=${wrap}>
    <${Icon} name="pin" />
    <input value=${value} placeholder="State, city or area" aria-label="State, city or area" autoComplete="off" role="combobox" aria-expanded=${open}
      onFocus=${() => setOpen(true)} onClick=${() => setOpen(true)} onKeyDown=${(e) => { if (e.key === 'Enter') setOpen(false); }}
      onInput=${(e) => { onChange(e.target.value); setTyping(true); setOpen(true); }} />
    ${value ? html`<button type="button" class="lp-clear" aria-label="Clear location" onClick=${() => { onChange(''); setLevel({}); setTyping(false); setOpen(true); }}><${Icon} name="x" size=${16} /></button>` : null}
    ${open ? html`<div class="lp-panel" role="listbox">
      <div class="lp-head">${head}</div>
      <ul class="lp-list">${items}</ul>
    </div>` : null}
  </div>`;
}

function SearchBar({ initialQ = '', initialLoc = '', compact }) {
  const [q, setQ] = useState(initialQ);
  const [loc, setLoc] = useState(initialLoc);
  useEffect(() => { setQ(initialQ); setLoc(initialLoc); }, [initialQ, initialLoc]);
  const suggestions = useMemo(() => { const set = new Set(); D.CATEGORIES.forEach(c => { set.add(c.name); c.popular.forEach(p => set.add(p)); }); return [...set]; }, []);
  const submit = (e) => { e.preventDefault(); navigate('/search' + qs({ q: q.trim(), loc: loc.trim() })); };
  return html`<div>
    <form class="searchbar" onSubmit=${submit} role="search">
      <div class="sb-field"><${Icon} name="search" /><input list="ds-services" value=${q} onInput=${(e) => setQ(e.target.value)} placeholder="What do you need done?" aria-label="What do you need done?" /></div>
      <${LocationPicker} value=${loc} onChange=${setLoc} />
      <button class=${'btn btn-primary' + (compact ? '' : ' btn-lg')} type="submit"><${Icon} name="search" />Search</button>
      <datalist id="ds-services">${suggestions.map(x => html`<option key=${x} value=${x} />`)}</datalist>    </form>
  </div>`;
}

/* ---------------- Home ---------------- */
function HomePage() {
  const s = useStore();
  const all = visibleArtisans(s);
  const featured = all.filter(a => a.featured).slice(0, 8);
  const rated = all.map(a => artisanStats(a, s)).filter(x => x.count);
  const avg = rated.length ? (rated.reduce((t, x) => t + x.rating, 0) / rated.length).toFixed(1) : '—';
  return html`<div>
    <section class="hero">
      <div class="hero-bg" style=${{ backgroundImage: `url(${photo(D.IMG.hero, 1800)})` }} role="img" aria-label="Two tailors sewing Ankara fabric in their workshop"></div>
      <div class="container"><div class="hero-inner">
        <${LiveNote} light />
        <h1>Find the right hands for every job.</h1>
        <p class="lead">Compare skilled artisans by their work, reviews and prices, then call, WhatsApp or message them directly. No middleman.</p>
        <${SearchBar} />
        <div class="hero-cta">
          <a class="btn btn-light btn-lg" href="#/become-artisan"><${Icon} name="briefcase" />Become an artisan</a>
          <div class="hero-pop">Popular:
            ${['Plumber', 'Electrician', 'Braids', 'Cleaning', 'Tailor'].map(t => html`<button key=${t} onClick=${() => navigate('/search' + qs({ q: t }))}>${t}</button>`)}
          </div>
        </div>
      </div></div>
    </section>
    <div class="stats-strip"><div class="container">
      <div class="stat-cell"><b>${all.length}</b><span>Artisans listed</span></div>
      <div class="stat-cell"><b>${D.CATEGORIES.length}</b><span>Trades</span></div>
      <div class="stat-cell"><b>${D.AREAS.length}</b><span>Areas covered</span></div>
      <div class="stat-cell"><b>${avg}★</b><span>Average rating</span></div>
      <div class="stats-note"><${SampleTag} text="Sample data" /> These numbers come from the sample artisans in this prototype.</div>
    </div></div>

    <section class="section"><div class="container">
      <div class="section-head"><div><span class="eyebrow">Browse by trade</span><h2>What do you need done?</h2><p>Pick a trade to see artisans, their past work and what customers say.</p></div>
        <a class="btn btn-outline" href="#/search">See all artisans <${Icon} name="arrowRight" /></a></div>
      <div class="cat-grid">${D.CATEGORIES.map(c => html`<${CategoryCard} key=${c.id} c=${c} count=${catCount(c.id, s)} />`)}</div>
    </div></section>

    <section class="section" style=${{ background: '#fff', borderBlock: '1px solid var(--line)' }}><div class="container">
      <div class="section-head"><div><span class="eyebrow">Featured artisans</span><h2>Well-reviewed tradespeople</h2><p>A few artisans with strong reviews and full portfolios. <${SampleTag} /></p></div>
        <a class="btn btn-outline" href="#/search?sort=rating">Find more artisans <${Icon} name="arrowRight" /></a></div>
      <div class="art-grid">${featured.map(a => html`<${ArtisanCard} key=${a.id} a=${a} />`)}</div>
    </div></section>

    <${HowSteps} />

    <section class="section-sm"><div class="container">
      <div class="trust">
        <div class="trust-copy">
          <span class="eyebrow" style=${{ color: '#8DB8FF' }}>Trust and safety</span>
          <h2>Choose with confidence</h2>
          <p>We give you the facts to decide for yourself, and we’re clear about what we check and what we don’t.</p>
          <div class="trust-list">
            ${[
              ['user', 'Full profiles', 'Experience, services, prices, areas served and photos of past work in one place.'],
              ['star', 'Customer reviews', 'Read what other customers say, and leave your own review after the job.'],
              ['checkCircle', 'Optional ID check', 'A green Verified tick means we checked that artisan’s ID. The check is optional, so not every artisan has one.'],
              ['phone', 'Contact them directly', 'Call, WhatsApp or message the artisan. You agree the price and pay them directly. We never handle payments.'],
              ['flag', 'Report a problem', 'Flag any profile or review that looks wrong and we’ll look into it.'],
            ].map(([i, t, d]) => html`<div class="trust-item" key=${t}><div class="ti-ico"><${Icon} name=${i} /></div><div><h4>${t}</h4><p>${d}</p></div></div>`)}
          </div>
          <a class="btn btn-light mt24" href="#/safety">Read our safety tips</a>
        </div>
        <div class="trust-img"><img src=${photo(D.IMG.trust, 1000)} alt="Builders in work uniforms on a construction site" loading="lazy" /></div>
      </div>
    </div></section>

    <section class="section"><div class="container">
      <div class="cta-band">
        <img src=${photo(D.IMG.ctaArtisan, 1000)} alt="Two smiling women builders in hard hats" loading="lazy" />
        <div class="cta-copy">
          <span class="eyebrow">For artisans</span>
          <h2>Get found by customers near you</h2>
          <ul class="checklist">
            <li><${Icon} name="checkCircle" />Create a free profile with your services and photos</li>
            <li><${Icon} name="checkCircle" />Customers call, WhatsApp or message you directly</li>
            <li><${Icon} name="checkCircle" />See your profile views, contact clicks and reviews</li>
          </ul>
          <div class="row-wrap"><a class="btn btn-primary btn-lg" href="#/join">Create my profile</a><a class="btn btn-outline btn-lg" href="#/become-artisan">Learn more</a></div>
        </div>
      </div>
    </div></section>
  </div>`;
}

function HowSteps() {
  return html`<section class="section"><div class="container">
    <div class="section-head"><div><span class="eyebrow">How it works</span><h2>Three simple steps</h2></div></div>
    <div class="steps3">
      ${[
        ['Search', 'Tell us what you need and where. Browse trades or search by service, area or name.', 'search'],
        ['Compare', 'Look at photos of past work, prices, reviews and whether their ID has been checked.', 'users'],
        ['Contact directly', 'Call, WhatsApp or message the artisan. Agree the job and price with them, with no middleman.', 'phone'],
      ].map(([t, d, i], n) => html`<div class="step-card" key=${t}><div class="step-num">${n + 1}</div><h3><${Icon} name=${i} size=${18} /> ${t}</h3><p>${d}</p></div>`)}
    </div>
  </div></section>`;
}

/* ---------------- Search ---------------- */
const SORTS = [['recommended', 'Recommended'], ['rating', 'Highest rated'], ['reviews', 'Most reviewed'], ['price_asc', 'Price: low to high'], ['price_desc', 'Price: high to low'], ['experience', 'Most experienced']];
function SortSelect({ value, onChange }) {
  return html`<select class="select" style=${{ width: 'auto' }} value=${value} onChange=${(e) => onChange(e.target.value)} aria-label="Sort by">${SORTS.map(([k, l]) => html`<option key=${k} value=${k}>Sort: ${l}</option>`)}</select>`;
}
function sortArtisans(list, sort, s) {
  const st = (a) => artisanStats(a, s);
  const price = (a) => startingPrice(a) ?? 1e12;
  const l = list.slice();
  switch (sort) {
    case 'rating': return l.sort((a, b) => st(b).rating - st(a).rating || st(b).count - st(a).count);
    case 'reviews': return l.sort((a, b) => st(b).count - st(a).count);
    case 'price_asc': return l.sort((a, b) => price(a) - price(b));
    case 'price_desc': return l.sort((a, b) => (startingPrice(b) ?? -1) - (startingPrice(a) ?? -1));
    case 'experience': return l.sort((a, b) => b.years - a.years);
    default: return l.sort((a, b) => (!!b.featured - !!a.featured) || (b.verification === 'verified') - (a.verification === 'verified') || st(b).rating - st(a).rating);
  }
}
function searchArtisans(s, p) {
  const q = (p.q || '').toLowerCase().trim();
  const words = q.split(/\s+/).filter(w => w.length > 1).map(w => w.replace(/(ers|er|ing|s)$/, ''));
  const area = p.area || parseLocation(p.loc).area;
  const list = visibleArtisans(s).filter(a => {
    if (q) {
      const c = catById(a.category);
      const hay = [a.name, a.business, c.name, c.keywords || '', (c.popular || []).join(' '), a.customTrade || '', a.specialties || '', a.short, a.bio, ...a.services.map(x => x.name + ' ' + x.desc)].join(' ').toLowerCase();
      if (!hay.includes(q) && !words.every(w => hay.includes(w))) return false;
    }
    if (area && norm(area) !== 'other area in ibadan' && ![a.area, ...(a.areas || [])].some(x => norm(x) === norm(area))) return false;
    if (p.cat && a.category !== p.cat) return false;
    if (p.rating && artisanStats(a, s).rating < Number(p.rating)) return false;
    if (p.max) { const sp = startingPrice(a); if (sp == null || sp > Number(p.max)) return false; }
    if (p.exp && a.years < Number(p.exp)) return false;
    if (p.verified === '1' && a.verification !== 'verified') return false;
    if (p.avail === 'now' && a.availability?.status !== 'available') return false;
    if (p.avail === 'weekend' && !(a.availability?.days || []).some(d => d === 'Sat' || d === 'Sun')) return false;
    return true;
  });
  return sortArtisans(list, p.sort || 'recommended', s);
}
const PRICE_STEPS = [0, 5000, 10000, 25000, 50000];
function Filters({ p, set }) {
  return html`<div>
    <div class="filter-group"><h4>Trade</h4>
      <select class="select" value=${p.cat || ''} onChange=${(e) => set({ cat: e.target.value })} aria-label="Trade"><option value="">All trades</option>${D.CATEGORIES.map(c => html`<option key=${c.id} value=${c.id}>${c.name}</option>`)}</select></div>
    <div class="filter-group"><h4>Area</h4>
      <input class="input" list="ds-area-filter" value=${p.area || ''} onInput=${(e) => set({ area: e.target.value, loc: '' })} placeholder="Search or type an area" aria-label="Area" />
      <datalist id="ds-area-filter">${D.AREAS.map(a => html`<option key=${a} value=${a} />`)}<option value="Other area in Ibadan" /></datalist></div>
    <div class="filter-group"><h4>Prices from</h4>
      <div class="row-wrap">${PRICE_STEPS.map(v => html`<button key=${v} class=${'chip' + (String(p.max || 0) === String(v) ? ' on' : '')} onClick=${() => set({ max: v || '' })}>${v ? 'Up to ' + naira(v) : 'Any price'}</button>`)}</div></div>
    <div class="filter-group"><h4>Rating</h4>
      ${[['', 'Any rating'], ['4.5', '4.5 & above'], ['4', '4.0 & above']].map(([v, l]) => html`<label key=${l} class="check mb8"><input type="radio" name="rating" checked=${(p.rating || '') === v} onChange=${() => set({ rating: v })} />${v && html`<${Stars} value=${Number(v)} size=${14} />`} ${l}</label>`)}</div>
    <div class="filter-group"><h4>Availability</h4>
      ${[['', 'Any time'], ['now', 'Taking new jobs'], ['weekend', 'Works weekends']].map(([v, l]) => html`<label key=${l} class="check mb8"><input type="radio" name="avail" checked=${(p.avail || '') === v} onChange=${() => set({ avail: v })} />${l}</label>`)}</div>
    <div class="filter-group"><h4>Experience</h4>
      <select class="select" value=${p.exp || ''} onChange=${(e) => set({ exp: e.target.value })} aria-label="Experience"><option value="">Any experience</option><option value="3">3+ years</option><option value="5">5+ years</option><option value="10">10+ years</option></select></div>
    <div class="filter-group"><h4>ID check</h4>
      <label class="check"><input type="checkbox" checked=${p.verified === '1'} onChange=${(e) => set({ verified: e.target.checked ? '1' : '' })} />Verified artisans only</label>
      <p class="xs muted mt8 mb0">Verified means we checked the artisan’s ID. It’s optional for artisans.</p></div>
  </div>`;
}
function SearchPage({ query }) {
  const s = useStore();
  const p = query;
  const [loading, setLoading] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [view, setView] = useState('list');
  const key = JSON.stringify(p);
  useEffect(() => { setLoading(true); const t = setTimeout(() => setLoading(false), 350); return () => clearTimeout(t); }, [key]);
  const set = (patch) => navigate('/search' + qs({ ...p, ...patch }), { replace: true });
  const locState = parseLocation(p.loc);
  const results = useMemo(() => locState.ok ? searchArtisans(s, p) : [], [s, key]);
  const chips = [];
  if (p.q) chips.push(['q', `“${p.q}”`]);
  if (p.loc) chips.push(['loc', p.loc]);
  if (p.cat) chips.push(['cat', catById(p.cat).name]);
  if (p.area) chips.push(['area', p.area]);
  if (p.max) chips.push(['max', 'Up to ' + naira(p.max)]);
  if (p.rating) chips.push(['rating', p.rating + '★ & above']);
  if (p.avail) chips.push(['avail', p.avail === 'now' ? 'Taking new jobs' : 'Works weekends']);
  if (p.exp) chips.push(['exp', p.exp + '+ years']);
  if (p.verified) chips.push(['verified', 'Verified only']);
  const filterCount = chips.filter(c => !['q', 'loc'].includes(c[0])).length;
  const clearAll = () => navigate('/search' + qs({ q: p.q, loc: p.loc }), { replace: true });
  const title = p.q ? `Results for “${p.q}”` : p.cat ? catById(p.cat).name : 'Find artisans';
  const where = p.area || locState.area;
  return html`<div>
    <div class="search-top"><div class="container"><${SearchBar} initialQ=${p.q || ''} initialLoc=${p.loc || ''} compact /></div></div>
    <section class="section-sm"><div class="container search-layout">
      <aside class="filters card card-pad" style=${{ paddingTop: 6, paddingBottom: 6 }}>
        <div class="row between" style=${{ paddingTop: 12 }}><h3 class="mb0">Filters</h3>${filterCount > 0 && html`<button class="link-btn small" onClick=${clearAll}>Clear all</button>`}</div>
        <${Filters} p=${p} set=${set} />
      </aside>
      <div style=${{ minWidth: 0 }}>
        <div class="results-bar">
          <div><h1 style=${{ fontSize: '1.4rem', marginBottom: 2 }}>${title}</h1>
            <span class="muted small">${!locState.ok ? `Not live in ${locState.place} yet` : loading ? 'Searching…' : `${results.length} artisan${results.length === 1 ? '' : 's'} found${where ? ' in ' + where : locState.place ? ' near ' + locState.place : ''}`}</span></div>
          <div class="row-wrap">
            <button class="btn btn-outline mobile-filter-btn" onClick=${() => setDrawer(true)}><${Icon} name="filter" />Filters${filterCount ? ` (${filterCount})` : ''}</button>
            <${SortSelect} value=${p.sort || 'recommended'} onChange=${(v) => set({ sort: v })} />
            <button class=${'icon-btn' + (view === 'list' ? ' selected' : '')} onClick=${() => setView('list')} aria-label="List view" aria-pressed=${view === 'list'}><${Icon} name="list" /></button>
            <button class=${'icon-btn' + (view === 'grid' ? ' selected' : '')} onClick=${() => setView('grid')} aria-label="Grid view" aria-pressed=${view === 'grid'}><${Icon} name="grid" /></button>
          </div>
        </div>
        ${chips.length > 0 && html`<div class="active-filters">${chips.map(([k, l]) => html`<button key=${k} class="chip on" onClick=${() => set({ [k]: '' })} aria-label=${'Remove filter ' + l}>${l} <${Icon} name="x" size=${14} /></button>`)}</div>`}
        ${!locState.ok ? html`<div class="card"><${WaitlistBox} place=${locState.place} role="customer" defaultEmail=${currentUser(s)?.email || ''}>
            <button class="link-btn small mt16" onClick=${() => set({ loc: '' })}>Remove location and see all artisans</button>
          <//></div>`
        : loading ? html`<div class="grid">${[1, 2, 3].map(i => html`<div key=${i} class="art-row"><div class="skel" style=${{ width: 170, height: 170, flex: 'none', maxWidth: '100%' }}></div><div class="grow"><div class="skel" style=${{ height: 18, width: '40%' }}></div><div class="skel mt16" style=${{ height: 14, width: '70%' }}></div><div class="skel mt8" style=${{ height: 14, width: '55%' }}></div><div class="skel mt24" style=${{ height: 36, width: '30%' }}></div></div></div>`)}</div>`
        : results.length === 0 ? html`<div class="card"><${Empty} title="No artisans match your search" text="Try a different word, another area, or remove some filters." action=${html`<${Btn} kind="outline" onClick=${() => navigate('/search', { replace: true })}>Clear search and filters<//>`} /></div>`
        : view === 'list' ? html`<div class="grid" style=${{ gap: 14 }}>${results.map(a => html`<${ArtisanRow} key=${a.id} a=${a} />`)}</div>`
        : html`<div class="art-grid" style=${{ gridTemplateColumns: 'repeat(auto-fill,minmax(230px,1fr))' }}>${results.map(a => html`<${ArtisanCard} key=${a.id} a=${a} />`)}</div>`}
        <p class="xs muted mt24">Price on request means the artisan will agree the price directly with you. Artisans and reviews shown are sample data.</p>
      </div>
    </div></section>
    ${drawer && html`<div class="drawer" onClick=${(e) => e.target === e.currentTarget && setDrawer(false)}><div class="panel">
      <div class="panel-head"><h3 class="mb0">Filters</h3><button class="icon-btn" onClick=${() => setDrawer(false)} aria-label="Close filters"><${Icon} name="x" /></button></div>
      <div class="panel-body"><${Filters} p=${p} set=${set} /></div>
      <div class="panel-foot"><${Btn} kind="outline" onClick=${clearAll}>Clear all<//><${Btn} onClick=${() => setDrawer(false)}>Show ${results.length} results<//></div>
    </div></div>`}
  </div>`;
}

/* ---------------- Artisan profile ---------------- */
function needCustomer(next, msg) {
  const u = currentUser();
  if (!u) { toast(msg || 'Please log in to continue', 'info'); navigate('/login' + qs({ next })); return null; }
  if (u.role !== 'customer') { toast('This needs a customer account. Log out and log in as a customer to continue.', 'info'); return null; }
  return u;
}
function messageArtisan(aid) {
  const u = needCustomer('/artisan/' + aid, 'Log in to message this artisan');
  if (!u) return;
  API.trackContact(aid, 'message');
  const cid = API.openConversation(aid);
  navigate('/messages/' + cid);
}

/* Call / WhatsApp sheet. Sample artisans use placeholder numbers, so nothing is dialled for them. */
function ContactModal({ a, kind, onClose }) {
  const isWa = kind === 'whatsapp';
  const num = isWa ? a.whatsapp || a.phone : a.phone;
  const href = isWa ? `https://wa.me/${intlPhone(num)}?text=${encodeURIComponent(`Hello ${a.name.split(' ')[0]}, I found you on ${BRAND}.`)}` : `tel:${num.replace(/\s/g, '')}`;
  const copy = () => copyText(num, 'Number copied');
  return html`<${Modal} title=${(isWa ? 'WhatsApp ' : 'Call ') + a.name.split(' ')[0]} onClose=${onClose} footer=${html`
    <${Btn} kind="outline" icon="clipboard" onClick=${copy}>Copy number<//>
    ${a.sample ? html`<${Btn} icon=${isWa ? 'whatsapp' : 'phone'} onClick=${() => { toast(`Sample artisan: in the live app this opens ${isWa ? 'WhatsApp' : 'your phone’s dialler'}.`, 'info'); onClose(); }}>${isWa ? 'Open WhatsApp' : 'Call now'}<//>`
      : html`<a class="btn btn-primary" href=${href} target=${isWa ? '_blank' : undefined} rel="noopener" onClick=${() => setTimeout(onClose, 300)}><${Icon} name=${isWa ? 'whatsapp' : 'phone'} />${isWa ? 'Open WhatsApp' : 'Call now'}</a>`}`}>
    <div class="contact-num"><${Icon} name=${isWa ? 'whatsapp' : 'phone'} size=${22} /><b>${num}</b></div>
    <p class="small muted">${isWa ? 'Say what you need, your area and when. Photos of the job help.' : 'Say what you need, your area and when you’d like the work done.'} Agree the price before any work starts.</p>
    ${a.sample && html`<div class="notice"><${Icon} name="info" /><span>This is a sample artisan with a placeholder number, so no ${isWa ? 'chat opens' : 'call is placed'}.</span></div>`}
    <p class="xs muted mt8 mb0"><a href="#/safety" onClick=${onClose}>Read our safety tips</a> before you hire.</p>
  <//>`;
}
function ContactChooser({ a, onPick, onClose }) {
  return html`<${Modal} title=${'Contact ' + a.name} onClose=${onClose}>
    <div class="stack">
      <button class="option-card" onClick=${() => onPick('call')}><${Icon} name="phone" /><div><b>Call</b><div class="small muted">${a.phone}</div></div></button>
      <button class="option-card" onClick=${() => onPick('whatsapp')}><${Icon} name="whatsapp" /><div><b>WhatsApp</b><div class="small muted">${a.whatsapp || a.phone}</div></div></button>
      <button class="option-card" onClick=${() => onPick('message')}><${Icon} name="message" /><div><b>Message on ${BRAND}</b><div class="small muted">Keep a written record of what you agree</div></div></button>
    </div>
  <//>`;
}
function ContactButtons({ a, onCall, onWa, compact }) {
  return html`<${Fragment}>
    <${Btn} block=${!compact} size=${compact ? undefined : 'lg'} icon="phone" onClick=${onCall}>Call<//>
    <${Btn} block=${!compact} size=${compact ? undefined : 'lg'} kind="whatsapp" icon="whatsapp" cls=${compact ? '' : 'mt8'} onClick=${onWa}>WhatsApp<//>
    <${Btn} block=${!compact} kind="outline" icon="message" cls=${compact ? '' : 'mt8'} onClick=${() => messageArtisan(a.id)}>Message<//>
  <//>`;
}

function ArtisanProfile({ id, query }) {
  const s = useStore();
  const a = artisanById(id, s);
  const u = currentUser(s);
  const [tab, setTab] = useState(query.tab || 'about');
  const [lb, setLb] = useState(null);
  const [report, setReport] = useState(null);
  const [contact, setContact] = useState(null);
  const [chooser, setChooser] = useState(!!query.contact);
  const [writing, setWriting] = useState(false);
  const [showN, setShowN] = useState(5);
  useEffect(() => { if (a && a.published) API.trackView(a.id); }, [id]);
  const isOwner = u && u.artisanId === id;
  if (!a || (!a.published && !isOwner)) return html`<${NotFound} text="This artisan profile is unavailable or has been removed." />`;
  const cat = catById(a.category);
  const st = artisanStats(a, s);
  const revs = reviewsFor(a.id, s);
  const myReview = u && revs.find(r => r.authorId === u.id);
  const sp = startingPrice(a);
  const open = (kind) => { setChooser(false); if (kind === 'message') return messageArtisan(a.id); API.trackContact(a.id, kind); setContact(kind); };
  const share = () => copyText(location.href.split('?')[0], 'Profile link copied');
  const startReview = () => { if (isOwner) return toast('You can’t review your own profile', 'info'); if (needCustomer('/artisan/' + a.id + '?tab=reviews', 'Log in to write a review')) setWriting(true); };
  const tabs = [{ id: 'about', label: 'About' }, { id: 'services', label: 'Services & prices', count: a.services.length }, { id: 'photos', label: 'Photos', count: a.portfolio.length }, { id: 'reviews', label: 'Reviews', count: st.count }];

  return html`<div class="has-sticky-cta">
    <div class="profile-cover">${a.cover && html`<img src=${photo(a.cover, 1600, 500)} alt="" />`}</div>
    <div class="container">
      <div class="profile-head">
        <${Avatar} src=${a.avatar} name=${a.name} size=${148} />
        <div class="ph-info">
          <${Breadcrumbs} items=${[{ label: 'Home', to: '/' }, { label: artisanTradeName(a), to: '/search' + qs({ cat: cat.id }) }, { label: a.name }]} />
          <h1>${a.name}</h1>
          <div class="muted mb8">${a.business} · ${artisanTradeName(a)}</div>
          <div class="row-wrap"><${Rating} a=${a} /><${VerifyBadge} a=${a} showNone /><${AvailBadge} a=${a} /><span class="small muted row" style=${{ gap: 4 }}><${Icon} name="pin" size=${16} />${a.area}, ${D.LIVE_CITY}</span>${a.sample && html`<${SampleTag} text="Sample artisan" />`}</div>
        </div>
        <div class="row-wrap">
          ${isOwner && html`<a class="btn btn-navy" href="#/pro/setup"><${Icon} name="edit" />Edit profile</a>`}
          <${SaveBtn} aid=${a.id} />
          <button class="icon-btn" onClick=${share} aria-label="Copy profile link"><${Icon} name="share" /></button>
        </div>
      </div>
      ${!a.published && html`<div class="notice warn mt16"><${Icon} name="eyeOff" />Your profile is hidden. Only you can see it. Turn it back on from your dashboard.</div>`}

      <div class="profile-layout">
        <div style=${{ minWidth: 0 }}>
          <${Tabs} tabs=${tabs} value=${tab} onChange=${setTab} />

          ${tab === 'about' && html`<div class="stack">
            <div class="card card-pad"><h3>About ${a.name.split(' ')[0]}</h3><p style=${{ whiteSpace: 'pre-line' }}>${a.bio}</p>
              <div class="grid g3 mt16">
                <div><div class="xs muted bold">EXPERIENCE</div><div class="bold">${a.years} years</div></div>
                <div><div class="xs muted bold">USUALLY REPLIES</div><div class="bold">${a.response}</div></div>
                <div><div class="xs muted bold">LANGUAGES</div><div class="bold">${(a.languages || []).join(', ')}</div></div>
              </div>
            </div>
            <div class="card card-pad"><h3>Areas served</h3><div class="row-wrap">${(a.areas || [a.area]).map(x => html`<a key=${x} class="chip" href=${'#/search' + qs({ cat: a.category, area: x })}><${Icon} name="pin" size=${14} />${x}</a>`)}</div></div>
            ${a.portfolio.length > 0 && html`<div class="card card-pad"><div class="row between"><h3 class="mb0">Recent work</h3><button class="link-btn" onClick=${() => setTab('photos')}>See all ${a.portfolio.length}</button></div>
              <div class="gallery mt16">${a.portfolio.slice(0, 3).map((p, i) => html`<button key=${p.id} onClick=${() => setLb(i)} aria-label=${'Open photo: ' + p.caption}><img src=${photo(p.src, 500, 500)} alt=${p.caption} loading="lazy" /></button>`)}</div></div>`}
            ${revs[0] && html`<div class="card card-pad"><div class="row between"><h3 class="mb0">What customers say</h3><button class="link-btn" onClick=${() => setTab('reviews')}>All reviews</button></div><${ReviewItem} r=${revs[0]} /></div>`}
          </div>`}

          ${tab === 'services' && html`<div class="card card-pad">
            <h3>Services & prices</h3>
            <p class="small muted">Price on request means ${a.name.split(' ')[0]} will agree the price directly with you. Agree the price before work starts.</p>
            ${a.services.length === 0 ? html`<${Empty} icon="tag" title="No services listed yet" text="Contact the artisan to ask what they offer." />` : a.services.map(x => html`<div key=${x.id} class="service-row">
              <div class="grow"><div class="bold">${x.name}</div>${x.desc && html`<div class="small muted">${x.desc}</div>`}${x.duration && html`<div class="xs muted mt8"><${Icon} name="clock" size=${13} /> ${x.duration}</div>`}</div>
              <div class="service-price"><b>${x.priceType === 'ask' ? 'Price on request' : (x.priceType === 'from' ? 'From ' : '') + naira(x.price)}</b><span class="xs muted">${x.priceType === 'fixed' ? x.unit : x.priceType === 'ask' ? 'Agree directly with the artisan' : 'Agree directly with the artisan'}</span></div>
            </div>`)}
          </div>`}

          ${tab === 'photos' && html`<div class="card card-pad">
            <h3>Photos of past work</h3>
            ${a.portfolio.length === 0 ? html`<${Empty} icon="image" title="No photos yet" />` : html`<div class="gallery">${a.portfolio.map((p, i) => html`<button key=${p.id} onClick=${() => setLb(i)} aria-label=${'Open photo: ' + p.caption}><img src=${photo(p.src, 500, 500)} alt=${p.caption} loading="lazy" /></button>`)}</div>`}
          </div>`}

          ${tab === 'reviews' && html`<div class="card card-pad">
            <div class="row between" style=${{ flexWrap: 'wrap', gap: 12 }}>
              <div class="row" style=${{ gap: 14 }}><div style=${{ fontSize: '2.6rem', fontWeight: 800, lineHeight: 1 }}>${st.count ? st.rating.toFixed(1) : '—'}</div><div><${Stars} value=${st.rating} /><div class="small muted">${st.count} review${st.count === 1 ? '' : 's'}</div></div></div>
              <${Btn} icon="star" onClick=${startReview}>${myReview ? 'Edit your review' : 'Write a review'}<//>
            </div>
            ${revs.some(r => r.sample) && html`<div class="notice mt16"><${Icon} name="info" /><span>Reviews marked <b>Sample</b> are example reviews for this prototype.</span></div>`}
            <hr class="divider" />
            ${revs.length === 0 ? html`<${Empty} icon="star" title="No reviews yet" text="Hired this artisan? Be the first to review them." />` : revs.slice(0, showN).map(r => html`<${ReviewItem} key=${r.id} r=${r} mine=${u && r.authorId === u.id} onEdit=${() => setWriting(true)} onReport=${() => setReport({ type: 'review', id: r.id })} />`)}
            ${revs.length > showN && html`<${Btn} kind="outline" block onClick=${() => setShowN(showN + 5)}>Show more reviews<//>`}
          </div>`}
          <p class="small muted mt16"><button class="link-btn small" style=${{ color: 'var(--muted)' }} onClick=${() => setReport({ type: 'artisan', id: a.id })}><${Icon} name="flag" size=${14} /> Report this profile</button></p>
        </div>

        <aside class="profile-side stack">
          <div class="card card-pad">
            <div class="price-from mb16">${sp != null ? html`Starting price<b style=${{ fontSize: '1.6rem' }}>From ${naira(sp)}</b>` : html`Pricing<b style=${{ fontSize: '1.4rem' }}>Price on request</b>`}
              <p class="xs muted mt8 mb0">Agree the price directly with the artisan.</p></div>
            <${ContactButtons} a=${a} onCall=${() => open('call')} onWa=${() => open('whatsapp')} />
            <p class="xs muted mt16 mb0 center">You deal with ${a.name.split(' ')[0]} directly. ${BRAND} doesn’t take bookings or payments.</p>
          </div>
          <div class="card card-pad">
            <h3>Details</h3>
            <div class="kv">
              <div><${Icon} name="clock" /><div><div class="bold">Working hours</div><div class="small muted">${a.availability.days.join(', ')}<br />${a.availability.hours}</div></div></div>
              <div><${Icon} name="briefcase" /><div><div class="bold">${a.years} years experience</div></div></div>
              <div><${Icon} name="checkCircle" /><div><div class="bold">ID check</div><div class="small muted">${a.verification === 'verified' ? 'ID checked by ' + BRAND : a.verification === 'pending' ? 'ID submitted, check in progress' : 'Not done (it’s optional). Check reviews and photos.'}</div></div></div>
              <div><${Icon} name="calendar" /><div><div class="bold">Joined</div><div class="small muted">${fmtDate(a.joined, { month: 'long', year: 'numeric' })}</div></div></div>
            </div>
          </div>
          <div class="card card-pad"><h3>Stay safe</h3><p class="small muted">Agree the price and scope in writing, and avoid paying everything upfront for big jobs.</p><a class="btn btn-outline btn-block" href="#/safety">Safety tips</a></div>
        </aside>
      </div>
    </div>
    <div class="sticky-cta">
      <${ContactButtons} a=${a} compact onCall=${() => open('call')} onWa=${() => open('whatsapp')} />
    </div>
    ${lb != null && html`<${Lightbox} items=${a.portfolio} index=${lb} onClose=${() => setLb(null)} />`}
    ${report && html`<${ReportModal} target=${report} onClose=${() => setReport(null)} />`}
    ${contact && html`<${ContactModal} a=${a} kind=${contact} onClose=${() => setContact(null)} />`}
    ${chooser && html`<${ContactChooser} a=${a} onPick=${open} onClose=${() => { setChooser(false); navigate('/artisan/' + a.id, { replace: true }); }} />`}
    ${writing && html`<${ReviewModal} a=${a} existing=${myReview} onClose=${() => setWriting(false)} onDone=${() => setTab('reviews')} />`}
  </div>`;
}
function ReviewItem({ r, mine, onEdit, onReport, children }) {
  return html`<div class="review">
    <div class="row between" style=${{ alignItems: 'flex-start' }}>
      <div class="row"><${Avatar} name=${r.author} size=${40} /><div><div class="bold">${r.author}${mine && html` <span class="badge badge-blue">You</span>`}</div><div class="xs muted">${fmtDate(r.date)}${r.edited ? ' · edited' : ''}</div></div></div>
      <div class="row" style=${{ gap: 8 }}>${r.sample && html`<${SampleTag} text="Sample" title="Example review for this prototype" />`}<${Stars} value=${r.rating} size=${14} /></div>
    </div>
    <p class="mt8 mb0">${r.text}</p>
    ${r.reply && html`<div class="notice mt8"><${Icon} name="message" /><div><b>Reply from the artisan</b><div>${r.reply.text}</div></div></div>`}
    ${children}
    <div class="row-wrap mt8">
      ${mine && onEdit && html`<button class="link-btn xs" onClick=${onEdit}>Edit or delete</button>`}
      ${!mine && onReport && html`<button class="link-btn xs" style=${{ color: 'var(--muted-2)' }} onClick=${onReport}>Report review</button>`}
    </div>
  </div>`;
}
function ReviewModal({ a, existing, onClose, onDone }) {
  const [rating, setRating] = useState(existing?.rating || 0);
  const [text, setText] = useState(existing?.text || '');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const submit = async () => {
    if (!rating) return setErr('Choose a star rating.');
    if (text.trim().length < 15) return setErr('Write at least 15 characters about your experience.');
    setBusy(true); await sleep(500);
    const res = API.saveReview(a.id, rating, text.trim());
    setBusy(false); toast(res === 'updated' ? 'Review updated' : 'Thanks! Your review is live.'); onDone && onDone(); onClose();
  };
  if (confirmDel) return html`<${Confirm} title="Delete your review?" danger confirmText="Delete review" onClose=${() => setConfirmDel(false)} onConfirm=${() => { API.deleteReview(existing.id); toast('Review deleted'); onClose(); }} message="Your review will be removed from this profile." />`;
  return html`<${Modal} title=${(existing ? 'Edit your review of ' : 'Review ') + a.name} onClose=${onClose} footer=${html`
    ${existing && html`<${Btn} kind="danger-outline" onClick=${() => setConfirmDel(true)}>Delete<//>`}
    <${Btn} kind="outline" onClick=${onClose}>Cancel<//><${Btn} loading=${busy} onClick=${submit}>${existing ? 'Save review' : 'Post review'}<//>`}>
    <div class="label mb8">Your rating</div>
    <${StarInput} value=${rating} onChange=${(v) => { setRating(v); setErr(''); }} />
    <${Field} label="Your review" hint="What did they do? Were they on time and tidy? Was the price fair?"><textarea class="textarea mt8" value=${text} onInput=${(e) => { setText(e.target.value); setErr(''); }} placeholder="Tell other customers about the job" maxLength="1000"></textarea><//>
    ${err && html`<p class="small" style=${{ color: 'var(--danger)', fontWeight: 600 }} role="alert">${err}</p>`}
    <p class="xs muted mb0">Only review artisans you have actually hired. Your first name and review will be public.</p>
  <//>`;
}
function ReportModal({ target, onClose }) {
  const [reason, setReason] = useState('');
  const [why, setWhy] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const reasons = target.type === 'review' ? ['Fake or misleading', 'Offensive language', 'Not about this artisan', 'Other'] : ['Did not show up', 'Fake profile or photos', 'Asked for full payment upfront', 'Unprofessional behaviour', 'Safety concern', 'Other'];
  const submit = async () => {
    if (!reason) return setErr('Please choose a reason.');
    setBusy(true); await sleep(500);
    API.report(target.type, target.id, reason + (why.trim() ? ': ' + why.trim() : ''));
    setBusy(false); toast('Thanks. We’ve received your report and will look into it.'); onClose();
  };
  return html`<${Modal} title=${target.type === 'review' ? 'Report review' : 'Report this profile'} onClose=${onClose} footer=${html`<${Btn} kind="outline" onClick=${onClose}>Cancel<//><${Btn} kind="danger" loading=${busy} onClick=${submit}>Send report<//>`}>
    <div class="stack">${reasons.map(x => html`<button key=${x} class=${'option-card' + (reason === x ? ' on' : '')} onClick=${() => { setReason(x); setErr(''); }}><span class="oc-radio"></span>${x}</button>`)}</div>
    ${err && html`<p class="small mt8" style=${{ color: 'var(--danger)', fontWeight: 600 }} role="alert">${err}</p>`}
    <${Field} label="More details" optional><textarea class="textarea mt16" value=${why} onInput=${(e) => setWhy(e.target.value)} placeholder="Tell us what happened"></textarea><//>
    <p class="xs muted mb0">If you’re in danger, contact the police first.</p>
  <//>`;
}

/* ---------------- Safety tips ---------------- */
function SafetyPage() {
  const block = (icon, title, items) => html`<div class="card card-pad"><div class="row mb16" style=${{ gap: 12 }}><div class="step-num" style=${{ margin: 0, flex: 'none' }}><${Icon} name=${icon} /></div><h2 class="mb0" style=${{ fontSize: '1.3rem' }}>${title}</h2></div>
    <ul class="checklist">${items.map(t => html`<li key=${t}><${Icon} name="checkCircle" />${t}</li>`)}</ul></div>`;
  return html`<div>
    <section class="cat-hero"><img src=${photo(D.IMG.safety, 1600)} alt="" /><div class="container">
      <${Breadcrumbs} items=${[{ label: 'Home', to: '/' }, { label: 'Safety tips' }]} />
      <h1>Safety tips</h1><p>You deal with artisans directly, so a few simple habits go a long way. Here’s how to hire safely.</p>
    </div></section>
    <section class="section-sm"><div class="container grid g2" style=${{ alignItems: 'start' }}>
      ${block('search', 'Before you hire', ['Read the reviews and look at photos of past work.', 'Check for the green Verified tick if an ID check matters to you. It’s optional, so not every good artisan has one.', 'Ask for references or photos of similar jobs.', 'Get two or three prices for bigger jobs.'])}
      ${block('message', 'Agree the details', ['Agree the scope, price, materials and timeline before work starts.', 'Put it in writing. A message on DexSeek or WhatsApp is fine.', 'Ask what happens if something goes wrong after the job.', 'Be wary of prices that seem far too low.'])}
      ${block('wallet', 'Paying the artisan', ['DexSeek never takes payments. You pay the artisan directly.', 'Avoid paying the full amount upfront for big jobs. Pay in stages as work is done.', 'For materials, ask for receipts or buy them yourself.', 'Keep a record of every payment you make.'])}
      ${block('home', 'On the day', ['Let someone know who is coming and when.', 'Keep valuables and documents out of sight.', 'Check the work before you make the final payment.', 'Trust your instincts. If something feels wrong, stop.'])}
      ${block('briefcase', 'Tips for artisans', ['Confirm the job details and price in writing before you travel.', 'Share your location with someone you trust when visiting new customers.', 'Take before and after photos for your profile.', 'Ask customers to leave a review when you finish.'])}
      <div class="card card-pad" style=${{ background: 'var(--navy)', color: '#fff', borderColor: 'var(--navy)' }}>
        <h2 style=${{ fontSize: '1.3rem', color: '#fff' }}>Something went wrong?</h2>
        <p style=${{ color: '#C9D6F2' }}>Report a profile from the artisan’s page, or tell us what happened. If you are in danger, contact the police first.</p>
        <div class="row-wrap"><a class="btn btn-light" href="#/support?topic=report">Report a problem</a><a class="btn btn-outline" style=${{ background: 'transparent', color: '#fff', borderColor: 'rgba(255,255,255,.35)' }} href="#/search">Find artisans</a></div>
      </div>
    </div></section>
  </div>`;
}

/* ---------------- Support ---------------- */
const FAQS = [
  ['Is DexSeek free?', 'Yes. Searching, saving artisans and messaging them is free for customers, and creating a profile is free for artisans.'],
  ['How do I hire an artisan?', 'Find an artisan, then call, WhatsApp or message them from their profile. You agree the job and price directly with them. We don’t take bookings.'],
  ['How do I pay?', 'You pay the artisan directly. DexSeek never handles payments. See our safety tips on paying in stages.'],
  ['What does the green Verified tick mean?', 'It means we checked that artisan’s ID. The check is optional, so artisans without the tick may still be excellent. Check their reviews and photos.'],
  ['Is DexSeek available in my city?', 'Search for your city or area to check. If we’re not live there yet, leave your email and we’ll tell you as soon as we launch.'],
  ['Who can write a review?', 'Any logged-in customer can review an artisan they have hired. You can edit or delete your review at any time.'],
  ['Are the artisans and reviews real?', 'Not yet. This is a prototype, so the artisans, reviews and dashboard numbers are sample data.'],
];
function SupportPage({ query }) {
  const u = currentUser();
  const topics = ['General question', 'Report a problem', 'Artisan account help', 'Feedback'];
  const [f, setF] = useState({ name: u?.name || '', email: u?.email || '', topic: query.topic === 'report' ? 'Report a problem' : 'General question', message: '' });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(null);
  const [reset, setReset] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!f.name.trim()) er.name = 'Please enter your name.';
    if (!emailOk(f.email)) er.email = 'Enter a valid email address.';
    if (f.message.trim().length < 10) er.message = 'Please write at least 10 characters.';
    setErr(er); if (Object.keys(er).length) return;
    setBusy(true); await sleep(800); setBusy(false);
    setSent('DS-' + Math.floor(Math.random() * 90000 + 10000)); toast('Message sent');
  };
  return html`<div>
    <${PageHead} crumbs=${[{ label: 'Home', to: '/' }, { label: 'Support' }]} title="Support" sub="Answers to common questions, and a way to reach us." />
    <section class="section-sm"><div class="container grid g-side">
      <div class="stack">
        <div class="card card-pad"><h2 style=${{ fontSize: '1.3rem' }}>Frequently asked questions</h2>
          <div class="faq mt16">${FAQS.map(([q, a]) => html`<details key=${q}><summary>${q}</summary><p>${a}</p></details>`)}</div></div>
        <div class="card card-pad" id="contact">${sent ? html`<div class="center"><div class="success-ico"><${Icon} name="check" /></div><h2>Thanks, ${f.name.split(' ')[0]}</h2><p class="muted">We’ve received your message (reference ${sent}). We usually reply within one working day.</p><${Btn} kind="outline" onClick=${() => { setSent(null); setF({ ...f, message: '' }); }}>Send another message<//></div>` : html`
          <h2 style=${{ fontSize: '1.3rem' }}>Contact us</h2>
          <form onSubmit=${submit} noValidate>
            <div class="form-row">
              <${Field} label="Your name" error=${err.name}><input class=${'input' + (err.name ? ' invalid' : '')} value=${f.name} onInput=${(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /><//>
              <${Field} label="Email address" error=${err.email}><input class=${'input' + (err.email ? ' invalid' : '')} type="email" value=${f.email} onInput=${(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /><//>
            </div>
            <${Field} label="Topic"><select class="select" value=${f.topic} onChange=${(e) => setF({ ...f, topic: e.target.value })}>${topics.map(x => html`<option key=${x}>${x}</option>`)}</select><//>
            <${Field} label="Message" error=${err.message}><textarea class=${'textarea' + (err.message ? ' invalid' : '')} value=${f.message} onInput=${(e) => setF({ ...f, message: e.target.value })} placeholder=${f.topic === 'Report a problem' ? 'Which artisan or review, and what happened?' : 'How can we help?'}></textarea><//>
            <${Btn} type="submit" loading=${busy} size="lg">Send message<//>
          </form>`}</div>
      </div>
      <div class="stack">
        <div class="card card-pad kv">
          <div><${Icon} name="mail" /><div><div class="bold">Email</div><div class="small muted">support@dexseek.ng</div></div></div>
          <div><${Icon} name="clock" /><div><div class="bold">Hours</div><div class="small muted">Monday to Saturday, 8am to 6pm</div></div></div>
        </div>
        <div class="card card-pad"><h3>Staying safe</h3><p class="small muted">How to hire safely and what to do if something goes wrong.</p><a class="btn btn-outline" href="#/safety">Safety tips</a></div>
        <div class="card card-pad"><h3>Prototype data</h3><p class="small muted">Everything you do here is stored only in this browser. Reset to restore the sample artisans and accounts.</p><${Btn} kind="outline" icon="refresh" onClick=${() => setReset(true)}>Reset demo data<//></div>
      </div>
    </div></section>
    ${reset && html`<${Confirm} title="Reset demo data?" confirmText="Reset" danger onClose=${() => setReset(false)} onConfirm=${() => { resetDemo(); try { sessionStorage.clear(); } catch (e) { } setReset(false); toast('Demo data reset. You have been logged out.'); navigate('/'); }} message="New accounts, profiles, reviews and messages will be cleared, and you will be logged out." />`}
  </div>`;
}

/* ---------------- Become an artisan ---------------- */
function BecomeArtisanPage() {
  const s = useStore();
  const u = currentUser(s);
  const start = () => {
    if (!u) return navigate('/join');
    if (u.role === 'artisan') return navigate(homeFor(u));
    toast('You’re logged in as a customer. Log out first to create an artisan account.', 'info');
  };
  const label = u?.role === 'artisan' ? (u.artisanId ? 'Go to my dashboard' : 'Finish my profile') : 'Create my profile';
  return html`<div>
    <section class="hero"><div class="hero-bg" style=${{ backgroundImage: `url(${photo(D.IMG.authArtisan, 1800)})` }}></div><div class="container"><div class="hero-inner">
      <span class="hero-tag"><${Icon} name="briefcase" size=${16} /> For artisans and tradespeople</span>
      <h1>Get found by customers who need your skills</h1>
      <p class="lead">Create a free profile, show your best work and let customers call, WhatsApp or message you directly. No commission, no middleman.</p>
      <div class="row-wrap"><${Btn} size="lg" onClick=${start}>${label}<//><a class="btn btn-light btn-lg" href="#/safety">Safety tips for artisans</a></div>
    </div></div></section>
    <section class="section"><div class="container">
      <div class="section-head"><div><span class="eyebrow">How it works for artisans</span><h2>Set up in a few minutes</h2></div></div>
      <div class="grid g3">
        ${[['user', '1. Create your profile', 'Your name, main trade, specialties, the areas you cover, your experience and a short description of your work.'], ['image', '2. Add services and photos', 'List what you do, choose a starting price only if you want to, and upload photos of jobs you’ve finished.'], ['checkCircle', '3. Get verified (optional)', 'Upload your ID to earn the green Verified tick. You can skip this and do it later.']].map(([i, t, d]) => html`<div key=${t} class="card card-pad"><div class="step-num"><${Icon} name=${i} /></div><h3>${t}</h3><p class="muted mb0">${d}</p></div>`)}
      </div>
    </div></section>
    <section class="section-sm"><div class="container"><div class="card card-pad grid g2" style=${{ alignItems: 'center' }}>
      <div><h2>See what’s working</h2><p class="muted">Your dashboard shows how many people viewed your profile, how many called, sent a WhatsApp or messaged you, and what they said in reviews.</p><${Btn} size="lg" onClick=${start}>${label}<//></div>
      <ul class="checklist mb0">
        <li><${Icon} name="checkCircle" />Free to join, no commission on jobs</li>
        <li><${Icon} name="checkCircle" />Customers pay you directly</li>
        <li><${Icon} name="checkCircle" />Edit your profile, services and photos any time</li>
        <li><${Icon} name="checkCircle" />Reply to reviews publicly</li>
      </ul>
    </div></div></section>
  </div>`;
}

function NotFound({ text }) {
  return html`<section class="section"><div class="container"><div class="card"><${Empty} icon="alert" title="Page not found" text=${text || 'The page you’re looking for doesn’t exist or has moved.'} action=${html`<div class="row-wrap" style=${{ justifyContent: 'center' }}><${LinkBtn} to="/">Go home<//><${LinkBtn} to="/search" kind="outline">Find artisans<//></div>`} /></div></div></section>`;
}
