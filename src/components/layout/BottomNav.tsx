'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/', label: 'Inicio', icon: '🏠' },
  { href: '/identify', label: 'Foto', icon: '📷' },
  { href: '/guide', label: 'Guía', icon: '🧭' },
  { href: '/explore', label: 'Explorar', icon: '🗺️' },
  { href: '/sightings', label: 'Bitácora', icon: '📒' },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-forest-100 bg-white/95 backdrop-blur pb-safe dark:border-forest-800 dark:bg-forest-950/95 md:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {items.map((item) => {
          const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-2 py-2.5 text-[11px] font-medium ${active ? 'text-forest-700 dark:text-forest-200' : 'text-forest-500 dark:text-forest-400'}`}
            >
              <span className={`text-lg leading-none ${active ? 'scale-110' : ''}`}>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
