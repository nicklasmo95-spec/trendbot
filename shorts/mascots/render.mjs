import { createRequire } from "node:module"; const { chromium } = createRequire("/home/user/trendbot/shorts/stickfig/package.json")("playwright");
import fs from "node:fs"; import path from "node:path";
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME }); const p = await b.newPage();
p.on("console", (m) => { if (m.type() === "error") console.log("ERR", m.text()); }); p.on("pageerror", (e) => console.log("PAGEERR", e.message));
await p.goto("file://" + path.resolve("page.html")); await p.evaluate(() => window.ready);
const grab = async (f) => { const d = await p.evaluate(() => document.getElementById("c").toDataURL("image/png")); fs.writeFileSync(f, Buffer.from(d.split(",")[1], "base64")); };
await p.evaluate(() => window.sheet(0.4)); await grab(path.join(out, "sheet.png"));
if (process.argv[3] === "anim") for (let i = 0; i < 6; i++) { fs.mkdirSync(path.join(out, "a" + i), { recursive: true });
  for (let f = 0; f < 120; f++) { await p.evaluate(([i, t]) => window.anim(i, t), [i, f / 30]); await grab(path.join(out, "a" + i, String(f).padStart(4, "0") + ".png")); } }
await b.close();
