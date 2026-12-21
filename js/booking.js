(() => {
  'use strict';
  const template = import('./receipt.mjs?v=20261221b').catch(()=>null);
  const {request} = KabSeason;
  const el = id => document.getElementById(id);
  const event = el('performance');
  const tables = KabParse.defaultTables();
  let receiptURL, table = 1, selected = [], fixed = true, inventory = null, pending = null, sending = false;
  let step = 1; // 1 Vorstellung und Plätze, 2 Angaben für die Tischplanung
  const names = []; // Eingaben bleiben erhalten, wenn sich die Personenzahl ändert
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
  function people(count) {
    const holder = el('people');
    while (holder.children.length > count) holder.lastChild.remove();
    while (holder.children.length < count) {
      const i = holder.children.length;
      const row = document.createElement('div');
      row.className = 'person';
      const who = i ? 'Person '+(i+1) : 'Du (Person 1)';
      row.innerHTML = '<strong></strong>'+['Vorname','Nachname'].map(label=>
        '<input type="text" required maxlength="40" autocomplete="off" pattern="\\p{L}[\\p{L}\\p{M} .\'’\\-]*" title="Buchstaben, Leerzeichen, Punkt, Apostroph und Bindestrich" placeholder="'+label+'" aria-label="'+who+', '+label+'">').join('');
      row.firstChild.textContent = who;
      names[i] ||= ['',''];
      row.querySelectorAll('input').forEach((input,n)=>{
        input.value = names[i][n];
        input.oninput = () => { names[i][n] = input.value; };
      });
      holder.append(row);
    }
  }
  const nameList = id => el(id).value.split(/[,;]+/).map(v=>v.trim()).filter(Boolean);
  function checkWishes() {
    for (const id of ['with','without']) {
      const list = nameList(id);
      el(id).setCustomValidity(list.length > 3 ? 'Bitte höchstens drei Namen eintragen.' :
        list.some(v=>v.length > 60 || !/^\p{L}[\p{L}\p{M} .'’&-]*$/u.test(v)) ? 'Bitte nur Namen eintragen, getrennt durch Kommas.' : '');
    }
    el('club').setCustomValidity(/^[\p{L}\p{M}\p{N} .'’&-]*$/u.test(el('club').value) ? '' : 'Bitte nur Buchstaben, Ziffern und einfache Zeichen verwenden.');
    // Stufenlos ist nur das Parkett. Ein widersprüchlicher Bereich entfällt.
    const free = el('step-free').checked;
    for (const opt of el('zone').options) opt.disabled = free && ['hinten','empore'].includes(opt.value);
    if (el('zone').selectedOptions[0].disabled) el('zone').value = '';
    const high = free && fixed && selected.some(key=>Number(key.split('-')[0]) > 5);
    el('step-free').setCustomValidity(high ? 'Mindestens ein gewählter Platz liegt auf einer Empore und ist nur über Stufen erreichbar. Bitte Plätze an Tisch 1 bis 5 wählen.' : '');
  }
  function planning() {
    if (!inventory.details) return {};
    const count = Number(quantity.value);
    const wishes = {stufenlos:el('step-free').checked};
    if (!fixed) Object.assign(wishes,{mit:nameList('with'),nicht:nameList('without'),bereich:el('zone').value,rand:el('edge').checked,verein:el('club').value.trim()});
    return {guests:names.slice(0,count).map(([vorname,nachname])=>({vorname:vorname.trim(),nachname:nachname.trim()})),wishes};
  }
  function clearDetails() {
    names.length = 0;
    el('people').replaceChildren();
    for (const id of ['with','without','club','zone']) el(id).value = '';
    el('edge').checked = el('step-free').checked = false;
  }
  function go(to) {
    step = to; message(''); render();
    el('reserve').scrollIntoView({block:'start'});
    if (to === 2) el('people').querySelector('input').focus({preventScroll:true});
  }
  function render() {
    const count = Number(quantity.value);
    const groupMode = !!inventory?.groups;
    quantity.disabled = note.disabled = sending || !groupMode;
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
    const senior = event.value === '2026-09-28';
    const details = !!inventory?.details && !senior;
    // Während des Neuladens bleibt der zweite Schritt sichtbar.
    if (inventory && !details) step = 1;
    document.querySelector('.book-grid').classList.toggle('entering',step===2);
    el('details').hidden = step !== 2;
    el('details').disabled = step !== 2 || sending;
    el('wishes').hidden = fixed;
    el('name-info').firstChild.textContent = details ? 'Name und Wünsche sieht nur das Team. Deine Buchung gilt 24 Stunden. ' : 'Wir vergeben automatisch einen Testnamen. Deine Buchung gilt 24 Stunden. ';
    if (details) { people(count); checkWishes(); note.placeholder = 'z. B. Geburtstag oder Kinderstuhl'; }
    el('pick').hidden = !fixed || senior;
    const first = details && step === 1;
    el('conditions').hidden = senior || first;
    el('mail-field').hidden = senior || first || !inventory?.mail;
    el('email').disabled = el('mail-field').hidden;
    el('date-label').textContent = date();
    const participants = count===1 ? '1 Person' : count+' Personen';
    el('summary').textContent = senior ? 'Seniorenvorstellung · Buchung noch nicht freigeschaltet' :
      participants+' · '+(fixed ? (selected.map(labelSeat).join(', ') || 'Bitte Platz wählen') : 'Platzvergabe durch das Team');
    el('submit-ticket').textContent = senior ? 'Noch nicht buchbar' : first ? 'Weiter zu den Angaben' : 'Kostenlos reservieren';
    el('submit-ticket').disabled = senior || sending || !inventory?.free || inventory.free < count || (fixed && selected.length !== count) || (!groupMode && (count>1 || note.value.trim()));
    if (!inventory) return;
    el('available').textContent = senior ? 'Noch nicht buchbar' : inventory.free ? inventory.free + ' von 136 Tickets verfügbar'+(count>inventory.free?' · Bitte Personenzahl reduzieren':'') : 'Ausgebucht';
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
  el('reserve').onsubmit = async e => {
    e.preventDefault();
    if (el('submit-ticket').disabled) return;
    if (inventory.details && step === 1) return go(2);
    const seats = fixed ? [...selected] : Array(Number(quantity.value)).fill(null);
    const chosen = seats[0];
    const hint = note.value.trim();
    const email = inventory.mail ? el('email').value.trim() || undefined : undefined;
    const plan = planning();
    const signature = JSON.stringify([event.value,seats,hint,email,plan]);
    if (pending?.signature !== signature) pending = {signature,id:crypto.randomUUID()};
    sending = event.disabled = quantity.disabled = note.disabled = el('refresh').disabled = true;
    document.querySelectorAll('[name=choice]').forEach(input=>input.disabled=true);
    el('submit-ticket').disabled = el('details').disabled = true;
    const info = date()+' · '+el('summary').textContent;
    message('');
    try {
      const result = await post({id:pending.id,email,terms:"reservation-only-test",seat:chosen,seats,note:hint,...plan});
      el('confirmation').textContent = info;
      el('receipt').hidden = false;
      el('booking-id').textContent = el('code').value = result.id;
      if (receiptURL) URL.revokeObjectURL(receiptURL);
      const name = plan.guests ? Object.values(plan.guests[0]).join(' ') : result.html.match(/Testgast [A-F0-9]{8}/)?.[0];
      const receipt = (await template)?.confirmation({id:result.id,seat:chosen,seats,name},event.value);
      receiptURL = URL.createObjectURL(new Blob([receipt?.html ?? result.html],{type:'text/html;charset=utf-8'}));
      el('download').href = receiptURL;
      el('delivery').textContent = result.mail === 'queued' ? 'Bestätigung zum Versand vorgemerkt. Bitte zusätzlich speichern.' :
        result.mail === 'accepted' ? 'Bestätigung an den Versanddienst übergeben.' :
        !email ? 'Bitte die Bestätigung hier speichern.' : 'Bitte die Bestätigung hier speichern. Versand nicht bestätigt.';
      el('email').value = '';
      pending = null; selected=[]; note.value=''; quantity.value='1';
      clearDetails(); step = 1;
      el('receipt').scrollIntoView({block:'nearest'});
    } catch (err) {
      message(err.message === '409' ? 'Dieser Platz oder Termin ist inzwischen ausgebucht. Bitte neu wählen, deine Angaben bleiben erhalten.' :
        err.message === '400' ? 'Der Server hat die Angaben nicht angenommen. Bitte Namen und Wünsche prüfen.' : 'Keine Bestätigung erhalten. Bitte mit denselben Daten erneut versuchen.');
      if (err.message === '409') step = 1;
    } finally {
      sending = event.disabled = el('refresh').disabled = false;
      document.querySelectorAll('[name=choice]').forEach(input=>input.disabled=false);
      await refresh();
    }
  };
  el('undo').onclick = async () => {
    await checkDeadline();
    if (el('undo').disabled) return;
    const id = el('code').value.trim();
    if (!/^[a-f0-9-]{36}$/.test(id)) return message('Bitte den vollständigen Stornocode eintragen.');
    if (!confirm('Alle Plätze dieser Reservierung für '+date()+' stornieren?')) return;
    try {
      await post({id,cancel:true});
      if (id === el('booking-id').textContent) el('receipt').hidden = true;
      el('code').value = '';
      message('Falls der Code zum gewählten Termin passt, wurde die Reservierung aufgehoben.');
      refresh();
    } catch (err) { message(err.message==='403'?'Die Stornofrist ist abgelaufen.':'Stornierung fehlgeschlagen.'); }
  };

  el('back').onclick = () => go(1);
  el('details').addEventListener('input',checkWishes);
  el('details').addEventListener('change',checkWishes);
  el('code').onkeydown = e => { if (e.key === 'Enter') {e.preventDefault(); el('undo').click();} };
  refresh();
  loadCounts();
})();
