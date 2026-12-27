(() => {
  'use strict';
  const template = import('./receipt.mjs?v=20261226a').catch(()=>null);
  const {request} = KabSeason;
  const el = id => document.getElementById(id);
  const event = el('performance');
  const tables = KabParse.defaultTables();
  const zones = [...new Set(tables.map(t => t.bereich))].reverse();
  let receiptURL, zone = null, fixed = true, inventory = null, pending = null, sending = false;
  const message = text => { el('booking-error').textContent = text; };
  const labels = new Map([...event.options].map(opt => [opt.value,opt.text]));
  const date = () => labels.get(event.value);
  const counts = new Map();
  function updateCount(opt, free) {
    const status = free == null ? 'Stand unbekannt' : free ? free+' frei' : 'Ausgebucht';
    opt.text = labels.get(opt.value)+' · '+status;
  }
  async function loadCounts() {
    const queue = [...event.options].filter(opt => opt.value !== event.value && opt.value !== '2026-09-28');
    await Promise.all(Array.from({length:3},async () => {
      while (queue.length) {
        const opt = queue.shift();
        if (opt.value === event.value) continue;
        const token = Symbol();
        counts.set(opt.value,token);
        const data = await request('/tickets',{},opt.value).catch(()=>null);
        if (counts.get(opt.value) === token) updateCount(opt,data?.free);
      }
    }));
  }
  event.querySelector('[value="2026-09-28"]').text += ' · Noch nicht buchbar';
  const post = data => request('/tickets',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  const quantity = el('quantity'), note = el('note');
  const list = id => el(id).value.split(/[,;]+/).map(v=>v.trim()).filter(Boolean);
  // Die Wünsche reisen im Hinweisfeld mit, siehe gaesteliste.js.
  function fullNote() {
    return KabGaesteliste.packNote({zone:fixed && zone,mit:list('with'),nicht:list('without'),bereich:fixed ? '' : el('zone').value,rand:el('edge').checked,verein:el('club').value.trim(),stufenlos:el('step-free').checked},note.value.trim());
  }
  function checkWishes() {
    for (const id of ['with','without']) {
      const names = list(id);
      el(id).setCustomValidity(names.length > 3 ? 'Bitte höchstens drei Namen eintragen.' :
        names.some(v=>!/^\p{L}[\p{L}\p{M} .'’&-]*$/u.test(v)) ? 'Bitte nur Namen eintragen, getrennt durch Kommas.' : '');
    }
    el('club').setCustomValidity(/^[\p{L}\p{M}\p{N} .'’&-]*$/u.test(el('club').value) ? '' : 'Bitte nur Buchstaben, Ziffern und einfache Zeichen verwenden.');
    // Stufenlos ist nur das Parkett. Ein widersprüchlicher Bereich entfällt.
    const free = el('step-free').checked;
    for (const opt of el('zone').options) opt.disabled = free && ['hinten','empore'].includes(opt.value);
    if (el('zone').selectedOptions[0].disabled) el('zone').value = '';
    const high = free && fixed && zone && zone !== 'Parkett';
    el('step-free').setCustomValidity(high ? 'Die '+zone+' ist nur über Stufen erreichbar. Bitte wähle das Parkett.' : '');
    const over = fullNote().length - KabGaesteliste.NOTE_LIMIT;
    note.setCustomValidity(over > 0 ? 'Wünsche und Hinweis sind zusammen '+over+' Zeichen zu lang. Bitte kürzen.' : '');
  }
  // Schritt 1: Termin, Personen und Art. Schritt 2: Bereich. Schritt 3: Namen und E-Mail.
  let started = false, ready = false;
  const senior = () => event.value === '2026-09-28';
  const past = () => started && fixed && !senior() && ['#platz','#angaben'].includes(location.hash);
  function render() {
    const picking = past();
    const count = Number(quantity.value);
    const own = fixed && zone;
    const groupMode = !!inventory?.groups;
    quantity.disabled = note.disabled = sending || !groupMode;
    // Größere Gruppen erst anbieten, wenn der Buchungsdienst sie annimmt.
    for (const opt of quantity.options) opt.hidden = opt.disabled = +opt.value > (inventory?.maxGroup || 8);
    el('total').textContent = (12*count).toFixed(2).replace('.',',')+' €';
    const blocked = senior();
    el('setup').hidden = picking;
    el('pick').hidden = !picking;
    el('cancel-box').hidden = picking;
    document.querySelector('#seat-page .intro-text').hidden = picking;
    const now = location.hash === '#angaben' && ready ? 2 : picking ? 1 : 0;
    for (const bar of document.querySelectorAll('.stepper')) [...bar.children].forEach((item,i)=>{
      item.hidden = i === 1 && !fixed;
      item.classList.toggle('done',i<now);
      if (i === now) item.setAttribute('aria-current','step'); else item.removeAttribute('aria-current');
    });
    el('conditions').hidden = blocked;
    el('mail-field').hidden = blocked;
    el('mail-status').textContent = inventory?.mail ? 'Wir senden dir die Kabäuske-Bestätigung an diese Adresse. In Stoßzeiten kann das bis zu 60 Minuten dauern.' : 'Der E-Mail-Versand ist gerade nicht verbunden. Deine Reservierung funktioniert trotzdem. Bitte speichere die Bestätigung im nächsten Schritt.';
    el('zone-field').hidden = fixed;
    checkWishes();

    el('date-label').textContent = date();
    const participants = count===1 ? '1 Person' : count+' Personen';
    el('summary').textContent = blocked ? 'Seniorenvorstellung · Buchung noch nicht freigeschaltet' :
      participants+' · '+(fixed ? (own || (picking ? 'Bitte Bereich wählen' : 'Bereich im nächsten Schritt')) : 'Platzvergabe durch das Team');
    el('submit-ticket').textContent = blocked ? 'Noch nicht buchbar' : fixed && !picking ? 'Weiter zum Saal →' : 'Weiter zu den Angaben →';
    el('submit-ticket').disabled = blocked || sending || !inventory?.free || inventory.free < count || (picking && !fits()) || (!groupMode && count>1);
    if (!inventory) return;
    el('available').textContent = blocked ? 'Noch nicht buchbar' : inventory.free ? inventory.free + ' von 136 Tickets verfügbar'+(count>inventory.free?' · Bitte Personenzahl reduzieren':'') : 'Ausgebucht';
    el('mini-room').innerHTML = zones.map(name => {
      const free = zoneFree(name), short = free != null && free < count;
      const status = free == null ? '' : free ? free+' frei' : 'Voll';
      const seats = tables.filter(t => t.bereich === name).map(t =>
        `<i data-t="${t.nr}">${KabFurniture.tischSvg({...t,nr:''})}</i>`).join('');
      return `<button type="button" data-zone="${name}" aria-pressed="${zone===name}" aria-label="${name}${status && ', '+status}${short && free ? ', zu wenig für '+count+' Personen' : ''}" ${short || !inventory.free ? 'disabled' : ''}>
        <span class="zone-name">${name}<small class="free-count${free === 0 ? ' full' : ''}">${status}</small></span><span class="zone-tables">${seats}</span></button>`;
    }).join('');
  }
  // Ältere Fassungen des Buchungsdienstes melden keine Zahlen je Bereich.
  const zoneFree = name => inventory.zones?.[name];
  const fits = () => zone && inventory.free >= Number(quantity.value) && !(zoneFree(zone) < Number(quantity.value));
  let revision = 0;
  async function refresh() {
    const r = ++revision;
    const opt = event.selectedOptions[0];
    counts.delete(opt.value);
    inventory = null;
    el('available').textContent = 'Verfügbarkeit wird geprüft …';
    el('mini-room').replaceChildren();
    render();
    try {
      const data = await request('/tickets');
      if (r !== revision) return;
      inventory = data;
      if (opt.value !== '2026-09-28') updateCount(opt,data.free);
      if (!fits()) zone = null;
      render();
    } catch {
      if (r === revision && opt.value !== '2026-09-28') updateCount(opt,null);
      if (r === revision) el('available').textContent = 'Verbindung fehlgeschlagen. Bitte erneut versuchen.';
    }
  }
  // Im Hintergrund nachsehen, ob andere inzwischen gebucht haben. Auswahl, Eingaben und Fokus bleiben erhalten.
  const PAUSE = 30000;
  let lastPoll = Date.now(), lastCounts = Date.now();
  async function poll() {
    // Nach einer Buchung ohne Antwort könnten die belegten Plätze die eigenen sein. Dann nicht eingreifen.
    if (document.hidden || sending || pending) return;
    lastPoll = Date.now();
    const r = revision;
    const data = await request('/tickets').catch(()=>null);
    if (!data || r !== revision || sending || pending) return;
    if (JSON.stringify(data) === JSON.stringify(inventory)) return;
    const count = Number(quantity.value);
    inventory = data;
    if (!senior()) updateCount(event.selectedOptions[0],data.free);
    const lost = zone && !fits() ? zone : null;
    if (lost) zone = null;
    const active = document.activeElement?.closest?.('#mini-room') && document.activeElement.dataset.zone;
    render();
    if (active) el('mini-room').querySelector('[data-zone="'+active+'"]').focus({preventScroll:true});
    const short = data.free < count;
    if (lost && !short) message('Im Bereich „'+lost+'“ sind gerade nicht mehr genug Plätze frei. Bitte wähle neu.');
    else if (short && ready) message('Für diese Vorstellung sind nicht mehr genug Plätze frei. Bitte wähle neu.');
    if (ready && (lost || short)) {ready=false; location.hash=fixed && data.free ? 'platz' : 'buchung';}
  }
  function watch() {
    if (document.hidden) return;
    const now = Date.now();
    if (now-lastPoll >= PAUSE) poll();
    // Die übrigen Termine seltener abfragen, das schont den Buchungsdienst.
    if (now-lastCounts >= 10*PAUSE && !sending) {lastCounts = now; loadCounts();}
  }
  setInterval(watch,5000);
  document.addEventListener('visibilitychange',watch);
  async function checkDeadline() {
    const rules = await template;
    const limit = rules?.deadline(event.value);
    const closed = !limit || Date.now()>limit.until;
    el('code').disabled = el('undo').disabled = closed;
    const text = limit ? 'Stornierung bis 14 Tage vor Beginn · '+limit.label+' (Neuss).'+(closed?' Frist abgelaufen.':'') : 'Stornofrist nicht verfügbar.';
    el('cancel-info').textContent = text;
    el('cancel-state').textContent = text;
  }
  checkDeadline();
  event.onchange = () => {
    checkDeadline();
    zone = null; message(''); refresh();
  };
  quantity.onchange = () => {
    if (inventory && !fits()) zone = null;
    message(''); render();
  };
  el('refresh').onclick = () => { refresh(); loadCounts(); };
  document.querySelectorAll('[name=choice]').forEach(input => input.onchange = () => {
    fixed = input.value === 'fixed'; render();
  });
  el('mini-room').onclick = e => {
    const button = e.target.closest('button');
    if (!button || sending) return;
    zone = button.dataset.zone; message(''); render();
    el('mini-room').querySelector('[aria-pressed=true]').focus({preventScroll:true});
  };
  // Bot-Prüfung (Cloudflare Turnstile). Wird erst bei Schritt 3 geladen und nur, wenn der Buchungsdienst sie verlangt.
  let robot = null, proof = '', loading = null;
  const stillChecking = 'Die Sicherheitsprüfung läuft noch. Bitte warte einen Moment und versuche es dann erneut.';
  function checkHuman() {
    if (!inventory?.captcha || robot !== null || loading) return;
    el('captcha').hidden = false;
    loading = new Promise((done,failed) => {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.onload = done;
      script.onerror = () => { script.remove(); failed(); };
      document.head.append(script);
    }).then(() => {
      robot = turnstile.render('#captcha',{sitekey:inventory.captcha,action:'buchung',language:'de',theme:'light',size:'flexible',
        callback:token=>{
          proof = token;
          if (el('checkout-error').textContent === stillChecking) el('checkout-error').textContent = '';
        }, 'expired-callback':()=>{ proof = ''; }, 'error-callback':()=>{ proof = ''; }});
    }).catch(() => {
      loading = null;
      el('checkout-error').textContent = 'Die Sicherheitsprüfung konnte nicht geladen werden. Bitte Internetverbindung und Werbeblocker prüfen und erneut versuchen.';
    });
  }
  // Jedes Ergebnis gilt nur einmal.
  function renewCheck() { proof = ''; if (robot !== null) turnstile.reset(robot); }
  const checkout=el('checkout-form');
  function page() {
    if (location.hash!=='#angaben') ready=false;
    const details=location.hash==='#angaben' && ready;
    const done=location.hash==='#bestaetigung' && !el('receipt').hidden;
    el('seat-page').hidden=details || done;
    el('checkout').hidden=!details;
    el('success-page').hidden=!done;
    render();
    if (details) checkHuman();
    window.scrollTo(0,0);
  }
  window.addEventListener('hashchange',page);
  window.addEventListener('booking-navigation',page);
  el('back-pick').onclick=()=>{location.hash=fixed?'platz':'buchung';};
  el('back-setup').onclick=()=>{location.hash='buchung';};
  el('again').onclick=()=>{el('receipt').hidden=true;location.hash='buchung';};
  function copyBooker() {
    const first=el('guest-names').querySelector('input');
    if (!first) return;
    first.readOnly=el('same').checked;
    if (first.readOnly) first.value=el('booker').value;
  }
  checkout.addEventListener('input',checkWishes);
  checkout.addEventListener('change',checkWishes);
  el('same').onchange=copyBooker;
  el('booker').oninput=copyBooker;
  el('reserve').onsubmit=e=>{
    e.preventDefault();
    if (el('submit-ticket').disabled) return;
    if (fixed && !past()) {
      started=true;
      message('');
      location.hash='platz';
      page();
      refresh();
      return;
    }
    const previous=new Map([...el('guest-names').querySelectorAll('input')].map(i=>[i.dataset.key,i.value]));
    el('guest-names').replaceChildren();
    for(let i=0;i<Number(quantity.value);i++){
      const label=document.createElement('label'), input=document.createElement('input');
      const key='guest-'+i;
      label.textContent='Gast '+(i+1);
      input.dataset.key=key;
      input.value=previous.get(key)||'';
      input.required=true; input.maxLength=70; input.placeholder='Vor- und Nachname';
      label.append(input);
      el('guest-names').append(label);
    }
    copyBooker();
    el('checkout-date').textContent=date();
    el('checkout-total').textContent=quantity.selectedOptions[0].text+(fixed ? ' · '+zone : '')+' · Eintritt vor Ort '+el('total').textContent;
    el('checkout-deadline').textContent=el('cancel-info').textContent;
    el('checkout-error').textContent='';
    ready=true;
    location.hash='angaben';
    page();
  };
  checkout.onsubmit = async e => {
    e.preventDefault();
    if (el('submit-ticket').disabled) return;
    if (!ready || sending || el('checkout').hidden) return;
    const booker=el('booker').value.trim();
    const names=[...el('guest-names').querySelectorAll('input')].map(i=>i.value.trim());
    if ([booker,...names].some(n=>!n || /^[=+@<>-]/.test(n) || /[<>]/.test(n))) {
      el('checkout-error').textContent='Bitte gib für jede Person einen gültigen Namen ein.';
      return;
    }
    // Für Gästeliste und Tischplan werden beide Namen gebraucht.
    if (names.some(n=>!/\s/.test(n))) {
      el('checkout-error').textContent='Bitte gib für jede Person Vor- und Nachnamen ein.';
      return;
    }
    if (inventory?.captcha && !proof) {
      el('checkout-error').textContent=stillChecking;
      checkHuman();
      return;
    }
    // Einzelne Stühle vergibt das Team. Der Bereich steht im Hinweis und wird vom Dienst geprüft.
    const seats = Array(Number(quantity.value)).fill(null);
    const hint = fullNote();
    const email = el('email').value.trim();
    const signature = JSON.stringify([event.value,seats,hint,email,booker,names]);
    if (pending?.signature !== signature) {
      // Erst der aktualisierte Buchungsdienst nimmt kurze Codes an.
      const rules = inventory?.shortCodes ? await template : null;
      pending = {signature,id:rules ? rules.newCode() : crypto.randomUUID()};
    }
    sending = event.disabled = quantity.disabled = note.disabled = el('refresh').disabled = true;
    document.querySelectorAll('[name=choice]').forEach(input=>input.disabled=true);
    el('submit-ticket').disabled = true;
    checkout.inert=true;
    el('checkout-error').textContent='';
    const info = date()+' · '+el('summary').textContent;
    message('');
    try {
      const result = await post({id:pending.id,email,booker,names,terms:"reservation-only-test",seat:null,seats,note:hint,captcha:proof || undefined});
      el('confirmation').textContent = info;
      el('receipt').hidden = false;
      el('booking-id').textContent = el('code').value = result.id;
      if (receiptURL) URL.revokeObjectURL(receiptURL);
      receiptURL = URL.createObjectURL(new Blob([result.html],{type:'text/html;charset=utf-8'}));
      el('download').href = receiptURL;
      el('delivery').textContent = result.mail === 'queued' ? 'Die Bestätigung geht per E-Mail an '+email+'. In Stoßzeiten kann das bis zu 60 Minuten dauern. Bitte zusätzlich speichern.' :
        result.mail === 'accepted' ? 'Bestätigung an den Versanddienst übergeben.' :
        result.mail === 'duplicate' ? 'Diese Reservierung war bereits gespeichert. Bitte die Bestätigung hier speichern.' :
        'Die E-Mail konnte nicht versendet werden. Bitte die Bestätigung hier speichern.';
      pending = null; zone=null; note.value=''; quantity.value='1';
      checkout.reset();
      el('guest-names').replaceChildren();
      ready=started=false;
      history.replaceState(null,'','#bestaetigung');
      page();
    } catch (err) {
      // Abgelehnte Buchungen sind nicht gespeichert.
      if (['400','403','409','429','502'].includes(err.message)) pending = null;
      if (err.message==='409') {
        message(fixed ? 'Im gewählten Bereich sind nicht mehr genug Plätze frei. Bitte prüfe die Auswahl.' : 'Es sind nicht mehr genug Plätze frei. Bitte prüfe die Auswahl.');
        ready=false; location.hash=fixed?'platz':'buchung';
      } else {
        el('checkout-error').textContent={
          400:'Bitte prüfe die Namen und die E-Mail-Adresse.',
          403:'Die Sicherheitsprüfung ist abgelaufen. Bitte versuche es gleich noch einmal.',
          429:'Über diese E-Mail-Adresse oder diesen Internetanschluss wurden schon sehr viele Plätze reserviert. Bitte versuche es in einer Stunde erneut oder melde dich beim Theaterkreis.',
          502:'Die Sicherheitsprüfung ist gerade nicht erreichbar. Bitte versuche es in einigen Minuten erneut.',
          503:'Gerade kommen sehr viele Reservierungen an. Bitte versuche es in zehn Minuten mit denselben Daten erneut.'
        }[err.message] || 'Keine Bestätigung erhalten. Bitte mit denselben Daten erneut versuchen.';
      }
    } finally {
      renewCheck();
      checkout.inert=false;
      sending = event.disabled = el('refresh').disabled = false;
      document.querySelectorAll('[name=choice]').forEach(input=>input.disabled=false);
      await refresh();
    }
  };
  el('undo').onclick = async () => {
    await checkDeadline();
    if (el('undo').disabled) return;
    const id = (await template)?.readCode(el('code').value);
    if (!id) return message('Bitte den vollständigen Stornocode eintragen.');
    if (!confirm('Alle Plätze dieser Reservierung für '+date()+' stornieren?')) return;
    try {
      await post({id,cancel:true});
      if (id === el('booking-id').textContent) el('receipt').hidden = true;
      el('code').value = '';
      message('Falls der Code zum gewählten Termin passt, wurde die Reservierung aufgehoben.');
      refresh();
    } catch (err) { message({403:'Die Stornofrist ist abgelaufen.',429:'Es wurden zu viele falsche Codes eingegeben. Bitte versuche es in einer Stunde erneut.'}[err.message] || 'Stornierung fehlgeschlagen.'); }
  };

  el('code').onkeydown = e => { if (e.key === 'Enter') {e.preventDefault(); el('undo').click();} };
  refresh();
  loadCounts();
})();
