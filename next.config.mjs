const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL;
const apiUrl = (configuredApiUrl || "http://localhost:5000").replace(/\/$/, "");

if (
  process.env.VERCEL &&
  (!configuredApiUrl ||
    !configuredApiUrl.startsWith("https://") ||
    configuredApiUrl.includes("localhost") ||
    configuredApiUrl.includes("127.0.0.1"))
) {
  throw new Error(
    "NEXT_PUBLIC_API_URL must be set to the public HTTPS backend URL for Vercel deployments.",
  );
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/auth/:path*",
        destination: `${apiUrl}/api/auth/:path*`,
      },
    ];
  },
};

export default nextConfig;
