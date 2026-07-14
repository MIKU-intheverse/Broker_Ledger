export interface User {
  _id: string;
  name: string;
  employeeId: string;
  username: string;
  role: 'broker' | 'admin';
}

export interface Client {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  accountBalance: number;
  riskProfile: 'low' | 'medium' | 'high';
  notes?: string;
  createdAt: string;
}

export type TradeSide = 'buy' | 'sell';

export interface Trade {
  _id: string;
  client: { _id: string; name: string } | string;
  symbol: string;
  side: TradeSide;
  quantity: number;
  price: number;
  total?: number;
  tradedAt: string;
}

export interface DashboardSummary {
  clientCount: number;
  totalTrades: number;
  totalVolume: number;
  buyVolume: number;
  sellVolume: number;
  topSymbols: { symbol: string; trades: number; volume: number }[];
  recentTrades: Trade[];
}
