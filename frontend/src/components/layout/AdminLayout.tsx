import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { useAuth } from '../../auth/AuthContext';
import { Icon } from '../ui/Icon';
import { Logo } from './Logo';
import { UserChip } from './UserChip';

const NEW_EVENT = '/admin/events/new';

const nav = [
  { to: '/admin', label: 'Overview', icon: 'dashboard' },
  { to: '/admin/events', label: 'Manage Events', icon: 'event' },
  { to: NEW_EVENT, label: 'Add New Event', icon: 'add_circle' },
  { to: '/admin/bookings', label: 'Bookings', icon: 'confirmation_number' },
];

const item = 'flex items-center gap-sm rounded p-sm font-label text-label-lg transition-colors duration-state-change';
const idle = 'text-text-secondary hover:bg-surface-muted hover:text-on-surface';

function pageFor(pathname: string) {
  if (pathname.endsWith('/new')) return { title: 'Add New Event', back: true };
  if (pathname.endsWith('/edit')) return { title: 'Edit Event', back: true };
  if (pathname.endsWith('/seats')) return { title: 'Add Seats', back: true };
  return { title: nav.find((n) => n.to === pathname)?.label ?? 'Admin', back: false };
}

export function AdminLayout() {
  const { signOut } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  const { title, back } = pageFor(pathname);
  const active = (to: string) => {
    if (to === '/admin') return pathname === to;
    if (to === '/admin/events') return pathname.startsWith(to) && pathname !== NEW_EVENT;
    return pathname.startsWith(to);
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {open && <div className="fixed inset-0 z-40 bg-on-surface/40 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`${open ? 'flex' : 'hidden'} fixed inset-y-0 left-0 z-50 w-[240px] shrink-0 flex-col justify-between border-r border-border bg-surface p-md lg:sticky lg:top-0 lg:flex lg:h-screen`}>
        <div className="flex flex-col gap-xl">
          <div className="flex items-center justify-between px-sm pt-xs">
            <Logo to="/admin" small />
            <span className="rounded-sm bg-surface-muted px-xs py-[2px] font-label text-label-sm text-on-surface-muted">Admin</span>
          </div>
          <nav aria-label="Admin navigation" className="flex flex-col gap-xs">
            {nav.map(({ to, label, icon }) => (
              <Link key={to} to={to} aria-current={active(to) ? 'page' : undefined} className={`${item} ${active(to) ? 'bg-primary text-on-primary' : idle}`}>
                <Icon name={icon} className="text-[18px]" />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex flex-col gap-xs border-t border-border pt-md">
          <Link to="/" className={`${item} ${idle}`}><Icon name="open_in_new" className="text-[18px]" /><span>View Site</span></Link>
          <button type="button" onClick={signOut} className={`${item} text-text-secondary hover:bg-error-container hover:text-on-error-container`}>
            <Icon name="logout" className="text-[18px]" /><span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[64px] items-center justify-between gap-md border-b border-border bg-surface px-md lg:px-xl">
          <div className="flex items-center gap-sm">
            <button type="button" aria-label="Open navigation" onClick={() => setOpen(true)}
              className="inline-flex h-[38px] w-[38px] items-center justify-center rounded border border-border text-on-surface hover:bg-surface-muted lg:hidden">
              <Icon name="menu" className="text-[20px]" />
            </button>
            {back && (
              <Link to="/admin/events" aria-label="Back to Manage Events" className="inline-flex h-[36px] w-[36px] items-center justify-center rounded border border-border text-on-surface hover:bg-surface-muted">
                <Icon name="arrow_back" className="text-[18px]" />
              </Link>
            )}
            <h1 className="font-headline text-headline-md text-on-surface">{title}</h1>
          </div>
          <UserChip compact />
        </header>
        <Outlet />
      </div>
    </div>
  );
}
