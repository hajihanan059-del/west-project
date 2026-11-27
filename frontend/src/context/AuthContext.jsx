import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return undefined;
    }
    let ignore = false;
    api('/auth/me')
      .then((data) => {
        if (!ignore) setUser(data.user);
      })
      .catch(() => {
        localStorage.removeItem('token');
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      async login(body) {
        const data = await api('/auth/login', { method: 'POST', body });
        localStorage.setItem('token', data.token);
        setUser(data.user);
        return data.user;
      },
      async register(body) {
        const data = await api('/auth/register', { method: 'POST', body });
        localStorage.setItem('token', data.token);
        setUser(data.user);
        return data.user;
      },
      logout() {
        localStorage.removeItem('token');
        setUser(null);
      },
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
