(() => {
  'use strict';
  const base = 'https://kabaeuske-platzreservierung.alexander-leusch01.chatgpt.site';
  const el = id => document.getElementById(id);
  const event = el('performance');
  const dates = ['09-25','09-26','09-27','09-28','10-02','10-03','10-04','10-08','10-09','10-10','10-11','10-15','10-16','10-17','10-18'];
  for (const day of dates) {
    const key = '2026-' + day;
    const d = new Date(key + 'T12:00:00');
    const label = d.toLocaleDateString('de-DE',{ weekday:'short', day:'2-digit', month:'2-digit', year:'numeric' });
    const suffix = {'09-25':' · Premiere','09-28':' · Seniorenvorstellung','10-18':' · Dernière'}[day] || '';
    const time = day === '09-28' ? '14:30' : d.getDay() === 0 ? '17:00' : '20:00';
    event.add(new Option(label + ' · ' + time + ' Uhr' + suffix, key));
  }
  async function request(path, options = {}, show = event.value) {
    const response = await fetch(base + path + '?show=' + show, { cache:'no-store', ...options, signal:AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(response.status);
    return response.json();
  }
  window.KabSeason = { request };
})();
