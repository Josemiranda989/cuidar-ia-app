# Revisión — CuidAR, video de presentación

Check: sin errores. Único aviso: `film_silent` (no hay música ni sonidos; ver Pendiente en SPEC.md).
Frames revisados: 0, 6, 15, 24, 29, 38, 43, 51, 56, 61.5, 67, 73, 74.75 s.

## Corregido en esta pasada
- "Recetas." se salía del cuadro a 110 px → las cuatro palabras bajaron a 88 px.
- Stack: "Node + Express" y "Supabase" se pisaban → nodos centrados bajo puntos equidistantes (330 / 960 / 1590 px).
- Pausas de lectura marcadas con `data-hold` (eran deliberadas, el check las tomaba como tramos muertos).

## Observaciones abiertas
- Los planos generales de Vademécum y Ficha (38 s y 51 s) muestran la captura entera: el texto de la UI no se lee,
  a propósito (dan contexto); el detalle llega con el punch-in siguiente.
- Las capturas son de la app local con los datos del seed (Elsa, 78 años). Si cambian las pantallas, hay que volver
  a capturar y revisar las coordenadas de cámara y anillos (comentadas en cada escena).
- Sin música: pendiente elegir una pista con licencia.
