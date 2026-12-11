import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { panel } from './styles';

const tones = {
  success: { box: 'bg-success-container border-success text-on-success-container', icon: 'check_circle' },
  warning: { box: 'bg-warning-container border-warning text-on-warning-container', icon: 'schedule' },
  error: { box: 'bg-error-container border-error text-on-error-container', icon: 'error' },
};
export type Tone = keyof typeof tones;

export function Alert({ tone, title, children }: { tone: Tone; title?: string; children?: ReactNode }) {
  return (
    <div className={`flex items-start gap-sm rounded border p-md text-body-sm ${tones[tone].box}`} role={tone === 'success' ? 'status' : 'alert'}>
      <Icon name={tones[tone].icon} className="text-[18px]" />
      <div className="flex-1">
        {title && <p className="font-label text-label-lg">{title}</p>}
        {children}
      </div>
    </div>
  );
}

const badges = {
  success: 'bg-success-container text-on-success-container',
  warning: 'bg-warning-container text-on-warning-container',
  error: 'bg-error-container text-on-error-container',
  muted: 'bg-surface-muted text-on-surface-muted',
};

export function Badge({ tone, children }: { tone: keyof typeof badges; children: ReactNode }) {
  return <span className={`inline-flex w-fit items-center rounded-sm px-sm py-xs font-label text-label-sm tabular-nums ${badges[tone]}`}>{children}</span>;
}

export function EmptyState({ icon, title, children, action }: { icon: string; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className={`${panel} flex flex-col items-center gap-md p-2xl text-center`}>
      <div className="flex h-[48px] w-[48px] items-center justify-center rounded-full bg-surface-muted text-on-surface-muted">
        <Icon name={icon} className="text-[24px]" />
      </div>
      <div className="flex max-w-md flex-col gap-xs">
        <h2 className="font-headline text-headline-md text-on-surface">{title}</h2>
        {children && <p className="text-body-md text-text-secondary">{children}</p>}
      </div>
      {action}
    </div>
  );
}

export function Skeleton({ rows = 2 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-md" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={`${panel} flex animate-pulse flex-col gap-md p-lg`}>
          <div className="h-[18px] w-[180px] rounded bg-surface-muted" />
          <div className="h-[24px] w-3/4 max-w-[320px] rounded bg-surface-muted" />
          <div className="h-[16px] w-2/3 max-w-[260px] rounded bg-surface-muted" />
        </div>
      ))}
    </div>
  );
}
