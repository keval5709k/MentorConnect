/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Suppress Next.js 15 warning when testing locally on mobile/another machine
  allowedDevOrigins: ['http://172.16.18.237:3000', '172.16.18.237', 'localhost'],
};

export default nextConfig;
