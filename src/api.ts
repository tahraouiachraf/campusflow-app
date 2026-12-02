export type ApiEnvelope<T> = { data: T; meta?: { api_version: string } };

export type ApiSchool = {
  id: string;
  name: string;
  code: string;
  city?: string | null;
  roles: string[];
  permissions: Record<string, boolean>;
  current_year: { id: string; name: string; starts_on: string; ends_on: string } | null;
};

export type ApiStudent = {
  enrollment_id: string;
  student_id: string;
  first_name: string;
  last_name: string;
  reference: string;
  classroom: string | null;
  level: string | null;
  status: string;
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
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
      let payload: any = {};
      try { payload = JSON.parse(request.responseText || '{}'); } catch { payload = {}; }
      if (request.status < 200 || request.status >= 300) {
        const validation = payload?.errors ? Object.values(payload.errors).flat()[0] : null;
        reject(new ApiError(String(validation || payload?.message || 'Erreur serveur (' + request.status + ').'), request.status));
        return;
      }
      resolve((payload as ApiEnvelope<T>).data);
    };
    request.send(options.body == null ? null : options.body as XMLHttpRequestBodyInit);
  });
}

export function money(cents?: number | null): string {
  const [whole, decimals] = ((cents ?? 0) / 100).toFixed(2).split('.');
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')},${decimals} MAD`;
}

export function localDate(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
