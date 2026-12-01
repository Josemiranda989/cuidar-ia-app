import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const APP_HOME = '/medicaciones';

const primaryCta =
  'inline-flex min-h-14 items-center justify-center gap-space-sm rounded-lg bg-primary px-space-xl font-label-lg text-label-lg text-on-primary shadow-xs transition-colors hover:bg-primary-container focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-container/30';
const secondaryCta =
  'inline-flex min-h-14 items-center justify-center gap-space-sm rounded-lg px-space-lg font-label-lg text-label-lg text-primary transition-colors hover:bg-surface-container focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-container/30';

const FEATURES = [
  {
    icon: 'today',
    title: 'Hoy',
    lead: 'El plan del día, en orden.',
    body: 'Las tomas agrupadas por mañana, mediodía, tarde y noche. Marcás lo que diste con un toque y ves al instante qué falta y qué quedó atrasado.',
  },
  {
    icon: 'medication',
    title: 'Vademécum',
    lead: 'Toda la medicación en un solo lugar.',
    body: 'Droga, marca, concentración, horarios y quién la indicó. Las de “si hace falta” (SOS) quedan aparte, y las discontinuadas guardan el motivo de la baja.',
  },
  {
    icon: 'print',
    title: 'Ficha para el médico',
    lead: 'Una hoja limpia para la consulta.',
    body: 'Diagnósticos, alergias y medicación activa, lista para imprimir o guardar como PDF. Se acabó dictar la lista de memoria en el consultorio.',
  },
  {
    icon: 'diversity_1',
    title: 'Personas a cargo',
    lead: 'Para cuando cuidás a más de una.',
    body: 'Mamá, papá, la abuela: cada una con su ficha, sus médicos, su obra social y su plan. Cambiás de persona desde el encabezado.',
  },
];

const STEPS = [
  { title: 'Creá tu cuenta', body: 'Con tu correo y una contraseña. Nada más.' },
  { title: 'Cargá a quién cuidás', body: 'Sus datos, diagnósticos, alergias y médicos.' },
  { title: 'Sumá la medicación', body: 'Con sus horarios. El plan de Hoy se arma solo.' },
];

// Vista previa estática del plan diario, con los mismos tokens que la pantalla real
// y los datos de ejemplo del seed (backend/prisma/seed.js).
function PlanPreview() {
  const items = [
    { hora: '07:30', turno: 'Mañana', icon: 'wb_sunny', med: 'Levotiroxina 50 mcg', dosis: '1 comprimido · en ayunas', done: true },
    { hora: '08:00', turno: 'Mañana', icon: 'wb_sunny', med: 'Enalapril 10 mg', dosis: '1 comprimido · oral', focus: true },
  ];

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto w-full max-w-sm rounded-xl bg-surface-container-lowest p-space-md shadow-[0_20px_35px_-5px_rgba(15,23,42,0.12)] ring-1 ring-outline-variant/40 sm:p-space-lg"
    >
      <p className="flex items-center gap-space-xs font-label-md text-label-md text-primary">
        <span className="material-symbols-outlined text-[18px]">calendar_today</span>
        Martes, 1 de diciembre
      </p>
      <p className="mt-space-xs font-headline-sm text-headline-sm text-on-surface">Plan Diario de Elsa</p>

      <div className="mt-space-md">
        <div className="mb-space-xs flex justify-between font-label-md text-label-md">
          <span className="text-on-surface">Progreso de cuidados</span>
          <span className="tabular-nums text-primary">50%</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-container">
          <div className="h-full w-1/2 rounded-full bg-primary-container" />
        </div>
      </div>

      <ol className="mt-space-md flex flex-col gap-space-sm">
        {items.map((item) => (
          <li
            key={item.hora}
            className={`relative overflow-hidden rounded-lg p-space-sm ${
              item.focus
                ? 'bg-surface-container-lowest shadow-[0_10px_25px_-4px_rgba(13,118,110,0.10)] ring-1 ring-primary-container/25'
                : 'bg-surface-container-low/70'
            }`}
          >
            {item.focus && <span className="absolute inset-y-0 left-0 w-1.5 bg-primary-container" />}
            <div className="flex items-center gap-space-sm">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                  item.focus ? 'bg-primary-container text-on-primary' : 'bg-surface-container-high text-primary'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-label-md text-label-md text-on-surface-variant">
                  {item.turno} · <span className="tabular-nums">{item.hora} hs</span>
                </p>
                <p className="truncate font-label-lg text-label-lg text-on-surface">{item.med}</p>
                <p className="font-body-sm text-body-sm text-on-surface-variant">{item.dosis}</p>
              </div>
              {item.done && (
                <span className="material-symbols-outlined text-[22px] text-secondary">check_circle</span>
              )}
            </div>
            {item.focus && (
              <div className="mt-space-sm flex h-11 items-center justify-center gap-space-xs rounded-lg bg-primary font-label-md text-label-md text-on-primary">
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                Marcar como administrada
              </div>
            )}
          </li>
        ))}
      </ol>

      <p className="mt-space-md flex items-center gap-space-xs rounded-lg bg-surface-container-low/70 p-space-sm font-body-sm text-body-sm text-on-surface">
        <span className="material-symbols-outlined text-[18px] text-tertiary">medical_services</span>
        <span>
          <span className="font-semibold">Si hace falta (SOS):</span> Paracetamol 500 mg
        </span>
      </p>
    </div>
  );
}

