// usage: SB=<sandbox> node scripts/render.mjs <Composition> <out.mp4> [concurrency=4]
import path from "node:path";
import { bundle } from "./lib/bundle.mjs";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { browserExecutable, chromiumOptions } from "./lib/chrome.mjs";
const [id, out, conc = "4"] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve(`src/sandboxes/${process.env.SB}/index.tsx`), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id, browserExecutable, chromiumOptions });
let last = -1; const t0 = Date.now();
await renderMedia({ composition, serveUrl, codec: "h264", crf: 16, outputLocation: out, browserExecutable, chromiumOptions, concurrency: Number(conc), timeoutInMilliseconds: 600000,
  onProgress: ({ progress }) => { const p = Math.floor(progress * 20); if (p !== last) { last = p; console.log(`${Math.round(progress * 100)} % ${((Date.now() - t0) / 60000).toFixed(1)} min`); } } });
console.log("done", out);
