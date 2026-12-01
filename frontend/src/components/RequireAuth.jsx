import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { supabaseConfigError } from '../lib/supabase.js';
import Spinner from './Spinner.jsx';

function RequireAuth() {
  const { session, loading, error } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-surface px-gutter">
        <div
          role="status"
          className="flex items-center gap-space-sm rounded-xl bg-surface-container-low p-space-lg font-body-md text-body-md text-on-surface-variant"
        >
          <Spinner className="size-4 text-primary" />
          Verificando tu sesión…
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-surface px-gutter">
        <p
          role="alert"
          className="max-w-md rounded-xl bg-error-container p-space-lg font-body-md text-body-md text-on-error-container"
        >
          {supabaseConfigError ??
            'No pudimos verificar tu sesión. Recargá la página e intentá de nuevo.'}
        </p>
      </main>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export default RequireAuth;
