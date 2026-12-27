/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // keep defaults stable for MVP
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.inaturalist.org' },
      { protocol: 'https', hostname: '**.gbif.org' },
      { protocol: 'https', hostname: 'bs.plantnet.org' },
      { protocol: 'https', hostname: 'images.unsplash.com' }
    ]
  }
};

export default nextConfig;
