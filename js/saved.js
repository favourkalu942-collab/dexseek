/* Customer: saved artisans */
function SavedPage() {
  const s = useStore(); const u = currentUser(s);
  const list = u.saved.map(id => artisanById(id, s)).filter(a => a && a.published);
  return html`<section class="section-sm"><div class="container">
    <${DashTitle} title="Saved artisans" sub=${list.length ? `${list.length} artisan${list.length === 1 ? '' : 's'} saved. Tap the heart on a card to remove one.` : 'Artisans you save will appear here.'} actions=${html`<${LinkBtn} to="/search" icon="search" kind="outline">Find artisans<//>`} />
    ${list.length === 0 ? html`<div class="card"><${Empty} icon="heart" title="No saved artisans yet" text="Tap the heart on any artisan to save them for later." action=${html`<${LinkBtn} to="/search">Browse artisans<//>`} /></div>`
      : html`<div class="art-grid">${list.map(a => html`<${ArtisanCard} key=${a.id} a=${a} />`)}</div>`}
  </div></section>`;
}
