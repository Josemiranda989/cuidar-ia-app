import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Spinner from '../components/Spinner.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { supabaseConfigError } from '../lib/supabase.js';

const authErrorMessages = {
  email_address_invalid: 'Ingresá un correo electrónico válido.',
  email_exists: 'Ya existe una cuenta con ese correo.',
  email_not_confirmed: 'Confirmá tu correo electrónico antes de iniciar sesión.',
  invalid_credentials: 'El correo o la contraseña no son correctos.',
  over_email_send_rate_limit: 'Se enviaron demasiados correos. Esperá un momento e intentá de nuevo.',
  over_request_rate_limit: 'Hubo demasiados intentos. Esperá un momento e intentá de nuevo.',
  signup_disabled: 'El registro de nuevas cuentas está deshabilitado.',
  user_already_exists: 'Ya existe una cuenta con ese correo.',
  weak_password: 'La contraseña no cumple los requisitos. Elegí una más segura.',
};

function getAuthErrorMessage(error, mode) {
  return (
    authErrorMessages[error?.code] ??
    (mode === 'signup'
      ? 'No pudimos crear tu cuenta. Revisá los datos e intentá de nuevo.'
      : 'No pudimos iniciar sesión. Revisá los datos e intentá de nuevo.')
  );
}

function getDestination(pathname) {
  if (
    typeof pathname === 'string' &&
    pathname.startsWith('/') &&
    !pathname.startsWith('//') &&
    !pathname.includes('\\')
  ) {
    return pathname;
  }
  return '/medicaciones';
}

function LoginPage() {
  const { session, loading, signIn, signUp } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // La landing enlaza a /login?modo=registro para abrir directo el alta.
  const [mode, setMode] = useState(() => (searchParams.get('modo') === 'registro' ? 'signup' : 'login'));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');

  const destination = getDestination(location.state?.from?.pathname);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-surface px-gutter">
        <div role="status" className="flex items-center gap-space-sm text-on-surface-variant">
          <Spinner className="size-4 text-primary" />
          Verificando tu sesión…
        </div>
      </main>
    );
  }

  if (session) return <Navigate to={destination} replace />;

  const isSignup = mode === 'signup';

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setErrorMessage('');
    setNotice('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage('');
    setNotice('');

    try {
      const { data, error } = isSignup
        ? await signUp({ email: email.trim(), password })
        : await signIn({ email: email.trim(), password });

      if (error) {
        setErrorMessage(getAuthErrorMessage(error, mode));
        return;
      }

      if (isSignup && !data.session) {
        setNotice('Te enviamos un correo para confirmar tu cuenta. Revisá tu bandeja de entrada.');
        setPassword('');
        return;
      }

      navigate(destination, { replace: true });
    } catch (authError) {
      setErrorMessage(getAuthErrorMessage(authError, mode));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-gutter py-space-xl">
      <section className="w-full max-w-md rounded-xl bg-surface-container-lowest p-space-lg shadow-[0_4px_20px_-2px_rgba(15,23,42,0.06)] sm:p-space-xl">
        <header className="mb-space-xl flex flex-col items-center gap-space-sm text-center">
          <span className="material-symbols-outlined text-[32px] text-primary" aria-hidden="true">
            spa
          </span>
          <p className="font-headline-sm text-headline-sm text-primary">CuidAR</p>
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface sm:font-headline-lg sm:text-headline-lg">
            {isSignup ? 'Creá tu cuenta' : 'Qué bueno verte'}
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            {isSignup
              ? 'Registrate para cuidar tus rutinas y las de tu familia.'
              : 'Ingresá para continuar con el cuidado de tu familia.'}
          </p>
        </header>

        <div className="mb-space-lg grid grid-cols-2 gap-space-xs rounded-lg bg-surface-container-low p-space-xs">
          <button
            type="button"
            aria-pressed={!isSignup}
            onClick={() => handleModeChange('login')}
            className={`min-h-12 rounded-md px-space-sm font-label-md text-label-md transition-colors ${
              isSignup ? 'text-on-surface-variant hover:bg-surface-container' : 'bg-surface-container-lowest text-primary shadow-xs'
            }`}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            aria-pressed={isSignup}
            onClick={() => handleModeChange('signup')}
            className={`min-h-12 rounded-md px-space-sm font-label-md text-label-md transition-colors ${
              isSignup ? 'bg-surface-container-lowest text-primary shadow-xs' : 'text-on-surface-variant hover:bg-surface-container'
            }`}
          >
            Crear cuenta
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-space-md">
          {supabaseConfigError && (
            <p
              role="alert"
              className="rounded-lg bg-error-container px-space-md py-space-sm font-body-sm text-body-sm text-on-error-container"
            >
              {supabaseConfigError}
            </p>
          )}
          <div className="flex flex-col gap-space-xs">
            <label htmlFor="auth-email" className="font-label-md text-label-md text-on-surface">
              Correo electrónico
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-13 w-full rounded-lg border-[1.5px] border-outline-variant bg-surface-container-lowest px-space-md font-body-md text-body-md text-on-surface placeholder:text-outline transition-colors focus:border-primary-container focus:outline-none focus:ring-4 focus:ring-primary-container/20"
            />
          </div>

          <div className="flex flex-col gap-space-xs">
            <label htmlFor="auth-password" className="font-label-md text-label-md text-on-surface">
              Contraseña
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-13 w-full rounded-lg border-[1.5px] border-outline-variant bg-surface-container-lowest px-space-md font-body-md text-body-md text-on-surface placeholder:text-outline transition-colors focus:border-primary-container focus:outline-none focus:ring-4 focus:ring-primary-container/20"
            />
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-lg bg-error-container px-space-md py-space-sm font-body-sm text-body-sm text-on-error-container"
            >
              {errorMessage}
            </p>
          )}
          {notice && (
            <p
              role="status"
              className="rounded-lg bg-secondary-fixed/40 px-space-md py-space-sm font-body-sm text-body-sm text-on-secondary-fixed-variant"
            >
              {notice}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || Boolean(supabaseConfigError)}
            className="mt-space-xs inline-flex min-h-14 w-full items-center justify-center gap-space-sm rounded-lg bg-primary px-space-xl font-label-lg text-label-lg text-on-primary shadow-xs transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && <Spinner className="size-4" />}
            {submitting
              ? 'Un momento…'
              : isSignup
                ? 'Crear cuenta'
                : 'Iniciar sesión'}
          </button>
        </form>

        <p className="mt-space-lg text-center">
          <Link
            to="/"
            className="inline-flex min-h-12 items-center gap-space-xs rounded-lg px-space-md font-label-md text-label-md text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            Volver al inicio
          </Link>
        </p>
      </section>
    </main>
  );
}

export default LoginPage;
