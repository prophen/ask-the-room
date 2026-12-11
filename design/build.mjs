// Inlines fonts, shared sample data and shared behaviour into standalone studies.
// Run: node design/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const at = (p) => new URL(p, import.meta.url);
const shared = readFileSync(at("src/shared.js"), "utf8");
const base = readFileSync(at("src/shared.css"), "utf8");
mkdirSync(at("concepts/"), { recursive: true });
for (const name of ["1-signal", "2-volume", "3-margin", "4-chosen"]) {
  const html = readFileSync(at(`src/${name}.html`), "utf8")
    .replace("/*SHARED_CSS*/", () => base)
    .replace("/*SHARED_JS*/", () => shared)
    .replace(/FONT\((\w+)\)/g, (_, f) =>
      `url(data:font/woff2;base64,${readFileSync(at(`fonts/${f}.woff2`)).toString("base64")}) format("woff2")`);
  writeFileSync(at(`concepts/${name}.html`), html);
  console.log(name, Math.round(html.length / 1024) + " KB");
}
