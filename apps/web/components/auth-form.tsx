'use client';

import { useId, useState, type FormEvent, type InputHTMLAttributes } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import {
  PASSWORD_POLICY_HINT,
  actionResponseSchema,
  authCredentialsSchema,
  emailActionSchema,
  resetPasswordSchema,
  signupInputSchema,
} from '@prospectai/validation';
import { Button, StatePanel } from './design-system';
import { ApiClientError, webApiRequest } from '../lib/web-api';

type AuthPage = 'signup' | 'login' | 'verify-email' | 'forgot-password' | 'reset-password';
type FieldName = 'name' | 'email' | 'password' | 'confirmPassword';
type FieldErrors = Partial<Record<FieldName, string>>;
type SubmitState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'success'; message: string }
  | { status: 'error'; message: string };

const endpoints: Record<AuthPage, string> = {
  signup: '/auth/signup',
  login: '/auth/login',
  'verify-email': '/auth/verify-email',
  'forgot-password': '/auth/forgot-password',
  'reset-password': '/auth/reset-password',
};

const submitLabels: Record<AuthPage, string> = {
  signup: 'Create account',
  login: 'Sign in',
  'verify-email': 'Verify email',
  'forgot-password': 'Send reset link',
  'reset-password': 'Update password',
};

const emailError = 'Enter a valid email address.';
const mismatchError = 'Passwords don’t match.';

