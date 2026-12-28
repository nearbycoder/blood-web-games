# Blood Web Games

Six small physics games full of real liquid, written in [Blood](https://github.com/anomalyco/blood) with [blood-web](https://github.com/anomalyco/blood-web) and drawn with WebGL2.

**Play: https://nearbycoder.github.io/blood-web-games/**

![The Blood Web Games home page](pkg/site/public/shots/og.jpg)

| Game | What you do | Physics |
| --- | --- | --- |
| Clot | Drop cells into a jar. Matching cells fuse. | Stacking circles |
| Transfusion | Draw channels from the bag to the vial. | Particle liquid |
| Goblet | Catch the drips without sloshing. | Liquid in a moving cup |
| Splatter | Fling clots at a tower of bones. | Stacking boxes |
| Burst | Bounce a white cell through blisters. | Fast ball, many pegs |
| Artery | Swing from valve to valve. | Rope and momentum |

Every game works with a mouse, a finger, or the keyboard: arrows aim, space acts, R restarts.

## Run it

You need Blood 0.0.25, plus `clang` and `wasm-ld` for the WebAssembly target.

```sh
git clone --recurse-submodules https://github.com/nearbycoder/blood-web-games
cd blood-web-games
scripts/build.sh
node tools/serve.mjs     # http://127.0.0.1:4173
```

Checks:

```sh
blood check --all-errors
blood test pkg/kit
cd tools && npm ci && npm run smoke     # plays every game in Chrome
```

## How it fits together

- `pkg/kit` is the engine: rigid bodies (`phys`), particle liquid (`fluid`), the wave pool (`wave`), the renderer (`gfx`, `shaders`) and sound (`sfx`).
- `pkg/arcade` has one file per game, the shared game page (`state`) and the home page (`home`).
- `pkg/play` exports the arcade as one WebAssembly module. The page name picks the game.
- `pkg/site` renders the static pages and holds the styles.

Physics runs at a fixed 120 steps a second. Liquid particles are splatted into an offscreen texture, cut at a threshold, then lit, so nearby drops melt into one surface.

## Add a game

1. Write `pkg/arcade/yours.blood` with a struct and `new`, `start`, `step` and `draw`. `burst.blood` is a good one to copy. `Ctx` gives you the world, liquid, pool, pointer, score and sound. End a round with `c.lose("Headline")`.
2. In `pkg/arcade/state.blood`, add it to `Kind`, `info`, `all`, `State`, and each `match s.kind`. The compiler lists any you miss.
3. Add its slug and a few seconds of play to `tools/shots.mjs`, and its slug to `tools/smoke.mjs`.
4. Run `scripts/build.sh`, then `npm run shots` in `tools` for the card art, then build again.

Units are roughly 10 across by 13 down, with y pointing down.

## Credits

Built on blood-web by Anomaly (MIT). The fonts are Bagel Fat One and Figtree, both under the [SIL Open Font License](https://openfontlicense.org). Code here is [MIT licensed](LICENSE).
