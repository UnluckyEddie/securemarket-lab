/**
 * Copia assets y módulos nativos al directorio standalone tras el build.
 * Requerido en Windows/macOS/Linux para Aikido Zen + better-sqlite3.
 */
const { prepareStandaloneAssets } = require("./standalone-assets");

const result = prepareStandaloneAssets();

if (!result.ok) {
  if (result.missing.includes(".next/standalone")) {
    console.warn("No existe .next/standalone; se omite postbuild de Zen.");
    process.exit(0);
  }
  console.warn(
    "Postbuild incompleto. Falta: " + result.missing.join(", "),
  );
  process.exit(0);
}

console.log(
  "Standalone listo: Zen, better-sqlite3 y static/public copiados.",
);
