// Site-wide password gate helpers. Edge-compatible (Web Crypto only).
// The access cookie holds an HMAC derived from SITE_PASSWORD, never the password itself.

export const ACCESS_COOKIE = 'fifthdegree_access'
export const ACCESS_MAX_AGE = 60 * 60 * 24 * 30 // 30 days

const TOKEN_MESSAGE = 'fifthdegree-site-gate-v1'

const encoder = new TextEncoder()

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/** Deterministic HMAC-SHA256 token: key = password, message = fixed gate label. */
export async function accessToken(password: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(TOKEN_MESSAGE))
  return toHex(sig)
}

/**
 * Constant-time string comparison. Both inputs are hashed first so the
 * comparison always runs over equal-length digests and leaks no length info.
 */
export async function constantTimeEqual(a: string, b: string): Promise<boolean> {
  const [da, db] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(a)),
    crypto.subtle.digest('SHA-256', encoder.encode(b)),
  ])
  const ua = new Uint8Array(da)
  const ub = new Uint8Array(db)
  let diff = 0
  for (let i = 0; i < ua.length; i++) diff |= ua[i] ^ ub[i]
  return diff === 0
}

/** Only allow same-site relative paths ("/x"), never "//host" or "/\\host". */
export function safeNextPath(value: string | null | undefined): string {
  if (!value) return '/'
  if (!value.startsWith('/')) return '/'
  if (value.startsWith('//') || value.startsWith('/\\')) return '/'
  if (value === '/unlock' || value.startsWith('/unlock?') || value.startsWith('/unlock/')) return '/'
  return value
}
