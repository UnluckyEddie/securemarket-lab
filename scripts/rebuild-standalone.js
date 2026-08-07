/**
 * Borra `.next` y regenera el build standalone con webpack.
 */
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const projectRoot = process.cwd();
const nextDir = path.join(projectRoot, ".next");
const standaloneServer = path.join(nextDir, "standalone", "server.js");

console.log("Eliminando .next (si existe)...");
fs.rmSync(nextDir, { recursive: true, force: true });

console.log("Ejecutando npm run build (webpack + postbuild Zen)...");
const isWin = process.platform === "win32";
const build = spawnSync(isWin ? "npm.cmd" : "npm", ["run", "build"], {
  cwd: projectRoot,
  stdio: "inherit",
  shell: isWin,
  env: process.env,
});

if (build.status !== 0) {
  console.error("Rebuild falló.");
  process.exit(build.status || 1);
}

if (!fs.existsSync(standaloneServer)) {
  console.error("Rebuild incompleto: falta .next/standalone/server.js");
  process.exit(1);
}

console.log("Rebuild listo.");
