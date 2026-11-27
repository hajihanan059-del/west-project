import { Link } from 'react-router-dom';
import { PAYMENT_LABEL, REQUEST_LABEL } from '../data';

export function Logo({ light = false }) {
  return (
    <span className={`flex items-center gap-2 font-display text-xl tracking-tight ${light ? 'text-white' : 'text-leaf-950'}`}>
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="10" fill={light ? '#f3efe6' : '#174f34'} />
        <path d="M10 14h12l-1.2 9.2a2 2 0 0 1-2 1.8h-5.6a2 2 0 0 1-2-1.8L10 14z" fill={light ? '#174f34' : '#f3efe6'} />
        <path d="M13 14c.2-2.6 1.7-4.6 3.2-6 1.3 1.6 2.7 3.4 2.8 6" fill="none" stroke="#c8922a" strokeWidth="1.7" />
      </svg>
      Safisha
    </span>
  );
}

const buttonStyles = {
  primary: 'bg-leaf-800 text-white hover:bg-leaf-900',
  secondary: 'border border-black/10 bg-white text-ink hover:bg-sand',
  gold: 'bg-gold text-leaf-950 hover:bg-amber-500',
  danger: 'bg-red-700 text-white hover:bg-red-800',
  ghost: 'text-leaf-800 hover:bg-leaf-50',
};

export function Button({ variant = 'primary', className = '', children, ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${buttonStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Alert({ type = 'error', children }) {
  const styles = {
    error: 'border-red-200 bg-red-50 text-red-800',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    info: 'border-amber-200 bg-amber-50 text-amber-950',
  };
  return <div className={`rounded-xl border px-3 py-2 text-sm ${styles[type]}`}>{children}</div>;
}

export function Loading({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-sm text-ink/70">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-leaf-700 border-t-transparent" />
      {label}
    </div>
  );
}

export function PageHeader({ eyebrow, title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.16em] text-leaf-700">{eyebrow}</p>}
        <h1 className="font-display text-3xl tracking-tight text-leaf-950 sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-ink/70">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Empty({ title, body, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-leaf-800/25 bg-white px-6 py-14 text-center">
      <h2 className="font-display text-2xl text-leaf-950">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-ink/70">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

const requestTone = {
  pending: 'bg-amber-100 text-amber-950',
  assigned: 'bg-sky-100 text-sky-950',
  on_the_way: 'bg-orange-100 text-orange-950',
  collected: 'bg-leaf-100 text-leaf-900',
  completed: 'bg-leaf-800 text-white',
};

const paymentTone = {
  unpaid: 'bg-stone-200 text-stone-800',
  pending: 'bg-amber-100 text-amber-950',
  paid: 'bg-emerald-100 text-emerald-950',
  failed: 'bg-red-100 text-red-800',
};

export function StatusBadge({ status }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${requestTone[status] || 'bg-stone-100'}`}>
      {REQUEST_LABEL[status] || status}
    </span>
  );
}

export function PaymentBadge({ status }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${paymentTone[status] || 'bg-stone-100'}`}>
      {PAYMENT_LABEL[status] || status}
    </span>
  );
}

export function Stars({ value = 0, onChange }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((score) => (
        <button
          key={score}
          type="button"
          onClick={() => onChange?.(score)}
          className={`text-2xl leading-none ${score <= value ? 'text-gold' : 'text-black/15'} ${onChange ? '' : 'cursor-default'}`}
          aria-label={`${score} star${score > 1 ? 's' : ''}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export function RequestCard({ request }) {
  return (
    <Link to={`/app/requests/${request._id}`} className="card block p-4 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium text-leaf-950">{request.wasteName}</p>
          <p className="mt-1 text-sm text-ink/60">
            {request.code} · {request.area}
          </p>
        </div>
        <StatusBadge status={request.status} />
      </div>
      <div className="mt-4 flex items-center justify-between text-sm">
        <PaymentBadge status={request.paymentStatus} />
        <span className="font-semibold text-leaf-900">{request.fee != null ? `KES ${Number(request.fee).toLocaleString('en-KE')}` : ''}</span>
      </div>
    </Link>
  );
}
