/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  
  // Your existing webpack config
  webpack: (config: any, { isServer }: { isServer: boolean }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        net: false,
        tls: false,
        fs: false,
      };
    }
    return config;
  },
  
  // 👈 Add this to fix the warning
  turbopack: {}, // Empty config means "use defaults"
};

module.exports = nextConfig;