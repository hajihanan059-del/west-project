import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-sand px-4 text-center">
      <p className="font-display text-6xl text-leaf-950">404</p>
      <p className="mt-2 text-ink/70">That page is not part of Safisha.</p>
      <Link to="/" className="mt-5 text-sm font-medium text-leaf-800 underline">
        Back to the start
      </Link>
    </div>
  );
}
