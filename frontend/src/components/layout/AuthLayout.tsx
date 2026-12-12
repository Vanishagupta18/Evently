import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Logo } from './Logo';

export function AuthLayout({ title, intro, width, children }: { title: string; intro: string; width: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-[68px] max-w-[1200px] items-center justify-between px-md md:px-lg">
          <Logo />
          <Link to="/" className="font-label text-label-lg text-text-secondary hover:text-on-surface">Explore Events</Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-md py-2xl">
        <div className={`flex w-full ${width} flex-col gap-lg rounded-lg border border-border bg-surface p-lg md:p-xl`}>
          <div className="flex flex-col gap-xs">
            <h1 className="font-display text-headline-editorial-mobile text-on-surface">{title}</h1>
            <p className="text-body-md text-text-secondary">{intro}</p>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
