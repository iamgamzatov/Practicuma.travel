'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';

//всплывающее окно для регистрации или входа
import { AuthModal } from '@/components/auth/AuthModal';

import { apiLogin, apiRegister } from '@/lib/auth-api';
import type { LoginPayload, RegisterPayload } from '@/lib/auth-api';
import { emailDomainAllowed, getMessage, localeStorageKey } from '@/lib/i18n';
import type { AuthUser } from '@/lib/types';

type AuthMode = 'login' | 'register';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  hydrated: boolean;
  openAuth: (mode?: AuthMode, onSuccess?: () => void) => void;
  closeAuth: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const CURRENT_KEY = 'practicuma-auth-current';
const TOKEN_KEY = 'practicuma-auth-token';

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const getCurrentLocale = () => {
  if (typeof window === 'undefined') return 'ru' as const;
  const storedLocale = window.localStorage.getItem(localeStorageKey);
  return storedLocale === 'ky' || storedLocale === 'en' ? storedLocale : 'ru';
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AuthMode>('login');
  const successCallback = useRef<(() => void) | null>(null);

  //это тебя сохроняет в браузере если зделаешь перезагруску строницы тебе не придеться заново регаться
  useEffect(() => {
    const rawUser = window.localStorage.getItem(CURRENT_KEY);
    const rawToken = window.localStorage.getItem(TOKEN_KEY);
    if (rawUser) {
      setUser(JSON.parse(rawUser) as AuthUser);
    }
    if (rawToken) {
      setToken(rawToken);
    }
    setHydrated(true);
  }, []);

  const persistSession = useCallback((nextUser: AuthUser | null, nextToken: string | null) => {
    if (!nextUser) {
      window.localStorage.removeItem(CURRENT_KEY);
      window.localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      setToken(null);
      return;
    }

    window.localStorage.setItem(CURRENT_KEY, JSON.stringify(nextUser));
    setUser(nextUser);

    if (nextToken) {
      window.localStorage.setItem(TOKEN_KEY, nextToken);
      setToken(nextToken);
    }
  }, []);

  const closeAuth = useCallback(() => {
    setOpen(false);
    successCallback.current = null;
  }, []);
  
  //открывет и закрывает окно для реги
  const openAuth = useCallback((nextMode: AuthMode = 'login', onSuccess?: () => void) => {
    setMode(nextMode);
    setOpen(true);
    successCallback.current = onSuccess ?? null;
  }, []);
  
  //если нормально зарегался закрывает окно и сохряняет тебя
  const completeAuth = useCallback(
    (nextUser: AuthUser, nextToken?: string) => {
      persistSession(nextUser, nextToken ?? null);
      setOpen(false);
      successCallback.current?.();
      successCallback.current = null;
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    persistSession(null, null);
  }, [persistSession]);

  const login = useCallback(
    async ({ email, password }: LoginPayload) => {
      const locale = getCurrentLocale();
      const normalizedEmail = normalizeEmail(email);

      if (!normalizedEmail || !password.trim()) {
        return { ok: false, error: getMessage(locale, 'auth.missingCredentials') };
      }

      if (!emailDomainAllowed(normalizedEmail)) {
        return { ok: false, error: getMessage(locale, 'auth.unsupportedDomain') };
      }

      const res = await apiLogin({ email: normalizedEmail, password });

      if (!res.ok || !res.user) {
        return {
          ok: false,
          error: res.serverMessage || getMessage(locale, 'auth.invalidCredentials'),
        };
      }

      completeAuth(res.user, res.token);
      return { ok: true };
    },
    [completeAuth]
  );

  const register = useCallback(
    async ({ name, email, password }: RegisterPayload) => {
      const locale = getCurrentLocale();
      const normalizedEmail = normalizeEmail(email);

      if (!normalizedEmail || !password.trim()) {
        return { ok: false, error: getMessage(locale, 'auth.missingCredentials') };
      }

      if (!emailDomainAllowed(normalizedEmail)) {
        return { ok: false, error: getMessage(locale, 'auth.registerDomain') };
      }

      if (password.trim().length < 6) {
        return { ok: false, error: getMessage(locale, 'auth.shortPassword') };
      }

      const res = await apiRegister({ name, email: normalizedEmail, password });

      if (!res.ok || !res.user) {
        const errorText =
          res.serverMessage ||
          (res.errorCode === 'DUPLICATE_USER'
            ? getMessage(locale, 'auth.duplicateUser')
            : getMessage(locale, 'auth.invalidCredentials'));

        return { ok: false, error: errorText };
      }

      completeAuth(res.user, res.token);
      return { ok: true, user: res.user };
    },
    [completeAuth]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      hydrated,
      openAuth,
      closeAuth,
      logout,
    }),
    [closeAuth, hydrated, logout, openAuth, token, user]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      <AuthModal
        open={open}
        mode={mode}
        onModeChange={setMode}
        onClose={closeAuth}
        onLogin={login}
        onRegister={register}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}