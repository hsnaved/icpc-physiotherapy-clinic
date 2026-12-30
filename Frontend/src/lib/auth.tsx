
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  apiRequest,
  getAccessToken,
  setAccessToken,
  clearAccessToken,
} from "@/lib/api";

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

type BackendUser = {
  id: number;
  email: string;
  phone: string | null;
  role: "CUSTOMER" | "ADMIN";
  is_active: boolean;
  is_email_verified: boolean;
};

type PatientProfile = {
  patient_icpc_id: number;
  full_name: string;
  email: string | null;
  phone: string;
  age: number;
  gender: string;
};

type LoginResponse = {
  access_token: string;
  token_type: string;
};

type SignupInput = {
  name: string;
  email: string;
  password: string;
  phone: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  address?: string;
};

type SignupResult = {
  email: string;
  message: string;
  verification_email_sent: boolean;
};


type AuthCtx = {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  signup: (data: SignupInput) => Promise<SignupResult>;
  logout: () => void;
  updateProfile: (data: Partial<AuthUser>) => void;
};

const Ctx = createContext<AuthCtx | null>(null);

async function fetchCurrentUser(): Promise<AuthUser> {
  const backendUser = await apiRequest<BackendUser>("/auth/me");

  if (backendUser.role === "ADMIN") {
    return {
      id: String(backendUser.id),
      name: "Clinic Admin",
      email: backendUser.email,
      phone: backendUser.phone ?? undefined,
      role: "admin",
    };
  }

  const patient = await apiRequest<PatientProfile>("/patients/me");

  return {
    id: String(backendUser.id),
    name: patient.full_name,
    email: backendUser.email,
    phone: patient.phone,
    age: patient.age,
    gender: patient.gender as AuthUser["gender"],
    role: "customer",
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      const token = getAccessToken();

      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const currentUser = await fetchCurrentUser();
        setUser(currentUser);
      } catch {
        clearAccessToken();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    void restoreSession();
  }, []);

  const login: AuthCtx["login"] = async (email, password) => {
    const response = await apiRequest<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password,
      }),
    });

    setAccessToken(response.access_token);

    try {
      const currentUser = await fetchCurrentUser();
      setUser(currentUser);
      return currentUser;
    } catch (error) {
      clearAccessToken();
      setUser(null);
      throw error;
    }
  };

  const signup: AuthCtx["signup"] = async (data) => {
  return await apiRequest<SignupResult>("/auth/signup", {
    method: "POST",
    body: JSON.stringify({
      full_name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      password: data.password,
      age: data.age,
      gender: data.gender,
      phone: data.phone.trim(),
      address: data.address?.trim() || null,
      }),
    });
  };

  const logout = () => {
    clearAccessToken();
    setUser(null);
  };

  const updateProfile: AuthCtx["updateProfile"] = (data) => {
    setUser((current) =>
      current ? { ...current, ...data } : null
    );
  };

  return (
    <Ctx.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        updateProfile,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const context = useContext(Ctx);

  if (!context) {
    throw new Error("useAuth must be inside AuthProvider");
  }

  return context;
}
