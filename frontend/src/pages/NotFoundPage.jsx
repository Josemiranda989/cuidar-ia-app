import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function NotFoundPage() {
  const { session } = useAuth();
  const { pathname } = useLocation();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-surface px-gutter py-space-xl text-center">
      <span className="material-symbols-outlined text-[40px] text-primary" aria-hidden="true">
        spa
      </span>
      <p className="mt-space-md font-time-display text-time-display text-primary tabular-nums">404</p>
      <h1 className="mt-space-xs font-headline-lg-mobile text-headline-lg-mobile text-on-surface sm:font-headline-lg sm:text-headline-lg">
        Esta página no existe
      </h1>
      <p className="mt-space-sm max-w-md font-body-md text-body-md text-on-surface-variant">
        No encontramos <span className="break-all font-semibold text-on-surface">{pathname}</span>. Puede que el
        enlace esté mal escrito o que la página se haya movido.
      </p>
      <div className="mt-space-lg flex flex-col gap-space-sm sm:flex-row">
        <Link
          to={session ? '/hoy' : '/'}
          className="inline-flex min-h-14 items-center justify-center gap-space-sm rounded-lg bg-primary px-space-xl font-label-lg text-label-lg text-on-primary shadow-xs transition-colors hover:bg-primary-container"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            {session ? 'today' : 'home'}
          </span>
          {session ? 'Ir al plan de hoy' : 'Volver al inicio'}
        </Link>
        {!session && (
          <Link
            to="/login"
            className="inline-flex min-h-14 items-center justify-center rounded-lg px-space-lg font-label-lg text-label-lg text-primary transition-colors hover:bg-surface-container"
          >
            Iniciar sesión
          </Link>
        )}
      </div>
    </main>
  );
}

export default NotFoundPage;
