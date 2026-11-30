// Pizarra para trazar letras sobre pauta y revisar el trazo.
(function () {
  const W = 820, H = 560, BASE = 390;
  const FUENTE = '700 340px Andika, sans-serif';

  const TIPS = {
    a: ['Haz una bolita', 'Sube y baja con un palito'],
    e: ['Una rayita de lado', 'Da la vuelta como un caracol'],
    i: ['Un palito hacia abajo', 'Ponle su puntito'],
    o: ['Empieza arriba', 'Da toda la vuelta, como un huevo'],
    u: ['Baja, da la curva y sube', 'Termina con un palito hacia abajo'],
    m: ['Un palito hacia abajo', 'Dos montañitas'],
    p: ['Un palito largo hacia abajo', 'Sube y haz la pancita'],
    l: ['Empieza muy arriba', 'Baja derechito'],
    s: ['Empieza arriba a la derecha', 'Haz la curva como una serpiente'],
    d: ['Haz una bolita', 'Un palito alto hacia abajo'],
  };

  // Recorrido de cada letra (en píxeles: dx desde el centro, dy hacia arriba desde el renglón).
  // Cada trazo: { pts, tip } — tip = índice (o lista) del consejo que se dice; sigue = continúa sin levantar.
  const CX = W / 2;
  function arco(cx, cy, rx, ry, a0, a1, n) {
    n = n || Math.max(8, Math.round(Math.abs(a1 - a0) / 6));
    const r = [];
    for (let k = 0; k <= n; k++) { const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180; r.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
    return r;
  }
  const recta = (x0, y0, x1, y1) => [[x0, y0], [x1, y1]];
  const RUTAS = {
    a: [{ pts: arco(0, 85, 66, 68, 70, 368), tip: 0 }, { pts: recta(72, 158, 72, 12), tip: 1 }],
    e: [{ pts: recta(-60, 92, 58, 92), tip: 0 }, { pts: arco(0, 85, 59, 68, 8, 318), tip: 1, sigue: true }],
    i: [{ pts: recta(0, 156, 0, 12), tip: 0 }, { pts: recta(0, 238, 0, 234), tip: 1 }],
    o: [{ pts: arco(-1, 85, 64, 68, 90, 450), tip: [0, 1] }],
    u: [{ pts: [...recta(-62, 158, -62, 70), ...arco(5, 70, 67, 56, 180, 360).slice(1), [72, 158]], tip: 0 }, { pts: recta(73, 158, 73, 12), tip: 1 }],
    m: [{ pts: recta(-110, 158, -110, 12), tip: 0 }, { pts: [...arco(-56, 108, 54, 48, 180, 0), [-2, 12]], tip: 1 }, { pts: [...arco(51.5, 108, 53.5, 48, 180, 0), [105, 12]], tip: 1 }],
    p: [{ pts: recta(-66, 158, -66, -70), tip: 0 }, { pts: arco(6, 85, 63, 68, 152, -152), tip: 1 }],
    l: [{ pts: recta(0, 244, 0, 12), tip: [0, 1] }],
    s: [{ pts: [...arco(0, 120, 50, 36, 25, 270), ...arco(0, 49, 52, 36, 90, -155).slice(1)], tip: [0, 1] }],
    d: [{ pts: arco(2, 85, 66, 68, 60, 368), tip: 0 }, { pts: recta(77, 244, 77, 12), tip: 1 }],
  };
  const aPx = ([x, y]) => [CX + x, BASE - y];
  function largo(pts) { let d = 0; for (let k = 1; k < pts.length; k++) d += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); return d; }

  function montar(cont, letra, opciones = {}) {
    cont.innerHTML = '';
    const fondo = document.createElement('canvas');
    const guia = document.createElement('canvas');
    const tinta = document.createElement('canvas');
    for (const c of [fondo, guia, tinta]) { c.width = W; c.height = H; c.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`; cont.appendChild(c); }
    tinta.style.touchAction = 'none';
    tinta.setAttribute('aria-label', 'Zona para trazar la letra ' + letra);
    const fx = fondo.getContext('2d'), gx = guia.getContext('2d'), tx = tinta.getContext('2d');
    const ruta = (RUTAS[letra] || []).map(t => ({ ...t, pts: t.pts.map(aPx) }));
    let color = opciones.color || '#FF8A3D';
    const trazos = []; // [{color, pts:[[x,y]]}]

    function lineas() {
      fx.font = FUENTE;
      const asc = fx.measureText('d').actualBoundingBoxAscent;
      const xh = fx.measureText('x').actualBoundingBoxAscent;
      const desc = fx.measureText('p').actualBoundingBoxDescent;
      return { top: BASE - asc, mid: BASE - xh, base: BASE, bot: BASE + desc };
    }

    function dibujarFondo(relleno = 0) {
      fx.clearRect(0, 0, W, H);
      const L = lineas();
      const ln = (y, col, w, dash) => { fx.beginPath(); fx.setLineDash(dash || []); fx.strokeStyle = col; fx.lineWidth = w; fx.moveTo(30, y); fx.lineTo(W - 30, y); fx.stroke(); };
      ln(L.top, '#B5D8F0', 3); ln(L.mid, '#F4A6A6', 3, [12, 10]); ln(L.base, '#2B7BBF', 4); ln(L.bot, '#B5D8F0', 3);
      fx.setLineDash([]);
      fx.font = FUENTE; fx.textAlign = 'center'; fx.textBaseline = 'alphabetic';
      fx.fillStyle = '#F1EAD2';
      fx.fillText(letra, W / 2, BASE);
      fx.setLineDash([3, 12]); fx.lineCap = 'round'; fx.lineWidth = 5; fx.strokeStyle = '#B8AE8C';
      fx.strokeText(letra, W / 2, BASE);
      fx.setLineDash([]);
      puntosInicio(fx);
      if (relleno > 0) {
        fx.save();
        fx.beginPath(); fx.rect(0, 0, W, L.top - 10 + (L.bot - L.top + 20) * relleno); fx.clip();
        fx.fillStyle = '#FFC93C'; fx.fillText(letra, W / 2, BASE);
        fx.restore();
      }
    }

    // Puntito numerado donde empieza cada trazo, con flechita de dirección
    function puntosInicio(c) {
      let n = 0;
      for (const t of ruta) {
        if (t.sigue) continue;
        n++;
        const [x, y] = t.pts[0];
        const col = n === 1 ? '#2FA84F' : '#2B7BBF';
        const q = t.pts.find(p => Math.hypot(p[0] - x, p[1] - y) > 30);
        if (q) {
          c.save(); c.translate(x, y); c.rotate(Math.atan2(q[1] - y, q[0] - x));
          c.fillStyle = col;
          c.beginPath(); c.moveTo(50, 0); c.lineTo(31, -12); c.lineTo(31, 12); c.closePath(); c.fill();
          c.restore();
        }
        c.beginPath(); c.arc(x, y, 19, 0, Math.PI * 2);
        c.fillStyle = col; c.fill();
        c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke();
        c.fillStyle = '#fff'; c.font = '700 22px Fredoka, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(String(n), x, y + 1);
        c.textBaseline = 'alphabetic';
      }
      c.font = FUENTE;
    }

    function redibujar() {
      tx.clearRect(0, 0, W, H);
      tx.lineCap = 'round'; tx.lineJoin = 'round'; tx.lineWidth = 26;
      for (const t of trazos) {
        tx.strokeStyle = t.color; tx.beginPath();
        t.pts.forEach(([x, y], i) => i ? tx.lineTo(x, y) : tx.moveTo(x, y));
        if (t.pts.length === 1) tx.lineTo(t.pts[0][0] + 0.1, t.pts[0][1]);
        tx.stroke();
      }
    }

    function pos(e) {
      const r = tinta.getBoundingClientRect();
      return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height];
    }
    let actual = null;
    tinta.addEventListener('pointerdown', e => {
      tinta.setPointerCapture(e.pointerId);
      if (demoTurno) { parar(); Voz.callar(); }
      actual = { color, pts: [pos(e)] }; trazos.push(actual); redibujar();
      opciones.onTrazo && opciones.onTrazo();
    });
    tinta.addEventListener('pointermove', e => {
      if (!actual) return;
      const p = pos(e), u = actual.pts[actual.pts.length - 1];
      if (Math.hypot(p[0] - u[0], p[1] - u[1]) < 3) return;
      actual.pts.push(p);
      tx.lineCap = 'round'; tx.lineJoin = 'round'; tx.lineWidth = 26; tx.strokeStyle = actual.color;
      tx.beginPath(); tx.moveTo(u[0], u[1]); tx.lineTo(p[0], p[1]); tx.stroke();
    });
    const soltar = () => { actual = null; };
    tinta.addEventListener('pointerup', soltar);
    tinta.addEventListener('pointercancel', soltar);

    function revisar() {
      const m = document.createElement('canvas'); m.width = W; m.height = H;
      const mx = m.getContext('2d', { willReadFrequently: true });
      mx.font = FUENTE; mx.textAlign = 'center'; mx.textBaseline = 'alphabetic';
      mx.fillStyle = '#000'; mx.fillText(letra, W / 2, BASE);
      const cuerpo = mx.getImageData(0, 0, W, H).data;
      mx.lineWidth = 46; mx.lineJoin = 'round'; mx.strokeStyle = '#000'; mx.strokeText(letra, W / 2, BASE);
      const banda = mx.getImageData(0, 0, W, H).data;
      // tinta ancha (tolerancia para cubrir el cuerpo)
      mx.clearRect(0, 0, W, H);
      mx.lineCap = 'round'; mx.lineJoin = 'round'; mx.lineWidth = 54; mx.strokeStyle = '#000';
      for (const t of trazos) { mx.beginPath(); t.pts.forEach(([x, y], i) => i ? mx.lineTo(x, y) : mx.moveTo(x, y)); if (t.pts.length === 1) mx.lineTo(t.pts[0][0] + .1, t.pts[0][1]); mx.stroke(); }
      const ancha = mx.getImageData(0, 0, W, H).data;
      const real = tx.getImageData(0, 0, W, H).data;
      let B = 0, Bc = 0, I = 0, Ib = 0;
      for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) {
        const k = (y * W + x) * 4 + 3;
        if (cuerpo[k] > 128) { B++; if (ancha[k] > 128) Bc++; }
        if (real[k] > 128) { I++; if (banda[k] > 128) Ib++; }
      }
      const cobertura = B ? Bc / B : 0, precision = I ? Ib / I : 0;
      return { ok: I > 30 && cobertura >= 0.62 && precision >= 0.78, cobertura, precision, vacio: I <= 30 };
    }

    // Demostración: un crayón recorre la letra trazo por trazo mientras Rexi explica cada paso.
    let demoTurno = 0, demoN = 0;
    function parar() { demoTurno = 0; demoN++; gx.clearRect(0, 0, W, H); opciones.onPaso && opciones.onPaso(-1); }
    async function demo(tips = []) {
      const mio = ++demoN; demoTurno = mio;
      const vivo = () => demoTurno === mio && cont.isConnected;
      gx.clearRect(0, 0, W, H);
      if (!ruta.length) {
        for (let i = 0; i <= 40 && vivo(); i++) { dibujarFondo(i / 40); await espera(30); }
        await espera(500); dibujarFondo(0); demoTurno = 0; return true;
      }
      const hechos = [];
      let ultimoTip = -1;
      const pintarHechos = () => {
        gx.clearRect(0, 0, W, H);
        gx.lineCap = 'round'; gx.lineJoin = 'round'; gx.lineWidth = 24; gx.strokeStyle = 'rgba(43,123,191,.75)';
        for (const pts of hechos) { if (!pts.length) continue; gx.beginPath(); pts.forEach(([x, y], k) => k ? gx.lineTo(x, y) : gx.moveTo(x, y)); if (pts.length === 1) gx.lineTo(pts[0][0] + .1, pts[0][1]); gx.stroke(); }
      };
      const crayon = (x, y) => {
        gx.beginPath(); gx.arc(x, y, 20, 0, Math.PI * 2); gx.fillStyle = '#FF8A3D'; gx.fill();
        gx.lineWidth = 5; gx.strokeStyle = '#fff'; gx.stroke();
      };
      await espera(300);
      for (const t of ruta) {
        if (!vivo()) return false;
        for (const k of [].concat(t.tip ?? [])) if (k > ultimoTip && tips[k]) { ultimoTip = k; opciones.onPaso && opciones.onPaso(k); Voz.decir(tips[k], { encadenar: true }); }
        if (!t.sigue) { pintarHechos(); crayon(...t.pts[0]); await espera(500); }
        const L = largo(t.pts), dur = Math.max(900, L / 0.28);
        const pts = []; hechos.push(pts);
        const t0 = performance.now();
        let seg = 0, acum = 0;
        while (vivo()) {
          const d = Math.min(1, (performance.now() - t0) / dur) * L;
          while (seg < t.pts.length - 1) {
            const sl = Math.hypot(t.pts[seg + 1][0] - t.pts[seg][0], t.pts[seg + 1][1] - t.pts[seg][1]);
            if (acum + sl > d) break;
            acum += sl; seg++;
          }
          pts.length = 0;
          for (let k = 0; k <= seg; k++) pts.push(t.pts[k]);
          let px = t.pts[seg];
          if (seg < t.pts.length - 1) {
            const a = t.pts[seg], b = t.pts[seg + 1], sl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, f = (d - acum) / sl;
            px = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
            pts.push(px);
          }
          pintarHechos(); crayon(px[0], px[1]);
          if (d >= L) break;
          await new Promise(r => requestAnimationFrame(r));
        }
      }
      if (!vivo()) return false;
      pintarHechos();
      await espera(1500);
      if (!vivo()) return false;
      parar();
      return true;
    }

    const listo = document.fonts ? document.fonts.load(FUENTE, letra) : Promise.resolve();
    listo.then(() => dibujarFondo());
    dibujarFondo();

    return {
      borrar() { trazos.length = 0; redibujar(); },
      revisar, demo, parar,
      get demostrando() { return !!demoTurno; },
      verRuta() { gx.lineCap = "round"; gx.lineJoin = "round"; gx.lineWidth = 10; gx.strokeStyle = "rgba(229,83,61,.8)"; for (const t of ruta) { gx.beginPath(); t.pts.forEach(([x, y], k) => k ? gx.lineTo(x, y) : gx.moveTo(x, y)); gx.stroke(); } },
      setColor(c) { color = c; },
    };
  }

  window.Trazo = { montar, TIPS, RUTAS };
})();
