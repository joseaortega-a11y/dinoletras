// Contenido de los mundos y progreso guardado.
(function () {
  const VC = { a: '#E5533D', e: '#F08A24', i: '#2FA84F', o: '#2B7BBF', u: '#8E5CC4' };

  // Abecedario: palabra de ejemplo, dibujo (si hay) y sílabas
  const LETRAS = [
    ['a', 'árbol', 'arbol'], ['b', 'ballena'], ['c', 'casa'], ['d', 'dino', 'dino'], ['e', 'estrella', 'estrella'],
    ['f', 'flor', 'flor'], ['g', 'globo', 'globo'], ['h', 'huevo', 'huevo'], ['i', 'iguana', 'iguana'], ['j', 'jirafa'],
    ['k', 'koala'], ['l', 'luna', 'luna'], ['m', 'mamut'], ['n', 'nido', 'nido'], ['ñ', 'ñandú'], ['o', 'oso', 'oso'],
    ['p', 'pata'], ['q', 'queso'], ['r', 'rana'], ['s', 'sol', 'sol'], ['t', 'tren', 'tren'], ['u', 'uva', 'uva'],
    ['v', 'volcán', 'volcan'], ['w', 'kiwi'], ['x', 'xilófono'], ['y', 'yoyó'], ['z', 'zorro'],
  ].map(([l, palabra, pic]) => ({ l, palabra, pic }));

  const SIL = {
    // cada letra muestra solo sus propias sílabas (que/qui son de la q, no de la c)
    q: ['que', 'qui'], w: ['wa', 'we', 'wi'],
  };
  const NOMBRE = { b: 'be', c: 'ce', d: 'de', f: 'efe', g: 'ge', h: 'hache', j: 'jota', k: 'ka', l: 'ele', m: 'eme', n: 'ene', ñ: 'eñe', p: 'pe', q: 'cu', r: 'erre', s: 'ese', t: 'te', v: 'uve', w: 'doble uve', x: 'equis', y: 'ye', z: 'zeta' };
  const PISTA = {
    b: 'Junta los labios y suéltalos con voz: «b, b».', c: 'Con a, o, u suena como en casa: «ca, co, cu». Con e, i suena como la s: «ce, ci».', d: 'La lengua toca detrás de los dientes de arriba: «d, d».',
    f: 'Muerde suavecito tu labio de abajo y sopla: «ffff».', g: 'Con a, o, u suena en la garganta: «ga, go, gu». Con e, i suena como la j: «ge, gi».', h: '¡La hache es muda! No suena nada.',
    j: 'Suena en la garganta, como un ronquido suave: «jjjj».', l: 'La punta de la lengua arriba: «llll».', m: 'Labios cerrados y zumbido: «mmmm».',
    n: 'La lengua arriba y el sonido sale por la nariz: «nnnn».', ñ: 'Como la n, pero con la lengua pegada arriba: «ña».', p: 'Junta los labios y suelta aire: «p, p».',
    q: 'Siempre va con la u: «que, qui».', r: 'Entre vocales suena suave; al inicio, fuerte: «rrr».', s: 'Como una serpiente: «ssss».',
    t: 'La lengua toca los dientes y se suelta: «t, t».', v: 'Suena igual que la b: «v, v».', x: 'Suena «ks», como en taxi.', y: 'Suena como «ya, ye».', z: 'En muchos lugares suena como la s: «zzzz».',
    k: 'Suena igual que la c de casa: «ka, ke, ki».', w: 'Suena como «u»: «wa, we».',
  };
  function silabasDe(l) {
    if (SIL[l]) return SIL[l];
    if ('aeiou'.includes(l)) return [];
    return ['a', 'e', 'i', 'o', 'u'].map(v => l + v);
  }

  const MUNDOS = [
    {
      id: 'vocales', n: 1, nombre: 'Vocales', lugar: 'VOLCÁN DE LAS VOCALES', icono: 'aeiou', color: '#E5533D', sombra: '#A8382A', texto: '#fff',
      tema: { bg: '#FFF1E4', borde: '#EBCDB1', kick: '#7A4A2A' }, huevo: '#E5533D',
      pasos() {
        const P = [];
        const datos = { a: ['árbol', 'arbol'], e: ['estrella', 'estrella'], i: ['iguana', 'iguana'], o: ['oso', 'oso'], u: ['uva', 'uva'] };
        const juegos = { a: ['pata', 'cola', 'dino', 'ala'], e: ['pez', 'nene', 'sol', 'mesa'], i: ['iguana', 'nido', 'pan', 'piña'], o: ['oso', 'lobo', 'mar', 'foca'], u: ['uva', 'luna', 'mapa', 'puma'] };
        for (const v of 'aeiou') {
          P.push({ tipo: 'vocal', v, palabra: datos[v][0], pic: datos[v][1], color: VC[v] });
          P.push({ tipo: 'buscar', letra: v, palabras: juegos[v], color: VC[v] });
        }
        const preg = [['oso', 'oso', 'o'], ['uva', 'uva', 'u'], ['estrella', 'estrella', 'e'], ['árbol', 'arbol', 'a'], ['iguana', 'iguana', 'i']];
        for (const [p, pic, r] of mezclar(preg)) P.push({ tipo: 'elegir', titulo: '¿Con qué vocal empieza?', pic, antes: '', despues: p.slice(1), resp: r, relleno: p[0], opciones: opcionesDe(r, ['a', 'e', 'i', 'o', 'u'], 3), decir: p, grande: true });
        return P;
      },
    },
    {
      id: 'abecedario', n: 2, nombre: 'Abecedario', lugar: 'SELVA DEL ABECEDARIO', icono: 'abc', color: '#F08A24', sombra: '#B5620F', texto: '#1E3A2B',
      tema: { bg: '#E8F5DD', borde: '#C9DDB8', kick: '#2F6B3A' }, huevo: '#F08A24',
      pasos() {
        const P = [{ tipo: 'abc' }];
        const cons = mezclar(LETRAS.filter(x => !'aeiouhqwkxy'.includes(x.l))).slice(0, 8);
        // letras que suenan igual: no pueden ser opciones juntas (sería imposible elegir solo de oído)
        const IGUAL = { b: 'v', v: 'b', c: 'kqsz', k: 'cq', q: 'ck', s: 'czx', z: 'sc', x: 's', g: 'j', j: 'g' };
        for (const x of cons) {
          const sils = silabasDe(x.l).filter(s => s[0] === x.l);
          const s = sils[Math.floor(Math.random() * sils.length)] || x.l + 'a';
          const otras = LETRAS.map(y => y.l).filter(l => !'aeiouh'.includes(l) && !(IGUAL[x.l] || '').includes(l));
          P.push({ tipo: 'elegir', titulo: 'Escucha y toca la letra con la que empieza', oir: s, antes: '', despues: s.slice(1), resp: x.l, opciones: opcionesDe(x.l, otras, 3), decir: s, grande: true });
        }
        return P;
      },
    },
    {
      id: 'grafia', n: 3, nombre: 'Trazos', lugar: 'VALLE DE LOS TRAZOS', icono: 'lapiz', color: '#FFC93C', sombra: '#C99A14', texto: '#1E3A2B',
      tema: { bg: '#FFF6D6', borde: '#E8D79A', kick: '#7A5A00' }, huevo: '#E5965A',
      pasos() {
        return ['a', 'e', 'i', 'o', 'u', 'm', 'p', 'l', 's', 'd'].map(l => ({ tipo: 'trazo', letra: l }));
      },
    },
    {
      id: 'frases', n: 4, nombre: 'Frases', lugar: 'LAGUNA DE LAS FRASES', icono: 'frase', color: '#2B7BBF', sombra: '#1C5A8F', texto: '#fff',
      tema: { bg: '#E3F1F7', borde: '#BCD9E6', kick: '#1C5A8F' }, huevo: '#2B7BBF',
      pasos() {
        const F = [
          ['Rexi come hojas.', { objetos: ['hojas'], rexi: { boca: 'abierta' } }],
          ['El sol sale.', { objetos: ['sol'], volcan: false }],
          ['Mi dino es verde.', {}],
          ['Rexi ve la luna.', { noche: true }],
          ['Mamá pone un huevo.', { objetos: ['nido'], mama: true, rexi: false }],
          ['El volcán es alto.', { rexi: { x: 60, y: 200, s: 0.9 } }],
        ];
        const P = [];
        for (const [t, esc] of F) { P.push({ tipo: 'frase', texto: t, escena: esc }); P.push({ tipo: 'ordenar', texto: t }); }
        return P;
      },
    },
    {
      id: 'inversas', n: 5, nombre: 'Inversas', lugar: 'RÍO AL REVÉS', icono: 'es', color: '#1F8A78', sombra: '#14614F', texto: '#fff',
      tema: { bg: '#DDF2EE', borde: '#B3DCD4', kick: '#1F6B5E' }, huevo: '#1F8A78',
      pasos() {
        const W = [['es', 'camas', 'escamas'], ['is', 'la', 'isla'], ['al', 'to', 'alto'], ['ár', 'bol', 'arbol'], ['an', 'cla', 'ancla'], ['in', 'secto', 'insecto']];
        const P = [{ tipo: 'inversas' }];
        for (const [s, resto, pic] of mezclar(W)) {
          // las opciones van sin tilde (si no, «ár» se delataría); la tilde aparece al llenar el hueco
          const r = s.normalize('NFD').replace(/[̀-ͯ]/g, '');
          const mal = mezclar([voltear(s), ...['as', 'es', 'is', 'os', 'us', 'al', 'el', 'ol', 'an', 'en', 'in', 'un', 'ar', 'or'].filter(x => x !== r)]).slice(0, 2);
          P.push({ tipo: 'elegir', titulo: 'Completa la palabra con la sílaba que falta', pic, antes: '', despues: resto, resp: r, relleno: s, opciones: mezclar([r, ...mal]), decir: s + resto });
        }
        return P;
      },
    },
    {
      id: 'triples', n: 6, nombre: 'Triples', lugar: 'CUEVA DE LOS TRIPLES', icono: 'tri', color: '#8E5CC4', sombra: '#6A3C9E', texto: '#fff', oscuro: true,
      tema: { bg: '#3A3350', borde: '#1F1A30', kick: '#D7CCF2' }, huevo: '#8E5CC4',
      pasos() {
        const W = [['Tri', 'ceratops', 'triceratops'], ['Bra', 'quiosaurio', 'braquiosaurio'], ['Pla', 'teosaurio', 'plateosaurio'],['glo', 'bo', 'globo'], ['fre', 'sa', 'fresa'], ['dra', 'gón', 'dragon'], ['cla', 'vo', 'clavo']];
        const P = [{ tipo: 'triples' }];
        for (const [s, resto, pic] of mezclar(W).slice(0, 7)) {
          const l = s.toLowerCase();
          const mal = [l[0] + l[2] + l[1], l[0] + l[2]];
          const cap = x => s[0] === s[0].toUpperCase() ? x[0].toUpperCase() + x.slice(1) : x;
          P.push({ tipo: 'elegir', titulo: '¿Con qué sílaba empieza?', pic, antes: '', despues: resto, resp: s, opciones: mezclar([s, ...mal.map(cap)]), decir: s + resto });
        }
        return P;
      },
    },
    {
      id: 'largas', n: 7, nombre: 'Frases largas', lugar: 'BOSQUE DE HELECHOS', icono: 'libro', color: '#5DBB63', sombra: '#2F7D3A', texto: '#1E3A2B',
      tema: { bg: '#EEF3E2', borde: '#CFDAB8', kick: '#2F6B3A' }, huevo: '#5DBB63',
      pasos() {
        return [
          { tipo: 'lectura', lineas: ['Rexi vive en un valle verde junto al volcán.', 'Cada mañana busca hojas frescas para comer.', 'Hoy encontró un huevo azul debajo de un helecho grande.'], pregunta: '¿De qué color era el huevo?', opciones: [['rojo', '#E5533D'], ['azul', '#2B7BBF'], ['verde', '#2FA84F']], resp: 'azul', dificil: 'frescas' },
          { tipo: 'lectura', lineas: ['Por la tarde empezó a llover muy fuerte.', 'Rexi tapó el huevo con una hoja gigante.', 'Así el huevo no se mojó.'], pregunta: '¿Con qué tapó Rexi el huevo?', opciones: [['con una hoja', null], ['con una piedra', null], ['con su cola', null]], resp: 'con una hoja', dificil: 'gigante' },
          { tipo: 'lectura', lineas: ['En la noche brillaban muchas estrellas.', 'Rexi se quedó junto al huevo para cuidarlo.', 'Estaba cansado, pero muy contento.'], pregunta: '¿Cómo se sentía Rexi?', opciones: [['enojado', null], ['contento', null], ['con miedo', null]], resp: 'contento', dificil: 'brillaban' },
        ];
      },
    },
    {
      id: 'cuentos', n: 8, nombre: 'Cuentos', lugar: 'BIBLIOTECA DEL NIDO', icono: 'cuento', color: '#8E5CC4', sombra: '#5B3E8C', texto: '#fff', oscuro: true,
      tema: { bg: '#5B3E8C', borde: '#3E2A63', kick: '#E4D6FA' }, huevo: '#B48BE0',
      pasos() {
        return [
          {
            tipo: 'cuento', titulo: 'El huevo misterioso', paginas: [
              { t: ['Rexi caminaba por el valle.', 'Buscaba hojas para comer.'], e: { objetos: ['hojas'] } },
              { t: ['De pronto vio algo redondo', 'debajo de un helecho.'], e: { objetos: ['huevo'], rexi: { x: 300, y: 160, s: 1.25 } } },
              { t: ['El huevo era azul', 'y tenía rayas blancas.', 'Rexi lo tocó con la nariz.'], e: { objetos: ['huevo'] } },
              { t: ['¡Crac! Algo se movió por dentro.'], e: { objetos: ['huevoRoto'], rexi: { boca: 'abierta' } } },
              { t: ['Del huevo salió un bebé dinosaurio.', '¡Era azul como el cielo!'], e: { objetos: ['bebe', 'flores'] } },
              { t: ['Rexi y el bebé fueron amigos.', 'Y jugaron toda la tarde.'], e: { objetos: ['bebe', 'flores', 'sol'] } },
            ],
          },
          { tipo: 'elegir', titulo: '¿De qué color era el bebé?', pic: 'huevo', antes: 'Era ', despues: '', resp: 'azul', opciones: ['rojo', 'azul', 'verde'], decir: 'Era azul', palabra: true },
          {
            tipo: 'cuento', titulo: 'Rexi y la lluvia', paginas: [
              { t: ['Un día el cielo se puso gris.'], e: { cielo: '#C9D3DC', sinSol: true } },
              { t: ['Empezó a llover.', 'Plic, plic, plic.'], e: { objetos: ['lluvia'], cielo: '#C9D3DC', sinSol: true } },
              { t: ['Rexi saltó en los charcos.', '¡Splash!'], e: { objetos: ['lluvia', 'agua'], cielo: '#C9D3DC', sinSol: true, rexi: { boca: 'abierta' } } },
              { t: ['Luego salió el sol', 'y todo brilló.'], e: { objetos: ['agua', 'flores'] } },
              { t: ['Rexi se secó al sol', 'y se durmió feliz.'], e: { objetos: ['flores'], noche: false } },
            ],
          },
          { tipo: 'elegir', titulo: '¿Qué hizo Rexi en los charcos?', pic: 'dino', antes: 'Rexi ', despues: '', resp: 'saltó', opciones: ['comió', 'saltó', 'durmió'], decir: 'Rexi saltó', palabra: true },
        ];
      },
    },
  ];

  // ---------- Isla de los Trazos (grafía) ----------
  const N3 = ['flechas', 'puntos', 'solo'], N2 = ['flechas', 'puntos'];
  // palabra para el dictado de cada letra (y su dibujo, si hay)
  const DICTA = {
    m: ['mamá'], p: ['pato'], s: ['sol', 'sol'], l: ['luna', 'luna'], t: ['tren', 'tren'],
    n: ['nido', 'nido'], d: ['dino', 'dino'], b: ['ballena'], c: ['casa'], f: ['flor', 'flor'], r: ['rana'],
  };
  const dictados = (ls, n = 3) => mezclar([...ls]).slice(0, n).map(l => ({ tipo: 'dictado', letra: l, palabra: DICTA[l][0], pic: DICTA[l][1] }));
  const TRAZOS = [
    {
      id: 't-garabatos', n: 1, nombre: 'Garabatos', lugar: 'PLAYA DE LOS GARABATOS', icono: 'lapiz', color: '#4FA3E0', sombra: '#2B7BBF', texto: '#fff',
      tema: { bg: '#E8F4FB', borde: '#C2DDEE', kick: '#1C5A8F' }, huevo: '#4FA3E0',
      pasos: () => ['lluvia', 'camino', 'rampa', 'montanas', 'olas', 'huevos', 'resorte'].map(f => ({ tipo: 'trazo', forma: f })),
    },
    {
      id: 't-vocales', n: 2, nombre: 'Vocales', lugar: 'CUEVA DE LAS VOCALES', icono: 'aeiou', color: '#E5533D', sombra: '#A8382A', texto: '#fff',
      tema: { bg: '#FFF1E4', borde: '#EBCDB1', kick: '#7A4A2A' }, huevo: '#E5533D',
      pasos: () => [...'aeiou'].map(l => ({ tipo: 'trazo', letra: l, niveles: N3 })),
    },
    {
      id: 't-primeras', n: 3, nombre: 'Primeras letras', lugar: 'BOSQUE DE LA M, P, S, L Y T', icono: 'mps', color: '#FF8A3D', sombra: '#C9601C', texto: '#1E3A2B',
      tema: { bg: '#FFF6D6', borde: '#E8D79A', kick: '#7A5A00' }, huevo: '#FF8A3D',
      pasos: () => [...[...'mpslt'].map(l => ({ tipo: 'trazo', letra: l, niveles: N3 })), ...dictados('mpslt')],
    },
    {
      id: 't-mas', n: 4, nombre: 'Más letras', lugar: 'RÍO DE LAS LETRAS', icono: 'nbr', color: '#2FA84F', sombra: '#1F7A37', texto: '#fff',
      tema: { bg: '#E8F5DD', borde: '#C9DDB8', kick: '#2F6B3A' }, huevo: '#2FA84F',
      pasos: () => [...[...'ndbcfr'].map(l => ({ tipo: 'trazo', letra: l, niveles: N3 })), ...dictados('ndbcfr')],
    },
    {
      id: 't-mayus', n: 5, nombre: 'Mayúsculas', lugar: 'MONTAÑA DE LAS MAYÚSCULAS', icono: 'ABC', color: '#8E5CC4', sombra: '#6A3C9E', texto: '#fff',
      tema: { bg: '#F1EDFA', borde: '#D6CCEB', kick: '#5B3E8C' }, huevo: '#8E5CC4',
      pasos: () => [...'AEIOULTMP'].map(l => ({ tipo: 'trazo', letra: l, niveles: N2 })),
    },
    {
      id: 't-palabras', n: 6, nombre: 'Palabras', lugar: 'NIDO DE LAS PALABRAS', icono: 'sol', color: '#1F8A78', sombra: '#14614F', texto: '#fff',
      tema: { bg: '#DDF2EE', borde: '#B3DCD4', kick: '#1F6B5E' }, huevo: '#1F8A78',
      pasos: () => ['sol', 'oso', 'uva', 'luna', 'nido', 'flor'].map(w => ({ tipo: 'trazo', letra: w, tam: 230, niveles: N2, pic: w })),
    },
  ];

  // ---------- Isla de los Números ----------
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const azar = a => a[Math.floor(Math.random() * a.length)];
  const OBJ = ['huevo', 'estrella', 'flor', 'fresa', 'globo', 'hoja'];
  function sumaCol(llevar) {
    if (llevar) { const aU = rnd(3, 9); return { op: '+', a: rnd(1, 4) * 10 + aU, b: rnd(1, 3) * 10 + rnd(10 - aU, 9) }; }
    const aU = rnd(1, 8), aD = rnd(1, 4);
    return { op: '+', a: aD * 10 + aU, b: rnd(1, Math.min(4, 8 - aD)) * 10 + rnd(0, 9 - aU) };
  }
  function restaCol(prestar) {
    const aD = rnd(3, 7);
    if (prestar) { const aU = rnd(0, 6); return { op: '−', a: aD * 10 + aU, b: rnd(1, aD - 2) * 10 + rnd(aU + 1, 9) }; }
    const aU = rnd(3, 9);
    return { op: '−', a: aD * 10 + aU, b: rnd(1, aD - 1) * 10 + rnd(0, aU) };
  }
  const NUMEROS = [
    {
      id: 'n-contar', n: 1, nombre: 'Contar', lugar: 'NIDO DE LOS HUEVOS', icono: '123', color: '#FFC93C', sombra: '#C99A14', texto: '#1E3A2B',
      tema: { bg: '#FFF6D6', borde: '#E8D79A', kick: '#7A5A00' }, huevo: '#FFC93C',
      pasos() {
        const ns = mezclar([2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 5);
        return ns.flatMap((n, i) => [{ tipo: 'contar', n, obj: azar(OBJ) }, { tipo: 'trazo', letra: String(i + 1), niveles: N2 }]);
      },
    },
    {
      id: 'n-veinte', n: 2, nombre: 'Hasta 20', lugar: 'PLAYA DE LAS CONCHAS', icono: '20', color: '#4FA3E0', sombra: '#2B7BBF', texto: '#fff',
      tema: { bg: '#E8F4FB', borde: '#C2DDEE', kick: '#1C5A8F' }, huevo: '#4FA3E0',
      pasos() {
        const ns = mezclar([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]).slice(0, 5);
        return ns.flatMap((n, i) => [{ tipo: 'contar', n, obj: azar(OBJ) }, { tipo: 'trazo', letra: '67890'[i], niveles: N2 }]);
      },
    },
    {
      id: 'n-juntar', n: 3, nombre: 'Juntar', lugar: 'PRADERA DE LAS SUMAS', icono: '1+2', color: '#2FA84F', sombra: '#1F7A37', texto: '#fff',
      tema: { bg: '#E8F5DD', borde: '#C9DDB8', kick: '#2F6B3A' }, huevo: '#2FA84F',
      pasos: () => Array.from({ length: 7 }, (_, i) => { const a = rnd(1, i < 3 ? 4 : 6); return { tipo: 'juntar', a, b: rnd(1, (i < 3 ? 6 : 10) - a), obj: azar(OBJ) }; }),
    },
    {
      id: 'n-quitar', n: 4, nombre: 'Quitar', lugar: 'VOLCÁN DE LAS RESTAS', icono: '5−2', color: '#E5533D', sombra: '#A8382A', texto: '#fff',
      tema: { bg: '#FFF1E4', borde: '#EBCDB1', kick: '#7A4A2A' }, huevo: '#E5533D',
      pasos: () => Array.from({ length: 7 }, (_, i) => { const n = rnd(i < 3 ? 3 : 5, i < 3 ? 6 : 10); return { tipo: 'quitar', n, b: rnd(1, n - 1), obj: azar(OBJ) }; }),
    },
    {
      id: 'n-decenas', n: 5, nombre: 'Paquetes de 10', lugar: 'LA EXCAVACIÓN', icono: '10', color: '#B5793F', sombra: '#8A5A2E', texto: '#fff',
      tema: { bg: '#FCEBD3', borde: '#EBCDA6', kick: '#8A4B1C' }, huevo: '#B5793F',
      pasos() {
        const P = [{ tipo: 'amarrar' }];
        for (let i = 0; i < 3; i++) P.push({ tipo: 'decenas', modo: 'leer', d: rnd(1, 7), u: rnd(1, 9) });
        for (let i = 0; i < 3; i++) P.push({ tipo: 'decenas', modo: 'armar', d: rnd(1, 7), u: rnd(1, 9) });
        return P;
      },
    },
    {
      id: 'n-llevar', n: 6, nombre: 'Sumas llevando', lugar: 'TALLER DE LOS HUESOS', icono: '+10', color: '#FF8A3D', sombra: '#C9601C', texto: '#1E3A2B',
      tema: { bg: '#FCEBD3', borde: '#EBCDA6', kick: '#8A4B1C' }, huevo: '#FF8A3D',
      pasos: () => [sumaCol(false), sumaCol(false), ...Array.from({ length: 5 }, () => sumaCol(true))].map(x => ({ tipo: 'columna', ...x })),
    },
    {
      id: 'n-prestar', n: 7, nombre: 'Restas prestando', lugar: 'BODEGA DE REXI', icono: '−10', color: '#2B7BBF', sombra: '#1C5A8F', texto: '#fff',
      tema: { bg: '#FCEBD3', borde: '#EBCDA6', kick: '#8A4B1C' }, huevo: '#2B7BBF',
      pasos: () => [restaCol(false), restaCol(false), ...Array.from({ length: 5 }, () => restaCol(true))].map(x => ({ tipo: 'columna', ...x })),
    },
  ];

  // Las tres islas comparten progreso, nido y zona de papás
  const ISLAS = [
    { id: 'letras', nombre: 'Letras', verbo: 'Aprende a leer', mundos: MUNDOS, color: '#2FA84F', sombra: '#1F7A37', tierra: ['#8ED07F', '#A7DE8F'] },
    { id: 'trazos', nombre: 'Trazos', verbo: 'Aprende a escribir', mundos: TRAZOS, color: '#FF8A3D', sombra: '#C9601C', tierra: ['#E9D58C', '#F3E3A6'] },
    { id: 'numeros', nombre: 'Números', verbo: 'Aprende a contar', mundos: NUMEROS, color: '#2B7BBF', sombra: '#1C5A8F', tierra: ['#E3B98A', '#EFCFA8'] },
  ];
  const TODOS = ISLAS.flatMap(i => i.mundos);
  const islaDe = id => ISLAS.find(i => i.mundos.some(m => m.id === id));

  function voltear(s) { const t = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); return t[1] + t[0]; }
  function mezclar(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; }
  function opcionesDe(resp, todas, n) { return mezclar([resp, ...mezclar(todas.filter(x => x !== resp)).slice(0, n - 1)]); }

  // ---------- Estado guardado ----------
  const CLAVE = 'dinoletras.v1';
  const base = { nombre: '', estrellas: {}, huevos: [], letrasVistas: [], voz: '', velocidad: 0.9, todo: false, sonido: true };
  let st;
  try { st = Object.assign({}, base, JSON.parse(localStorage.getItem(CLAVE) || '{}')); } catch (e) { st = { ...base }; }
  const Estado = {
    get: () => st,
    set(cambios) { Object.assign(st, cambios); localStorage.setItem(CLAVE, JSON.stringify(st)); },
    reiniciar() { st = { ...base, voz: st.voz, velocidad: st.velocidad }; localStorage.setItem(CLAVE, JSON.stringify(st)); },
    // Un mundo se abre cuando se termina el anterior de su misma isla
    abierto(id) {
      const is = islaDe(id); if (!is) return false;
      const i = is.mundos.findIndex(m => m.id === id);
      return st.todo || i === 0 || !!st.estrellas[is.mundos[i - 1].id];
    },
    // Código para pasar el progreso a otro equipo (texto corto, sin servidor)
    codigo() {
      const d = { v: 1, n: st.nombre, e: st.estrellas, h: st.huevos, l: st.letrasVistas.join('') };
      const b = new TextEncoder().encode(JSON.stringify(d));
      return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    },
    leerCodigo(txt) {
      try {
        const m = String(txt).trim().match(/progreso=([\w-]+)/);
        const c = (m ? m[1] : String(txt).trim()).replace(/-/g, '+').replace(/_/g, '/');
        const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(c), x => x.charCodeAt(0))));
        if (d.v !== 1 || typeof d.e !== 'object') return null;
        const estrellas = {};
        for (const m of TODOS) if (d.e[m.id]) estrellas[m.id] = Math.max(1, Math.min(3, d.e[m.id] | 0));
        return { nombre: String(d.n || '').slice(0, 16), estrellas, huevos: (d.h || []).filter(h => TODOS.some(m => m.id === h)), letrasVistas: [...String(d.l || '')].filter(l => LETRAS.some(x => x.l === l)) };
      } catch (e) { return null; }
    },
    // Junta el progreso recibido con el de este equipo, sin perder nada
    unir(p) {
      const estrellas = { ...st.estrellas };
      for (const [k, v] of Object.entries(p.estrellas)) estrellas[k] = Math.max(v, estrellas[k] || 0);
      Estado.set({
        nombre: p.nombre || st.nombre, estrellas,
        huevos: [...new Set([...st.huevos, ...p.huevos])],
        letrasVistas: [...new Set([...st.letrasVistas, ...p.letrasVistas])],
      });
    },
    siguiente(isla = 'letras') {
      const ms = (ISLAS.find(x => x.id === isla) || ISLAS[0]).mundos;
      const i = ms.findIndex(m => Estado.abierto(m.id) && !st.estrellas[m.id]);
      return i < 0 ? ms.length - 1 : i;
    },
  };

  window.Datos = { MUNDOS, TRAZOS, NUMEROS, ISLAS, TODOS, islaDe, LETRAS, VC, silabasDe, NOMBRE, PISTA, mezclar, rnd };
  window.Estado = Estado;
})();
