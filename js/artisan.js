/* Artisan side: dashboard (views, contact clicks, reviews) and profile setup / editing */
const SETUP_STEPS = ['Your profile', 'Services & photos', 'Contact & hours', 'ID check (optional)', 'Review & publish'];
const LANGS = ['English', 'Yoruba', 'Igbo', 'Hausa', 'Pidgin', 'French'];
const HOURS_OPT = ['5:00 AM', '6:00 AM', '7:00 AM', '7:30 AM', '8:00 AM', '9:00 AM', '10:00 AM', '4:00 PM', '5:00 PM', '6:00 PM', '6:30 PM', '7:00 PM', '8:00 PM', '9:00 PM'];
const ID_TYPES = ['NIN slip', 'International passport', 'Driver’s licence', 'Voter’s card'];
const sum = (arr) => (arr || []).reduce((t, n) => t + n, 0);

/* ---------------- Dashboard ---------------- */
function ArtisanDashboard() {
  const s = useStore(); const u = currentUser(s);
  const a = artisanById(u.artisanId, s);
  const [reply, setReply] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [verify, setVerify] = useState(false);
  const [hide, setHide] = useState(false);
  if (!a) return html`<section class="section"><div class="container" style=${{ maxWidth: 600 }}><div class="card"><${Empty} icon="briefcase" title="Finish setting up your profile" text="Add your trade, services and photos to publish your profile and unlock your dashboard." action=${html`<${LinkBtn} to="/pro/setup" iconRight="arrowRight">Set up my profile<//>`} /></div></div></section>`;
  const st = a.stats || { views: [], call: [], whatsapp: [], message: [] };
  const views = sum(st.views), calls = sum(st.call), wa = sum(st.whatsapp), msgs = sum(st.message);
  const contacts = calls + wa + msgs;
  const rs = artisanStats(a, s);
  const revs = reviewsFor(a.id, s);
  const unread = unreadMessages(u, s);
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const end = new Date(Date.now() - (7 - i) * 7 * DAY);
    return { label: i === 7 ? 'This wk' : end.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), v: st.views[i] || 0, c: (st.call[i] || 0) + (st.whatsapp[i] || 0) + (st.message[i] || 0) };
  });
  const max = Math.max(1, ...weeks.map(w => w.v));
  const cmax = Math.max(1, calls, wa, msgs);
  const checklist = [
    [!!a.avatar, 'Add a profile photo'], [(a.bio || '').length >= 120, 'Write a bio of 120+ characters'],
    [a.services.length >= 3, 'List at least 3 services'], [a.portfolio.length >= 4, 'Upload 4 or more photos'],
    [a.verification !== 'none', a.verification === 'verified' ? 'ID checked' : a.verification === 'pending' ? 'ID check in progress' : 'Get the Verified tick (optional)'],
  ];
  const done = checklist.filter(c => c[0]).length;
  return html`<section class="section-sm"><div class="container">
    <${DashTitle} title=${`Hello, ${u.name.split(' ')[0]}`} sub=${a.business + ' · ' + artisanTradeName(a) + ' · ' + a.area}
      actions=${html`<${LinkBtn} to=${'/artisan/' + a.id} kind="outline" icon="eye">View public profile<//><${LinkBtn} to="/pro/setup" icon="edit">Edit profile<//>`} />
    ${a.sample && html`<div class="notice mb16"><${Icon} name="info" /><span>This is a sample account. The views, contact clicks and reviews below are <b>sample data</b>, plus any real clicks made in this browser.</span></div>`}
    ${!a.published && html`<div class="notice warn mb16"><${Icon} name="eyeOff" /><span>Your profile is hidden, so customers can’t find you. <button class="link-btn" onClick=${() => { API.setPublished(a.id, true); toast('Your profile is live again'); }}>Make it live</button></span></div>`}
    <div class="kpis">
      <${Kpi} icon="eye" value=${views.toLocaleString()} label="Profile views (8 weeks)" />
      <${Kpi} icon="phone" tone="green" value=${contacts.toLocaleString()} label="Contact clicks (8 weeks)" />
      <${Kpi} icon="star" tone="amber" value=${rs.count ? rs.rating.toFixed(1) : '—'} label="Average rating" />
      <${Kpi} icon="message" tone="navy" value=${rs.count} label=${'Review' + (rs.count === 1 ? '' : 's')} />
    </div>
    <div class="grid g-side">
      <div class="stack" style=${{ minWidth: 0 }}>
        <div class="card card-pad">
          <div class="row between" style=${{ flexWrap: 'wrap', gap: 8 }}><h3 class="mb0">Profile views per week</h3>${a.sample && html`<${SampleTag} />`}</div>
          <div class="mini-chart" role="img" aria-label=${'Weekly profile views for the last 8 weeks: ' + weeks.map(w => w.v).join(', ')}>${weeks.map((w, i) => html`<div class="mc-col" key=${i}><em>${w.v}</em><div class="mc-bar" style=${{ height: (w.v / max * 100) + '%', opacity: i === 7 ? 1 : .55 }}></div><span>${w.label}</span></div>`)}</div>
        </div>
        <div class="card card-pad">
          <div class="row between" style=${{ flexWrap: 'wrap', gap: 8 }}><h3 class="mb0">How customers contacted you</h3>${a.sample && html`<${SampleTag} />`}</div>
          <p class="small muted">Taps on your Call, WhatsApp and Message buttons over the last 8 weeks.</p>
          <div class="hbars">${[['phone', 'Calls', calls], ['whatsapp', 'WhatsApp', wa], ['message', 'Messages', msgs]].map(([i, l, v]) => html`<div key=${l} class="hbar"><span class="row" style=${{ gap: 6 }}><${Icon} name=${i} size=${16} />${l}</span><div class="bar"><i style=${{ width: (v / cmax * 100) + '%' }}></i></div><b>${v}</b></div>`)}</div>
          <p class="xs muted mb0 mt8">${views ? `${Math.round(contacts / views * 100)}% of people who viewed your profile contacted you.` : 'No views yet. Share your profile link to get started.'}</p>
        </div>
        <div class="card">
          <div class="card-head"><h3>Reviews</h3><a class="small bold" href=${'#/artisan/' + a.id + '?tab=reviews'}>See on profile</a></div>
          <div style=${{ padding: '0 22px' }}>
            ${revs.length === 0 ? html`<${Empty} icon="star" title="No reviews yet" text="Ask happy customers to leave a review on your profile." />` : revs.map(r => html`<${ReviewItem} key=${r.id} r=${r}>
              <div class="row-wrap mt8"><button class="link-btn small" onClick=${() => { setReply(r); setReplyText(r.reply?.text || ''); }}><${Icon} name="message" size=${14} /> ${r.reply ? 'Edit reply' : 'Reply'}</button></div>
            <//>`)}
          </div>
        </div>
      </div>
      <div class="stack">
        <div class="card card-pad"><h3>Your profile</h3>
          <div class="kv">
            <div><${Icon} name=${a.published ? 'eye' : 'eyeOff'} /><div><div class="bold">${a.published ? 'Live' : 'Hidden'}</div><div class="small muted">${a.published ? 'Customers can find you in search.' : 'Customers can’t see your profile.'}</div></div></div>
            <div><${Icon} name="checkCircle" /><div><div class="bold">ID check</div><div class="mt8"><${VerifyBadge} a=${a} showNone /></div></div></div>
          </div>
          <div class="stack mt16">
            ${a.verification === 'none' && html`<${Btn} icon="checkCircle" onClick=${() => setVerify(true)}>Get verified (optional)<//>`}
            ${a.verification === 'pending' && html`<p class="small muted mb0">We’re checking your ${a.verifyRequest?.idType || 'ID'}. This usually takes 1 to 2 working days.</p>`}
            <${LinkBtn} to="/messages" kind="outline" icon="message">Messages${unread ? ` (${unread} new)` : ''}<//>
            ${a.published ? html`<${Btn} kind="ghost" icon="eyeOff" onClick=${() => setHide(true)}>Hide my profile<//>` : html`<${Btn} icon="eye" onClick=${() => { API.setPublished(a.id, true); toast('Your profile is live again'); }}>Make my profile live<//>`}
          </div>
        </div>
        <div class="card card-pad"><h3>Profile strength</h3>
          <div class="progress mb16"><i style=${{ width: (done / checklist.length * 100) + '%' }}></i></div>
          ${checklist.map(([ok, t]) => html`<a key=${t} href=${t.includes('Verified') ? '#/pro/setup?step=3' : '#/pro/setup'} class="row" style=${{ padding: '7px 0', color: ok ? 'var(--muted)' : 'var(--text)', textDecoration: 'none' }}><${Icon} name=${ok ? 'checkCircle' : 'info'} size=${18} /><span style=${{ textDecoration: ok ? 'line-through' : 'none' }} class="small">${t}</span></a>`)}
        </div>
        <div class="card card-pad"><h3>Share your profile</h3><p class="small muted">Put your link on WhatsApp status, flyers and your shop sign.</p>
          <${Btn} kind="outline" icon="share" block onClick=${() => copyText(location.href.split('#')[0] + '#/artisan/' + a.id, 'Profile link copied')}>Copy profile link<//></div>
      </div>
    </div>
    ${reply && html`<${Modal} title=${'Reply to ' + reply.author} onClose=${() => setReply(null)} footer=${html`<${Btn} kind="outline" onClick=${() => setReply(null)}>Cancel<//><${Btn} onClick=${() => { if (replyText.trim().length < 5) return toast('Your reply is too short', 'error'); API.replyReview(reply.id, replyText.trim()); toast('Reply posted'); setReply(null); }}>Post reply<//>`}>
      <div class="notice mb16"><${Stars} value=${reply.rating} size=${14} /><span class="small">“${reply.text}”</span></div>
      <textarea class="textarea" value=${replyText} onInput=${(e) => setReplyText(e.target.value)} placeholder="Thank the customer or respond to their feedback. Replies are public." maxLength="600"></textarea>
    <//>`}
    ${verify && html`<${VerifyModal} a=${a} onClose=${() => setVerify(false)} />`}
    ${hide && html`<${Confirm} title="Hide your profile?" confirmText="Hide profile" danger onClose=${() => setHide(false)} onConfirm=${() => { API.setPublished(a.id, false); toast('Your profile is hidden'); setHide(false); }} message="Customers won’t be able to find or contact you until you make it live again." />`}
  </div></section>`;
}

function IdUpload({ idType, setIdType, files, setFiles, err }) {
  return html`<div>
    <${Field} label="ID type" error=${err === 'type' ? 'Choose the type of ID.' : ''}><select class=${'select' + (err === 'type' ? ' invalid' : '')} value=${idType} onChange=${(e) => setIdType(e.target.value)}><option value="">Select ID</option>${ID_TYPES.map(x => html`<option key=${x}>${x}</option>`)}</select><//>
    <${ImagePicker} value=${files} onChange=${setFiles} max=${2} label="Upload a clear photo of your ID" hint="Front, and back if it has one" />
    ${err === 'files' && html`<p class="small mt8" style=${{ color: 'var(--danger)', fontWeight: 600 }} role="alert">Upload at least one photo of your ID.</p>`}
    <p class="xs muted mt8 mb0">Only our team sees your ID. It is never shown on your profile. In this prototype the photo stays in your browser and isn’t stored.</p>
  </div>`;
}
function VerifyModal({ a, onClose }) {
  const [idType, setIdType] = useState('');
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const go = async () => {
    if (!idType) return setErr('type');
    if (!files.length) return setErr('files');
    setBusy(true); await sleep(800);
    API.requestVerification(a.id, idType);
    toast('ID submitted. We’ll let you know when it’s checked.'); onClose();
  };
  return html`<${Modal} title="Get the Verified tick" onClose=${onClose} footer=${html`<${Btn} kind="outline" onClick=${onClose}>Not now<//><${Btn} loading=${busy} onClick=${go}>Submit ID<//>`}>
    <p class="small muted">This is optional. Verified artisans show a green tick, which tells customers we checked their ID.</p>
    <${IdUpload} idType=${idType} setIdType=${(v) => { setIdType(v); setErr(''); }} files=${files} setFiles=${(v) => { setFiles(v); setErr(''); }} err=${err} />
  <//>`;
}

