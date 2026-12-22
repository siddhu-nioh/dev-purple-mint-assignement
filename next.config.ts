import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  agentRules: false,
  // schema.sql is read at run time, so it has to ship with the server code.
  outputFileTracingIncludes: { "/**": ["./backend/schema.sql"] },
  turbopack: { root: __dirname },
};

export default config;
