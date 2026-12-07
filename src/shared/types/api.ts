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
