/* Authentication screens: log in, sign up (customer), join (artisan), forgot / reset password */
let DEMO_RESET = null;

function AuthShell({ children, img = D.IMG.auth, quote = 'I found a stylist ten minutes from my house, looked at her photos and sent her a WhatsApp. Done.', who = 'Kemi A. (sample quote)' }) {
  return html`<div class="auth">
    <div class="auth-side"><img src=${photo(img, 1200)} alt="" />
      <div class="quote"><${Icon} name="quote" size=${30} /><p>${quote}</p><span style=${{ color: '#B9C6E2' }}>${who}</span></div></div>
    <div class="auth-main"><div class="auth-box">${children}</div></div>
  </div>`;
}

function safeNext(next, u) {
  if (!next || !next.startsWith('/')) return homeFor(u);
  if (next.startsWith('/pro') && u.role !== 'artisan') return homeFor(u);
  if (next.startsWith('/saved') && u.role !== 'customer') return homeFor(u);
  return next;
}

function LoginPage({ query }) {
  const [f, setF] = useState({ login: '', password: '' });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const submit = async (e, creds) => {
    e && e.preventDefault();
    const c = creds || f;
    const er = {};
    if (!c.login.trim()) er.login = 'Enter your email address or phone number.';
    if (!c.password) er.password = 'Enter your password.';
    setErr(er); if (Object.keys(er).length) return;
    setBusy(true);
    try { const u = await API.signIn(c.login, c.password); toast(`Welcome back, ${u.name.split(' ')[0]}!`); navigate(safeNext(query.next, u)); }
    catch (x) { setErr({ form: x.message }); setBusy(false); }
  };
  const demo = (login, password) => { setF({ login, password }); submit(null, { login, password }); };
  return html`<${AuthShell}>
    <${Logo} />
    <h1 class="mt24">Log in</h1>
    <p class="muted">Log in to see your saved artisans and messages.</p>
    ${query.next && html`<div class="notice mb16"><${Icon} name="lock" />Please log in to continue.</div>`}
    ${err.form && html`<div class="notice danger mb16" role="alert"><${Icon} name="alert" />${err.form}</div>`}
    <form onSubmit=${submit} noValidate>
      <${Field} label="Email or phone number" error=${err.login} htmlFor="login"><input id="login" class=${'input' + (err.login ? ' invalid' : '')} value=${f.login} onInput=${(e) => setF({ ...f, login: e.target.value })} autoComplete="username" placeholder="you@example.com or 0803…" /><//>
      <${Field} label="Password" error=${err.password} htmlFor="pw"><${PasswordInput} id="pw" value=${f.password} invalid=${err.password} onInput=${(e) => setF({ ...f, password: e.target.value })} /><//>
      <div class="row between mb16"><span></span><a href="#/forgot" class="small bold">Forgot password?</a></div>
      <${Btn} type="submit" block size="lg" loading=${busy}>Log in<//>
    </form>
    <p class="center mt24 small">New here? <a href=${'#/signup' + qs({ next: query.next })} class="bold">Create a customer account</a> · <a href="#/join" class="bold">Join as an artisan</a></p>
    <div class="demo-box">
      <div class="bold small mb8"><${Icon} name="info" size=${15} /> Sample accounts for this prototype</div>
      <div class="grid" style=${{ gap: 8 }}>
        <${Btn} kind="outline" size="sm" block onClick=${() => demo('ada@example.com', 'password123')}>Customer: Ada Okoro<//>
        <${Btn} kind="outline" size="sm" block onClick=${() => demo('adebayo@example.com', 'password123')}>Artisan: Adebayo (electrician)<//>
      </div>
      <p class="xs muted mt8 mb0">ada@example.com or adebayo@example.com · password123</p>
    </div>
  <//>`;
}

