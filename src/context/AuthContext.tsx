import React, { createContext, useContext, useMemo, useState } from "react";
import { session } from "../services/session";

type AuthState = {
  userId: number | null;
  isAdmin: boolean;
  token: string | null;
};

type AuthCtx = AuthState & {
  login: (data: { userId: number; isAdmin: boolean; token?: string }) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthCtx | null>(null);

export const AuthProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [userId, setUserId] = useState<number | null>(session.getUserId());
  const [isAdmin, setIsAdmin] = useState<boolean>(session.isAdmin());
  const [token, setToken] = useState<string | null>(session.getToken());

  const login: AuthCtx["login"] = ({ userId, isAdmin, token }) => {
    session.setUserId(userId);
    session.setAdmin(isAdmin);

    setUserId(userId);
    setIsAdmin(isAdmin);

    if (token) {
      session.setToken(token);
      setToken(token);
    }
  };

  const logout = () => {
    session.logout();
    setUserId(null);
    setIsAdmin(false);
    setToken(null);

    // ✅ mandar al login sí o sí
    window.location.assign("/login");
  };

  const value = useMemo(
    () => ({ userId, isAdmin, token, login, logout }),
    [userId, isAdmin, token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
