import type { ApiEnvelope } from '../../shared/types/api';

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function firstValidationMessage(errors: unknown): string | null {
  if (!isRecord(errors)) return null;
  const first = Object.values(errors)[0];
  const value = Array.isArray(first) ? first[0] : first;
  return typeof value === 'string' && value.length > 0 ? value : null;
}

export async function apiRequest<T>(
  serverUrl: string,
  path: string,
  token?: string | null,
  options: RequestInit = {},
): Promise<T> {
  const url = serverUrl.replace(/\/$/, '') + '/api/v1' + path;
  return await new Promise<T>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open(options.method ?? 'GET', url, true);
    request.timeout = 25000;

    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...(options.headers && !Array.isArray(options.headers) && !(options.headers instanceof Headers)
        ? options.headers as Record<string, string>
        : {}),
    };
    if (options.headers instanceof Headers) {
      options.headers.forEach((value, key) => { headers[key] = value; });
    } else if (Array.isArray(options.headers)) {
      options.headers.forEach(([key, value]) => { headers[key] = value; });
    }
    Object.entries(headers).forEach(([key, value]) => request.setRequestHeader(key, value));

    const networkError = () => new ApiError(
      'Connexion impossible. Vérifiez le réseau et l’adresse de votre école.',
      0,
    );
    request.onerror = () => reject(networkError());
    request.ontimeout = () => reject(new ApiError('La connexion a expiré. Vérifiez votre réseau puis réessayez.', 0));
    request.onabort = () => reject(networkError());
    request.onload = () => {
      if (!request.status) {
        reject(networkError());
        return;
      }
      let payload: unknown = {};
      try { payload = JSON.parse(request.responseText || '{}') as unknown; } catch { payload = {}; }
      if (request.status < 200 || request.status >= 300) {
        const record = isRecord(payload) ? payload : {};
        const validation = firstValidationMessage(record.errors);
        const message = validation ?? (typeof record.message === 'string' ? record.message : null);
        reject(new ApiError(message ?? 'Erreur serveur (' + request.status + ').', request.status));
        return;
      }
      resolve((payload as ApiEnvelope<T>).data);
    };
    request.send(options.body == null ? null : options.body as XMLHttpRequestBodyInit);
  });
}
