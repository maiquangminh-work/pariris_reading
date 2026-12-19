export const ADMIN_EMAILS = [
  'ngocanhlean537@gmail.com',
  'maiquangminh.work@gmail.com',
] as const;

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase() as (typeof ADMIN_EMAILS)[number]);
}

const ACCOUNTS_KEY = 'pariris_accounts_v1';

export interface StoredAccount {
  email: string;
  pinHash: string;
  createdAt: string;
}

export async function hashPin(email: string, pin: string): Promise<string> {
  const normalized = `${email.trim().toLowerCase()}::${pin.trim()}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(normalized);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash for non-HTTPS contexts
  let h = 2166136261;
  for (let i = 0; i < normalized.length; i++) {
    h ^= normalized.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv-${(h >>> 0).toString(16)}`;
}

export function getStoredAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

export function findAccountByEmail(email: string): StoredAccount | undefined {
  const clean = email.trim().toLowerCase();
  return getStoredAccounts().find((a) => a.email === clean);
}

export async function registerAccount(
  email: string,
  pin: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const clean = email.trim().toLowerCase();
  if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (!/^\d{6}$/.test(pin)) {
    return { ok: false, error: 'PIN must be exactly 6 digits.' };
  }

  const accounts = getStoredAccounts();
  if (accounts.some((a) => a.email === clean)) {
    return { ok: false, error: 'An account with this email already exists. Please sign in.' };
  }

  const pinHash = await hashPin(clean, pin);
  const next: StoredAccount[] = [
    ...accounts,
    { email: clean, pinHash, createdAt: new Date().toISOString() },
  ];

  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(next));
  } catch {
    return { ok: false, error: 'Could not save account to browser storage.' };
  }
  return { ok: true };
}

export async function verifyAccountLogin(
  email: string,
  pin: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const clean = email.trim().toLowerCase();
  if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (!/^\d{6}$/.test(pin)) {
    return { ok: false, error: 'PIN must be exactly 6 digits.' };
  }

  const existing = findAccountByEmail(clean);
  if (!existing) {
    return { ok: false, error: 'Account not found. Please create an account first.' };
  }

  const pinHash = await hashPin(clean, pin);
  if (existing.pinHash !== pinHash) {
    return { ok: false, error: 'Incorrect 6-digit PIN.' };
  }

  return { ok: true };
}
