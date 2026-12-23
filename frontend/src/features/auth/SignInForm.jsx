import { useState } from 'react';
import Icon from '../../components/Icon.jsx';
import { request } from '../../services/api.js';

const emailPreference = 'amnikon-projects-remembered-email';

export default function SignInForm({ onSignedIn }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberedEmail] = useState(() => {
    try {
      return localStorage.getItem(emailPreference) || '';
    } catch {
      return '';
    }
  });

  async function signIn(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const email = fields.get('email').trim();
    setPending(true);
    setError('');
    try {
      await request('/auth/login', {
        method: 'POST',
        body: { email, password: fields.get('password') },
      });
      if (fields.has('rememberEmail')) {
        try {
          localStorage.setItem(emailPreference, email);
        } catch {
          // Sign-in also works with browser storage disabled.
        }
      }
      onSignedIn();
    } catch (failure) {
      setError(failure.message);
      setPending(false);
    }
  }

  return (
    <form className="sign-in-form" onSubmit={signIn}>
      <div className="sign-in-field">
        <label htmlFor="sign-in-email">Email address</label>
        <Icon name="mail" size={19} />
        <input
          id="sign-in-email"
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={rememberedEmail}
          maxLength={254}
          required
        />
      </div>
      <div className="sign-in-field sign-in-password">
        <label htmlFor="sign-in-password">Password</label>
        <Icon name="lock" size={19} />
        <input
          id="sign-in-password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          required
        />
        <button
          type="button"
          className="icon-button sign-in-reveal"
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          onClick={() => setShowPassword((visible) => !visible)}
        >
          <Icon name={showPassword ? 'eyeOff' : 'eye'} size={21} />
        </button>
      </div>
      <label className="sign-in-remember">
        <input
          type="checkbox"
          name="rememberEmail"
          defaultChecked={Boolean(rememberedEmail)}
          onChange={(event) => {
            if (event.target.checked) return;
            try {
              localStorage.removeItem(emailPreference);
            } catch {
              // Browser storage may be unavailable.
            }
          }}
        />
        Remember my email
      </label>
      {error && (
        <p className="access-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="button sign-in-submit" disabled={pending}>
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
