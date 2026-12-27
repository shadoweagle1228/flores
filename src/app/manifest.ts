import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'FloraCO - Plantas de Colombia',
    short_name: 'FloraCO',
    description: 'Identifica plantas de Colombia en campo con foto, guía rápida y bitácora de avistamientos.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f6fbf7',
    theme_color: '#2f694c',
    lang: 'es-CO',
    orientation: 'portrait',
    categories: ['education', 'nature', 'utilities'],
    icons: [
      {
        src: '/icons/icon-192.svg',
        sizes: '192x192',
        type: 'image/svg+xml',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.svg',
        sizes: '512x512',
        type: 'image/svg+xml',
        purpose: 'maskable',
      },
    ],
  };
}
