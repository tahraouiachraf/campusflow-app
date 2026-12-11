/** Accept HTTPS everywhere; allow HTTP only when the caller explicitly enables development mode. */
export function isAllowedServerUrl(value: string, allowInsecureHttp = false) {
  try {
    const parsed = new URL(value);
    return Boolean(parsed.hostname && !parsed.username && !parsed.password
      && (parsed.protocol === 'https:' || (allowInsecureHttp && parsed.protocol === 'http:')));
  } catch {
    return false;
  }
}
