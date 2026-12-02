// Isla de los Números: contar, juntar, quitar, paquetes de 10, sumas llevando y restas pidiendo prestado.
// Material concreto: un hueso suelto = 1 unidad; un paquete amarrado de 10 huesos = 1 decena.
(function () {
  const U = () => window.UI;

  const HUESO = (cls = '') => `<svg class="hueso ${cls}" width="52" height="23" viewBox="0 0 60 26" aria-hidden="true"><g><rect x="10" y="9" width="40" height="8" rx="4"/><circle cx="10" cy="8" r="6"/><circle cx="10" cy="18" r="6"/><circle cx="50" cy="8" r="6"/><circle cx="50" cy="18" r="6"/></g></svg>`;
  const PAQUETE = (cls = '', w = 34) => `<svg class="paquete ${cls}" width="${w}" height="${w * 2.5}" viewBox="0 0 40 100" aria-hidden="true"><rect class="cuerpo" x="2" y="2" width="36" height="96" rx="10"/><g class="lin">${[12, 21, 30, 39, 61, 70, 79, 88].map(y => `<line x1="8" y1="${y}" x2="32" y2="${y}"/>`).join('')}</g><rect class="cinta" x="0" y="45" width="40" height="10" rx="3"/></svg>`;
  const cosa = (obj, w, extra = '') => `<span class="cosa" style="width:${w}px; height:${w}px" ${extra}>${Pics.pic(obj)}</span>`;
  const NOMBRES = { huevo: ['huevo', 'huevos'], estrella: ['estrella', 'estrellas', 1], flor: ['flor', 'flores', 1], fresa: ['fresa', 'fresas', 1], globo: ['globo', 'globos'], hoja: ['hoja', 'hojas', 1] };
  const fem = obj => !!(NOMBRES[obj] || [])[2];
  const cuantos = obj => (fem(obj) ? 'Cuántas' : 'Cuántos') + ' ' + nom(obj, 2);
  const suel = n => `${n} ${n === 1 ? 'suelto' : 'sueltos'}`;
  const nom = (obj, n) => (NOMBRES[obj] || [obj, obj + 's'])[n === 1 ? 0 : 1];

  function rexiDice(texto, w = 110) {
    return `<div class="fila" style="align-items:flex-end; gap:6px">
      <div class="flota" style="width:${w}px; height:${w}px; flex:none">${Pics.rexi()}</div>
      <p class="burbuja" style="margin-bottom:20px; font-size:20px">${texto}</p></div>`;
  }
  // Tres opciones: la correcta y dos vecinas
  function opciones(r, min = 0, max = 20) {
    const vec = Datos.mezclar([r - 2, r - 1, r + 1, r + 2, r + 3].filter(x => x >= min && x <= max && x !== r)).slice(0, 2);
    return Datos.mezclar([r, ...vec]);
  }
  // Botones de respuesta comunes a contar, juntar y quitar
  function responder(ctx, cont, r, alAcertar) {
    let listo = false;
    cont.onclick = async e => {
      const b = e.target.closest('[data-op]'); if (!b || listo) return;
      if (+b.dataset.op === r) {
        listo = true; b.classList.add('ok'); Sfx.bien();
        await alAcertar();
        if (!ctx.vivo()) return;
        U().confeti(40); await U().alabar(); ctx.listo(200);
      } else {
        U().sacudir(b); ctx.error();
        U().animo('Cuenta otra vez con tu dedo.');
      }
    };
  }
  // Tocar las cosas para contarlas una por una
  function contables(ctx, zona, decir = true) {
    let n = 0;
    zona.addEventListener('click', e => {
      const c = e.target.closest('.cosa'); if (!c || c.classList.contains('contado') || c.classList.contains('fuera')) return;
      n++; c.classList.add('contado'); c.dataset.n = n; Sfx.toque();
      if (decir) Voz.decir(String(n));
    });
    return () => { n = 0; zona.querySelectorAll('.contado').forEach(c => { c.classList.remove('contado'); delete c.dataset.n; }); };
  }
  // Grupos de 5 (como en el ábaco) para contar más fácil
  const enCincos = (n, obj, w) => {
    let s = '';
    for (let i = 0; i < n; i += 5) s += `<div class="cinco">${Array.from({ length: Math.min(5, n - i) }, () => cosa(obj, w)).join('')}</div>`;
    return s;
  };

  const Pasos = window.Pasos;

  // ---------- Contar ----------
  Pasos.contar = (p, ctx) => {
    const { I } = U();
    const n = p.n, w = n > 10 ? 74 : 96;
    ctx.titulo(`¿${cuantos(p.obj)} hay?`);
    ctx.main.style.gridTemplateColumns = '1fr';
    ctx.main.innerHTML = `
      <section class="card" style="padding:26px 30px; gap:18px">
        <div class="fila"><h2 class="h2" style="flex:1">Toca cada ${nom(p.obj, 1)} para contar${fem(p.obj) ? "la" : "lo"}</h2>
          <button class="btn blanco chico" data-otra>${I.borrar(22)} Contar otra vez</button></div>
        <div class="zona-contar" data-zona>${enCincos(n, p.obj, w)}</div>
        <div class="fila empuja" style="justify-content:space-between">
          ${rexiDice('Cuenta despacito, uno por uno.')}
          <div class="fila" style="gap:18px" data-ops>${opciones(n, 1).map(o => `<button class="opcion" data-op="${o}">${o}</button>`).join('')}</div>
        </div>
      </section>`;
    const reiniciar = contables(ctx, ctx.main.querySelector('[data-zona]'));
    ctx.main.querySelector('[data-otra]').onclick = () => { reiniciar(); Sfx.toque(); };
    responder(ctx, ctx.main.querySelector('[data-ops]'), n, () => Voz.decir(`¡Hay ${n} ${nom(p.obj, n)}!`));
    ctx.instruccion(`¿${cuantos(p.obj)} hay? Tóca${fem(p.obj) ? "las" : "los"} para contar${fem(p.obj) ? "las" : "los"} y elige el número.`);
  };

  // ---------- Juntar (sumas hasta 10) ----------
  Pasos.juntar = (p, ctx) => {
    const { I } = U();
    const { a, b } = p, r = a + b;
    ctx.titulo('Junta y cuenta');
    ctx.main.style.gridTemplateColumns = '1fr';
    const grupo = (n, color) => `<div class="grupo" style="background:${color}">${Array.from({ length: n }, () => cosa(p.obj, 72)).join('')}</div>`;
    ctx.main.innerHTML = `
      <section class="card" style="padding:26px 30px; gap:16px">
        <div class="fila" style="justify-content:center; gap:22px; flex:1" data-zona>
          ${grupo(a, '#EAF4E2')}
          <span class="signo">+</span>
          ${grupo(b, '#E8F1FA')}
        </div>
        <p class="ecuacion">${a} + ${b} = <span class="hueco" data-hueco>${r}</span></p>
        <div class="fila" style="justify-content:space-between">
          ${rexiDice('Toca todos para contarlos juntos.')}
          <div class="fila" style="gap:18px" data-ops>${opciones(r, 1).map(o => `<button class="opcion" data-op="${o}">${o}</button>`).join('')}</div>
        </div>
      </section>`;
    contables(ctx, ctx.main.querySelector('[data-zona]'));
    responder(ctx, ctx.main.querySelector('[data-ops]'), r, async () => { ctx.main.querySelector('[data-hueco]').classList.add('lleno'); await Voz.decir(`${a} más ${b} es ${r}.`); });
    ctx.instruccion(`Hay ${a} ${nom(p.obj, a)} y ${b === 1 ? 'llega' : 'llegan'} ${b} más. ¿${fem(p.obj) ? 'Cuántas' : 'Cuántos'} son en total? ${a} más ${b}.`);
  };

  // ---------- Quitar (restas hasta 10) ----------
  Pasos.quitar = (p, ctx) => {
    const { n, b } = p, r = n - b;
    ctx.titulo('¿Cuántos quedan?');
    ctx.main.style.gridTemplateColumns = '1fr';
    ctx.main.innerHTML = `
      <section class="card" style="padding:26px 30px; gap:16px">
        <div class="centro" style="flex:1"><div class="grupo ancho" data-zona>${Array.from({ length: n }, () => cosa(p.obj, 80)).join('')}</div></div>
        <p class="ecuacion">${n} − ${b} = <span class="hueco" data-hueco>${r}</span></p>
        <div class="fila" style="justify-content:space-between">
          ${rexiDice(`Había ${n}. ¡Rexi se llevó ${b}!`)}
          <div class="fila" style="gap:18px" data-ops>${opciones(r, 0, 10).map(o => `<button class="opcion" data-op="${o}">${o}</button>`).join('')}</div>
        </div>
      </section>`;
    const zona = ctx.main.querySelector('[data-zona]');
    contables(ctx, zona);
    // los últimos b se van, uno por uno
    const todas = [...zona.querySelectorAll('.cosa')];
    (async () => {
      await espera(1600);
      for (const c of todas.slice(n - b)) { if (!ctx.vivo()) return; c.classList.add('fuera'); Sfx.poner(); await espera(350); }
    })();
    responder(ctx, ctx.main.querySelector('[data-ops]'), r, async () => { ctx.main.querySelector('[data-hueco]').classList.add('lleno'); await Voz.decir(`${n} menos ${b} es ${r}.`); });
    ctx.instruccion(`Había ${n} ${nom(p.obj, n)}. Rexi se llevó ${b}. ¿${fem(p.obj) ? "Cuántas" : "Cuántos"} quedan? ${n} menos ${b}.`);
  };

  // ---------- Amarrar 10 huesos: qué es una decena ----------
  Pasos.amarrar = (p, ctx) => {
    const { I } = U();
    ctx.titulo('Un paquete de 10');
    ctx.main.style.gridTemplateColumns = '1fr 1fr';
    const total = 13;
    ctx.main.innerHTML = `
      <section class="card" style="gap:16px">
        <h2 class="h2">Huesos sueltos</h2>
        <div class="huesos grandes" data-sueltos>${Array.from({ length: total }, (_, i) => `<button class="hueso-btn" data-h="${i}" aria-label="Hueso">${HUESO()}</button>`).join('')}</div>
        <p class="sub" data-sobran>Toca 10 huesos para meterlos en la cuerda.</p>
        <div class="empuja">${rexiDice('¡Cuando junto 10, los amarro!')}</div>
      </section>
      <section class="card" style="gap:16px; align-items:center">
        <div class="fila" style="width:100%"><h2 class="h2" style="flex:1">La cuerda</h2><span class="pastilla" data-cuenta>0 de 10</span></div>
        <div class="cuerda" data-cuerda>${Array.from({ length: 10 }, () => '<span class="hueco-h"></span>').join('')}</div>
        <div data-fin style="display:none; flex-direction:column; align-items:center; gap:14px; text-align:center">
          <p style="font:700 34px Fredoka, sans-serif">10 huesos = 1 paquete</p>
          <p class="sub">Un paquete de 10 se llama <b>decena</b>. Los sueltos son <b>unidades</b>.</p>
          <button class="btn naranja grande" data-sig>¡Entendido! ${I.sig(28)}</button>
        </div>
      </section>`;
    const $ = s => ctx.main.querySelector(s);
    let n = 0;
    $('[data-sueltos]').onclick = async e => {
      const b = e.target.closest('[data-h]'); if (!b || n >= 10) return;
      b.remove(); n++;
      const huecos = ctx.main.querySelectorAll('.hueco-h');
      huecos[n - 1].innerHTML = HUESO(); huecos[n - 1].classList.add('lleno');
      $('[data-cuenta]').textContent = `${n} de 10`;
      Sfx.poner(); Voz.decir(String(n));
      if (n === 10) {
        await espera(800); if (!ctx.vivo()) return;
        $('[data-cuerda]').outerHTML = `<div class="salta" style="padding:10px">${PAQUETE('', 90)}</div>`;
        $('[data-fin]').style.display = 'flex';
        $('[data-sobran]').textContent = `Sobran ${total - 10} huesos sueltos: son ${total - 10} unidades.`;
        Sfx.gano();
        Voz.decir(`¡Diez huesos hacen un paquete! Un paquete de diez se llama decena. Los que sobran, sueltos, son unidades.`);
      }
    };
    $('[data-sig]').onclick = () => { Sfx.bien(); ctx.listo(); };
    ctx.instruccion('Toca diez huesos para meterlos en la cuerda. Cuando juntes diez, Rexi los amarra en un paquete.');
  };

  // Tablero de decenas (paquetes) y unidades (huesos sueltos)
  function tablero(d, u, extra = '') {
    return `<div class="tab grande" ${extra}>
      <div class="col dec"><h3>Decenas <small>paquetes de 10</small></h3><div class="paqs" data-paqs>${Array.from({ length: d }, () => PAQUETE()).join('')}</div><span class="cifra" data-cd></span></div>
      <div class="col uni"><h3>Unidades <small>sueltos</small></h3><div class="huesos" data-huesos>${Array.from({ length: u }, () => HUESO()).join('')}</div><span class="cifra" data-cu></span></div>
    </div>`;
  }

  // ---------- Decenas: leer cuántos hay o armar un número ----------
  Pasos.decenas = (p, ctx) => {
    const { I } = U();
    const N = p.d * 10 + p.u;
    ctx.main.style.gridTemplateColumns = '1fr';
    if (p.modo === 'leer') {
      ctx.titulo('¿Cuántos huesos hay?');
      const ops = [...new Set([N, p.u * 10 + p.d, p.d + p.u, N + 10, N - 10].filter(x => x > 0 && x < 100))];
      const tres = Datos.mezclar([N, ...Datos.mezclar(ops.filter(x => x !== N)).slice(0, 2)]);
      ctx.main.innerHTML = `
        <section class="card" style="padding:24px 28px; gap:16px">
          ${tablero(p.d, p.u)}
          <div class="fila" style="justify-content:space-between">
            ${rexiDice('Cada paquete tiene 10. ¡Cuenta de 10 en 10!')}
            <div class="fila" style="gap:18px" data-ops>${tres.map(o => `<button class="opcion" data-op="${o}">${o}</button>`).join('')}</div>
          </div>
        </section>`;
      responder(ctx, ctx.main.querySelector('[data-ops]'), N, async () => {
        ctx.main.querySelector('[data-cd]').textContent = p.d; ctx.main.querySelector('[data-cu]').textContent = p.u;
        await Voz.decir(`${p.d} ${p.d === 1 ? 'paquete' : 'paquetes'} son ${p.d * 10}, y ${suel(p.u)}: ${N}.`);
      });
      ctx.instruccion(`¿Cuántos huesos hay? Cuenta los paquetes de diez en diez, y luego los sueltos.`);
      return;
    }
    // armar
    ctx.titulo(`Arma el ${N}`);
    let d = 0, u = 0, listo = false;
    ctx.main.innerHTML = `
      <section class="card" style="padding:22px 28px; gap:14px">
        <div class="fila" style="gap:18px">
          <span class="meta-num"><span style="color:#1C5A8F">${p.d}</span><span style="color:#C9601C">${p.u}</span></span>
          <p class="sub" style="flex:1; font-size:22px">Pon <b style="color:#1C5A8F">${p.d} ${p.d === 1 ? 'paquete' : 'paquetes'}</b> y <b style="color:#C9601C">${p.u} ${p.u === 1 ? 'hueso suelto' : 'huesos sueltos'}</b>.</p>
          <button class="btn verde" data-listo>${I.check(26)} ¡Listo!</button>
        </div>
        ${tablero(0, 0)}
        <div class="fila" style="gap:16px">
          <div class="fila" style="width:470px; justify-content:center; gap:10px"><button class="btn azul" data-mas="d">+ paquete</button><button class="btn blanco" data-menos="d" aria-label="Quitar paquete">−</button></div>
          <div class="fila" style="flex:1; justify-content:center; gap:10px"><button class="btn naranja" data-mas="u">+ hueso</button><button class="btn blanco" data-menos="u" aria-label="Quitar hueso">−</button></div>
        </div>
      </section>`;
    const $ = s => ctx.main.querySelector(s);
    const pintar = () => {
      $('[data-paqs]').innerHTML = Array.from({ length: d }, () => PAQUETE()).join('');
      $('[data-huesos]').innerHTML = Array.from({ length: u }, () => HUESO()).join('');
      $('[data-cd]').textContent = d; $('[data-cu]').textContent = u;
    };
    pintar();
    ctx.main.addEventListener('click', e => {
      const m = e.target.closest('[data-mas]'), q = e.target.closest('[data-menos]');
      if (listo || (!m && !q)) return;
      const k = (m || q).dataset[m ? 'mas' : 'menos'];
      if (k === 'd') d = Math.max(0, Math.min(9, d + (m ? 1 : -1)));
      else {
        u = Math.max(0, u + (m ? 1 : -1));
        if (u === 10) { u = 0; d = Math.min(9, d + 1); Voz.decir('¡Diez sueltos! Los amarro en un paquete.'); }
      }
      Sfx.poner(); pintar();
    });
    $('[data-listo]').onclick = async () => {
      if (listo) return;
      if (d === p.d && u === p.u) {
        listo = true; Sfx.bien();
        await Voz.decir(`¡Eso es! ${d} ${d === 1 ? 'decena' : 'decenas'} y ${u} ${u === 1 ? 'unidad' : 'unidades'}: ${N}.`);
        if (!ctx.vivo()) return;
        U().confeti(40); await U().alabar(); ctx.listo(200);
      } else {
        U().sacudir($('.tab')); ctx.error();
        U().animo(d !== p.d ? `Revisa los paquetes: necesitas ${p.d}.` : `Revisa los sueltos: necesitas ${p.u}.`);
      }
    };
    ctx.instruccion(`Arma el número ${N}: ${p.d} ${p.d === 1 ? 'paquete' : 'paquetes'} de diez y ${p.u} ${p.u === 1 ? 'hueso suelto' : 'huesos sueltos'}.`);
  };

  // ---------- Columna: sumas llevando y restas pidiendo prestado ----------
  Pasos.columna = (p, ctx) => {
    const { I } = U();
    const suma = p.op === '+';
    const aD = Math.floor(p.a / 10), aU = p.a % 10, bD = Math.floor(p.b / 10), bU = p.b % 10;
    const lleva = suma && aU + bU >= 10;
    const presta = !suma && aU < bU;
    const uTop = presta ? aU + 10 : aU, dTop = presta ? aD - 1 : aD;
    const resU = suma ? (aU + bU) % 10 : uTop - bU;
    const resD = suma ? aD + bD + (lleva ? 1 : 0) : dTop - bD;
    const total = suma ? p.a + p.b : p.a - p.b;
    const palabra = suma ? 'más' : 'menos';
    ctx.titulo(`${p.a} ${p.op} ${p.b}`);
    ctx.main.style.gridTemplateColumns = '1fr 400px';
    const dec = suma ? PAQUETE().repeat(aD) + PAQUETE('b').repeat(bD) : PAQUETE().repeat(aD);
    const uni = suma ? HUESO().repeat(aU) + HUESO('b').repeat(bU) : HUESO().repeat(aU);
    ctx.main.innerHTML = `
      <section class="card" style="gap:14px">
        <div class="tab">
          <div class="col dec" data-col="d"><h3>Decenas <small>paquetes</small></h3><div class="paqs" data-paqs>${dec}</div></div>
          <div class="col uni" data-col="u"><h3>Unidades <small>sueltos</small></h3><div class="huesos" data-huesos>${uni}</div></div>
        </div>
        <div class="rexibar">
          <div style="width:76px; height:76px; flex:none">${Pics.rexi()}</div>
          <p data-msg></p>
          <button class="ico azul" data-repite aria-label="Escuchar otra vez">${I.voz()}</button>
        </div>
      </section>
      <section class="card" style="gap:14px; padding:20px 24px">
        <div class="oper">
          <span></span><span class="et" style="color:#1C5A8F">D</span><span class="et" style="color:#C9601C">U</span>
          <span></span><span class="chico" data-chd></span><span class="chico" data-chu></span>
          <span></span><span style="color:#1C5A8F" data-ad>${aD}</span><span style="color:#C9601C" data-au>${aU}</span>
          <span style="font-size:58px">${p.op}</span><span style="color:#1C5A8F">${bD}</span><span style="color:#C9601C">${bU}</span>
          <span class="linea"></span>
          <span></span><span class="caja" data-rd></span><span class="caja" data-ru></span>
        </div>
        <div class="pregunta" data-preg></div>
        <div class="teclado" data-tec>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-n="${n}">${n}</button>`).join('')}<button class="borra" data-borra aria-label="Borrar"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 5H9l-6 7 6 7h12z"/><path d="M12 9l6 6M18 9l-6 6"/></svg></button></div>
      </section>`;
    const $ = s => ctx.main.querySelector(s);
    let msg = '';
    const decir = (t, txt) => { msg = t; $('[data-msg]').innerHTML = txt || t; return Voz.decir(t); };
    $('[data-repite]').onclick = () => Voz.decir(msg);
    const foco = c => { ctx.main.querySelectorAll('[data-col]').forEach(e => e.classList.toggle('foco', e.dataset.col === c)); $('[data-rd]').classList.toggle('activa', c === 'd'); $('[data-ru]').classList.toggle('activa', c === 'u'); };
    const llenar = (sel, v) => { const c = $(sel); c.textContent = v; c.classList.remove('activa'); c.classList.add('llena'); };

    // Pregunta con teclado: se revisa cuando ya se escribieron todas las cifras
    let esperado = null, escrito = '', alAcertar = null, fallos = 0, pista = '', pausa = false;
    function preguntar(texto, resp, pistaTxt, cb) {
      esperado = String(resp); escrito = ''; alAcertar = cb; fallos = 0; pista = pistaTxt;
      $('[data-preg]').innerHTML = `<span>${texto} =</span><span class="resp" data-resp></span>`;
    }
    $('[data-tec]').onclick = async e => {
      if (esperado == null || pausa) return;
      const b = e.target.closest('button'); if (!b) return;
      const r = $('[data-resp]');
      if (b.dataset.borra != null) { escrito = escrito.slice(0, -1); r.textContent = escrito; Sfx.toque(); return; }
      escrito += b.dataset.n; r.textContent = escrito; Sfx.toque();
      if (escrito.length < esperado.length) return;
      if (escrito === esperado) {
        const cb = alAcertar; esperado = null; r.classList.add('bien'); Sfx.bien();
        await espera(350); if (ctx.vivo()) cb();
      } else {
        fallos++; ctx.error(); U().sacudir(r);
        const t = fallos >= 2 ? `Pista: ${pista}` : '¡Casi! Inténtalo otra vez.';
        Sfx.mal(); decir(t);
        // mientras se borra la respuesta equivocada no se aceptan teclas (si no, cuenta errores de más)
        pausa = true; await espera(500); pausa = false; escrito = ''; r.textContent = '';
      }
    };

    async function fin() {
      foco(null);
      $('[data-preg]').innerHTML = `<span style="color:#1F7A37">${p.a} ${p.op} ${p.b} = ${total}</span>`;
      await decir(`¡Listo! ${p.a} ${palabra} ${p.b} es ${total}.`);
      if (!ctx.vivo()) return;
      U().confeti(50); await U().alabar(); ctx.listo(300);
    }

    if (suma) {
      // 1. Unidades
      foco('u');
      decir(`Primero sumamos las unidades: ${aU} más ${bU}.`, `Primero sumamos las <b>unidades</b>: ${aU} + ${bU}.`);
      preguntar(`${aU} + ${bU}`, aU + bU, 'cuenta todos los huesos sueltos.', async () => {
        if (lleva) {
          const hs = [...ctx.main.querySelectorAll('[data-huesos] .hueso')].slice(0, 10);
          hs.forEach(h => h.classList.add('diez'));
          await decir(`¡Son ${aU + bU}! Con diez sueltos amarramos un paquete y lo llevamos a las decenas.`, `¡Son ${aU + bU}! Amarramos <b>10</b> en un paquete y lo <b>llevamos</b> a las decenas.`);
          if (!ctx.vivo()) return;
          hs.forEach(h => h.remove());
          $('[data-paqs]').insertAdjacentHTML('beforeend', PAQUETE('nuevo'));
          $('[data-chd]').innerHTML = '<span class="lleva">1</span>';
          Sfx.poner();
          llenar('[data-ru]', resU);
          const quedan = resU === 0 ? 'No quedan sueltos' : `${resU === 1 ? 'Queda' : 'Quedan'} ${suel(resU)}`;
          await decir(`${quedan}: escribimos el ${resU} y llevamos 1 arriba.`, `${resU === 0 ? 'No quedan sueltos' : `${resU === 1 ? 'Queda' : 'Quedan'} <b>${resU}</b>`}: escribimos el ${resU} y <b>llevamos 1</b>.`);
        } else {
          llenar('[data-ru]', resU);
        }
        if (!ctx.vivo()) return;
        // 2. Decenas
        foco('d');
        const exp = lleva ? `1 + ${aD} + ${bD}` : `${aD} + ${bD}`;
        decir(`Ahora las decenas: ${lleva ? 'el 1 que llevamos, más ' : ''}${aD} más ${bD}.`, `Ahora las <b>decenas</b>: ${exp}.`);
        preguntar(exp, resD, 'cuenta todos los paquetes.', () => { llenar('[data-rd]', resD); fin(); });
      });
    } else {
      // 1. ¿Alcanza?
      foco('u');
      decir(`Primero las unidades. ¿Le puedo quitar ${bU} a ${aU}?`, `Primero las <b>unidades</b>: ¿le puedo quitar ${bU} a ${aU}?`);
      $('[data-preg]').innerHTML = `<button class="btn verde chico" data-alc="si">Sí alcanza</button><button class="btn rojo chico" data-alc="no">No alcanza</button>`;
      const unidades = async () => {
        foco('u');
        decir(`Ahora, ${uTop} menos ${bU}.`, `Ahora: ${uTop} − ${bU}.`);
        preguntar(`${uTop} − ${bU}`, resU, `de ${uTop} huesos, quita ${bU}.`, async () => {
          const hs = [...ctx.main.querySelectorAll('[data-huesos] .hueso')];
          hs.slice(hs.length - bU).forEach(h => h.classList.add('quitado'));
          llenar('[data-ru]', resU); Sfx.poner();
          await espera(700); if (!ctx.vivo()) return;
          foco('d');
          decir(`Ahora las decenas: ${dTop} menos ${bD}.`, `Ahora las <b>decenas</b>: ${dTop} − ${bD}.`);
          preguntar(`${dTop} − ${bD}`, resD, `de ${dTop} paquetes, quita ${bD}.`, async () => {
            const ps = [...ctx.main.querySelectorAll('[data-paqs] .paquete')];
            ps.slice(ps.length - bD).forEach(x => x.classList.add('quitado'));
            llenar('[data-rd]', resD);
            fin();
          });
        });
      };
      $('[data-preg]').onclick = async e => {
        const b = e.target.closest('[data-alc]'); if (!b) return;
        const dijoNo = b.dataset.alc === 'no';
        if (dijoNo !== presta) {
          ctx.error(); U().sacudir(b); Sfx.mal();
          decir(presta ? `Mira: ${aU === 0 ? 'no hay sueltos' : `solo hay ${suel(aU)}`} y hay que quitar ${bU}. ¡No alcanza!` : `Sí alcanza: hay ${suel(aU)} y solo quitamos ${bU}.`);
          return;
        }
        Sfx.bien();
        if (!presta) { $('[data-preg]').innerHTML = ''; return unidades(); }
        $('[data-preg]').innerHTML = '<span style="font-size:26px">Toca un paquete</span>';
        foco('d');
        const ps = ctx.main.querySelectorAll('[data-paqs] .paquete');
        const ultimo = ps[ps.length - 1];
        ultimo.classList.add('toca');
        decir('No alcanza. Pedimos prestado: toca un paquete de las decenas para desamarrarlo.', '¡No alcanza! <b>Pedimos prestado</b>: toca un paquete para desamarrarlo.');
        ultimo.addEventListener('click', async () => {
          ultimo.remove(); Sfx.poner();
          $('[data-huesos]').insertAdjacentHTML('beforeend', HUESO('b nuevo').repeat(10));
          $('[data-ad]').classList.add('tachado'); $('[data-au]').classList.add('tachado');
          $('[data-chd]').textContent = dTop; $('[data-chu]').textContent = uTop;
          $('[data-preg]').innerHTML = '';
          await decir(`Las decenas bajan a ${dTop} y ahora tenemos ${uTop} sueltos.`, `Las decenas bajan a <b>${dTop}</b> y ahora hay <b>${uTop}</b> sueltos.`);
          if (ctx.vivo()) unidades();
        }, { once: true });
      };
    }
    ctx.instruccion(`${p.a} ${palabra} ${p.b}. Resuelve paso a paso con Rexi.`, false);
  };
})();
