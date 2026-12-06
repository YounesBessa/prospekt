import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import api, { TOKEN_KEY } from "@services/api";
import type { User } from "@typeDefs/api";

export interface RegisterPayload {
  kind: "individual" | "company";
  name: string;
  company?: string;
  siret?: string;
  vatNumber?: string;
  email: string;
  tel?: string;
  password: string;
}

interface AuthState {
  user: User | null;
  /** True until the stored token has been checked against the API. */
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!window.localStorage.getItem(TOKEN_KEY)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- no token: nothing to check
      setLoading(false);
      return;
    }
    api
      .get<User>("/me")
      .then((res) => setUser(res.data))
      .catch(() => window.localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post<{ token: string; user: User }>("/login", {
      email,
      password,
    });
    window.localStorage.setItem(TOKEN_KEY, res.data.token);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const register = useCallback(
    async (payload: RegisterPayload) => {
      await api.post("/register", payload);
      return login(payload.email, payload.password);
    },
    [login]
  );

  const logout = useCallback(async () => {
    try {
      await api.post("/logout");
    } catch {
      // The token is dropped locally anyway.
    }
    window.localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthState => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
};
