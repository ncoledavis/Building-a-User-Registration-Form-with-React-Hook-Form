import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import type { SubmitHandler } from 'react-hook-form';
import { saveUser, findUserByEmail } from './store';
import type { View, Role } from './store';

// ─── Types ────────────────────────────────────────────────────────────────────

interface RegistrationFields {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: Role | '';
  terms: boolean;
}

interface Props {
  onNavigate: (view: View) => void;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const DRAFT_KEY = 'registration_draft';

/**
 * Stricter email regex:
 * - Local part: alphanumeric + allowed special chars, no leading/trailing/consecutive dots
 * - Domain: valid hostname segments
 * - TLD: 2–10 alpha characters only (blocks numeric TLDs and obvious junk)
 */
const EMAIL_REGEX =
  /^[a-zA-Z0-9](?:[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]*[a-zA-Z0-9])?@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,10}$/;

/**
 * Disposable / throwaway email domains commonly used for spam.
 * Checked against the domain portion of the submitted address.
 */
const BLOCKED_DOMAINS = new Set([
  'mailinator.com',
  'guerrillamail.com',
  'guerrillamail.net',
  'guerrillamail.org',
  'guerrillamail.biz',
  'guerrillamail.de',
  'guerrillamailblock.com',
  'tempmail.com',
  'temp-mail.org',
  'throwam.com',
  'throwaway.email',
  'trashmail.com',
  'trashmail.me',
  'trashmail.net',
  'trashmail.at',
  'trashmail.io',
  'yopmail.com',
  'yopmail.fr',
  'cool.fr.nf',
  'jetable.fr.nf',
  'nospam.ze.tc',
  'nomail.xl.cx',
  'mega.zik.dj',
  'speed.1s.fr',
  'courriel.fr.nf',
  'moncourrier.fr.nf',
  'monemail.fr.nf',
  'monmail.fr.nf',
  'sharklasers.com',
  'guerrillamailblock.com',
  'grr.la',
  'guerrillamail.info',
  'spam4.me',
  'maildrop.cc',
  'dispostable.com',
  'fakeinbox.com',
  'mailnull.com',
  'spamgourmet.com',
  'spamgourmet.net',
  'spamgourmet.org',
  'spamspot.com',
  'spamthis.co.uk',
  'spamtroll.net',
  'discard.email',
  'discardmail.com',
  'discardmail.de',
  'spamhereplease.com',
  'mailexpire.com',
  'mailfreeonline.com',
  'mailguard.me',
  'mailhazard.com',
  'mailhazard.us',
  'mailimate.com',
  'mailin8r.com',
  'mailinater.com',
  'mailinator2.com',
  'mailincubator.com',
  'mailismagic.com',
  'mailme.lv',
  'mailme24.com',
  'mailmetrash.com',
  'mailmoat.com',
  'mailnew.com',
  'mailnull.com',
  'mailsac.com',
  'mailscrap.com',
  'mailshell.com',
  'mailsiphon.com',
  'mailslite.com',
  'mailtemp.info',
  'mailtome.de',
  'mailtothis.com',
  'mailtrash.net',
  'mailtv.net',
  'mailtv.tv',
  'mailzilla.com',
  'mailzilla.org',
  'spamgob.com',
  'tempr.email',
  'discard.email',
  'spamgob.com',
  'getairmail.com',
  'filzmail.com',
  'throwam.com',
  'tempemail.net',
  'tempinbox.com',
  'tempinbox.co.uk',
  'tempomail.fr',
  'temporarily.de',
  'temporarioemail.com.br',
  'temporaryemail.net',
  'temporaryemail.us',
  'temporaryforwarding.com',
  'temporaryinbox.com',
  'temporarymailaddress.com',
  'tempsky.com',
  'tempthe.net',
  'tempymail.com',
  'thankyou2010.com',
  'thisisnotmyrealemail.com',
  'throwam.com',
  'throwam.net',
  'throwam.org',
]);

/** Extract the domain from an email string, lowercased. */
function getEmailDomain(email: string): string {
  return email.split('@')[1]?.toLowerCase() ?? '';
}

