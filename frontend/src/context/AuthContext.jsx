import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';

const AuthContext = createContext(null);

const STORAGE_KEY = 'carebridge_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    // Auto-select seeded demo patient on first visit so Patient Dashboard works immediately
    if (!user) {
      api
        .getUsers()
        .then((users) => {
          const demoPatient =
            users.find((u) => u.role === 'PATIENT') || users[0];
          if (demoPatient) {
            setUser(demoPatient);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(demoPatient));
          }
        })
        .catch(() => {
          // Backend might not be running yet; user can sign in once it is up
        });
    }
  }, [user]);

  const setActiveUser = (u) => {
    setUser(u);
    if (u) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setActiveUser,
        authModalOpen,
        openAuthModal: () => setAuthModalOpen(true),
        closeAuthModal: () => setAuthModalOpen(false),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
