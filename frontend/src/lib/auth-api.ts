//берем готовые типы из types.ts
import type { AuthStoredUser, AuthUser } from '@/lib/types';

//эти экспорты это то что мы должны дать беккенду
export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name?: string;
  email: string;
  password: string;
}

export interface AuthApiResponse {
  ok: boolean;
  user?: AuthUser;
  token?: string;
  errorCode?: 'MISSING_CREDENTIALS' | 'UNSUPPORTED_DOMAIN' | 'INVALID_CREDENTIALS' | 'SHORT_PASSWORD' | 'DUPLICATE_USER' | 'SERVER_ERROR';
  serverMessage?: string;
}

//это название полки ы локалторедж браузера
const USERS_KEY = 'practicuma-auth-users';
//берет адресс бекеинда из настроект


////////////////////////////////const API_URL = process.env.NEXT_PUBLIC_API_URL; // Например: http://localhost:4000/api


//чтобы емаеил был в нормальном ввиде
const normalizeEmail = (email: string) => email.trim().toLowerCase();

//если чел не ввидет имя вместоимени будет начало емеила
const buildDisplayName = (email: string) => {
  const [localPart] = normalizeEmail(email).split('@');
  return (
    localPart
      ?.split(/[._-]+/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ') || 'Traveler'
  );
};

//сохроняют и чатают зареганых в память браузера когда бек будет готов их можно удалять
const readMockUsers = (): AuthStoredUser[] => {
  if (typeof window === 'undefined') return [];
  const raw = window.localStorage.getItem(USERS_KEY);
  return raw ? (JSON.parse(raw) as AuthStoredUser[]) : [];
};

const writeMockUsers = (users: AuthStoredUser[]) => {
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

//типа имитируем что идет загрузка спинер появляется
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));


 // Когда бэкенд будет готов: раскомментировать блок fetch и удалить мок ниже.
 
export async function apiLogin(payload: LoginPayload): Promise<AuthApiResponse> {
  /* ДЛЯ ПОДКЛЮЧЕНИЯ РЕАЛЬНОГО БЭКЕНДА
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    return { ok: false, errorCode: 'INVALID_CREDENTIALS', serverMessage: data.message };
  }
  return { ok: true, user: data.user, token: data.token };
  =========================================== */

  await sleep(400); // Имитация запроса к серверу
  const email = normalizeEmail(payload.email);
  const found = readMockUsers().find(
    (u) => normalizeEmail(u.email) === email && u.password === payload.password
  );

  if (!found) {
    return { ok: false, errorCode: 'INVALID_CREDENTIALS' };
  }

  const { password: _password, ...safeUser } = found;
  void _password;

  return {
    ok: true,
    user: safeUser,
    token: `mock-jwt-token-${found.id}`,
  };
}

/**
 * Регистрация пользователя
 * Когда бэкенд будет готов: раскомментировать блок fetch и удалить мок ниже.
 */
export async function apiRegister(payload: RegisterPayload): Promise<AuthApiResponse> {
  /* === ДЛЯ ПОДКЛЮЧЕНИЯ РЕАЛЬНОГО БЭКЕНДА ===
  const res = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    return { ok: false, errorCode: data.code || 'SERVER_ERROR', serverMessage: data.message };
  }
  return { ok: true, user: data.user, token: data.token };
  =========================================== */

  await sleep(500); // Имитация запроса к серверу
  const email = normalizeEmail(payload.email);
  const users = readMockUsers();

  if (users.some((u) => normalizeEmail(u.email) === email)) {
    return { ok: false, errorCode: 'DUPLICATE_USER' };
  }

  const newUser: AuthStoredUser = {
    id: `user-${Date.now()}`,
    name: payload.name?.trim() || buildDisplayName(email),
    email,
    password: payload.password,
    role: 'traveler',
    createdAt: new Date().toISOString(),
  };

  writeMockUsers([...users, newUser]);

  const { password: _password, ...safeUser } = newUser;
  void _password;

  return {
    ok: true,
    user: safeUser,
    token: `mock-jwt-token-${newUser.id}`,
  };
}