// Copies browser runtime assets from node_modules into /public so they are
// served same-origin (no third-party script execution at runtime).
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

const root = process.cwd();
const publicDir = join(root, "public");
mkdirSync(publicDir, { recursive: true });

const copies = [
  ["node_modules/sql.js/dist/sql-wasm.wasm", "public/sql-wasm.wasm"],
  ["node_modules/sql.js/dist/sql-wasm.js", "public/sql-wasm.js"],
];

for (const [from, to] of copies) {
  const src = join(root, from);
  const dest = join(root, to);
  if (existsSync(src)) {
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(src, dest);
    console.log(`[ai-forge] copied ${from} -> ${to}`);
  } else {
    console.warn(`[ai-forge] missing ${from}; SQL playground will be unavailable until it is generated.`);
  }
}
