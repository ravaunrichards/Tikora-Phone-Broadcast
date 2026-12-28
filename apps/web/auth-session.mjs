export const REFRESH_TOKEN_KEY = 'tikora_lead_broadcast_refresh';

export function readRefreshToken(persistentStorage, transientStorage) {
  try {
    const saved = persistentStorage?.getItem(REFRESH_TOKEN_KEY);
    if (saved) return saved;
    const transient = transientStorage?.getItem(REFRESH_TOKEN_KEY);
    if (transient) {
      persistentStorage?.setItem(REFRESH_TOKEN_KEY, transient);
      transientStorage?.removeItem(REFRESH_TOKEN_KEY);
      return transient;
    }
  } catch {
    return null;
  }
  return null;
}

export function writeRefreshToken(storage, token) {
  if (!token) return clearRefreshToken(storage);
  storage?.setItem(REFRESH_TOKEN_KEY, token);
}

export function clearRefreshToken(...storages) {
  for (const storage of storages) {
    try { storage?.removeItem(REFRESH_TOKEN_KEY); } catch { /* Storage may be unavailable. */ }
  }
}

export function readTikoraSession(storage, projectRef) {
  if (!storage || !projectRef) return null;
  const keys = [];
  let activeUserId = null;
  try {
    activeUserId = storage.getItem('tikora:active-account:v1');
    if (activeUserId) keys.push(`sb-${projectRef}-auth-account-${activeUserId}`);
    const registry = JSON.parse(storage.getItem('tikora:managed-accounts:v1') || '[]');
    for (const account of Array.isArray(registry) ? registry : []) {
      if (account?.userId && account.userId !== activeUserId) {
        keys.push(`sb-${projectRef}-auth-account-${account.userId}`);
      }
    }
  } catch { /* Fall back to the legacy key if the registry is unavailable. */ }
  keys.push(`sb-${projectRef}-auth-token`);
  for (const key of keys) {
    try {
      const raw = storage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      const session = parsed?.currentSession ?? parsed;
      if (session?.access_token && session?.refresh_token) return session;
    } catch { /* Ignore one invalid storage slot and check the next supported key. */ }
  }
  return null;
}
