/**
 * Prepara el directorio `.next/standalone` para ejecutarlo en local
 * (Windows / macOS / Linux) con Aikido Zen y better-sqlite3.
 *
 * Next.js standalone no copia automáticamente static/public ni siempre
 * deja listos los módulos nativos externos. Este script lo hace.
 */
const fs = require("node:fs");
const path = require("node:path");

function exists(p) {
  return fs.existsSync(p);
}

function copyDir(source, target) {
  if (!exists(source)) {
    return false;
  }
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.cpSync(source, target, { recursive: true, force: true });
  return true;
}

function copyPackage(packageName) {
  const root = process.cwd();
  const source = path.join(root, "node_modules", ...packageName.split("/"));
  const target = path.join(
    root,
    ".next",
    "standalone",
    "node_modules",
    ...packageName.split("/"),
  );
  if (!exists(source)) {
    console.warn(`No se encontró ${packageName}; se omite la copia.`);
    return false;
  }
  return copyDir(source, target);
}

/**
 * Copia dependencias y assets necesarios para el servidor standalone.
 * @returns {{ ok: boolean, missing: string[] }}
 */
function prepareStandaloneAssets() {
  const root = process.cwd();
  const standaloneDir = path.join(root, ".next", "standalone");
  const missing = [];

  if (!exists(standaloneDir)) {
    return { ok: false, missing: [".next/standalone"] };
  }

  if (!copyPackage("@aikidosec/firewall")) {
    missing.push("@aikidosec/firewall");
  }
  if (!copyPackage("better-sqlite3")) {
    missing.push("better-sqlite3");
  }

  // bindings nativos de better-sqlite3 a veces viven como paquete aparte
  const bindingsSrc = path.join(root, "node_modules", "bindings");
  if (exists(bindingsSrc)) {
    copyPackage("bindings");
  }
  const fileUriSrc = path.join(root, "node_modules", "file-uri-to-path");
  if (exists(fileUriSrc)) {
    copyPackage("file-uri-to-path");
  }

  const staticSrc = path.join(root, ".next", "static");
  const staticDst = path.join(standaloneDir, ".next", "static");
  if (exists(staticSrc)) {
    copyDir(staticSrc, staticDst);
  } else {
    missing.push(".next/static");
  }

  const publicSrc = path.join(root, "public");
  const publicDst = path.join(standaloneDir, "public");
  if (exists(publicSrc)) {
    copyDir(publicSrc, publicDst);
  }

  const serverJs = path.join(standaloneDir, "server.js");
  const sqlitePkg = path.join(
    standaloneDir,
    "node_modules",
    "better-sqlite3",
    "package.json",
  );
  const zenPkg = path.join(
    standaloneDir,
    "node_modules",
    "@aikidosec",
    "firewall",
    "package.json",
  );

  if (!exists(serverJs)) missing.push("server.js");
  if (!exists(sqlitePkg)) missing.push("standalone/better-sqlite3");
  if (!exists(zenPkg)) missing.push("standalone/@aikidosec/firewall");

  return { ok: missing.length === 0, missing };
}

function getZenPreloadPath() {
  return path.join(
    process.cwd(),
    "node_modules",
    "@aikidosec",
    "firewall",
  );
}

module.exports = {
  prepareStandaloneAssets,
  getZenPreloadPath,
};