function validateAccount(f) {
  const er = {};
  if (f.name.trim().split(/\s+/).length < 2) er.name = 'Please enter your first and last name.';
  if (!emailOk(f.email)) er.email = 'Enter a valid email address.';
  if (!phoneOk(f.phone)) er.phone = 'Enter a valid Nigerian phone number, e.g. 0803 123 4567.';
  if (f.password.length < 8) er.password = 'Password must be at least 8 characters.';
  else if (!/\d/.test(f.password) || !/[A-Za-z]/.test(f.password)) er.password = 'Use a mix of letters and numbers.';
  return er;
}
function AccountForm({ role, onDone }) {
  const artisan = role === 'artisan';
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', city: '', otherArea: '', trade: '', specialties: '', customTrade: '' });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [waitlisted, setWaitlisted] = useState(null); // { place, result } when an artisan's city isn't live yet
  const inp = (k, props = {}) => html`<input class=${'input' + (err[k] ? ' invalid' : '')} value=${f[k]} onInput=${(e) => setF({ ...f, [k]: e.target.value })} ...${props} />`;
  const submit = async (e) => {
    e.preventDefault();
    const er = validateAccount(f);
    if (artisan && !f.city.trim()) er.city = 'Enter the city or area where you work.';
    if (artisan && !f.trade) er.trade = 'Choose your main trade.';
    if (artisan && f.trade === '__custom' && !f.customTrade.trim()) er.customTrade = 'Type your main trade.';
    const otherIb = artisan && f.city.trim() === 'Other area in Ibadan';
    if (otherIb && !f.otherArea.trim()) er.otherArea = 'Type the name of your area in Ibadan.';
    setErr(er);
    if (Object.keys(er).length) { toast('Please fix the highlighted fields', 'error'); return; }
    setBusy(true);
    const loc = artisan ? parseLocation(f.city) : { ok: true };
    if (!loc.ok) {
      // Not live there yet: add them to the artisan waitlist instead of creating an account and public profile.
      try { const result = await API.joinWaitlist({ email: f.email, city: loc.place, role: 'artisan', name: f.name.trim(), phone: f.phone.trim() }); setWaitlisted({ place: loc.place, result }); window.scrollTo(0, 0); }
      catch (x) { setErr({ form: x.message }); }
      setBusy(false); return;
    }
    try { await API.signUp({ ...f, city: otherIb ? f.otherArea.trim() + ', Ibadan' : f.city, role }); onDone(); }
    catch (x) { setErr({ form: x.message }); setBusy(false); }
  };
  if (waitlisted) return html`<div class="card mt16"><${WaitlistBox} place=${waitlisted.place} role="artisan" defaultEmail=${f.email} initialDone=${waitlisted.result}>
    <p class="small muted mt16 mb0">You’ve been added to our artisan waitlist. No public profile has been created.</p>
    <div class="row-wrap mt16" style=${{ justifyContent: 'center' }}><${Btn} kind="outline" onClick=${() => { setWaitlisted(null); setF({ ...f, city: '' }); }}>Change city<//><${LinkBtn} to="/" kind="ghost">Back to home<//></div>
  <//></div>`;
  return html`<${Fragment}>
    ${err.form && html`<div class="notice danger mb16" role="alert"><${Icon} name="alert" />${err.form}</div>`}
    <form onSubmit=${submit} noValidate>
      <${Field} label="Full name" error=${err.name}>${inp('name', { placeholder: 'e.g. Chiamaka Okafor', autoComplete: 'name' })}<//>
      <${Field} label="Email address" error=${err.email}>${inp('email', { type: 'email', placeholder: 'you@example.com', autoComplete: 'email' })}<//>
      <${Field} label="Phone number" error=${err.phone} hint=${artisan ? 'You can choose which number customers see in the next step.' : 'Only used for your account. Artisans won’t see it unless you call them.'}>
        <div class="input-group"><span class="prefix">+234</span>${inp('phone', { type: 'tel', placeholder: '0803 123 4567', autoComplete: 'tel' })}</div><//>
      ${artisan && html`<${Field} label="Main trade" error=${err.trade}><select class=${'select' + (err.trade ? ' invalid' : '')} value=${f.trade} onChange=${(e) => setF({ ...f, trade: e.target.value })}><option value="">Choose your trade</option>${D.CATEGORIES.map(c => html`<option key=${c.id} value=${c.id}>${c.name}</option>`)}<option value="__custom">Other (type your own)</option></select><//>`}
      ${artisan && f.trade === '__custom' && html`<${Field} label="Other main trade" error=${err.customTrade}>${inp('customTrade', { placeholder: 'Type your own trade' })}<//>`}
      ${artisan && html`<${Field} label="Specialties" optional>${inp('specialties', { placeholder: 'e.g. cabinets, wardrobes and furniture repair' })}<//>`}
      ${artisan && html`<${Field} label="City or area where you work" error=${err.city}>${inp('city', { list: 'ds-join-locs', placeholder: 'e.g. Bodija or Other area in Ibadan', autoComplete: 'address-level2' })}
        <datalist id="ds-join-locs">${D.AREAS.map(x => html`<option key=${x} value=${x + ', Ibadan'} />`)}<option value="Other area in Ibadan" /></datalist><//>`}
      ${artisan && f.city.trim() === 'Other area in Ibadan' && html`<${Field} label="Type the other Ibadan area" error=${err.otherArea}>${inp('otherArea', { placeholder: 'e.g. Orita Aperin' })}<//>`}
      <${Field} label="Password" error=${err.password}><${PasswordInput} value=${f.password} invalid=${err.password} autoComplete="new-password" placeholder="At least 8 characters" onInput=${(e) => setF({ ...f, password: e.target.value })} /><${PwMeter} value=${f.password} /><//>
      <p class="xs muted mb8">By creating an account you agree to our <a href="#/terms">Terms and Conditions</a> and <a href="#/privacy">Privacy Policy</a>.</p>
      <${Btn} type="submit" block size="lg" loading=${busy} cls="mt8">${artisan ? 'Create account and continue' : 'Create account'}<//>
    </form>
  <//>`;
}

