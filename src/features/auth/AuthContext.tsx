import { useCallback, useEffect, useState, type ReactNode } from "react";
import { fetchMe, loginRequest, logoutRequest } from "../../api/authApi";
import { getStoredToken, setStoredToken, setUnauthorizedHandler } from "../../api/httpClient";
import { clearCatalogsCache } from "../catalogs/useCatalogs";
import type { AuthUser } from "../../types/domain";
import { AuthContext } from "./auth-context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(() => getStoredToken() !== null);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearCatalogsCache();
      setUser(null);
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }

    fetchMe()
      .then((me) => setUser(me))
      .catch(() => {
        setStoredToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await loginRequest(email, password);
    setStoredToken(res.token);
    clearCatalogsCache();
    setUser(res.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch {
      // Incluso si el token ya expiró, limpiamos sesión local
    } finally {
      setStoredToken(null);
      clearCatalogsCache();
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
