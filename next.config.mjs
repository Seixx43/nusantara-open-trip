/** @type {import('next').NextConfig} */
const nextConfig = {
  // Strict mode surfaces double-render bugs early — good practice for a portfolio.
  reactStrictMode: true,
  images: {
    // Trip photos come from Picsum (stable seed URLs). No other remote host.
    remotePatterns: [{ protocol: "https", hostname: "picsum.photos" }],
  },
};

export default nextConfig;
