/* App shell + router */
function Redirect({ to }) {
  useEffect(() => { navigate(to, { replace: true }); }, [to]);
  return html`<div class="boot" style=${{ minHeight: '50vh' }}><${Spinner} /></div>`;
}
function NoAccess({ u, need }) {
  return html`<section class="section"><div class="container" style=${{ maxWidth: 600 }}><div class="card"><${Empty} icon="lock" title=${need === 'artisan' ? 'This page is for artisans' : 'This page is for customers'}
    text=${`You’re logged in as ${u.name} with a${u.role === 'artisan' ? 'n artisan' : ' customer'} account.`}
    action=${html`<div class="row-wrap" style=${{ justifyContent: 'center' }}><${LinkBtn} to=${homeFor(u)}>Go to my home page<//><${Btn} kind="outline" onClick=${() => { API.signOut(); navigate('/login' + qs({ next: parseHash().path })); }}>Log in with another account<//></div>`} /></div></div></section>`;
}
function guard(route, role, render) {
  const u = currentUser();
  if (!u) return html`<${Redirect} to=${LOGGING_OUT ? '/' : '/login' + qs({ next: route.path + (route.query.step ? '?step=' + route.query.step : '') })} />`;
  if (role && u.role !== role) return html`<${NoAccess} u=${u} need=${role} />`;
  return render(u);
}

function App() {
  const route = useRoute();
  const s = useStore();
  const u = currentUser(s);
  const { parts, query, path } = route;
  const p0 = parts[0] || '';

  let page;
  switch (p0) {
    case '': page = html`<${HomePage} />`; break;
    case 'search': page = html`<${SearchPage} query=${query} />`; break;
    case 'artisan': page = html`<${ArtisanProfile} id=${parts[1]} query=${query} key=${parts[1] + (query.tab || '') + (query.contact || '')} />`; break;
    case 'safety': page = html`<${SafetyPage} />`; break;
    case 'support': page = html`<${SupportPage} query=${query} key=${query.topic || ''} />`; break;
    case 'about': page = html`<${AboutPage} />`; break;
    case 'terms': page = html`<${TermsPage} />`; break;
    case 'privacy': page = html`<${PrivacyPage} />`; break;
    case 'become-artisan': page = html`<${BecomeArtisanPage} />`; break;
    case 'login': page = u ? html`<${Redirect} to=${safeNext(query.next, u)} />` : html`<${LoginPage} query=${query} />`; break;
    case 'signup': page = u ? html`<${Redirect} to=${safeNext(query.next, u)} />` : html`<${SignUpPage} query=${query} />`; break;
    case 'join': page = u ? (u.role === 'artisan' ? html`<${Redirect} to=${homeFor(u)} />` : html`<${NoAccess} u=${u} need="artisan" />`) : html`<${JoinPage} />`; break;
    case 'forgot': page = html`<${ForgotPage} />`; break;
    case 'reset': page = html`<${ResetPage} query=${query} />`; break;
    case 'saved': page = guard(route, 'customer', () => html`<${SavedPage} />`); break;
    case 'messages': page = guard(route, null, () => html`<${MessagesPage} convId=${parts[1]} />`); break;
    case 'pro':
      if (parts[1] === 'setup') page = guard(route, 'artisan', (x) => html`<${ProfileSetupPage} query=${query} key=${x.id + (query.step || '')} />`);
      else if (!parts[1]) page = guard(route, 'artisan', () => html`<${ArtisanDashboard} />`);
      else page = html`<${NotFound} />`;
      break;
    default: page = html`<${NotFound} />`;
  }
  useEffect(() => { if (path === '/') LOGGING_OUT = false; }, [path]);
  const authLike =['login', 'signup', 'join', 'forgot', 'reset'].includes(p0);
  useEffect(() => {
    const titles = { '': 'Find the right hands for every job', search: 'Find artisans', safety: 'Safety tips', support: 'Support', about: 'About', terms: 'Terms and Conditions', privacy: 'Privacy Policy', 'become-artisan': 'Become an artisan', login: 'Log in', signup: 'Sign up', join: 'Join as an artisan', saved: 'Saved artisans', messages: 'Messages', pro: parts[1] === 'setup' ? 'Edit profile' : 'Artisan dashboard', forgot: 'Forgot password', reset: 'Reset password' };
    let t = titles[p0] || 'Page not found';
    if (p0 === 'artisan') { const a = artisanById(parts[1]); t = a ? a.name + ', ' + artisanTradeName(a) : 'Artisan'; }
    document.title = t + ' | ' + BRAND;
  }, [path]);

  return html`<${Fragment}>
    <a class="skip" href="#main" onClick=${(e) => { e.preventDefault(); document.getElementById('main').focus(); }}>Skip to content</a>
    <${Header} route=${route} />
    <main id="main" tabIndex="-1">${page}</main>
    ${!authLike && html`<${Footer} />`}
    <${Toasts} />
  <//>`;
}

ReactDOM.createRoot(document.getElementById('root')).render(html`<${App} />`);
