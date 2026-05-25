import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/axios';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const u = localStorage.getItem('ld_user');
    return u ? JSON.parse(u) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ld_token');
    if (token) {
      API.get('/auth/me')
        .then(res => {
          const u = res.data.data;
          setUser(u);
          localStorage.setItem('ld_user', JSON.stringify(u));
        })
        .catch(() => { localStorage.removeItem('ld_token'); localStorage.removeItem('ld_user'); setUser(null); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password });
    const { token, user: u } = res.data.data;
    localStorage.setItem('ld_token', token);
    localStorage.setItem('ld_user', JSON.stringify(u));
    setUser(u);
    return u;
  };

  const register = async (data) => {
    const res = await API.post('/auth/register', data);
    const { token, user: u } = res.data.data;
    localStorage.setItem('ld_token', token);
    localStorage.setItem('ld_user', JSON.stringify(u));
    setUser(u);
    return u;
  };

  const logout = () => {
    API.post('/auth/logout').catch(() => {});
    localStorage.removeItem('ld_token');
    localStorage.removeItem('ld_user');
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const res = await API.get('/auth/me');
      const u = res.data.data;
      setUser(u);
      localStorage.setItem('ld_user', JSON.stringify(u));
    } catch {}
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser, isAdmin: user?.role === 'admin', isDonor: user?.role === 'donor' }}>
      {children}
    </AuthContext.Provider>
  );
}
