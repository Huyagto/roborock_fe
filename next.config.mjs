const API_PROXY_TARGET = process.env.API_PROXY_TARGET || "http://127.0.0.1:5000";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  async rewrites() {
    return [
      {
        source: "/products/:category/:product",
        destination: "/product/:product",
      },
      {
        source: "/api/:path*",
        destination: `${API_PROXY_TARGET}/api/:path*`,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api.builder.io",
        port: "",
        pathname: "/api/v1/image/assets/**",
      },
      {
        protocol: "https",
        hostname: "roborock.com.vn",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "lv.roborock.com",
        port: "",
        pathname: "/cdn/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn.shopify.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "lv.roborock.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
