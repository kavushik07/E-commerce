import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { getMe, login as loginApi, logout as logoutApi, register as registerApi, updateMe as updateMeApi } from "../services/api";

const TOKEN_KEY = "paint_shop_auth_token";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));
  const [authError, setAuthError] = useState("");

  const clearAuth = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken("");
    setUser(null);
  }, []);

  const refreshMe = useCallback(
    async (overrideToken) => {
      const activeToken = overrideToken || token;
      if (!activeToken) {
        setUser(null);
        return null;
      }

      try {
        setAuthLoading(true);
        const profile = await getMe(activeToken);
        setUser(profile);
        setAuthError("");
        return profile;
      } catch (error) {
        clearAuth();
        setAuthError(error.message || "Session expired");
        throw error;
      } finally {
        setAuthLoading(false);
      }
    },
    [clearAuth, token]
  );

  useEffect(() => {
    if (!token) {
      setAuthLoading(false);
      return;
    }

    refreshMe(token).catch(() => {
      // Error already handled in refreshMe.
    });
  }, [refreshMe, token]);

  const loginUser = useCallback(
    async ({ email, password }) => {
      setAuthError("");
      setAuthLoading(true);
      try {
        const payload = await loginApi({ email, password });
        localStorage.setItem(TOKEN_KEY, payload.access_token);
        setToken(payload.access_token);
        await refreshMe(payload.access_token);
        return payload;
      } catch (error) {
        setAuthError(error.message || "Login failed");
        throw error;
      } finally {
        setAuthLoading(false);
      }
    },
    [refreshMe]
  );

  const registerUser = useCallback(
    async ({ full_name, email, password, phone }) => {
      setAuthError("");
      setAuthLoading(true);
      try {
        await registerApi({ full_name, email, password, phone: phone || null });
        const payload = await loginApi({ email, password });
        localStorage.setItem(TOKEN_KEY, payload.access_token);
        setToken(payload.access_token);
        await refreshMe(payload.access_token);
        return payload;
      } catch (error) {
        setAuthError(error.message || "Registration failed");
        throw error;
      } finally {
        setAuthLoading(false);
      }
    },
    [refreshMe]
  );

  const logoutUser = useCallback(async () => {
    if (token) {
      try {
        await logoutApi(token);
      } catch {
        // Client-side logout should still proceed.
      }
    }
    clearAuth();
    setAuthError("");
  }, [clearAuth, token]);

  const updateProfile = useCallback(
    async ({ full_name, phone }) => {
      if (!token) {
        throw new Error("Please login first");
      }

      const updated = await updateMeApi(token, {
        full_name: full_name || undefined,
        phone: phone || undefined,
      });
      setUser(updated);
      return updated;
    },
    [token]
  );

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      authLoading,
      authError,
      setAuthError,
      refreshMe,
      loginUser,
      registerUser,
      logoutUser,
      updateProfile,
    }),
    [authError, authLoading, loginUser, logoutUser, refreshMe, registerUser, token, updateProfile, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
