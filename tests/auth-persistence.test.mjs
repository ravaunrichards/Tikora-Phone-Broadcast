import test from 'node:test';
import assert from 'node:assert/strict';
import {
  REFRESH_TOKEN_KEY,
  readRefreshToken,
  writeRefreshToken,
  clearRefreshToken,
  readTikoraSession,
} from '../apps/web/auth-session.mjs';

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); },
    has(key) { return values.has(key); },
  };
}

test('refresh token is persisted in durable storage', () => {
  const local = storage();
  writeRefreshToken(local, 'refresh-token');
  assert.equal(readRefreshToken(local), 'refresh-token');
  assert.equal(readRefreshToken(storage(), local), 'refresh-token');
});

test('legacy session-only refresh token is migrated to durable storage', () => {
  const local = storage();
  const session = storage({ [REFRESH_TOKEN_KEY]: 'legacy-refresh-token' });
  assert.equal(readRefreshToken(local, session), 'legacy-refresh-token');
  assert.equal(local.getItem(REFRESH_TOKEN_KEY), 'legacy-refresh-token');
  assert.equal(session.getItem(REFRESH_TOKEN_KEY), null);
});

test('refresh token cleanup clears both storage locations', () => {
  const local = storage({ [REFRESH_TOKEN_KEY]: 'local-token' });
  const session = storage({ [REFRESH_TOKEN_KEY]: 'session-token' });
  clearRefreshToken(local, session);
  assert.equal(local.getItem(REFRESH_TOKEN_KEY), null);
  assert.equal(session.getItem(REFRESH_TOKEN_KEY), null);
});

test('reads the active account-scoped TIKORA Supabase session first', () => {
  const active = { access_token: 'active-access', refresh_token: 'active-refresh', user: { id: 'active-user' } };
  const other = { access_token: 'other-access', refresh_token: 'other-refresh', user: { id: 'other-user' } };
  const local = storage({
    'tikora:active-account:v1': 'active-user',
    'tikora:managed-accounts:v1': JSON.stringify([{ userId: 'active-user' }, { userId: 'other-user' }]),
    'sb-project-auth-account-active-user': JSON.stringify(active),
    'sb-project-auth-account-other-user': JSON.stringify(other),
  });
  assert.deepEqual(readTikoraSession(local, 'project'), active);
});

test('supports legacy TIKORA Supabase session storage', () => {
  const session = { access_token: 'legacy-access', refresh_token: 'legacy-refresh' };
  const local = storage({ 'sb-project-auth-token': JSON.stringify({ currentSession: session }) });
  assert.deepEqual(readTikoraSession(local, 'project'), session);
});

test('does not return incomplete or malformed stored sessions', () => {
  const local = storage({
    'tikora:active-account:v1': 'user-1',
    'sb-project-auth-account-user-1': '{not-json',
    'sb-project-auth-token': JSON.stringify({ access_token: 'access-only' }),
  });
  assert.equal(readTikoraSession(local, 'project'), null);
});

test('skips a malformed account slot and falls back to a valid legacy session', () => {
  const legacy = { access_token: 'legacy-access', refresh_token: 'legacy-refresh' };
  const local = storage({
    'tikora:active-account:v1': 'user-1',
    'sb-project-auth-account-user-1': '{not-json',
    'sb-project-auth-token': JSON.stringify(legacy),
  });
  assert.deepEqual(readTikoraSession(local, 'project'), legacy);
});
