import type { ReactNode } from "react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Navigate, useLocation } from "react-router";
import { fetchCurrentUser } from "../api/auth";
import type { User } from "../types/user";

interface Auth {
  /** undefined while the session is being checked, null when logged out. */
  user: User | null | undefined;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<Auth>({ user: undefined, setUser: () => {} });

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>();

  useEffect(() => {
    const controller = new AbortController();
    fetchCurrentUser(controller.signal)
      .then(setUser)
      .catch(() => {
        if (!controller.signal.aborted) setUser(null);
      });
    return () => controller.abort();
  }, []);

  const value = useMemo(() => ({ user, setUser }), [user]);
  return <AuthContext value={value}>{children}</AuthContext>;
}

/** Sends visitors to the login page, which brings them back afterwards. */
export function RequireLogin({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();

  if (user === undefined) return <main className="page" aria-busy="true" />;
  if (user === null) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}
