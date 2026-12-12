import type { ReactNode } from 'react';
import { Alert, Skeleton } from '../../components/ui/Feedback';

/** Shared page body, including the loading and error states of admin screens. */
export function AdminMain({ ready, error, width = 'max-w-[1280px]', children }: { ready: boolean; error?: string; width?: string; children: () => ReactNode }) {
  return (
    <main className={`flex w-full flex-1 flex-col gap-lg p-md lg:p-xl ${width}`}>
      {error ? <Alert tone="error">{error}</Alert> : ready ? children() : <Skeleton />}
    </main>
  );
}
