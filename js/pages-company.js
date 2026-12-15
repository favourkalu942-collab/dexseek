/* Company pages: About, Terms and Conditions, Privacy Policy */
const UPDATED = '8 November 2026';

function AboutPage() {
  const s = useStore();
  const all = visibleArtisans(s);
  const rated = all.map(a => artisanStats(a, s)).filter(x => x.count);
  const avg = rated.length ? (rated.reduce((t, x) => t + x.rating, 0) / rated.length).toFixed(1) : '—';
  const verified = all.filter(a => a.verification === 'verified').length;
  return html`<div>
    <section class="cat-hero"><img src=${photo(D.IMG.support, 1600)} alt="" /><div class="container">
      <${Breadcrumbs} items=${[{ label: 'Home', to: '/' }, { label: 'About' }]} />
      <h1>About ${BRAND}</h1><p>We help people find skilled tradespeople they can trust, and help good artisans get found.</p>
    </div></section>

    <section class="section"><div class="container grid g2" style=${{ alignItems: 'center' }}>
      <div>
        <span class="eyebrow">Our vision</span>
        <h2>Every skilled hand, easy to find and easy to trust</h2>
        <p class="muted">Finding a good plumber, electrician, stylist or tailor still depends mostly on word of mouth. Great artisans struggle to reach new customers, and customers struggle to know who to trust.</p>
        <p class="muted">${BRAND} puts the facts in one place: photos of real work, honest reviews, optional starting prices and an optional ID check. Then we step aside. You contact the artisan directly by call, WhatsApp or message, and agree the job and price directly. No middleman and no commission.</p>
        <p class="muted mb0">We’re open to everyone and growing one city at a time, so each new city gets a solid base of artisans before we launch.</p>
      </div>
      <img src=${photo(D.IMG.ctaArtisan, 900)} alt="Two smiling women builders in hard hats" loading="lazy" style=${{ borderRadius: 'var(--radius)', width: '100%', aspectRatio: '4/3', objectFit: 'cover' }} />
    </div></section>

    <section class="section-sm" style=${{ background: '#fff', borderBlock: '1px solid var(--line)' }}><div class="container">
      <div class="section-head"><div><span class="eyebrow">Why people use ${BRAND}</span><h2>Simple, direct and honest</h2></div></div>
      <div class="grid g3">
        ${[
          ['image', 'See the work first', 'Every profile shows photos of past jobs, so you can judge quality before you call.'],
          ['star', 'Real feedback', 'Read reviews from other customers, and leave your own after the job.'],
          ['phone', 'Talk to them directly', 'Call, WhatsApp or message the artisan. No booking forms and no waiting for a middleman.'],
          ['wallet', 'No fees, no commission', 'Customers use it for free. Artisans keep everything they earn and are paid directly.'],
          ['checkCircle', 'Clear about checks', 'A green Verified tick means we checked that artisan’s ID. It’s optional, and we say so.'],
          ['pin', 'Local by design', 'Search by the area you live in, with prices in naira and the languages people actually speak.'],
        ].map(([i, t, d]) => html`<div key=${t} class="card card-pad"><div class="step-num"><${Icon} name=${i} /></div><h3>${t}</h3><p class="muted mb0">${d}</p></div>`)}
      </div>
    </div></section>

    <section class="section-sm"><div class="container">
      <div class="row between" style=${{ flexWrap: 'wrap', gap: 10 }}><h2 class="mb0">${BRAND} in numbers</h2><${SampleTag} text="Sample data" /></div>
      <p class="small muted">These figures come from the sample artisans and reviews in this prototype, not from real users.</p>
      <div class="kpis mt16">
        <${Kpi} icon="users" value=${all.length} label="Artisans listed" />
        <${Kpi} icon="grid" tone="navy" value=${D.CATEGORIES.length} label="Trades" />
        <${Kpi} icon="checkCircle" tone="green" value=${verified} label="Verified artisans" />
        <${Kpi} icon="star" tone="amber" value=${avg + '★'} label="Average rating" />
      </div>
    </div></section>

    <section class="section-sm"><div class="container"><div class="card card-pad center" style=${{ padding: 36 }}>
      <h2>Ready to get started?</h2>
      <p class="muted" style=${{ maxWidth: 520, margin: '0 auto 20px' }}>Find the right artisan for your next job, or create a free profile and let customers find you.</p>
      <div class="row-wrap" style=${{ justifyContent: 'center' }}><${LinkBtn} to="/search" size="lg" icon="search">Find an artisan<//><${LinkBtn} to="/become-artisan" size="lg" kind="outline" icon="briefcase">Join as an artisan<//></div>
      <p class="small muted mt24 mb0">Questions? Email <a href="mailto:hello@dexseek.ng">hello@dexseek.ng</a> or visit <a href="#/support">Support</a>.</p>
    </div></div></section>
  </div>`;
}

