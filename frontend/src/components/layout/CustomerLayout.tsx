import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { useAuth } from '../../auth/AuthContext';
import { Icon } from '../ui/Icon';
import { button } from '../ui/styles';
import { Logo } from './Logo';
import { UserChip } from './UserChip';

const links = [
  { to: '/', label: 'Explore Events', needsLogin: false },
  { to: '/bookings', label: 'My Bookings', needsLogin: true },
];

export function CustomerLayout() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const isAdmin = user?.role === 'ADMIN';
  const visible = links.filter((link) => user || !link.needsLogin);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="mx-auto flex h-[68px] max-w-[1200px] items-center justify-between gap-md px-md md:px-lg">
          <Logo />
          <nav aria-label="Primary" className="hidden items-center gap-lg md:flex">
            {visible.map(({ to, label }) => (
              <NavLink key={to} to={to} end className={({ isActive }) =>
                `font-label text-label-lg ${isActive ? 'border-b-2 border-primary py-xs text-primary' : 'text-text-secondary hover:text-on-surface'}`}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-sm md:flex">
            {isAdmin && (
              <Link to="/admin" className={button('primary', 'sm')}>
                <Icon name="dashboard" className="text-[18px]" /><span>Admin Dashboard</span>
              </Link>
            )}
            {user ? <UserChip logout /> : (
              <>
                <Link to="/admin/login" className="mr-xs inline-flex items-center gap-xs font-label text-label-lg text-text-secondary hover:text-on-surface">
                  <Icon name="admin_panel_settings" className="text-[18px]" /><span>Admin Access</span>
                </Link>
                <Link to="/login" className={button('secondary')}>Login</Link>
                <Link to="/register" className={button('primary')}>Register</Link>
              </>
            )}
          </div>
          <button type="button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(!open)}
            className="inline-flex h-[40px] w-[40px] items-center justify-center rounded border border-border text-on-surface hover:bg-surface-muted md:hidden">
            <Icon name="menu" className="text-[20px]" />
          </button>
        </div>
        {open && (
          <nav aria-label="Mobile" className="flex flex-col gap-sm border-t border-border bg-surface p-md md:hidden">
            {visible.map(({ to, label }) => (
              <NavLink key={to} to={to} end className={({ isActive }) =>
                `rounded p-sm font-label text-label-lg ${isActive ? 'bg-surface-muted text-primary' : 'text-on-surface'}`}>
                {label}
              </NavLink>
            ))}
            {isAdmin && (
              <Link to="/admin" className={button('primary')}>
                <Icon name="dashboard" className="text-[18px]" /><span>Admin Dashboard</span>
              </Link>
            )}
            {user ? <button type="button" onClick={signOut} className={button('secondary')}>Logout</button> : (
              <>
                <Link to="/login" className={button('secondary')}>Login</Link>
                <Link to="/register" className={button('primary')}>Register</Link>
                <Link to="/admin/login" className="flex items-center justify-center gap-xs rounded p-sm font-label text-label-lg text-text-secondary hover:text-on-surface">
                  <Icon name="admin_panel_settings" className="text-[18px]" /><span>Admin Access</span>
                </Link>
              </>
            )}
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-md px-md py-xl sm:flex-row sm:items-center md:px-lg">
          <div className="flex items-center gap-md">
            <span className="font-display text-title-md text-primary">Evently</span>
            <span className="text-body-sm text-text-secondary">Discover events. Make memories.</span>
          </div>
          <div className="flex flex-wrap items-center gap-lg text-body-sm text-text-secondary">
            {visible.map(({ to, label }) => <Link key={to} to={to} className="hover:text-on-surface">{label}</Link>)}
            {isAdmin && <Link to="/admin" className="hover:text-on-surface">Admin Dashboard</Link>}
            {!user && <Link to="/admin/login" className="hover:text-on-surface">Admin Access</Link>}
            <span>© {new Date().getFullYear()} Evently</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
