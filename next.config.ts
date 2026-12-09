import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  // GitHub Pages hosts this project under /<repository-name>.
  basePath: "/claude-learning-hub",
  assetPrefix: "/claude-learning-hub/"
};

export default nextConfig;
