import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'export', // plain files in out/, so any host will do
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: { globalNotFound: true },
};

export default config;
