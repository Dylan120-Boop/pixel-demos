# Video «Suelta el cuaderno» (sistemas aparte)
Historia: el cuaderno falla → sistema → negocios que más lo necesitan → WhatsApp.
- `guion.txt`: guion de voz (19 frases). `cfg.json`: las frases de los subtítulos.
- `seg.json`: inicio y fin de cada frase. Ahora son tiempos estimados; al tener la voz, poner los reales y todo se ajusta solo.
- `mkdir -p prev && node render.js preview 5 20` saca fotogramas; `node render.js video` crea `silent.mp4` y `eventos.json`.
- Efectos: `python3 ../sfx_eventos.py eventos.json sfx.wav`. Mezcla con la voz: ver paso 4 de `../INSTRUCCIONES.md`.
