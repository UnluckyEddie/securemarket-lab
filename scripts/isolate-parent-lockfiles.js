/**
 * Durante el build, Next.js puede tomar un package-lock.json de una carpeta
 * padre (p. ej. C:\\Users\\<usuario>\\) como raíz y no generar standalone/server.js.
 *
 * Esta utilidad renombra temporalmente esos lockfiles fuera del proyecto,
 * ejecuta el callback y los restaura. No borra nada.
 */
const fs = require("node:fs");
const path = require("node:path");

const BAK_SUFFIX = ".securemarket-lab.tmp";

function findParentLockfiles(projectRoot) {
  const found = [];
  let dir = path.dirname(path.resolve(projectRoot));
  const { root } = path.parse(dir);

  while (dir && dir !== root) {
    const lock = path.join(dir, "package-lock.json");
    if (fs.existsSync(lock)) {
      found.push(lock);
    }
    const parent = path.dirname(dir);
    if (parent === dir) {
      break;
    }
    dir = parent;
  }

  return found;
}

/**
 * @template T
 * @param {string} projectRoot
 * @param {() => T} fn
 * @returns {T}
 */
function withParentLockfilesIsolated(projectRoot, fn) {
  const locks = findParentLockfiles(projectRoot);
  /** @type {{ lock: string, bak: string }[]} */
  const moved = [];

  for (const lock of locks) {
    const bak = `${lock}${BAK_SUFFIX}`;
    try {
      if (fs.existsSync(bak)) {
        fs.rmSync(bak, { force: true });
      }
      fs.renameSync(lock, bak);
      moved.push({ lock, bak });
    } catch {
      // Si el archivo está bloqueado, seguimos; outputFileTracingRoot mitiga el resto.
    }
  }

  if (moved.length > 0) {
    console.log(
      `Aislando temporalmente ${moved.length} package-lock.json fuera del laboratorio (se restauran al terminar)...`,
    );
  }

  try {
    return fn();
  } finally {
    for (const { lock, bak } of moved.reverse()) {
      try {
        if (fs.existsSync(bak)) {
          if (fs.existsSync(lock)) {
            fs.rmSync(lock, { force: true });
          }
          fs.renameSync(bak, lock);
        }
      } catch {
        // No interrumpir el flujo si la restauración falla puntual.
      }
    }
  }
}

module.exports = {
  findParentLockfiles,
  withParentLockfilesIsolated,
};
