// Static export for the review artifact.
//  1. Route handlers can't be exported, so /api is moved aside for the build.
//  2. The artifact host reserves names starting with "_", so the export's
//     `_next/` folder is renamed to `a/` and every reference rewritten to a
//     relative `./a/`. Build manifests (only used for client routing between
//     pages, which a one-page site doesn't do) and RSC .txt payloads are dropped.
import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const api = "src/app/api";
const parked = "src/_api_parked";
const moved = existsSync(api);
if (moved) renameSync(api, parked);
try {
  execSync("next build", { stdio: "inherit", env: { ...process.env, PREVIEW_EXPORT: "1" } });
} finally {
  if (moved) renameSync(parked, api);
}

const out = "out";
renameSync(join(out, "_next"), join(out, "a"));

const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

for (const f of walk(out)) {
  const base = f.split("/").pop();
  if (f.endsWith(".txt") || base.startsWith("_") || base === "404.html") {
    rmSync(f);
    continue;
  }
  if (/\.(html|js|css)$/.test(f)) {
    const s = readFileSync(f, "utf8");
    const r = s.replaceAll("/_next/", "./a/");
    if (r !== s) writeFileSync(f, r);
  }
}
for (const d of walk(out).map((f) => f.split("/").slice(0, -1).join("/"))) void d;
rmSync(join(out, "_not-found"), { recursive: true, force: true });
console.log("preview export ready in ./out");
