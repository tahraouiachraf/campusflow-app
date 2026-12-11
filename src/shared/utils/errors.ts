import { ApiError, ApiTimeoutError } from '../../services/http/apiClient';
import type { Language } from '../../i18n';
import { t } from '../../i18n';

export function errorMessage(error: unknown, language: Language = 'fr') {
  let key = 'Une erreur est survenue.';
  if (error instanceof ApiError) {
    if (error.status === 401) key = 'Votre session a expiré. Connectez-vous de nouveau.';
    else if (error.status === 403) key = 'Accès refusé. Vérifiez les autorisations de votre compte.';
    else if (error.status === 404) key = 'La ressource demandée est indisponible.';
    else if (error.status === 422) key = 'Certaines informations sont invalides. Vérifiez les champs et réessayez.';
    else if (error.status === 429) key = 'Trop de demandes. Patientez un instant puis réessayez.';
    else if (error.status >= 500) key = 'Le service est temporairement indisponible. Réessayez plus tard.';
    else if (error instanceof ApiTimeoutError) key = 'La connexion a expiré. Vérifiez votre réseau puis réessayez.';
    else if (error.status === 0) key = 'Connexion impossible. Vérifiez le réseau et l’adresse de votre école.';
  }
  return t(language, key);
}
