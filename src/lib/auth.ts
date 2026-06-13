const COOKIE = 'cc_session';
const TTL = 60 * 60 * 24 * 7; // 7 days

async function hmac(secret: string, data: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(sig)));
}

export async function createSession(userId: string, secret: string): Promise<string> {
  const payload = `${userId}:${Date.now()}`;
  const sig = await hmac(secret, payload);
  return btoa(`${payload}|${sig}`);
}

export async function verifySession(token: string, secret: string): Promise<string | null> {
  try {
    const decoded = atob(token);
    const lastPipe = decoded.lastIndexOf('|');
    const payload = decoded.slice(0, lastPipe);
    const sig = decoded.slice(lastPipe + 1);
    const expected = await hmac(secret, payload);
    if (sig !== expected) return null;
    const [userId] = payload.split(':');
    return userId;
  } catch {
    return null;
  }
}

export function sessionCookie(token: string): string {
  return `${COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${TTL}`;
}

export function clearCookie(): string {
  return `${COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;
}

export function getToken(req: Request): string | null {
  const header = req.headers.get('cookie') ?? '';
  const match = header.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  return match ? match[1] : null;
}
