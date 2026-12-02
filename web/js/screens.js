// Pantallas de actividad. Cada una recibe (paso, ctx).
(function () {
  const U = () => window.UI;
  const quitaAcento = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

  function rexiDice(texto, { w = 130, color } = {}) {
    return `<div class="fila" style="align-items:flex-end; gap:6px">
      <div class="flota" style="width:${w}px; height:${w}px; flex:none">${Pics.rexi({ color })}</div>
      <p class="burbuja" style="margin-bottom:20px; font-size:20px">${texto}</p></div>`;
  }

  // Marca la palabra que se está leyendo
  function resaltar(cont, idx) {
    cont.querySelectorAll('.pal.lee').forEach(e => e.classList.remove('lee'));
    if (idx >= 0) { const e = cont.querySelector(`.pal[data-i="${idx}"]`); if (e) e.classList.add('lee'); }
  }
  // Toque en una palabra: la dice
  function palabrasTocables(cont) {
    cont.addEventListener('click', e => {
      const p = e.target.closest('.pal'); if (!p) return;
      Sfx.toque(); resaltar(cont, +p.dataset.i);
      Voz.decir(p.dataset.w).then(() => resaltar(cont, -1));
    });
  }

  const Pasos = {};

  // ---------- Vocal: conocer la vocal ----------
  Pasos.vocal = (p, ctx) => {
    const { I } = U(); const v = p.v, V = v.toUpperCase();
    ctx.titulo(`La vocal ${v}`);
    const ini = p.palabra[0], resto = p.palabra.slice(1);
    ctx.main.style.gridTemplateColumns = '420px 1fr';
    ctx.main.innerHTML = `
      <section class="card" style="align-items:center">
        <div class="fila" style="align-items:baseline; gap:22px; color:${p.color}"><span style="font:700 190px/1 Andika, sans-serif">${V}</span><span style="font:700 150px/1 Andika, sans-serif">${v}</span></div>
        <button style="width:150px; height:130px" data-pal aria-label="Escuchar ${p.palabra}">${Pics.pic(p.pic)}</button>
        <p style="font:700 44px Andika, sans-serif"><span style="color:${p.color}">${ini}</span>${resto}</p>
        <button class="btn azul" data-oir>${I.voz(30)} Escuchar «${v}»</button>
      </section>
      <div style="display:flex; flex-direction:column; gap:24px; min-width:0">
        <section class="card" style="flex-direction:row; align-items:center; gap:28px">
          ${Pics.bocaSvg(v)}
          <div style="flex:1; display:flex; flex-direction:column; gap:6px"><h2 class="h2">Así se pone la boca</h2><p class="sub">${Pics.boca[v].txt}</p></div>
          <div style="display:flex; flex-direction:column; gap:10px">
            <button class="btn rojo" data-tu>${I.mic(26)} Ahora tú</button>
            <button class="btn blanco chico" data-lento>Más lento</button>
          </div>
        </section>
        <section class="card" style="flex:1; justify-content:space-between">
          <div>
            <h2 class="h2">Palabras con ${v}</h2>
            <div class="fila" style="flex-wrap:wrap; margin-top:12px" data-ej></div>
          </div>
          <div class="fila" style="justify-content:space-between">
            ${rexiDice(`Toca las palabras y escucha la «${v}».`, { w: 120 })}
            <button class="btn naranja grande" data-sig>¡Ya me la sé! ${I.sig(28)}</button>
          </div>
        </section>
      </div>`;
    const EJ = { a: ['ala', 'agua', 'abeja'], e: ['elefante', 'enano', 'erizo'], i: ['isla', 'imán', 'iglú'], o: ['ojo', 'ola', 'oreja'], u: ['uña', 'uno', 'unicornio'] };
    const ej = ctx.main.querySelector('[data-ej]');
    ej.innerHTML = EJ[v].map(w => `<button class="ficha" style="--suave:#F6F1EA; font-size:36px; height:64px" data-w="${w}"><span style="color:${p.color}">${w[0]}</span>${w.slice(1)}</button>`).join('');
    ej.onclick = e => { const b = e.target.closest('[data-w]'); if (b) { Sfx.toque(); Voz.decir(b.dataset.w); } };
    const $ = s => ctx.main.querySelector(s);
    // si se cambia de pantalla a media frase, la segunda parte ya no se dice
    $('[data-oir]').onclick = async () => { if (!await Voz.decir(v, { lento: true })) return; await espera(200); if (ctx.vivo()) Voz.decir(`${v}, de ${p.palabra}`, { encadenar: true }); };
    $('[data-pal]').onclick = () => Voz.decir(p.palabra);
    $('[data-lento]').onclick = () => Voz.decir(`${v}${v}${v}`, { rate: 0.4 });
    $('[data-tu]').onclick = e => U().ahoraTu(e.currentTarget, v, { reconocer: false, max: 2500 });
    $('[data-sig]').onclick = () => { Sfx.bien(); ctx.listo(); };
    ctx.instruccion(`Esta es la ${v}. ${v}, de ${p.palabra}. Escucha y repite.`);
  };

  // ---------- Buscar una letra en palabras ----------
  Pasos.buscar = (p, ctx) => {
    const { I } = U(); const v = p.letra;
    ctx.titulo(`Toca todas las «${v}»`);
    ctx.main.style.gridTemplateColumns = '1fr 300px';
    let total = 0;
    const filas = p.palabras.map((w, wi) => `<div class="fila" style="gap:10px" data-palabra="${wi}">
        <button class="ico azul" style="width:52px; height:52px" data-decir="${w}" aria-label="Escuchar ${w}">${I.voz(24)}</button>
        ${[...w].map(ch => { const es = quitaAcento(ch) === v; if (es) total++; return `<button class="ficha" style="--c:${p.color}" data-ch="${ch}" data-es="${es ? 1 : 0}">${ch}</button>`; }).join('')}
      </div>`).join('');
    ctx.main.innerHTML = `
      <section class="card" style="gap:18px">
        <div class="fila"><h2 class="h2" style="flex:1">Busca la «${v}». ¡Ojo: en una palabra no está!</h2><span class="pastilla" data-cuenta>0 de ${total}</span></div>
        <div style="display:flex; flex-direction:column; gap:16px">${filas}</div>
      </section>
      <aside style="display:flex; flex-direction:column; justify-content:flex-end; gap:12px">
        <div class="centro" style="height:220px; border-radius:32px; background:#fff; box-shadow:0 8px 0 var(--borde); font:700 150px Andika, sans-serif; color:${p.color}">${v}</div>
        ${rexiDice('Si te equivocas, no pasa nada.', { w: 120 })}
      </aside>`;
    let hallados = 0;
    const cuenta = ctx.main.querySelector('[data-cuenta]');
    ctx.main.onclick = async e => {
      const d = e.target.closest('[data-decir]');
      if (d) { Voz.decir(d.dataset.decir); return; }
      const b = e.target.closest('.ficha'); if (!b || b.classList.contains('ok')) return;
      if (b.dataset.es === '1') {
        b.classList.add('ok'); hallados++; cuenta.textContent = `${hallados} de ${total}`;
        Sfx.toque(); Voz.decir(v);
        const fila = b.closest('[data-palabra]');
        if (!fila.querySelector('.ficha[data-es="1"]:not(.ok)')) {
          const w = p.palabras[+fila.dataset.palabra];
          setTimeout(() => ctx.vivo() && Voz.decir(w), 400);
        }
        if (hallados === total) { await espera(1300); if (!ctx.vivo()) return; U().confeti(40); await U().alabar(); ctx.listo(300); }
      } else {
        U().sacudir(b); ctx.error(); Sfx.mal();
        Voz.decir(`Esa es la ${b.dataset.ch}. Busca la ${v}.`);
      }
    };
    ctx.instruccion(`Toca todas las ${v} que veas.`);
  };

  // ---------- Elegir la respuesta (vocal inicial, sílaba, letra, palabra) ----------
  Pasos.elegir = (p, ctx) => {
    const { I, esc } = U();
    ctx.titulo(p.titulo);
    ctx.main.style.gridTemplateColumns = '1fr';
    const imagen = p.oir
      ? `<button class="centro" data-imagen style="width:240px; height:240px; border-radius:50%; background:#2B7BBF; color:#fff; box-shadow:0 8px 0 #1C5A8F" aria-label="Escuchar otra vez">${I.voz(120)}</button>`
      : `<button data-imagen style="width:280px; height:240px; border-radius:28px; background:#F6F7F1; padding:16px" aria-label="Escuchar la palabra">${Pics.pic(p.pic) || ''}</button>`;
    const tam = p.palabra ? 52 : 76;
    ctx.main.innerHTML = `
      <section class="card" style="align-items:center; justify-content:space-between; padding:28px">
        <div class="fila" style="gap:48px; flex:1">
          ${imagen}
          <div style="display:flex; flex-direction:column; gap:18px">
            <p data-palabra style="font:700 ${tam}px/1.2 Andika, sans-serif">${esc(p.antes)}<span class="hueco" data-hueco>${esc(p.relleno || p.resp)}</span>${esc(p.despues)}</p>
            <button class="btn blanco chico" data-oir style="align-self:flex-start">${I.voz(22)} ${p.oir ? 'Escuchar otra vez' : 'Escuchar'}</button>
          </div>
        </div>
        <div class="fila" style="gap:18px" data-ops>
          ${p.opciones.map(o => `<button class="opcion" style="${p.palabra ? 'font-size:34px' : ''}" data-op="${esc(o)}">${esc(o)}</button>`).join('')}
        </div>
      </section>`;
    const decir = () => Voz.decir(p.oir ? p.oir : p.decir);
    ctx.main.querySelector('[data-imagen]').onclick = decir;
    ctx.main.querySelector('[data-oir]').onclick = decir;
    let listo = false;
    ctx.main.querySelector('[data-ops]').onclick = async e => {
      const b = e.target.closest('[data-op]'); if (!b || listo) return;
      if (b.dataset.op === p.resp) {
        listo = true;
        b.classList.add('ok');
        ctx.main.querySelector('[data-hueco]').classList.add('lleno');
        Sfx.bien();
        await Voz.decir(p.decir);
        if (!ctx.vivo()) return;
        await U().alabar();
        ctx.listo(200);
      } else {
        U().sacudir(b); ctx.error();
        await U().animo();
        if (ctx.vivo()) decir();
      }
    };
    if (p.oir) ctx.instruccion(`Escucha: ${p.oir}. ¿Con qué letra empieza?`);
    else ctx.instruccion(`${p.titulo} ${p.palabra ? '' : p.decir}`);
  };

  // ---------- Abecedario: explorar letras ----------
  Pasos.abc = (p, ctx) => {
    const { I } = U(); const { LETRAS, VC, silabasDe, NOMBRE, PISTA } = Datos;
    ctx.titulo('¿Cómo suena cada letra?');
    ctx.main.style.gridTemplateColumns = '540px 1fr';
    const META = 6;
    const vistasSesion = new Set();
    ctx.main.innerHTML = `
      <section class="card" style="display:grid; grid-template-columns:repeat(7, minmax(0, 1fr)); gap:10px; align-content:start; padding:22px" data-grid></section>
      <section class="card" data-carta></section>`;
    const grid = ctx.main.querySelector('[data-grid]'), carta = ctx.main.querySelector('[data-carta]');
    function pintarGrid(sel) {
      const vistas = Estado.get().letrasVistas;
      grid.innerHTML = LETRAS.map(x => {
        const voc = VC[x.l];
        const bg = x.l === sel ? '#FFC93C' : voc ? voc : vistas.includes(x.l) ? '#DFF1D2' : '#F3F3EE';
        const fg = voc && x.l !== sel ? (x.l === 'e' ? '#1E3A2B' : '#fff') : '#1E3A2B';
        return `<button style="height:62px; border-radius:16px; background:${bg}; color:${fg}; font:700 34px Andika, sans-serif; ${x.l === sel ? 'box-shadow:0 0 0 4px #1E3A2B' : ''}" data-l="${x.l}" aria-label="Letra ${x.l}">${x.l}</button>`;
      }).join('') + `<p class="sub" style="grid-column:span 7; font-size:17px; margin-top:8px" data-meta></p>`;
      actualizarMeta();
    }
    function actualizarMeta() {
      const m = grid.querySelector('[data-meta]'); if (!m) return;
      const n = Math.min(vistasSesion.size, META);
      m.textContent = n < META ? `Descubre ${META} letras: llevas ${n}.` : '¡Muy bien! Ya puedes seguir.';
      const s = carta.querySelector('[data-sig]'); if (s) s.disabled = n < META;
    }
    function mostrar(l) {
      const x = LETRAS.find(y => y.l === l);
      vistasSesion.add(l);
      const vistas = Estado.get().letrasVistas;
      if (!vistas.includes(l)) Estado.set({ letrasVistas: [...vistas, l] });
      pintarGrid(l);
      const sil = silabasDe(l);
      const voc = !!VC[l];
      carta.innerHTML = `
        <div class="fila" style="gap:20px">
          <div class="fila" style="align-items:baseline; gap:14px; ${voc ? `color:${VC[l]}` : ''}"><span style="font:700 140px/1 Andika, sans-serif">${l.toUpperCase()}</span><span style="font:700 112px/1 Andika, sans-serif">${l}</span></div>
          <button style="width:170px; height:170px; margin-left:auto" data-pal aria-label="Escuchar ${x.palabra}">${x.pic ? Pics.pic(x.pic) : `<span class="centro" style="width:170px; height:170px; border-radius:40px; background:#F3F8EA; font:700 40px Andika, sans-serif">${x.palabra}</span>`}</button>
        </div>
        <div class="fila">
          <p style="flex:1; font:700 40px Andika, sans-serif"><span style="color:#C24A0E">${x.palabra[0]}</span>${x.palabra.slice(1)}</p>
          <button class="btn azul" data-sonido>${I.voz(26)} ${voc ? 'Escuchar' : 'Su nombre: ' + NOMBRE[l]}</button>
        </div>
        <p class="sub">${voc ? Pics.boca[l].txt : PISTA[l] || ''}</p>
        ${sil.length ? `<h2 style="font:700 22px Fredoka, sans-serif">Junta la ${l} con las vocales</h2>
        <div style="display:grid; grid-template-columns:repeat(5, minmax(0, 1fr)); gap:12px" data-sils>
          ${sil.map(s => `<button style="height:78px; border-radius:20px; border:3px solid ${VC[[...s].reverse().find(ch => VC[ch])] || '#D5E5C6'}; background:#fff; font:700 36px Andika, sans-serif" data-s="${s}">${s}</button>`).join('')}
        </div>` : ''}
        <div class="fila empuja">
          <button class="btn rojo" style="flex:1" data-tu>${I.mic(26)} Repite: «${x.palabra}»</button>
          <button class="btn naranja" style="flex:1" data-sig ${vistasSesion.size < META ? 'disabled' : ''}>Siguiente ${I.sig(26)}</button>
        </div>`;
      const c = s => carta.querySelector(s);
      c('[data-pal]').onclick = () => Voz.decir(x.palabra);
      c('[data-sonido]').onclick = () => decirLetra(x);
      const ss = c('[data-sils]'); if (ss) ss.onclick = e => { const b = e.target.closest('[data-s]'); if (b) { Sfx.toque(); Voz.decir(b.dataset.s); } };
      c('[data-tu]').onclick = e => U().ahoraTu(e.currentTarget, x.palabra);
      c('[data-sig]').onclick = () => { Sfx.bien(); ctx.listo(); };
      actualizarMeta();
    }
    function decirLetra(x) {
      const l = x.l;
      if (VC[l]) return Voz.decir(`${l}. ${l}, de ${x.palabra}.`);
      const sil = silabasDe(l);
      if (l === 'h') return Voz.decir(`Esta es la hache. Es muda, no suena. Como en ${x.palabra}.`);
      return Voz.decir(`Esta es la ${NOMBRE[l]}. ${sil.slice(0, 3).join(', ')}. ${x.palabra}.`);
    }
    grid.onclick = e => { const b = e.target.closest('[data-l]'); if (!b) return; Sfx.toque(); mostrar(b.dataset.l); decirLetra(LETRAS.find(y => y.l === b.dataset.l)); };
    mostrar('d');
    ctx.instruccion('Toca las letras para escuchar cómo suenan. Descubre seis letras.');
  };

  // ---------- Trazo (letras, números, palabras y garabatos) ----------
  // niveles: la ayuda se va quitando en rondas: con flechas → con puntitos → tú solito
  const NIVEL = { flechas: 'Con flechas', puntos: 'Con puntitos', solo: '¡Tú solito!' };
  const NIVEL_VOZ = { puntos: '¡Bien! Ahora con puntitos.', solo: '¡Muy bien! Ahora tú solito. Empieza en el punto verde.' };
  function queEs(p) {
    if (p.forma) return Trazo.FORMAS[p.forma].nombre;
    const l = p.letra;
    if (/^\d$/.test(l)) return `el número ${l}`;
    if (l.length > 1) return `la palabra ${l}`;
    return l !== l.toLowerCase() ? `la ${l} mayúscula` : `la letra ${l}`;
  }
  function decirLetra(l) {
    const { VC, NOMBRE, LETRAS, silabasDe } = Datos;
    if (/^\d$/.test(l) || l.length > 1) return Voz.decir(l);
    const m = l.toLowerCase(), x = LETRAS.find(y => y.l === m);
    const may = l !== m ? ' mayúscula' : '';
    if (VC[m]) return Voz.decir(`${m}${may}. ${m}, de ${x.palabra}.`);
    return Voz.decir(`${NOMBRE[m] || m}${may}. ${silabasDe(m).slice(0, 3).join(', ')}. ${x ? x.palabra : ''}.`);
  }

  Pasos.trazo = (p, ctx) => {
    const { I, esc } = U(); const l = p.letra || '';
    const forma = p.forma ? Trazo.FORMAS[p.forma] : null;
    const niveles = p.niveles || ['flechas'];
    let nv = 0;
    const que = queEs(p);
    ctx.titulo(`Traza ${que}`);
    ctx.main.style.gridTemplateColumns = '1fr 340px';
    const tips = forma ? forma.tips : Trazo.TIPS[l] || (l.length > 1 ? ['Letra por letra, de izquierda a derecha', 'Sin salirte de la pauta'] : ['Sigue los puntitos', 'No te salgas de la letra']);
    const parecida = { d: 'b', b: 'd', p: 'q', q: 'p', m: 'n', n: 'm', 6: '9', 9: '6' }[l];
    const colores = ['#FF8A3D', '#2B7BBF', '#2FA84F', '#8E5CC4'];
    const conDibujo = p.pic && Pics.tiene(p.pic);
    ctx.main.innerHTML = `
      <section class="card" style="padding:16px; gap:10px">
        <div data-pizarra style="position:relative; width:820px; height:560px; margin:0 auto"></div>
        <div class="fila" style="padding:0 8px">
          <span style="font:600 18px Fredoka, sans-serif; color:#4A6553">Crayón:</span>
          ${colores.map((c, k) => `<button data-color="${c}" aria-label="Crayón ${k + 1}" style="width:48px; height:48px; border-radius:50%; background:${c}; ${k === 0 ? 'box-shadow:0 0 0 4px #1E3A2B' : ''}"></button>`).join('')}
          <span style="flex:1"></span>
          <button class="btn blanco chico" data-borrar>${I.borrar(22)} Borrar</button>
          <button class="btn verde" data-revisar>${I.check(26)} ¡Listo!</button>
        </div>
      </section>
      <aside style="display:flex; flex-direction:column; gap:18px; min-height:0">
        ${forma ? '' : `<section class="card" style="padding:14px 18px; flex-direction:row; align-items:center; gap:14px">
          ${conDibujo ? `<div style="width:80px; height:80px; flex:none">${Pics.pic(p.pic)}</div>` : `<span style="flex:none; min-width:64px; text-align:center; font:700 ${l.length > 1 ? 40 : 70}px/1 Andika, sans-serif; color:#C24A0E">${esc(l)}</span>`}
          <button class="btn azul chico" style="flex:1" data-oir>${I.voz(22)} Escuchar</button>
        </section>`}
        <section class="card" style="padding:18px 20px; gap:12px">
          ${niveles.length > 1 ? `<div class="fila" style="gap:6px; flex-wrap:wrap" data-rondas>${niveles.map((n, k) => `<span class="ronda" data-r="${k}">${NIVEL[n]}</span>`).join('')}</div>` : ''}
          <h2 style="font:700 22px Fredoka, sans-serif">Mira cómo se hace</h2>
          <ol style="margin:0; padding:0; list-style:none; display:flex; flex-direction:column; gap:10px; font:400 20px/1.3 Andika, sans-serif">
            ${tips.map((t, k) => `<li class="fila" data-tip="${k}" style="gap:10px; border-radius:14px; padding:4px 6px; margin:-4px -6px; transition:background .2s"><span class="centro" style="flex:none; width:34px; height:34px; border-radius:50%; background:${k ? '#2B7BBF' : '#2FA84F'}; color:#fff; font:700 18px Fredoka, sans-serif">${k + 1}</span>${t}</li>`).join('')}
          </ol>
          <button class="btn azul chico" data-demo>${I.play(22)} Ver cómo</button>
        </section>
        ${parecida ? `<section class="card" style="padding:18px 20px; gap:10px">
          <h2 style="font:700 22px Fredoka, sans-serif">No la confundas</h2>
          <div class="fila"><span class="centro" style="flex:1; height:76px; border-radius:18px; background:#FFF6D6; font:700 58px Andika, sans-serif; color:#C24A0E">${l}</span><span class="centro" style="flex:1; height:76px; border-radius:18px; background:#F3F3EE; font:700 58px Andika, sans-serif; color:#6B7A70">${parecida}</span></div>
        </section>` : ''}
        ${forma || (!parecida && niveles.length === 1) ? `<div class="empuja">${rexiDice('Empieza en el punto verde y sigue la flecha.', { w: 120, color: '#4FA3E0' })}</div>` : ''}
      </aside>`;
    const marcarTip = k => ctx.main.querySelectorAll('[data-tip]').forEach(li => li.style.background = +li.dataset.tip === k ? '#FFF6D6' : '');
    const cont = ctx.main.querySelector('[data-pizarra]');
    let piz, color = colores[0];
    function montar() {
      piz = Trazo.montar(cont, l, { onPaso: marcarTip, nivel: niveles[nv], tam: p.tam, forma: p.forma, color });
      ctx.main.querySelectorAll('[data-r]').forEach(e => { const k = +e.dataset.r; e.className = 'ronda' + (k < nv ? ' hecha' : k === nv ? ' ahora' : ''); });
    }
    montar();
    const btnDemo = ctx.main.querySelector('[data-demo]');
    async function ensenar(primera) {
      btnDemo.disabled = true;
      piz.borrar();
      await Voz.decir(primera ? `Mira cómo se traza ${que}.` : `Mira otra vez.`);
      if (!ctx.vivo()) return;
      const completa = await piz.demo(tips);
      if (!ctx.vivo()) return;
      btnDemo.disabled = false;
      if (completa) Voz.decir(forma ? 'Ahora tú. Empieza en el punto verde.' : 'Ahora tú. Empieza en el punto verde y traza con tu crayón.', { encadenar: true });
    }
    let intentos = 0, hecho = false;
    ctx.main.querySelectorAll('[data-color]').forEach(b => b.onclick = () => {
      color = b.dataset.color; piz.setColor(color); Sfx.toque();
      ctx.main.querySelectorAll('[data-color]').forEach(x => x.style.boxShadow = x === b ? '0 0 0 4px #1E3A2B' : '');
    });
    const oir = ctx.main.querySelector('[data-oir]'); if (oir) oir.onclick = () => decirLetra(l);
    ctx.main.querySelector('[data-borrar]').onclick = () => { piz.borrar(); Sfx.toque(); };
    btnDemo.onclick = () => ensenar(false);
    ctx.main.querySelector('[data-revisar]').onclick = async () => {
      if (hecho) return;
      if (piz.demostrando) { piz.parar(); btnDemo.disabled = false; }
      const r = piz.revisar();
      if (r.vacio) { Voz.decir('Primero traza con tu dedo.'); return; }
      const ok = r.ok || (intentos >= 2 && r.cobertura >= 0.45 && r.precision >= 0.6);
      if (ok) {
        if (nv < niveles.length - 1) {
          nv++; intentos = 0;
          Sfx.bien(); U().pop(`${I.estrella(48)} ¡Bien!`, 1000);
          ctx.barra(nv / niveles.length);
          await espera(900); if (!ctx.vivo()) return;
          montar();
          Voz.decir(NIVEL_VOZ[niveles[nv]] || '¡Otra vez!');
          return;
        }
        hecho = true; U().confeti(50);
        await U().alabar();
        ctx.listo(300);
      } else {
        intentos++; ctx.error();
        await U().animo(r.cobertura < 0.62 ? 'Te faltó un pedacito.' : 'Trata de no salirte.');
        if (!ctx.vivo()) return;
        // al segundo error, Rexi vuelve a enseñar cómo se hace
        if (intentos === 2) ensenar(false); else piz.borrar();
      }
    };
    ctx.instruccion(`Traza ${que}. ${tips.join('. ')}.`, false);
    setTimeout(() => ctx.vivo() && ensenar(true), 450);
  };

  // ---------- Dictado: escucha la palabra y escribe la letra con la que empieza ----------
  Pasos.dictado = (p, ctx) => {
    const { I, esc } = U(); const l = p.letra;
    ctx.titulo('¿Con qué letra empieza?');
    ctx.main.style.gridTemplateColumns = '316px 1fr';
    const conDibujo = p.pic && Pics.tiene(p.pic);
    ctx.main.innerHTML = `
      <section class="card" style="align-items:center; gap:20px; padding:24px 18px">
        ${conDibujo
        ? `<button data-oir style="width:210px; height:190px" aria-label="Escuchar la palabra">${Pics.pic(p.pic)}</button>`
        : `<button class="centro" data-oir style="width:180px; height:180px; border-radius:50%; background:#2B7BBF; color:#fff; box-shadow:0 8px 0 #1C5A8F" aria-label="Escuchar la palabra">${I.voz(90)}</button>`}
        <p style="font:700 46px/1.2 Andika, sans-serif; white-space:nowrap"><span class="hueco" data-hueco style="min-width:80px">${esc(l)}</span>${esc(p.palabra.slice(1))}</p>
        <button class="btn azul" data-oir2>${I.voz(26)} Escuchar</button>
        <p class="sub empuja" style="text-align:center; font-size:18px">Escucha la palabra y escribe en la pizarra la letra con la que empieza.</p>
      </section>
      <section class="card" style="padding:16px; gap:10px">
        <div data-pizarra style="position:relative; width:820px; height:560px; margin:0 auto"></div>
        <div class="fila" style="padding:0 8px">
          <button class="btn amarillo chico" data-pista>Pista</button>
          <span style="flex:1"></span>
          <button class="btn blanco chico" data-borrar>${I.borrar(22)} Borrar</button>
          <button class="btn verde" data-revisar>${I.check(26)} ¡Revisar!</button>
        </div>
      </section>`;
    const $ = s => ctx.main.querySelector(s);
    const cont = $('[data-pizarra]');
    let piz, nivel = 'solo', intentos = 0, hecho = false;
    const montar = () => { piz = Trazo.montar(cont, l, { nivel }); };
    montar();
    const decir = () => Voz.decir(p.palabra, { lento: true });
    $('[data-oir]').onclick = decir; $('[data-oir2]').onclick = decir;
    const pista = () => { if (nivel === 'puntos') return; nivel = 'puntos'; montar(); $('[data-pista]').disabled = true; };
    $('[data-pista]').onclick = () => { pista(); Voz.decir('Sigue los puntitos.'); };
    $('[data-borrar]').onclick = () => { piz.borrar(); Sfx.toque(); };
    $('[data-revisar]').onclick = async () => {
      if (hecho) return;
      const r = piz.revisar();
      if (r.vacio) { Voz.decir('Primero escribe la letra con tu dedo.'); return; }
      if (r.ok || (intentos >= 2 && r.cobertura >= 0.45 && r.precision >= 0.6)) {
        hecho = true;
        $('[data-hueco]').classList.add('lleno'); Sfx.bien();
        await Voz.decir(`${l}, de ${p.palabra}.`);
        if (!ctx.vivo()) return;
        U().confeti(40); await U().alabar(); ctx.listo(200);
      } else {
        intentos++; ctx.error();
        await U().animo();
        if (!ctx.vivo()) return;
        if (nivel === 'solo') { pista(); Voz.decir(`Te ayudo con puntitos. ${p.palabra} empieza con la ${Datos.NOMBRE[l] || l}.`); }
        else piz.borrar();
      }
    };
    ctx.instruccion(`Escucha: ${p.palabra}. ¿Con qué letra empieza? Escríbela en la pizarra.`);
  };

  // ---------- Frase corta: leer ----------
  Pasos.frase = (p, ctx) => {
    const { I } = U();
    ctx.titulo('Lee la frase');
    ctx.main.style.gridTemplateColumns = '480px 1fr';
    const pals = U().soloPalabras(p.texto);
    ctx.main.innerHTML = `
      <section class="card" style="padding:0; overflow:hidden; background:${Pics.cielo(p.escena)}">${Pics.escena(p.escena)}</section>
      <section class="card" style="padding:32px; gap:24px">
        <p data-frase style="font:700 66px/1.4 Andika, sans-serif">${U().palabrasHtml(p.texto)}</p>
        <p class="sub">Toca una palabra para oírla. La palabra amarilla es la que Rexi está leyendo.</p>
        <div class="fila" style="flex-wrap:wrap">
          <button class="btn azul" data-leer>${I.voz(26)} Leer la frase</button>
          <button class="btn rojo" data-tu>${I.mic(26)} Ahora léela tú</button>
        </div>
        <div class="fila empuja" style="justify-content:space-between">
          <button class="btn blanco chico" data-sil>Ver sílabas</button>
          <button class="btn naranja grande" data-sig disabled>Siguiente ${I.sig(28)}</button>
        </div>
      </section>`;
    const frase = ctx.main.querySelector('[data-frase]');
    const sig = ctx.main.querySelector('[data-sig]');
    palabrasTocables(frase);
    let sil = false;
    ctx.main.querySelector('[data-sil]').onclick = e => { sil = !sil; frase.innerHTML = U().palabrasHtml(p.texto, { silabas: sil }); e.currentTarget.textContent = sil ? 'Ocultar sílabas' : 'Ver sílabas'; };
    const leer = async () => { await Voz.palabraPorPalabra(pals, i => resaltar(frase, i)); if (ctx.vivo()) sig.disabled = false; };
    ctx.main.querySelector('[data-leer]').onclick = leer;
    ctx.main.querySelector('[data-tu]').onclick = e => U().ahoraTu(e.currentTarget, p.texto, {
      onOido: (r, pc) => {
        sig.disabled = false;
        if (!r.oido) return;
        const oido = quitaAcento(r.oido.toLowerCase());
        frase.querySelectorAll('.pal').forEach(s => { if (oido.includes(quitaAcento(s.dataset.w.toLowerCase()))) s.classList.add('bien'); });
      },
    });
    sig.onclick = () => { Sfx.bien(); ctx.listo(); };
    ctx.instruccion('Escucha la frase y luego léela tú.', false);
    setTimeout(() => ctx.vivo() && leer(), 500);
  };

  // ---------- Frase corta: ordenar ----------
  Pasos.ordenar = (p, ctx) => {
    const { I, esc } = U();
    ctx.titulo('Ordena la frase');
    ctx.main.style.gridTemplateColumns = '1fr';
    const toks = p.texto.split(/\s+/);
    const orden = Datos.mezclar(toks.map((t, i) => i));
    if (orden.every((v, i) => v === i) && toks.length > 1) orden.reverse();
    ctx.main.innerHTML = `
      <section class="card" style="gap:22px; padding:32px">
        <div class="fila"><h2 class="h2" style="flex:1">Toca las piedras en orden para formar la frase</h2>
          <button class="ico azul" data-oir aria-label="Escuchar la frase">${I.voz()}</button></div>
        <div class="fila" style="gap:16px; flex-wrap:wrap; min-height:96px" data-huecos>
          ${toks.map((t, i) => `<span data-h="${i}" style="min-width:190px; height:88px; border-radius:44px; border:4px dashed var(--borde); display:inline-flex; align-items:center; justify-content:center; font:700 44px Andika, sans-serif; padding:0 22px"></span>`).join('')}
        </div>
        <div style="height:2px; background:var(--bg)"></div>
        <div class="fila" style="gap:16px; flex-wrap:wrap" data-piedras>
          ${orden.map(i => `<button data-t="${i}" style="min-width:190px; height:88px; border-radius:44px; background:#D8CFC0; box-shadow:0 6px 0 #A99C86; font:700 44px Andika, sans-serif; padding:0 22px">${esc(toks[i])}</button>`).join('')}
        </div>
        <div class="empuja">${rexiDice('¿Qué palabra va primero?', { w: 110 })}</div>
      </section>`;
    let sig = 0;
    const leer = () => Voz.decir(p.texto);
    ctx.main.querySelector('[data-oir]').onclick = leer;
    ctx.main.querySelector('[data-piedras]').onclick = async e => {
      const b = e.target.closest('[data-t]'); if (!b) return;
      const t = +b.dataset.t;
      if (toks[t] === toks[sig]) {
        const h = ctx.main.querySelector(`[data-h="${sig}"]`);
        h.textContent = toks[sig]; h.style.border = 'none'; h.style.background = '#5E7A6C'; h.style.color = '#fff'; h.classList.add('salta');
        b.remove(); Sfx.poner(); Voz.decir(toks[sig].replace(/[.,!?¡¿]/g, ''));
        sig++;
        if (sig === toks.length) {
          await espera(700); if (!ctx.vivo()) return;
          await Voz.decir(p.texto);
          if (!ctx.vivo()) return;
          await U().alabar(); ctx.listo(200);
        }
      } else {
        U().sacudir(b); ctx.error(); Sfx.mal();
        Voz.decir(sig === 0 ? 'Esa no va primero. Escucha la frase.' : 'Esa no sigue. Escucha otra vez.').then(() => ctx.vivo() && leer());
      }
    };
    ctx.instruccion('Ordena las palabras. Escucha: ' + p.texto);
  };

  // ---------- Inversas: explicación ----------
  Pasos.inversas = (p, ctx) => {
    const { I } = U();
    ctx.titulo('Sílabas inversas');
    ctx.main.style.gridTemplateColumns = '1fr 1fr';
    const S = ['as', 'es', 'is', 'os', 'us', 'al', 'el', 'il', 'ol', 'ul', 'an', 'en', 'in', 'on', 'un', 'ar', 'er', 'ir', 'or', 'ur'];
    ctx.main.innerHTML = `
      <section class="card" style="align-items:center; justify-content:center; gap:22px">
        <h2 class="h2">¡La vocal va primero!</h2>
        <div class="fila" style="gap:12px" data-ej>
          <span class="centro" style="width:96px; height:110px; border-radius:24px; background:#F08A24; font:700 70px Andika, sans-serif">e</span>
          <span style="font:700 44px Fredoka, sans-serif; color:#4A6553">+</span>
          <span class="centro" style="width:96px; height:110px; border-radius:24px; background:#DFF1D2; font:700 70px Andika, sans-serif">s</span>
          <span style="font:700 44px Fredoka, sans-serif; color:#4A6553">=</span>
          <span class="centro" style="height:110px; padding:0 22px; border-radius:24px; background:#1E3A2B; color:#fff; font:700 70px Andika, sans-serif">es</span>
        </div>
        <p class="sub" style="text-align:center; max-width:460px">Como el río que corre al revés: primero suena la vocal y luego la consonante. <b>se</b> → <b>es</b>.</p>
        <button class="btn azul" data-oir>${I.voz(26)} Escuchar: se… es</button>
        ${rexiDice('Toca las sílabas de la derecha.', { w: 110 })}
      </section>
      <section class="card">
        <h2 class="h2">Escucha cada sílaba</h2>
        <div style="display:grid; grid-template-columns:repeat(5, minmax(0, 1fr)); gap:10px" data-s>
          ${S.map(s => `<button style="height:66px; border-radius:16px; background:var(--bg); font:700 32px Andika, sans-serif" data-x="${s}">${s}</button>`).join('')}
        </div>
        <p class="sub" data-cuenta>Toca 5 sílabas para seguir.</p>
        <button class="btn naranja grande empuja" data-sig disabled>¡A jugar! ${I.sig(28)}</button>
      </section>`;
    const vistas = new Set();
    ctx.main.querySelector('[data-oir]').onclick = async () => { if (!await Voz.decir('se', { lento: true })) return; await espera(300); if (ctx.vivo()) Voz.decir('es', { lento: true, encadenar: true }); };
    ctx.main.querySelector('[data-s]').onclick = e => {
      const b = e.target.closest('[data-x]'); if (!b) return;
      Sfx.toque(); Voz.decir(b.dataset.x, { lento: true });
      b.style.background = '#1E3A2B'; b.style.color = '#fff';
      vistas.add(b.dataset.x);
      const n = vistas.size;
      ctx.main.querySelector('[data-cuenta]').textContent = n < 5 ? `Toca ${5 - n} más para seguir.` : '¡Listo! Ya puedes jugar.';
      if (n >= 5) ctx.main.querySelector('[data-sig]').disabled = false;
    };
    ctx.main.querySelector('[data-sig]').onclick = () => { Sfx.bien(); ctx.listo(); };
    ctx.instruccion('En las sílabas inversas, la vocal va primero. e, s: es.');
  };

  // ---------- Triples: máquina de sílabas ----------
  Pasos.triples = (p, ctx) => {
    const { I } = U(); const { VC } = Datos;
    ctx.titulo('Sílabas de tres letras');
    ctx.main.style.gridTemplateColumns = '1fr 1fr';
    const PARES = ['br', 'tr', 'pl', 'cl', 'fl', 'gr', 'fr', 'dr', 'cr', 'pr', 'bl', 'gl'];
    let par = 'tr', voc = 'i';
    const hechas = new Set();
    ctx.main.innerHTML = `
      <section class="card" style="gap:18px">
        <h2 class="h2">Arma la sílaba</h2>
        <div class="fila" style="justify-content:center; gap:12px; padding:18px; border-radius:26px; background:#F1EDFA" data-maquina></div>
        <p class="sub" data-explica></p>
        <h2 style="font:700 20px Fredoka, sans-serif">1. Elige las dos amigas</h2>
        <div style="display:grid; grid-template-columns:repeat(6, minmax(0, 1fr)); gap:8px" data-pares>
          ${PARES.map(x => `<button data-par="${x}" style="height:56px; border-radius:14px; font:700 28px Andika, sans-serif"></button>`).join('')}
        </div>
        <h2 style="font:700 20px Fredoka, sans-serif">2. Elige la vocal</h2>
        <div class="fila" data-vocs>${'aeiou'.split('').map(v => `<button data-voc="${v}" style="width:74px; height:84px; border-radius:50% 50% 46% 46% / 60% 60% 40% 40%; background:${VC[v]}; color:${v === 'e' ? '#1E3A2B' : '#fff'}; font:700 44px Andika, sans-serif">${v}</button>`).join('')}</div>
      </section>
      <section class="card" style="gap:16px">
        <h2 class="h2">La familia de «<span data-fam></span>»</h2>
        <div style="display:grid; grid-template-columns:repeat(5, minmax(0, 1fr)); gap:10px" data-familia></div>
        <p class="sub">Las dos consonantes van juntitas, como amigas que nunca se sueltan.</p>
        <p class="sub" data-cuenta></p>
        <div class="empuja fila" style="justify-content:space-between">
          ${rexiDice('¡Arma 4 sílabas!', { w: 110, color: '#B48BE0' })}
          <button class="btn naranja grande" data-sig disabled>¡A jugar! ${I.sig(28)}</button>
        </div>
      </section>`;
    const $ = s => ctx.main.querySelector(s);
    function pintar(decir) {
      const s = par + voc;
      hechas.add(s);
      $('[data-maquina]').innerHTML = `
        <span class="fila" style="gap:4px">${[...par].map(c => `<span class="centro" style="width:70px; height:86px; border-radius:20px; background:#8E5CC4; color:#fff; font:700 52px Andika, sans-serif">${c}</span>`).join('')}</span>
        <span style="font:700 36px Fredoka, sans-serif; color:#5B4E7A">+</span>
        <span class="centro" style="width:74px; height:92px; border-radius:50% 50% 46% 46% / 60% 60% 40% 40%; background:${VC[voc]}; color:${voc === 'e' ? '#1E3A2B' : '#fff'}; font:700 52px Andika, sans-serif">${voc}</span>
        <span style="font:700 36px Fredoka, sans-serif; color:#5B4E7A">=</span>
        <button class="centro salta" data-res style="height:92px; padding:0 22px; border-radius:24px; background:#1E3A2B; color:#fff; font:700 56px Andika, sans-serif">${s}</button>`;
      $('[data-explica]').textContent = `La ${par[0]} y la ${par[1]} van juntas: «${par[0]}-${par[1]}-${voc}… ${s}».`;
      ctx.main.querySelectorAll('[data-par]').forEach(b => { const on = b.dataset.par === par; b.textContent = b.dataset.par; b.style.background = on ? '#1E3A2B' : '#F1EDFA'; b.style.color = on ? '#fff' : '#1E3A2B'; });
      $('[data-fam]').textContent = par;
      $('[data-familia]').innerHTML = 'aeiou'.split('').map(v => `<button data-f="${par + v}" style="height:60px; border-radius:14px; background:${v === voc ? '#1E3A2B' : '#F1EDFA'}; color:${v === voc ? '#fff' : '#1E3A2B'}; font:700 30px Andika, sans-serif">${par + v}</button>`).join('');
      const n = hechas.size;
      $('[data-cuenta]').textContent = n < 4 ? `Llevas ${n} de 4 sílabas.` : '¡Muy bien! Ya puedes jugar.';
      if (n >= 4) $('[data-sig]').disabled = false;
      $('[data-res]').onclick = () => Voz.decir(s, { lento: true });
      if (decir) Voz.decir(s, { lento: true });
    }
    $('[data-pares]').onclick = e => { const b = e.target.closest('[data-par]'); if (b) { Sfx.poner(); par = b.dataset.par; pintar(true); } };
    $('[data-vocs]').onclick = e => { const b = e.target.closest('[data-voc]'); if (b) { Sfx.poner(); voc = b.dataset.voc; pintar(true); } };
    $('[data-familia]').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { Sfx.toque(); voc = b.dataset.f.slice(2); pintar(true); } };
    $('[data-sig]').onclick = () => { Sfx.bien(); ctx.listo(); };
    pintar(false);
    ctx.instruccion('Elige dos consonantes y una vocal para armar sílabas de tres letras. Por ejemplo: t, r, i: tri.');
  };

  // ---------- Lectura de frases largas ----------
  Pasos.lectura = (p, ctx) => {
    const { I, esc } = U();
    ctx.titulo('Lee conmigo');
    ctx.main.style.gridTemplateColumns = '1fr 370px';
    const todo = p.lineas.join(' ');
    ctx.main.innerHTML = `
      <section class="card" style="padding:28px 36px; gap:14px">
        <div class="fila" style="justify-content:flex-end; gap:10px">
          <div role="group" aria-label="Velocidad" style="display:flex; background:var(--bg); border-radius:999px; padding:4px">
            <button class="btn chico" data-vel="lento" style="background:#1E3A2B; color:#fff">Lento</button>
            <button class="btn chico" data-vel="normal">Normal</button>
          </div>
          <button class="btn blanco chico" data-sil>Ver sílabas</button>
        </div>
        <div data-texto style="display:flex; flex-direction:column; gap:10px"></div>
        <div class="fila empuja" style="gap:14px">
          <button class="ico azul" data-play style="width:72px; height:72px; border-radius:50%" aria-label="Escuchar el texto">${I.play(30)}</button>
          <div style="flex:1; height:14px; border-radius:999px; background:var(--bg); overflow:hidden"><div data-prog style="width:0; height:100%; background:#2B7BBF; border-radius:999px; transition:width .3s"></div></div>
          <span data-linea style="font:600 18px Fredoka, sans-serif; color:#4A6553">Línea 1 de ${p.lineas.length}</span>
        </div>
      </section>
      <aside style="display:flex; flex-direction:column; gap:18px; min-height:0">
        <section class="card" style="padding:20px; gap:12px">
          <h2 style="font:700 22px Fredoka, sans-serif">Ahora léelo tú</h2>
          <button class="btn rojo" data-tu>${I.mic(26)} Leer en voz alta</button>
          <div class="fila">
            <button class="btn blanco chico" style="flex:1" data-mio>Oír mi voz</button>
            <button class="btn blanco chico" style="flex:1" data-dificil>«${esc(window.silabas(p.dificil).join('-'))}»</button>
          </div>
        </section>
        <section class="card" style="flex:1; padding:20px; gap:12px">
          <h2 style="font:700 22px Fredoka, sans-serif">${esc(p.pregunta)}</h2>
          <div style="display:grid; grid-template-columns:${p.opciones[0][1] ? 'repeat(3, minmax(0, 1fr))' : '1fr'}; gap:10px" data-ops>
            ${p.opciones.map(([t, c]) => c
      ? `<button data-op="${esc(t)}" aria-label="${esc(t)}" class="centro" style="height:86px; border-radius:20px; background:var(--bg)">${I.huevo(40, c, '#1E3A2B')}</button>`
      : `<button data-op="${esc(t)}" class="btn blanco chico" style="height:56px; font-size:22px">${esc(t)}</button>`).join('')}
          </div>
          <p class="sub empuja" style="font-size:17px" data-pista>Primero lee el texto, luego contesta.</p>
        </section>
      </aside>`;
    const $ = s => ctx.main.querySelector(s);
    const texto = $('[data-texto]');
    let sil = false, lento = true, sonando = false;
    function pintar() {
      let k = 0;
      texto.innerHTML = p.lineas.map((ln, li) => {
        const h = U().palabrasHtml(ln, { silabas: sil, desde: k });
        k += ln.split(/\s+/).length;
        return `<p data-l="${li}" style="font:400 36px/1.6 Andika, sans-serif; border-radius:18px; padding:2px 14px; margin:0 -14px">${h}</p>`;
      }).join('');
    }
    pintar(); palabrasTocables(texto);
    function lineaActiva(li) {
      texto.querySelectorAll('[data-l]').forEach(e => { const on = +e.dataset.l === li; e.style.background = on ? '#FFF6D6' : ''; e.style.fontWeight = on ? '700' : '400'; e.style.color = li >= 0 && +e.dataset.l < li ? '#6E7F73' : ''; });
      if (li >= 0) { $('[data-linea]').textContent = `Línea ${li + 1} de ${p.lineas.length}`; $('[data-prog]').style.width = ((li + 1) / p.lineas.length * 100) + '%'; }
    }
    async function leer() {
      const play = $('[data-play]');
      if (sonando) { Voz.callar(); sonando = false; play.innerHTML = I.play(30); lineaActiva(-1); resaltar(texto, -1); return; }
      sonando = true; play.innerHTML = I.pausa(30);
      Voz.callar();
      let base = 0;
      for (let li = 0; li < p.lineas.length; li++) {
        if (!sonando || !ctx.vivo()) break;
        lineaActiva(li);
        const ln = p.lineas[li];
        const inicios = []; ln.replace(/\S+/g, (m, off) => inicios.push(off));
        const b = base;
        const sigue = await Voz.decir(ln, { encadenar: true, rate: lento ? 0.65 : 0.95, onPalabra: ci => { let w = 0; inicios.forEach((o, k) => { if (o <= ci) w = k; }); resaltar(texto, b + w); } });
        base += inicios.length;
        if (!sigue && !sonando) break;
        await espera(350);
      }
      resaltar(texto, -1);
      if (ctx.vivo()) { sonando = false; play.innerHTML = I.play(30); lineaActiva(-1); }
    }
    $('[data-play]').onclick = leer;
    ctx.main.querySelectorAll('[data-vel]').forEach(b => b.onclick = () => {
      lento = b.dataset.vel === 'lento';
      ctx.main.querySelectorAll('[data-vel]').forEach(x => { const on = x === b; x.style.background = on ? '#1E3A2B' : ''; x.style.color = on ? '#fff' : ''; });
    });
    $('[data-sil]').onclick = e => { sil = !sil; pintar(); e.currentTarget.textContent = sil ? 'Ocultar sílabas' : 'Ver sílabas'; };
    $('[data-tu]').onclick = e => { sonando = false; U().ahoraTu(e.currentTarget, todo, { max: 15000, onOido: r => { if (!r.oido) return; const o = quitaAcento(r.oido.toLowerCase()); texto.querySelectorAll('.pal').forEach(s => { if (o.includes(quitaAcento(s.dataset.w.toLowerCase()))) s.classList.add('bien'); }); } }); };
    $('[data-mio]').onclick = () => Mic.grabacion ? Mic.reproducir() : Voz.decir('Primero lee en voz alta con el botón rojo.');
    $('[data-dificil]').onclick = async () => { const s = window.silabas(p.dificil); for (const x of s) { if (!await Voz.decir(x, { rate: 0.5, encadenar: true }) || !ctx.vivo()) return; await espera(250); } if (ctx.vivo()) Voz.decir(p.dificil, { encadenar: true }); };
    let listo = false;
    $('[data-ops]').onclick = async e => {
      const b = e.target.closest('[data-op]'); if (!b || listo) return;
      if (b.dataset.op === p.resp) {
        listo = true; b.style.boxShadow = '0 0 0 4px #2FA84F'; Sfx.bien();
        await Voz.decir(p.resp.replace(/^./, c => c.toUpperCase()) + '.');
        if (!ctx.vivo()) return;
        U().confeti(40); await U().alabar(); ctx.listo(200);
      } else {
        U().sacudir(b); ctx.error();
        $('[data-pista]').textContent = 'Pista: vuelve a leer el texto con calma.';
        U().animo('Vuelve a leer el texto.');
      }
    };
    ctx.instruccion('Escucha el texto con el botón azul. Luego léelo tú y contesta la pregunta.');
  };

  // ---------- Cuento ----------
  Pasos.cuento = (p, ctx) => {
    const { I } = U();
    ctx.titulo(p.titulo);
    ctx.main.style.gridTemplateColumns = '1fr';
    ctx.main.style.padding = '0 24px 28px';
    let pag = 0, modo = 'leeme';
    ctx.main.innerHTML = `
      <div class="fila" style="gap:20px; height:100%">
        <button class="ico" data-ant style="width:64px; height:64px; border-radius:50%" aria-label="Página anterior">${I.atras(30)}</button>
        <section class="libro" data-libro aria-live="polite"></section>
        <button class="ico" data-sigp style="width:64px; height:64px; border-radius:50%; background:#FFC93C; box-shadow:0 5px 0 #C99A14" aria-label="Página siguiente">${I.sig(30)}</button>
      </div>`;
    // botones de modo en la cabecera
    const hdr = ctx.pantalla.querySelector('.hdr');
    const modos = document.createElement('div');
    modos.className = 'fila';
    modos.innerHTML = `<button class="btn amarillo chico" data-m="leeme">${I.voz(22)} Léemelo</button><button class="btn blanco chico" data-m="yo">Lo leo yo</button>`;
    hdr.insertBefore(modos, hdr.querySelector('.barra'));
    hdr.querySelector('.barra').style.width = '140px';
    const libro = ctx.main.querySelector('[data-libro]');
    let turnoPag = 0;
    function pintar() {
      const pg = p.paginas[pag];
      const ultima = pag === p.paginas.length - 1;
      let k = 0;
      libro.innerHTML = `
        <div style="background:${Pics.cielo(pg.e)}; position:relative; overflow:hidden; display:flex; align-items:flex-end">${Pics.escena(pg.e)}</div>
        <div style="background:#FFFDF6; padding:44px 48px; display:flex; flex-direction:column; gap:18px; position:relative" data-pag>
          <span style="position:absolute; right:28px; top:18px; font:600 18px Fredoka, sans-serif; color:#5B4E7A">${pag + 1} / ${p.paginas.length}</span>
          ${pg.t.map(ln => { const h = U().palabrasHtml(ln, { desde: k }); k += ln.split(/\s+/).length; return `<p style="font:400 40px/1.55 Andika, sans-serif">${h}</p>`; }).join('')}
          <div class="empuja fila" data-acciones>
            ${modo === 'yo' ? `<button class="btn rojo" data-tu>${I.mic(26)} Leer esta página</button>` : `<button class="btn azul" data-otra>${I.voz(26)} Otra vez</button>`}
            ${ultima ? `<button class="btn naranja" style="margin-left:auto" data-fin>¡Terminé! ${I.check(24)}</button>` : ''}
          </div>
        </div>`;
      const txt = libro.querySelector('[data-pag]');
      palabrasTocables(txt);
      const pals = pg.t.flatMap(U().soloPalabras);
      const leer = async () => { const t = ++turnoPag; await espera(300); if (t !== turnoPag || !ctx.vivo()) return; Voz.palabraPorPalabra(pals, i => resaltar(txt, i), { pausa: 60 }); };
      const otra = libro.querySelector('[data-otra]'); if (otra) otra.onclick = leer;
      const tu = libro.querySelector('[data-tu]'); if (tu) tu.onclick = e => U().ahoraTu(e.currentTarget, pg.t.join(' '), { max: 10000, onOido: r => { if (!r.oido) return; const o = quitaAcento(r.oido.toLowerCase()); txt.querySelectorAll('.pal').forEach(s => { if (o.includes(quitaAcento(s.dataset.w.toLowerCase()))) s.classList.add('bien'); }); } });
      const fin = libro.querySelector('[data-fin]'); if (fin) fin.onclick = async () => { Voz.callar(); Sfx.gano(); U().confeti(70); await Voz.decir('¡Fin! Qué bonito cuento.'); ctx.listo(200); };
      ctx.main.querySelector('[data-ant]').style.visibility = pag ? 'visible' : 'hidden';
      ctx.main.querySelector('[data-sigp]').style.visibility = ultima ? 'hidden' : 'visible';
      ctx.barra && ctx.barra(pag / p.paginas.length);
      if (modo === 'leeme') leer(); else Voz.callar();
    }
    ctx.main.querySelector('[data-ant]').onclick = () => { if (pag > 0) { pag--; Sfx.toque(); pintar(); } };
    ctx.main.querySelector('[data-sigp]').onclick = () => { if (pag < p.paginas.length - 1) { pag++; Sfx.poner(); pintar(); } };
    modos.onclick = e => {
      const b = e.target.closest('[data-m]'); if (!b) return;
      modo = b.dataset.m;
      modos.querySelectorAll('[data-m]').forEach(x => x.className = 'btn chico ' + (x === b ? 'amarillo' : 'blanco'));
      pintar();
    };
    ctx.instruccion(p.titulo, false);
    pintar();
  };

  window.Pasos = Pasos;
})();
