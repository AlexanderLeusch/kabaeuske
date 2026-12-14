// Die Perspektive des Fotos passt zu vier Ebenen mit bis zu fünf Tischen.
(() => {
  const room = document.querySelector('#saal');
  const plan = document.querySelector('#plan');
  const photo = document.querySelector('#photo');
  function setPhoto(active) {
    room.classList.toggle('photo', active);
    plan.setAttribute('aria-pressed', String(!active));
    photo.setAttribute('aria-pressed', String(active));
    document.querySelector('#photo-note').hidden = !active;
  }
  function checkLayout() {
    const rows = [...room.querySelectorAll('.tier-tables')];
    photo.disabled = !rows.length || rows.length > 4 || rows.some(row => row.children.length > 5);
    photo.title = photo.disabled ? 'Das Foto zeigt bis zu vier Ebenen mit je fünf Tischen.' : 'Blick von der Bühne';
    if (photo.disabled) setPhoto(false);
  }
  plan.onclick = () => setPhoto(false);
  photo.onclick = () => setPhoto(true);
  new MutationObserver(checkLayout).observe(room, { childList: true });
  checkLayout();
})();
