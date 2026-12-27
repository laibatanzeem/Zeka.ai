import { describe, expect, it } from 'vitest';
import { buildGoogleUser, isEmailVerified, profileFromCredential } from './googleAuth';
import { seedDB } from './store';

function fakeToken(payload: Record<string, unknown>): string {
  const enc = (o: object) => btoa(JSON.stringify(o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${enc({ alg: 'RS256', typ: 'JWT' })}.${enc(payload)}.fakesig`;
}

describe('Google credential decoding', () => {
  it('extracts the profile from an ID token', () => {
    const token = fakeToken({ sub: '123', email: 'Ayesha.Khan@gmail.com', name: 'Ayesha Khan', picture: 'https://example.com/p.jpg', email_verified: true });
    const p = profileFromCredential(token);
    expect(p.email).toBe('Ayesha.Khan@gmail.com');
    expect(p.name).toBe('Ayesha Khan');
    expect(isEmailVerified(p)).toBe(true);
  });

  it('treats string "true" (Google sometimes sends it) as verified', () => {
    expect(isEmailVerified({ sub: '1', email: 'a@b.com', email_verified: 'true' })).toBe(true);
    expect(isEmailVerified({ sub: '1', email: 'a@b.com', email_verified: false })).toBe(false);
  });

  it('rejects malformed tokens', () => {
    expect(() => profileFromCredential('not-a-jwt')).toThrow();
    expect(() => profileFromCredential(fakeToken({ sub: '1' }))).toThrow(/no email/);
  });
});

describe('Google account linking (PRD §10)', () => {
  const users = seedDB().users;

  it('links to the existing account with the same email instead of duplicating', () => {
    const { user, isNew } = buildGoogleUser({ sub: '9', email: 'teacher@zeka.ai', name: 'Dr. Sana Tariq' }, users);
    expect(isNew).toBe(false);
    expect(user.id).toBe('u-teacher');
    expect(user.role).toBe('teacher'); // existing role preserved
    expect(user.authProvider).toBe('google');
  });

  it('creates a new student Google account with password login disabled', () => {
    const { user, isNew } = buildGoogleUser({ sub: '9', email: 'new.parent@gmail.com', name: 'New Parent' }, users);
    expect(isNew).toBe(true);
    expect(user.role).toBe('student');
    expect(user.classLevel).toBe(11);
    expect(user.passwordHash).not.toContain('demo');
    expect(user.authProvider).toBe('google');
  });

  it('honours an explicit role for school-provisioned Google accounts', () => {
    const { user } = buildGoogleUser({ sub: '9', email: 'principal@school.edu', name: 'Principal' }, users, 'school_admin');
    expect(user.role).toBe('school_admin');
    expect(user.classLevel).toBeUndefined();
  });
});
