import type { AuthUser } from '@/types/market';

export const AUTH_BASE_URL =
  process.env.NEXT_PUBLIC_AUTH_URL ?? 'https://auth-user-service-trading.onrender.com';

const TOKEN_KEY = 'tv_jwt_token';

export function getLoginUrl(provider: 'google' | 'github' | 'linkedin'): string {
  return `${AUTH_BASE_URL}/oauth2/authorization/${provider}`;
}

export function saveToken(token: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(TOKEN_KEY, token);
  }
}

export function getToken(): string | null {
  return typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
}

export function logoutUser(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const token = getToken();
  if (!token) return null;

  try {
    const res = await fetch(`${AUTH_BASE_URL}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      logoutUser();
      return null;
    }
    return (await res.json()) as AuthUser;
  } catch {
    return null;
  }
}