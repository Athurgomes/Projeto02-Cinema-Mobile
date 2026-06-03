import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '../api/auth.api';
import { TOKEN_KEY } from '../api/client';
import { IUser } from '../types';

const USER_KEY = '@cinema:user';

interface AuthContextData {
  user: IUser | null;
  token: string | null;
  loading: boolean; // carregando sessão salva no início
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<IUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const persist = useCallback(async (t: string, u: IUser) => {
    await AsyncStorage.setItem(TOKEN_KEY, t);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(u));
    setToken(t);
    setUser(u);
  }, []);

  const clear = useCallback(async () => {
    await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
    setToken(null);
    setUser(null);
  }, []);

  // Restaura a sessão salva ao abrir o app e valida o token com o backend.
  useEffect(() => {
    (async () => {
      try {
        const [t, u] = await Promise.all([
          AsyncStorage.getItem(TOKEN_KEY),
          AsyncStorage.getItem(USER_KEY),
        ]);
        if (t) {
          setToken(t);
          if (u) setUser(JSON.parse(u));
          try {
            const me = await authApi.me();
            setUser(me);
            await AsyncStorage.setItem(USER_KEY, JSON.stringify(me));
          } catch {
            // token inválido/expirado → desloga (silencioso)
            await clear();
          }
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [clear]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const res = await authApi.login({ email, password });
      await persist(res.access_token, res.user);
    },
    [persist],
  );

  const signUp = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await authApi.register({ name, email, password });
      await persist(res.access_token, res.user);
    },
    [persist],
  );

  const signOut = useCallback(async () => {
    await clear();
  }, [clear]);

  return (
    <AuthContext.Provider value={{ user, token, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
