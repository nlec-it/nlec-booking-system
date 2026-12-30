import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname),
  },
  // /admin/help reads content/help/admin-guide.md at request time (it's admin-only,
  // so it can't be pre-rendered). Make sure the Markdown is deployed with it.
  outputFileTracingIncludes: {
    "/admin/help": ["./content/help/**/*"],
  },
};

export default nextConfig;
