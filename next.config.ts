import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `pg` must not be bundled: it resolves dynamic dependencies at runtime.
  serverExternalPackages: ["pg"],
};

export default nextConfig;
