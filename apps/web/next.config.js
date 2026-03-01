/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@componenthub/db"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

module.exports = nextConfig;
