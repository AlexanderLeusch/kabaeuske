(() => {
  'use strict';
  const base = 'https://kabaeuske-platzreservierung.alexander-leusch01.chatgpt.site';
  const el = id => document.getElementById(id);
  const event = el('performance');
  const tables = KabParse.defaultTables();
  const dates = ['09-25','09-26','09-27','09-28','10-02','10-03','10-04','10-08','10-09','10-10','10-11','10-15','10-16','10-17','10-18'];
  for (const day of dates) {
    const key = '2026-' + day;
    const d = new Date(key + 'T12:00:00');
    const label = d.toLocaleDateString('de-DE',{ weekday:'short', day:'2-digit', month:'2-digit', year:'numeric' });
    const suffix = {'09-25':' · Premiere','09-28':' · Seniorenvorstellung','10-18':' · Dernière'}[day] || '';
    const time = day === '09-28' ? '14:30' : d.getDay() === 0 ? '17:00' : '20:00';
    event.add(new Option(label + ' · ' + time + ' Uhr' + suffix, key));
  }
  let receiptURL, table = 1, seat = null, fixed = true, inventory = null, master = '', pending = null, sending = false;
  const message = text => { el('booking-error').textContent = text; };
  const date = () => event.selectedOptions[0].text;
  async function request(path, options = {}) {
    const response = await fetch(base + path + '?show=' + event.value, { ...options, signal:AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(response.status);
    return response.json();
  }
  const post = data => request('/tickets',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  const list = key => request('/admin',{headers:{'X-Booking-Key':key}});
  function render() {
    const senior = event.value === '2026-09-28';
    el('pick').hidden = !fixed || senior;
    el('conditions').hidden = senior;
    el('mail-field').hidden = senior || !inventory?.mail;
    el('email').required = !el('mail-field').hidden;
    el('date-label').textContent = date();
    el('summary').textContent = senior ? 'Seniorenvorstellung · Buchung noch nicht freigeschaltet' : fixed ? 'Tisch ' + table + ' · ' + (seat ? 'Platz ' + seat : 'Bitte Platz wählen') : '1 Ticket · Platz wird später zugeteilt';
    el('submit-ticket').textContent = senior ? 'Noch nicht buchbar' : 'Testbuchung abschließen';
    el('submit-ticket').disabled = senior || sending || !inventory?.free || (fixed && !seat);
    if (!inventory) return;
    el('available').textContent = senior ? 'Noch nicht buchbar' : inventory.free ? inventory.free + ' von 136 Tickets verfügbar' : 'Ausgebucht';
    const rows = [...new Set(tables.map(t => t.bereich))].reverse();
    el('mini-room').innerHTML = rows.map(zone => {
      const buttons = tables.filter(t => t.bereich === zone).map(t => {
        const occupied = new Set(inventory.taken.filter(x => x.startsWith(t.nr + '-')).map(x => Number(x.split('-')[1])));
        const used = occupied.size;
        return '<button aria-label="Tisch '+t.nr+', '+(t.cap-used)+' frei" data-t="'+t.nr+'" aria-pressed="'+(table===t.nr)+'" '+(used===t.cap || !inventory.free ? 'disabled':'')+'>'+KabFurniture.tischSvg(t,occupied)+'</button>';
      }).join('');
      return '<div><span>'+zone+'</span>'+buttons+'</div>';
    }).join('');
    el('seat-heading').textContent = 'Tisch ' + table + ' · Platz wählen';
    const cap = tables[table-1].cap;
    const chairs = Array.from({length:cap},(_,i) => {
      const n = i+1, full = !inventory.free || inventory.taken.includes(table+'-'+n);
      return '<button aria-label="Platz '+n+'" data-seat="'+n+'" aria-pressed="'+(seat===n)+'" '+(full?'disabled':'')+'><svg viewBox="0 0 30 34" aria-hidden="true"><use href="#wood-chair" x="15" y="1"/></svg><b>'+n+'</b></button>';
    });
    el('chairs').innerHTML = '<div>'+chairs.slice(0,3).join('')+'</div><div>'+chairs[3]+'<strong>'+KabFurniture.tischSvg({nr:table,cap:0})+'</strong>'+(cap===8?chairs[4]:'<span></span>')+'</div><div>'+chairs.slice(-3).join('')+'</div>';
  }
  let revision = 0;
  async function refresh() {
    const r = ++revision;
    inventory = null;
    el('available').textContent = 'Verfügbarkeit wird geprüft …';
    el('chairs').replaceChildren();
    el('mini-room').replaceChildren();
    render();
    try {
      const data = await request('/tickets');
      if (r !== revision) return;
      inventory = data;
      if (data.taken.includes(table+'-'+seat)) seat = null;
      render();
    } catch {
      if (r === revision) el('available').textContent = 'Verbindung fehlgeschlagen. Bitte erneut versuchen.';
    }
  }
  event.onchange = () => {
    el('agree').checked = false; seat = null; table = 1; message(''); refresh();
  };
  el('refresh').onclick = refresh;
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
      const result = await post({id:pending.id,email,terms:"adult-1200-test",seat:chosen});
      el('confirmation').textContent = info;
      el('receipt').hidden = false;
      el('booking-id').textContent = el('code').value = result.id;
      if (receiptURL) URL.revokeObjectURL(receiptURL);
      receiptURL = URL.createObjectURL(new Blob([result.html],{type:'text/html;charset=utf-8'}));
      el('download').href = receiptURL;
      el('delivery').textContent = result.mail === 'accepted' ? 'Bestätigung an den Versanddienst übergeben.' : result.mail === 'off' ? 'E-Mail-Versand noch nicht aktiviert.' : 'Bitte die Bestätigung hier speichern. Versand nicht bestätigt.';
      el('agree').checked = false;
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

  // Der Schlüssel verbleibt nur für diese Sitzung im Arbeitsspeicher.
  const storeName = 'kabaeuske-tischplaner-v1';
  async function protectedStorage(secret) {
    const enc = new TextEncoder();
    const hash = await crypto.subtle.digest('SHA-256',enc.encode(secret));
    const key = await crypto.subtle.importKey('raw',hash,'AES-GCM',false,['encrypt','decrypt']);
    const slot = storeName+'-encrypted';
    const saved = localStorage.getItem(slot);
    let value = localStorage.getItem(storeName);
    if (saved) {
      const bytes = Uint8Array.from(atob(saved),c=>c.charCodeAt(0));
      value = new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12)));
    }
    let queue = Promise.resolve();
    const storage = {
      getItem:()=>value,
      setItem(_,text) {
        value = text;
        queue = queue.then(async () => {
          const iv = crypto.getRandomValues(new Uint8Array(12));
          const cipher = await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(text));
          const bytes = new Uint8Array(12+cipher.byteLength);
          bytes.set(iv); bytes.set(new Uint8Array(cipher),12);
          localStorage.setItem(slot,btoa(Array.from(bytes,b=>String.fromCharCode(b)).join('')));
          localStorage.removeItem(storeName);
        }).catch(()=>alert('Plan konnte nicht gespeichert werden. Bitte als Excel sichern.'));
      },
      removeItem() {
        value = null;
        queue = queue.then(()=>{localStorage.removeItem(slot);localStorage.removeItem(storeName);});
      },
      flush:()=>queue
    };
    if (!saved && value) storage.setItem(storeName,value);
    return storage;
  }
  el('login').onclick = () => el('access').showModal();
  el('cancel-login').onclick = () => el('access').close();
  el('access').onclose = () => { el('secret').value = ''; };
  el('auth').onsubmit = async e => {
    e.preventDefault();
    const key = el('secret').value.trim();
    el('auth-error').textContent = '';
    const button = el('auth').querySelector('button');
    button.disabled = true;
    try {
      await list(key);
      const storage = await protectedStorage(key);
      if (!el('access').open) return;
      window.startPlanner(storage);
      master = key;
      el('access').close();
      document.body.classList.remove('visitor');
      el('manage').hidden = false;
      // Auf geteilten Geräten den Zugriff nach Inaktivität beenden.
      let timer;
      const renew = () => {
        clearTimeout(timer);
        timer = setTimeout(()=>el('logout').click(), 15 * 60 * 1000);
      };
      for (const type of ['pointerdown','keydown','wheel']) document.addEventListener(type,renew,{passive:true});
      renew();
      window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
      el('logout').onclick = async () => {
        await storage.flush();
        history.replaceState(null,'',location.pathname+'#buchung');
        location.reload();
      };
    } catch(err) {
      el('auth-error').textContent = err.message === '403' ? 'Schlüssel ungültig.' : 'Zugang oder lokaler Speicher nicht verfügbar.';
    } finally { button.disabled = false; }
  };
  el('import').onclick = async () => {
    const selected = date();
    try { window.importBookings(await list(master),selected); }
    catch { message('Buchungsimport fehlgeschlagen.'); }
  };
  el('btn-home').addEventListener('click',()=>{ if (!master) window.scrollTo(0,0); });
  el('code').onkeydown = e => { if (e.key === 'Enter') {e.preventDefault(); el('undo').click();} };
  refresh();
})();