function AuthField({
  label,
  error,
  hintId,
  ...props
}: {
  label: string;
  error?: string | undefined;
  hintId?: string | undefined;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'children'>) {
  const id = useId();
  const errorId = `${id}-error`;
  const describedBy = [hintId, error ? errorId : undefined].filter(Boolean).join(' ') || undefined;
  return (
    <div className="auth-field">
      <label className="auth-label" htmlFor={id}>
        {label}
      </label>
      <input
        {...props}
        id={id}
        className="auth-input"
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
      />
      {error && (
        <p className="auth-field-error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}

function PasswordField({
  label,
  error,
  invalid,
  hintId,
  ...props
}: {
  label: string;
  error?: string | undefined;
  invalid?: boolean;
  hintId?: string | undefined;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'children' | 'type'>) {
  const id = useId();
  const errorId = `${id}-error`;
  const [visible, setVisible] = useState(false);
  const describedBy = [hintId, error ? errorId : undefined].filter(Boolean).join(' ') || undefined;
  return (
    <div className="auth-field">
      <label className="auth-label" htmlFor={id}>
        {label}
      </label>
      <div className="auth-password">
        <input
          {...props}
          id={id}
          type={visible ? 'text' : 'password'}
          className="auth-input"
          aria-invalid={error || invalid ? true : undefined}
          aria-describedby={describedBy}
        />
        <button
          type="button"
          className="auth-password-toggle"
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-controls={id}
          aria-pressed={visible}
          onClick={() => setVisible((value) => !value)}
        >
          {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </button>
      </div>
      {error && (
        <p className="auth-field-error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}

function withReturnTo(path: string, returnTo?: string | undefined) {
  return returnTo ? `${path}?returnTo=${encodeURIComponent(returnTo)}` : path;
}

export function AuthForm({
  page,
  token,
  returnTo,
}: {
  page: AuthPage;
  token?: string | undefined;
  returnTo?: string | undefined;
}) {
  const [state, setState] = useState<SubmitState>({ status: 'idle' });
  const [errors, setErrors] = useState<FieldErrors>({});
  const hintId = useId();
  const choosesPassword = page === 'signup' || page === 'reset-password';

  function validate(values: FormData): { body?: unknown; errors: FieldErrors } {
    const read = (name: string) => String(values.get(name) ?? '');
    const email = read('email');
    const password = read('password');
    const next: FieldErrors = {};

    if (page === 'verify-email') {
      const input = resetPasswordSchema.pick({ token: true }).safeParse({ token });
      return input.success ? { body: input.data, errors: next } : { errors: next };
    }
    if (page === 'forgot-password') {
      const input = emailActionSchema.safeParse({ email });
      return input.success ? { body: input.data, errors: next } : { errors: { email: emailError } };
    }
    if (page === 'login') {
      const input = authCredentialsSchema.safeParse({ email, password });
      if (input.success) return { body: input.data, errors: next };
      for (const issue of input.error.issues) {
        if (issue.path[0] === 'email') next.email = emailError;
        if (issue.path[0] === 'password')
          next.password = password
            ? 'Passwords have at least 8 characters.'
            : 'Enter your password.';
      }
      return { errors: next };
    }

    const input =
      page === 'signup'
        ? signupInputSchema.safeParse({ name: read('name'), email, password })
        : resetPasswordSchema.safeParse({ token, password });
    if (!input.success) {
      for (const issue of input.error.issues) {
        if (issue.path[0] === 'name') next.name = 'Keep your name under 200 characters.';
        if (issue.path[0] === 'email') next.email = emailError;
        // The policy hint under the password fields turns red instead of repeating itself.
        if (issue.path[0] === 'password') next.password = '';
      }
    }
    if (password !== read('confirmPassword')) next.confirmPassword = mismatchError;
    if (!input.success || Object.keys(next).length) return { errors: next };
    return { body: input.data, errors: next };
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.status === 'submitting') return;
    const { body, errors: nextErrors } = validate(new FormData(event.currentTarget));
    setErrors(nextErrors);
    if (body === undefined) {
      setState({ status: 'error', message: 'Check the highlighted fields and try again.' });
      return;
    }
    setState({ status: 'submitting' });
    try {
      const response = await webApiRequest(endpoints[page], actionResponseSchema, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      setState({ status: 'success', message: response.data.message });
      const destination =
        returnTo?.startsWith('/extension/connect?request=') ||
        returnTo === '/admin' ||
        // Workspace pages only, so a crafted link cannot send a fresh session anywhere else.
        (returnTo !== undefined && /^\/app(?:\/[A-Za-z0-9/_-]*)?$/.test(returnTo))
          ? returnTo
          : response.data.next;
      if (destination?.startsWith('/')) window.location.assign(destination);
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.kind === 'unauthorized'
            ? 'The email or password was not accepted.'
            : error.message
          : 'The request could not be completed.';
      setState({ status: 'error', message });
    }
  }

  function clearError(event: FormEvent<HTMLFormElement>) {
    const name = (event.target as HTMLInputElement).name as FieldName;
    if (!(name in errors) && !(name === 'password' && 'confirmPassword' in errors)) return;
    setErrors((current) => {
      const next = { ...current };
      delete next[name];
      // Editing either password field re-opens the match check for both.
      if (name === 'password') delete next.confirmPassword;
      return next;
    });
  }

  if (page === 'verify-email' && !token)
    return (
      <StatePanel title="Verification link required">
        Open the complete verification link from your email.
      </StatePanel>
    );
  if (page === 'reset-password' && !token)
    return (
      <StatePanel title="Reset link required">
        Open the complete password reset link from your email.
      </StatePanel>
    );

  const passwordInvalid = 'password' in errors;

  return (
    <form
      className="auth-form"
      onSubmit={(event) => void submit(event)}
      onInput={clearError}
      noValidate
    >
      {page === 'signup' && (
        <AuthField
          label="Your name"
          name="name"
          type="text"
          autoComplete="name"
          maxLength={200}
          error={errors.name}
        />
      )}
      {!['verify-email', 'reset-password'].includes(page) && (
        <AuthField
          label={page === 'signup' ? 'Email address' : 'Email'}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          error={errors.email}
        />
      )}
      {page === 'login' && (
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          required
          error={errors.password}
        />
      )}
      {choosesPassword && (
        <div className="auth-password-group">
          <div className="auth-password-row">
            <PasswordField
              label={page === 'reset-password' ? 'New password' : 'Password'}
              name="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
              invalid={passwordInvalid}
              hintId={hintId}
            />
            <PasswordField
              label="Confirm password"
              name="confirmPassword"
              autoComplete="new-password"
              maxLength={128}
              required
              error={errors.confirmPassword}
            />
          </div>
          <p className={`auth-hint${passwordInvalid ? ' is-error' : ''}`} id={hintId}>
            {PASSWORD_POLICY_HINT}
          </p>
        </div>
      )}
      {state.status === 'error' && (
        <p className="form-message form-message-error" role="alert">
          {state.message}
        </p>
      )}
      {state.status === 'success' && (
        <p className="form-message" role="status">
          {state.message}
        </p>
      )}
      <Button
        className="auth-submit-button"
        type="submit"
        disabled={state.status === 'submitting'}
        aria-busy={state.status === 'submitting' || undefined}
      >
        {state.status === 'submitting' ? 'Working…' : submitLabels[page]}
      </Button>
      {page === 'signup' && (
        <>
          <p className="auth-legal">
            By creating an account you agree to the <a href="/terms">Terms</a> and{' '}
            <a href="/privacy">Privacy Policy</a>.
          </p>
          <p className="auth-switch">
            Already have an account? <a href={withReturnTo('/login', returnTo)}>Sign in</a>
          </p>
        </>
      )}
      {page === 'login' && (
        <div className="auth-switch auth-switch-split">
          <a href="/forgot-password">Forgot your password?</a>
          <span>
            New to ProspectAI? <a href={withReturnTo('/signup', returnTo)}>Create an account</a>
          </span>
        </div>
      )}
    </form>
  );
}
