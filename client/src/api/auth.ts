import { api } from './client';
import type { User } from '../types';

export interface AuthResponse {
  token: string;
  user: User;
  message: string;
}

export function register(payload: {
  name: string;
  employeeId: string;
  username: string;
  password: string;
}) {
  return api.post<AuthResponse>('/auth/register', payload).then((r) => r.data);
}

export function login(payload: { username: string; password: string }) {
  return api.post<AuthResponse>('/auth/login', payload).then((r) => r.data);
}

export function fetchMe() {
  return api.get<{ user: User }>('/auth/me').then((r) => r.data.user);
}
