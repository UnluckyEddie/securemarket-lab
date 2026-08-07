import type { NextConfig } from "next";
import path from "node:path";

/**
 * Fija la raíz del laboratorio a esta carpeta.
 * En Windows es común que exista un package-lock.json suelto en
 * C:\Users\<alumno>\ y Next lo tome como monorepo root, rompiendo
 * el output standalone (no genera .next/standalone/server.js).
 */
const projectRoot = path.resolve(__dirname);

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingRoot: projectRoot,
  serverExternalPackages: ["better-sqlite3", "@aikidosec/firewall"],
};

export default nextConfig;
