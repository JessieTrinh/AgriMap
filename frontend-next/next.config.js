/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: { appDir: true },
  images: { domains: ["api.mapbox.com", "tiles.example.com"] },
};

module.exports = nextConfig;
