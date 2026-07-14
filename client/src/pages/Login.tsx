import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiErrorMessage } from '../api/client';
import { Button, Input, Label } from '../components/ui';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not log in'));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      {/* Left: brand panel with a subtle animated price line */}
      <div className="relative hidden overflow-hidden bg-surface md:flex md:flex-col md:justify-between md:p-10">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-amber-soft font-display text-sm font-bold text-amber">B</span>
          <span className="font-display text-lg font-semibold">BrokerDash</span>
        </div>

        <div>
          <h1 className="max-w-sm font-display text-3xl font-semibold leading-tight text-fg">
            Every client, every trade, one screen.
          </h1>
          <p className="mt-3 max-w-sm text-sm text-muted">
            Track client accounts, log trades, and see portfolio activity at a glance.
          </p>
        </div>

        <svg viewBox="0 0 400 120" className="absolute inset-x-0 bottom-0 h-32 w-full opacity-40" preserveAspectRatio="none">
          <polyline
            points="0,90 40,70 80,85 120,50 160,60 200,30 240,45 280,20 320,35 360,10 400,25"
            fill="none"
            stroke="var(--color-amber)"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {/* Right: form */}
      <div className="flex items-center justify-center px-6 py-12">
        <form onSubmit={handleSubmit} className="w-full max-w-sm">
          <h2 className="font-display text-2xl font-semibold text-fg">Welcome back</h2>
          <p className="mt-1 text-sm text-muted">Sign in to your broker desk.</p>

          <div className="mt-8 space-y-4">
            <div>
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {error && <p className="mt-4 text-sm text-loss">{error}</p>}

          <Button type="submit" className="mt-6 w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>

          <p className="mt-6 text-center text-sm text-muted">
            New here?{' '}
            <Link to="/register" className="text-amber hover:underline">
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
