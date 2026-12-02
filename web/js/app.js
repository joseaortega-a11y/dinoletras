// Núcleo: escalado, navegación, mapa, premio y zona de papás.
(function () {
  const stage = document.getElementById('stage');
  const { MUNDOS, ISLAS, TODOS, islaDe } = Datos;
  const LUGAR_ISLA = { letras: 'ISLA DE LAS LETRAS', trazos: 'ISLA DE LOS TRAZOS', numeros: 'ISLA DE LOS NÚMEROS' };

  // ---------- Iconos ----------
  const sv = (d, w = 28, extra = '') => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const I = {
    atras: (w) => sv('<path d="M15 18l-6-6 6-6"/>', w),
    sig: (w) => sv('<path d="M9 18l6-6-6-6"/>', w),
    voz: (w) => sv('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>', w),
    mudo: (w) => sv('<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M16 9l5 6M21 9l-5 6"/>', w),
    mic: (w) => sv('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>', w),
    play: (w = 28) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" aria-hidden="true"><polygon points="7,4 20,12 7,20" fill="currentColor"/></svg>`,
    pausa: (w = 28) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.5" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1.5" fill="currentColor"/></svg>`,
    candado: (w) => sv('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', w),
    lapiz: (w) => sv('<path d="M4 20l4-1L19 8a2.1 2.1 0 0 0-3-3L5 16z"/><path d="M14 7l3 3"/>', w),
    libro: (w) => sv('<path d="M2 5c3-1.5 6-1.5 10 0v15c-4-1.5-7-1.5-10 0z"/><path d="M22 5c-3-1.5-6-1.5-10 0v15c4-1.5 7-1.5 10 0z"/>', w),
    check: (w) => sv('<path d="M5 12l5 5 9-10"/>', w),
    borrar: (w) => sv('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>', w),
    estrella: (w = 24, f = '#FFC93C') => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" fill="${f}" stroke="#B38600" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
    huevo: (w = 26, f = '#B5E3F7', s = '#2B7BBF') => `<svg width="${w}" height="${w * 1.15}" viewBox="0 0 24 28" aria-hidden="true"><path d="M12 2c-5 0-9 8-9 14a9 9 0 0 0 18 0C21 10 17 2 12 2z" fill="${f}" stroke="${s}" stroke-width="1.5"/></svg>`,
    casa: (w) => sv('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>', w),
    ampliar: (w) => sv('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', w),
    reducir: (w) => sv('<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>', w),
  };

  // ---------- Escalado ----------
  function ajustar() {
    const s = Math.min(innerWidth / 1280, innerHeight / 800);
    stage.style.transform = `translate(${(innerWidth - 1280 * s) / 2}px, ${(innerHeight - 800 * s) / 2}px) scale(${s})`;
  }
  addEventListener('resize', ajustar); ajustar();

  // ---------- Pantalla completa ----------
  const de = document.documentElement;
  const Completa = {
    puede: !!(document.fullscreenEnabled || document.webkitFullscreenEnabled),
    activa: () => !!(document.fullscreenElement || document.webkitFullscreenElement),
    async poner() {
      try {
        if (de.requestFullscreen) await de.requestFullscreen({ navigationUI: 'hide' });
        else if (de.webkitRequestFullscreen) de.webkitRequestFullscreen();
        // en celulares, dejarlo fijo en horizontal
        if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => { });
      } catch (e) { }
    },
    quitar() {
      try { if (document.exitFullscreen) document.exitFullscreen().catch(() => { }); else if (document.webkitExitFullscreen) document.webkitExitFullscreen(); } catch (e) { }
    },
    alternar() { Completa.activa() ? Completa.quitar() : Completa.poner(); },
    boton: () => Completa.puede ? `<button class="ico" data-completa aria-label="Pantalla completa">${Completa.activa() ? I.reducir(26) : I.ampliar(26)}</button>` : '',
  };
  const alCambiarCompleta = () => {
    document.querySelectorAll('[data-completa]').forEach(b => { b.innerHTML = Completa.activa() ? I.reducir(26) : I.ampliar(26); b.setAttribute('aria-label', Completa.activa() ? 'Salir de pantalla completa' : 'Pantalla completa'); });
    setTimeout(ajustar, 100);
  };
  document.addEventListener('fullscreenchange', alCambiarCompleta);
  document.addEventListener('webkitfullscreenchange', alCambiarCompleta);
  document.addEventListener('click', e => { if (e.target.closest('[data-completa]')) { Sfx.toque(); Completa.alternar(); } });
  // F11 hace lo mismo en la PC; tecla F también
  addEventListener('keydown', e => { if ((e.key === 'f' || e.key === 'F') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) Completa.alternar(); });

  // ---------- Ayudas ----------
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const azar = a => a[Math.floor(Math.random() * a.length)];
  const ALABA = ['¡Muy bien!', '¡Excelente!', '¡Rugido de campeón!', '¡Bien hecho!', '¡Lo lograste!', '¡Súper!'];
  const ANIMO = ['Casi. Inténtalo otra vez.', 'Ese no. ¡Tú puedes!', 'Uy, vuelve a intentarlo.'];

  function pop(html, ms = 1300) {
    const p = document.createElement('div');
    p.className = 'pop'; p.innerHTML = html;
    stage.appendChild(p);
    requestAnimationFrame(() => p.classList.add('ver'));
    setTimeout(() => { p.classList.remove('ver'); setTimeout(() => p.remove(), 300); }, ms);
  }
  function confeti(n = 60) {
    const c = document.createElement('div'); c.className = 'confeti';
    const cols = ['#FFC93C', '#E5533D', '#2B7BBF', '#2FA84F', '#8E5CC4', '#FF8A3D'];
    for (let i = 0; i < n; i++) {
      const e = document.createElement('i');
      e.style.left = Math.random() * 1280 + 'px'; e.style.background = azar(cols);
      e.style.animationDelay = Math.random() * .6 + 's'; e.style.animationDuration = 1.2 + Math.random() * 1 + 's';
      c.appendChild(e);
    }
    stage.appendChild(c); setTimeout(() => c.remove(), 3000);
  }
  function alabar(decir = true) {
    const t = azar(ALABA);
    Sfx.bien(); pop(`${I.estrella(48)} ${t}`);
    if (decir) return Voz.decir(t);
    return Promise.resolve();
  }
  function animo(extra) {
    const t = azar(ANIMO);
    Sfx.mal();
    return Voz.decir(extra ? t + ' ' + extra : t);
  }
  function sacudir(el) { el.classList.remove('sacude'); void el.offsetWidth; el.classList.add('sacude'); }

  // Texto → palabras clicables (con sílabas opcionales)
  function palabrasHtml(texto, { silabas: sil = false, desde = 0 } = {}) {
    let i = desde;
    return texto.split(/\s+/).map(tok => {
      const m = tok.match(/^([¡¿«"]*)(.*?)([.,;:!?»"]*)$/);
      const pre = m[1], w = m[2], post = m[3];
      let cuerpo = esc(w);
      if (sil && w.length > 2) cuerpo = window.silabas(w).map(esc).join('<span class="sil-sep">-</span>');
      return `${esc(pre)}<span class="pal" data-i="${i++}" data-w="${esc(w)}">${cuerpo}</span>${esc(post)}`;
    }).join(' ');
  }
  const soloPalabras = t => t.split(/\s+/).map(x => x.replace(/^[¡¿«"]+|[.,;:!?»"]+$/g, '')).filter(Boolean);

  // Botón «Ahora tú»: graba, reconoce (si se puede) y responde
  async function ahoraTu(btn, esperado, { reconocer = true, max = 6000, onOido } = {}) {
    if (btn.classList.contains('grabando')) return null;
    const txt = btn.innerHTML;
    btn.classList.add('grabando');
    btn.innerHTML = `${I.mic(26)} Te escucho…`;
    const r = await Mic.escuchar({ max, reconocer: reconocer && Mic.puedeReconocer });
    btn.classList.remove('grabando'); btn.innerHTML = txt;
    if (r.error) { pop('Necesito el micrófono', 1800); Voz.decir('Para escucharte necesito el micrófono. Pide ayuda a un adulto.'); return r; }
    let p = null;
    if (reconocer && Mic.puedeReconocer && r.oido != null) p = Mic.parecido(r.oido, esperado);
    if (onOido) onOido(r, p);
    if (p != null && p >= 0.6) { await alabar(); }
    else if (p != null && p > 0) { Sfx.mal(); await Voz.decir('¡Casi! Escucha tu voz y vuelve a intentarlo.'); await Mic.reproducir(r.audio); }
    else if (r.audio) { pop(`${I.voz(40)} Así suenas tú`, 1600); await Mic.reproducir(r.audio); await alabar(); }
    return { ...r, parecido: p };
  }

  // ---------- Navegación ----------
  function ir(h) { if (location.hash === h) render(); else location.hash = h; }
  addEventListener('hashchange', render);

  function pantalla(clase, tema) {
    Voz.callar();
    stage.innerHTML = '';
    const p = document.createElement('div');
    p.className = 'pantalla ' + (clase || '');
    if (tema) { p.style.setProperty('--bg', tema.bg); p.style.setProperty('--borde', tema.borde); p.style.setProperty('--kick', tema.kick); }
    stage.appendChild(p);
    document.body.style.background = tema ? tema.bg : '#F3F8EA';
    return p;
  }

  let iniciado = false;
  function render() {
    const h = location.hash.replace(/^#/, '').split('/');
    if (!iniciado) return inicio();
    if (h[0] === 'm' && h[1]) return correr(h[1], +h[2] || 0);
    if (h[0] === 'premio') return premio(h[1], +h[2] || 3);
    if (h[0] === 'papas') return papas();
    if (h[0] === 'i' && h[1]) return mapa(h[1]);
    return islas();
  }

  // ---------- Inicio (toque para activar voz y sonido) ----------
  function inicio() {
    const p = pantalla('', { bg: '#2F7D3A', borde: '#1F5A28', kick: '#fff' });
    p.innerHTML = `
      <div style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px">
        <div class="flota" style="width:340px; height:340px">${Pics.rexi()}</div>
        <h1 style="font:700 96px/1 Fredoka, sans-serif; color:#fff; letter-spacing:.01em">Dino<span style="color:#FFC93C">Letras</span></h1>
        <p style="font:400 26px Andika, sans-serif; color:#E3F5DA; margin-bottom:22px">Aprende a leer, escribir y contar con Rexi</p>
        <button class="btn naranja grande" id="empezar">${I.play(32)} ¡Toca para jugar!</button>
      </div>
      <div style="position:absolute; right:28px; top:24px">${Completa.boton()}</div>`;
    p.querySelector('#empezar').onclick = () => {
      iniciado = true; Sfx.on = Estado.get().sonido !== false;
      // en celulares y tablets se pone en pantalla completa al empezar
      if (matchMedia('(pointer: coarse)').matches && !matchMedia('(display-mode: fullscreen)').matches && !Completa.activa()) Completa.poner();
      Sfx.rugido();
      if (pendiente) { const c = pendiente; pendiente = null; return pasar(c); }
      render();
    };
  }

  // ---------- Mapa ----------
  const POS = [[110, 520], [270, 420], [450, 465], [625, 370], [730, 225], [565, 130], [380, 175], [205, 95]];
  function curva(pts) {
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`;
    }
    return d;
  }
  function iconoMundo(m, w = 44) {
    if (m.icono === 'lapiz') return I.lapiz(w);
    if (m.icono === 'libro' || m.icono === 'cuento') return I.libro(w);
    if (m.icono === 'frase') return `<span style="font:700 30px Andika, sans-serif">Aa</span>`;
    return `<span style="font:700 ${m.icono.length > 3 ? 24 : 30}px Andika, sans-serif">${m.icono}</span>`;
  }

  // Cabecera con el nombre, estrellas, huevos y botones (islas y mapas)
  function cabecera(st, volver) {
    const totalEstrellas = Object.values(st.estrellas).reduce((a, b) => a + b, 0);
    return `
      <header class="hdr" style="padding-bottom:8px">
        ${volver ? `<a class="ico" href="#" aria-label="Volver a las islas">${I.casa()}</a>` : ''}
        <div class="fila" style="flex:1">
          <div style="width:56px; height:56px; border-radius:18px; background:#FFC93C; display:flex; align-items:center; justify-content:center; font:700 26px Fredoka, sans-serif">${esc((st.nombre || 'R')[0].toUpperCase())}</div>
          <div style="display:flex; flex-direction:column"><span class="kick">${volver || 'EXPLORADOR'}</span><span style="font:700 26px Fredoka, sans-serif">${esc(st.nombre || 'Sin nombre')}</span></div>
        </div>
        <span class="pastilla">${I.estrella(26)} ${totalEstrellas}</span>
        <span class="pastilla">${I.huevo(22)} ${st.huevos.length} ${st.huevos.length === 1 ? 'huevo' : 'huevos'}</span>
        ${Completa.boton()}
        <button class="ico ${st.sonido !== false ? 'azul' : ''}" id="sonido" aria-label="Efectos de sonido">${st.sonido !== false ? I.voz() : I.mudo()}</button>
        <button class="ico" id="papas" aria-label="Zona de papás y maestros">${I.candado(26)}</button>
      </header>`;
  }
  function botonesCabecera(p, st, rehacer) {
    p.querySelector('#sonido').onclick = () => { Estado.set({ sonido: st.sonido === false }); Sfx.on = Estado.get().sonido; rehacer(); };
    p.querySelector('#papas').onclick = () => ir('#papas');
  }

  // ---------- Las tres islas ----------
  const ARTE = {
    letras: `<span style="font:700 112px/1 Andika, sans-serif; color:#fff; letter-spacing:.02em">abc</span>`,
    trazos: `<svg width="200" height="160" viewBox="0 0 200 160" aria-hidden="true"><path d="M30 130 V50 M30 70 C30 30 90 30 90 70 V130 M90 70 C90 30 150 30 150 70 V130" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-dasharray="0 26"/><g transform="translate(150 96) rotate(-35)"><rect x="-10" y="-80" width="20" height="64" rx="4" fill="#2B7BBF"/><rect x="-10" y="-54" width="20" height="10" fill="#1C5A8F"/><path d="M-10 -16 L0 6 L10 -16 Z" fill="#F2D6A2"/><path d="M-3 -2 L0 6 L3 -2 Z" fill="#2B7BBF"/></g><circle cx="30" cy="50" r="13" fill="#2FA84F" stroke="#fff" stroke-width="4"/></svg>`,
    numeros: `<span style="font:700 96px/1 Andika, sans-serif; color:#fff">1+2</span>`,
  };
  let ultimoSaludoIslas = '';
  function islas() {
    const st = Estado.get();
    const p = pantalla('', { bg: '#F3F8EA', borde: '#D5E5C6', kick: '#4A6553' });
    const saludo = st.nombre ? `¡Hola, ${st.nombre}!` : '¡Hola! Soy Rexi.';
    const msg = '¿Qué quieres hacer hoy? Leer, escribir o contar.';
    const tarjetas = ISLAS.map(is => {
      const hechos = is.mundos.filter(m => st.estrellas[m.id]).length;
      const est = is.mundos.reduce((a, m) => a + (st.estrellas[m.id] || 0), 0);
      return `<a class="isla" href="#i/${is.id}" style="--sombra:${is.sombra}" aria-label="${is.nombre}: ${is.verbo}">
        <span class="arte" style="background:${is.color}">${ARTE[is.id]}</span>
        <h2>${is.nombre}</h2>
        <span class="verbo">${is.verbo}</span>
        <span class="fila" style="gap:14px; font:700 19px Fredoka, sans-serif; color:#4A6553"><span class="fila" style="gap:4px">${I.estrella(22)} ${est}</span><span>${hechos} de ${is.mundos.length} mundos</span></span>
        <span class="btn naranja" style="margin-top:auto; width:100%">${I.play(26)} Jugar</span>
      </a>`;
    }).join('');
    p.innerHTML = `
      ${cabecera(st)}
      <div style="display:flex; gap:24px; padding:8px 32px 32px; flex:1; min-height:0">
        <aside style="width:270px; display:flex; flex-direction:column; justify-content:flex-end; gap:12px">
          <div class="burbuja">
            <p style="font:700 28px/1.25 Andika, sans-serif">${esc(saludo)}</p>
            <p style="margin-top:8px; font:400 22px/1.35 Andika, sans-serif; color:#4A6553">${msg}</p>
            <button class="btn azul chico" id="oirRexi" style="margin-top:14px">${I.voz(22)} Escuchar</button>
            <div style="position:absolute; bottom:-18px; left:100px; border-left:18px solid transparent; border-right:18px solid transparent; border-top:20px solid #fff"></div>
          </div>
          <div class="flota" style="width:250px; height:250px; align-self:center">${Pics.rexi()}</div>
        </aside>
        <section aria-label="Islas" style="flex:1; display:flex; gap:22px; min-width:0">${tarjetas}</section>
      </div>`;
    const decirMsg = () => Voz.decir(saludo + ' ' + msg);
    p.querySelector('#oirRexi').onclick = decirMsg;
    botonesCabecera(p, st, islas);
    if (ultimoSaludoIslas !== saludo) {
      ultimoSaludoIslas = saludo;
      setTimeout(() => { if (stage.contains(p)) decirMsg(); }, 400);
    }
  }

  function mapa(islaId) {
    const isla = ISLAS.find(x => x.id === islaId);
    if (!isla) return ir('#');
    const MS = isla.mundos;
    const pos = POS.slice(0, MS.length);
    const st = Estado.get();
    const p = pantalla('', { bg: '#F3F8EA', borde: '#D5E5C6', kick: '#4A6553' });
    const sig = Estado.siguiente(isla.id);
    const ms = MS[sig];
    const saludo = st.nombre ? `¡Hola, ${st.nombre}!` : '¡Hola! Soy Rexi.';
    const terminado = MS.every(m => st.estrellas[m.id]);
    const msg = terminado ? '¡Terminaste todos los mundos de esta isla! Puedes jugar otra vez para ganar más estrellas.' : `Hoy jugamos en: ${ms.lugar.toLowerCase().replace(/^./, c => c.toUpperCase())}.`;

    const nodos = MS.map((m, i) => {
      const [x, y] = pos[i];
      const abierto = Estado.abierto(m.id), est = st.estrellas[m.id] || 0, actual = i === sig && !terminado;
      if (!abierto) return `<button class="nodo cerrado" data-cerrado="${i}" style="left:${x}px; top:${y - 40}px" aria-label="${m.nombre}, bloqueado"><span class="bola">${I.candado(30)}</span><span class="nom">${m.nombre}</span></button>`;
      const estrellas = est ? `<span style="display:flex; gap:2px">${[1, 2, 3].map(k => I.estrella(20, k <= est ? '#FFC93C' : '#fff')).join('')}</span>` : '';
      return `<a class="nodo ${actual ? 'actual' : ''}" href="#m/${m.id}" style="left:${x}px; top:${y - (actual ? 54 : 46)}px" aria-label="Mundo ${m.n}, ${m.nombre}">
        <span class="bola" style="background:${m.color}; color:${m.texto}; ${actual ? '' : `box-shadow:0 6px 0 ${m.sombra}`}">${iconoMundo(m)}</span>
        <span class="nom">${m.nombre}</span>${estrellas}</a>`;
    }).join('');

    p.innerHTML = `
      ${cabecera(st, LUGAR_ISLA[isla.id])}
      <div style="display:flex; gap:24px; padding:8px 32px 28px; flex:1; min-height:0">
        <aside style="width:300px; display:flex; flex-direction:column; justify-content:flex-end; gap:12px">
          <div class="burbuja">
            <p style="font:700 28px/1.25 Andika, sans-serif">${esc(saludo)}</p>
            <p style="margin-top:8px; font:400 22px/1.35 Andika, sans-serif; color:#4A6553">${esc(msg)}</p>
            <button class="btn azul chico" id="oirRexi" style="margin-top:14px">${I.voz(22)} Escuchar</button>
            <div style="position:absolute; bottom:-18px; left:110px; border-left:18px solid transparent; border-right:18px solid transparent; border-top:20px solid #fff"></div>
          </div>
          <div class="flota" style="width:270px; height:270px; align-self:center">${Pics.rexi()}</div>
          <a class="btn naranja grande" href="#m/${ms.id}">${I.play(30)} ¡A jugar!</a>
        </aside>
        <section aria-label="Mapa de mundos" style="flex:1; border-radius:36px; background:#9FD8F2; position:relative; overflow:hidden">
          <svg width="880" height="660" viewBox="0 0 880 660" style="position:absolute; left:0; top:0" aria-hidden="true">
            <path d="M60 580 C10 480 50 360 130 300 C170 190 250 60 400 40 C540 20 680 40 790 110 C870 170 880 320 830 420 C790 520 700 620 560 630 C400 645 140 660 60 580 Z" fill="${isla.tierra[0]}"/>
            <path d="M100 560 C60 470 100 380 170 330 C210 230 280 100 410 82 C530 66 650 86 750 140 C820 190 840 310 790 400 C760 480 680 580 550 590 C400 605 170 620 100 560 Z" fill="${isla.tierra[1]}"/>
            <polygon points="120,330 190,200 260,330" fill="#B96A3C"/><polygon points="177,225 190,200 203,225" fill="#FF8A3D"/>
            <circle cx="186" cy="182" r="12" fill="#e2e2e2"/><circle cx="202" cy="160" r="16" fill="#ececec"/>
            <path d="${curva(pos)}" stroke="#E9D3A1" stroke-width="30" fill="none" stroke-linecap="round"/>
            <path d="${curva(pos)}" stroke="#fff" stroke-width="4" stroke-dasharray="2 14" fill="none" stroke-linecap="round"/>
            <g fill="#2F7D3A"><circle cx="790" cy="470" r="26"/><circle cx="818" cy="448" r="20"/><circle cx="470" cy="590" r="20"/><circle cx="505" cy="578" r="16"/><circle cx="300" cy="300" r="18"/></g>
          </svg>
          ${nodos}
        </section>
      </div>`;
    const decirMsg = () => Voz.decir(saludo + ' ' + msg);
    p.querySelector('#oirRexi').onclick = decirMsg;
    p.querySelector('#sonido').onclick = () => { Estado.set({ sonido: st.sonido === false }); Sfx.on = Estado.get().sonido; mapa(islaId); };
    p.querySelector('#papas').onclick = () => ir('#papas');
    p.querySelectorAll('[data-cerrado]').forEach(b => b.onclick = () => {
      const i = +b.dataset.cerrado; Sfx.mal(); sacudir(b);
      Voz.decir(`Este mundo está cerrado. Primero termina ${MS[i - 1].nombre}.`);
    });
    // Rexi saluda solo la primera vez o cuando hay algo nuevo que decir (no cada vez que se vuelve al mapa)
    if (ultimoSaludo !== saludo + msg) {
      ultimoSaludo = saludo + msg;
      setTimeout(() => { if (stage.contains(p)) decirMsg(); }, 400);
    }
  }
  let ultimoSaludo = '';

  // ---------- Correr un mundo ----------
  function correr(id, desde) {
    const m = TODOS.find(x => x.id === id);
    if (!m) return ir('#');
    const isla = islaDe(m.id);
    if (!Estado.abierto(m.id)) return ir('#i/' + isla.id);
    const pasos = m.pasos();
    let i = Math.min(desde, pasos.length - 1), errores = 0;

    function mostrar() {
      const paso = pasos[i];
      const p = pantalla(m.oscuro ? 'oscuro' : '', m.tema);
      p.innerHTML = `
        <header class="hdr">
          <a class="ico" href="#i/${isla.id}" aria-label="Volver al mapa">${I.atras()}</a>
          <div class="tit"><span class="kick">MUNDO ${m.n} · ${m.lugar}</span><h1 class="titulo"></h1></div>
          <div class="barra" aria-label="Paso ${i + 1} de ${pasos.length}"><div style="width:${(i / pasos.length) * 100}%"></div></div>
          ${Completa.boton()}
          <button class="ico azul" data-instr aria-label="Escuchar otra vez">${I.voz()}</button>
        </header>
        <main class="main"></main>`;
      let instr = '';
      let hecho = false;
      const ctx = {
        mundo: m, paso, pantalla: p,
        main: p.querySelector('.main'),
        titulo(t) { p.querySelector('.titulo').textContent = t; },
        instruccion(t, decir = true) { instr = t; if (decir) setTimeout(() => { if (ctx.vivo()) Voz.decir(t); }, 350); },
        error() { errores++; },
        barra(f) { const b = p.querySelector('.barra > div'); if (b) b.style.width = ((i + f) / pasos.length) * 100 + '%'; },
        vivo: () => stage.contains(p),
        listo(ms = 0) {
          if (hecho) return; hecho = true;
          setTimeout(() => {
            if (!stage.contains(p)) return;
            i++;
            if (i >= pasos.length) terminar(); else mostrar();
          }, ms);
        },
      };
      p.querySelector('[data-instr]').onclick = () => instr && Voz.decir(instr);
      Pasos[paso.tipo](paso, ctx);
    }

    function terminar() {
      const r = errores / pasos.length;
      const est = r <= 0.15 ? 3 : r <= 0.5 ? 2 : 1;
      const st = Estado.get();
      const estrellas = { ...st.estrellas, [m.id]: Math.max(est, st.estrellas[m.id] || 0) };
      const huevos = st.huevos.includes(m.id) ? st.huevos : [...st.huevos, m.id];
      Estado.set({ estrellas, huevos });
      ir(`#premio/${m.id}/${est}`);
    }
    mostrar();
  }

  // ---------- Premio ----------
  function premio(id, est) {
    const m = TODOS.find(x => x.id === id) || MUNDOS[0];
    const MS = islaDe(m.id).mundos, islaId = islaDe(m.id).id;
    const st = Estado.get();
    const p = pantalla('', { bg: '#2F7D3A', borde: '#1F5A28', kick: '#2F6B3A' });
    const sigI = MS.indexOf(m) + 1;
    const sig = MS[sigI];
    const nido = MS.map(x => st.huevos.includes(x.id)
      ? `<span class="centro" style="height:62px; border-radius:16px; background:#F3F8EA; ${x.id === m.id ? 'box-shadow:0 0 0 3px #FFC93C' : ''}" title="${x.nombre}">${I.huevo(28, x.huevo, '#1E3A2B')}</span>`
      : `<span style="height:62px; border-radius:16px; border:3px dashed #CFDAB8"></span>`).join('');
    p.innerHTML = `
      <div class="centro" style="flex:1">
        <section class="card" style="width:1040px; border-radius:44px; box-shadow:0 12px 0 #1F5A28; padding:36px 44px; display:grid; grid-template-columns:320px minmax(0, 1fr); gap:32px">
          <div class="centro" style="flex-direction:column">
            <div class="feliz" style="width:300px; height:300px">${Pics.rexi({ boca: 'abierta' })}</div>
          </div>
          <div style="display:flex; flex-direction:column; gap:18px">
            <span class="kick" style="color:#2F6B3A">MUNDO ${m.n} · ${m.lugar}</span>
            <h1 style="font:700 56px/1.05 Fredoka, sans-serif">¡Lo lograste!</h1>
            <div style="display:flex; gap:10px; align-items:flex-end" aria-label="${est} de 3 estrellas">${[1, 2, 3].map(k => `<span class="salta" style="animation-delay:${k * .25}s">${I.estrella(k === 2 ? 84 : 72, k <= est ? '#FFC93C' : '#EEF3E2')}</span>`).join('')}</div>
            <p class="sub" style="font-size:24px">Ganaste un huevo para tu nido. ${est < 3 ? 'Juega otra vez para ganar las 3 estrellas.' : '¡Ganaste las 3 estrellas!'}</p>
            <div><h2 style="font:700 20px Fredoka, sans-serif; margin-bottom:10px">Mi nido de huevos</h2>
              <div style="display:grid; grid-template-columns:repeat(${MS.length}, minmax(0, 1fr)); gap:8px">${nido}</div></div>
            <div class="fila" style="margin-top:6px">
              ${sig ? `<a class="btn naranja grande" style="flex:2; font-size:24px; padding:0 18px" href="#m/${sig.id}">Siguiente mundo ${I.sig(24)}</a>` : `<a class="btn naranja grande" style="flex:2" href="#i/${islaId}">Volver al mapa</a>`}
              <a class="btn blanco grande" style="flex:1; font-size:22px; padding:0 16px" href="#m/${m.id}">Repetir</a>
              <a class="ico" href="#i/${islaId}" aria-label="Mapa">${I.casa()}</a>
            </div>
          </div>
        </section>
      </div>`;
    Sfx.gano(); confeti(90);
    setTimeout(() => Voz.decir(`¡Lo lograste! Ganaste ${est} ${est === 1 ? 'estrella' : 'estrellas'} y un huevo para tu nido.`), 700);
  }

  // ---------- Zona de papás ----------
  function papas() {
    const p = pantalla('', { bg: '#F3F8EA', borde: '#D5E5C6', kick: '#4A6553' });
    const a = 3 + Math.floor(Math.random() * 6), b = 4 + Math.floor(Math.random() * 6);
    p.innerHTML = `
      <header class="hdr"><a class="ico" href="#" aria-label="Volver al inicio">${I.atras()}</a>
        <div class="tit"><span class="kick">SOLO PARA ADULTOS</span><h1 class="titulo">Zona de papás y maestros</h1></div></header>
      <main class="main centro"><section class="card" style="width:520px; align-items:center; text-align:center">
        <p class="h2">Para entrar, resuelve:</p>
        <p style="font:700 56px Fredoka, sans-serif">${a} × ${b} = ?</p>
        <div class="campo" style="width:220px"><input id="r" inputmode="numeric" aria-label="Respuesta" autocomplete="off"></div>
        <button class="btn verde" id="ok">Entrar</button>
      </section></main>`;
    const inp = p.querySelector('#r');
    const probar = () => { if (+inp.value === a * b) ajustes(); else { sacudir(inp); inp.value = ''; } };
    p.querySelector('#ok').onclick = probar;
    inp.onkeydown = e => { if (e.key === 'Enter') probar(); };
    setTimeout(() => inp.focus(), 100);
  }

  function ajustes() {
    const st = Estado.get();
    const p = pantalla('', { bg: '#F3F8EA', borde: '#D5E5C6', kick: '#4A6553' });
    const voces = Voz.voces();
    const filas = ISLAS.map(is => `<p style="font:700 18px Fredoka, sans-serif; margin-top:6px">Isla de ${is.id === "letras" ? "las" : "los"} ${is.nombre}</p>` + is.mundos.map(m => `<div class="fila" style="justify-content:space-between; font:400 17px Andika, sans-serif"><span>${m.n}. ${m.nombre}</span><span>${st.estrellas[m.id] ? [1, 2, 3].map(k => I.estrella(16, k <= st.estrellas[m.id] ? "#FFC93C" : "#fff")).join("") : "<span style=\"color:#6B7A70\">sin jugar</span>"}</span></div>`).join("")).join("");
    p.innerHTML = `
      <header class="hdr"><a class="ico" href="#" aria-label="Volver al inicio">${I.atras()}</a>
        <div class="tit"><span class="kick">SOLO PARA ADULTOS</span><h1 class="titulo">Ajustes y progreso</h1></div>
        <button class="btn azul chico" id="pasar">Pasar progreso a otro equipo</button></header>
      <main class="main" style="grid-template-columns:1fr 1fr">
        <section class="card">
          <label class="campo">Nombre del niño o niña<input id="nombre" maxlength="16" value="${esc(st.nombre)}" autocomplete="off"></label>
          <label class="campo">Voz de Rexi
            <select id="voz"><option value="">Automática (español)</option>${voces.map(v => `<option ${v.name === st.voz ? 'selected' : ''} value="${esc(v.name)}">${esc(v.name)} — ${v.lang}</option>`).join('')}</select></label>
          <label class="campo">Velocidad de la voz: <span id="velT">${Math.round(st.velocidad * 100)}%</span>
            <input id="vel" type="range" min="0.5" max="1.2" step="0.05" value="${st.velocidad}" style="height:auto; padding:0"></label>
          <div class="fila"><button class="btn azul chico" id="probar">${I.voz(22)} Probar voz</button><button class="btn blanco chico" id="probarMic">${I.mic(22)} Probar micrófono</button></div>
          <p class="sub" style="font-size:16px">${voces.length ? '' : 'No encontré voces en español en este equipo. En Windows: Configuración › Hora e idioma › Voz › Agregar voces.'}
            ${Mic.puedeReconocer ? 'El reconocimiento de voz usa el servicio de voz del navegador (necesita internet). Sin internet, Rexi solo graba y reproduce.' : 'Este navegador no reconoce voz: Rexi grabará al niño y le dejará escucharse.'}</p>
        </section>
        <section class="card">
          <p class="h2">Progreso</p>
          <div style="flex:1; min-height:0; overflow-y:auto; display:flex; flex-direction:column; gap:4px; padding-right:6px">${filas}</div>
          <label class="fila" style="font:600 18px Fredoka, sans-serif; margin-top:8px"><input type="checkbox" id="todo" ${st.todo ? 'checked' : ''} style="width:26px; height:26px"> Abrir todos los mundos</label>
          <div class="fila empuja"><button class="btn rojo chico" id="borrar">Borrar progreso</button><span id="conf" class="sub" style="font-size:16px"></span></div>
        </section>
      </main>`;
    const $ = s => p.querySelector(s);
    $('#nombre').oninput = e => Estado.set({ nombre: e.target.value.trim() });
    $('#voz').onchange = e => Estado.set({ voz: e.target.value });
    $('#vel').oninput = e => { Estado.set({ velocidad: +e.target.value }); $('#velT').textContent = Math.round(e.target.value * 100) + '%'; };
    $('#probar').onclick = () => Voz.decir('Hola, soy Rexi. ¡Vamos a leer juntos!');
    $('#probarMic').onclick = e => ahoraTu(e.currentTarget, 'hola rexi');
    $('#todo').onchange = e => Estado.set({ todo: e.target.checked });
    $('#pasar').onclick = () => pasar();
    let armado = false;
    $('#borrar').onclick = () => {
      if (!armado) { armado = true; $('#conf').textContent = 'Toca otra vez para confirmar.'; setTimeout(() => { armado = false; const c = p.querySelector('#conf'); if (c) c.textContent = ''; }, 4000); return; }
      Estado.reiniciar(); ajustes();
    };
  }

  // ---------- Pasar el progreso entre equipos (PC ↔ celular) ----------
  const PUBLICA = 'https://joseaortega-a11y.github.io/dinoletras/';
  function resumen(pr) {
    const est = Object.values(pr.estrellas).reduce((a, b) => a + b, 0);
    return `${pr.nombre ? esc(pr.nombre) + ': ' : ''}${est} ${est === 1 ? 'estrella' : 'estrellas'}, ${pr.huevos.length} ${pr.huevos.length === 1 ? 'huevo' : 'huevos'}, ${pr.letrasVistas.length} letras vistas`;
  }
  function pasar(recibido) {
    const p = pantalla('', { bg: '#F3F8EA', borde: '#D5E5C6', kick: '#4A6553' });
    const enlace = PUBLICA + '#progreso=' + Estado.codigo();
    const mio = Estado.leerCodigo(Estado.codigo());
    p.innerHTML = `
      <header class="hdr"><a class="ico" href="#" aria-label="Volver al inicio">${I.atras()}</a>
        <div class="tit"><span class="kick">SOLO PARA ADULTOS</span><h1 class="titulo">Pasar el progreso</h1></div></header>
      <main class="main" style="grid-template-columns:1fr 1fr">
        <section class="card">
          <p class="h2">Enviar desde este equipo</p>
          <p class="sub">${resumen(mio)}</p>
          <p class="sub" style="font-size:17px">Comparte el enlace (por WhatsApp, correo…) y ábrelo en el otro equipo. También puedes copiar el código y pegarlo allá.</p>
          <div class="fila">
            ${navigator.share ? `<button class="btn azul chico" id="compartir">Compartir enlace</button>` : ''}
            <button class="btn blanco chico" id="copiar">Copiar enlace</button>
          </div>
          <textarea id="codigo" readonly rows="4" style="font:400 15px/1.3 monospace; border-radius:16px; border:3px solid #D5E5C6; padding:10px; resize:none; user-select:text; -webkit-user-select:text">${esc(enlace)}</textarea>
          <span id="aviso" class="sub" style="font-size:16px"></span>
        </section>
        <section class="card">
          <p class="h2">Recibir en este equipo</p>
          <p class="sub" style="font-size:17px">Pega aquí el enlace o el código que te enviaron. Se junta con lo que ya hay: no se pierde nada.</p>
          <textarea id="pegar" rows="4" placeholder="Pega el enlace o el código" style="font:400 15px/1.3 monospace; border-radius:16px; border:3px solid #D5E5C6; padding:10px; resize:none; user-select:text; -webkit-user-select:text">${recibido ? esc(recibido) : ''}</textarea>
          <p class="sub" id="vista" style="font-size:18px"></p>
          <div class="fila"><button class="btn verde" id="cargar" disabled>Cargar progreso</button></div>
        </section>
      </main>`;
    const $ = s => p.querySelector(s);
    const avisar = t => { $('#aviso').textContent = t; };
    const copiar = async () => {
      try { await navigator.clipboard.writeText(enlace); avisar('¡Copiado! Ahora pégalo en el otro equipo.'); }
      catch (e) { $('#codigo').select(); avisar('Selecciónalo y cópialo.'); }
    };
    $('#copiar').onclick = copiar;
    if ($('#compartir')) $('#compartir').onclick = () => navigator.share({ title: 'Progreso de DinoLetras', text: 'Abre este enlace para pasar el progreso de DinoLetras:', url: enlace }).catch(() => { });
    let nuevo = null;
    const revisar = () => {
      const t = $('#pegar').value.trim();
      nuevo = t ? Estado.leerCodigo(t) : null;
      $('#vista').innerHTML = !t ? '' : nuevo ? `Vas a cargar: <b>${resumen(nuevo)}</b>` : '<span style="color:#C0392B">Ese código no sirve. Revisa que esté completo.</span>';
      $('#cargar').disabled = !nuevo;
    };
    $('#pegar').oninput = revisar;
    $('#cargar').onclick = () => {
      if (!nuevo) return;
      Estado.unir(nuevo); Sfx.gano(); confeti(60);
      $('#pegar').value = ''; revisar();
      $('#vista').innerHTML = '<b style="color:#1F7A37">¡Listo! El progreso se cargó.</b>';
      setTimeout(() => { if (stage.contains(p)) { ultimoSaludo = ''; ir('#'); } }, 1800);
    };
    revisar();
  }
  // Si se abrió un enlace con progreso, se ofrece cargarlo al empezar
  let pendiente = null;
  if (/^#progreso=/.test(location.hash)) { pendiente = location.hash.slice(1); history.replaceState(null, '', location.pathname + location.search); }

  window.UI = { I, esc, azar, pop, confeti, alabar, animo, sacudir, palabrasHtml, soloPalabras, ahoraTu, ir };

  // en pruebas (?auto) se salta la pantalla de inicio
  if (/[?&]auto/.test(location.search)) { iniciado = true; Estado.get().todo = true; }
  if (pendiente && iniciado) { const c = pendiente; pendiente = null; pasar(c); } else render();
})();
