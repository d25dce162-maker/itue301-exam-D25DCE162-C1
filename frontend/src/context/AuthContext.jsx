import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

// Reads the saved session once (lazy initial state) so a refresh keeps you logged in.
const load = () => {
  try { return JSON.parse(localStorage.getItem('medislot_auth')) || {}; } catch { return {}; }
};

export function AuthProvider({ children }) {
  const saved = load();
  const [user, setUser] = useState(saved.user || null);
  const [token, setToken] = useState(saved.token || null);
  const [role, setRole] = useState(saved.role || null);

  const login = (userData, jwt) => {
    setUser(userData); setToken(jwt); setRole(userData.role);
    localStorage.setItem('medislot_auth', JSON.stringify({ user: userData, token: jwt, role: userData.role }));
  };
  const logout = () => {
    setUser(null); setToken(null); setRole(null);
    localStorage.removeItem('medislot_auth');
  };

  return <AuthContext.Provider value={{ user, token, role, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