function LandingPage() {
  const { session } = useAuth();

  // Quien ya inició sesión va directo a la app.
  if (session) return <Navigate to={APP_HOME} replace />;

  return (
    <div className="flex min-h-screen flex-col bg-surface font-body-md text-body-md text-on-surface">
      <header className="sticky top-0 z-50 w-full bg-surface/90 shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-md">
        <div className="mx-auto flex h-20 w-full max-w-[1120px] items-center justify-between gap-space-md px-gutter sm:px-gutter-desktop">
          <Link to="/" className="flex items-center gap-space-sm rounded-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-container/30">
            <span className="material-symbols-outlined text-[28px] text-primary" aria-hidden="true">
              spa
            </span>
            <span className="font-headline-sm text-headline-sm tracking-tight text-primary">CuidAR</span>
          </Link>
          <nav aria-label="Acceso" className="flex items-center gap-space-xs">
            <Link
              to="/login"
              className="inline-flex min-h-12 items-center rounded-lg px-space-md font-label-lg text-label-lg text-primary transition-colors hover:bg-surface-container"
            >
              Iniciar sesión
            </Link>
            <Link
              to="/login?modo=registro"
              className="hidden min-h-12 items-center rounded-lg bg-primary px-space-md font-label-lg text-label-lg text-on-primary transition-colors hover:bg-primary-container sm:inline-flex"
            >
              Crear cuenta
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto grid w-full max-w-[1120px] items-center gap-space-xl px-gutter py-space-xl sm:px-gutter-desktop md:py-16 lg:grid-cols-12">
          <div className="flex flex-col gap-space-lg lg:col-span-7">
            <p className="inline-flex items-center gap-space-xs self-start rounded-full bg-surface-container px-space-md py-space-xs font-label-md text-label-md text-primary">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                favorite
              </span>
              Para quienes cuidan a un familiar
            </p>
            <h1 className="max-w-xl text-[34px] font-bold leading-[42px] tracking-[-0.02em] text-on-surface sm:text-[44px] sm:leading-[52px]">
              Cada toma a su debido tiempo, sin cargar todo en la cabeza.
            </h1>
            <p className="max-w-xl font-body-lg text-body-lg text-on-surface-variant">
              CuidAR ordena la medicación de las personas que cuidás: qué toca hoy, qué ya diste, qué indicó cada
              médico. Y cuando llega la consulta, tenés la ficha lista para imprimir.
            </p>
            <div className="flex flex-col gap-space-sm sm:flex-row">
              <Link to="/login?modo=registro" className={primaryCta}>
                Empezar gratis
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
              <Link to="/login" className={secondaryCta}>
                Ya tengo cuenta
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <PlanPreview />
          </div>
        </section>

        {/* Qué resuelve */}
        <section aria-labelledby="funciones" className="bg-surface-container-low">
          <div className="mx-auto w-full max-w-[1120px] px-gutter py-space-xl sm:px-gutter-desktop md:py-16">
            <h2
              id="funciones"
              className="max-w-2xl font-headline-lg-mobile text-headline-lg-mobile text-on-surface sm:font-headline-lg sm:text-headline-lg"
            >
              Lo que hoy está en papelitos, alarmas sueltas y la memoria de alguien.
            </h2>
            <ul className="mt-space-xl grid gap-x-space-xl gap-y-space-lg md:grid-cols-2">
              {FEATURES.map((feature) => (
                <li key={feature.title} className="flex gap-space-md">
                  <span
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface-container-lowest text-primary shadow-xs"
                    aria-hidden="true"
                  >
                    <span className="material-symbols-outlined text-[24px]">{feature.icon}</span>
                  </span>
                  <div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface">{feature.title}</h3>
                    <p className="font-label-lg text-label-lg text-primary">{feature.lead}</p>
                    <p className="mt-space-xs font-body-md text-body-md text-on-surface-variant">{feature.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Cómo empezar */}
        <section aria-labelledby="como-empezar" className="mx-auto w-full max-w-[1120px] px-gutter py-space-xl sm:px-gutter-desktop md:py-16">
          <h2
            id="como-empezar"
            className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface sm:font-headline-lg sm:text-headline-lg"
          >
            Empezás en tres pasos
          </h2>
          <ol className="mt-space-lg grid gap-space-md md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex items-start gap-space-md border-t-2 border-primary-container/30 pt-space-md">
                <span className="font-time-display text-time-display text-primary tabular-nums" aria-hidden="true">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-label-lg text-label-lg text-on-surface">{step.title}</h3>
                  <p className="font-body-md text-body-md text-on-surface-variant">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Cierre */}
        <section className="px-gutter pb-space-xl sm:px-gutter-desktop md:pb-16">
          <div className="mx-auto flex w-full max-w-[1120px] flex-col items-start gap-space-lg rounded-xl bg-primary p-space-lg text-on-primary sm:p-space-xl md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-headline-md text-headline-md">Cuidar ya es bastante trabajo.</h2>
              <p className="mt-space-xs font-body-md text-body-md text-on-primary-container">
                Dejá que CuidAR se acuerde de los horarios por vos.
              </p>
            </div>
            <Link
              to="/login?modo=registro"
              className="inline-flex min-h-14 shrink-0 items-center justify-center gap-space-sm rounded-lg bg-surface-container-lowest px-space-xl font-label-lg text-label-lg text-primary transition-colors hover:bg-surface-container focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-on-primary/40"
            >
              Crear mi cuenta
            </Link>
          </div>
        </section>
      </main>

      <footer className="w-full bg-surface-container-low py-space-lg">
        <div className="mx-auto flex max-w-[1120px] flex-col items-center justify-between gap-space-sm px-gutter text-center sm:flex-row sm:px-gutter-desktop sm:text-left">
          <p className="flex items-center gap-space-sm font-body-sm text-body-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
              spa
            </span>
            Cuidando con amor y tranquilidad. Cada toma a su debido tiempo.
          </p>
          <p className="font-body-sm text-body-sm text-outline">
            CuidAR no reemplaza la indicación de tu médico.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
