/** Small, deterministic rules shared by the login screen and focused tests. */
export type CredentialErrors = { username?: 'Identifiant obligatoire'; password?: 'Mot de passe obligatoire' };

export function validateCredentials(username: string, password: string): CredentialErrors {
  return {
    ...(!username.trim() ? { username: 'Identifiant obligatoire' as const } : {}),
    ...(!password ? { password: 'Mot de passe obligatoire' as const } : {}),
  };
}

export function loginErrorKey(status: number, detail = ''): string {
  if (status === 401 || status === 422) return 'Identifiant ou mot de passe incorrect.';
  if (status === 408 || status === 504 || (status === 0 && /expir|timeout|timed out/i.test(detail))) {
    return 'La connexion a expiré. Vérifiez votre réseau puis réessayez.';
  }
  if (status === 0) return 'Impossible de se connecter. Vérifiez votre connexion Internet.';
  if (status === 403) return 'Accès refusé. Vérifiez les autorisations de votre compte.';
  if (status >= 500) return 'Le service est temporairement indisponible. Veuillez réessayer.';
  return 'Impossible de se connecter pour le moment. Réessayez.';
}

export function sessionRestoreErrorKey(status: number): string {
  if (status === 401) return 'Votre session a expiré. Veuillez vous reconnecter.';
  if (status === 0) return 'Impossible de vérifier votre session. Vérifiez votre connexion Internet.';
  if (status >= 500) return 'Le service est temporairement indisponible. Veuillez réessayer.';
  return 'Impossible de vérifier votre session. Veuillez vous reconnecter.';
}
