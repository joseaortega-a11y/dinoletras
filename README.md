# DinoLetras 🦖

Juego para aprender a leer, escribir y contar en primero de primaria, con Rexi el dinosaurio.
Tres islas que comparten el mismo progreso:

- **Letras** — vocales, abecedario, trazos, frases, sílabas inversas y trabadas, lecturas y cuentos.
- **Trazos** (grafía) — garabatos para soltar la mano, vocales, consonantes, mayúsculas y palabras.
  Cada letra se traza en rondas que van quitando la ayuda: con flechas → con puntitos → tú solito.
  Dictado de sonidos: Rexi dice una palabra y el niño escribe la letra con la que empieza.
- **Números** — contar hasta 20 y trazar los números, sumas y restas hasta 10 con dibujos,
  paquetes de 10 (decenas y unidades), sumas llevando y restas pidiendo prestado.
  Un hueso suelto es una unidad y un paquete amarrado de 10 es una decena: al llevar se amarra un paquete
  y al pedir prestado se desamarra, junto a la operación en columnas.

**Jugar:** https://joseaortega-a11y.github.io/dinoletras/

## En el celular o tablet
1. Abre el enlace en Chrome (Android) o Safari (iPhone/iPad).
2. Instálalo: menú ⋮ › *Agregar a pantalla principal* (en iPhone: botón Compartir › *Agregar a inicio*).
3. Funciona sin internet después de abrirlo una vez. Se juega con el celular en horizontal.

## En la PC (Windows)
Doble clic en `DinoLetras.vbs`: abre el juego en una ventana propia de Edge (servidor local en `127.0.0.1:41790`).

## Pasar el progreso entre equipos
Zona de papás (candado) › *Pasar progreso a otro equipo* › compartir el enlace o copiar el código y pegarlo en el otro equipo.
El progreso se junta: no se pierde nada.

## Estructura
- `web/` — el juego (HTML/JS sin dependencias). GitHub Pages publica esta carpeta.
  `js/data.js` tiene el contenido de las tres islas; `js/trace.js` la pizarra; `js/numeros.js` las actividades de matemáticas.
- `dinoletras.ps1`, `DinoLetras.vbs` — lanzador para Windows.

Fuentes: [Andika](https://software.sil.org/andika/) y [Fredoka](https://fonts.google.com/specimen/Fredoka), licencia SIL Open Font License.
