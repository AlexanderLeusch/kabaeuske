(() => {
  'use strict';
  const template = import('./receipt.mjs?v=20261222g').catch(()=>null);
  const {request} = KabSeason;
  const el = id => document.getElementById(id);
  const event = el('performance');
  const tables = KabParse.defaultTables();
  let receiptURL, table = 1, selected = [], fixed = true, inventory = null, pending = null, sending = false;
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
  const labelSeat = key => 'Tisch '+key.split('-')[0]+' · Platz '+key.split('-')[1];
  const list = id => el(id).value.split(/[,;]+/).map(v=>v.trim()).filter(Boolean);
  // Die Wünsche reisen im Hinweisfeld mit, siehe gaesteliste.js.
  function fullNote() {
    const seating = fixed ? {} : {mit:list('with'),nicht:list('without'),bereich:el('zone').value,rand:el('edge').checked,verein:el('club').value.trim()};
    return KabGaesteliste.packNote({...seating,stufenlos:el('step-free').checked},note.value.trim());
  }
  function checkWishes() {
    for (const id of ['with','without']) {
      const names = fixed ? [] : list(id);
      el(id).setCustomValidity(names.length > 3 ? 'Bitte höchstens drei Namen eintragen.' :
        names.some(v=>!/^\p{L}[\p{L}\p{M} .'’&-]*$/u.test(v)) ? 'Bitte nur Namen eintragen, getrennt durch Kommas.' : '');
    }
    el('club').setCustomValidity(fixed || /^[\p{L}\p{M}\p{N} .'’&-]*$/u.test(el('club').value) ? '' : 'Bitte nur Buchstaben, Ziffern und einfache Zeichen verwenden.');
    // Stufenlos ist nur das Parkett. Ein widersprüchlicher Bereich entfällt.
    const free = el('step-free').checked;
    for (const opt of el('zone').options) opt.disabled = free && ['hinten','empore'].includes(opt.value);
    if (el('zone').selectedOptions[0].disabled) el('zone').value = '';
    const high = free && fixed && selected.some(key=>Number(key.split('-')[0]) > 5);
    el('step-free').setCustomValidity(high ? 'Mindestens ein gewählter Platz liegt auf einer Empore und ist nur über Stufen erreichbar. Bitte wähle Plätze an Tisch 1 bis 5.' : '');
    const over = fullNote().length - KabGaesteliste.NOTE_LIMIT;
    note.setCustomValidity(over > 0 ? 'Wünsche und Hinweis sind zusammen '+over+' Zeichen zu lang. Bitte kürzen.' : '');
  }
  // Schritt 1: Termin, Personen und Art. Schritt 2: Platzwahl. Schritt 3: Namen und E-Mail.
  let started = false, ready = false;
  const senior = () => event.value === '2026-09-28';
  const past = () => started && fixed && !senior() && ['#platz','#angaben'].includes(location.hash);
  function render() {
    const picking = past();
    const count = Number(quantity.value);
    const groupMode = !!inventory?.groups;
    quantity.disabled = note.disabled = sending || !groupMode;
    // Größere Gruppen erst anbieten, wenn der Buchungsdienst sie annimmt.
    for (const opt of quantity.options) opt.hidden = opt.disabled = +opt.value > (inventory?.maxGroup || 8);
    el('total').textContent = (12*count).toFixed(2).replace('.',',')+' €';
    el('selection').textContent = count>1 ? selected.length+' von '+count+' Plätzen ausgewählt. ' : '';
    selected.forEach(key=>{
      const remove=document.createElement('button');
      remove.type='button';
      remove.textContent=labelSeat(key)+' ×';
      remove.setAttribute('aria-label',labelSeat(key)+' entfernen');
      remove.onclick=()=>{ if (!sending) { selected=selected.filter(v=>v!==key); render(); } };
      el('selection').append(remove);
    });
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
    el('mail-status').textContent = inventory?.mail ? 'Wir senden dir die Kabäuske-Bestätigung an diese Adresse.' : 'Der E-Mail-Versand ist gerade nicht verbunden. Deine Reservierung funktioniert trotzdem. Bitte speichere die Bestätigung im nächsten Schritt.';
    el('wishes').hidden = fixed;
    checkWishes();

    el('date-label').textContent = date();
    const participants = count===1 ? '1 Person' : count+' Personen';
    el('summary').textContent = blocked ? 'Seniorenvorstellung · Buchung noch nicht freigeschaltet' :
      participants+' · '+(fixed ? (selected.map(labelSeat).join(', ') || (picking ? 'Bitte Platz wählen' : 'Platzwahl im nächsten Schritt')) : 'Platzvergabe durch das Team');
    el('submit-ticket').textContent = blocked ? 'Noch nicht buchbar' : fixed && !picking ? 'Weiter zur Platzwahl →' : 'Weiter zu den Angaben →';
    el('submit-ticket').disabled = blocked || sending || !inventory?.free || inventory.free < count || (picking && selected.length !== count) || (!groupMode && count>1);
    if (!inventory) return;
    el('available').textContent = blocked ? 'Noch nicht buchbar' : inventory.free ? inventory.free + ' von 136 Tickets verfügbar'+(count>inventory.free?' · Bitte Personenzahl reduzieren':'') : 'Ausgebucht';
    const rows = [...new Set(tables.map(t => t.bereich))].reverse();
    const countLabel = n => `<small class="free-count${n ? '' : ' full'}">${n ? n+' frei' : 'Voll'}</small>`;
    el('mini-room').innerHTML = rows.map(zone => {
      let zoneFree = 0;
      const buttons = tables.filter(t => t.bereich === zone).map(t => {
        const occupied = new Set();
        for (let n=1; n<=t.cap; n++) if (unavailable(t.nr,n)) occupied.add(n);
        const free = t.cap - occupied.size;
        zoneFree += free;
        return `<button aria-label="Tisch ${t.nr}, ${free} frei" data-t="${t.nr}" aria-pressed="${table===t.nr}" ${free?'':'disabled'}>
          ${KabFurniture.tischSvg(t,occupied,true)}${countLabel(free)}
        </button>`;
      }).join('');
      return `<div><span>${zone}${countLabel(zoneFree)}</span>${buttons}</div>`;
    }).join('');
    el('seat-heading').textContent = 'Tisch ' + table + ' · Platz wählen';
    const cap = tables[table-1].cap;
    const chairs = Array.from({length:cap},(_,i) => {
      const n = i+1, full = unavailable(table,n);
      const status = full ? 'Belegt' : 'Verfügbar';
      return `<button aria-label="Platz ${n}, ${status}" data-seat="${n}" aria-pressed="${selected.includes(table+'-'+n)}" ${full?'disabled':''}>
        <span class="chair-icon"><svg viewBox="0 0 30 34" aria-hidden="true"><use href="#wood-chair" x="15" y="1"/></svg><b>${n}</b></span>
        <span class="chair-status">${status}</span>
      </button>`;
    });
    el('chairs').innerHTML = '<div>'+chairs.slice(0,3).join('')+'</div><div>'+chairs[3]+'<strong>'+KabFurniture.tischSvg({nr:table,cap:0})+'</strong>'+(cap===8?chairs[4]:'<span></span>')+'</div><div>'+chairs.slice(-3).join('')+'</div>';
  }
  function unavailable(nr,n) {
    return !inventory.free || inventory.taken.includes(nr+'-'+n);
  }
  let revision = 0;
  async function refresh() {
    const r = ++revision;
    const opt = event.selectedOptions[0];
    counts.delete(opt.value);
    inventory = null;
    el('available').textContent = 'Verfügbarkeit wird geprüft …';
    el('chairs').replaceChildren();
    el('mini-room').replaceChildren();
    render();
    try {
      const data = await request('/tickets');
      if (r !== revision) return;
      inventory = data;
      if (opt.value !== '2026-09-28') updateCount(opt,data.free);
      selected = selected.filter(key=>!data.taken.includes(key));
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
    // Nach einer Buchung ohne Antwort könnte der belegte Platz der eigene sein. Dann nicht eingreifen.
    if (document.hidden || sending || pending) return;
    lastPoll = Date.now();
    const r = revision;
    const data = await request('/tickets').catch(()=>null);
    if (!data || r !== revision || sending || pending) return;
    if (JSON.stringify(data) === JSON.stringify(inventory)) return;
    const lost = selected.filter(key=>data.taken.includes(key));
    const count = Number(quantity.value);
    inventory = data;
    if (!senior()) updateCount(event.selectedOptions[0],data.free);
    selected = selected.filter(key=>!lost.includes(key));
    const active = document.activeElement, {t,seat} = active?.dataset || {};
    const area = active?.closest?.('#mini-room, #chairs')?.id;
    render();
    if (area) el(area).querySelector(t ? '[data-t="'+t+'"]' : '[data-seat="'+seat+'"]')?.focus({preventScroll:true});
    const short = data.free < count;
    if (lost.length) message(lost.map(labelSeat).join(', ')+(lost.length>1?' wurden':' wurde')+' gerade von jemand anderem gebucht. Bitte wähle neu.');
    else if (short && ready) message('Für diese Vorstellung sind nicht mehr genug Plätze frei. Bitte wähle neu.');
    if (ready && (lost.length || short)) {ready=false; location.hash=fixed && data.free ? 'platz' : 'buchung';}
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
    selected = []; table = 1; message(''); refresh();
  };
  quantity.onchange = () => {
    selected = selected.slice(0,Number(quantity.value));
    message(''); render();
  };
  el('refresh').onclick = () => { refresh(); loadCounts(); };
  document.querySelectorAll('[name=choice]').forEach(input => input.onchange = () => {
    fixed = input.value === 'fixed'; render();
  });
  el('mini-room').onclick = e => {
    if (!e.target.dataset.t) return;
    if (sending) return;
    table = Number(e.target.dataset.t); if (+quantity.value===1) selected=[]; render();
    el('mini-room').querySelector('[aria-pressed=true]').focus({preventScroll:true});
  };
  el('chairs').onclick = e => {
    if (!e.target.dataset.seat) return;
    if (sending) return;
    const key = table+'-'+e.target.dataset.seat;
    message('');
    if (selected.includes(key)) selected=selected.filter(v=>v!==key);
    else if (+quantity.value===1) selected=[key];
    else if (selected.length < Number(quantity.value)) selected.push(key);
    else return message('Bitte zuerst einen gewählten Platz abwählen oder die Personenzahl erhöhen.');
    render();
    el('chairs').querySelector('[data-seat="'+e.target.dataset.seat+'"]').focus({preventScroll:true});
  };
  const checkout=el('checkout-form');
  function page() {
    if (location.hash!=='#angaben') ready=false;
    const details=location.hash==='#angaben' && ready;
    const done=location.hash==='#bestaetigung' && !el('receipt').hidden;
    el('seat-page').hidden=details || done;
    el('checkout').hidden=!details;
    el('success-page').hidden=!done;
    render();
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
      const key=fixed ? selected[i] : 'guest-'+i;
      label.textContent=fixed ? labelSeat(key) : 'Gast '+(i+1)+' · spätere Zuteilung';
      input.dataset.key=key;
      input.value=previous.get(key)||'';
      input.required=true; input.maxLength=70; input.placeholder='Vor- und Nachname';
      label.append(input);
      el('guest-names').append(label);
    }
    copyBooker();
    el('checkout-date').textContent=date();
    el('checkout-total').textContent=quantity.selectedOptions[0].text+' · Eintritt vor Ort '+el('total').textContent;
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
    const seats = fixed ? [...selected] : Array(Number(quantity.value)).fill(null);
    const chosen = seats[0];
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
      const result = await post({id:pending.id,email,booker,names,terms:"reservation-only-test",seat:chosen,seats,note:hint});
      el('confirmation').textContent = info;
      el('receipt').hidden = false;
      el('booking-id').textContent = el('code').value = result.id;
      if (receiptURL) URL.revokeObjectURL(receiptURL);
      receiptURL = URL.createObjectURL(new Blob([result.html],{type:'text/html;charset=utf-8'}));
      el('download').href = receiptURL;
      el('delivery').textContent = result.mail === 'queued' ? 'Die Bestätigung geht per E-Mail an '+email+'. Bitte zusätzlich speichern.' :
        result.mail === 'accepted' ? 'Bestätigung an den Versanddienst übergeben.' :
        result.mail === 'duplicate' ? 'Diese Reservierung war bereits gespeichert. Bitte die Bestätigung hier speichern.' :
        'Die E-Mail konnte nicht versendet werden. Bitte die Bestätigung hier speichern.';
      pending = null; selected=[]; note.value=''; quantity.value='1';
      checkout.reset();
      el('guest-names').replaceChildren();
      ready=started=false;
      history.replaceState(null,'','#bestaetigung');
      page();
    } catch (err) {
      // Abgelehnte Buchungen sind nicht gespeichert.
      if (['400','409'].includes(err.message)) pending = null;
      if (err.message==='409') {
        message('Die gewählten Plätze sind nicht mehr gemeinsam verfügbar. Bitte prüfe die Auswahl.');
        ready=false; location.hash=fixed?'platz':'buchung';
      } else {
        el('checkout-error').textContent=err.message==='400'?'Bitte prüfe die Namen und die E-Mail-Adresse.':'Keine Bestätigung erhalten. Bitte mit denselben Daten erneut versuchen.';
      }
    } finally {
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
    } catch (err) { message(err.message==='403'?'Die Stornofrist ist abgelaufen.':'Stornierung fehlgeschlagen.'); }
  };

  el('code').onkeydown = e => { if (e.key === 'Enter') {e.preventDefault(); el('undo').click();} };
  refresh();
  loadCounts();
})();
