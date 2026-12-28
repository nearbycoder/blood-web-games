// Plays each game for a few seconds in Chrome and saves the card art in pkg/site/public/shots.
// Run scripts/build.sh first, and again afterwards. `node shots.mjs [game...]`
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { serve } from "./serve.mjs";

const out = fileURLToPath(new URL("../pkg/site/public/shots/", import.meta.url));
const W = 960, H = 720;

// Each script leaves its game at a good-looking moment. `at` maps world units to pixels.
const plays = {
  async clot({ at, tap, wait }) {
    for (let i = 0; i < 24; i++) { await tap(...at(1.4 + ((i * 37) % 73) / 10, 5)); await wait(560); }
    await wait(150);
  },
  async transfusion({ at, drag, wait }) {
    await drag(Array.from({ length: 21 }, (_, k) => at(1.4 + k * 0.262, 4 + k * 0.2)));
    await wait(3600);
  },
  async goblet({ mouse, wait }) {
    for (let i = 0; i < 26; i++) { await mouse.move(W / 2 + Math.sin(i * 0.45) * 130, H / 2, { steps: 6 }); await wait(420); }
  },
  async splatter({ drag, wait }) {
    await drag([[480, 360], [420, 370], [350, 392]]);
    await wait(640);
  },
  async burst({ at, tap, wait }) {
    await tap(...at(3.4, 9)); await wait(2600);
    await tap(...at(6.4, 9)); await wait(760);
  },
  async artery({ mouse, wait }) {
    await mouse.move(W / 2, H / 2);
    await mouse.down(); await wait(950); await mouse.up(); await wait(330);
    await mouse.down(); await wait(560);
  },
};

// The 4:3 part of the window worth showing: left, top, width.
const crops = { clot: [111, 174, 728], transfusion: [32, 78, 856], goblet: [115, 178, 722], splatter: [200, 150, 760], burst: [106, 159, 748], artery: [70, 60, 720] };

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

await Promise.all(names.map(async (name) => {
  const home = name === "og";
  const page = await browser.newPage({ deviceScaleFactor: 2, viewport: home ? { width: 1200, height: 630 } : { width: W, height: H } });
  await page.goto(home ? `${url}/` : `${url}/${name}/`);
  const mouse = page.mouse, wait = (ms) => page.waitForTimeout(ms);
  if (home) {
    await page.addStyleTag({ content: ".games,.foot{display:none!important}.hero{padding-top:3.4rem!important}" });
    await page.setViewportSize({ width: 1200, height: 631 });
    await page.setViewportSize({ width: 1200, height: 630 });
    await wait(4000);
  } else {
    await page.addStyleTag({ content: ".hud,.tools,.bar,.hint{display:none!important}" });
    await wait(700);
    const s = Math.min(W / 10.2, (H - 72) / 13.7);
    const at = (x, y) => [(W - 10.2 * s) / 2 + x * s, 72 + y * s];
    const tap = async (x, y) => { await mouse.move(x, y); await wait(40); await mouse.down(); await mouse.up(); };
    const drag = async (points) => {
      await mouse.move(...points[0]);
      await mouse.down();
      for (const p of points.slice(1)) await mouse.move(...p, { steps: 3 });
      await mouse.up();
    };
    await plays[name]({ mouse, wait, at, tap, drag });
  }
  const [x, y, width] = crops[name] ?? [0, 0, 1200];
  const png = await page.screenshot({ clip: { x, y, width, height: home ? 630 : width * 0.75 } });
  const bytes = home ? await encode(page, png, "image/jpeg", 0.86, 1200, 630) : await encode(page, png, "image/webp", 0.84, W, H);
  await writeFile(`${out}${home ? "og.jpg" : `${name}.webp`}`, bytes);
  console.log(`${name}: ${bytes.length} bytes`);
  await page.close();
}));
await browser.close();
close();
