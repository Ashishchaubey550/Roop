import { createContext, useContext, useState, useEffect } from 'react';
import wixClient from '../lib/wixClient';
import {
  login,
  register,
  logout,
  isLoggedIn,
  getCurrentMember,
  restoreTokens,
  startGoogleLogin,
  handleOAuthCallback,
  sendPasswordReset,
} from '../services/authService';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // On app load, restore tokens and check if user is logged in
  useEffect(() => {
    async function initAuth() {
      try {
        if (!wixClient) {
          setAuthLoading(false);
          return;
        }

        // Restore saved tokens
        restoreTokens();

        // Generate visitor tokens if not logged in (required for Wix SDK)
        if (!isLoggedIn()) {
          await wixClient.auth.generateVisitorTokens();
        }

        // If logged in, fetch member data
        if (isLoggedIn()) {
          const member = await getCurrentMember();
          setUser(member);
        }
      } catch (err) {
        console.log('Auth init:', err.message);
      } finally {
        setAuthLoading(false);
      }
    }
    initAuth();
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

  const handleGoogleLogin = async () => {
    try {
      await startGoogleLogin();
      // This redirects the page, so we won't reach here
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const handleOAuthReturn = async () => {
    const result = await handleOAuthCallback();
    if (result.success) {
      const member = await getCurrentMember();
      setUser(member);
    }
    return result;
  };

  const handleLogout = () => {
    logout();
    setUser(null);
  };

  const handlePasswordReset = async (email) => {
    return await sendPasswordReset(email);
  };

  return (
    <AuthContext.Provider value={{
      user,
      authLoading,
      login: handleLogin,
      register: handleRegister,
      loginWithGoogle: handleGoogleLogin,
      handleOAuthReturn,
      logout: handleLogout,
      sendPasswordReset: handlePasswordReset,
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
