export const audienceStorageKey = "ask-the-room:audience-id";
function readOrCreateIdentity(): string {
  const existing = localStorage.getItem(audienceStorageKey);
  if (existing && /^[a-zA-Z0-9_-]{16,128}$/.test(existing)) return existing;
  const id = crypto.randomUUID();
  localStorage.setItem(audienceStorageKey, id);
  if (localStorage.getItem(audienceStorageKey) !== id)
    throw new Error("Storage unavailable");
  return id;
}

export async function audienceIdentity(): Promise<string> {
  if (navigator.locks)
    return await navigator.locks.request(
      audienceStorageKey,
      readOrCreateIdentity,
    );
  return readOrCreateIdentity();
}
