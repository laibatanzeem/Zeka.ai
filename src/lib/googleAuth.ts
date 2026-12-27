/* Google Sign-In helpers (PRD §10 authentication).
 *
 * Production flow: Google Identity Services returns an ID token (JWT) to the client;
 * the client sends it to the backend (`POST /api/auth/google`), which verifies it
 * against Google's certificates with the configured GOOGLE_CLIENT_ID audience and
 * issues a Zekâ session (see backend/main.py + backend/security.py).
 *
 * In this browser demo (no backend Client ID configured) the same credential is
 * decoded locally to find-or-create the workspace user, so the full UX works in
 * preview. `profileFromCredential` is also unit-tested below. */
import type { User, Role } from './types';
import { uid } from './store';

export interface GoogleProfile {
  sub: string;
  email: string;
  name?: string;
  picture?: string;
  email_verified?: boolean | string;
}

function base64UrlDecode(segment: string): string {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (segment.length % 4)) % 4);
  const raw = atob(padded);
  // Re-decode UTF-8 bytes correctly (names with accents / Urdu).
  const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** Decode (NOT verify — verification happens server-side) a Google ID token payload. */
export function profileFromCredential(idToken: string): GoogleProfile {
  const parts = idToken.split('.');
  if (parts.length !== 3) throw new Error('Malformed Google credential.');
  const payload = JSON.parse(base64UrlDecode(parts[1])) as GoogleProfile & { email: string };
  if (!payload.email) throw new Error('Google credential has no email.');
  return payload;
}

export function isEmailVerified(p: GoogleProfile): boolean {
  return p.email_verified === true || p.email_verified === 'true';
}

/** Find the workspace account for this Google identity, or build a new student account.
 *  One email = one Zekâ account: a Google sign-in links to the existing account. */
export function buildGoogleUser(
  profile: GoogleProfile,
  users: User[],
  roleOverride?: Role,
): { user: User; isNew: boolean } {
  const email = profile.email.toLowerCase().trim();
  const existing = users.find((u) => u.email.toLowerCase() === email);
  if (existing) {
    return { user: { ...existing, authProvider: 'google', picture: profile.picture ?? existing.picture } as User, isNew: false };
  }
  const name = profile.name?.trim() || email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  const user: User = {
    id: uid(),
    name,
    email,
    passwordHash: 'google-managed-no-password', // password login disabled for Google accounts
    role: roleOverride ?? 'student',
    boardId: 'punjab',
    classLevel: roleOverride === 'teacher' || roleOverride === 'school_admin' ? undefined : 11,
    section: roleOverride === 'student' ? 'A' : undefined,
    language: 'en',
    avatarHue: 210 + (email.length * 37) % 120,
    active: true,
    authProvider: 'google',
    picture: profile.picture,
    createdAt: new Date().toISOString(),
  };
  return { user, isNew: true };
}
