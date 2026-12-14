(() => {
  const panel = document.getElementById('view-anleitung');
  const booking = document.getElementById('view-buchung');
  const tab = document.querySelector('[data-view="anleitung"]');
  const bookTab = document.querySelector('[data-view="buchung"]');
  const steps = [
    ['Vorstellung wählen','Wähle im Reiter „Buchung“ einen Termin. Die Zahl der verfügbaren Tickets gilt nur für diese Vorstellung.','<b>10. OKT</b><span>Samstag · 20 Uhr</span>'],
    ['Platz oder Ticket wählen','Mit „Platz selbst wählen“ bestimmst du Tisch und Stuhl. Bei „Nur Ticket reservieren“ übernimmt das Theater die Platzvergabe später. In beiden Fällen zählt deine Buchung für eine Person.','<div class="guide-table">'+KabFurniture.tischSvg({nr:4,cap:8})+'</div>'],
    ['Deinen Stuhl auswählen','Bei freier Platzwahl klickst du zuerst auf den Tisch und dann auf eine Stuhlnummer. Grau bedeutet belegt. Deine Auswahl ist violett markiert. Bei einem flexiblen Ticket entfällt dieser Schritt.','<svg viewBox="0 0 30 34" width="54" aria-hidden="true"><use href="#wood-chair" x="15" y="1"/></svg><span>Tisch 4 · Platz 6</span>'],
    ['Angaben prüfen','Prüfe Termin und Platz. Den Testnamen vergeben wir automatisch. Klicke auf „Kostenlos reservieren“. Die Reservierung ist kostenlos und ohne Kaufverpflichtung.','<b>12,00 €</b><span>Vor Ort · bar oder Karte</span>'],
    ['Bestätigung sichern','Erst die Bestätigung sichert deine Buchung. Speichere sie direkt, denn der E-Mail-Versand ist noch nicht aktiv. Für eine Stornierung wählst du denselben Termin und gibst unter „Testreservierung stornieren“ den persönlichen Code ein.','<b>✓</b><span>Bestätigung</span>']
  ];
  const admin = [
    ['Daten laden','Wähle unter „Buchung“ die Vorstellung und lade die Buchungen in die Gästeliste. Alternativ öffnest du unter „Gästeliste“ eine Excel-Datei. Ein Import ersetzt die lokale Planung. Sichere sie vorher über „Excel“.','<b>Excel</b><span>Gästeliste</span>'],
    ['Saal vorbereiten','Prüfe die Namen, Gruppen und Sitzwünsche. Unter „Tische“ siehst du die Kapazitäten. Die Online-Reservierung verwendet immer den Standardsaal.','<b>18</b><span>Tische · 136 Plätze</span>'],
    ['Gäste verteilen','Öffne „Saalplan“ und wähle „Automatisch verteilen“. Klicke auf einen Tisch, um seine Gäste zu sehen. Für Änderungen ziehst du einen Namen auf einen anderen Tisch oder öffnest die Gastdetails. Feste Reservierungen bleiben erhalten.','<div class="guide-table">'+KabFurniture.tischSvg({nr:8,cap:7})+'</div>'],
    ['Prüfen und ausgeben','Kontrolliere offene Wünsche, Konflikte und die Zahl der Gäste ohne Tisch. Die Planung ist eine lokale Kopie. Lade nach Buchungsschluss den aktuellen Stand, verteile die Plätze und exportiere oder drucke das Ergebnis. Melde dich anschließend ab.','<b>✓</b><span>Excel · Druck</span>']
  ];
  function draw(isAdmin) {
    const items = isAdmin ? admin : steps;
    panel.querySelector('h1').textContent = (isAdmin ? 'Tischplanung' : 'Buchungen') + ' in ' + items.length + ' Schritten';
    panel.querySelector('.intro-text p').textContent = isAdmin ? 'Von der Gästeliste zum fertigen Saalplan.' : 'Von der Auswahl deiner Vorstellung bis zur Reservierungsbestätigung.';
    panel.querySelector('ol').innerHTML = items.map(([title,text,visual],i) =>
      `<li><div class="step-number">Schritt <b>${i+1}</b></div><div><h2>${title}</h2><p>${text}</p></div><div class="guide-visual" aria-hidden="true">${visual}</div></li>`).join('');
    for (const button of panel.querySelectorAll('[data-guide]')) button.setAttribute('aria-pressed',String((button.dataset.guide==='master')===isAdmin));
  }
  panel.querySelectorAll('[data-guide]').forEach(button=>button.onclick=()=>draw(button.dataset.guide==='master'));
  function visitorView(guide) {
    if (!document.body.classList.contains('visitor')) return;
    booking.classList.toggle('active',!guide);
    panel.classList.toggle('active',guide);
    tab.classList.toggle('active',guide);
    bookTab.classList.toggle('active',!guide);
    window.scrollTo(0,0);
  }
  for (const button of [tab,bookTab,document.getElementById('btn-home'),panel.querySelector('[data-goto]')]) {
    button.addEventListener('click',()=>{
      if (!document.body.classList.contains('visitor')) return;
      history.replaceState(null,'',button===tab?'#anleitung':'#buchung');
      visitorView(button===tab);
    });
  }
  draw(false);
  window.addEventListener('hashchange',()=>visitorView(location.hash==='#anleitung'));
  visitorView(location.hash==='#anleitung');
})();
