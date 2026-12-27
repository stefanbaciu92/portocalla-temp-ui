import { createContext, useContext, useEffect, useState } from 'react';
import { Navigate } from 'react-router';
import { api, clearToken, saveToken } from './api.js';

const GUEST = { role: 'guest' };
const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  // null until the API has said who we are
  const [user, setUser] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    api
      .get('/api/auth/me', controller.signal)
      .then(setUser)
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.error('Could not load the user:', error);
        setUser(GUEST);
      });

    const becomeGuest = () => setUser(GUEST);
    window.addEventListener('login-expired', becomeGuest);
    return () => {
      controller.abort();
      window.removeEventListener('login-expired', becomeGuest);
    };
  }, []);

  // For the { token, user } that login and sign-up return
  function startSession(session) {
    saveToken(session.token);
    setUser(session.user);
  }

  function logOut() {
    clearToken();
    setUser(GUEST);
  }

  return <AuthContext value={{ user, setUser, startSession, logOut }}>{children}</AuthContext>;
}

// Shows a page only to one role. The API enforces this too.
export function RequireRole({ role, children }) {
  const { user } = useAuth();
  if (!user) return <p>Loading…</p>;
  if (user.role === role) return children;
  return <Navigate to={user.role === 'guest' ? '/login' : '/'} replace />;
}
