import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getMe, logout as apiLogout } from "../api/services";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount: validate session with server using stored data as hint
  useEffect(() => {
    const stored = localStorage.getItem("app_auth");
    if (!stored) {
      setLoading(false);
      return;
    }
    // Validate the cookie-based session is still alive
    getMe()
      .then((data) => {
        setUser(data.user ?? data);
      })
      .catch(() => {
        // Session expired — clear stale local data
        localStorage.removeItem("app_auth");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  /** Call after a successful login/register response */
  const login = useCallback((userData) => {
    localStorage.setItem("app_auth", JSON.stringify({ user: userData }));
    setUser(userData);
  }, []);

  /** Refresh user from server (e.g. after profile update) */
  const refreshUser = useCallback(async () => {
    try {
      const data = await getMe();
      const fresh = data.user ?? data;
      setUser(fresh);
      localStorage.setItem("app_auth", JSON.stringify({ user: fresh }));
      return fresh;
    } catch {
      return null;
    }
  }, []);

  /** Full sign-out */
  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } catch {
      // ignore — still clear local state
    }
    localStorage.removeItem("app_auth");
    setUser(null);
  }, []);

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
