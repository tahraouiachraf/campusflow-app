import type { ApiEnvelope } from '../../shared/types/api';

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export const API_REQUEST_TIMEOUT_MS = 25_000;

export class ApiCancellationError extends Error {
  constructor() {
    super('La requête a été annulée.');
    this.name = 'ApiCancellationError';
  }
}

export class ApiTimeoutError extends ApiError {
  constructor() {
    super('La connexion a expiré. Vérifiez votre réseau puis réessayez.', 0);
    this.name = 'ApiTimeoutError';
  }
}

export function isApiCancellation(error: unknown): error is ApiCancellationError {
  return error instanceof ApiCancellationError;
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
    const signal = options.signal;
    if (signal?.aborted) {
      reject(new ApiCancellationError());
      return;
    }

    let settled = false;
    const cleanup = () => {
      signal?.removeEventListener('abort', abortRequest);
      request.onload = null;
      request.onerror = null;
      request.ontimeout = null;
      request.onabort = null;
    };
    const settle = (callback: () => void) => {
      if (settled) return;
      settled = true;
      cleanup();
      callback();
    };
    const abortRequest = () => {
      if (settled) return;
      try { request.abort(); } catch { /* A request may not have been opened yet. */ }
      settle(() => reject(new ApiCancellationError()));
    };

    request.open(options.method ?? 'GET', url, true);
    request.timeout = API_REQUEST_TIMEOUT_MS;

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
    request.onerror = () => settle(() => reject(networkError()));
    request.ontimeout = () => settle(() => reject(new ApiTimeoutError()));
    request.onabort = () => settle(() => reject(new ApiCancellationError()));
    request.onload = () => {
      if (!request.status) {
        settle(() => reject(networkError()));
        return;
      }
      let payload: unknown = {};
      try { payload = JSON.parse(request.responseText || '{}') as unknown; } catch { payload = {}; }
      if (request.status < 200 || request.status >= 300) {
        const record = isRecord(payload) ? payload : {};
        const validation = firstValidationMessage(record.errors);
        const message = validation ?? (typeof record.message === 'string' ? record.message : null);
        settle(() => reject(new ApiError(message ?? 'Erreur serveur (' + request.status + ').', request.status)));
        return;
      }
      settle(() => resolve((payload as ApiEnvelope<T>).data));
    };
    signal?.addEventListener('abort', abortRequest, { once: true });
    try {
      request.send(options.body == null ? null : options.body as XMLHttpRequestBodyInit);
    } catch {
      settle(() => reject(networkError()));
    }
  });
}
