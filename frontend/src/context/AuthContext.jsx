import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const STORAGE_KEY = 'reviewsense_user_email';
const ADMIN_EMAIL = 'admin@springboard.com';

export function AuthProvider({ children }) {
  const [email, setEmail] = useState(() => {
    return localStorage.getItem(STORAGE_KEY) || null;
  });

  useEffect(() => {
    if (email) {
      localStorage.setItem(STORAGE_KEY, email);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [email]);

  const loginUser = (userEmail) => setEmail(userEmail.trim());
  const logoutUser = () => setEmail(null);
  const isAdmin = email === ADMIN_EMAIL;

  return (
    <AuthContext.Provider value={{ email, isAdmin, loginUser, logoutUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
