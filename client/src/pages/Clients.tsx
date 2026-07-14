import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import * as clientsApi from '../api/clients';
import type { Client } from '../types';
import { apiErrorMessage } from '../api/client';
import { Card, Button, Input, Label, Badge } from '../components/ui';

const emptyForm = { name: '', email: '', phone: '', accountBalance: 0, riskProfile: 'medium' as const };

export default function Clients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function load() {
    setIsLoading(true);
    clientsApi
      .listClients()
      .then(setClients)
      .catch((err) => setError(apiErrorMessage(err, 'Could not load clients')))
      .finally(() => setIsLoading(false));
  }

  useEffect(load, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      const client = await clientsApi.createClient(form);
      setClients((prev) => [client, ...prev]);
      setForm(emptyForm);
      setShowForm(false);
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not create client'));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    const previous = clients;
    setClients((prev) => prev.filter((c) => c._id !== id));
    try {
      await clientsApi.deleteClient(id);
    } catch (err) {
      setClients(previous);
      setError(apiErrorMessage(err, 'Could not delete client'));
    }
  }

  return (
    <div>
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-fg">Clients</h1>
          <p className="mt-1 text-sm text-muted">Everyone whose accounts you manage.</p>
        </div>
        <Button onClick={() => setShowForm((s) => !s)}>
          {showForm ? <X size={16} /> : <Plus size={16} />}
          {showForm ? 'Cancel' : 'Add client'}
        </Button>
      </header>

      {error && <p className="mb-4 text-sm text-loss">{error}</p>}

      {showForm && (
        <Card className="mb-6 p-5">
          <form onSubmit={handleCreate} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Label htmlFor="name">Name</Label>
              <Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <Label htmlFor="balance">Starting balance</Label>
              <Input
                id="balance"
                type="number"
                min={0}
                step="0.01"
                value={form.accountBalance}
                onChange={(e) => setForm({ ...form, accountBalance: Number(e.target.value) })}
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Adding…' : 'Add client'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        {isLoading ? (
          <p className="p-6 font-mono text-sm text-muted">loading clients…</p>
        ) : clients.length === 0 ? (
          <p className="p-6 text-sm text-faint">No clients yet. Add your first one above.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border-soft text-xs uppercase tracking-wide text-faint">
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Balance</th>
                <th className="px-5 py-3 font-medium">Risk</th>
                <th className="px-5 py-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c._id} className="border-b border-border-soft last:border-0 hover:bg-surface-2/40">
                  <td className="px-5 py-3 font-medium text-fg">{c.name}</td>
                  <td className="px-5 py-3 text-muted">{c.email}</td>
                  <td className="px-5 py-3 font-mono text-muted">
                    {c.accountBalance.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                  </td>
                  <td className="px-5 py-3">
                    <Badge tone={c.riskProfile === 'high' ? 'loss' : c.riskProfile === 'low' ? 'gain' : 'neutral'}>
                      {c.riskProfile}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => handleDelete(c._id)}
                      className="text-faint transition-colors hover:text-loss"
                      aria-label={`Delete ${c.name}`}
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
