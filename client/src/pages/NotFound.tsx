import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="grid h-screen place-items-center bg-ink text-center">
      <div>
        <p className="font-mono text-sm text-faint">404</p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-fg">Page not found</h1>
        <Link to="/" className="mt-4 inline-block text-sm text-amber hover:underline">
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
