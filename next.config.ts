import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'pub-4d0f40a00e3346068d49bbdd4c914540.r2.dev',
      },
    ],
  },
};

export default withNextIntl(nextConfig);