/** Returns true if the local part has consecutive dots or starts/ends with a dot. */
function hasInvalidDots(email: string): boolean {
  const local = email.split('@')[0] ?? '';
  return local.startsWith('.') || local.endsWith('.') || local.includes('..');
}

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

// ─── Simulated API call ───────────────────────────────────────────────────────

function simulateApiSubmit(_data: RegistrationFields): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 2000));
}

// ─── Component ────────────────────────────────────────────────────────────────

export function RegistrationForm({ onNavigate }: Props) {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationFields>({
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: '',
      terms: false,
    },
  });

  // Auto-focus Full Name on mount
  useEffect(() => {
    setFocus('fullName');
  }, [setFocus]);

  // Flag that blocks the draft effect from re-writing after a successful submit
  const skipDraftRef = useRef(false);

  // Draft caching — sync watched values to localStorage
  const watchedValues = watch();
  useEffect(() => {
    // Don't re-write the draft immediately after a successful submission reset
    if (skipDraftRef.current) return;
    // Exclude the password fields from the draft for security
    const { password: _p, confirmPassword: _cp, ...safeDraft } = watchedValues;
    localStorage.setItem(DRAFT_KEY, JSON.stringify(safeDraft));
  }, [watchedValues]);

  // Submission handler
  const onSubmit: SubmitHandler<RegistrationFields> = async (data) => {
    await simulateApiSubmit(data);

    // Persist the new user
    saveUser({
      id: crypto.randomUUID(),
      fullName: data.fullName,
      email: data.email,
      password: data.password,
      role: data.role as Role,
      registeredAt: new Date().toISOString(),
    });

    // Block the draft watcher from re-writing the key during the reset flush
    skipDraftRef.current = true;
    reset();
    localStorage.removeItem(DRAFT_KEY);

    // Navigate after the current render cycle so the reset is visible
    setTimeout(() => {
      skipDraftRef.current = false;
      onNavigate('login');
    }, 0);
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
            Join a warm<br />community.
          </h2>
          <p className="auth-panel__sub">
            Create your account in seconds and connect with developers, designers, and PMs.
          </p>
        </div>

        <div />
      </aside>

      {/* ── Right form panel ── */}
      <div className="auth-form-panel">
        <div className="auth-form-inner">
          <header className="card__header">
            <p className="card__eyebrow">Get started</p>
            <h1 className="card__title">Create your account</h1>
            <p className="card__subtitle">Fill in the details below — takes under a minute.</p>
          </header>

        <form
          className="form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          aria-label="User registration form"
        >
          {/* ── Full Name ── */}
          <div className="field">
            <label htmlFor="fullName" className="field__label">
              Full Name <span aria-hidden="true" className="field__required">*</span>
            </label>
            <input
              id="fullName"
              type="text"
              className={`field__input ${errors.fullName ? 'field__input--error' : ''}`}
              placeholder="Jane Doe"
              autoComplete="name"
              aria-describedby={errors.fullName ? 'fullName-error' : undefined}
              aria-invalid={!!errors.fullName}
              {...register('fullName', {
                required: 'Full name is required.',
                minLength: {
                  value: 3,
                  message: 'Full name must be at least 3 characters.',
                },
              })}
            />
            {errors.fullName && (
              <p id="fullName-error" role="alert" className="field__error">
                {errors.fullName.message}
              </p>
            )}
          </div>

          {/* ── Email Address ── */}
          <div className="field">
            <label htmlFor="email" className="field__label">
              Email Address <span aria-hidden="true" className="field__required">*</span>
            </label>
            <input
              id="email"
              type="email"
              className={`field__input ${errors.email ? 'field__input--error' : ''}`}
              placeholder="jane@example.com"
              autoComplete="email"
              aria-describedby={errors.email ? 'email-error' : undefined}
              aria-invalid={!!errors.email}
              {...register('email', {
                required: 'Email address is required.',
                pattern: {
                  value: EMAIL_REGEX,
                  message: 'Please enter a valid email address.',
                },
                validate: {
                  noBadDots: (v) =>
                    !hasInvalidDots(v) || 'Email address format is invalid.',
                  noDisposable: (v) =>
                    !BLOCKED_DOMAINS.has(getEmailDomain(v)) ||
                    'Disposable email addresses are not allowed.',
                  noDuplicate: (v) =>
                    !findUserByEmail(v) ||
                    'An account with this email already exists.',
                },
              })}
            />
            {errors.email && (
              <p id="email-error" role="alert" className="field__error">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* ── Password ── */}
          <div className="field">
            <label htmlFor="password" className="field__label">
              Password <span aria-hidden="true" className="field__required">*</span>
            </label>
            <input
              id="password"
              type="password"
              className={`field__input ${errors.password ? 'field__input--error' : ''}`}
              placeholder="Min. 8 chars, upper, lower & number"
              autoComplete="new-password"
              aria-describedby={errors.password ? 'password-error' : 'password-hint'}
              aria-invalid={!!errors.password}
              {...register('password', {
                required: 'Password is required.',
                pattern: {
                  value: PASSWORD_REGEX,
                  message:
                    'Must be 8+ characters with at least one uppercase letter, one lowercase letter, and one number.',
                },
              })}
            />
            <p id="password-hint" className="field__hint">
              8+ characters · uppercase · lowercase · number
            </p>
            {errors.password && (
              <p id="password-error" role="alert" className="field__error">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* ── Confirm Password ── */}
          <div className="field">
            <label htmlFor="confirmPassword" className="field__label">
              Confirm Password <span aria-hidden="true" className="field__required">*</span>
            </label>
            <input
              id="confirmPassword"
              type="password"
              className={`field__input ${errors.confirmPassword ? 'field__input--error' : ''}`}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
              aria-invalid={!!errors.confirmPassword}
              {...register('confirmPassword', {
                required: 'Please confirm your password.',
                validate: (value) =>
                  value === watch('password') || 'Passwords do not match.',
              })}
            />
            {errors.confirmPassword && (
              <p id="confirmPassword-error" role="alert" className="field__error">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          {/* ── Role / Account Type ── */}
          <div className="field">
            <label htmlFor="role" className="field__label">
              Role / Account Type <span aria-hidden="true" className="field__required">*</span>
            </label>
            <select
              id="role"
              className={`field__select ${errors.role ? 'field__input--error' : ''}`}
              aria-describedby={errors.role ? 'role-error' : undefined}
              aria-invalid={!!errors.role}
              {...register('role', {
                required: 'Please select a role.',
                validate: (value) => value !== '' || 'Please select a valid role.',
              })}
            >
              <option value="">Select a role…</option>
              <option value="developer">Developer</option>
              <option value="designer">Designer</option>
              <option value="product_manager">Product Manager</option>
            </select>
            {errors.role && (
              <p id="role-error" role="alert" className="field__error">
                {errors.role.message}
              </p>
            )}
          </div>

          {/* ── Terms & Conditions ── */}
          <div className="field field--checkbox">
            <input
              id="terms"
              type="checkbox"
              className="field__checkbox"
              aria-describedby={errors.terms ? 'terms-error' : undefined}
              aria-invalid={!!errors.terms}
              {...register('terms', {
                validate: (value) =>
                  value === true || 'You must accept the Terms & Conditions.',
              })}
            />
            <label htmlFor="terms" className="field__label field__label--inline">
              I agree to the{' '}
              <button
                type="button"
                className="link-btn"
                onClick={() => onNavigate('terms')}
              >
                Terms &amp; Conditions
              </button>{' '}
              <span aria-hidden="true" className="field__required">*</span>
            </label>
            {errors.terms && (
              <p id="terms-error" role="alert" className="field__error field__error--checkbox">
                {errors.terms.message}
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
                Registering…
              </>
            ) : (
              'Create Account'
            )}
          </button>

          {/* ── Login link ── */}
          <p className="form__footer">
            Already have an account?{' '}
            <button
              type="button"
              className="link-btn"
              onClick={() => onNavigate('login')}
            >
              Sign in
            </button>
          </p>
        </form>
        </div>
      </div>
    </div>
  );
}
