const COOKIE_NAME = '__Host-walletRecovery';
export const DEVICE_LIFETIME = 90 * 24 * 60 * 60 * 1000;

export function normalizePhone(value) {
  return typeof value === 'string' ? value.replace(/[\s-]/g, '') : '';
}

export function recoveryDevice(request) {
  return (request.headers.get('cookie') || '').match(/(?:^|;\s*)__Host-walletRecovery=([a-f0-9]{64})(?:;|$)/)?.[1] || '';
}

export function newRecoveryDevice() {
  return (crypto.randomUUID() + crypto.randomUUID()).replaceAll('-', '');
}

export async function deviceHash(device) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(device));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
}

export function deviceCookie(device) {
  return COOKIE_NAME + '=' + device + '; Path=/; Max-Age=' + Math.floor(DEVICE_LIFETIME / 1000) + '; Secure; HttpOnly; SameSite=Lax';
}

export function trustDevice(recovery, digest, now) {
  const existing = Array.isArray(recovery.devices) ? recovery.devices : [];
  recovery.devices = [...existing.filter(x => x.hash !== digest && x.end > now).slice(-4), { hash: digest, end: now + DEVICE_LIFETIME }];
}
