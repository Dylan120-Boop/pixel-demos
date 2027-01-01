# Caserita para TikTok: ficha del video

```text
GOAL:    el dueño de un micromercado piensa «yo tampoco sé cuánto gano» y escribe al WhatsApp 7611 3430
OUTPUT:  HyperFrames, 1080 x 1920, 30 fps
TIME:    33,5 s x 30 = 1005 cuadros. Voz 32,0 s (es el reloj). Música 120 BPM = 15 cuadros por pulso
LOOK:    tres materiales, los tres del negocio:
         1. cuaderno: foto cenital de un mostrador de madera con cuaderno cuadriculado; letra a mano
            Caveat 700 en azul de bolígrafo #24409f y rojo #c3261c, mezclada en multiply
         2. sistema: la interfaz real de Caserita a escala x2 (540 px CSS = 1080 px), con su CSS:
            suelo #e6ebf3, papel #fff, tinta #16255c, Barlow 500/600 de 32 px, Barlow Condensed 700
         3. recibo y etiquetas: papel blanco con corte en zigzag de 38 px; etiqueta amarilla #ffd426
         acento: el amarillo #ffd426 solo sobre un precio, la marca o la cifra que se está diciendo;
         rojo #b3261e solo para stock bajo y fechas por vencer
         titulares: Barlow Condensed 700, lema 186 px, pregunta 180 px, número 176 px, subtítulos 72 px
         sin degradados ni brillos; una sola sombra, la del cursor (0 8px 10px al 35 %)
OBJECTS: cuaderno (espiral, cuadrícula, bolígrafo, monedas de boliviano, calculadora);
         lector: una línea roja que cruza el campo de búsqueda con el código escrito;
         cursor: flecha azul de 84 x 112 px con borde blanco; recibo: papel que baja desde arriba
MOTION:  entrar: power4.out, 4 a 6 cuadros. Cursor: power3.inOut, 10 a 16 cuadros.
         Scroll: power3.inOut, 10 cuadros. Cámara: cortes secos en el cuaderno y un solo paneo
         rápido de 7 cuadros en el reporte. El recibo baja lineal 25 cuadros y se asienta en 5.
         Nada se mueve mientras se lee.
ZONA:    textos dentro de lo que dejan libre TikTok, Reels y Shorts: y 288 a 1248; x 120 a 888 arriba
         y 120 a 780 de y 840 para abajo (a la derecha van los botones). Subtítulos centrados, de una
         a tres palabras, 480 px de ancho como máximo, base en y 1244.
SHOTS:
  0-258     CUADERNO. Cuadro 0: mostrador entero, «Ventas de hoy» ya escrito y la pregunta
            «¿Tienes un micromercado?». Se escriben las ventas y, en rojo, «ganancia = ¿¿??».
            130: corte a la suma «43,5 ?». 155: corte a «fiado Dña. Rosa 20?».
            185: corte a «¿¿??», tres círculos rojos. Sonido: lápiz. Sale por un barrido del lector.
  240-540   CAJA. 259: la marca «Caserita» crece en su sitio. 300, 315, 330, 345: cuatro escaneos,
            el total sube 7,50 / 15,00 / 29,00 / 43,50. 390: clic en Cobrar, el cobro se abre desde
            el botón. 423, 440, 455: QR, Tarjeta, Efectivo. 468-475: teclea 50, «Cambio 6,50» sobre
            amarillo. 510: Confirmar, sale el recibo. Sonido: bip por escaneo, clic, teclas, cajón.
  540-660   STOCK. 547, 555, 562: «Quedan 48» pasa a 46, 14 a 13 y 7 a 6 (en rojo), con -2, -1, -1.
            570: el aviso de Inventario pasa de 5 a 6. 585: clic en Inventario. 598: «Por reponer».
            622: «Vencen en 7 días o menos». 660: clic en Reportes.
  660-774   REPORTE. Vista entera con el «¿¿??» del cuaderno sobre «Ganancia bruta hoy».
            688: corte a «Vendido hoy», 709: «Bs 535,00» sobre amarillo. 728: paneo a la ganancia.
            744: «Bs 109,90» reemplaza al «¿¿??» (golpe grave). 762: el amarillo llena la pantalla.
  773-1005  CIERRE. 774-836: «Tu negocio, con las cuentas claras.», palabra por palabra.
            839: la etiqueta azul de «claras.» crece y es el fondo. 848-895: «¿Lo quieres en tu
            micromercado?». 897-927: baja el recibo: Caserita, lo que incluye, «Escríbeme y te lo
            muestro funcionando», WhatsApp 7611 3430. 961: el número queda marcado en amarillo con
            el último golpe de la música, y se sostiene 44 cuadros.
SOUND:   voz clonada «Dylan» limitada a -3,5 dB de pico; música a 0,19 bajo la voz y a 0,62 desde
         31,8 s; efectos solo sobre lo que se ve. Mezcla medida: -14,9 LUFS, pico real -1,9 dB.
BANNED:  teléfonos o laptops de mentira alrededor de la pantalla; pantallas inventadas (solo la
         interfaz real); fondo oscuro con cosas pequeñas flotando (el azul del cierre lleva letras
         de 180 px o el recibo, que ocupa el 77 % del ancho); brillos, neón, degradados, vidrio;
         todo centrado; todo entrando con el mismo desvanecido; logo en una esquina; íconos
         genéricos; numeraciones 01 / 02 / 03; texto que se mueve mientras se lee
QA:      0 s póster con la pregunta. 4,9 s la suma. 7,2 s los círculos. 8,25 s el barrido.
         10,2 s primer escaneo. 12,3 s venta de 43,50. 16,3 s cambio 6,50. 18,9 s -2, -1, -1.
         20,2 s Por reponer. 21,3 s Vencen. 23,9 s 535,00. 25,1 s 109,90. 27,7 s lema.
         29,6 s pregunta. 33,4 s recibo con el número marcado.
```
