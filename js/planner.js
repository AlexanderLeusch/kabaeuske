(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const event = el('performance');
  const label = () => event.selectedOptions[0].dataset.label;
  for (const option of event.options) option.dataset.label = option.text;
  const list = (key, show) => KabSeason.request('/admin',{headers:{'X-Booking-Key':key}},show);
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
  // Die Startseite ist vor der Anmeldung sichtbar. Dateien bleiben bis zur Freigabe ungelesen.
  const gate = el('access');
  const start = new AbortController();
  const options = {signal:start.signal};
  let next;
  function login(action) {
    next = action;
    gate.showModal();
    el('secret').focus();
  }
  el('login').onclick = () => login();
  el('cancel-login').onclick = () => gate.close();
  gate.onclose = () => { el('secret').value=''; el('auth-error').textContent=''; next=null; };
  document.addEventListener('click',e=>{
    const button=e.target.closest('[data-view], [data-goto], #btn-home, #btn-sample');
    if (!button) return;
    const view=button.dataset.view || button.dataset.goto;
    if (button.id==='btn-home' || ['excel','anleitung'].includes(view)) {
      const guide=view==='anleitung';
      el('view-anleitung').classList.toggle('active',guide);
      el('view-gaeste').classList.toggle('active',!guide);
      for(const tab of document.querySelectorAll('.step')) tab.classList.toggle('active',tab.dataset.view===(guide?'anleitung':'excel'));
      window.scrollTo(0,0);
    } else login(()=>button.click());
  },options);
  function queueFile(file) {
    if (!file) return;
    login(()=>{
      if (!el('resume').hidden && !confirm('Die bisherige Planung durch diese Datei ersetzen?')) return;
      const transfer=new DataTransfer();
      transfer.items.add(file);
      el('file').files=transfer.files;
      el('file').dispatchEvent(new Event('change'));
    });
  }
  el('file').addEventListener('change',e=>{ queueFile(e.target.files[0]); e.target.value=''; },options);
  document.addEventListener('dragover',e=>e.preventDefault(),options);
  document.addEventListener('drop',e=>{e.preventDefault(); if (!gate.open) queueFile(e.dataTransfer.files[0]);},options);
  el('auth').onsubmit = async e => {
    e.preventDefault();
    const key = el('secret').value.trim();
    el('auth-error').textContent = '';
    const button = el('auth').querySelector('button');
    button.disabled = true;
    try {
      await list(key);
      const storage = await protectedStorage(key);
      if (!gate.open) return;
      const proceed=next;
      start.abort();
      window.startPlanner(storage);
      // Beim Wechsel der Vorstellung lädt der Saalplan deren Buchungen und den dazu gespeicherten Plan.
      let opening = false;
      const buttons = [event,el('import'),el('export-bookings')];
      const openShow = async () => {
        if (opening) return;
        opening = true;
        const status = el('plan-status');
        for (const b of buttons) b.disabled = true;
        status.textContent = 'Reservierungen werden geladen …';
        try {
          const rows = await list(key);
          status.textContent = '';
          if (!rows.length) status.textContent = 'Für diesen Termin gibt es keine Reservierungen.'+(window.currentPlan().count?' Der angezeigte Plan gehört zur zuletzt geladenen Liste.':'');
          else if (!await window.openBookings(rows,label(),event.value)) event.value = window.currentPlan().show || event.value;
        } catch {
          status.textContent = 'Reservierungen konnten nicht verarbeitet werden. Bitte prüfe die Verbindung und versuche es erneut.';
        } finally {
          opening = false;
          for (const b of buttons) b.disabled = false;
        }
      };
      event.value = window.currentPlan().show || event.value;
      event.onchange = openShow;
      const hall = el('view-saal');
      const active = () => hall.classList.contains('active');
      new MutationObserver(() => { if (active() && !window.currentPlan().count) openShow(); }).observe(hall,{attributes:true,attributeFilter:['class']});
      // Die Übersicht lädt alle Termine. Der Saalplan zeigt daraus die Zahl der Buchungen und neue Eingänge.
      window.startDashboard(show => list(key,show), shows => {
        for (const s of shows) {
          const option = [...event.options].find(o => o.value === s.key);
          if (s.rows) option.text = s.label + (s.rows.length ? ' · '+s.rows.length+' gebucht' : '');
        }
        const plan = window.currentPlan(), current = shows.find(s => s.key === plan.show);
        if (!opening && current?.rows && event.value === plan.show) el('plan-status').textContent = plan.changed(current.rows) ?
          'Die Buchungen haben sich seit dieser Planung geändert ('+plan.count+' Personen im Plan, '+current.rows.length+' gebucht). „Laden & verteilen“ übernimmt den neuen Stand.' : '';
      });
      el('secret').value = '';
      gate.close();
      el('login').hidden=true;
      document.body.classList.remove('locked');
      for (const element of document.querySelectorAll('.top-actions, #btn-clear')) element.hidden = false;
      proceed?.();
      // Dieselbe Vorstellung als Gästeliste für den Excel-Import, ohne den lokalen Plan zu ändern.
      el('export-bookings').onclick = async () => {
        const status = el('plan-status');
        const text = label(), {value} = event;
        for (const b of buttons) b.disabled = true;
        status.textContent = 'Reservierungen werden geladen …';
        try {
          const rows = await list(key);
          if (!rows.length) {
            status.textContent = 'Für diesen Termin gibt es keine Reservierungen.';
            return;
          }
          XLSX.writeFile(KabGaesteliste.workbook(rows,text,KabParse.defaultTables(),XLSX),'Kabaeuske_Reservierungen_'+value+'.xlsx');
          status.textContent = rows.length+(rows.length===1?' Person':' Personen')+' gespeichert. Die Datei lässt sich unter „Excel-Import“ öffnen.';
        } catch {
          status.textContent = 'Die Excel-Datei konnte nicht erstellt werden. Bitte prüfe die Verbindung und versuche es erneut.';
        } finally {
          for (const b of buttons) b.disabled = false;
        }
      };
      el('import').onclick = async () => {
        const status = el('plan-status');
        const selected = label();
        event.disabled = el('import').disabled = true;
        status.textContent = 'Reservierungen werden geladen …';
        try {
          const rows = await list(key);
          status.textContent = '';
          if (!rows.length) {
            status.textContent = 'Für diesen Termin gibt es keine Reservierungen. Dein aktueller Plan bleibt erhalten.';
            return;
          }
          await window.importBookings(rows, selected, event.value);
        } catch {
          status.textContent = 'Reservierungen konnten nicht verarbeitet werden. Bitte prüfe die Verbindung und versuche es erneut.';
        } finally {
          event.disabled = el('import').disabled = false;
        }
      };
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
        history.replaceState(null,'',location.pathname);
        location.reload();
      };
    } catch(err) {
      el('auth-error').textContent = err.message === '403' ? 'Schlüssel ungültig.' : 'Zugang oder lokaler Speicher nicht verfügbar.';
    } finally { button.disabled = false; }
  };
})();
