/* In-app messaging between customers and artisans */
function MessagesPage({ convId }) {
  const s = useStore();
  const typing = useLive();
  const u = currentUser(s);
  const [q, setQ] = useState('');
  const [text, setText] = useState('');
  const [att, setAtt] = useState(null);
  const [contact, setContact] = useState(null);
  const endRef = useRef();
  const fileRef = useRef();
  const role = u.role === 'artisan' ? 'artisan' : 'customer';
  const convs = myConversations(u, s);
  const conv = convs.find(c => c.id === convId);
  const other = (c) => {
    if (role === 'artisan') { const x = userById(c.customerId, s); return { name: x?.name || 'Customer', avatar: x?.avatar, sub: 'Customer', sample: x?.sample }; }
    const a = artisanById(c.artisanId, s); return { name: a?.name || 'Artisan', avatar: a?.avatar, sub: a ? artisanTradeName(a) + ' · ' + a.area : '', a, sample: a && !a.ownerUserId };
  };
  const filtered = convs.filter(c => !q || other(c).name.toLowerCase().includes(q.toLowerCase()));

  useEffect(() => { if (conv) API.markConvRead(conv.id); }, [convId, conv?.messages.length]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [convId, conv?.messages.length, typing[convId]]);
  useEffect(() => { setText(''); setAtt(null); }, [convId]);
  if (convId && !conv) return html`<${NotFound} text="This conversation doesn’t exist or isn’t yours." />`;

  const send = (e) => {
    e && e.preventDefault();
    if (!text.trim() && !att) { toast('Type a message or attach a photo', 'error'); return; }
    if (text.length > 2000) { toast('Message is too long (max 2,000 characters)', 'error'); return; }
    API.sendMessage(conv.id, text.trim(), att);
    setText(''); setAtt(null);
  };
  const pick = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    if (f.type.startsWith('image/')) { try { setAtt({ type: 'image', src: await fileToDataUrl(f, 700), name: f.name }); } catch (x) { toast(x.message, 'error'); } }
    else if (f.size > 5 * 1024 * 1024) toast('Files must be under 5MB', 'error');
    else setAtt({ type: 'file', name: f.name, size: f.size });
    e.target.value = '';
  };
  const o = conv && other(conv);
  const side = role;

  return html`<section class="section-sm"><div class="container">
    <${DashTitle} title="Messages" sub=${role === 'artisan' ? 'Messages from customers who found you on DexSeek.' : 'Your conversations with artisans. Agree the job and price here so you have a written record.'} />
    <div class=${'chat' + (conv ? ' has-active' : '')}>
      <div class="chat-list">
        <div class="cl-search"><div class="input-icon"><${Icon} name="search" /><input class="input" value=${q} onInput=${(e) => setQ(e.target.value)} placeholder="Search conversations" aria-label="Search conversations" /></div></div>
        ${filtered.length === 0 ? html`<${Empty} icon="message" title=${q ? 'No matches' : 'No conversations yet'} text=${role === 'artisan' ? 'When customers message you, they’ll appear here.' : 'Open an artisan’s profile and tap Message to start.'} action=${role !== 'artisan' && !q && html`<${LinkBtn} to="/search" size="sm">Find artisans<//>`} />` :
        filtered.map(c => { const x = other(c); const l = last(c); const unread = c.unread?.[side] || 0; return html`<div key=${c.id} class=${'conv' + (c.id === convId ? ' on' : '')} onClick=${() => navigate('/messages/' + c.id)} role="button" tabIndex="0" onKeyDown=${(e) => e.key === 'Enter' && navigate('/messages/' + c.id)}>
          <${Avatar} src=${x.avatar} name=${x.name} size=${44} />
          <div class="grow" style=${{ minWidth: 0 }}><div class="row between"><b class="truncate">${x.name}</b><span class="xs muted nowrap">${l ? timeAgo(l.at) : ''}</span></div>
            <div class="row between"><span class=${'small truncate ' + (unread ? 'bold' : 'muted')}>${typing[c.id] ? 'typing…' : l ? (l.from === side ? 'You: ' : '') + (l.text || (l.attachment ? 'Photo or file' : '')) : 'No messages yet'}</span>${unread > 0 && html`<span class="c-unread">${unread}</span>`}</div></div>
        </div>`; })}
      </div>
      <div class="thread">
        ${!conv ? html`<div style=${{ display: 'grid', placeItems: 'center', height: '100%' }}><${Empty} icon="message" title="Select a conversation" text="Choose a conversation from the list to read and reply." /></div>` : html`
          <div class="thread-head">
            <button class="icon-btn" onClick=${() => navigate('/messages')} aria-label="Back to conversations"><${Icon} name="arrowLeft" /></button>
            <${Avatar} src=${o.avatar} name=${o.name} size=${40} />
            <div class="grow" style=${{ minWidth: 0 }}><div class="bold truncate">${o.a ? html`<a href=${'#/artisan/' + o.a.id} style=${{ color: 'var(--text)' }}>${o.name}</a>` : o.name}</div><div class="xs muted truncate">${typing[conv.id] ? html`<span style=${{ color: 'var(--blue)' }}>typing…</span>` : o.sub}</div></div>
            ${o.a && html`<button class="icon-btn" onClick=${() => { API.trackContact(o.a.id, 'call'); setContact('call'); }} aria-label=${'Call ' + o.name}><${Icon} name="phone" /></button>
              <button class="icon-btn" onClick=${() => { API.trackContact(o.a.id, 'whatsapp'); setContact('whatsapp'); }} aria-label=${'WhatsApp ' + o.name}><${Icon} name="whatsapp" /></button>`}
          </div>
          ${o.sample && html`<div class="thread-req"><${Icon} name="info" size=${16} /><span class="grow">${role === 'artisan' ? 'This is a sample customer.' : 'This is a sample artisan.'} Replies are simulated in this prototype.</span></div>`}
          <div class="msgs" aria-live="polite">
            ${conv.messages.length === 0 && html`<div class="center muted small" style=${{ margin: 'auto', maxWidth: 360 }}>Say hello and describe the job: what you need, your area and when. Photos help.</div>`}
            ${conv.messages.map(m => html`<div key=${m.id} class=${'msg ' + (m.from === side ? 'me' : 'them')}>
              ${m.attachment?.type === 'image' && html`<img src=${m.attachment.src} alt=${m.attachment.name || 'Photo'} />`}
              ${m.attachment?.type === 'file' && html`<div class="file"><${Icon} name="file" size=${18} />${m.attachment.name}</div>`}
              ${m.text && html`<div style=${{ whiteSpace: 'pre-wrap' }}>${m.text}</div>`}<time>${fmtTime(m.at)}</time></div>`)}
            ${typing[conv.id] && html`<div class="typing"><i></i><i></i><i></i></div>`}
            <div ref=${endRef}></div>
          </div>
          ${att && html`<div class="pending-attach">${att.type === 'image' ? html`<img src=${att.src} alt="" />` : html`<${Icon} name="file" />`}<span class="truncate grow">${att.name}</span><button class="link-btn small" onClick=${() => setAtt(null)}>Remove</button></div>`}
          <form class="composer" onSubmit=${send}>
            <input ref=${fileRef} type="file" hidden onChange=${pick} accept="image/*,.pdf" />
            <button type="button" class="icon-btn" onClick=${() => fileRef.current.click()} aria-label="Attach a photo or file"><${Icon} name="clip" /></button>
            <textarea rows="1" value=${text} onInput=${(e) => setText(e.target.value)} onKeyDown=${(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} placeholder="Type a message…" aria-label="Message"></textarea>
            <button type="submit" class="btn btn-primary" aria-label="Send"><${Icon} name="send" /><span class="hide-sm">Send</span></button>
          </form>`}
      </div>
    </div>
    ${contact && o?.a && html`<${ContactModal} a=${o.a} kind=${contact} onClose=${() => setContact(null)} />`}
  </div></section>`;
}