function SignUpPage({ query }) {
  return html`<${AuthShell} img=${D.IMG.safety} quote="Our electrician came on time, explained the fault and fixed it the same day." who="Uche O. (sample quote)">
    <${Logo} />
    <h1 class="mt24">Create your account</h1>
    <p class="muted">Save artisans you like, message them and leave reviews.</p>
    <${AccountForm} role="customer" onDone=${() => { toast('Welcome to DexSeek!'); navigate(query.next && query.next.startsWith('/') ? query.next : '/search'); }} />
    <p class="center mt24 small">Already have an account? <a href=${'#/login' + qs({ next: query.next })} class="bold">Log in</a></p>
    <p class="center small">Offering a service? <a href="#/join" class="bold">Join as an artisan</a></p>
  <//>`;
}

function JoinPage() {
  return html`<${AuthShell} img=${D.IMG.authArtisan} quote="Most of my new customers now find me through my photos and call me straight away." who="Oluwaseun A., carpenter (sample quote)">
    <${Logo} />
    <span class="badge badge-blue mt24">Artisan account</span>
    <h1 class="mt8">Join as an artisan</h1>
    <p class="muted">Step 1 of 2: create your account. Next you’ll set up your profile, services and photos.</p>
    <${AccountForm} role="artisan" onDone=${() => { toast('Account created. Now let’s set up your profile.'); navigate('/pro/setup'); }} />
    <p class="center mt24 small">Already registered? <a href="#/login" class="bold">Log in</a> · Looking to hire? <a href="#/signup" class="bold">Customer sign up</a></p>
  <//>`;
}

function ForgotPage() {
  const [login, setLogin] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!login.trim()) return setErr('Enter the email or phone number on your account.');
    setBusy(true);
    try { const r = await API.requestReset(login); DEMO_RESET = r; toast('Reset code sent'); navigate('/reset' + qs({ email: r.email })); }
    catch (x) { setErr(x.message); setBusy(false); }
  };
  return html`<${AuthShell}>
    <a href="#/login" class="small bold row" style=${{ gap: 6 }}><${Icon} name="arrowLeft" size=${16} />Back to log in</a>
    <h1 class="mt24">Forgot your password?</h1>
    <p class="muted">Enter your email or phone number and we’ll send you a 6-digit code to reset it.</p>
    <form onSubmit=${submit} noValidate>
      <${Field} label="Email or phone number" error=${err}><input class=${'input' + (err ? ' invalid' : '')} value=${login} onInput=${(e) => { setLogin(e.target.value); setErr(''); }} placeholder="you@example.com" /><//>
      <${Btn} type="submit" block size="lg" loading=${busy}>Send reset code<//>
    </form>
  <//>`;
}

function ResetPage({ query }) {
  const [f, setF] = useState({ code: '', password: '', confirm: '' });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const email = query.email || DEMO_RESET?.email || '';
  if (!email) return html`<${AuthShell}><h1>Reset password</h1><p class="muted">Start by requesting a reset code.</p><${LinkBtn} to="/forgot">Request a code<//><//>`;
  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!/^\d{6}$/.test(f.code)) er.code = 'Enter the 6-digit code.';
    if (f.password.length < 8) er.password = 'Password must be at least 8 characters.';
    if (f.confirm !== f.password) er.confirm = 'Passwords do not match.';
    setErr(er); if (Object.keys(er).length) return;
    setBusy(true);
    try { await API.resetPassword(email, f.code, f.password); setDone(true); toast('Password updated'); }
    catch (x) { setErr({ form: x.message }); }
    setBusy(false);
  };
  if (done) return html`<${AuthShell}><div class="center"><div class="success-ico"><${Icon} name="check" /></div><h1>Password reset</h1><p class="muted">Your password has been updated. You can now log in with your new password.</p><${LinkBtn} to="/login" size="lg">Log in<//></div><//>`;
  return html`<${AuthShell}>
    <a href="#/forgot" class="small bold row" style=${{ gap: 6 }}><${Icon} name="arrowLeft" size=${16} />Back</a>
    <h1 class="mt24">Set a new password</h1>
    <p class="muted">Enter the code we sent to <b style=${{ color: 'var(--text)' }}>${email}</b>.</p>
    ${DEMO_RESET?.email === email && html`<div class="notice mb16"><${Icon} name="info" /><span>Prototype: no email is sent. Your reset code is <b>${DEMO_RESET.code}</b>.</span></div>`}
    ${err.form && html`<div class="notice danger mb16"><${Icon} name="alert" />${err.form}</div>`}
    <form onSubmit=${submit} noValidate>
      <${Field} label="Reset code" error=${err.code}><input class=${'input' + (err.code ? ' invalid' : '')} inputMode="numeric" maxLength="6" value=${f.code} onInput=${(e) => setF({ ...f, code: e.target.value.replace(/\D/g, '') })} placeholder="6-digit code" /><//>
      <${Field} label="New password" error=${err.password}><${PasswordInput} value=${f.password} invalid=${err.password} autoComplete="new-password" onInput=${(e) => setF({ ...f, password: e.target.value })} /><${PwMeter} value=${f.password} /><//>
      <${Field} label="Confirm new password" error=${err.confirm}><${PasswordInput} value=${f.confirm} invalid=${err.confirm} autoComplete="new-password" onInput=${(e) => setF({ ...f, confirm: e.target.value })} /><//>
      <${Btn} type="submit" block size="lg" loading=${busy}>Reset password<//>
    </form>
  <//>`;
}
