// Builds the no-server static site (index.html + app.js + styles.css) from src/.
//
//   cd tools && npm install && npm run build      (writes ../../ next to source/, i.e. the site root)
//
// Output is plain files: open index.html from disk or upload the folder to any static host.
// three.js is NOT bundled: index.html loads it as a classic <script> (see the loader there).
import { build, transform } from "esbuild";
import { compile } from "tailwindcss";
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");                     // source/
const outDir = resolve(process.env.OUT_DIR || join(root, ".."));   // site root
const nodePaths = (process.env.NODE_PATH || "").split(":").filter(Boolean);
const require = createRequire(import.meta.url);

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

// ---- three.js shim: `import * as THREE from "three"` -> window.THREE, as named exports ----------
const gameFiles = walk(join(root, "src/components/game")).filter((f) => /\.(js|jsx)$/.test(f));
const threeNames = [...new Set(gameFiles.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/\bTHREE\.([A-Za-z0-9_]+)/g)].map((m) => m[1])))].sort();
const threeShim =
  `const T = window.THREE || {};\n` + threeNames.map((n) => `export const ${n} = T.${n};`).join("\n") + "\n";

const virtual = {
  name: "virtual-shims",
  setup(b) {
    b.onResolve({ filter: /^three$/ }, () => ({ path: "three", namespace: "three-shim" }));
    b.onLoad({ filter: /.*/, namespace: "three-shim" }, () => ({ contents: threeShim, loader: "js" }));
  },
};

// ---- JS -----------------------------------------------------------------------------------------
await build({
  entryPoints: [join(root, "src/static/main.jsx")],
  outfile: join(outDir, "app.js"),
  bundle: true,
  minify: true,
  format: "iife",
  target: ["es2020"],
  jsx: "automatic",
  loader: { ".js": "jsx" },
  nodePaths,
  alias: {
    "@": join(root, "src"),
    "@tanstack/react-router": join(root, "src/static/router-shim.jsx"),
    "lucide-react": join(root, "src/static/icons-shim.js"),
  },
  define: {
    "process.env.NODE_ENV": '"production"',
    "import.meta.env.DEV": "false",
  },
  plugins: [virtual],
  legalComments: "none",
  logLevel: "info",
});

// ---- CSS (Tailwind v4 compile -> flatten nesting for older browsers) --------------------------------
const tailwindDir = dirname(require.resolve("tailwindcss/package.json", { paths: [here, ...nodePaths] }));
const sources = [...walk(join(root, "src")), join(root, "index.html")].filter((f) => /\.(jsx?|html)$/.test(f));
const candidates = new Set();
for (const f of sources) for (const m of readFileSync(f, "utf8").matchAll(/[^\s"'`;{}<>]+/g)) candidates.add(m[0]);

const entry = join(root, "src/static.css");
const compiler = await compile(readFileSync(entry, "utf8"), {
  base: dirname(entry),
  async loadStylesheet(id, base) {
    const path = id === "tailwindcss" ? join(tailwindDir, "index.css")
      : id.startsWith("tailwindcss/") ? join(tailwindDir, id.slice("tailwindcss/".length) + ".css")
      : resolve(base, id);
    return { path, base: dirname(path), content: readFileSync(path, "utf8") };
  },
});
const raw = compiler.build([...candidates]);
const { code } = await transform(raw, { loader: "css", minify: true, target: ["chrome100", "safari15", "firefox100"] });
writeFileSync(join(outDir, "styles.css"), code);
console.log(`styles.css ${(code.length / 1024).toFixed(1)} KB, three names: ${threeNames.length}`);
