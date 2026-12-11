// Class recipes taken from the Stitch screens, shared by buttons and links.
const base =
  'inline-flex items-center justify-center gap-sm rounded font-label text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed';

const variants = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover disabled:bg-surface-muted disabled:text-text-secondary',
  secondary: 'border border-border bg-surface text-on-surface hover:bg-surface-muted disabled:opacity-50',
  danger: 'border border-border bg-surface text-error hover:bg-error-container',
  destructive: 'bg-error text-on-error hover:opacity-90',
};

const sizes = {
  sm: 'px-sm py-xs !text-label-sm',
  md: 'px-md py-sm',
  lg: 'min-h-[42px] px-lg py-sm',
  xl: 'px-lg py-md',
};

export const button = (variant: keyof typeof variants = 'primary', size: keyof typeof sizes = 'md', extra = '') =>
  `${base} ${variants[variant]} ${sizes[size]} ${extra}`;

export const control =
  'w-full rounded border bg-surface px-md py-sm text-body-md text-on-surface placeholder:text-text-secondary focus:border-primary focus:ring-1 focus:ring-primary';

export const panel = 'rounded-lg border border-border bg-surface';