/* ---------------- Profile setup / edit wizard ---------------- */
function draftFromUser(u, s) {
  if (u.draft) return { ...u.draft, step: u.draft.step || 0 };
  const a = u.artisanId ? artisanById(u.artisanId, s) : null;
  if (a) {
    const [from, to] = (a.availability.hours || '').split(' – ');
    return { name: a.name, business: a.business === a.name ? '' : a.business, avatar: a.avatar, category: a.category, customTrade: a.customTrade || '', specialties: a.specialties || '', years: a.years, area: a.area, areas: (a.areas || []).filter(x => x !== a.area),
      short: a.short, bio: a.bio, languages: a.languages || ['English'], services: a.services.map(x => ({ ...x })), portfolio: a.portfolio.map(p => ({ ...p })),
      phone: a.phone, whatsapp: a.whatsapp, email: a.email, status: a.availability.status, days: a.availability.days, from: from || '8:00 AM', to: to || '6:00 PM', step: 0, maxStep: 4, verify: null };
  }
  return { name: u.name, business: '', avatar: u.avatar || '', category: u.trade === '__custom' ? 'custom' : (u.trade || ''), customTrade: u.customTrade || '', specialties: u.specialties || '', years: '', area: parseLocation(u.city).area || parseLocation(u.city).place || '', areas: [], short: '', bio: '', languages: ['English'], services: [], portfolio: [],
    phone: u.phone, whatsapp: u.phone, email: u.email, status: 'available', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], from: '8:00 AM', to: '6:00 PM', step: 0, maxStep: 0, verify: null };
}
const blankSvc = () => ({ id: null, name: '', desc: '', priceType: 'ask', price: '', unit: 'per job' });

