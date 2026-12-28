# Blood Web Games

Forty small physics games full of real liquid, written in [Blood](https://github.com/anomalyco/blood) with [blood-web](https://github.com/anomalyco/blood-web) and drawn with WebGL2.

**Play: https://nearbycoder.github.io/blood-web-games/**

![The Blood Web Games home page](pkg/site/public/shots/og.jpg)

### Think

| | |
| --- | --- |
| [Clot](https://nearbycoder.github.io/blood-web-games/clot/) | Drop cells into a jar. Matching cells fuse into bigger ones. |
| [Lab Sort](https://nearbycoder.github.io/blood-web-games/sort/) | Pour the test tubes until every one holds a single colour. |
| [Blood Type](https://nearbycoder.github.io/blood-web-games/types/) | Pop big groups of matching cells before your taps run out. |
| [Cluster](https://nearbycoder.github.io/blood-web-games/cluster/) | Shoot cells into the pack. Three of a colour pop. |
| [Transfusion](https://nearbycoder.github.io/blood-web-games/transfusion/) | Draw channels that carry blood from the bag to the vial. |
| [Snip](https://nearbycoder.github.io/blood-web-games/snip/) | Cut the threads so the clot swings into the bucket. |
| [Chain Reaction](https://nearbycoder.github.io/blood-web-games/chain/) | One tap. One burst. See how many cells go with it. |
| [Swell](https://nearbycoder.github.io/blood-web-games/swell/) | Hold to grow cells and fill the dish, but keep germs off them. |

### One tap

| | |
| --- | --- |
| [Flutter](https://nearbycoder.github.io/blood-web-games/flutter/) | Flap a drop of blood between the bones. |
| [Flatline](https://nearbycoder.github.io/blood-web-games/flatline/) | Ride the heart monitor and jump every spike. |
| [Marrow](https://nearbycoder.github.io/blood-web-games/marrow/) | Stack slabs of bone. What hangs over is cut off. |
| [Needle](https://nearbycoder.github.io/blood-web-games/needle/) | Fill the spinning clot with needles. Never hit another needle. |
| [Heartbeat](https://nearbycoder.github.io/blood-web-games/heartbeat/) | Tap in time and keep the heart going. |
| [Orbit](https://nearbycoder.github.io/blood-web-games/orbit/) | Let go of one cell and catch the next. |
| [Plughole](https://nearbycoder.github.io/blood-web-games/drain/) | Circle the drain, switch lanes, and keep off the bones. |
| [Leap](https://nearbycoder.github.io/blood-web-games/leap/) | Charge up and jump from bone to bone. |
| [Artery](https://nearbycoder.github.io/blood-web-games/artery/) | Swing from valve to valve above a rising bloodstream. |
| [Skeleton](https://nearbycoder.github.io/blood-web-games/skeleton/) | Pile up bones as high as they will go. |

### Aim

| | |
| --- | --- |
| [Splatter](https://nearbycoder.github.io/blood-web-games/splatter/) | Fling clots at a tower of bones and break every vial. |
| [Burst](https://nearbycoder.github.io/blood-web-games/burst/) | Bounce a white cell around and pop all the red blisters. |
| [Swish](https://nearbycoder.github.io/blood-web-games/swish/) | Flick a cell through the ring. The ring keeps moving. |
| [Putt](https://nearbycoder.github.io/blood-web-games/putt/) | Mini golf with a blood cell. Every hole is different. |
| [Pins](https://nearbycoder.github.io/blood-web-games/pins/) | Bowl a clot at ten bone pins. |
| [Scalpel](https://nearbycoder.github.io/blood-web-games/scalpel/) | Slice what flies up. Leave the viruses alone. |
| [Antibody](https://nearbycoder.github.io/blood-web-games/antibody/) | Germs are coming for the heart. Shoot them down. |
| [Mosquito](https://nearbycoder.github.io/blood-web-games/mosquito/) | Swat them before they drink their fill. |
| [Claw](https://nearbycoder.github.io/blood-web-games/claw/) | Grab organs out of the pit with a wobbly claw. |
| [Heads Up](https://nearbycoder.github.io/blood-web-games/juggle/) | Keep the hearts in the air. |

### Steer

| | |
| --- | --- |
| [Goblet](https://nearbycoder.github.io/blood-web-games/goblet/) | The ceiling is dripping. Catch it, and try not to slosh. |
| [Leech](https://nearbycoder.github.io/blood-web-games/leech/) | Drink every drop, grow longer, and never cross your own tail. |
| [Platelet](https://nearbycoder.github.io/blood-web-games/platelet/) | Bounce ever higher while the bloodstream rises. |
| [Plaque](https://nearbycoder.github.io/blood-web-games/plaque/) | Bounce a white cell and scrub the artery clean. |
| [Ventricle](https://nearbycoder.github.io/blood-web-games/ventricle/) | Pinball inside a heart. |
| [Phage](https://nearbycoder.github.io/blood-web-games/phage/) | Eat what is smaller than you. Avoid what is bigger. |
| [Viral](https://nearbycoder.github.io/blood-web-games/viral/) | Rows of viruses are marching down. Clear them out. |
| [Face-Off](https://nearbycoder.github.io/blood-web-games/faceoff/) | Air hockey with a red blood cell. |
| [Stretcher](https://nearbycoder.github.io/blood-web-games/stretcher/) | Bounce falling hearts all the way to the ambulance. |
| [Tilt](https://nearbycoder.github.io/blood-web-games/tilt/) | Tip the tray and roll the cell past the holes. |
| [Airlift](https://nearbycoder.github.io/blood-web-games/airlift/) | Fly blood to the rooftops and land softly. |
| [Ambulance](https://nearbycoder.github.io/blood-web-games/ambulance/) | Drive over the hills before the blood runs out. |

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
blood test pkg/arcade                   # random play on every game, and bots that must do well
cd tools && npm ci && npm run smoke     # plays every game in Chrome
```

## How it fits together

- `pkg/kit` is the engine: rigid bodies (`phys`), particle liquid (`fluid`), the wave pool (`wave`), the renderer (`gfx`, `shaders`) and sound (`sfx`).
- `pkg/arcade` has one file per game, the list of games (`games`), what they share (`ctx`), the game page (`state`) and the home page (`home`).
- `pkg/play` exports the arcade as one WebAssembly module. The page name picks the game.
- `pkg/site` renders the static pages and holds the styles.

Physics runs at a fixed 120 steps a second. Liquid particles are splatted into an offscreen texture, cut at a threshold, then lit, so nearby drops melt into one surface.

## Add a game

1. Write `pkg/arcade/yours.blood` with a struct and `new`, `start`, `step` and `draw`, plus `press` and `release` if it needs them. `flutter.blood` is a short one to copy. `Ctx` gives you the world, liquid, pool, pointer, score and sound. End a round with `c.lose("Headline")`.
2. In `pkg/arcade/games.blood`, add it to every block and raise `GAMES`. The compiler lists any you miss.
3. Add a few seconds of play to `tools/plays.mjs`. The tests, the browser checks and the card art pick it up from there.
4. Run `scripts/build.sh`, then `npm run shots` in `tools` for the card art, then build again.

Units are roughly 10 across by 13 down, with y pointing down.

## Credits

Built on blood-web by Anomaly (MIT). The fonts are Bagel Fat One and Figtree, both under the [SIL Open Font License](https://openfontlicense.org). Code here is [MIT licensed](LICENSE).
