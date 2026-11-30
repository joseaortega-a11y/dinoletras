// División en sílabas del español (suficiente para textos de primer grado).
(function () {
  const VOC = 'aeiouáéíóúü';
  const FUERTE = 'aeoáéíóú'; // í y ú acentuadas rompen diptongo (hiato)
  const GRUPOS = ['pl', 'bl', 'fl', 'cl', 'gl', 'kl', 'pr', 'br', 'fr', 'cr', 'gr', 'kr', 'tr', 'dr'];

  function unidades(palabra) {
    const w = palabra.toLowerCase();
    const u = [];
    let i = 0;
    while (i < w.length) {
      const dos = w.substr(i, 2);
      const sig = w[i + 2] || '';
      if (dos === 'ch' || dos === 'll' || dos === 'rr') { u.push({ n: 2, v: false }); i += 2; continue; }
      if (dos === 'qu' || (dos === 'gu' && 'eiéí'.includes(sig))) { u.push({ n: 2, v: false }); i += 2; continue; }
      const c = w[i];
      let v = VOC.includes(c);
      if (c === 'y') v = i > 0 && (i === w.length - 1 || !VOC.includes(w[i + 1]));
      u.push({ n: 1, v, f: FUERTE.includes(c) });
      i++;
    }
    return u;
  }

  function silabas(palabra) {
    if (!/[a-záéíóúüñ]/i.test(palabra)) return [palabra];
    const u = unidades(palabra);
    // núcleos: secuencias de vocales, separadas si hay hiato (fuerte+fuerte)
    const cortes = []; // índices de unidad donde empieza una sílaba nueva
    const nucleos = [];
    for (let i = 0; i < u.length; i++) {
      if (!u[i].v) continue;
      if (i > 0 && u[i - 1].v) {
        if (u[i - 1].f && u[i].f) { nucleos.push(i); cortes.push(i); }
        continue;
      }
      nucleos.push(i);
    }
    // consonantes entre núcleos
    for (let k = 1; k < nucleos.length; k++) {
      const fin = nucleos[k];
      if (cortes.includes(fin)) continue;
      let ini = fin - 1;
      while (ini >= 0 && !u[ini].v) ini--;
      const cons = fin - 1 - ini; // número de consonantes entre vocales
      const txt = (a, b) => unir(palabra, u, a, b).toLowerCase();
      let corte;
      if (cons <= 1) corte = fin - cons;
      else if (cons === 2) corte = GRUPOS.includes(txt(fin - 2, fin)) ? fin - 2 : fin - 1;
      else if (cons === 3) corte = GRUPOS.includes(txt(fin - 2, fin)) ? fin - 2 : fin - 1;
      else corte = fin - 2;
      cortes.push(corte);
    }
    cortes.sort((a, b) => a - b);
    const res = [];
    let prev = 0;
    for (const c of cortes) { if (c > prev) { res.push(unir(palabra, u, prev, c)); prev = c; } }
    res.push(unir(palabra, u, prev, u.length));
    return res.filter(Boolean);
  }

  function unir(palabra, u, a, b) {
    let pos = 0;
    for (let i = 0; i < a; i++) pos += u[i].n;
    let len = 0;
    for (let i = a; i < b; i++) len += u[i].n;
    return palabra.substr(pos, len);
  }

  window.silabas = silabas;
})();
