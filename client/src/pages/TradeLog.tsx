import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Upload, Trash2 } from 'lucide-react';
import * as tradesApi from '../api/trades';
import * as clientsApi from '../api/clients';
import type { Client, Trade } from '../types';
import { apiErrorMessage } from '../api/client';
import { Card, Button, Input, Label, Badge } from '../components/ui';

const emptyForm: { client: string; symbol: string; side: 'buy' | 'sell'; quantity: string; price: string } = {
  client: '',
  symbol: '',
  side: 'buy',
  quantity: '',
  price: '',
};

export default function TradeLog() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [uploadClient, setUploadClient] = useState('');
  const [uploadResult, setUploadResult] = useState<tradesApi.UploadResult | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function load() {
    setIsLoading(true);
    Promise.all([tradesApi.listTrades(), clientsApi.listClients()])
      .then(([t, c]) => {
        setTrades(t);
        setClients(c);
        if (c.length > 0) {
          setForm((f) => ({ ...f, client: f.client || c[0]._id }));
          setUploadClient((prev) => prev || c[0]._id);
        }
      })
      .catch((err) => setError(apiErrorMessage(err, 'Could not load trade data')))
      .finally(() => setIsLoading(false));
  }

  useEffect(load, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      const trade = await tradesApi.createTrade({
        client: form.client,
        symbol: form.symbol,
        side: form.side,
        quantity: Number(form.quantity),
        price: Number(form.price),
      });
      setTrades((prev) => [trade, ...prev]);
      setForm((f) => ({ ...emptyForm, client: f.client }));
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not log trade'));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleUpload() {
    const file = fileInputRef.current?.files?.[0];
    if (!file || !uploadClient) return;
    setIsUploading(true);
    setError('');
    setUploadResult(null);
    try {
      const result = await tradesApi.uploadTradesCsv(uploadClient, file);
      setUploadResult(result);
      load();
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not upload CSV'));
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function handleDelete(id: string) {
    const previous = trades;
    setTrades((prev) => prev.filter((t) => t._id !== id));
    try {
      await tradesApi.deleteTrade(id);
    } catch (err) {
      setTrades(previous);
      setError(apiErrorMessage(err, 'Could not delete trade'));
    }
  }

  return (
    <div>
      <header className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-fg">Trade log</h1>
        <p className="mt-1 text-sm text-muted">Log trades one at a time, or import a batch from a CSV.</p>
      </header>

      {error && <p className="mb-4 text-sm text-loss">{error}</p>}

      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 font-display text-sm font-semibold text-fg">Log a trade</h2>
          <form onSubmit={handleCreate} className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <Label htmlFor="client">Client</Label>
              <select
                id="client"
                required
                value={form.client}
                onChange={(e) => setForm({ ...form, client: e.target.value })}
                className="w-full rounded-md border border-border bg-surface-2 px-3 py-2 text-sm text-fg focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
              >
                <option value="" disabled>
                  Select a client…
                </option>
                {clients.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="symbol">Symbol</Label>
              <Input
                id="symbol"
                required
                placeholder="AAPL"
                value={form.symbol}
                onChange={(e) => setForm({ ...form, symbol: e.target.value.toUpperCase() })}
              />
            </div>
            <div>
              <Label htmlFor="side">Side</Label>
              <select
                id="side"
                value={form.side}
                onChange={(e) => setForm({ ...form, side: e.target.value as 'buy' | 'sell' })}
                className="w-full rounded-md border border-border bg-surface-2 px-3 py-2 text-sm text-fg focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
              >
                <option value="buy">Buy</option>
                <option value="sell">Sell</option>
              </select>
            </div>
            <div>
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                min={0.0001}
                step="any"
                required
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="price">Price</Label>
              <Input
                id="price"
                type="number"
                min={0}
                step="0.01"
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>
            <div className="col-span-2">
              <Button type="submit" disabled={isSubmitting || clients.length === 0} className="w-full">
                {isSubmitting ? 'Logging…' : 'Log trade'}
              </Button>
              {clients.length === 0 && (
                <p className="mt-2 text-xs text-faint">Add a client first before logging trades.</p>
              )}
            </div>
          </form>
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 font-display text-sm font-semibold text-fg">Import from CSV</h2>
          <p className="mb-4 text-xs text-faint">
            Columns: <code className="font-mono text-amber">symbol,side,quantity,price,tradedAt</code> (tradedAt optional).
          </p>
          <div className="space-y-3">
            <div>
              <Label htmlFor="uploadClient">Client</Label>
              <select
                id="uploadClient"
                value={uploadClient}
                onChange={(e) => setUploadClient(e.target.value)}
                className="w-full rounded-md border border-border bg-surface-2 px-3 py-2 text-sm text-fg focus:border-amber focus:outline-none focus:ring-1 focus:ring-amber"
              >
                <option value="" disabled>
                  Select a client…
                </option>
                {clients.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <input ref={fileInputRef} type="file" accept=".csv,text/csv" className="w-full text-sm text-muted file:mr-3 file:rounded-md file:border-0 file:bg-surface-3 file:px-3 file:py-2 file:text-sm file:text-fg" />
            <Button onClick={handleUpload} disabled={isUploading || !uploadClient} variant="ghost" className="w-full">
              <Upload size={16} />
              {isUploading ? 'Uploading…' : 'Upload CSV'}
            </Button>
          </div>

          {uploadResult && (
            <div className="mt-4 rounded-md border border-border-soft bg-surface-2 p-3 text-xs">
              <p className="text-fg">{uploadResult.message}</p>
              {uploadResult.errors.length > 0 && (
                <ul className="mt-2 list-disc space-y-0.5 pl-4 text-loss">
                  {uploadResult.errors.slice(0, 5).map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </Card>
      </div>

      <Card>
        {isLoading ? (
          <p className="p-6 font-mono text-sm text-muted">loading trades…</p>
        ) : trades.length === 0 ? (
          <p className="p-6 text-sm text-faint">No trades logged yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border-soft text-xs uppercase tracking-wide text-faint">
                <th className="px-5 py-3 font-medium">Client</th>
                <th className="px-5 py-3 font-medium">Symbol</th>
                <th className="px-5 py-3 font-medium">Side</th>
                <th className="px-5 py-3 font-medium">Qty</th>
                <th className="px-5 py-3 font-medium">Price</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {trades.map((t) => (
                <tr key={t._id} className="border-b border-border-soft last:border-0 hover:bg-surface-2/40">
                  <td className="px-5 py-3 text-muted">{typeof t.client === 'object' ? t.client.name : ''}</td>
                  <td className="px-5 py-3 font-mono text-fg">{t.symbol}</td>
                  <td className="px-5 py-3">
                    <Badge tone={t.side === 'buy' ? 'gain' : 'loss'}>{t.side}</Badge>
                  </td>
                  <td className="px-5 py-3 font-mono text-muted">{t.quantity}</td>
                  <td className="px-5 py-3 font-mono text-muted">
                    {t.price.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                  </td>
                  <td className="px-5 py-3 text-muted">{new Date(t.tradedAt).toLocaleDateString()}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => handleDelete(t._id)}
                      className="text-faint transition-colors hover:text-loss"
                      aria-label="Delete trade"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
