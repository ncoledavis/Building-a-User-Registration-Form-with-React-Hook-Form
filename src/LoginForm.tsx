import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import type { SubmitHandler } from 'react-hook-form';
import { findUserByEmail, setSession } from './store';
import type { View } from './store';

interface LoginFields {
  email: string;
  password: string;
}

interface Props {
  onNavigate: (view: View) => void;
}

export function LoginForm({ onNavigate }: Props) {
  const {
    register,
    handleSubmit,
    setFocus,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFields>({
    defaultValues: { email: '', password: '' },
  });

  useEffect(() => {
    setFocus('email');
  }, [setFocus]);

  const onSubmit: SubmitHandler<LoginFields> = async ({ email, password }) => {
    await new Promise((r) => setTimeout(r, 800));
    const user = findUserByEmail(email);
    if (!user || user.password !== password) {
      setError('root', { message: 'Invalid email or password. Please try again.' });
      return;
    }
    setSession(user);
    onNavigate('dashboard');
  };

  return (
    <div className="auth-layout">
      {/* ── Left decorative panel ── */}
      <aside className="auth-panel" aria-hidden="true">
        <div className="auth-panel__brand">
          <div className="auth-panel__logo">W</div>
          <span className="auth-panel__app-name">Warmly</span>
        </div>

        <div className="auth-panel__content">
          <h2 className="auth-panel__headline">
            Good to see<br />you again.
          </h2>
          <p className="auth-panel__sub">
            Sign in and pick up right where you left off. Your team is waiting.
          </p>
        </div>

        <div />
      </aside>

      {/* ── Right form panel ── */}
      <div className="auth-form-panel">
        <div className="auth-form-inner">
          <header className="card__header">
            <p className="card__eyebrow">Welcome back</p>
            <h1 className="card__title">Sign in to your account</h1>
            <p className="card__subtitle">Enter your credentials to continue.</p>
          </header>

          <form
            className="form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            aria-label="Login form"
          >
            {errors.root && (
              <div role="alert" className="form__alert form__alert--error">
                {errors.root.message}
              </div>
            )}

            {/* ── Email ── */}
            <div className="field">
              <label htmlFor="login-email" className="field__label">
                Email Address <span aria-hidden="true" className="field__required">*</span>
              </label>
              <input
                id="login-email"
                type="email"
                className={`field__input ${errors.email ? 'field__input--error' : ''}`}
                placeholder="jane@example.com"
                autoComplete="email"
                aria-describedby={errors.email ? 'login-email-error' : undefined}
                aria-invalid={!!errors.email}
                {...register('email', { required: 'Email is required.' })}
              />
              {errors.email && (
                <p id="login-email-error" role="alert" className="field__error">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* ── Password ── */}
            <div className="field">
              <label htmlFor="login-password" className="field__label">
                Password <span aria-hidden="true" className="field__required">*</span>
              </label>
              <input
                id="login-password"
                type="password"
                className={`field__input ${errors.password ? 'field__input--error' : ''}`}
                placeholder="Your password"
                autoComplete="current-password"
                aria-describedby={errors.password ? 'login-password-error' : undefined}
                aria-invalid={!!errors.password}
                {...register('password', { required: 'Password is required.' })}
              />
              {errors.password && (
                <p id="login-password-error" role="alert" className="field__error">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* ── Submit ── */}
            <button
              type="submit"
              className={`btn btn--primary ${isSubmitting ? 'btn--loading' : ''}`}
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="btn__spinner" aria-hidden="true" />
                  Signing in…
                </>
              ) : (
                'Sign In →'
              )}
            </button>

            <p className="form__footer">
              Don&apos;t have an account?{' '}
              <button
                type="button"
                className="link-btn"
                onClick={() => onNavigate('register')}
              >
                Create one free
              </button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