function LegalShell({ title, children }) {
  return html`<div>
    <${PageHead} crumbs=${[{ label: 'Home', to: '/' }, { label: title }]} title=${title} sub=${'Last updated ' + UPDATED} />
    <section class="section-sm"><div class="container"><div class="card card-pad prose" style=${{ maxWidth: 860 }}>
      <div class="notice warn mb16"><${Icon} name="info" /><span>This is a draft for the ${BRAND} prototype. Have a lawyer review it before real users sign up.</span></div>
      ${children}
      <hr class="divider" />
      <div class="row-wrap"><a href="#/terms">Terms and Conditions</a><span class="muted">·</span><a href="#/privacy">Privacy Policy</a><span class="muted">·</span><a href="#/support">Support</a></div>
    </div></div></section>
  </div>`;
}

function TermsPage() {
  return html`<${LegalShell} title="Terms and Conditions">
    <p>These terms apply when you use ${BRAND}, as a customer or as an artisan. By creating an account or using the site, you agree to them.</p>
    <h2>1. What ${BRAND} is</h2>
    <p>${BRAND} is a directory that helps customers find independent artisans and contact them directly. Artisans are not our employees or agents. Any agreement for work is made directly between the customer and the artisan.</p>
    <h2>2. No bookings or payments</h2>
    <p>${BRAND} does not take bookings, hold money or process payments. Customers pay artisans directly. We are not responsible for payments made between users. Read our <a href="#/safety">safety tips</a> before paying for any job.</p>
    <h2>3. Prices</h2>
    <p>Prices are optional. A profile shows “Price on request” unless the artisan chooses to display a starting price. The final price must be agreed directly between the customer and the artisan before work starts.</p>
    <h2>4. The Verified tick</h2>
    <p>A green Verified tick means we checked an ID document the artisan submitted. The check is optional. It is not a guarantee of an artisan’s skill, qualifications, conduct or the quality of their work.</p>
    <h2>5. Artisan profiles</h2>
    <p>Artisans must give accurate information about themselves, their services, prices and work. Photos must show the artisan’s own work. We may hide or remove profiles that are false, misleading or reported for misconduct.</p>
    <h2>6. Reviews</h2>
    <p>Reviews must describe a genuine experience with the artisan. Do not post fake, abusive or paid reviews. Artisans may reply publicly. We may remove reviews that break these terms.</p>
    <h2>7. Messages and conduct</h2>
    <p>Be respectful. Do not harass other users, send spam, ask for payment for services you don’t intend to provide, or use ${BRAND} for anything unlawful. We may suspend accounts that break these rules.</p>
    <h2>8. Our responsibility</h2>
    <p>As far as Nigerian law allows, ${BRAND} is not liable for the work artisans do, for disputes between users, or for loss arising from agreements made between them. If something goes wrong, <a href="#/support?topic=report">report it</a> and we will look into it.</p>
    <h2>9. Changes</h2>
    <p>We may update these terms. If we make important changes, we will tell users on the site. Continuing to use ${BRAND} means you accept the updated terms.</p>
    <h2>10. Contact</h2>
    <p>Questions about these terms? Email <a href="mailto:hello@dexseek.ng">hello@dexseek.ng</a>.</p>
  <//>`;
}

function PrivacyPage() {
  return html`<${LegalShell} title="Privacy Policy">
    <p>This policy explains what personal information ${BRAND} collects, why, and what control you have over it. We aim to follow the Nigeria Data Protection Act 2023.</p>
    <h2>1. What we collect</h2>
    <ul>
      <li><b>Account details:</b> your name, email address, phone number and password.</li>
      <li><b>Artisan profiles:</b> business name, trade, areas served, bio, services, prices, photos, phone and WhatsApp numbers and working hours.</li>
      <li><b>ID documents:</b> if an artisan chooses to get verified, the ID they upload.</li>
      <li><b>Activity:</b> messages, reviews, saved artisans and reports you send.</li>
      <li><b>Usage:</b> profile views and taps on Call, WhatsApp and Message buttons.</li>
    </ul>
    <h2>2. How we use it</h2>
    <p>To run the directory, let customers and artisans contact each other, show artisans how their profile is performing, check IDs, deal with reports and keep the service safe.</p>
    <h2>3. What other people can see</h2>
    <p>An artisan’s profile, including their phone and WhatsApp numbers, is public. Reviews show the reviewer’s name. Customers’ phone numbers and email addresses are not shown on the site. ID documents are never shown publicly.</p>
    <h2>4. Sharing</h2>
    <p>We do not sell personal information. We only share it with service providers who help us run ${BRAND}, or when the law requires it.</p>
    <h2>5. How long we keep it</h2>
    <p>We keep your information while your account is open. After you close it, we delete it within a reasonable time unless we need to keep some of it for legal reasons. We delete ID images once the check is finished.</p>
    <h2>6. Your rights</h2>
    <p>You can ask to see, correct or delete your personal information, or object to how we use it. Email <a href="mailto:hello@dexseek.ng">hello@dexseek.ng</a> and we will respond.</p>
    <h2>7. This prototype</h2>
    <p>In this prototype, everything is stored only in your own browser and is never sent to a server. ID photos are not stored at all. Use <a href="#/support">Support → Reset demo data</a> to clear it.</p>
    <h2>8. Contact</h2>
    <p>Questions about privacy? Email <a href="mailto:hello@dexseek.ng">hello@dexseek.ng</a>.</p>
  <//>`;
}
