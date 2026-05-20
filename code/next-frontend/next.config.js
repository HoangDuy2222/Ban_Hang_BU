/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,

   images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**', // This allows any path under the hostname
      },
    ],
  },
};

module.exports = nextConfig;
