/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useContext, useEffect } from 'react';
import { auth } from '../api/client';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const normalizeUser = (userData) => ({
  ...userData,
  id: userData.id || userData._id,
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    if (token) {
      checkAuth();
    } else {
      setLoading(false);
    }
  }, [token]);

  const checkAuth = async () => {
    try {
      const response = await auth.getMe();
      setUser(normalizeUser(response.data.user));
    } catch {
      localStorage.removeItem('token');
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  const signup = async (name, email, password) => {
    const response = await auth.signup({ name, email, password });
    localStorage.setItem('token', response.data.token);
    setToken(response.data.token);
    setUser(normalizeUser(response.data.user));
  };

  const login = async (email, password) => {
    const response = await auth.login({ email, password });
    localStorage.setItem('token', response.data.token);
    setToken(response.data.token);
    setUser(normalizeUser(response.data.user));
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, token, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
