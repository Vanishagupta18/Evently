import { Link } from 'react-router';

export function Logo({ to = '/', small = false }: { to?: string; small?: boolean }) {
  const box = small ? 'h-[26px] w-[26px]' : 'h-[28px] w-[28px]';
  return (
    <Link to={to} className="flex items-center gap-sm text-primary">
      <span className={`${box} flex items-center justify-center rounded bg-primary font-display text-title-md text-on-primary`} aria-hidden="true">E</span>
      <span className="font-display text-headline-md tracking-tight text-primary">Evently</span>
    </Link>
  );
}
