import { api } from './client';
import type { Client } from '../types';

export type ClientInput = Omit<Client, '_id' | 'createdAt'>;

export function listClients() {
  return api.get<{ clients: Client[] }>('/clients').then((r) => r.data.clients);
}

export function createClient(payload: Partial<ClientInput>) {
  return api.post<{ client: Client }>('/clients', payload).then((r) => r.data.client);
}

export function updateClient(id: string, payload: Partial<ClientInput>) {
  return api.put<{ client: Client }>(`/clients/${id}`, payload).then((r) => r.data.client);
}

export function deleteClient(id: string) {
  return api.delete(`/clients/${id}`);
}
