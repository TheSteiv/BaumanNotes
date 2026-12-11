import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../../api/client';

export type User = {
  id: number;
  login: string;
  bmstuGroupId?: string | null;
};

type AuthContextType = {
  user: User | null;
  isAuthLoading: boolean;
  login: (login: string, password: string) => Promise<void>;
  register: (login: string, password: string, bmstuGroupId?: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setIsAuthLoading(false);
      return;
    }

    api.getMe()
      .then((res) => setUser(res.user))
      .catch(() => {
        localStorage.removeItem('token');
        setUser(null);
      })
      .finally(() => setIsAuthLoading(false));
  }, []);

  const login = async (loginValue: string, passwordValue: string) => {
    const res = await api.login(loginValue, passwordValue);
    localStorage.setItem('token', res.token);
    setUser(res.user);
  };

  const register = async (loginValue: string, passwordValue: string, bmstuGroupId?: string) => {
    const res = await api.register(loginValue, passwordValue, bmstuGroupId);
    localStorage.setItem('token', res.token);
    setUser(res.user);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth должен использоваться внутри AuthProvider');
  }
  return context;
}
