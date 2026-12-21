(() => {
  'use strict';
  const {request} = KabSeason;
  const el = id => document.getElementById(id);
  const event = el('performance');
  const tables = KabParse.defaultTables();
  let receiptURL, table = 1, seat = null, fixed = true, inventory = null, pending = null, sending = false;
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
  function render() {
    const senior = event.value === '2026-09-28';
    el('pick').hidden = !fixed || senior;
    el('conditions').hidden = senior;
    el('mail-field').hidden = senior || !inventory?.mail;
    el('email').required = !el('mail-field').hidden;
    el('date-label').textContent = date();
    el('summary').textContent = senior ? 'Seniorenvorstellung · Buchung noch nicht freigeschaltet' : fixed ? 'Tisch ' + table + ' · ' + (seat ? 'Platz ' + seat : 'Bitte Platz wählen') : '1 Reservierung · Platz wird später zugeteilt';
    el('submit-ticket').textContent = senior ? 'Noch nicht buchbar' : 'Kostenlos reservieren';
    el('submit-ticket').disabled = senior || sending || !inventory?.free || (fixed && !seat);
    if (!inventory) return;
    el('available').textContent = senior ? 'Noch nicht buchbar' : inventory.free ? inventory.free + ' von 136 Tickets verfügbar' : 'Ausgebucht';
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
      return `<button aria-label="Platz ${n}, ${status}" data-seat="${n}" aria-pressed="${seat===n}" ${full?'disabled':''}>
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
      if (data.taken.includes(table+'-'+seat)) seat = null;
      render();
    } catch {
      if (r === revision && opt.value !== '2026-09-28') updateCount(opt,null);
      if (r === revision) el('available').textContent = 'Verbindung fehlgeschlagen. Bitte erneut versuchen.';
    }
  }
  event.onchange = () => {
    seat = null; table = 1; message(''); refresh();
  };
  el('refresh').onclick = () => { refresh(); loadCounts(); };
  document.querySelectorAll('[name=choice]').forEach(input => input.onchange = () => {
    fixed = input.value === 'fixed'; render();
  });
  el('mini-room').onclick = e => {
    if (!e.target.dataset.t) return;
    table = Number(e.target.dataset.t); seat = null; render();
    el('mini-room').querySelector('[aria-pressed=true]').focus({preventScroll:true});
  };
  el('chairs').onclick = e => {
    if (!e.target.dataset.seat) return;
    seat = Number(e.target.dataset.seat); render();
    el('chairs').querySelector('[aria-pressed=true]').focus({preventScroll:true});
  };
  el('reserve').onsubmit = async e => {
    e.preventDefault();
    if (el('submit-ticket').disabled) return;
    const chosen = fixed ? table+'-'+seat : null;
    const email = inventory.mail ? el('email').value.trim() : undefined;
    const signature = JSON.stringify([event.value,chosen,email]);
    if (pending?.signature !== signature) pending = {signature,id:crypto.randomUUID()};
    sending = event.disabled = true;
    el('submit-ticket').disabled = true;
    const info = date()+' · '+el('summary').textContent;
    message('');
    try {
      const result = await post({id:pending.id,email,terms:"reservation-only-test",seat:chosen});
      el('confirmation').textContent = info;
      el('receipt').hidden = false;
      el('booking-id').textContent = el('code').value = result.id;
      if (receiptURL) URL.revokeObjectURL(receiptURL);
      receiptURL = URL.createObjectURL(new Blob([result.html],{type:'text/html;charset=utf-8'}));
      el('download').href = receiptURL;
      el('delivery').textContent = result.mail === 'accepted' ? 'Bestätigung an den Versanddienst übergeben.' : result.mail === 'off' ? 'E-Mail-Versand noch nicht aktiviert.' : 'Bitte die Bestätigung hier speichern. Versand nicht bestätigt.';
      el('email').value = '';
      pending = seat = null;
      el('receipt').scrollIntoView({block:'nearest'});
    } catch (err) {
      message(err.message === '409' ? 'Dieser Platz oder Termin ist inzwischen ausgebucht.' : 'Keine Bestätigung erhalten. Bitte mit denselben Daten erneut versuchen.');
    } finally {
      sending = event.disabled = false;
      await refresh();
    }
  };
  el('undo').onclick = async () => {
    const id = el('code').value.trim();
    if (!/^[a-f0-9-]{36}$/.test(id)) return message('Bitte den vollständigen Stornocode eintragen.');
    if (!confirm('Buchung für '+date()+' stornieren?')) return;
    try {
      await post({id,cancel:true});
      if (id === el('booking-id').textContent) el('receipt').hidden = true;
      el('code').value = '';
      message('Falls der Code zum gewählten Termin passt, wurde die Reservierung aufgehoben.');
      refresh();
    } catch { message('Stornierung fehlgeschlagen.'); }
  };

  el('code').onkeydown = e => { if (e.key === 'Enter') {e.preventDefault(); el('undo').click();} };
  refresh();
  loadCounts();
})();
