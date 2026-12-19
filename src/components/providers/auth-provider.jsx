"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { authClient } from "@/lib/auth-client";
import { api, clearToken } from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { data: session, isPending } = authClient.useSession();
  const email = session?.user?.email ?? null;

  const [profile, setProfile] = useState(null);
  const [loadedFor, setLoadedFor] = useState(undefined);

  const loadProfile = useCallback(async () => {
    let result = await api.get("/api/users/me");

    for (
      let attempt = 0;
      attempt < 2 &&
      !result.ok &&
      (result.status === 0 || result.status >= 500);
      attempt += 1
    ) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      result = await api.get("/api/users/me");
    }

    setProfile(result.ok ? result.data.user : null);
    return result;
  }, []);

  useEffect(() => {
    if (isPending) return;

    clearToken();

    if (!email) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setProfile(null);
      setLoadedFor(null);
      return;
    }

    let active = true;
    loadProfile().finally(() => {
      if (active) setLoadedFor(email);
    });
    return () => {
      active = false;
    };
  }, [email, isPending, loadProfile]);

  const logout = useCallback(async () => {
    await authClient.signOut();
    clearToken();
    setProfile(null);
  }, []);

  const loading = isPending || (email !== null && loadedFor !== email);
  const user = email && loadedFor === email ? profile : null;

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      refresh: loadProfile,
      logout,
    }),
    [user, loading, loadProfile, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
};
