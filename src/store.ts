// ─── Types ────────────────────────────────────────────────────────────────────

export type Role = 'developer' | 'designer' | 'product_manager';

export interface RegisteredUser {
  id: string;
  fullName: string;
  email: string;
  /** Stored as plain text for demo purposes only — never do this in production */
  password: string;
  role: Role;
  registeredAt: string; // ISO date string
}

export type View = 'login' | 'register' | 'dashboard' | 'terms';

// ─── Storage keys ─────────────────────────────────────────────────────────────

const USERS_KEY = 'registered_users';
const SESSION_KEY = 'active_session';

// ─── User store ───────────────────────────────────────────────────────────────

export function getUsers(): RegisteredUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as RegisteredUser[]) : [];
  } catch {
    return [];
  }
}

export function saveUser(user: RegisteredUser): void {
  const users = getUsers();
  users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function findUserByEmail(email: string): RegisteredUser | undefined {
  return getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
}

// ─── Session ──────────────────────────────────────────────────────────────────

export function getSession(): RegisteredUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as RegisteredUser) : null;
  } catch {
    return null;
  }
}

export function setSession(user: RegisteredUser): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

// ─── Role label helper ────────────────────────────────────────────────────────

export const ROLE_LABELS: Record<Role, string> = {
  developer: 'Developer',
  designer: 'Designer',
  product_manager: 'Product Manager',
};
