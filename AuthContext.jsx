import { createContext, useContext, useMemo, useState } from 'react';
import { authApi } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('careerAssistantToken'));
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('careerAssistantUser');
    return stored ? JSON.parse(stored) : null;
  });

  const saveSession = (data) => {
    localStorage.setItem('careerAssistantToken', data.token);
    localStorage.setItem('careerAssistantUser', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  };

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    saveSession(data);
    return data.user;
  };

  const register = async (payload) => {
    const data = await authApi.register(payload);
    saveSession(data);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('careerAssistantToken');
    localStorage.removeItem('careerAssistantUser');
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
