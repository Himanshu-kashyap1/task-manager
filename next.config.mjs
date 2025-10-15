/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  experimental: {
    middlewarePrefetch: "none",
    serverComponentsExternalPackages: ["jsonwebtoken"],
  },
};

export default nextConfig;
