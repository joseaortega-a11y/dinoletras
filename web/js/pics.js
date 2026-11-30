// Dibujos (SVG) del juego: Rexi, objetos y escenas.
(function () {
  const INK = '#1E3A2B';

  // Rexi, en coordenadas 200x200
  function rexiG(c = {}) {
    const col = c.color || '#5DBB63', bel = c.belly || '#FFE7A3', sp = c.spikes || '#FF8A3D';
    const boca = c.boca === 'abierta'
      ? `<path d="M152 92 Q166 108 182 90 Z" fill="#7A2E2E" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
      : `<path d="M154 93 Q166 102 180 92" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    return `
    <path d="M62 128 C40 132 20 122 6 100 C24 112 44 114 66 108 Z" fill="${col}"/>
    <polygon points="44,112 48,94 60,106" fill="${sp}"/><polygon points="58,100 66,80 78,96" fill="${sp}"/>
    <polygon points="78,94 88,72 98,92" fill="${sp}"/><polygon points="98,94 108,76 114,96" fill="${sp}"/>
    <g class="pata1"><rect x="70" y="146" width="20" height="36" rx="9" fill="${col}"/></g>
    <g class="pata2"><rect x="104" y="146" width="20" height="36" rx="9" fill="${col}"/></g>
    <ellipse cx="92" cy="128" rx="46" ry="38" fill="${col}"/>
    <circle cx="70" cy="120" r="6" fill="${INK}" opacity=".1"/><circle cx="82" cy="106" r="4" fill="${INK}" opacity=".1"/><circle cx="62" cy="138" r="4" fill="${INK}" opacity=".1"/>
    <ellipse cx="104" cy="138" rx="26" ry="24" fill="${bel}"/>
    <path d="M108 112 C110 90 118 82 128 82 L150 98 C146 118 130 128 112 128 Z" fill="${col}"/>
    <path class="brazo" d="M124 124 Q138 126 140 138" stroke="${col}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <polygon points="114,56 120,36 132,50" fill="${sp}"/><polygon points="130,44 140,26 148,42" fill="${sp}"/>
    <ellipse cx="142" cy="70" rx="38" ry="34" fill="${col}"/>
    <ellipse cx="164" cy="82" rx="26" ry="20" fill="${col}"/>
    <g class="ojo"><circle cx="146" cy="60" r="12" fill="#fff"/><circle cx="150" cy="61" r="6.5" fill="${INK}"/><circle cx="152" cy="58" r="2.2" fill="#fff"/></g>
    <circle cx="180" cy="76" r="2.5" fill="${INK}"/>
    <circle cx="158" cy="87" r="6" fill="#FF9E9E" opacity=".6"/>
    ${boca}`;
  }
  function rexi(c = {}) {
    return `<svg class="rexi ${c.clase || ''}" viewBox="0 0 200 200" width="100%" height="100%" role="img" aria-label="Rexi, el dinosaurio">${rexiG(c)}</svg>`;
  }

  const huevoPath = 'M60 10c-24 0-42 40-42 66a42 42 0 0 0 84 0C102 50 84 10 60 10z';

  // Dibujos sencillos en 120x120
  const P = {
    arbol: `<rect x="53" y="66" width="14" height="46" rx="5" fill="#9A6236"/><circle cx="60" cy="46" r="34" fill="#5DBB63"/><circle cx="34" cy="60" r="22" fill="#4CA552"/><circle cx="86" cy="60" r="22" fill="#4CA552"/>`,
    estrella: `<path d="M60 8l15 32 35 4-26 24 7 35-31-17-31 17 7-35L10 44l35-4z" fill="#FFC93C" stroke="#D9A400" stroke-width="3" stroke-linejoin="round"/><circle cx="48" cy="58" r="4" fill="${INK}"/><circle cx="72" cy="58" r="4" fill="${INK}"/><path d="M50 72 Q60 80 70 72" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    iguana: `<path d="M8 84 C20 96 40 92 50 84" stroke="#2FA84F" stroke-width="8" fill="none" stroke-linecap="round"/><ellipse cx="66" cy="78" rx="26" ry="14" fill="#5DBB63"/><ellipse cx="96" cy="70" rx="16" ry="11" fill="#5DBB63"/><path d="M50 64 l4-8 4 8 4-8 4 8 4-8 4 8 4-8 4 8" stroke="#2F7D3A" stroke-width="3" fill="none"/><circle cx="100" cy="66" r="3.5" fill="${INK}"/><path d="M52 90 l-6 12 M80 90 l6 12" stroke="#4CA552" stroke-width="7" stroke-linecap="round"/>`,
    oso: `<circle cx="32" cy="34" r="16" fill="#9A6236"/><circle cx="88" cy="34" r="16" fill="#9A6236"/><circle cx="60" cy="64" r="44" fill="#B5793F"/><ellipse cx="60" cy="80" rx="20" ry="15" fill="#E8C49A"/><circle cx="44" cy="56" r="5" fill="${INK}"/><circle cx="76" cy="56" r="5" fill="${INK}"/><ellipse cx="60" cy="74" rx="7" ry="5" fill="${INK}"/>`,
    uva: `<path d="M60 18 q4-10 16-12" stroke="#2F7D3A" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="78" cy="14" rx="12" ry="6" fill="#5DBB63"/>${[[46, 34], [74, 34], [32, 56], [60, 56], [88, 56], [46, 78], [74, 78], [60, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" fill="#8E5CC4" stroke="#6A3C9E" stroke-width="2"/>`).join('')}`,
    sol: `<g stroke="#F08A24" stroke-width="7" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="60" y1="10" x2="60" y2="22" transform="rotate(${a} 60 60)"/>`).join('')}</g><circle cx="60" cy="60" r="30" fill="#FFC93C"/><circle cx="50" cy="56" r="3.5" fill="${INK}"/><circle cx="70" cy="56" r="3.5" fill="${INK}"/><path d="M50 68 Q60 76 70 68" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    luna: `<path d="M74 12 A48 48 0 1 0 108 82 A38 38 0 1 1 74 12 Z" fill="#FFE7A3" stroke="#D9B84A" stroke-width="3"/>`,
    huevo: `<path d="${huevoPath}" fill="#4FA3E0"/><path d="M28 70 l10-8 10 8 10-8 10 8 10-8 10 8 10-8" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round"/>`,
    volcan: `<polygon points="6,112 46,30 74,30 114,112" fill="#B96A3C"/><polygon points="46,30 74,30 66,46 58,38 52,48" fill="#FF8A3D"/><circle cx="56" cy="18" r="9" fill="#ddd"/><circle cx="70" cy="10" r="7" fill="#e8e8e8"/>`,
    nido: `<path d="${huevoPath}" fill="#FFE7A3" transform="translate(30 0) scale(.5)"/><path d="${huevoPath}" fill="#4FA3E0" transform="translate(56 6) scale(.5)"/><path d="M8 66 Q60 120 112 66 Z" fill="#B5793F"/><path d="M14 70 Q60 100 106 70 M20 80 Q60 104 100 80" stroke="#8A5A2E" stroke-width="4" fill="none"/>`,
    isla: `<rect x="0" y="70" width="120" height="50" rx="10" fill="#9FD8F2"/><ellipse cx="60" cy="84" rx="44" ry="14" fill="#E9D3A1"/><path d="M60 82 Q56 50 66 32" stroke="#9A6236" stroke-width="6" fill="none"/><path d="M66 32 q-24-4-32 12 M66 32 q22-8 30 10 M66 32 q4-18-10-22" stroke="#2F7D3A" stroke-width="8" fill="none" stroke-linecap="round"/>`,
    escamas: `<circle cx="60" cy="60" r="54" fill="#5DBB63"/><path d="M14 44 q12-16 24 0 q12-16 24 0 q12-16 24 0 q12-16 24 0 M14 68 q12-16 24 0 q12-16 24 0 q12-16 24 0 q12-16 24 0 M26 90 q12-16 24 0 q12-16 24 0 q12-16 24 0" stroke="#2F7D3A" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    hoja: `<path d="M20 100 C10 50 50 14 104 14 C104 70 70 106 20 100 Z" fill="#5DBB63"/><path d="M20 100 L84 34 M44 74 L40 50 M60 58 L76 62" stroke="#2F7D3A" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    alto: `<rect x="44" y="8" width="32" height="104" rx="8" fill="#B5793F"/><rect x="18" y="96" width="84" height="16" rx="6" fill="#8A5A2E"/><path d="M60 4 l8 12 h-16z" fill="#E5533D"/>`,
    ancla: `<circle cx="60" cy="22" r="12" fill="none" stroke="#2B7BBF" stroke-width="7"/><path d="M60 34 V104 M34 50 H86 M18 78 Q22 104 60 104 Q98 104 102 78" stroke="#2B7BBF" stroke-width="8" fill="none" stroke-linecap="round"/>`,
    insecto: `<ellipse cx="60" cy="68" rx="24" ry="32" fill="#E5533D"/><line x1="60" y1="40" x2="60" y2="100" stroke="${INK}" stroke-width="3"/><circle cx="50" cy="62" r="6" fill="${INK}"/><circle cx="70" cy="78" r="6" fill="${INK}"/><circle cx="60" cy="32" r="14" fill="${INK}"/><path d="M54 20 Q46 6 38 8 M66 20 Q74 6 82 8" stroke="${INK}" stroke-width="3" fill="none"/>`,
    tren: `<rect x="10" y="40" width="70" height="50" rx="8" fill="#E5533D"/><rect x="70" y="24" width="40" height="66" rx="8" fill="#2B7BBF"/><rect x="78" y="34" width="24" height="18" rx="3" fill="#CDEBF7"/><rect x="18" y="50" width="20" height="16" rx="3" fill="#CDEBF7"/><rect x="46" y="50" width="20" height="16" rx="3" fill="#CDEBF7"/><circle cx="30" cy="96" r="11" fill="${INK}"/><circle cx="60" cy="96" r="11" fill="${INK}"/><circle cx="92" cy="96" r="11" fill="${INK}"/><rect x="20" y="22" width="14" height="20" fill="#4A6553"/>`,
    flor: `<path d="M60 64 V112" stroke="#2F7D3A" stroke-width="7"/><ellipse cx="78" cy="92" rx="14" ry="7" fill="#5DBB63" transform="rotate(-30 78 92)"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="60" cy="26" rx="14" ry="20" fill="#FF8C8C" transform="rotate(${a} 60 46)"/>`).join('')}<circle cx="60" cy="46" r="13" fill="#FFC93C"/>`,
    globo: `<ellipse cx="60" cy="46" rx="34" ry="40" fill="#8E5CC4"/><path d="M54 86 h12 l-6 8z" fill="#6A3C9E"/><path d="M60 94 Q50 104 62 116" stroke="#4A6553" stroke-width="3" fill="none"/><ellipse cx="46" cy="30" rx="8" ry="12" fill="#fff" opacity=".4"/>`,
    fresa: `<path d="M60 112 C24 92 18 56 30 44 C44 34 76 34 90 44 C102 56 96 92 60 112 Z" fill="#E5533D"/><path d="M34 42 Q60 22 86 42 Q72 46 60 36 Q48 46 34 42 Z" fill="#2FA84F"/>${[[46, 60], [66, 58], [56, 76], [76, 76], [40, 78], [60, 94]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.5" ry="4" fill="#FFE7A3"/>`).join('')}`,
    clavo: `<rect x="30" y="14" width="60" height="14" rx="5" fill="#8FA39A"/><path d="M52 28 H68 V92 L60 110 L52 92 Z" fill="#A9B8B0"/>`,
    dragon: `<path d="M30 70 C14 64 10 46 22 40 C26 56 40 60 50 58" fill="#2FA84F"/><path d="M44 40 L60 14 L66 42 Z" fill="#FFC93C"/><ellipse cx="60" cy="74" rx="30" ry="24" fill="#5DBB63"/><circle cx="92" cy="50" r="20" fill="#5DBB63"/><circle cx="96" cy="46" r="4" fill="${INK}"/><path d="M84 30 l4-12 6 12" fill="#FF8A3D"/><path d="M108 56 q10 4 8 12" stroke="#FF8A3D" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="42" y="90" width="12" height="20" rx="5" fill="#4CA552"/><rect x="68" y="90" width="12" height="20" rx="5" fill="#4CA552"/>`,
    triceratops: `<path d="M30 72 C16 74 8 68 2 58 C14 62 24 62 32 60 Z" fill="#E5965A"/><rect x="40" y="78" width="12" height="26" rx="5" fill="#E5965A"/><rect x="66" y="78" width="12" height="26" rx="5" fill="#E5965A"/><ellipse cx="58" cy="68" rx="32" ry="22" fill="#E5965A"/><path d="M82 36 C96 22 116 28 116 48 C116 66 100 74 88 70 Z" fill="#F2B98A"/><ellipse cx="102" cy="62" rx="17" ry="14" fill="#E5965A"/><path d="M98 50 L102 30 L106 50 Z M108 52 L116 34 L114 54 Z" fill="#FFF6E8"/><path d="M114 62 L120 58 L115 68 Z" fill="#FFF6E8"/><circle cx="106" cy="58" r="3.5" fill="${INK}"/>`,
    braquiosaurio: `<path d="M22 86 C8 88 2 82 0 74 C10 78 18 78 26 76 Z" fill="#4FA3E0"/><rect x="34" y="88" width="12" height="26" rx="5" fill="#4FA3E0"/><rect x="62" y="88" width="12" height="26" rx="5" fill="#4FA3E0"/><ellipse cx="54" cy="82" rx="30" ry="18" fill="#4FA3E0"/><path d="M70 74 C78 50 82 30 92 16 L102 20 C96 36 90 56 82 80 Z" fill="#4FA3E0"/><ellipse cx="100" cy="16" rx="13" ry="9" fill="#4FA3E0"/><circle cx="104" cy="13" r="2.5" fill="${INK}"/>`,
    plateosaurio: `<path d="M20 70 C8 70 2 62 0 52 C10 58 18 60 26 60 Z" fill="#B48BE0"/><ellipse cx="50" cy="66" rx="26" ry="16" fill="#B48BE0"/><rect x="44" y="76" width="12" height="32" rx="5" fill="#8E5CC4"/><path d="M68 60 C76 46 82 36 90 30 L98 36 C90 44 84 56 76 70 Z" fill="#B48BE0"/><ellipse cx="98" cy="30" rx="14" ry="9" fill="#B48BE0"/><circle cx="100" cy="27" r="2.5" fill="${INK}"/><path d="M70 74 l8 10" stroke="#8E5CC4" stroke-width="6" stroke-linecap="round"/>`,
    dino: '',
  };

  function pic(nombre, extra = '') {
    if (nombre === 'dino') return rexi();
    const d = P[nombre];
    if (!d) return '';
    return `<svg viewBox="0 0 120 120" width="100%" height="100%" role="img" aria-label="${nombre}" ${extra}>${d}</svg>`;
  }

  // Escena 540x400 para frases y cuentos
  // o: { noche, volcan, rexi:{x,y,s,color}, mama, objetos:['huevo','huevoRoto','bebe','hojas','lluvia','estrellas','sol','luna','flores','nido','agua'] }
  function escena(o = {}) {
    const ob = o.objetos || [];
    const cielo = o.noche ? '#2E3A6B' : (o.cielo || '#CDEBF7');
    let s = `<svg viewBox="0 0 540 400" width="100%" height="100%" preserveAspectRatio="xMidYMax meet" aria-hidden="true" style="display:block; background:${cielo}">`;
    s += `<rect width="540" height="400" fill="${cielo}"/>`;
    if (o.noche || ob.includes('estrellas')) s += [[60, 50], [150, 30], [260, 70], [380, 40], [470, 90], [320, 20], [100, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#FFF6D6"/>`).join('');
    if (ob.includes('luna') || o.noche) s += `<g transform="translate(60 30) scale(.7)">${P.luna}</g>`;
    else if (ob.includes('sol') || !o.sinSol) s += `<g transform="translate(30 20) scale(.8)">${P.sol}</g>`;
    if (o.volcan !== false) {
      s += `<polygon points="300,300 410,90 440,90 540,300" fill="${o.noche ? '#5B4E7A' : '#B9A1D6'}"/><polygon points="410,90 440,90 432,112 424,100 418,114" fill="#FF8A3D"/>`;
      if (o.erupcion) s += `<path d="M425 90 C410 50 380 40 360 20 M425 90 C430 40 450 30 470 10 M425 90 C425 60 420 40 425 10" stroke="#FF8A3D" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="380" cy="30" r="8" fill="#E5533D"/><circle cx="465" cy="18" r="7" fill="#E5533D"/>`;
      else s += `<circle cx="430" cy="70" r="14" fill="#fff" opacity=".75"/><circle cx="450" cy="46" r="19" fill="#fff" opacity=".75"/>`;
    }
    if (ob.includes('lluvia')) { s += `<g transform="translate(140 30)"><ellipse cx="60" cy="30" rx="70" ry="28" fill="#9AA9B8"/><ellipse cx="130" cy="38" rx="50" ry="22" fill="#9AA9B8"/></g>`; for (let i = 0; i < 16; i++) s += `<line x1="${120 + i * 16}" y1="${90 + (i % 3) * 20}" x2="${112 + i * 16}" y2="${110 + (i % 3) * 20}" stroke="#4FA3E0" stroke-width="4" stroke-linecap="round"/>`; }
    s += `<path d="M0 290 Q270 250 540 300 V400 H0 Z" fill="${o.noche ? '#3F7A47' : '#8ED07F'}"/>`;
    if (ob.includes('agua')) s += `<path d="M300 330 Q400 310 540 330 V400 H260 Z" fill="#4FA3E0"/><path d="M330 350 q15-8 30 0 M400 345 q15-8 30 0 M460 360 q15-8 30 0" stroke="#CDEBF7" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    // helechos
    s += `<path d="M50 330 Q36 250 80 200" stroke="#2F7D3A" stroke-width="7" fill="none"/>
      <ellipse cx="84" cy="214" rx="40" ry="13" fill="#4CA552" transform="rotate(-30 84 214)"/>
      <ellipse cx="60" cy="260" rx="36" ry="12" fill="#4CA552" transform="rotate(25 60 260)"/>
      <ellipse cx="78" cy="300" rx="32" ry="11" fill="#4CA552" transform="rotate(-20 78 300)"/>`;
    if (ob.includes('flores')) s += [[150, 330], [200, 350], [480, 350]].map(([x, y]) => `<g transform="translate(${x - 15} ${y - 30}) scale(.25)">${P.flor}</g>`).join('');
    if (ob.includes('hojas')) s += `<g transform="translate(150 300) scale(.5) rotate(-20)">${P.hoja}</g><g transform="translate(200 320) scale(.4) rotate(10)">${P.hoja}</g>`;
    if (ob.includes('nido')) s += `<g transform="translate(150 280) scale(1)">${P.nido}</g>`;
    if (ob.includes('huevo')) s += `<g transform="translate(170 270) scale(.9)">${P.huevo}</g>`;
    if (ob.includes('huevoRoto')) s += `<g transform="translate(170 270) scale(.9)"><path d="${huevoPath}" fill="#4FA3E0"/><path d="M30 50 l12 10 10-14 12 12 10-12 12 10" stroke="${INK}" stroke-width="4" fill="none" stroke-linejoin="round"/></g>`;
    if (ob.includes('bebe')) s += `<g transform="translate(150 230) scale(.7)">${rexiG({ color: '#4FA3E0', spikes: '#FFC93C' })}</g><g transform="translate(160 320) scale(.9)"><path d="M18 40 L30 30 L40 42 L52 28 L64 42 L76 30 L90 40 C90 60 74 66 54 66 C34 66 18 60 18 40Z" fill="#4FA3E0"/></g>`;
    if (o.mama) s += `<g transform="translate(-40 60) scale(1.5)">${rexiG({ color: '#2FA84F', spikes: '#E5533D' })}</g>`;
    if (o.rexi !== false) {
      const r = o.rexi || {};
      s += `<g transform="translate(${r.x ?? 290} ${r.y ?? 160}) scale(${r.s ?? 1.25})">${rexiG({ color: r.color, boca: r.boca })}</g>`;
    }
    s += `</svg>`;
    return s;
  }

  const boca = {
    a: { rx: 34, ry: 30, txt: 'Abre grande la boca, como cuando Rexi bosteza: «aaaa».' },
    e: { rx: 40, ry: 14, txt: 'Estira los labios, como una sonrisa: «eeee».' },
    i: { rx: 44, ry: 7, txt: 'Sonríe mucho y casi cierra los dientes: «iiii».' },
    o: { rx: 22, ry: 22, txt: 'Haz la boca redonda, como un huevo: «oooo».' },
    u: { rx: 11, ry: 11, txt: 'Junta los labios como para dar un besito: «uuuu».' },
  };
  function bocaSvg(v) {
    const b = boca[v] || boca.a;
    return `<svg viewBox="0 0 140 110" width="140" height="110" role="img" aria-label="Así se pone la boca"><ellipse cx="70" cy="55" rx="62" ry="48" fill="#FFD9C2"/><ellipse cx="70" cy="60" rx="${b.rx}" ry="${b.ry}" fill="#7A2E2E" stroke="#E07A6A" stroke-width="6"/>${b.ry > 12 ? `<ellipse cx="70" cy="${60 + b.ry * .5}" rx="${b.rx * .55}" ry="${b.ry * .3}" fill="#FF8C8C"/>` : ''}</svg>`;
  }

  function cielo(o = {}) { return o.noche ? '#2E3A6B' : (o.cielo || '#CDEBF7'); }
  window.Pics = { cielo, rexi, rexiG, pic, escena, bocaSvg, boca, tiene: n => n === 'dino' || !!P[n] };
})();
