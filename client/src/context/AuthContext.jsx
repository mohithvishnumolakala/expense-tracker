import { createContext, useContext, useEffect, useState } from 'react';
import { TOKEN_KEY, setUnauthorizedHandler } from '../api/client.js';
import * as authApi from '../api/authApi.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Only need to wait if there is a stored token to verify.
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    authApi
      .getMe()
      .then((data) => setUser(data.user))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  function saveSession({ token, user }) {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(user);
  }

  async function login(email, password) {
    saveSession(await authApi.login(email, password));
  }

  async function register(name, email, password) {
    saveSession(await authApi.register(name, email, password));
  }

  async function updateCurrency(currency) {
    const data = await authApi.updateCurrency(currency);
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }

  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateCurrency }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside an AuthProvider');
  return context;
}
