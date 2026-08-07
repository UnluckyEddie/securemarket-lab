/**
 * Build del laboratorio: aísla lockfiles padre y ejecuta next build --webpack.
 * El postbuild de package.json sigue corriendo después de este script.
 */
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const {
  withParentLockfilesIsolated,
} = require("./isolate-parent-lockfiles");

const projectRoot = process.cwd();
const nextBin = path.join(
  projectRoot,
  "node_modules",
  "next",
  "dist",
  "bin",
  "next",
);

const result = withParentLockfilesIsolated(projectRoot, () =>
  spawnSync(process.execPath, [nextBin, "build", "--webpack"], {
    cwd: projectRoot,
    stdio: "inherit",
    env: process.env,
    windowsHide: true,
  }),
);

process.exit(result.status ?? 1);
