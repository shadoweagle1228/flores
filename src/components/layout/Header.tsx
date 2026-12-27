'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useOnlineStatus } from '@/lib/hooks/useOnlineStatus';

const links = [
  { href: '/identify', label: 'Identificar' },
  { href: '/guide', label: 'Guía rápida' },
  { href: '/explore', label: 'Explorar' },
  { href: '/sightings', label: 'Mi bitácora' },
];

export function Header() {
  const pathname = usePathname();
  const online = useOnlineStatus();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('floraco-theme');
    const prefers = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = saved ? saved === 'dark' : prefers;
    setDark(isDark);
    document.documentElement.classList.toggle('dark', isDark);
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('floraco-theme', next ? 'dark' : 'light');
  }

  return (
    <header className="sticky top-0 z-40 border-b border-forest-100/80 bg-[var(--bg)]/90 backdrop-blur dark:border-forest-800">
      <div className="container-app flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight text-forest-800 dark:text-forest-100">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-forest-600 text-white">🌿</span>
          <span className="text-lg">FloraCO</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${active ? 'bg-forest-100 text-forest-900 dark:bg-forest-900 dark:text-forest-50' : 'text-forest-700 hover:bg-forest-50 dark:text-forest-200 dark:hover:bg-forest-900/60'}`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <span className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${online ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200' : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200'}`}>
            <span className={`h-2 w-2 rounded-full ${online ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            {online ? 'En línea' : 'Sin señal'}
          </span>
          <button
            onClick={toggleTheme}
            className="btn-secondary !px-3 !py-2 text-sm"
            aria-label="Cambiar tema"
            title="Cambiar tema"
          >
            {dark ? '☀️' : '🌙'}
          </button>
        </div>
      </div>
    </header>
  );
}
