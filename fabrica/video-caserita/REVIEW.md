# Revisión: Caserita para TikTok, versión 2

Archivo entregado: `caserita-sistema-micromercado.mp4` en el repositorio `videos-tiktok`
(1080 × 1920, 30 fps, 33,5 s, 10 MB).

## Decisiones

- Historia construida: «Del cuaderno a la caja». La pregunta roja del cuaderno («ganancia = ¿¿??»,
  segundo 3) se contesta en el reporte («Bs 109,90», segundo 25). Las otras dos historias están en
  `STORYLINES.md` y no se construyeron.
- Lo que se ve del sistema es la interfaz real de la demo (`sistema-micromercado/index.html`):
  su HTML y su CSS, al doble de tamaño. Para que entre en vertical se acomodó así:
  - el campo de búsqueda queda fijo arriba mientras se escanea y la venta ocupa el panel principal;
  - el cobro y el recibo se colocaron en la parte alta del cuadro, y el botón «Cobrar» se oculta
    mientras el cobro está abierto;
  - las fichas «−2», «−1», «−1» sobre el stock y el «¿¿??» sobre «Ganancia bruta hoy» son recursos
    del video, no existen en el sistema;
  - en los primeros planos del reporte el resto de la pantalla baja al 20 % de opacidad.
- Dato de la demo cambiado: Mantequilla 200 g empieza con 7 unidades (antes 4). Al vender una queda
  en su mínimo (6) y aparece en «Por reponer», que es lo que cuenta el video.
- Foto del mostrador: imagen generada. Un logotipo real que salió en un envase se difuminó.
- Voz: la voz clonada «Dylan» (ElevenLabs). `assets/audio/voz.wav` es la toma pasada por un
  limitador; la toma original está en `voz-original.mp3`.
- Música y efectos de lápiz, lector, cajón e impresora: generados con ElevenLabs. Clics, teclas,
  «pop», barridos, subida y golpe: biblioteca de efectos de HyperFrames.
- Los textos van dentro de lo que dejan libre TikTok, Reels y Shorts (y 288 a 1248; x 120 a 888, y
  120 a 780 por debajo de y 840). Por eso los cierres dejan vacío el tercio inferior: ahí van la
  descripción y los botones de la aplicación.

## Medido

- `hyperframes check` (lint, ejecución, encuadre, contraste, oficio, audio): 0 errores y 0 avisos
  con el muestreo normal y en 42 momentos elegidos (el centro de cada subtítulo y los tiempos del
  cierre).
- `check --at-transitions` (973 muestras): 0 errores y 7 avisos, todos el mismo (ver «Avisos que se
  quedan»). Contraste: 26 de 26.
- Archivo final: H.264 High, yuv420p, bt709, 1005 cuadros; AAC 48 kHz estéreo.
- Sonido del archivo final (ffmpeg ebur128): −14,9 LUFS integrado, rango 3,5 LU, pico real −1,9 dB.
  Sin huecos: todas las ventanas de 0,25 s pasan de −45 dB hasta la cola final (33,0 s).

## Mirado

- Las tres hojas de `snapshot --review`: tiempos clave, costuras entre escenas y hoja a 360 px de
  ancho.
- 24 cuadros sacados del archivo final.

## Sin comprobar

- El sonido se midió, no se escuchó. Falta oírlo una vez: pronunciación de la voz, música y nivel
  de los efectos.
- No se vio dentro de la aplicación de TikTok con su interfaz encima.

## La toma más floja

El stock (18 a 22 s): en cuatro segundos pasan tres cosas (baja el stock, «Por reponer» y «Vencen
en 7 días») con dos desplazamientos, y las filas de las tablas son la letra más pequeña del video.
Con más tiempo: un primer plano por tabla, como en el reporte.

## Avisos que se quedan

- `outside_safe_zone` (7, solo a los 30,4 y 30,75 s): el texto del recibo cruza la franja superior
  mientras el papel baja durante 0,85 s. Es a propósito: el papel sale de arriba. Quieto, todo el
  texto queda dentro de la zona.
- Las pantallas del sistema y la foto llevan `data-layout-ignore`: son metraje del producto con su
  tipografía real y se revisaron a ojo.
- Los subtítulos llevan `data-layout-allow-overlap`: van encima de la imagen.
- El cursor y la línea del lector llevan `data-layout-allow-overflow`: entran y salen del cuadro.
- Al renderizar sale un «404» marcado como no bloqueante. No viene de los archivos del proyecto:
  sus 26 referencias locales existen y cargan.

## Para seguir editando

Las escenas están en `compositions/` y se editan directamente. Después de cada cambio:
`npx hyperframes check`, y mirar los cuadros tocados con `npx hyperframes snapshot --at <segundos>`.
