/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@dcc-agg/sdk', '@dcc-agg/ui', '@dcc-agg/config'],
};

module.exports = nextConfig;
