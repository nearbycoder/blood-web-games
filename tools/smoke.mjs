// Opens every page of dist/ in Chrome and plays a little. `node smoke.mjs [base_path]`
// To test a deployed copy instead: `SITE=https://example.com/games node smoke.mjs`
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { plays } from "./plays.mjs";
import { serve } from "./serve.mjs";

const games = Object.keys(plays);
const local = process.env.SITE ? null : await serve(0, process.argv[2] || "");
const site = process.env.SITE?.replace(/\/$/, "") ?? local.url;
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader"] });

async function visit(path, options = {}) {
  const page = await browser.newPage({ viewport: { width: 900, height: 700 }, ...options });
  const problems = [];
  page.on("console", (m) => { if (m.type() === "error") problems.push(m.text()); });
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("response", (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
  if (path === "/") await page.route("https://app.bloodhog.com/**", (r) => r.fulfill({ contentType: "text/javascript", headers: { "access-control-allow-origin": "*" }, body: "" }));
  await page.goto(site + path);
  return { page, problems };
}

// How many of a grid of sample points on the screen are blood red.
async function red(page) {
  const png = (await page.screenshot()).toString("base64");
  return page.evaluate(async (b64) => {
    const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
    const c = new OffscreenCanvas(img.width, img.height).getContext("2d");
    c.drawImage(img, 0, 0);
    const d = c.getImageData(0, 0, img.width, img.height).data;
    let n = 0;
    for (let i = 0; i < d.length; i += 4 * 97) if (d[i] > 90 && d[i + 1] < 50 && d[i + 2] < 70) n++;
    return n;
  }, png);
}

const score = (page) => page.$eval(".score", (e) => parseInt(e.textContent, 10));
const checks = {
  async "home draws liquid, shows every card and loads its pictures"(open) {
    const { page, problems } = await open("/");
    await page.waitForSelector("[data-wet]");
    await page.waitForTimeout(2000);
    assert.ok(await red(page) > 300, "no liquid on the home page");
    await page.evaluate(() => document.querySelectorAll("img").forEach((i) => { i.loading = "eager"; }));
    await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth));
    assert.equal(await page.locator(".card").count(), games.length);
    await page.locator(".card").first().click();
    await page.waitForSelector(".score");
    assert.deepEqual(problems, []);
  },
  async "home holds still when reduced motion is asked for"(open) {
    const { page, problems } = await open("/", { reducedMotion: "reduce" });
    await page.waitForSelector("[data-wet]");
    await page.waitForTimeout(800);
    const a = await page.screenshot();
    await page.waitForTimeout(700);
    assert.ok(a.equals(await page.screenshot()), "the page moved");
    assert.ok(await red(page) > 300, "no liquid on the home page");
    assert.deepEqual(problems, []);
  },
  async "pages fit a phone"(open) {
    const { page } = await open("/", { viewport: { width: 360, height: 700 } });
    await page.waitForSelector("[data-wet]");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
  },
  async "clot plays from the keyboard, restarts, and keeps the best score"(open) {
    const { page, problems } = await open("/clot/");
    await page.waitForTimeout(800);
    for (let i = 0; i < 22 && !(await score(page)); i++) { await page.keyboard.press("Space"); await page.waitForTimeout(620); }
    // Cells can still fuse while Playwright moves to the button. Read the score
    // on the click itself, before the game handles the restart.
    const atRestart = await page.evaluateHandle(() => {
      const snapshot = {};
      window.addEventListener("click", () => {
        snapshot.score = Number(document.querySelector(".score").textContent);
      }, { capture: true, once: true });
      return snapshot;
    });
    await page.getByRole("button", { name: "Restart" }).click();
    const { score: best } = await atRestart.jsonValue();
    assert.ok(best > 0, "no cells fused");
    await page.waitForFunction(() => document.querySelector(".score").textContent === "0");
    assert.equal(await page.textContent(".best"), `Best ${best}`);
    assert.deepEqual(problems, []);
  },
  async "artery ends when you fall in, and plays again"(open) {
    const { page, problems } = await open("/artery/");
    await page.waitForTimeout(800);
    await page.keyboard.down("Space");
    await page.waitForTimeout(500);
    await page.keyboard.up("Space");
    await page.waitForSelector("#again:focus", { timeout: 25000 });
    const best = await page.textContent(".best");
    await page.keyboard.press("Enter");
    await page.waitForSelector("#again", { state: "detached" });
    await page.reload();
    await page.waitForFunction((b) => document.querySelector(".best")?.textContent === b, best);
    assert.deepEqual(problems, []);
  },
  async "sound can be turned off and stays off"(open) {
    const { page, problems } = await open("/goblet/");
    await page.getByRole("button", { name: "Sound" }).click();
    await page.waitForSelector('[aria-label="Sound"][aria-pressed="false"]');
    await page.reload();
    await page.waitForSelector('[aria-label="Sound"][aria-pressed="false"]');
    assert.deepEqual(problems, []);
  },
};
for (const g of games) checks[`${g} draws, and plays by touch and by keyboard`] = async (open) => {
  const { page, problems } = await open(`/${g}/`, { hasTouch: true, isMobile: true, viewport: { width: 390, height: 780 } });
  await page.waitForSelector(".hint");
  // The hint is static HTML. Give the WebGL canvas time to paint its first frame.
  const deadline = Date.now() + 5000;
  while (await red(page) <= 40) {
    assert.ok(Date.now() < deadline, "no blood on screen");
    await page.waitForTimeout(100);
  }
  const before = await page.screenshot({ clip: { x: 0, y: 130, width: 390, height: 560 } });
  await page.touchscreen.tap(200, 420);
  await page.waitForSelector(".hint", { state: "detached" });
  for (const key of ["ArrowLeft", "Space", "ArrowUp"]) await page.keyboard.press(key, { delay: 90 });
  assert.ok(!before.equals(await page.screenshot({ clip: { x: 0, y: 130, width: 390, height: 560 } })), "nothing moved");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  assert.deepEqual(problems, []);
};

let failed = 0;
const queue = Object.entries(checks);
// A few at a time, so slow machines still render at a playable rate.
await Promise.all(Array.from({ length: Number(process.env.JOBS || 6) }, async () => {
  for (let next; (next = queue.shift());) {
    const pages = [];
    const open = async (...args) => { const v = await visit(...args); pages.push(v.page); return v; };
    try { await next[1](open); console.log(`ok    ${next[0]}`); }
    catch (e) { failed++; console.log(`FAIL  ${next[0]}\n      ${String(e.message).replaceAll("\n", "\n      ")}`); }
    // A game left open keeps running and slows the rest.
    await Promise.all(pages.map((page) => page.close()));
  }
}));
await browser.close();
local?.close();
if (failed) { console.error(`${failed} failed`); process.exit(1); }
