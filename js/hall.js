(() => {
  const admin = !!document.getElementById('saal');
  const source = document.getElementById(admin?'saal':'mini-room');
  const flat = admin ? source : document.getElementById('flat');
  if (!admin) flat.insertAdjacentHTML('beforebegin','<div class="modes" role="group" aria-label="Ansicht"><button id="plan" aria-pressed="true">Plan</button></div>');
  const plan = document.getElementById('plan');
  plan.insertAdjacentHTML('beforebegin','<button id="spatial" hidden>3D</button>');
  const spatial = document.getElementById('spatial');
  const panel = document.createElement('div');
  panel.className = 'hall';
  panel.hidden = true;
  panel.innerHTML = '<div class="model"><canvas aria-hidden="true"></canvas><div class="pins"></div></div><div class="hall-bar"><button type="button">Alle Tische</button><strong></strong><button type="button">Bühnenblick</button></div>';
  flat.before(panel);
  const zones = document.createElement('div');
  zones.className = 'zone-strip';
  panel.prepend(zones);
  const [all,stage] = panel.querySelectorAll('button');
  let view, focus, use3d = true, failed = false, loading;
  function switchMode(on) {
    use3d = on;
    spatial.setAttribute('aria-pressed',String(on));
    flat.hidden = on;
    panel.hidden = !on;
    if (on) {
      plan.onclick?.();
      plan.setAttribute('aria-pressed','false');
      draw();
    } else if (!admin) plan.setAttribute('aria-pressed','true');
  }
  for(const button of [plan,document.getElementById('photo')]) button?.addEventListener('click',()=>switchMode(false));
  spatial.onclick = () => {focus = null; switchMode(true);};
  all.onclick = () => {focus = null; draw();};
  stage.onclick = () => {focus = 'stage'; draw();};
  if (!admin) document.getElementById('performance').addEventListener('change',()=>{focus=null;});
  function draw() {
    if (!view || panel.hidden || !source.children.length) return;
    const tables = [...source.querySelectorAll('button')];
    const data = new Map(tables.map(button=>[Number(button.dataset.nr || button.dataset.t),button]));
    const detail = data.get(focus);
    if (!detail && focus !== 'stage') focus = null;
    zones.hidden = !!focus;
    zones.replaceChildren();
    if (!focus) for (const row of source.querySelectorAll(admin?'.tier':':scope > div')) {
      const label = row.querySelector(admin?'.tier-label':'span');
      const item = document.createElement('div');
      item.textContent = label.firstChild.textContent;
      item.append(label.querySelector('small').cloneNode(true));
      zones.append(item);
    }
    all.disabled = !focus;
    stage.disabled = focus === 'stage';
    panel.querySelector('strong').textContent = detail ? 'Tisch '+focus : focus ? 'Blick von der Bühne' : 'Bühne ↓';
    view.draw(focus, (nr,n)=>{
      const table = data.get(nr);
      const target = n && !admin ? document.querySelector('#chairs [data-seat="'+n+'"]') : table;
      const taken = n && table.querySelector('[data-chair="'+n+'"]').classList.contains('taken');
      const status = n ? taken ? 'Belegt' : 'Verfügbar' : table.querySelector('.seat-count,.free-count').textContent;
      return {status,disabled:n ? taken : table.disabled, selected:(!n || !admin) && target?.getAttribute('aria-pressed')==='true',
        click:()=>{
          if (admin && n) return;
          focus = nr;
          target.click();
          if (admin) draw();
        }};
    },admin);
  }
  async function sync() {
    const rows = [...source.querySelectorAll(admin?'.tier-tables':':scope > div')].reverse().map(row=>
      [...row.querySelectorAll('button')].map(b=>({nr:Number(b.dataset.t||b.dataset.nr),cap:b.querySelectorAll('[data-chair]').length})));
    const valid = rows.length===4 && rows.every((row,i)=>row.length===(i<2?5:4) &&
      row.every((t,j)=>t.cap===(i<2?8:7) && t.nr===[1,6,11,15][i]+j));
    if (!valid || failed) {
      spatial.hidden = true;
      panel.hidden = true;
      flat.hidden = false;
      if (use3d) plan.setAttribute('aria-pressed','true');
      return;
    }
    try {
      if (!view) {
        loading ||= import('./viewer.js?v=20261221b').then(m=>m.viewer(panel,rows,draw));
        view = await loading;
      }
      spatial.hidden = false;
      if (use3d && source.children.length) switchMode(true);
    } catch (e) {
      failed=true;
      switchMode(false);
      spatial.hidden=true;
      console.warn('3D nicht verfügbar',e);
    }
  }
  new MutationObserver(sync).observe(source,{childList:true});
  sync();
})();
