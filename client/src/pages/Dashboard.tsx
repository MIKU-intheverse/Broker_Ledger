import { useEffect, useState } from 'react';
import { Users, Receipt, TrendingUp, TrendingDown } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { fetchDashboardSummary } from '../api/trades';
import type { DashboardSummary } from '../types';
import { apiErrorMessage } from '../api/client';
import StatCard from '../components/StatCard';
import { Card, Badge } from '../components/ui';

const currency = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export default function Dashboard() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardSummary()
      .then(setData)
      .catch((err) => setError(apiErrorMessage(err, 'Could not load dashboard data')));
  }, []);

  if (error) {
    return <p className="text-sm text-loss">{error}</p>;
  }

  if (!data) {
    return <p className="font-mono text-sm text-muted">loading dashboard…</p>;
  }

  const chartData = data.topSymbols.map((s) => ({ symbol: s.symbol, volume: Math.round(s.volume) }));

  return (
    <div>
      <header className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-fg">Overview</h1>
        <p className="mt-1 text-sm text-muted">A snapshot of your book of clients and recent trading activity.</p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Clients" value={String(data.clientCount)} icon={<Users size={16} />} />
        <StatCard label="Total trades" value={String(data.totalTrades)} icon={<Receipt size={16} />} />
        <StatCard
          label="Buy volume"
          value={currency(data.buyVolume)}
          tone="gain"
          icon={<TrendingUp size={16} />}
        />
        <StatCard
          label="Sell volume"
          value={currency(data.sellVolume)}
          tone="loss"
          icon={<TrendingDown size={16} />}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card className="p-5 lg:col-span-3">
          <h2 className="mb-4 font-display text-sm font-semibold text-fg">Top symbols by volume</h2>
          {chartData.length === 0 ? (
            <EmptyState message="No trades yet. Once you log trades, top symbols will show up here." />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-soft)" vertical={false} />
                <XAxis dataKey="symbol" stroke="var(--color-faint)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="var(--color-faint)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--color-surface-2)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(value) => currency(Number(value))}
                />
                <Bar dataKey="volume" fill="var(--color-amber)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="p-5 lg:col-span-2">
          <h2 className="mb-4 font-display text-sm font-semibold text-fg">Recent trades</h2>
          {data.recentTrades.length === 0 ? (
            <EmptyState message="Nothing logged yet." />
          ) : (
            <ul className="space-y-3">
              {data.recentTrades.map((t) => (
                <li key={t._id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-mono text-fg">{t.symbol}</p>
                    <p className="text-xs text-faint">
                      {typeof t.client === 'object' ? t.client.name : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge tone={t.side === 'buy' ? 'gain' : 'loss'}>{t.side}</Badge>
                    <p className="mt-1 font-mono text-xs text-muted">{t.quantity} @ {currency(t.price)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="grid h-40 place-items-center rounded-md border border-dashed border-border text-center text-sm text-faint">
      {message}
    </div>
  );
}
