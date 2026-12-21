(() => {
  // Ein Stuhl als wiederverwendbare SVG-Vorlage. Die Lehnen zeigen von der Bühne weg.
  const roomSymbols = `<svg width="0" height="0" aria-hidden="true" style="position:absolute">
    <defs>
      <linearGradient id="oak" x2="0" y2="100%">
        <stop stop-color="#f6c37a"/><stop offset="1" stop-color="#bd783b"/>
      </linearGradient>
      <linearGradient id="linen" x2="0" y2="100%">
        <stop stop-color="#a067aa"/><stop offset="1" stop-color="#653268"/>
      </linearGradient>
      <g id="wood-chair" stroke="#995822" stroke-linejoin="round">
        <path d="M-10 2v24M10 2v24M-10 18v12M10 18v12" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M-10 3C-6 3-5 .3 0 .3S6 3 10 3V6.4H-10ZM-10 8.5H10V11.5H-10Z" fill="url(#oak)"/>
        <path d="M-10 25H10" stroke-width="1.6"/>
        <path d="M-9 16H9L11 21H-11Z" fill="url(#oak)"/>
        <rect x="-10" y="20" width="20" height="3" rx="1.5" fill="url(#oak)"/>
        <path d="M-8.5 20.8H8.5" stroke="#ffe0a6" stroke-width=".6"/>
      </g>
    </defs>
  </svg>`;

  function tischSvg(t, occupied = new Set(), showAvailability = false) {
    // Bis 8 Plätze in zwei Reihen mit seitlichen Stühlen, größere Tische mit schmaleren Stühlen.
    const n = Math.min(t.cap, 30);
    const sides = Math.min(2, Math.max(0, n - 6));
    const back = Math.ceil((n - sides) / 2);
    const front = n - sides - back;
    const markers = [];
    function chair(i, x, y, scale = 1) {
      const taken = occupied.has(i + 1);
      if (showAvailability) {
        markers.push(`<g transform="translate(${x} ${y + 10})" stroke="white" stroke-width="2">
          <circle r="8" fill="${taken ? '#bd243e' : '#118451'}"/>
          ${taken ? '<path d="M-3 -3L3 3M3 -3L-3 3" stroke-width="3" stroke-linecap="round"/>' : ''}
        </g>`);
      }
      return `<use href="#wood-chair" data-chair="${i + 1}" transform="translate(${x} ${y}) scale(${scale} 1)" class="${taken ? 'taken' : 'vacant'}"/>`;
    }
    function row(start, count, y) {
      const step = Math.min(27, 105 / count);
      return Array.from({ length: count }, (_, i) =>
        chair(start + i, 64 + (i - (count - 1) / 2) * step, y, Math.min(1, step / 26))).join('');
    }
    return `<svg class="bistro" viewBox="0 0 128 100" aria-hidden="true">
      <ellipse cx="64" cy="72" rx="53" ry="15" fill="#70462d" opacity=".11"/>
      ${row(0, back, 3)}
      ${sides ? chair(back, 14, 33) : ''}
      ${sides === 2 ? chair(back + 1, 114, 33) : ''}
      <path d="M64 49V72M47 76L64 70L81 76" fill="none" stroke="#362634" stroke-width="5"/>
      <ellipse cx="64" cy="44" rx="37" ry="22" fill="#251623"/>
      <ellipse cx="64" cy="40" rx="37" ry="22" fill="#433240"/>
      <path d="M39 25L77 18L89 56L51 62Z" fill="url(#linen)"/>
      <path d="M41 25L53 61M75 19L87 56" stroke="#ddadda" opacity=".5"/>
      <text x="64" y="49" text-anchor="middle" fill="white" font-size="${t.nr > 99 ? 16 : 24}" font-weight="700">${t.nr}</text>
      <g transform="translate(64 20)">
        <path d="M-4-4H4L3 4H-3Z" fill="#ffefdf"/>
        <circle cx="-4" cy="-5" r="4" fill="#ad316a"/><circle cx="4" cy="-6" r="4" fill="#dd74ac"/>
        <circle cy="-9" r="4" fill="#913a79"/><circle cy="-4" r="3" fill="#ffcce3"/>
      </g>
      ${row(back + sides, front, 64)}
      ${markers.join('')}
    </svg>`;
  }

  document.body.insertAdjacentHTML('afterbegin', roomSymbols);
  window.KabFurniture = { tischSvg };
})();
