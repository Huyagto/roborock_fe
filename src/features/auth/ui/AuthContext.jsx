"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiRequest, clearApiCache, clearAuthStorage } from "@/shared/api/client";
import { API_ENDPOINTS } from "@/shared/api/endpoints";
import { createRealtimeConnection } from "@/features/realtime/logic/client/realtimeClient";
import { authUserSchema } from "@/features/auth/logic/domain/authSchemas";
import { getLogoutRedirectPath } from "@/features/auth/logic/domain/logoutRedirect";
import { parseStoredJson, readStorage, writeStorage } from "@/shared/validation/storage";

const AuthContext = createContext(null);
export const AUTH_USER_KEY = "auth_user";
export const AUTH_ACCESS_TOKEN_KEY = "auth_access_token";
export const AUTH_REFRESH_TOKEN_KEY = "auth_refresh_token";

function persistSession({ accessToken, user }) {
  clearApiCache();
  if (accessToken) localStorage.setItem(AUTH_ACCESS_TOKEN_KEY, accessToken);
  localStorage.removeItem(AUTH_REFRESH_TOKEN_KEY);
  if (user) writeStorage(localStorage, AUTH_USER_KEY, authUserSchema, user);
  if (typeof sessionStorage !== "undefined") {
    sessionStorage.setItem("auth:last_login_at", String(Date.now()));
  }
}

function clearStoredSession() {
  clearAuthStorage();
  localStorage.removeItem("pm_access_token");
  localStorage.removeItem("pm_user");
}

function readStoredToken() {
  return localStorage.getItem(AUTH_ACCESS_TOKEN_KEY);
}

function extractUser(payload) {
  // `/auth/me` is expected to return the canonical user DTO directly in `data`.
  // Keep the older fallbacks temporarily until the backend contract is fully frozen.
  const data = payload?.data ?? payload;
  return data?.user ?? data?.account ?? data?.profile ?? data ?? null;
}

function usersAreEqual(currentUser, nextUser) {
  if (currentUser === nextUser) return true;
  if (!currentUser || !nextUser) return false;
  try {
    return JSON.stringify(currentUser) === JSON.stringify(nextUser);
  } catch {
    return false;
  }
}

async function fetchCurrentUser(accessToken) {
  if (!accessToken) return null;

  try {
    const data = await apiRequest(API_ENDPOINTS.auth.me);
    const userData = extractUser(data);
    return userData && typeof userData === "object" ? userData : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const accessToken = readStoredToken();
    if (!accessToken) {
      setUser(null);
      clearStoredSession();
      return null;
    }

    const freshUser = await fetchCurrentUser(accessToken);
    if (!freshUser) {
      setUser(null);
      clearStoredSession();
      return null;
    }

    setUser((currentUser) => {
      if (usersAreEqual(currentUser, freshUser)) return currentUser;
      writeStorage(localStorage, AUTH_USER_KEY, authUserSchema, freshUser);
      return freshUser;
    });
    return freshUser;
  }, []);

  const logout = useCallback(async function logout() {
    const redirectPath = typeof window !== "undefined"
      ? getLogoutRedirectPath(window.location.pathname)
      : null;
    setLoading(true);
    try {
      try {
        await apiRequest(API_ENDPOINTS.auth.logout, { method: "POST" });
      } catch {}
    } finally {
      setUser(null);
      clearStoredSession();
      localStorage.removeItem("guest_cart");
      window.dispatchEvent(new Event("auth:logout"));
      setLoading(false);
      if (redirectPath && window.location.pathname !== redirectPath) {
        window.location.replace(redirectPath);
      }
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      let hasStoredSession = false;
      const hasStoredToken = Boolean(readStoredToken());
      try {
        const storedUser = readStorage(localStorage, AUTH_USER_KEY, authUserSchema);
        if (storedUser && hasStoredToken) {
          hasStoredSession = true;
          setUser(storedUser);
        }
      } catch {}

      if (hasStoredSession || !hasStoredToken) setLoading(false);
      void refreshUser().finally(() => {
        if (hasStoredToken && !hasStoredSession) setLoading(false);
      });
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
        setUser(parseStoredJson(event.newValue, authUserSchema));
      } catch {
        setUser(null);
      }
    }

    window.addEventListener("storage", syncStoredUser);
    return () => window.removeEventListener("storage", syncStoredUser);
  }, []);

  useEffect(() => {
    function syncLogout() {
      setUser(null);
    }

    window.addEventListener("auth:logout", syncLogout);
    return () => window.removeEventListener("auth:logout", syncLogout);
  }, []);

  useEffect(() => {
    const accessToken = readStoredToken();
    if (!accessToken || !user) return undefined;
    const isContentPreview = window.self !== window.top
      && new URLSearchParams(window.location.search).get("contentPreview") === "1";
    if (isContentPreview) return undefined;

    const connection = createRealtimeConnection({
      accessToken,
      onEvent(event) {
        window.dispatchEvent(new CustomEvent("robo:realtime", { detail: event }));

        // Supported SSE contract on the FE side:
        // - permission.changed -> refresh user
        // - role.changed -> refresh user
        // - session.revoked -> logout
        if (event.type === "permission.changed" || event.type === "role.changed") {
          refreshUser();
        }

        if (event.type === "session.revoked") {
          logout();
        }
      },
    });

    return () => connection.close();
  }, [logout, refreshUser, user]);

  function login(sessionOrEmail) {
    if (typeof sessionOrEmail === "string") {
      const userData = { email: sessionOrEmail, loginAt: Date.now() };
      setUser(userData);
      writeStorage(localStorage, AUTH_USER_KEY, authUserSchema, userData);
      window.dispatchEvent(new Event("auth:login"));
      return;
    }

    const userData = sessionOrEmail?.user;
    if (!userData) return;
    setUser(userData);
    persistSession(sessionOrEmail);
    window.dispatchEvent(new Event("auth:login"));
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
    writeStorage(localStorage, AUTH_USER_KEY, authUserSchema, userData);
    window.dispatchEvent(new Event("auth:login"));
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
