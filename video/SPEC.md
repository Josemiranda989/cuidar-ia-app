# CuidAR — video de presentación

GOAL:    que quien lo vea entienda en 75 s qué problema resuelve CuidAR, lo vea funcionando con pantallas reales y sepa dónde probarlo.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps, español rioplatense.
TIME:    75 s x 30 fps = 2250 frames. Sin música por ahora (ver "Pendiente").

LOOK:    medio = la propia UI de la app ("Serena Cuidados", frontend/docs/design/DESIGN.md).
         ground #f9f9ff (surface) plano, sin textura; paneles #f0f3ff (surface-container-low).
         ink #111c2d; ink suave #3e4947; acento #005c55 (primary) solo en una palabra o un
         elemento por toma; #0d766e (primary-container) para anillos de foco y barras.
         Tipografía Plus Jakarta Sans (archivos en assets/fonts): display 800 a 110–190 px, tracking -0.03em;
         titulares 700 a 56–84 px; texto 600 a 40–44 px; nada por debajo de 28 px.
         Radios: ventana 24 px (rounded-xl 1.5rem), anillo de foco 16 px.
         Sombra de ventana (nivel 3 del sistema): 0 20px 35px -5px rgba(15,23,42,.12) + borde 1 px rgba(189,201,198,.6).

OBJECTS: el logo real (Material Symbols "spa", el mismo que usa la app, assets/spa.svg);
         las capturas reales de assets/ (hoy.png, vademecum-full.png, ficha-full.png), tomadas de la app
         corriendo en local con los datos del seed (Elsa, 78 años).

MOTION:  entrar power3.out 0.6–0.8 s; mover cámara power2.inOut 0.6 s; salir power2.in 0.4 s.
         Una sola acción principal por toma; lo secundario arranca 0.15 s después.
         Texto quieto mientras se lee: 0.5 s + 0.3 s por palabra como mínimo.

SHOTS:
  0–10   Problema   cuatro palabras (Pastillas, Horarios, Médicos, Recetas) caen en fila; debajo la frase
                    "Quien cuida a un familiar lleva todo eso en la cabeza." (acento en "en la cabeza").
  10–20  Solución   el logo crece, la marca CuidAR entra con una cortina; "Ordena la medicación de las
                    personas que cuidás." y debajo "Qué toca hoy, qué ya diste y qué indicó cada médico."
  20–34  Hoy        ventana con la captura completa → punch-in 1.85x a la toma en foco ("Toca ahora") con
                    anillo en "Marcar como administrada" → paneo al lateral (contactos, SOS) → vuelta al total.
  34–47  Vademécum  formulario arriba → punch-in a "Horarios de toma" con anillo en los días → paneo a las
                    tarjetas de medicación (para qué sirve, quién la indicó).
  47–60  Ficha      ficha completa → punch-in a la tabla de medicación activa → vuelta arriba con anillo
                    en "Imprimir / Guardar PDF".
  60–70  Stack      tres nodos unidos por una línea que se dibuja: React + Vite (Vercel) → Node + Express
                    (Render) → Supabase (Postgres + Auth), con "Prisma" sobre el segundo tramo.
  70–75  Cierre     logo + CuidAR centrados, cuidar-ia-app.vercel.app y github.com/Josemiranda989/cuidar-ia-app.

BANNED:  fondo oscuro, glow, gradientes, glass; tres tarjetas en fila; título sobre captura oscurecida;
         logo en una esquina; métricas, usuarios, testimonios o logos inventados; UI inclinada en 3D;
         párrafos; texto que se mueve mientras se lee; agrandar capturas más de 1.85x (pixelan).

QA:      t=0 (miniatura con contenido), 6, 15, 24, 29, 38, 43, 51, 56, 65, 73.

Pendiente: música y sonidos sobre las acciones visibles (la skill lo recomienda para > 15 s). Hace falta elegir
una pista con licencia; se puede resolver con /media-use.
