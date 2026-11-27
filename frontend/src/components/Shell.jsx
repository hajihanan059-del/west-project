import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABEL } from '../data';
import { Logo } from './ui';

const NAV = {
  resident: [
    { to: '/app', label: 'My requests', end: true },
    { to: '/app/requests/new', label: 'Request pickup' },
    { to: '/app/payments', label: 'Payments' },
  ],
  worker: [{ to: '/app', label: 'My jobs', end: true }],
  admin: [
    { to: '/app', label: 'Overview', end: true },
    { to: '/app/requests', label: 'Requests' },
    { to: '/app/payments', label: 'Payments' },
    { to: '/app/prices', label: 'Prices' },
    { to: '/app/people', label: 'People' },
    { to: '/app/reports', label: 'Reports' },
  ],
};

export default function Shell() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const links = NAV[user.role] || [];

  return (
    <div className="min-h-screen bg-sand text-ink">
      {open && (
        <button
          type="button"
          className="no-print fixed inset-0 z-30 bg-black/40 md:hidden"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-leaf-950 px-4 py-5 text-white transition md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Logo light />
        <p className="mt-2 px-1 text-xs text-white/60">Garissa waste collection</p>
        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `rounded-xl px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-white/15 text-white' : 'text-white/75 hover:bg-white/10 hover:text-white'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="rounded-2xl bg-white/10 p-3">
          <p className="text-sm font-medium">{user.name}</p>
          <p className="text-xs text-white/65">{ROLE_LABEL[user.role]} · {user.area}</p>
          <button type="button" onClick={logout} className="mt-3 text-sm text-gold hover:underline">
            Log out
          </button>
        </div>
      </aside>

      <div className="md:pl-64">
        <header className="no-print sticky top-0 z-20 flex items-center justify-between border-b border-black/5 bg-sand/90 px-4 py-3 backdrop-blur md:hidden">
          <Logo />
          <button type="button" className="rounded-lg border border-black/10 px-3 py-1.5 text-sm" onClick={() => setOpen(true)}>
            Menu
          </button>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
