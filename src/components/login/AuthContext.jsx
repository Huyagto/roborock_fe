"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);
export const AUTH_USER_KEY = "auth_user";
export const AUTH_ACCESS_TOKEN_KEY = "auth_access_token";
export const AUTH_REFRESH_TOKEN_KEY = "auth_refresh_token";
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
const CURRENT_USER_ENDPOINTS = ["/auth/me", "/auth/profile", "/users/me"];
let currentUserEndpointUnavailable = false;

function persistSession({ accessToken, refreshToken, user }) {
  if (accessToken) localStorage.setItem(AUTH_ACCESS_TOKEN_KEY, accessToken);
  if (refreshToken) localStorage.setItem(AUTH_REFRESH_TOKEN_KEY, refreshToken);
  if (user) localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
}

function clearStoredSession() {
  localStorage.removeItem(AUTH_USER_KEY);
  localStorage.removeItem(AUTH_ACCESS_TOKEN_KEY);
  localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
  localStorage.removeItem("pm_access_token");
  localStorage.removeItem("pm_user");
}

function readStoredToken() {
  return localStorage.getItem(AUTH_ACCESS_TOKEN_KEY);
}

function extractUser(payload) {
  const data = payload?.data ?? payload;
  return data?.user ?? data?.account ?? data?.profile ?? data ?? null;
}

async function fetchCurrentUser(accessToken) {
  if (!accessToken || currentUserEndpointUnavailable) return null;

  for (const endpoint of CURRENT_USER_ENDPOINTS) {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 2500);

    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: controller.signal,
      });
      const payload = await response.json().catch(() => ({}));

      if (response.status === 404) continue;
      if (!response.ok || payload.success === false) return null;

      const userData = extractUser(payload);
      return userData && typeof userData === "object" ? userData : null;
    } catch {
      return null;
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  currentUserEndpointUnavailable = true;
  return null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const accessToken = readStoredToken();
    const freshUser = await fetchCurrentUser(accessToken);
    if (!freshUser) return null;

    setUser(freshUser);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(freshUser));
    return freshUser;
  }, []);

  useEffect(() => {
    queueMicrotask(async () => {
      try {
        const stored = localStorage.getItem(AUTH_USER_KEY);
        if (stored) setUser(JSON.parse(stored));
      } catch {}

      await refreshUser();
      setLoading(false);
    });
  }, [refreshUser]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      refreshUser();
    }, 60000);

    return () => window.clearInterval(intervalId);
  }, [refreshUser]);

  useEffect(() => {
    function syncStoredUser(event) {
      if (event.key !== AUTH_USER_KEY) return;
      try {
        setUser(event.newValue ? JSON.parse(event.newValue) : null);
      } catch {
        setUser(null);
      }
    }

    window.addEventListener("storage", syncStoredUser);
    return () => window.removeEventListener("storage", syncStoredUser);
  }, []);

  function login(sessionOrEmail) {
    if (typeof sessionOrEmail === "string") {
      const userData = { email: sessionOrEmail, loginAt: Date.now() };
      setUser(userData);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(userData));
      return;
    }

    const userData = sessionOrEmail?.user;
    if (!userData) return;
    setUser(userData);
    persistSession(sessionOrEmail);
    refreshUser();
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
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(userData));
  }

  function logout() {
    setUser(null);
    clearStoredSession();
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, refreshUser, loading, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
