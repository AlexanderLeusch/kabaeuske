(() => {
  const panel = document.getElementById('view-anleitung');
  const booking = document.getElementById('view-buchung');
  const tab = document.querySelector('[data-view="anleitung"]');
  const bookTab = document.querySelector('[data-view="buchung"]');
  const steps = [
    ['Vorstellung wählen','Wähle im Reiter „Buchung“ einen Termin. Die Zahl der verfügbaren Tickets gilt nur für diese Vorstellung.','<b>10. OKT</b><span>Samstag · 20 Uhr</span>'],
    ['Personen und Art wählen','Wähle eine bis zehn Personen. Mit „Bereich selbst wählen“ entscheidest du im nächsten Schritt zwischen Parkett und Empore. Bei „Nur Ticket reservieren“ sucht das Theater auch den Bereich für euch aus.','<div class="guide-table">'+KabFurniture.tischSvg({nr:4,cap:8})+'</div>'],
    ['Parkett oder Empore wählen','Klicke auf „Weiter zum Saal“ und dann auf das Parkett oder eine der drei Emporen. Überall steht, wie viele Plätze frei sind. Deine Auswahl ist violett markiert. Der „Bühnenblick“ zeigt die Aussicht, „Plan“ die Übersicht in 2D. Den Tisch teilt euch das Team in diesem Bereich zu. Nur das Parkett ist ohne Stufen erreichbar. Bei „Nur Ticket“ entfällt dieser Schritt.','<svg viewBox="0 0 30 34" width="54" aria-hidden="true"><use href="#wood-chair" x="15" y="1"/></svg><span>Empore 2</span>'],
    ['Angaben prüfen','Prüfe Termin und Bereich. Klicke auf „Weiter zu den Angaben“. Trage deine E-Mail-Adresse und die fiktiven Vor- und Nachnamen aller Gäste ein. Du kannst angeben, mit wem ihr am Tisch sitzen möchtet. Klicke auf „Zahlungspflichtig reservieren“. Die Reservierung ist verbindlich, den Eintritt zahlst du vor Ort. Nichterscheinen wird als No-Show vermerkt. Im Testbetrieb zahlst du nichts.','<b>12,00 €</b><span>Vor Ort · bar oder Karte</span>'],
    ['Bestätigung sichern','Erst die Bestätigung sichert deine Buchung. Sie geht an deine E-Mail-Adresse. In Stoßzeiten kann das bis zu 60 Minuten dauern. Speichere sie zusätzlich direkt auf der Seite. Bis 14 Tage vor Beginn kannst du mit deinem Code die gesamte Reservierung stornieren. Für 2026 ist diese Frist abgelaufen.','<b>✓</b><span>Bestätigung</span>']
  ];
  const films = [
    ['bereich-waehlen','Bereich selbst wählen','Parkett oder Empore, mit Bühnenblick · 1 Minute'],
    ['nur-ticket','Nur Ticket reservieren','Wünsche angeben, wir teilen Bereich und Tisch zu · 1 Minute']
  ];
  panel.querySelector('h1').textContent = 'Buchungen in ' + steps.length + ' Schritten';
  panel.querySelector('.intro-text p').textContent = 'Von der Auswahl deiner Vorstellung bis zur Reservierungsbestätigung.';
  panel.querySelector('.guide-films').innerHTML = films.map(([file,title,text]) =>
    `<figure><video controls preload="none" playsinline poster="videos/${file}.jpg" src="videos/${file}.mp4" aria-label="Video ohne Ton: ${title}"></video><figcaption><strong>${title}</strong>${text}</figcaption></figure>`).join('');
  panel.querySelector('ol').innerHTML = steps.map(([title,text,visual],i) =>
    `<li><div class="step-number">Schritt <b>${i+1}</b></div><div><h2>${title}</h2><p>${text}</p></div><div class="guide-visual" aria-hidden="true">${visual}</div></li>`).join('');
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
