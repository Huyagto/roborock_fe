"use client";

import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const stored = localStorage.getItem("auth_user");
        if (stored) setUser(JSON.parse(stored));
      } catch {}
      setLoading(false);
    });
  }, []);

  function login(email) {
    const userData = { email, loginAt: Date.now() };
    setUser(userData);
    localStorage.setItem("auth_user", JSON.stringify(userData));
  }

  function register({ email, fullName, phone }) {
    const userData = {
      email,
      fullName,
      phone,
      registeredAt: Date.now(),
      loginAt: Date.now(),
    };
    setUser(userData);
    localStorage.setItem("auth_user", JSON.stringify(userData));
  }

  function logout() {
    setUser(null);
    localStorage.removeItem("auth_user");
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
