import { apiRequest } from '@/services/http/apiClient';
import type { ApiSchool } from '@/shared/types/api';
import type { LoginResult, UserProfile } from '@/types';

export function authenticate(serverUrl: string, username: string, password: string) {
  return apiRequest<LoginResult>(serverUrl, '/auth/login', null, {
    method: 'POST',
    body: JSON.stringify({ username, password, device_name: 'CampusFlow mobile' }),
  });
}

export function fetchCurrentUser(serverUrl: string, token: string) {
  return apiRequest<UserProfile>(serverUrl, '/me', token);
}

export function fetchAccessibleSchools(serverUrl: string, token: string) {
  return apiRequest<ApiSchool[]>(serverUrl, '/schools', token);
}

export function endSession(serverUrl: string, token: string) {
  return apiRequest(serverUrl, '/auth/logout', token, { method: 'POST' });
}

export function updatePassword(serverUrl: string, token: string, currentPassword: string, newPassword: string, confirmation: string) {
  return apiRequest(serverUrl, '/auth/password', token, {
    method: 'POST',
    body: JSON.stringify({ current_password: currentPassword, password: newPassword, password_confirmation: confirmation }),
  });
}
