import { useState, useCallback } from "react";
import { getToken, setAuth, clearAuth, getStoredUser, isLoggedIn } from "@/lib/auth";
import { setAuthTokenGetter } from "@workspace/api-client-react";

// Register auth token getter once
setAuthTokenGetter(() => getToken());

export function useAuth() {
  const [user, setUser] = useState<Record<string, unknown> | null>(getStoredUser);
  const [loggedIn, setLoggedIn] = useState(isLoggedIn);

  const login = useCallback((token: string, userData: Record<string, unknown>) => {
    setAuth(token, userData);
    setUser(userData);
    setLoggedIn(true);
  }, []);

  const logout = useCallback(() => {
    clearAuth();
    setUser(null);
    setLoggedIn(false);
  }, []);

  return { user, loggedIn, login, logout };
}
