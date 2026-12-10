import { createRequire } from "node:module"; const { chromium } = createRequire("/home/user/trendbot/shorts/stickfig/package.json")("playwright");
import fs from "node:fs"; import path from "node:path";
const out = process.argv[2]; fs.mkdirSync(out + "/anim", { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME }); const p = await b.newPage();
p.on("pageerror", (e) => console.log("PAGEERR", e.message)); p.on("console", (m) => { if (m.type() === "error") console.log("ERR", m.text()); });
await p.goto("file://" + path.resolve("duo.html")); await p.evaluate(() => window.ready);
const grab = async (f) => { const d = await p.evaluate(() => document.getElementById("c").toDataURL("image/png")); fs.writeFileSync(f, Buffer.from(d.split(",")[1], "base64")); };
for (const k of ["sheet", "avatar", "banner"]) { await p.evaluate((k) => window[k](), k); await grab(path.join(out, k + ".png")); }
if (process.argv[3] === "anim") for (let f = 0; f < 180; f++) { await p.evaluate((t) => window.anim(t), f / 30); await grab(path.join(out, "anim", String(f).padStart(4, "0") + ".png")); }
await b.close();
