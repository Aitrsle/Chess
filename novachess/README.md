# NovaChess

Una web de ajedrez con estética editorial oscura, partidas contra motor, análisis continuo y salas privadas en tiempo real.

## Iniciar

Desde esta carpeta:

```powershell
npm start
```

Abre [http://localhost:3002](http://localhost:3002). Para desarrollo con reinicio automático usa `npm run dev`.

## Incluye

- Tablero legal e interactivo, control por clic, promoción, giro y sonido.
- Rival local impulsado por Stockfish y análisis continuo de cada posición.
- Revisión de cada jugada, navegación por el historial, FEN y exportación PGN.
- Salas privadas online: comparte `?room=CODIGO`; el servidor asigna blancas, negras y espectadores y valida cada movimiento.
- Interfaz adaptable para escritorio y móvil.

## Despliegue

Se puede desplegar en cualquier plataforma que ejecute Node.js. Expón el puerto definido por `PORT` (por defecto `3002`) y conserva el directorio `public/`, incluido `public/vendor/`.

## Notas técnicas

El análisis usa Stockfish 19 Lite Single en un Web Worker local, por lo que las posiciones no se envían para analizarse. La variante Lite está pensada para carga rápida y sigue siendo muy superior a un jugador humano. Stockfish se distribuye bajo GPL-3.0; su texto de licencia se incluye en `public/vendor/STOCKFISH-LICENSE.txt`.

La sala online es deliberadamente simple: no incluye cuentas, persistencia, emparejamiento público ni control de tiempo sincronizado por servidor. Para un producto público convendría añadir autenticación, base de datos, rate limiting, relojes autoritativos y un sistema de emparejamiento.

## Variables de entorno

- `PORT`: puerto del servidor (por defecto `3002`).
- `CLOCK_SECONDS`: tiempo inicial de cada jugador en las salas online (por defecto `600`). Útil para probar la caída de bandera.

## Novedades de la versión 1.1

**Tablero**
- Corregido el tablero deformado: faltaba `grid-template-rows` y las filas sin piezas (3 y 6) se colapsaban. Ahora las 64 casillas son siempre cuadradas, también en móvil.
- Las piezas se pueden arrastrar además de pulsar. Resaltado del rey en jaque. Nombres de pieza en español para lectores de pantalla.
- Teclado: Enter/Espacio sobre una casilla, flechas ← → para revisar, `F` para girar, `Esc` para cancelar.

**Motor y bot**
- Los niveles Suave/Ágil/Fiero limitan realmente la fuerza (`UCI_Elo` 1350 / 1900 / completa). Antes solo cambiaban la profundidad.
- El análisis ya no se reinicia en bucle cada 1,7 s y siempre usa el motor a plena fuerza.
- Se descartan respuestas obsoletas del motor al empezar partida, deshacer o abandonar (podían dejar al bot «pensando» para siempre).
- Evaluación más fiable (se ignoran puntuaciones parciales) y variante principal con números de jugada.

**Partida**
- Fin de partida real: jaque mate, ahogado, repeticiones, 50 movimientos, material insuficiente, abandono y tiempo agotado, con panel de resultado.
- Relojes correctos: solo corre el del bando que mueve y empiezan tras la primera jugada. En salas online los relojes los lleva el servidor.
- «Deshacer» siempre devuelve el turno a las blancas; «Abandonar» pide confirmación.
- El PGN conserva las promociones a pieza menor, incluye cabeceras y resultado.

**Salas online**
- Reconexión automática, salida de sala, enlace copiado al crear, aviso de rival conectado y abandono sincronizado.
- El servidor valida casillas y promociones, limita la frecuencia de jugadas, y las rutas inexistentes (p. ej. un `.wasm`) devuelven 404 en lugar de `index.html`.
- El servidor ya no depende del directorio desde el que se arranca.


## Novedades de la versión 1.2

- Revisión de partida rediseñada con cabecera visual, métricas de jugadas/capturas/jaques y cronología animada.
- Cada movimiento muestra una etiqueta contextual: mate, jaque, captura, enroque, promoción o movimiento.
- Microinteracciones en tablero, tarjetas y navegación; respeta la preferencia del sistema para reducir movimiento.
- Las etiquetas describen el tipo táctico visible de la jugada. La calificación técnica «brillante/genial» no se inventa: requiere comparar evaluaciones del motor antes y después de cada movimiento.


## Arranque rápido en Windows

1. Instala Node.js 18 o superior.
2. Abre esta carpeta en el Explorador.
3. En la barra de direcciones escribe `powershell` y pulsa Enter.
4. Ejecuta `npm install` (solo la primera vez).
5. Ejecuta `npm start`.
6. Abre `http://localhost:3002` en el navegador.

Para detener el servidor, vuelve a PowerShell y pulsa `Ctrl + C`.
Si el puerto 3002 está ocupado, puedes iniciar con otro puerto usando `$env:PORT=3003; npm start`.

## Nova Review: análisis automático

La pestaña **Jugadas** incluye ahora una revisión automática con Stockfish local. Al pulsar **Analizar partida**, NovaChess analiza cada posición anterior y posterior a cada movimiento, compara la jugada realizada con la mejor jugada del motor y calcula:

- Clasificación automática: Book Move (para líneas de apertura comunes incluidas), Brilliant (heurística de sacrificio material que el motor confirma), Best Move, Excellent, Good, Inaccuracy, Mistake y Blunder.
- Precisión estimada de blancas, negras y total. Se calcula a partir de la pérdida de evaluación de cada jugada; no es una reproducción exacta de la fórmula propietaria de Chess.com ni de Lichess.
- ELO de rendimiento orientativo de NovaChess. Es un indicador experimental basado en la precisión y el número de jugadas, no un rating oficial ni una predicción de fuerza estable.
- Progreso de análisis y resumen de errores y mejores jugadas.

El análisis utiliza el Stockfish WebAssembly ya incluido y se ejecuta en el navegador. Se recomienda analizar partidas terminadas. La profundidad actual de revisión es 13 para equilibrar tiempo y calidad; una partida larga puede tardar varios minutos. La detección de aperturas usa una lista local pequeña de líneas conocidas, no una base de datos de aperturas completa. Great Move no se asigna todavía porque requiere comparar la mejor jugada con alternativas (MultiPV) y detectar posiciones críticas con mayor precisión.

Para ejecutar: `npm install` y `npm start`; abre `http://localhost:3002`.
