import { useAuth } from '../../auth/AuthContext';
import { initials } from '../../lib/format';

export function UserChip({ logout = false, compact = false }: { logout?: boolean; compact?: boolean }) {
  const { user, signOut } = useAuth();
  if (!user) return null;
  return (
    <div className="flex items-center gap-sm rounded border border-border bg-background px-sm py-xs">
      <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-primary font-label text-label-sm text-on-primary">{initials(user.name)}</span>
      <span className={`font-label text-label-lg text-on-surface ${compact ? 'hidden sm:inline' : ''}`}>{user.name}</span>
      {logout && (
        <button type="button" onClick={signOut} className="ml-xs border-l border-border pl-xs text-label-sm text-text-secondary hover:text-on-surface">
          Logout
        </button>
      )}
    </div>
  );
}
