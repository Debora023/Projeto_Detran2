import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User } from "@/lib/types";
import { seedIfEmpty, store } from "@/lib/store";

interface AuthContextValue {
  user: User | null;
  login: (email: string, role?: "admin" | "driver") => User | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    seedIfEmpty();
    setUser(store.getSession());
  }, []);

  const login = (email: string, role?: "admin" | "driver") => {
    const users = store.getUsers();
    let found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!found && role) {
      found = users.find((u) => u.role === role) ?? null as any;
    }
    if (!found) return null;
    store.setSession(found);
    setUser(found);
    return found;
  };

  const logout = () => {
    store.setSession(null);
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
