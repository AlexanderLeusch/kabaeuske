/* -KABÄUSKE- Tischplaner – Oberfläche */
(function () {
  'use strict';
  const P = window.KabParse, A = window.KabAllocate;
  const STORE = 'kabaeuske-tischplaner-v1';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const state = {
    guests: [],        // {id, vorname, nachname, gruppe, praef, bemerkung}
    tables: P.defaultTables(),
    assign: {},        // guestId → tableId
    pins: {},          // guestId → tableId (manuell fixiert)
    fileName: '',
    fileWarnings: [],
    info: [],
  };
  let prefs = [];      // Auswertung je Gast (Index wie guests)
  let evalRes = null;
  let busy = false;
  let homeMode = false; // Startseite trotz geladener Liste anzeigen

  /* ---------- Speichern ---------- */
  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify({ guests: state.guests, tables: state.tables, assign: state.assign, pins: state.pins, fileName: state.fileName, fileWarnings: state.fileWarnings, info: state.info }));
    } catch (e) { /* Speicher voll oder gesperrt – egal */ }
  }
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(STORE) || 'null');
      if (d && Array.isArray(d.guests)) Object.assign(state, d);
    } catch (e) { /* ignorieren */ }
  }

  /* ---------- Hilfen ---------- */
  const fullName = g => `${g.vorname} ${g.nachname}`.trim();
  const tableById = id => state.tables.find(t => t.id === id);
  const groupColor = (() => {
    const cache = new Map();
    const hues = [292, 330, 262, 200, 160, 25, 45, 350, 310, 230, 180, 10];
    return key => {
      if (!key) return 'transparent';
      if (!cache.has(key)) {
        let h = 0; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
        cache.set(key, `hsl(${hues[h % hues.length] + (h >> 8) % 14}, ${42 + (h >> 4) % 20}%, ${52 + (h >> 12) % 14}%)`);
      }
      return cache.get(key);
    };
  })();
  const ZONE_LABEL = Object.fromEntries(P.ZONES.map(z => [z.tag, z.label]));
  const ZONE_ICON = Object.fromEntries(P.ZONES.map(z => [z.tag, z.icon]));
  const ST_ICON = { ok: '✓', teil: '◐', nein: '✗', konflikt: '!', neutral: '' };
  const ST_TEXT = { ok: 'alle Wünsche erfüllt', teil: 'Wünsche teilweise erfüllt', nein: 'Wunsch nicht erfüllt', konflikt: 'Konflikt', neutral: 'keine Wünsche' };

  function toast(msg, ms = 2600) {
    const t = $('#toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, ms);
  }

  function reanalyze() {
    prefs = P.analyze(state.guests);
    evaluate();
  }
  function evaluate() {
    evalRes = state.guests.length ? A.evaluate(state.guests, prefs, state.tables, state.assign) : null;
  }
  const hasPlan = () => state.guests.length && Object.keys(state.assign).length > 0;

  /* ---------- Navigation ---------- */
  function show(view, home = false) {
    homeMode = home;
    $$('.step').forEach(b => b.classList.toggle('active', b.dataset.view === view));
    $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
    if (view === 'saal') {
      renderSaal();
      if (state.guests.length && !hasPlan()) run();
    }
    if (view === 'tische') renderTables();
    if (view === 'gaeste') renderGuests();
    history.replaceState(null, '', home ? location.pathname : '#' + view);
    window.scrollTo(0, 0);
  }
  const goHome = () => { closeDrawer(); show('gaeste', true); };
  $('#btn-home').addEventListener('click', goHome);
  $('#btn-start').addEventListener('click', goHome);
  $('#btn-resume').addEventListener('click', () => show(hasPlan() ? 'saal' : 'gaeste'));

  function resetAll() {
    if (state.guests.length && !confirm('Alles zurücksetzen?\n\nGästeliste, Tischplan, Fixierungen und geänderte Tische werden auf diesem Gerät gelöscht. Das kann nicht rückgängig gemacht werden.\n\nTipp: Vorher über „Excel“ den Tischplan sichern.')) return;
    localStorage.removeItem(STORE);
    Object.assign(state, { guests: [], tables: P.defaultTables(), assign: {}, pins: {}, fileName: '', fileWarnings: [], info: [] });
    $('#guest-search').value = '';
    $('#only-warn').checked = $('#only-pref').checked = false;
    reanalyze(); updateTopButtons();
    goHome();
    toast('Alles zurückgesetzt. Du kannst eine neue Gästeliste laden.');
  }
  $('#btn-reset').addEventListener('click', resetAll);
  $('#btn-reset2').addEventListener('click', resetAll);
  $$('.step').forEach(b => b.addEventListener('click', () => show(b.dataset.view)));
  document.addEventListener('click', e => { const g = e.target.closest('[data-goto]'); if (g) show(g.dataset.goto); });

  /* ---------- Datei laden ---------- */
  async function loadFile(file) {
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      useWorkbook(wb, file.name);
    } catch (err) {
      console.error(err);
      toast('Die Datei konnte nicht gelesen werden: ' + err.message, 6000);
    }
  }
  function useWorkbook(wb, name) {
    const data = P.readWorkbook(wb, XLSX);
    if (!data.guests.length) { toast('In der Datei wurden keine Gäste gefunden.', 5000); return; }
    homeMode = false;
    state.guests = data.guests;
    if (data.tablesFromFile) state.tables = data.tables;
    state.assign = {}; state.pins = {}; state.info = [];
    state.fileName = name;
    state.fileWarnings = data.warnings.concat(data.tablesFromFile ? [] : ['Kein Blatt „Tische“ gefunden – es wird die Standard-Belegung des Saals verwendet (änderbar unter „Tische“).']);
    reanalyze(); save();
    renderGuests(); updateTopButtons();
    toast(`${data.guests.length} Gäste aus „${name}“ geladen.`);
  }
  async function loadSample() {
    try {
      const res = await fetch('vorlage/Kabaeuske_Gaesteliste_Beispiel.xlsx');
      if (!res.ok) throw new Error(res.status);
      useWorkbook(XLSX.read(await res.arrayBuffer(), { type: 'array' }), 'Beispiel (fiktive Gäste)');
    } catch (e) {
      toast('Beispiel konnte nicht geladen werden. Bitte die Seite über den Webserver/GitHub Pages öffnen oder die Beispiel-Excel herunterladen und hereinziehen.', 7000);
    }
  }
  ['#file', '#file2'].forEach(s => $(s).addEventListener('change', e => { if (e.target.files[0]) loadFile(e.target.files[0]); e.target.value = ''; }));
  $('#btn-sample').addEventListener('click', loadSample);
  const dz = $('#dropzone');
  ['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, () => dz.classList.remove('over')));
  dz.addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]); });
  // Datei irgendwo auf der Gästeseite fallen lassen
  document.addEventListener('dragover', e => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
  document.addEventListener('drop', e => { if (e.dataTransfer && e.dataTransfer.files[0] && !e.target.closest('#dropzone')) { e.preventDefault(); loadFile(e.dataTransfer.files[0]); show('gaeste'); } });

  /* ---------- 1 · Gästeliste ---------- */
  function prefTags(p) {
    const out = [];
    for (const t of p.together) out.push(`<span class="tag with${t.fuzzy ? ' fuzzy' : ''}" title="${esc(t.ids.map(i => fullName(state.guests[i])).join(', '))}">🤝 ${esc(t.label)}${t.ids.length > 1 ? ' · ' + t.ids.length : ''}</span>`);
    for (const t of p.avoid) out.push(`<span class="tag avoid${t.fuzzy ? ' fuzzy' : ''}" title="${esc(t.ids.map(i => fullName(state.guests[i])).join(', '))}">🚫 ${esc(t.label)}</span>`);
    for (const z of p.zones) out.push(`<span class="tag zone">${ZONE_ICON[z]} ${esc(ZONE_LABEL[z])}</span>`);
    if (p.table != null) out.push(`<span class="tag table"># Tisch ${p.table}</span>`);
    for (const n of p.notes) out.push(`<span class="tag note" title="nicht verplant, nur Notiz">„${esc(n)}“</span>`);
    return out.join('');
  }

  function renderGuests() {
    const has = state.guests.length > 0;
    const intro = !has || homeMode;
    $('#intro').hidden = !intro;
    $('#guest-panel').hidden = intro;
    $('#resume').hidden = !has;
    if (has) {
      const placed = Object.keys(state.assign).length;
      $('#resume-text').textContent = `${state.fileName || 'Gästeliste'} · ${state.guests.length} Gäste` + (placed ? ' · Tischplan vorhanden' : '');
    }
    if (intro) return;
    $('#file-name').textContent = state.fileName ? '· ' + state.fileName : '';
    const groups = new Set(state.guests.map(g => g.gruppe).filter(Boolean));
    const withPref = prefs.filter(p => p.together.length || p.avoid.length || p.zones.length || p.table != null).length;
    const warnCount = prefs.filter(p => p.warnings.length).length;
    const seats = state.tables.reduce((s, t) => s + t.cap, 0);
    $('#guest-kpis').innerHTML = [
      kpi(state.guests.length, 'Gäste'),
      kpi(groups.size, 'Gruppen / Buchungen'),
      kpi(withPref, 'mit erkannten Wünschen'),
      kpi(warnCount, 'Hinweise zur Prüfung', warnCount ? 'warn' : 'good'),
      kpi(`${seats}`, `Plätze an ${state.tables.length} Tischen`, seats < state.guests.length ? 'bad' : ''),
    ].join('');
    const fw = $('#file-warnings');
    fw.hidden = !state.fileWarnings.length;
    fw.innerHTML = state.fileWarnings.length ? '<strong>Beim Einlesen aufgefallen:</strong><ul>' + state.fileWarnings.map(w => `<li>${esc(w)}</li>`).join('') + '</ul>' : '';

    const q = P.norm($('#guest-search').value);
    const onlyWarn = $('#only-warn').checked, onlyPref = $('#only-pref').checked;
    const rows = [];
    let lastGroup = null;
    state.guests.forEach((g, i) => {
      const p = prefs[i];
      if (onlyWarn && !p.warnings.length) return;
      if (onlyPref && !g.praef) return;
      if (q && !P.norm([g.vorname, g.nachname, g.gruppe, g.praef, g.bemerkung].join(' ')).includes(q)) return;
      const t = tableById(state.assign[g.id]);
      const newGroup = g.gruppe !== lastGroup; lastGroup = g.gruppe;
      rows.push(`<tr class="${newGroup ? 'group-start' : ''}" data-i="${i}">
        <td class="muted">${i + 1}</td>
        <td><span class="gname">${esc(fullName(g))}</span>${g.bemerkung ? `<div class="gnote">${esc(g.bemerkung)}</div>` : ''}</td>
        <td><span class="grp-dot" style="background:${groupColor(g.gruppe)}"></span>${esc(g.gruppe) || '<span class="muted">–</span>'}</td>
        <td><textarea rows="1" data-pref="${i}" placeholder="${i === 0 ? 'z. B. mit Familie Becker; vorne' : ''}">${esc(g.praef)}</textarea></td>
        <td><div class="tags">${prefTags(p)}</div>${p.warnings.map(w => `<div class="warn-line">${esc(w)}</div>`).join('')}</td>
        <td>${t ? `<strong>${t.nr}</strong>` : '<span class="muted">–</span>'}</td>
      </tr>`);
    });
    $('#guest-table tbody').innerHTML = rows.join('') || '<tr><td colspan="6" class="muted" style="padding:20px">Keine Einträge für diesen Filter.</td></tr>';
  }
  function kpi(v, l, cls = '', pct = null) {
    return `<div class="kpi ${cls}"><div class="v">${v}</div><div class="l">${l}</div>${pct != null ? `<div class="bar"><span style="width:${pct}%"></span></div>` : ''}</div>`;
  }
  ['#guest-search', '#only-warn', '#only-pref'].forEach(s => $(s).addEventListener('input', renderGuests));
  let prefTimer;
  $('#guest-table').addEventListener('input', e => {
    const ta = e.target.closest('textarea[data-pref]');
    if (!ta) return;
    const i = +ta.dataset.pref;
    state.guests[i].praef = ta.value;
    clearTimeout(prefTimer);
    prefTimer = setTimeout(() => {
      reanalyze(); save();
      const row = ta.closest('tr');
      const p = prefs[i];
      row.children[4].innerHTML = `<div class="tags">${prefTags(p)}</div>${p.warnings.map(w => `<div class="warn-line">${esc(w)}</div>`).join('')}`;
    }, 350);
  });
  $('#guest-table').addEventListener('change', e => { if (e.target.matches('textarea[data-pref]')) renderGuests(); });

  /* ---------- 2 · Tische ---------- */
  const TAGS = ['vorne', 'hinten', 'empore', 'barrierefrei', 'rand'];
  function renderTables() {
    const seats = state.tables.reduce((s, t) => s + t.cap, 0);
    const n = state.guests.length;
    $('#table-kpis').innerHTML = [
      kpi(state.tables.length, 'Tische'),
      kpi(seats, 'Plätze gesamt'),
      kpi(n || '–', 'Gäste'),
      kpi(n ? seats - n : '–', n && seats < n ? 'Plätze fehlen!' : 'freie Plätze', n && seats < n ? 'bad' : 'good'),
      kpi(state.tables.length ? (seats / state.tables.length).toFixed(1).replace('.', ',') : '–', 'Plätze je Tisch (Ø)'),
    ].join('');
    $('#table-table tbody').innerHTML = state.tables.map((t, i) => `<tr data-ti="${i}">
      <td><input type="number" min="1" data-f="nr" value="${t.nr}"></td>
      <td><input type="text" list="bereiche" data-f="bereich" value="${esc(t.bereich)}"></td>
      <td><input type="number" min="1" max="30" data-f="cap" value="${t.cap}"></td>
      <td><div class="tags">${TAGS.map(tag => `<span class="tag tag-toggle ${t.tags.includes(tag) ? 'on' : ''}" data-tag="${tag}">${ZONE_ICON[tag]} ${ZONE_LABEL[tag]}</span>`).join('')}</div></td>
      <td><input type="text" data-f="name" value="${esc(t.name)}" placeholder="z. B. Ehrentisch"></td>
      <td><button class="icon-btn" data-del="${i}" title="Tisch entfernen">🗑</button></td>
    </tr>`).join('');
  }
  function tablesChanged() {
    state.tables.forEach(t => { t.id = 't' + t.nr; });
    // Zuordnungen zu nicht mehr existierenden Tischen entfernen
    const ids = new Set(state.tables.map(t => t.id));
    for (const k of Object.keys(state.assign)) if (!ids.has(state.assign[k])) delete state.assign[k];
    for (const k of Object.keys(state.pins)) if (!ids.has(state.pins[k])) delete state.pins[k];
    evaluate(); save();
  }
  $('#table-table').addEventListener('change', e => {
    const tr = e.target.closest('tr[data-ti]'); if (!tr) return;
    const t = state.tables[+tr.dataset.ti], f = e.target.dataset.f;
    if (!f) return;
    if (f === 'nr') {
      const nr = parseInt(e.target.value, 10);
      if (!nr || state.tables.some(x => x !== t && x.nr === nr)) { toast('Diese Tischnummer gibt es schon.'); e.target.value = t.nr; return; }
      const oldId = t.id; t.nr = nr;
      for (const m of [state.assign, state.pins]) for (const k in m) if (m[k] === oldId) m[k] = 't' + nr;
    } else if (f === 'cap') t.cap = Math.max(1, parseInt(e.target.value, 10) || 1);
    else t[f] = e.target.value.trim();
    tablesChanged(); renderTables();
  });
  $('#table-table').addEventListener('click', e => {
    const tg = e.target.closest('.tag-toggle');
    if (tg) {
      const t = state.tables[+tg.closest('tr').dataset.ti];
      const tag = tg.dataset.tag;
      t.tags = t.tags.includes(tag) ? t.tags.filter(x => x !== tag) : [...t.tags, tag];
      tablesChanged(); renderTables(); return;
    }
    const del = e.target.closest('[data-del]');
    if (del) {
      const t = state.tables[+del.dataset.del];
      const n = Object.values(state.assign).filter(id => id === t.id).length;
      if (n && !confirm(`An Tisch ${t.nr} sitzen ${n} Gäste. Tisch trotzdem entfernen? Die Gäste sind danach ohne Tisch.`)) return;
      state.tables.splice(+del.dataset.del, 1);
      tablesChanged(); renderTables();
    }
  });
  $('#btn-table-add').addEventListener('click', () => {
    const nr = Math.max(0, ...state.tables.map(t => t.nr)) + 1;
    const last = state.tables[state.tables.length - 1];
    state.tables.push({ id: 't' + nr, nr, name: '', bereich: last ? last.bereich : 'Parkett', cap: last ? last.cap : 8, tags: last ? [...last.tags] : [] });
    tablesChanged(); renderTables();
  });
  $('#btn-table-reset').addEventListener('click', () => {
    if (!confirm('Tische auf die Standard-Belegung des Saals zurücksetzen (18 Tische)?')) return;
    state.tables = P.defaultTables();
    tablesChanged(); renderTables();
  });

  /* ---------- 3 · Saalplan ---------- */
  function tischSvg(t, occ) {
    const n = t.cap, r = 13, R = 23, cx = 29, cy = 29;
    let chairs = '';
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 - Math.PI / 2;
      const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
      const filled = k < occ;
      chairs += `<rect x="${(x - 4.5).toFixed(1)}" y="${(y - 4.5).toFixed(1)}" width="9" height="9" rx="2.5" transform="rotate(${(a * 180 / Math.PI + 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${filled ? (k >= t.cap ? '#c62f3d' : '#c99a5b') : '#efe6d6'}" stroke="${filled ? '#8a5f2c' : '#d8c8ab'}" stroke-width="1"/>`;
    }
    return `<svg class="tisch-svg" viewBox="0 0 58 58" aria-hidden="true">${chairs}
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#2b2227"/>
      <rect x="${cx - 8.5}" y="${cy - 8.5}" width="17" height="17" transform="rotate(45 ${cx} ${cy})" fill="#a98bd6" opacity=".92"/>
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-family="Raleway, sans-serif" font-weight="700" font-size="11" fill="#fff">${t.nr}</text></svg>`;
  }

  function gastChip(i) {
    const g = state.guests[i];
    const st = evalRes ? evalRes.perGuest[i].status : 'neutral';
    const pinned = state.pins[g.id] != null;
    return `<div class="gast" draggable="true" data-g="${i}" title="${esc(fullName(g))}${g.gruppe ? ' · ' + esc(g.gruppe) : ''} – ${ST_TEXT[st]}">
      <span class="gbar" style="background:${groupColor(g.gruppe)}"></span>
      <span class="gn">${esc(g.vorname)} <strong>${esc(g.nachname)}</strong></span>
      ${pinned ? '<span class="pin" title="fixiert">📌</span>' : ''}
      <span class="st ${st}">${ST_ICON[st]}</span></div>`;
  }

  function ebenen() {
    // Reihenfolge der Bereiche wie in der Tischliste (von der Bühne aus)
    const order = [];
    for (const t of state.tables) if (!order.includes(t.bereich || 'Saal')) order.push(t.bereich || 'Saal');
    return order.map(b => ({ name: b, tables: state.tables.filter(t => (t.bereich || 'Saal') === b) }));
  }

  function renderSaal() {
    const saal = $('#saal');
    if (!state.guests.length) {
      saal.innerHTML = '<div class="empty-state"><p>Noch keine Gästeliste geladen.</p><button class="btn" data-goto="gaeste">Zur Gästeliste</button></div>';
      $('#saal-kpis').innerHTML = ''; $('#open-list').innerHTML = ''; $('#unplaced-block').hidden = true; $('#info-block').hidden = true;
      return;
    }
    evaluate();
    const byTable = new Map(state.tables.map(t => [t.id, []]));
    const unplaced = [];
    state.guests.forEach((g, i) => { const t = state.assign[g.id]; if (t && byTable.has(t)) byTable.get(t).push(i); else unplaced.push(i); });
    for (const list of byTable.values()) list.sort((a, b) => (state.guests[a].gruppe || '').localeCompare(state.guests[b].gruppe || '') || state.guests[a].nachname.localeCompare(state.guests[b].nachname, 'de'));

    let html = '<div class="buehne"><span>Bühne</span><div class="souffleur"></div></div>';
    for (const e of ebenen()) {
      const isParkett = !/empore/i.test(e.name);
      const occ = e.tables.reduce((s, t) => s + byTable.get(t.id).length, 0);
      const cap = e.tables.reduce((s, t) => s + t.cap, 0);
      html += `<div class="ebene ${isParkett ? 'parkett' : 'empore'}">
        <div class="ebene-label">${esc(e.name)}<small>${occ}/${cap}</small></div>
        <div class="tischreihe" style="--n:${Math.max(e.tables.length, 4)}">`;
      for (const t of e.tables) {
        const list = byTable.get(t.id);
        const cls = list.length > t.cap ? 'ueber' : list.length === t.cap ? 'voll' : '';
        html += `<div class="tisch ${cls}" data-table="${t.id}">
          <div class="tisch-kopf">${tischSvg(t, list.length)}
            <div class="tk-text"><div class="tisch-titel"><span>Tisch ${t.nr}</span><span class="belegung ${cls}">${list.length}/${t.cap}</span></div>
              ${t.name ? `<div class="tisch-name">${esc(t.name)}</div>` : ''}
              <div class="tisch-merk">${t.tags.map(x => `<span title="${esc(ZONE_LABEL[x] || x)}">${ZONE_ICON[x] || ''}</span>`).join('')}</div></div></div>
          <div class="chips">${list.map(gastChip).join('')}</div></div>`;
      }
      html += '</div></div>';
    }
    saal.innerHTML = html;

    // Seitenleiste
    const ev = evalRes;
    const placed = state.guests.length - unplaced.length;
    $('#saal-kpis').innerHTML = [
      kpi(`${placed}/${state.guests.length}`, 'Gäste platziert', unplaced.length ? 'warn' : 'good'),
      kpi(`${ev.wishPct} %`, `Personen-Wünsche erfüllt`, ev.wishPct >= 85 ? 'good' : 'warn', ev.wishPct),
      kpi(`${ev.zonePct} %`, 'Bereichswünsche erfüllt', ev.zonePct >= 85 ? 'good' : 'warn', ev.zonePct),
      kpi(ev.conflicts, 'Konflikte', ev.conflicts ? 'bad' : 'good'),
    ].join('');
    $('#unplaced-block').hidden = !unplaced.length;
    $('#unplaced').innerHTML = unplaced.map(gastChip).join('');
    const open = [];
    ev.perGuest.forEach((e, i) => {
      for (const it of e.items) if (it.status !== 'ok') open.push({ i, it });
    });
    open.sort((a, b) => (a.it.status === 'konflikt' ? -1 : 0) - (b.it.status === 'konflikt' ? -1 : 0));
    $('#open-list').innerHTML = open.length ? open.map(({ i, it }) => `<li data-g="${i}"><span class="st ${it.status}" style="display:inline-grid;width:14px;height:14px;border-radius:50%;color:#fff;font-size:.6rem;place-items:center;margin-right:4px">${ST_ICON[it.status]}</span><strong>${esc(fullName(state.guests[i]))}</strong>: ${esc(wishLabel(it))}<span class="why">${esc(it.detail || '')}</span></li>`).join('')
      : '<li class="muted">Alle Wünsche erfüllt. 🎉</li>';
    $('#info-block').hidden = !state.info.length;
    $('#info-list').innerHTML = state.info.map(x => `<li>${esc(x)}</li>`).join('');
    $('#pin-count').textContent = Object.keys(state.pins).length ? `(${Object.keys(state.pins).length})` : '';
    $('#btn-unpin').disabled = !Object.keys(state.pins).length;
  }
  function wishLabel(it) {
    if (it.type === 'zone') return ZONE_LABEL[it.zone] || it.label;
    return it.label;
  }

  async function run(newVariant) {
    if (busy || !state.guests.length) return;
    busy = true;
    const prog = $('#progress'), bar = prog.querySelector('span');
    prog.hidden = false; bar.style.width = '0';
    $('#btn-run').disabled = $('#btn-rerun').disabled = true;
    try {
      const res = await A.allocate(state.guests, prefs, state.tables, {
        pins: state.pins,
        seed: newVariant ? (Math.random() * 1e9) | 0 : 20261205,
        onProgress: p => new Promise(r => { bar.style.width = (p * 100).toFixed(0) + '%'; setTimeout(r, 0); }),
      });
      state.assign = res.assign;
      state.info = res.info;
      evaluate(); save();
      renderSaal(); updateTopButtons();
      toast(`Verteilt: ${evalRes.wishPct} % der Personen-Wünsche erfüllt, ${evalRes.conflicts} Konflikte.`);
    } finally {
      busy = false;
      prog.hidden = true;
      $('#btn-run').disabled = $('#btn-rerun').disabled = false;
    }
  }
  $('#btn-run').addEventListener('click', () => run(false));
  $('#btn-rerun').addEventListener('click', () => run(true));
  $('#btn-unpin').addEventListener('click', () => { state.pins = {}; save(); renderSaal(); toast('Alle Fixierungen gelöst.'); });

  /* Drag & Drop */
  let dragIdx = null;
  document.addEventListener('dragstart', e => {
    const c = e.target.closest && e.target.closest('.gast');
    if (!c) return;
    dragIdx = +c.dataset.g;
    c.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', 'gast:' + dragIdx);
  });
  document.addEventListener('dragend', () => { dragIdx = null; $$('.gast.dragging').forEach(x => x.classList.remove('dragging')); $$('.tisch.drop-ok').forEach(x => x.classList.remove('drop-ok')); });
  const saalEl = $('#saal');
  saalEl.addEventListener('dragover', e => {
    if (dragIdx == null) return;
    const t = e.target.closest('.tisch');
    $$('.tisch.drop-ok').forEach(x => x !== t && x.classList.remove('drop-ok'));
    if (t) { e.preventDefault(); t.classList.add('drop-ok'); }
  });
  saalEl.addEventListener('drop', e => {
    const t = e.target.closest('.tisch');
    if (!t || dragIdx == null) return;
    e.preventDefault();
    moveGuest(dragIdx, t.dataset.table, $('#move-group').checked);
  });

  function moveGuest(i, tableId, withGroup) {
    const g = state.guests[i];
    const from = state.assign[g.id];
    const who = withGroup && g.gruppe
      ? state.guests.filter(x => x.gruppe === g.gruppe && state.assign[x.id] === from)
      : [g];
    for (const x of who) { state.assign[x.id] = tableId; state.pins[x.id] = tableId; }
    evaluate(); save(); renderSaal();
    const t = tableById(tableId);
    const n = state.guests.filter(x => state.assign[x.id] === tableId).length;
    toast(`${who.length > 1 ? who.length + ' Personen' : fullName(g)} → Tisch ${t.nr}${n > t.cap ? ' (überbelegt!)' : ''}`);
  }

  /* Detail-Ansicht */
  document.addEventListener('click', e => {
    const c = e.target.closest('.gast, .open-list li[data-g]');
    if (c) openDrawer(+c.dataset.g);
  });
  function openDrawer(i) {
    const g = state.guests[i], p = prefs[i], e = evalRes ? evalRes.perGuest[i] : { items: [], status: 'neutral' };
    const t = tableById(state.assign[g.id]);
    const mates = state.guests.filter(x => x.gruppe && x.gruppe === g.gruppe && x !== g);
    $('#drawer-body').innerHTML = `
      <h2 id="drawer-title">${esc(fullName(g))}</h2>
      <dl class="dl">
        <dt>Tisch</dt><dd>${t ? `<strong>Tisch ${t.nr}</strong> · ${esc(t.bereich)}` : 'noch keiner'} ${state.pins[g.id] ? '📌 fixiert' : ''}</dd>
        <dt>Gruppe</dt><dd><span class="grp-dot" style="background:${groupColor(g.gruppe)}"></span>${esc(g.gruppe || '–')}${mates.length ? `<br><small class="muted">mit ${esc(mates.map(fullName).join(', '))}</small>` : ''}</dd>
        <dt>Präferenz</dt><dd>${g.praef ? '„' + esc(g.praef) + '“' : '<span class="muted">–</span>'}${!g.praef && mates.some(m => m.praef) ? '<br><small class="muted">(Wunsch steht bei der Gruppe)</small>' : ''}</dd>
        ${g.bemerkung ? `<dt>Bemerkung</dt><dd>${esc(g.bemerkung)}</dd>` : ''}
      </dl>
      <h3>Wünsche</h3>
      <ul class="wish-list">${e.items.length ? e.items.map(it => `<li><span class="st ${it.status}">${ST_ICON[it.status] || ''}</span><div>${esc(wishLabel(it))}<small>${it.status === 'ok' ? 'erfüllt' : esc(it.detail || (it.status === 'teil' ? 'teilweise erfüllt' : 'nicht erfüllt'))}</small></div></li>`).join('') : '<li class="muted">Keine Wünsche angegeben.</li>'}
      ${p.notes.map(n => `<li><span class="st neutral" style="color:var(--muted)">i</span><div>„${esc(n)}“<small>Notiz – wird nicht automatisch berücksichtigt</small></div></li>`).join('')}
      ${p.warnings.map(w => `<li><span class="st teil">!</span><div>${esc(w)}</div></li>`).join('')}</ul>
      <div class="drawer-actions">
        <label class="small muted">An Tisch setzen (wird fixiert)</label>
        <select id="drawer-move">${state.tables.map(x => `<option value="${x.id}" ${t && x.id === t.id ? 'selected' : ''}>Tisch ${x.nr} · ${esc(x.bereich)} (${evalRes ? evalRes.occ[state.tables.indexOf(x)] : 0}/${x.cap})</option>`).join('')}</select>
        <label class="check"><input type="checkbox" id="drawer-group" ${$('#move-group').checked ? 'checked' : ''}> ganze Gruppe mitnehmen</label>
        <button class="btn" id="drawer-apply">Verschieben</button>
        ${state.pins[g.id] ? '<button class="btn ghost" id="drawer-unpin">Fixierung lösen</button>' : ''}
      </div>`;
    $('#drawer').hidden = false;
    $('#drawer-apply').onclick = () => { moveGuest(i, $('#drawer-move').value, $('#drawer-group').checked); openDrawer(i); };
    const up = $('#drawer-unpin');
    if (up) up.onclick = () => { delete state.pins[g.id]; save(); renderSaal(); openDrawer(i); };
    $$('.gast.hl').forEach(x => x.classList.remove('hl'));
    $$(`.gast[data-g="${i}"]`).forEach(x => x.classList.add('hl'));
  }
  const closeDrawer = () => { $('#drawer').hidden = true; $$('.gast.hl').forEach(x => x.classList.remove('hl')); };
  $('#drawer-close').addEventListener('click', closeDrawer);
  $('#drawer').addEventListener('click', e => { if (e.target.id === 'drawer') closeDrawer(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

  /* ---------- Export ---------- */
  function updateTopButtons() {
    $('#btn-export').disabled = $('#btn-print').disabled = !hasPlan();
  }
  function sortedByTable() {
    const rows = [];
    for (const t of state.tables) {
      const list = state.guests.map((g, i) => i).filter(i => state.assign[state.guests[i].id] === t.id)
        .sort((a, b) => (state.guests[a].gruppe || '').localeCompare(state.guests[b].gruppe || '') || state.guests[a].nachname.localeCompare(state.guests[b].nachname, 'de'));
      rows.push({ t, list });
    }
    return rows;
  }
  function exportExcel() {
    evaluate();
    const wb = XLSX.utils.book_new();
    const plan = [['Tisch', 'Bereich', 'Platz', 'Vorname', 'Nachname', 'Gruppe / Buchung', 'Präferenzen', 'Wünsche', 'Bemerkung']];
    for (const { t, list } of sortedByTable()) {
      list.forEach((i, k) => {
        const g = state.guests[i];
        plan.push([t.nr, t.bereich, k + 1, g.vorname, g.nachname, g.gruppe, g.praef, ST_TEXT[evalRes.perGuest[i].status], g.bemerkung]);
      });
      if (!list.length) plan.push([t.nr, t.bereich, '', '(leer)', '', '', '', '', '']);
    }
    const ws1 = XLSX.utils.aoa_to_sheet(plan);
    ws1['!cols'] = [6, 12, 6, 14, 16, 26, 36, 22, 26].map(w => ({ wch: w }));
    ws1['!autofilter'] = { ref: `A1:I${plan.length}` };
    XLSX.utils.book_append_sheet(wb, ws1, 'Tischplan');

    const alpha = [['Nachname', 'Vorname', 'Tisch', 'Bereich']];
    state.guests.map((g, i) => i).sort((a, b) => state.guests[a].nachname.localeCompare(state.guests[b].nachname, 'de') || state.guests[a].vorname.localeCompare(state.guests[b].vorname, 'de'))
      .forEach(i => { const g = state.guests[i], t = tableById(state.assign[g.id]); alpha.push([g.nachname, g.vorname, t ? t.nr : '', t ? t.bereich : '']); });
    const ws2 = XLSX.utils.aoa_to_sheet(alpha);
    ws2['!cols'] = [18, 14, 7, 12].map(w => ({ wch: w }));
    XLSX.utils.book_append_sheet(wb, ws2, 'Gäste A–Z');

    const check = [['Gast', 'Tisch', 'Wunsch', 'Status', 'Details']];
    const STAT = { ok: 'erfüllt', teil: 'teilweise', nein: 'nicht erfüllt', konflikt: 'KONFLIKT' };
    evalRes.perGuest.forEach((e, i) => {
      const g = state.guests[i], t = tableById(state.assign[g.id]);
      for (const it of e.items) check.push([fullName(g), t ? t.nr : '', wishLabel(it), STAT[it.status] || it.status, it.detail || '']);
      for (const n of prefs[i].notes) check.push([fullName(g), t ? t.nr : '', '„' + n + '“', 'Notiz', 'nicht automatisch berücksichtigt']);
    });
    const ws3 = XLSX.utils.aoa_to_sheet(check);
    ws3['!cols'] = [22, 6, 34, 14, 60].map(w => ({ wch: w }));
    XLSX.utils.book_append_sheet(wb, ws3, 'Wunsch-Check');

    const tabs = [['Tisch', 'Bezeichnung', 'Bereich', 'Plätze', 'Belegt', 'Merkmale']];
    state.tables.forEach((t, k) => tabs.push([t.nr, t.name, t.bereich, t.cap, evalRes.occ[k], t.tags.join(', ')]));
    const ws4 = XLSX.utils.aoa_to_sheet(tabs);
    ws4['!cols'] = [6, 16, 12, 7, 7, 34].map(w => ({ wch: w }));
    XLSX.utils.book_append_sheet(wb, ws4, 'Tische');

    const d = new Date();
    XLSX.writeFile(wb, `Kabaeuske_Tischplan_${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.xlsx`);
  }
  $('#btn-export').addEventListener('click', exportExcel);

  function printPlan() {
    const date = new Date().toLocaleDateString('de-DE');
    let h = `<section class="p-page"><div class="p-head"><h1>-KABÄUSKE- · Tischplan</h1><span>${date} · ${state.guests.length} Gäste</span></div>`;
    for (const e of ebenen()) {
      h += `<div class="p-ebene">${esc(e.name)}</div><div class="p-grid">`;
      for (const t of e.tables) {
        const list = state.guests.filter(g => state.assign[g.id] === t.id);
        h += `<div class="p-tisch"><h3>Tisch ${t.nr} <small>(${list.length}/${t.cap})</small></h3><ol>${list.map(g => `<li>${esc(fullName(g))}</li>`).join('')}</ol></div>`;
      }
      h += '</div>';
    }
    h += '</section>';
    // Einlassliste A–Z
    const sorted = [...state.guests].sort((a, b) => a.nachname.localeCompare(b.nachname, 'de') || a.vorname.localeCompare(b.vorname, 'de'));
    h += `<section class="p-page"><div class="p-head"><h1>Einlassliste A–Z</h1><span>${date}</span></div><div class="p-list">`;
    let letter = '';
    for (const g of sorted) {
      const L = (g.nachname[0] || '?').toUpperCase();
      if (L !== letter) { letter = L; h += `<div class="letter">${esc(L)}</div>`; }
      const t = tableById(state.assign[g.id]);
      h += `<div><span>${esc(g.nachname)}, ${esc(g.vorname)}</span><strong>${t ? t.nr : '–'}</strong></div>`;
    }
    h += '</div></section>';
    // Tischkarten
    for (const t of state.tables) {
      const list = state.guests.filter(g => state.assign[g.id] === t.id);
      h += `<section class="p-card"><div class="wm">-KABÄUSKE-</div><div class="nr">${t.nr}</div><div>${esc(t.bereich)}</div><ul>${list.map(g => `<li>${esc(fullName(g))}</li>`).join('')}</ul></section>`;
    }
    $('#print-area').innerHTML = h;
    window.print();
  }
  $('#btn-print').addEventListener('click', printPlan);

  $('#btn-clear').addEventListener('click', resetAll);

  /* ---------- Start ---------- */
  load();
  reanalyze();
  updateTopButtons();
  const start = location.hash.slice(1);
  if (['gaeste', 'tische', 'saal'].includes(start)) show(start); else show('gaeste', true);
})();
