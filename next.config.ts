import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ensure the bundled BaZi font subset is traced into the serverless
  // function for PDF generation (otherwise @react-pdf can't read it at runtime).
  outputFileTracingIncludes: {
    '/api/generate-pdf': ['assets/fonts/**/*'],
  },
};

export default nextConfig;
