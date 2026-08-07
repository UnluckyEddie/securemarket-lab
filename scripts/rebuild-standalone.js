/**
 * Borra `.next` y regenera el build standalone con webpack.
 * Útil en Windows cuando Zen/standalone quedó a medias o desactualizado.
 */
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const nextDir = path.join(process.cwd(), ".next");

console.log("Eliminando .next (si existe)...");
fs.rmSync(nextDir, { recursive: true, force: true });

console.log("Ejecutando npm run build (webpack + postbuild Zen)...");
const isWin = process.platform === "win32";
const build = spawnSync(isWin ? "npm.cmd" : "npm", ["run", "build"], {
  cwd: process.cwd(),
  stdio: "inherit",
  shell: isWin,
  env: process.env,
});

if (build.status !== 0) {
  console.error("Rebuild falló.");
  process.exit(build.status || 1);
}

console.log("Rebuild listo. Ahora puede ejecutar: npm run dev");
