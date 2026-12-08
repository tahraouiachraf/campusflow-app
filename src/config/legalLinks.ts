import Constants from 'expo-constants';

const placeholderHosts = new Set(['example.com', 'example.org', 'example.net', 'your-school.com', 'your-ecole.example']);

const expoExtra = (Constants.expoConfig?.extra ?? {}) as Record<string, unknown>;

export function getConfiguredLegalUrl(kind: 'privacyPolicy' | 'termsOfUse' | 'support'): string | undefined {
  const key = { privacyPolicy: 'privacyPolicyUrl', termsOfUse: 'termsOfUseUrl', support: 'supportUrl' }[kind];
  const value = expoExtra[key];
  return getValidLegalUrl(typeof value === 'string' ? value : undefined);
}

/** Accept only public HTTPS destinations; empty and template URLs stay hidden. */
export function getValidLegalUrl(value?: string | null): string | undefined {
  const candidate = value?.trim();
  if (!candidate || /(?:placeholder|your[-_ ]?(?:school|ecole)|change[-_ ]?me|replace[-_ ]?me|todo)/i.test(candidate)) return undefined;
  try {
    const parsed = new URL(candidate);
    const host = parsed.hostname.toLowerCase();
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password || !host.includes('.') || placeholderHosts.has(host) || host.endsWith('.example.com') || /\.(?:example|invalid|test|localhost)$/i.test(host)) return undefined;
    return parsed.toString();
  } catch {
    return undefined;
  }
}
