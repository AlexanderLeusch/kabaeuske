(() => {
  const panel = document.getElementById('view-anleitung');
  const booking = document.getElementById('view-buchung');
  const tab = document.querySelector('[data-view="anleitung"]');
  const bookTab = document.querySelector('[data-view="buchung"]');
  const steps = [
    ['Vorstellung wählen','Wähle im Reiter „Buchung“ einen Termin. Die Zahl der verfügbaren Tickets gilt nur für diese Vorstellung.','<b>10. OKT</b><span>Samstag · 20 Uhr</span>'],
    ['Personen und Art wählen','Wähle eine bis zehn Personen. Mit „Platz selbst wählen“ bestimmst du im nächsten Schritt Tisch und Stuhl. Bei „Nur Ticket reservieren“ übernimmt das Theater die Platzvergabe später.','<div class="guide-table">'+KabFurniture.tischSvg({nr:4,cap:8})+'</div>'],
    ['Deinen Stuhl auswählen','Klicke auf „Weiter zur Platzwahl“. Dort klickst du zuerst auf den Tisch und dann auf eine Stuhlnummer. Grün bedeutet frei, Rot bedeutet belegt. Mit „Alle Tische“ kommst du zurück. Über „Plan“ wechselst du zur Übersicht in 2D. Deine Auswahl ist violett markiert. Bei einem flexiblen Ticket entfällt dieser Schritt.','<svg viewBox="0 0 30 34" width="54" aria-hidden="true"><use href="#wood-chair" x="15" y="1"/></svg><span>Tisch 4 · Platz 6</span>'],
    ['Angaben prüfen','Prüfe Termin und Platz. Klicke auf „Weiter zu den Angaben“. Trage deine E-Mail-Adresse und die fiktiven Vor- und Nachnamen aller Gäste ein. Ohne festen Platz kannst du angeben, mit wem ihr sitzen möchtet und welcher Bereich euch gefällt. Klicke auf „Zahlungspflichtig reservieren“. Die Reservierung ist verbindlich, den Eintritt zahlst du vor Ort. Nichterscheinen wird als No-Show vermerkt. Im Testbetrieb zahlst du nichts.','<b>12,00 €</b><span>Vor Ort · bar oder Karte</span>'],
    ['Bestätigung sichern','Erst die Bestätigung sichert deine Buchung. Sie geht an deine E-Mail-Adresse. Speichere sie zusätzlich direkt auf der Seite. Bis 14 Tage vor Beginn kannst du mit deinem Code die gesamte Reservierung stornieren. Für 2026 ist diese Frist abgelaufen.','<b>✓</b><span>Bestätigung</span>']
  ];
  const admin = [
    ['Daten laden','Wähle im Saalplan die Vorstellung und klicke auf „Laden & verteilen“. Freie Tickets werden automatisch zugeteilt. Mit „Als Excel speichern“ erhältst du dieselben Daten als Gästeliste. Du kannst sie bearbeiten und unter „Excel-Import“ wieder öffnen. Ein Import ersetzt die lokale Planung. Sichere sie vorher über „Excel“.','<b>Excel</b><span>Gästeliste</span>'],
    ['Saal vorbereiten','Prüfe die Namen, Gruppen und Sitzwünsche. Unter „Tische“ siehst du die Kapazitäten. Die Online-Reservierung verwendet immer den Standardsaal.','<b>18</b><span>Tische · 136 Plätze</span>'],
    ['Gäste verteilen','Bei Bedarf kannst du über „Automatisch verteilen“ neu planen. Klicke auf einen Tisch, um seine Gäste zu sehen. In der Ansicht „Plan“ ziehst du einen Namen auf einen anderen Tisch oder öffnest die Gastdetails. Feste Reservierungen bleiben erhalten.','<div class="guide-table">'+KabFurniture.tischSvg({nr:8,cap:7})+'</div>'],
    ['Prüfen und ausgeben','Kontrolliere offene Wünsche, Konflikte und die Zahl der Gäste ohne Tisch. Die Planung ist eine lokale Kopie. Lade nach Buchungsschluss den aktuellen Stand, verteile die Plätze und exportiere oder drucke das Ergebnis. Melde dich anschließend ab.','<b>✓</b><span>Excel · Druck</span>']
  ];
  const films = [
    ['platz-selbst-waehlen','Platz selbst wählen','Mit Tisch, Stuhl und Bühnenblick · 1 Minute'],
    ['nur-ticket','Nur Ticket reservieren','Wünsche angeben, wir teilen den Platz zu · 1 Minute'],
    ['tischzuteilung','Automatische Tischzuteilung','So verteilt der Tischplaner die Gäste · 1,5 Minuten']
  ];
  function draw(isAdmin) {
    const items = isAdmin ? admin : steps;
    panel.querySelector('h1').textContent = (isAdmin ? 'Tischplanung' : 'Buchungen') + ' in ' + items.length + ' Schritten';
    panel.querySelector('.intro-text p').textContent = isAdmin ? 'Von der Gästeliste zum fertigen Saalplan.' : 'Von der Auswahl deiner Vorstellung bis zur Reservierungsbestätigung.';
    // Im Tischplaner steht der Film zur Zuteilung vorn.
    const shown = isAdmin ? [films[2],films[0],films[1]] : films;
    panel.querySelector('.guide-films').innerHTML = shown.map(([file,title,text]) =>
      `<figure><video controls preload="none" playsinline poster="videos/${file}.jpg" src="videos/${file}.mp4" aria-label="Video ohne Ton: ${title}"></video><figcaption><strong>${title}</strong>${text}</figcaption></figure>`).join('');
    panel.querySelector('ol').innerHTML = items.map(([title,text,visual],i) =>
      `<li><div class="step-number">Schritt <b>${i+1}</b></div><div><h2>${title}</h2><p>${text}</p></div><div class="guide-visual" aria-hidden="true">${visual}</div></li>`).join('');
  }
  draw(!booking);
  if (!booking) return;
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
      window.dispatchEvent(new Event('booking-navigation'));
    });
  }
  window.addEventListener('hashchange',()=>visitorView(location.hash==='#anleitung'));
  visitorView(location.hash==='#anleitung');
})();
