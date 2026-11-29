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
  let response: Response;
  try {
    response = await fetch(`${serverUrl.replace(/\/$/, '')}/api/v1${path}`, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError('Connexion impossible. Vérifiez le réseau et l’adresse de votre école.', 0);
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const validation = payload?.errors ? Object.values(payload.errors).flat()[0] : null;
    throw new ApiError(String(validation || payload?.message || `Erreur serveur (${response.status}).`), response.status);
  }
  return (payload as ApiEnvelope<T>).data;
}

export function money(cents?: number | null): string {
  const [whole, decimals] = ((cents ?? 0) / 100).toFixed(2).split('.');
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')},${decimals} MAD`;
}

export function localDate(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