function ReviewBlock({ title, onEdit, children }) {
  return html`<div class="review-block"><div class="row between mb8"><b>${title}</b><button class="link-btn small" onClick=${onEdit}><${Icon} name="edit" size=${14} /> Edit</button></div>${children}</div>`;
}

function ProfileSetupPage({ query }) {
  const s = useStore();
  const u = currentUser(s);
  const existing = u.artisanId ? artisanById(u.artisanId, s) : null;
  const [d, setD] = useState(() => { const x = draftFromUser(u, s); const st = Number(query.step); return st >= 0 && st <= 4 && st <= Math.max(x.maxStep, existing ? 4 : 0) ? { ...x, step: st } : x; });
  const [err, setErr] = useState({});
  const [svc, setSvc] = useState(blankSvc());
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [customArea, setCustomArea] = useState('');
  const [baseOtherArea, setBaseOtherArea] = useState('');
  // An existing profile without photos already chose "add photos later", so don't block edits on it.
  const skipPhotos = !!d.skipPhotos || (!!existing && existing.portfolio.length === 0);
  const setSkipPhotos = (v) => set({ skipPhotos: v });
  const [idType, setIdType] = useState(d.verify?.idType || '');
  const [idFiles, setIdFiles] = useState([]);
  const [idErr, setIdErr] = useState('');
  const avRef = useRef();
  const step = d.step;
  const set = (patch) => { setD(x => ({ ...x, ...patch })); setErr({}); };
  const cat = d.category ? catById(d.category) : null;
  const verified = existing && existing.verification !== 'none';

  const validate = (i) => {
    const e = {};
    if (i === 0) {
      if (d.name.trim().split(/\s+/).length < 2) e.name = 'Enter your first and last name.';
      if (!d.category) e.category = 'Choose your main trade.';
      if (d.category === 'custom' && !(d.customTrade || '').trim()) e.customTrade = 'Type your main trade.';
      if (d.years === '' || Number(d.years) < 0 || Number(d.years) > 60) e.years = 'Enter your years of experience (0 to 60).';
      if (!d.area) e.area = 'Choose the area you’re based in.';
      if (d.short.trim().length < 20) e.short = 'Write a headline of at least 20 characters.';
      if (d.bio.trim().length < 60) e.bio = 'Tell customers a bit more: at least 60 characters.';
      if (!d.languages.length) e.languages = 'Choose at least one language.';
    }
    if (i === 1) { if (!d.services.length) e.services = 'Add at least one service.'; if (!d.portfolio.length && !skipPhotos) e.portfolio = 'Upload at least one photo of your work, or tick “I’ll add photos later”.'; }
    if (i === 2) { if (!phoneOk(d.phone)) e.phone = 'Enter a valid phone number.'; if (d.whatsapp && !phoneOk(d.whatsapp)) e.whatsapp = 'Enter a valid WhatsApp number.'; if (!emailOk(d.email)) e.email = 'Enter a valid email address.'; if (!d.days.length) e.days = 'Choose at least one working day.'; }
    setErr(e);
    return !Object.keys(e).length;
  };
  const goStep = (n) => { const nd = { ...d, step: n, maxStep: Math.max(d.maxStep, n) }; setD(nd); API.saveDraft(nd); setErr({}); window.scrollTo(0, 0); };
  const next = () => {
    if (step === 3 && !verified) {
      if (!idType && !idFiles.length) return skipId();
      if (!idType) return setIdErr('type');
      if (!idFiles.length) return setIdErr('files');
      const nd = { ...d, verify: { idType, count: idFiles.length }, step: 4, maxStep: 4 }; setD(nd); API.saveDraft(nd); window.scrollTo(0, 0); return;
    }
    if (!validate(step)) { toast('Please complete this step', 'error'); return; }
    goStep(step + 1);
  };
  const skipId = () => { setIdType(''); setIdFiles([]); setIdErr(''); const nd = { ...d, verify: null, step: 4, maxStep: 4 }; setD(nd); API.saveDraft(nd); window.scrollTo(0, 0); };
  const saveExit = () => { API.saveDraft(d); toast('Progress saved. You can carry on any time.'); navigate(existing ? '/pro' : '/'); };
  const publish = async () => {
    for (let i = 0; i < 3; i++) if (!validate(i)) { goStep(i); toast('Please complete “' + SETUP_STEPS[i] + '”', 'error'); return; }
    setBusy(true);
    const aid = await API.publishProfile(d);
    setBusy(false); setDone(aid); toast(existing ? 'Profile updated' : 'Your profile is live!');
  };
  const saveSvc = () => {
    const e = {};
    if (svc.name.trim().length < 3) e.svcName = 'Enter a service name.';
    if (svc.priceType !== 'ask' && (!svc.price || Number(svc.price) < 100)) e.svcPrice = 'Enter a price of at least ₦100.';
    if (d.services.some(x => x.id !== svc.id && x.name.toLowerCase() === svc.name.trim().toLowerCase())) e.svcName = 'You already have a service with this name.';
    if (Object.keys(e).length) return setErr(e);
    const item = { id: svc.id || uid('s'), name: svc.name.trim(), desc: svc.desc.trim(), priceType: svc.priceType, price: svc.priceType === 'ask' ? 0 : Number(svc.price), unit: svc.priceType === 'fixed' ? svc.unit : '', duration: svc.duration || '' };
    set({ services: svc.id ? d.services.map(x => x.id === svc.id ? item : x) : [...d.services, item] });
    toast(svc.id ? 'Service updated' : 'Service added');
    setSvc(blankSvc());
  };
  const pickAvatar = async (e) => { const f = e.target.files[0]; if (!f) return; try { set({ avatar: await fileToDataUrl(f, 400) }); } catch (x) { toast(x.message, 'error'); } e.target.value = ''; };
  const ErrP = ({ k }) => err[k] ? html`<p class="small mt8" style=${{ color: 'var(--danger)', fontWeight: 600 }} role="alert">${err[k]}</p>` : null;
  const inp = (k, props = {}) => html`<input class=${'input' + (err[k] ? ' invalid' : '')} value=${d[k]} onInput=${(e) => set({ [k]: e.target.value })} ...${props} />`;

  if (done) {
    const a = artisanById(done, s);
    return html`<section class="section"><div class="container" style=${{ maxWidth: 680 }}><div class="card card-pad center" style=${{ padding: 40 }}>
      <div class="success-ico"><${Icon} name="check" /></div>
      <h1 style=${{ fontSize: '2rem' }}>${existing ? 'Profile updated' : 'Your profile is live!'}</h1>
      <p class="muted">Customers looking for ${artisanTradeName(a).toLowerCase()} in ${a.area} can now find you and contact you directly. Share your profile link to get your first customers faster.</p>
      <div class="row-wrap" style=${{ justifyContent: 'center' }}><${LinkBtn} to=${'/artisan/' + done} icon="eye">View my profile<//><${LinkBtn} to="/pro" kind="outline">Go to my dashboard<//></div>
      ${a.verification === 'pending' && html`<div class="notice mt24" style=${{ textAlign: 'left' }}><${Icon} name="clock" /><span>We’re checking your ID. Your green Verified tick will appear once it’s done.</span></div>`}
      ${a.verification === 'none' && html`<div class="notice mt24" style=${{ textAlign: 'left' }}><${Icon} name="checkCircle" /><span>Want the green Verified tick? You can submit your ID any time from your <a href="#/pro">dashboard</a>. It’s optional.</span></div>`}
    </div></div></section>`;
  }

  return html`<section class="section-sm"><div class="container"><div class="wizard">
    <div class="row between" style=${{ flexWrap: 'wrap', gap: 10 }}>
      <div><span class="eyebrow">${existing ? 'Edit your profile' : 'Step 2 of 2: set up your profile'}</span><h1 style=${{ fontSize: '1.7rem', marginBottom: 0 }}>${SETUP_STEPS[step]}</h1></div>
      <${Btn} kind="ghost" onClick=${saveExit}>Save & exit<//>
    </div>
    <div class="row between small muted mt16 mb8"><span>Step ${step + 1} of ${SETUP_STEPS.length}</span><span>${Math.round((step + 1) / SETUP_STEPS.length * 100)}% complete</span></div>
    <div class="progress"><i style=${{ width: ((step + 1) / SETUP_STEPS.length * 100) + '%' }}></i></div>
    <div class="stepper">${SETUP_STEPS.map((t, i) => html`<button key=${t} class=${(i === step ? 'on' : '') + (i !== step && i <= d.maxStep ? ' done' : '')} disabled=${i > d.maxStep} onClick=${() => goStep(i)} title=${t}><i>${i !== step && i <= d.maxStep ? '✓' : i + 1}</i>${t}</button>`)}</div>

    <div class="card card-pad">
      ${step === 0 && html`<div>
        <div class="row mb24" style=${{ gap: 18 }}>
          <${Avatar} src=${d.avatar} name=${d.name || 'You'} size=${96} />
          <div><input ref=${avRef} type="file" accept="image/*" hidden onChange=${pickAvatar} /><${Btn} kind="outline" icon="camera" onClick=${() => avRef.current.click()}>${d.avatar ? 'Change photo' : 'Upload profile photo'}<//><p class="xs muted mt8 mb0">A clear, friendly photo of your face builds trust.</p></div>
        </div>
        <div class="form-row">
          <${Field} label="Full name" error=${err.name}>${inp('name', { autoComplete: 'name' })}<//>
          <${Field} label="Business name" optional>${inp('business', { placeholder: 'e.g. Bright Spark Electrical' })}<//>
          <${Field} label="Main trade" error=${err.category}><select class=${'select' + (err.category ? ' invalid' : '')} value=${d.category} onChange=${(e) => set({ category: e.target.value, customTrade: e.target.value === 'custom' ? d.customTrade : '' })}><option value="">Choose your trade</option>${D.CATEGORIES.map(c => html`<option key=${c.id} value=${c.id}>${c.name}</option>`)}<option value="custom">Other (type your own)</option></select><//>
          ${d.category === 'custom' && html`<${Field} label="Other main trade" error=${err.customTrade}>${inp('customTrade', { placeholder: 'Type your own trade' })}<//>`}
          <${Field} label="Specialties" optional>${inp('specialties', { placeholder: 'e.g. cabinets, wardrobes and furniture repair' })}<//>
          <${Field} label="Years of experience" error=${err.years}>${inp('years', { type: 'number', min: 0, max: 60, placeholder: 'e.g. 5' })}<//>
        </div>
        <${Field} label="Area you’re based in" error=${err.area}><input class=${'input' + (err.area ? ' invalid' : '')} list="ds-profile-areas" style=${{ maxWidth: 320 }} value=${d.area} onInput=${(e) => set({ area: e.target.value, areas: d.areas.filter(x => x !== e.target.value) })} placeholder="Search or type an Ibadan area" />
          <datalist id="ds-profile-areas">${D.AREAS.map(x => html`<option key=${x} value=${x} />`)}<option value="Other area in Ibadan" /></datalist><//>
        ${d.area === 'Other area in Ibadan' && html`<${Field} label="Type the other Ibadan area"><input class="input" style=${{ maxWidth: 320 }} value=${baseOtherArea} onInput=${(e) => { setBaseOtherArea(e.target.value); set({ area: e.target.value.trim() || 'Other area in Ibadan' }); }} placeholder="e.g. Orita Aperin" /><//>`}
        ${d.area && html`<div class="mb16"><div class="label mb8">Other areas you cover <span class="muted" style=${{ fontWeight: 500 }}>(optional)</span></div>
          <div class="row-wrap">${D.AREAS.filter(x => x !== d.area).map(x => html`<button key=${x} type="button" class=${'chip' + (d.areas.includes(x) ? ' on' : '')} onClick=${() => set({ areas: d.areas.includes(x) ? d.areas.filter(y => y !== x) : [...d.areas, x] })}><${Icon} name="pin" size=${14} />${x}</button>`)}</div>
          <div class="row mt8" style=${{ maxWidth: 420, gap: 8 }}><input class="input" list="ds-profile-custom-areas" value=${customArea} onInput=${(e) => setCustomArea(e.target.value)} placeholder="Other area in Ibadan (type it)" /><datalist id="ds-profile-custom-areas"><option value="Other area in Ibadan" /></datalist><${Btn} kind="outline" size="sm" onClick=${() => { const v = customArea.trim(); if (!v || v === 'Other area in Ibadan') return toast('Type the area name', 'error'); if (!d.areas.includes(v)) set({ areas: [...d.areas, v] }); setCustomArea(''); }}>Add<//></div></div>`}
        <${Field} label="Headline" error=${err.short} hint=${'One sentence shown in search results · ' + d.short.length + '/140'}>${inp('short', { maxLength: 140, placeholder: d.customTrade ? `e.g. Reliable ${d.customTrade.toLowerCase()} for homes and shops` : (cat ? `e.g. Reliable ${cat.name.toLowerCase()} for homes and shops` : 'One sentence about what you do') })}<//>
        <${Field} label="About you and your work" error=${err.bio} hint=${d.bio.length + ' characters · Your experience, the jobs you do and how you work.'}><textarea class=${'textarea' + (err.bio ? ' invalid' : '')} style=${{ minHeight: 150 }} value=${d.bio} onInput=${(e) => set({ bio: e.target.value })}></textarea><//>
        <div class="label mb8">Languages you speak</div>
        <div class="row-wrap">${LANGS.map(l => html`<button key=${l} type="button" class=${'chip' + (d.languages.includes(l) ? ' on' : '')} onClick=${() => set({ languages: d.languages.includes(l) ? d.languages.filter(x => x !== l) : [...d.languages, l] })}>${l}</button>`)}</div>
        <${ErrP} k="languages" />
      </div>`}

      ${step === 1 && html`<div>
        <h3>Services</h3>
        <p class="muted small">Price is optional. “Price on request” lets customers agree the price directly with you.</p>
        ${d.services.length > 0 && html`<div class="mb16">${d.services.map(x => html`<div key=${x.id} class="service-row"><div class="grow"><b>${x.name}</b>${x.desc && html`<div class="small muted">${x.desc}</div>`}</div><div class="row"><b class="nowrap small">${priceLabel(x)}</b>
          <button class="icon-btn" aria-label=${'Edit ' + x.name} onClick=${() => setSvc({ ...x, price: x.price || '' })}><${Icon} name="edit" size=${16} /></button>
          <button class="icon-btn" aria-label=${'Remove ' + x.name} onClick=${() => { set({ services: d.services.filter(y => y.id !== x.id) }); if (svc.id === x.id) setSvc(blankSvc()); toast('Service removed'); }}><${Icon} name="trash" size=${16} /></button></div></div>`)}</div>`}
        <div class="sub-panel">
          <h4>${svc.id ? 'Edit service' : 'Add a service'}</h4>
          ${cat && cat.popular && !svc.id && html`<div class="row-wrap mb16"><span class="xs muted">Ideas:</span>${cat.popular.filter(p => !d.services.some(x => x.name === p)).map(p => html`<button key=${p} type="button" class="chip" onClick=${() => setSvc({ ...svc, name: p })}>+ ${p}</button>`)}</div>`}
          <div class="form-row">
            <${Field} label="Service name" error=${err.svcName}><input class=${'input' + (err.svcName ? ' invalid' : '')} value=${svc.name} onInput=${(e) => setSvc({ ...svc, name: e.target.value })} placeholder="e.g. Ceiling fan installation" /><//>
            <${Field} label="Pricing"><select class="select" value=${svc.priceType} onChange=${(e) => setSvc({ ...svc, priceType: e.target.value })}><option value="ask">Price on request</option><option value="fixed">Fixed price</option><option value="from">From ₦X</option></select><//>
          </div>
          ${svc.priceType !== 'ask' && html`<div class="form-row">
            <${Field} label="Price" error=${err.svcPrice}><div class="input-group"><span class="prefix">₦</span><input class=${'input' + (err.svcPrice ? ' invalid' : '')} type="number" min="0" step="500" value=${svc.price} onInput=${(e) => setSvc({ ...svc, price: e.target.value })} /></div><//>
            ${svc.priceType === 'fixed' && html`<${Field} label="Per"><select class="select" value=${svc.unit} onChange=${(e) => setSvc({ ...svc, unit: e.target.value })}>${['per job', 'per visit', 'per hour', 'per day', 'per item', 'per person', 'per m²', 'per point'].map(x => html`<option key=${x}>${x}</option>`)}</select><//>`}
          </div>`}
          <${Field} label="Short description" optional><input class="input" value=${svc.desc} onInput=${(e) => setSvc({ ...svc, desc: e.target.value })} placeholder="What’s included?" /><//>
          <div class="row-wrap"><${Btn} kind="navy" icon=${svc.id ? 'check' : 'plus'} onClick=${saveSvc}>${svc.id ? 'Save service' : 'Add service'}<//>${svc.id && html`<${Btn} kind="ghost" onClick=${() => { setSvc(blankSvc()); setErr({}); }}>Cancel<//>`}</div>
        </div>
        <${ErrP} k="services" />
        <h3 class="mt24">Photos of your work</h3>
        <p class="muted small">Clear photos of finished jobs work best. Your first photo is used as your cover.</p>
        <${ImagePicker} value=${d.portfolio.map(p => p.src)} max=${12} label="Upload photos" onChange=${(srcs) => set({ portfolio: srcs.map(src => d.portfolio.find(p => p.src === src) || { id: uid('p'), src, caption: '' }) })} />
        ${d.portfolio.length > 0 && html`<div class="grid g2 mt16">${d.portfolio.map((p, i) => html`<div key=${p.id} class="row"><img src=${photo(p.src, 120)} alt="" style=${{ width: 56, height: 56, borderRadius: 10, objectFit: 'cover', flex: 'none' }} /><input class="input" placeholder=${'Caption for photo ' + (i + 1)} value=${p.caption} onInput=${(e) => set({ portfolio: d.portfolio.map(x => x.id === p.id ? { ...x, caption: e.target.value } : x) })} aria-label=${'Caption for photo ' + (i + 1)} /></div>`)}</div>`}
        ${!d.portfolio.length && html`<label class="check mt16"><input type="checkbox" checked=${skipPhotos} onChange=${(e) => { setSkipPhotos(e.target.checked); setErr({}); }} />I’ll add photos later (profiles with photos get far more contacts)</label>`}
        <${ErrP} k="portfolio" />
      </div>`}

      ${step === 2 && html`<div>
        <p class="muted small">Customers will use these to call or WhatsApp you directly.</p>
        <div class="form-row">
          <${Field} label="Phone number" error=${err.phone}>${inp('phone', { type: 'tel', autoComplete: 'tel' })}<//>
          <${Field} label="WhatsApp number" error=${err.whatsapp} hint="Leave as is if it’s the same number.">${inp('whatsapp', { type: 'tel' })}<//>
        </div>
        <${Field} label="Email" error=${err.email}>${inp('email', { type: 'email', autoComplete: 'email' })}<//>
        <div class="label mb8 mt16">Are you taking new jobs?</div>
        <div class="grid g2 mb16">${[['available', 'Yes, taking new jobs'], ['busy', 'Busy, limited availability']].map(([k, t]) => html`<button key=${k} type="button" class=${'option-card' + (d.status === k ? ' on' : '')} onClick=${() => set({ status: k })}><span class="oc-radio"></span><b>${t}</b></button>`)}</div>
        <div class="label mb8">Working days</div>
        <div class="row-wrap">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(x => html`<button key=${x} type="button" class=${'chip' + (d.days.includes(x) ? ' on' : '')} onClick=${() => set({ days: d.days.includes(x) ? d.days.filter(y => y !== x) : [...d.days, x] })}>${x}</button>`)}</div>
        <${ErrP} k="days" />
        <div class="form-row mt16">
          <${Field} label="Start time"><select class="select" value=${d.from} onChange=${(e) => set({ from: e.target.value })}>${HOURS_OPT.map(h => html`<option key=${h}>${h}</option>`)}</select><//>
          <${Field} label="End time"><select class="select" value=${d.to} onChange=${(e) => set({ to: e.target.value })}>${HOURS_OPT.map(h => html`<option key=${h}>${h}</option>`)}</select><//>
        </div>
      </div>`}

      ${step === 3 && html`<div>
        ${verified ? html`<div class="center" style=${{ padding: '10px 0' }}><div class="mb16"><${VerifyBadge} a=${existing} /></div><p class="muted">${existing.verification === 'verified' ? 'Your ID has been checked. The green Verified tick shows on your profile.' : 'We’re checking the ID you sent. Nothing else to do here.'}</p></div>` : html`
          <p class="muted">Upload your ID to get the green <b style=${{ color: 'var(--success)' }}>Verified</b> tick on your profile. It’s optional. You can skip this and do it later from your dashboard.</p>
          <${IdUpload} idType=${idType} setIdType=${(v) => { setIdType(v); setIdErr(''); }} files=${idFiles} setFiles=${(v) => { setIdFiles(v); setIdErr(''); }} err=${idErr} />
          <div class="mt16"><button class="link-btn" onClick=${skipId}>Skip for now</button></div>`}
      </div>`}

      ${step === 4 && html`<div>
        <p class="muted">Check everything looks right. Tap “Edit” to change any part.</p>
        <div class="row mb16" style=${{ gap: 16 }}><${Avatar} src=${d.avatar} name=${d.name} size=${72} /><div><h3 class="mb0">${d.name}</h3><div class="muted small">${d.business || 'No business name'} · ${d.customTrade || (cat ? cat.name : 'No trade chosen')}</div>${d.specialties && html`<div class="small muted">Specialties: ${d.specialties}</div>`}<div class="small muted">${d.years || 0} years · ${d.languages.join(', ')}</div></div></div>
        ${[
          [0, 'About', html`<b class="small">${d.short || '—'}</b><p class="small muted mb0" style=${{ whiteSpace: 'pre-line' }}>${d.bio || '—'}</p><p class="small mb0 mt8">Based in ${d.area || '—'}${d.areas.length ? ', also covers ' + d.areas.join(', ') : ''}</p>`],
          [1, 'Services (' + d.services.length + ')', d.services.length ? html`${d.services.map(x => html`<div key=${x.id} class="small row between"><span>${x.name}</span><b>${priceLabel(x)}</b></div>`)}` : html`<span class="small muted">None yet</span>`],
          [1, 'Photos (' + d.portfolio.length + ')', d.portfolio.length ? html`<div class="thumbs">${d.portfolio.map(p => html`<div key=${p.id} class="thumb"><img src=${photo(p.src, 200)} alt="" /></div>`)}</div>` : html`<span class="small muted">No photos yet</span>`],
          [2, 'Contact & hours', html`<span class="small">Phone ${d.phone} · WhatsApp ${d.whatsapp || d.phone} · ${d.email}<br />${d.status === 'busy' ? 'Limited availability' : 'Taking new jobs'} · ${d.days.join(', ')} · ${d.from} – ${d.to}</span>`],
          [3, 'ID check', html`<span class="small">${verified ? (existing.verification === 'verified' ? 'Verified' : 'Check in progress') : d.verify ? d.verify.idType + ' ready to submit' : 'Skipped (optional)'}</span>`],
        ].map(([i, t, body]) => html`<${ReviewBlock} key=${t} title=${t} onEdit=${() => goStep(i)}>${body}<//>`)}
        <div class="center mt24"><${Btn} size="lg" loading=${busy} icon=${existing ? 'check' : 'send'} onClick=${publish}>${existing ? 'Save changes' : 'Publish my profile'}<//></div>
      </div>`}

      <div class="wizard-foot">
        ${step > 0 ? html`<${Btn} kind="outline" icon="arrowLeft" onClick=${() => goStep(step - 1)}>Back<//>` : html`<${Btn} kind="outline" onClick=${saveExit}>Save & exit<//>`}
        ${step < 4 && html`<${Btn} iconRight="arrowRight" onClick=${next}>${step === 3 && !verified ? (idType || idFiles.length ? 'Continue with ID' : 'Skip and continue') : 'Continue'}<//>`}
      </div>
    </div>
  </div></div></section>`;
}
