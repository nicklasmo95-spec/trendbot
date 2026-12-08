import path from "node:path";
import { bundle } from "./lib/bundle.mjs";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { browserExecutable, chromiumOptions } from "./lib/chrome.mjs";
const [entry, id, out, a, b, conc, scale] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve(entry), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id, browserExecutable, chromiumOptions });
const t0 = Date.now();
await renderMedia({ composition, serveUrl, codec: "h264", crf: 18, scale: Number(scale), outputLocation: out, browserExecutable, chromiumOptions,
  concurrency: Number(conc), frameRange: [Number(a), Number(b)], timeoutInMilliseconds: 600000 });
console.log("frames", b - a + 1, "secs", (Date.now() - t0) / 1000);
