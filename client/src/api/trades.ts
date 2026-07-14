import { api } from './client';
import type { Trade, DashboardSummary } from '../types';

export function listTrades(clientId?: string) {
  return api
    .get<{ trades: Trade[] }>('/trades', { params: clientId ? { client: clientId } : {} })
    .then((r) => r.data.trades);
}

export function createTrade(payload: {
  client: string;
  symbol: string;
  side: 'buy' | 'sell';
  quantity: number;
  price: number;
  tradedAt?: string;
}) {
  return api.post<{ trade: Trade }>('/trades', payload).then((r) => r.data.trade);
}

export interface UploadResult {
  message: string;
  imported: number;
  skipped: number;
  errors: string[];
}

export function uploadTradesCsv(clientId: string, file: File) {
  const form = new FormData();
  form.append('client', clientId);
  form.append('file', file);
  return api
    .post<UploadResult>('/trades/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((r) => r.data);
}

export function deleteTrade(id: string) {
  return api.delete(`/trades/${id}`);
}

export function fetchDashboardSummary() {
  return api.get<DashboardSummary>('/dashboard/summary').then((r) => r.data);
}
