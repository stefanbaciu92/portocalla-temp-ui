import { useState } from 'react';
import { Navigate } from 'react-router';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useSubmit } from '../useSubmit.js';

export default function LoginPage() {
  const { user, startSession } = useAuth();
  const [signingUp, setSigningUp] = useState(false);
  const { busy, error, submit, clearError } = useSubmit();

  if (!user) return <p>Loading…</p>;
  if (user.role !== 'guest') return <Navigate to="/" replace />;

  function choose(value) {
    setSigningUp(value);
    clearError();
  }

  function handleSubmit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    // The API wants optional fields left out, not empty
    const body = Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== ''));
    submit(async () => {
      startSession(await api.post(signingUp ? '/api/auth/register' : '/api/auth/login', body));
    });
  }

  return (
    <section className="card narrow">
      <div className="toggle">
        <button type="button" aria-pressed={!signingUp} onClick={() => choose(false)}>
          Login
        </button>
        <button type="button" aria-pressed={signingUp} onClick={() => choose(true)}>
          Sign up
        </button>
      </div>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" maxLength={255} required />
        </label>
        <label>
          Password
          <input
            key={signingUp ? 'new' : 'current'}
            name="password"
            type="password"
            autoComplete={signingUp ? 'new-password' : 'current-password'}
            minLength={signingUp ? 8 : undefined}
            required
          />
          {signingUp && <small>At least 8 characters</small>}
        </label>
        {signingUp && (
          <>
            <label>
              First name (optional)
              <input name="first_name" autoComplete="given-name" maxLength={20} />
            </label>
            <label>
              Last name (optional)
              <input name="last_name" autoComplete="family-name" maxLength={20} />
            </label>
            <label>
              Phone number (optional)
              <input name="phone_number" type="tel" autoComplete="tel" maxLength={20} />
            </label>
          </>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="primary" disabled={busy}>
          {signingUp ? 'Sign up' : 'Login'}
        </button>
      </form>
    </section>
  );
}
