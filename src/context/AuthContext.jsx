import { createContext, useContext, useState, useEffect } from 'react';
import wixClient from '../lib/wixClient';
import { login, register, logout, isLoggedIn, getCurrentMember } from '../services/authService';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        if (wixClient && isLoggedIn()) {
          const member = await getCurrentMember();
          setUser(member);
        }
      } catch (err) {
        console.log('Auth check skipped:', err.message);
      } finally {
        setAuthLoading(false);
      }
    }
    checkAuth();
  }, []);

  const handleLogin = async (email, password) => {
    const result = await login(email, password);
    if (result.success) {
      const member = await getCurrentMember();
      setUser(member);
    }
    return result;
  };

  const handleRegister = async (email, password, firstName, lastName) => {
    const result = await register(email, password, firstName, lastName);
    if (result.success) {
      const member = await getCurrentMember();
      setUser(member);
    }
    return result;
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      authLoading,
      login: handleLogin,
      register: handleRegister,
      logout: handleLogout,
      isLoggedIn: !!user,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
