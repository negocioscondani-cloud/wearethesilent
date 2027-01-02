import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  async rewrites() {
    return [
      {
        source: '/frascos',
        destination: '/frascos/index.html',
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/cuaderno',
        destination: '/libro',
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn.midjourney.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'http',
        hostname: 'studioboom.online',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'red-ibex-277532.hostingersite.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 's7.toryburch.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'toryburch.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'd3sxx0v5qcg9oj.cloudfront.net',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.prada.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'skims.imgix.net',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '**',
        port: '',
        pathname: '/**',
      }
    ],
  },
};

export default nextConfig;
