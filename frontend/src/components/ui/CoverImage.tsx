import { useState } from 'react';
import { Icon } from './Icon';

/** Falls back to a plain muted block when there is no image or it fails to load. */
export function CoverImage({ src, alt }: { src: string | null; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-surface-muted text-text-secondary">
        <Icon name="image" className="text-[32px]" />
      </div>
    );
  }
  return <img src={src} alt={alt} onError={() => setFailed(true)} className="h-full w-full object-cover" />;
}
