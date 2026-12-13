import { useState } from 'react';
import { categoryIcon } from '../../lib/events';
import { Icon } from './Icon';

interface Props {
  src: string | null;
  alt: string;
  /** Chooses the fallback artwork when there is no picture or it cannot be loaded. */
  category?: string;
}

/**
 * Fills its parent (which sets the aspect ratio) and crops the picture to fit.
 * A missing or broken picture is replaced by a category panel, so the browser's
 * broken-image icon is never shown.
 */
export function CoverImage({ src, alt, category = '' }: Props) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <div data-cover-fallback className="flex h-full w-full flex-col items-center justify-center gap-xs bg-gradient-to-br from-surface-muted to-background text-text-secondary">
        <Icon name={categoryIcon(category)} className="text-[44px] text-primary/60" />
        {category && <span className="px-md text-center font-label text-label-sm">{category}</span>}
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailedSrc(src)} className="h-full w-full object-cover" />;
}
