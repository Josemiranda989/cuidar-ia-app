# CuidAR

**Cada toma a su debido tiempo.** CuidAR es una app web para cuidadores familiares: ordena la medicación de las personas a cargo, muestra el plan del día, registra qué se administró y arma una ficha imprimible para llevar a la consulta médica.

- **App:** <https://cuidar-ia-app.vercel.app>
- **API:** <https://cuidar-backend-e0bb.onrender.com>

## Video de presentación

[![Video de presentación de CuidAR (75 s)](docs/media/cuidar-demo-poster.jpg)](docs/media/cuidar-demo.mp4)

*Clic en la imagen para ver el video (75 s, sin sonido).* El proyecto del video está en [`video/`](video/), hecho con [HyperFrames](https://github.com/heygen-com/hyperframes): se previsualiza con `npm run dev` y se renderiza con `npm run render` dentro de esa carpeta.

## Funcionalidades

| Sección | Qué hace |
| --- | --- |
| **Landing** (`/`) | Presentación pública del producto, con acceso a registro e inicio de sesión. |
| **Hoy** (`/hoy`) | Plan diario agrupado por franja (mañana, mediodía, tarde, noche). Marcar tomas como administradas u omitidas, deshacer, ver ayer y mañana, progreso del día. |
| **Vademécum** (`/medicaciones`) | Alta, edición, baja y discontinuación de medicaciones, con horarios por día de la semana, médico que la indicó y medicación SOS. |
| **Ficha para el médico** (`/ficha-medica`) | Resumen de diagnósticos, alergias y medicación activa, optimizado para imprimir o guardar como PDF. |
| **Ficha de la persona** (`/personas`) | Datos de cada persona a cargo (DNI, obra social, afiliado), sus condiciones y sus médicos. |
| **Cuentas** (`/login`) | Registro e inicio de sesión con Supabase Auth. Cada cuidador ve solo a sus personas a cargo. |

## Stack

- **Frontend:** React 18 · Vite 5 · React Router 6 · Tailwind CSS 4 · Axios · `@supabase/supabase-js`
- **Backend:** Node.js · Express 5 · Prisma 7 (adapter `pg`) · `jose` (verificación de JWT de Supabase)
- **Base de datos:** PostgreSQL (Supabase en la nube o Postgres local)
- **Tests:** `node:test` en el backend, Vitest en el frontend

```
cuidAR/
├── backend/
│   ├── index.js              # arranque del servidor
│   ├── prisma/               # schema, migraciones y seed
│   ├── prisma.config.ts      # config del CLI de Prisma (URLs de conexión)
│   ├── src/
│   │   ├── app.js            # Express: middlewares y rutas
│   │   ├── routes/           # /api/dependents, medications, doctors, conditions, doses
│   │   ├── controllers/      # validación y respuesta HTTP
│   │   ├── models/           # acceso a datos con Prisma
│   │   ├── middlewares/      # auth (JWT de Supabase)
│   │   └── generated/        # cliente de Prisma (generado, no se versiona)
│   ├── test/
│   └── docs/                 # modelo de datos y colección de Postman
├── frontend/
│   ├── src/
│   │   ├── pages/            # Landing, Login, Hoy, Vademécum, Ficha médica, Persona, 404
│   │   ├── components/
│   │   ├── context/          # sesión (Auth) y persona seleccionada
│   │   ├── services/         # cliente de la API (agrega el Bearer token)
│   │   └── utils/
│   ├── docs/design/          # sistema de diseño "Serena Cuidados" y maquetas
│   └── vercel.json           # rewrite SPA para el deploy en Vercel
├── video/                    # video de presentación (HyperFrames)
└── docs/media/               # video renderizado y portada para este README
```

## Requisitos

- **Node.js 22.18 o superior** (el backend importa el cliente de Prisma `.ts` y usa el type stripping nativo de Node). Probado con Node 24.
- **npm** 10+
- Una base **PostgreSQL**: un proyecto de [Supabase](https://supabase.com) o un Postgres local.
- Opcional, para autenticación real: el mismo proyecto de Supabase con Auth por email habilitado.

## Puesta en marcha

### 1. Clonar e instalar

```bash
git clone <url-del-repo> cuidAR
cd cuidAR

cd backend && npm install
cd ../frontend && npm install
```

### 2. Variables de entorno

Copiá los ejemplos y completalos:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

**`backend/.env`**

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `DATABASE_URL` | Sí | Conexión que usa la app. En Supabase, la del *transaction pooler* (puerto 6543). |
| `DIRECT_URL` | Recomendada en Supabase | Conexión directa (puerto 5432) que usa el CLI de Prisma para migrar. Si falta, usa `DATABASE_URL`. |
| `SUPABASE_URL` | En producción | URL del proyecto (`https://<ref>.supabase.co`). Con ella el backend valida los JWT. **Sin ella, en desarrollo la API no pide token y usa un cuidador de prueba** ("Marina"). En `NODE_ENV=production` es obligatoria. |
| `PORT` | No | Puerto de la API. Por defecto `3000`. |
| `TEST_DATABASE_URL` | Solo para tests | Postgres **local** (localhost) para correr los tests. Los tests se niegan a correr contra una base remota. |

**`frontend/.env`**

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Sí | URL del proyecto de Supabase. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Sí | Clave pública (*publishable* / *anon*) del proyecto. Nunca la `service_role`. |
| `VITE_API_URL` | No | URL base del backend. Vacía en local: Vite hace proxy de `/api` a `http://localhost:3000`. En producción, la URL pública de la API. |

### 3. Base de datos

```bash
cd backend
npx prisma generate          # genera el cliente en src/generated/prisma
npx prisma migrate deploy    # aplica las migraciones
npm run db:seed              # opcional: datos de ejemplo (Elsa, sus medicaciones y su médico)
```

> El seed carga los datos para el cuidador de prueba de desarrollo. Si iniciás sesión con una cuenta real de Supabase, empezás sin personas a cargo.

### 4. Levantar el proyecto

En dos terminales:

```bash
# Terminal 1: API en http://localhost:3000
cd backend
npm run dev

# Terminal 2: frontend en http://localhost:5173
cd frontend
npm run dev
```

Abrí <http://localhost:5173>. `GET http://localhost:3000/` devuelve el índice de endpoints de la API y `GET /api/health` sirve como chequeo de salud.

## Scripts

| Carpeta | Comando | Qué hace |
| --- | --- | --- |
| `backend` | `npm run dev` | API con recarga automática (`node --watch`). |
| `backend` | `npm start` | API en modo producción. |
| `backend` | `npm test` | Tests de modelos, validaciones, endpoints y auth (requiere `TEST_DATABASE_URL`). |
| `backend` | `npm run db:seed` | Carga los datos de ejemplo. |
| `frontend` | `npm run dev` | Servidor de desarrollo de Vite. |
| `frontend` | `npm run build` | Build de producción en `frontend/dist`. |
| `frontend` | `npm run preview` | Sirve el build localmente. |
| `frontend` | `npm test` | Tests unitarios con Vitest (fechas y armado del plan diario). |

## API

Todas las rutas viven bajo `/api` y, salvo `/api/health`, requieren `Authorization: Bearer <access_token>` (el token de sesión de Supabase; el frontend lo agrega solo). Las respuestas tienen la forma `{ status, data }`.

| Recurso | Rutas |
| --- | --- |
| Personas a cargo | `GET/POST /api/dependents` · `GET/PATCH/DELETE /api/dependents/:id` |
| Medicaciones | `GET/POST /api/medications` · `GET/PATCH/DELETE /api/medications/:id` (filtro `?personaId=`) |
| Médicos | `GET/POST /api/doctors` · `GET/PATCH/DELETE /api/doctors/:id` |
| Condiciones | `GET/POST /api/conditions` · `GET/PATCH/DELETE /api/conditions/:id` |
| Tomas | `GET /api/doses?personaId=&fecha=` · `POST /api/doses` · `DELETE /api/doses/:id` |

Más detalle en `GET /`, en [backend/docs/modelo-datos.md](backend/docs/modelo-datos.md) y en la colección de Postman [backend/docs/CuidAR.postman_collection.json](backend/docs/CuidAR.postman_collection.json).

## Deploy

- **Frontend (Vercel):** *Root directory* `frontend`, build `npm run build`, output `dist`. Cargá las variables `VITE_*`. El archivo [frontend/vercel.json](frontend/vercel.json) reescribe todas las rutas a `index.html`, así recargar `/hoy` no da 404 y las URLs inexistentes muestran la página 404 propia de la app.
- **Backend (cualquier host Node, por ejemplo Render):** *Root directory* `backend`, build `npm install && npx prisma generate && npx prisma migrate deploy`, start `npm start`. Definí `NODE_ENV=production`, `DATABASE_URL`, `DIRECT_URL` y `SUPABASE_URL`.

## Diseño

El sistema visual "Serena Cuidados" (paleta, tipografía Plus Jakarta Sans, espaciados y reglas de impresión) está en [frontend/docs/design/DESIGN.md](frontend/docs/design/DESIGN.md), con las maquetas de referencia de cada pantalla.

> CuidAR es una herramienta de organización. No reemplaza la indicación médica.
