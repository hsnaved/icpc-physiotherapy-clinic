import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Role = "guest" | "customer" | "admin";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  age?: number;
  gender?: "Male" | "Female" | "Other";
  role: Role;
};

type AuthCtx = {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  signup: (data: Omit<AuthUser, "id" | "role"> & { password: string }) => Promise<AuthUser>;
  logout: () => void;
  updateProfile: (data: Partial<AuthUser>) => void;
};

const Ctx = createContext<AuthCtx | null>(null);
const STORAGE_KEY = "icp_auth_user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {}
    setLoading(false);
  }, []);

  const persist = (u: AuthUser | null) => {
    setUser(u);
    if (u) localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    else localStorage.removeItem(STORAGE_KEY);
  };

  const login: AuthCtx["login"] = async (email) => {
    // Demo-only auth. "admin@clinic.in" logs in as admin, everything else as customer.
    const isAdmin = email.trim().toLowerCase() === "admin@clinic.in";
    const u: AuthUser = {
      id: crypto.randomUUID(),
      name: isAdmin ? "Clinic Admin" : email.split("@")[0].replace(/\b\w/g, (l) => l.toUpperCase()),
      email,
      role: isAdmin ? "admin" : "customer",
    };
    persist(u);
    return u;
  };

  const signup: AuthCtx["signup"] = async ({ password: _p, ...data }) => {
    const u: AuthUser = { id: crypto.randomUUID(), role: "customer", ...data };
    persist(u);
    return u;
  };

  const logout = () => persist(null);

  const updateProfile: AuthCtx["updateProfile"] = (data) => {
    if (!user) return;
    persist({ ...user, ...data });
  };

  return (
    <Ctx.Provider value={{ user, loading, login, signup, logout, updateProfile }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be inside AuthProvider");
  return c;
}
