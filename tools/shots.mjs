// Plays each game for a few seconds in Chrome and saves the card art in pkg/site/public/shots.
// Run scripts/build.sh first, and again afterwards. `node shots.mjs [game...]`
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { H, W, hands, plays } from "./plays.mjs";
import { serve } from "./serve.mjs";

const out = fileURLToPath(new URL("../pkg/site/public/shots/", import.meta.url));
async function encode(page, png, type, quality, w, h) {
  const url = await page.evaluate(async ([b64, type, quality, w, h]) => {
    const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
    const c = new OffscreenCanvas(w, h);
    const g = c.getContext("2d");
    g.imageSmoothingQuality = "high";
    g.drawImage(img, 0, 0, w, h);
    const bytes = new Uint8Array(await (await c.convertToBlob({ type, quality })).arrayBuffer());
    let s = "";
    for (const b of bytes) s += String.fromCharCode(b);
    return btoa(s);
  }, [png.toString("base64"), type, quality, w, h]);
  return Buffer.from(url, "base64");
}

await mkdir(out, { recursive: true });
const { close, url } = await serve();
const browser = await chromium.launch({ channel: "chrome" });
const want = process.argv.slice(2);
const names = [...Object.keys(plays), "og"].filter((n) => !want.length || want.includes(n));

async function take(name) {
  const home = name === "og";
  const page = await browser.newPage({ deviceScaleFactor: 2, viewport: home ? { width: 1200, height: 630 } : { width: W, height: H } });
  await page.goto(home ? `${url}/` : `${url}/${name}/`);
  const wait = (ms) => page.waitForTimeout(ms);
  if (home) {
    await page.addStyleTag({ content: ".games,.foot,.jump{display:none!important}.hero{padding-top:3.4rem!important}" });
    await page.setViewportSize({ width: 1200, height: 631 });
    await page.setViewportSize({ width: 1200, height: 630 });
    await wait(4000);
  } else {
    await page.addStyleTag({ content: ".hud,.tools,.bar,.hint{display:none!important}" });
    await wait(700);
    await plays[name].run(hands(page));
  }
  const [x, y, width] = plays[name]?.crop ?? [0, 0, 1200];
  const png = await page.screenshot({ clip: { x, y, width, height: home ? 630 : width * 0.75 } });
  const bytes = home ? await encode(page, png, "image/jpeg", 0.86, 1200, 630) : await encode(page, png, "image/webp", 0.86, 640, 480);
  await writeFile(`${out}${home ? "og.jpg" : `${name}.webp`}`, bytes);
  console.log(`${name}: ${bytes.length} bytes`);
  await page.close();
}

// Eight at a time keeps every game at full speed.
await Promise.all(Array.from({ length: 8 }, async () => { while (names.length) await take(names.shift()); }));
await browser.close();
close();
