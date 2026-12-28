// A few seconds of play for each game, ending at a good-looking moment.
// `at` maps world units to pixels, `crop` is the 4:3 part of a 960x720 window worth showing.
export const W = 960, H = 720;

// Drives a page. Every game but Artery, Goblet and Splatter shares one 10.4 by 13.7 layout.
export function hands(page) {
  const { mouse, keyboard } = page;
  const s = Math.min(W / 10.4, (H - 72) / 13.7);
  const at = (x, y) => [(W - 10.4 * s) / 2 + x * s, 72 + y * s];
  const wait = (ms) => page.waitForTimeout(ms);
  const move = (x, y, steps = 1) => mouse.move(...at(x, y), { steps });
  const tap = async (x, y) => { await move(x, y); await wait(40); await mouse.down(); await wait(20); await mouse.up(); };
  const hold = async (ms) => { await mouse.down(); await wait(ms); await mouse.up(); };
  const drag = async (points, steps = 4) => {
    await move(...points[0]);
    await mouse.down();
    for (const p of points.slice(1)) await move(...p, steps);
    await mouse.up();
  };
  const score = () => page.$eval(".score", (e) => parseInt(e.textContent, 10));
  return { mouse, keyboard, at, wait, move, tap, hold, drag, score };
}

export const plays = {
  clot: { crop: [111, 174, 728], async run({ tap, wait }) {
    for (let i = 0; i < 24; i++) { await tap(1.4 + ((i * 37) % 73) / 10, 5); await wait(540); }
    await wait(150);
  } },
  transfusion: { crop: [32, 78, 856], async run({ drag, wait }) {
    await drag(Array.from({ length: 21 }, (_, k) => [1.4 + k * 0.262, 4 + k * 0.2]), 1);
    await wait(3600);
  } },
  goblet: { crop: [125, 304, 460], async run({ mouse, wait }) {
    for (let i = 0; i < 26; i++) { await mouse.move(W / 2 + Math.sin(i * 0.45) * 130, H / 2, { steps: 6 }); await wait(420); }
  } },
  splatter: { crop: [200, 150, 760], async run({ mouse, wait }) {
    await mouse.move(480, 360); await mouse.down();
    await mouse.move(420, 370, { steps: 3 }); await mouse.move(350, 392, { steps: 3 }); await mouse.up();
    await wait(640);
  } },
  burst: { crop: [106, 159, 748], async run({ tap, wait }) {
    await tap(3.4, 9); await wait(2600);
    await tap(6.4, 9); await wait(760);
  } },
  artery: { crop: [70, 60, 720], async run({ mouse, hold, wait }) {
    await mouse.move(W / 2, H / 2);
    await hold(950); await wait(330);
    await mouse.down(); await wait(560);
  } },
  flutter: { crop: [80, 110, 720], async run({ tap, wait }) {
    for (let i = 0; i < 10; i++) { await tap(5, 6); await wait(i < 9 ? 560 : 160); }
  } },
  marrow: { crop: [240, 345, 500], async run({ tap, wait }) {
    for (let i = 0; i < 7; i++) { await wait(i ? 1010 - i * 18 : 980); await tap(5, 6); }
    await wait(260);
  } },
  plaque: { crop: [106, 60, 748], async run({ move, tap, wait }) {
    await tap(5, 11);
    for (let i = 0; i < 26; i++) { await move(5 + 3.2 * Math.sin(i * 0.7), 11, 4); await wait(230); }
  } },
  leech: { crop: [230, 150, 500], async run({ move, wait }) {
    const spots = [[5, 3], [2, 3], [2, 8], [6, 9], [8, 5], [5, 5], [3, 8], [6, 10], [8.5, 8], [7, 3], [4, 6]];
    for (const p of spots) { await move(...p, 3); await wait(900); }
  } },
  antibody: { crop: [106, 110, 748], async run({ mouse, move, wait }) {
    await mouse.down();
    for (let i = 0; i < 40; i++) { await move(5 + 4 * Math.cos(i * 0.62), 6.7 + 4 * Math.sin(i * 0.62), 2); await wait(170); }
  } },
  ventricle: { crop: [106, 72, 748], async run({ mouse, move, wait }) {
    for (let i = 0; i < 16; i++) { await move(i % 2 ? 8 : 2, 10); await mouse.down(); await wait(180); await mouse.up(); await wait(190); }
  } },
  platelet: { crop: [106, 72, 748], async run({ move, wait }) {
    for (let i = 0; i < 4; i++) { await move(5 + 0.8 * Math.sin(i), 6, 3); await wait(420); }
  } },
  scalpel: { crop: [106, 72, 748], async run({ mouse, move, wait, score }) {
    // Swipes until something is cut, so the picture has a cut in it.
    await wait(1200); await move(1.5, 8); await mouse.down();
    for (let i = 0; i < 60 && await score() < 2; i++) await move(i % 2 ? 1.5 : 8.5, 4 + (i * 2 % 7), 6);
    await wait(60);
  } },
  needle: { crop: [190, 130, 560], async run({ tap, wait }) {
    for (let i = 0; i < 4; i++) { await tap(5, 9); await wait(640); }
  } },
  flatline: { crop: [120, 270, 560], async run({ mouse, move, wait }) {
    await move(5, 6); await mouse.down(); await wait(60); await mouse.up();
    await wait(900); await mouse.down(); await wait(190);
  } },
  swish: { crop: [330, 210, 420], async run({ drag, wait }) {
    await drag([[4, 10], [4.35, 8.6], [4.75, 7.1]]); await wait(1080);
  } },
  sort: { crop: [150, 155, 640], async run({ tap, wait }) {
    for (const [a, b] of [[0, 3], [1, 4], [2, 3], [2, 4], [0, 4], [1, 3], [0, 3]]) {
      const x = (i) => i < 3 ? [3.05 + i * 1.95, 5] : [4.03 + (i - 3) * 1.95, 10.5];
      await tap(...x(a)); await wait(160); await tap(...x(b)); await wait(330);
    }
  } },
  types: { crop: [106, 96, 748], async run({ tap, wait }) {
    await wait(900);
    for (let i = 0; i < 14; i++) { await tap(1 + ((i * 3) % 7) * 1.36, 11 - ((i * 5) % 6) * 1.36); await wait(260); }
  } },
  cluster: { crop: [106, 96, 748], async run({ tap, wait }) {
    for (const x of [3, 7, 5, 1.5, 8.5, 4, 6]) { await tap(x, 5); await wait(620); }
    await tap(3.4, 4); await wait(260);
  } },
  snip: { crop: [240, 215, 560], async run({ drag, wait }) {
    await wait(500); await drag([[4, 3], [6, 3]]); await wait(3200);
    await drag([[3.4, 2.4], [3.4, 4]], 6); await wait(420);
  } },
  chain: { crop: [106, 72, 748], async run({ tap, wait }) {
    for (let i = 0; i < 3; i++) { await wait(500); await tap(5, 6.5); await wait(i < 2 ? 3300 : 1000); }
  } },
  swell: { crop: [106, 80, 748], async run({ move, hold, wait }) {
    for (const [x, y, t] of [[2, 10, 900], [6, 10, 1100], [8.6, 9, 700], [4, 7, 900], [7, 6.5, 900], [2, 5, 700], [5, 4, 900]]) { await move(x, y); await hold(t); await wait(280); }
    await move(8, 3.4);
  } },
  heartbeat: { crop: [106, 72, 748], async run({ mouse, move, wait }) {
    await move(5, 6); await wait(800 + 1290 - 740);
    for (let i = 0; i < 7; i++) { await mouse.down(); await mouse.up(); await wait(i < 6 ? 900 - i * 6 : 130); }
  } },
  orbit: { crop: [106, 72, 748], async run({ tap, wait }) {
    for (let i = 0; i < 3; i++) { await wait(1700); await tap(5, 6); }
    await wait(200);
  } },
  drain: { crop: [106, 72, 748], async run({ tap, wait }) {
    for (let i = 0; i < 3; i++) { await wait(800); await tap(5, 6); }
    await wait(150);
  } },
  leap: { crop: [210, 330, 520], async run({ mouse, move, wait }) {
    await move(5, 6);
    await wait(500); await mouse.down(); await wait(520);
  } },
  skeleton: { crop: [232, 330, 480], async run({ tap, wait }) {
    for (const x of [4.6, 5.4, 5, 5]) { await tap(x, 6); await wait(1150); }
  } },
  putt: { crop: [106, 72, 748], async run({ drag, wait }) {
    await drag([[5, 7], [5, 9.2]]); await wait(3600);
    await drag([[5, 7], [3.2, 9.6]]); await wait(620);
  } },
  pins: { crop: [193, 72, 560], async run({ drag, wait }) {
    await drag([[5, 10], [5.1, 6.4]]); await wait(840);
  } },
  mosquito: { crop: [106, 72, 748], async run({ tap, wait }) {
    for (let i = 0; i < 16; i++) { await tap(1 + (i * 37 % 80) / 10, 2.4 + (i * 23 % 80) / 10); await wait(330); }
  } },
  claw: { crop: [106, 72, 748], async run({ tap, wait }) {
    await wait(900); await tap(6.1, 6); await wait(3500);
  } },
  juggle: { crop: [240, 120, 480], async run({ tap, wait, score }) {
    for (let i = 0; i < 30 && !await score(); i++) { await tap(4.8, 5.4); await wait(60); }
    await wait(90);
  } },
  phage: { crop: [106, 72, 748], async run({ move, wait }) {
    for (let i = 0; i < 16; i++) { await move(5 + 3 * Math.cos(i * 0.6), 6.8 + 3 * Math.sin(i * 0.6), 3); await wait(330); }
  } },
  viral: { crop: [106, 72, 748], async run({ move, wait }) {
    for (let i = 0; i < 22; i++) { await move(5 + 3.4 * Math.sin(i * 0.5), 11, 3); await wait(230); }
  } },
  faceoff: { crop: [106, 72, 748], async run({ move, wait }) {
    await wait(700);
    for (let i = 0; i < 16; i++) { await move(5 + 2 * Math.sin(i * 1.3), i % 2 ? 8.2 : 11.4, 4); await wait(230); }
  } },
  stretcher: { crop: [120, 255, 620], async run({ move, wait }) {
    for (let i = 0; i < 7; i++) { await move([2.9, 2.9, 2.9, 2.9, 5.6, 5.6, 5.6][i], 11, 3); await wait(330); }
  } },
  tilt: { crop: [106, 72, 748], async run({ move, wait }) {
    await move(5, 6.7); await wait(500);
    for (const p of [[8.5, 7], [6, 3.4], [2, 4], [5, 3.4]]) { await move(...p); await wait(560); }
  } },
  airlift: { crop: [106, 72, 748], async run({ mouse, move, wait }) {
    await move(4.4, 5);
    for (let i = 0; i < 3; i++) { await mouse.down(); await wait(330); await mouse.up(); await wait(230); }
  } },
  ambulance: { crop: [80, 150, 760], async run({ mouse, move, wait }) {
    await move(9, 7); await mouse.down(); await wait(4200);
  } },
};
