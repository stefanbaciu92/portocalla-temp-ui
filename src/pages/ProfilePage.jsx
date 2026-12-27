import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useSubmit } from '../useSubmit.js';

// The API has the same rules: "always" fields can be changed at any time, the
// others only filled in while they are empty.
const FIELDS = [
  { name: 'email', label: 'Email' },
  { name: 'first_name', label: 'First name', maxLength: 20, autoComplete: 'given-name' },
  { name: 'last_name', label: 'Last name', maxLength: 20, autoComplete: 'family-name' },
  { name: 'phone_number', label: 'Phone number', maxLength: 20, autoComplete: 'tel', always: true },
  { name: 'address', label: 'Address', maxLength: 500, autoComplete: 'street-address', always: true },
];

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const { busy, error, submit } = useSubmit();
  const [saved, setSaved] = useState(false);

  const missing = FIELDS.filter((field) => !user[field.name]);

  function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    // Locked fields are disabled, so the form leaves them out
    const changes = {};
    for (const [name, value] of form) {
      const text = value.trim();
      if (text && text !== user[name]) changes[name] = text;
    }
    setSaved(false);
    submit(async () => {
      if (Object.keys(changes).length) setUser(await api.patch('/api/auth/me', changes));
      setSaved(true);
    });
  }

  return (
    <section className="card narrow">
      <h1>Profile</h1>
      <p>
        {missing.length
          ? `Still missing: ${missing.map((field) => field.label.toLowerCase()).join(', ')}.`
          : 'Your profile is complete.'}
      </p>
      <form className="form" onSubmit={handleSubmit} onChange={() => setSaved(false)}>
        {FIELDS.map(({ name, label, always, ...input }) => {
          const filled = Boolean(user[name]);
          return (
            <label key={name}>
              <span>
                {label} {!filled && <span className="badge">Missing</span>}
              </span>
              <input
                {...input}
                name={name}
                defaultValue={user[name] ?? ''}
                disabled={filled && !always}
                // A phone number or address can be changed, but not emptied
                required={filled && always}
              />
            </label>
          );
        })}
        <small>Your name can't be changed once it is saved.</small>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {saved && <p role="status">Saved.</p>}
        <button className="primary" disabled={busy}>
          Save
        </button>
      </form>
    </section>
  );
}
