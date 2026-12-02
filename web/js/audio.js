// Voz (síntesis), micrófono (grabar / reconocer) y efectos de sonido.
(function () {
  const synth = window.speechSynthesis;
  let voces = [];
  function cargarVoces() { voces = synth ? synth.getVoices() : []; }
  if (synth) { cargarVoces(); synth.onvoiceschanged = cargarVoces; }

  function vozElegida() {
    const pref = (window.Estado && Estado.get().voz) || '';
    const es = voces.filter(v => /^es/i.test(v.lang));
    if (pref) { const v = es.find(x => x.name === pref); if (v) return v; }
    const orden = [
      v => /natural/i.test(v.name) && /MX/i.test(v.lang),
      v => /natural/i.test(v.name) && /US|419/i.test(v.lang),
      v => /natural/i.test(v.name),
      v => /MX/i.test(v.lang),
      v => /US|419/i.test(v.lang),
      () => true,
    ];
    for (const f of orden) { const v = es.find(f); if (v) return v; }
    return null;
  }

  // Sílabas inversas sueltas («us», «is», «or»…): las voces las leen como siglas y deletrean «u ese».
  // Con tilde ya no parecen siglas y se pronuncian como sílaba. (es, el, en, un, al son palabras y se leen bien)
  const TILDE = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };
  function pronunciable(texto) {
    const t = String(texto).trim();
    if (/^[aeiou][slnr]$/i.test(t) && !/^(es|el|en|un|al)$/i.test(t)) return TILDE[t[0].toLowerCase()] + t.slice(1);
    return texto;
  }

  let turno = 0; // para cancelar lecturas encadenadas
  const Voz = {
    disponible: !!synth,
    voces: () => voces.filter(v => /^es/i.test(v.lang)),
    callar() { turno++; if (synth) synth.cancel(); },
    // Habla un texto. opts: { lento, rate, onPalabra(charIndex) }
    decir(texto, opts = {}) {
      if (!synth || !texto) return Promise.resolve();
      if (!opts.encadenar) Voz.callar();
      const mio = turno;
      return new Promise(res => {
        const u = new SpeechSynthesisUtterance(pronunciable(texto));
        const v = vozElegida();
        if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'es-MX';
        const base = (window.Estado && Estado.get().velocidad) || 0.9;
        u.rate = opts.rate || (opts.lento ? base * 0.6 : base);
        u.pitch = 1.05;
        if (opts.onPalabra) u.onboundary = e => { if (e.name === 'word' || e.name === undefined) opts.onPalabra(e.charIndex); };
        let hecho = false;
        const fin = () => { if (!hecho) { hecho = true; clearTimeout(t); res(mio === turno); } };
        u.onend = fin; u.onerror = fin;
        // salvavidas si el motor no avisa el final
        const t = setTimeout(fin, 1500 + texto.length * 180 / u.rate);
        synth.speak(u);
      });
    },
    // Lee palabra por palabra, avisando cuál va (útil para seguir con el dedo)
    async palabraPorPalabra(palabras, onIdx, opts = {}) {
      Voz.callar();
      const mio = turno;
      for (let i = 0; i < palabras.length; i++) {
        if (mio !== turno) return false;
        onIdx(i);
        await Voz.decir(palabras[i], { ...opts, encadenar: true });
        if (mio !== turno) return false;
        await espera(opts.pausa ?? 180);
      }
      onIdx(-1);
      return true;
    },
    get turno() { return turno; },
  };

  function espera(ms) { return new Promise(r => setTimeout(r, ms)); }

  // ---------- Micrófono ----------
  const Reco = window.SpeechRecognition || window.webkitSpeechRecognition;
  let ultimaGrabacion = null;

  const Mic = {
    puedeReconocer: !!Reco,
    get grabacion() { return ultimaGrabacion; },
    // Graba hasta `max` ms (o hasta que se detenga el reconocimiento).
    // Devuelve { oido: 'texto' | null, audio: url | null }
    async escuchar({ max = 5000, reconocer = true, onNivel } = {}) {
      Voz.callar();
      let stream = null, rec = null, trozos = [], ctx = null, rafId = 0;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (e) {
        return { error: 'sin-microfono' };
      }
      try {
        rec = new MediaRecorder(stream);
        rec.ondataavailable = e => e.data.size && trozos.push(e.data);
        rec.start();
      } catch (e) { rec = null; }
      if (onNivel) {
        try {
          ctx = new AudioContext();
          const an = ctx.createAnalyser(); an.fftSize = 256;
          ctx.createMediaStreamSource(stream).connect(an);
          const buf = new Uint8Array(an.fftSize);
          const loop = () => {
            an.getByteTimeDomainData(buf);
            let m = 0; for (const b of buf) m = Math.max(m, Math.abs(b - 128));
            onNivel(m / 128);
            rafId = requestAnimationFrame(loop);
          };
          loop();
        } catch (e) { }
      }
      let oido = null;
      const fin = new Promise(res => {
        let r = null;
        const t = setTimeout(() => { try { r && r.stop(); } catch (e) { } res(); }, max);
        if (reconocer && Reco) {
          try {
            r = new Reco();
            r.lang = 'es-MX'; r.interimResults = false; r.maxAlternatives = 3; r.continuous = false;
            r.onresult = e => {
              const alts = [];
              for (const res of e.results) for (const a of res) alts.push(a.transcript);
              oido = alts.join(' | ');
            };
            // Sin internet (o sin permiso) el reconocimiento falla enseguida: se sigue grabando hasta `max`
            // para que el niño pueda escucharse. Si sí reconoció algo, se termina antes.
            r.onend = () => { if (oido == null) return; clearTimeout(t); setTimeout(res, 250); };
            r.onerror = () => { };
            r.start();
          } catch (e) { r = null; }
        }
      });
      await fin;
      cancelAnimationFrame(rafId);
      if (ctx) ctx.close();
      let audio = null;
      if (rec && rec.state !== 'inactive') {
        await new Promise(res => { rec.onstop = res; rec.stop(); });
        if (trozos.length) {
          if (ultimaGrabacion) URL.revokeObjectURL(ultimaGrabacion);
          audio = ultimaGrabacion = URL.createObjectURL(new Blob(trozos, { type: rec.mimeType }));
        }
      }
      stream.getTracks().forEach(t => t.stop());
      return { oido, audio };
    },
    reproducir(url) {
      url = url || ultimaGrabacion;
      if (!url) return Promise.resolve();
      return new Promise(res => { const a = new Audio(url); a.onended = res; a.onerror = res; a.play().catch(res); });
    },
  };

  // Compara lo que se oyó con lo esperado: devuelve fracción de palabras acertadas (0..1)
  function normal(t) {
    return t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zñ0-9 |]/g, ' ');
  }
  Mic.parecido = function (oido, esperado) {
    if (!oido) return 0;
    const esp = normal(esperado).split(/\s+/).filter(Boolean);
    let mejor = 0;
    for (const alt of oido.split('|')) {
      const dichas = normal(alt).split(/\s+/).filter(Boolean);
      let ok = 0;
      for (const p of esp) if (dichas.some(d => d === p || (p.length > 3 && (d.startsWith(p.slice(0, -1)) || p.startsWith(d) && d.length > 2)))) ok++;
      mejor = Math.max(mejor, ok / esp.length);
    }
    return mejor;
  };

  // ---------- Efectos ----------
  let ac = null;
  function ctx() {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tono(f, t0, dur, tipo = 'sine', vol = 0.18, f2) {
    const c = ctx();
    const o = c.createOscillator(), g = c.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(f, c.currentTime + t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, c.currentTime + t0 + dur);
    g.gain.setValueAtTime(0.0001, c.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(vol, c.currentTime + t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + 0.05);
  }
  const Sfx = {
    on: true,
    toque() { if (Sfx.on) tono(660, 0, 0.08, 'triangle', 0.08); },
    bien() { if (!Sfx.on) return; tono(660, 0, 0.14, 'triangle'); tono(880, 0.1, 0.14, 'triangle'); tono(1320, 0.2, 0.25, 'triangle', 0.14); },
    mal() { if (Sfx.on) tono(260, 0, 0.28, 'sine', 0.16, 170); },
    poner() { if (Sfx.on) tono(520, 0, 0.1, 'square', 0.05, 780); },
    gano() {
      if (!Sfx.on) return;
      [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tono(f, i * 0.13, 0.22, 'triangle', 0.15));
      tono(1568, 0.8, 0.6, 'sine', 0.1);
    },
    rugido() { if (Sfx.on) { tono(140, 0, 0.5, 'sawtooth', 0.08, 90); tono(210, 0.05, 0.45, 'sawtooth', 0.05, 120); } },
  };

  window.Voz = Voz; window.Mic = Mic; window.Sfx = Sfx; window.espera = espera;
})();
