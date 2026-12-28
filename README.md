[![Mashwar Cairo — Five parcels. Six districts.](docs/cover.webp)](https://mashwar-cairo.vercel.app/)

<div align="center">

# Mashwar Cairo

**[Play in your browser](https://mashwar-cairo.vercel.app/) · [Race street 187](https://mashwar-cairo.vercel.app/?seed=187) · [Explore the cast](#character-sheets) · [Run locally](#workshop)**

Egyptian Arabic · Keyboard & touch · Canvas 2D · Web Audio

</div>

A tuk-tuk pulls away. A bread seller balances a tray above his head. You've got five parcels, an orange crate in your path and a customer waiting just past it.

**Your first delivery** — Hold jump just before the crate. Let the courier land. When a white ring lights up around the customer, throw. The dotted arc shows where the parcel will go.

## The pocket guide

| Move | Keyboard | Touch |
| --- | --- | --- |
| Jump | <kbd>Space</kbd> or <kbd>↑</kbd> | Press the left half |
| Climb | Hold jump at the foot of a staircase | Hold the left half |
| Throw | <kbd>X</kbd> or <kbd>Enter</kbd> | Tap the right half |
| Pause or resume | <kbd>Esc</kbd> or <kbd>P</kbd> | Pause button, then Resume |
| Toggle music | <kbd>M</kbd> | Music note |
| Mute all audio | <kbd>N</kbd> | Speaker |

A quick tap clears a low obstacle. Hold longer for height. Awnings spring you back up, and you can throw in midair.

- **Keep the streak.** Consecutive catches pay 10, 20, 30, 40 and then 50 points each. Every third catch earns two parcels, up to nine in the bag.
- **Paint the street.** Reach a streak of three or more and deliver to a grey house. Watch the colour sweep across its façade.
- **Protect the bag.** A miss or a collision breaks the streak. A hit costs up to two parcels. Get hit with an empty bag and the run ends.

> **A challenge for two**<br>
> Open [street 187](https://mashwar-cairo.vercel.app/?seed=187) on two devices. First to bring a grey house back to life wins. The seed fixes the street layout, while pedestrians and sound variations can change.

## Character sheets

![Courier study with selected poses from the run, jump, throw and impact clips](docs/courier.webp)

The courier carries the same box through **84 frames across seven clips**. Footfalls follow distance travelled. At the instant you throw, the game picks the closest of three throwing sequences so the courier keeps his stride.

![Nile Teal and Chilli Red jackets running in sync](docs/jackets.gif)

Use the shirt button on the title screen to swap jackets. Both colours share the same poses, shadows and collision rules. The browser remembers your choice when local storage is available.

<details>
<summary><strong>Open the animation rack · all seven source sheets</strong></summary>

| Clip | Frames | Cue |
| --- | ---: | --- |
| [Idle](game/assets/idle.webp) | 12 | Waiting on the title screen |
| [Run](game/assets/run_p30.webp) | 10 | One full stride |
| [Jump](game/assets/jump.webp) | 10 | Lift, hang and descent |
| [Throw](game/assets/throw.webp) | 24 | Three eight-frame variations |
| [Impact](game/assets/hit.webp) | 8 | A collision interrupts the run |
| [Ascent](game/assets/up.webp) | 10 | Feet meet the rising steps |
| [Descent](game/assets/down.webp) | 10 | A separate downhill rhythm |

The frame counts describe the source art. The renderer samples poses using velocity, stride and contact with the ground. [Wardrobe](game/wardrobe.js) prepares the teal fabric once at startup.

</details>

![Two eight-frame walk cycles and the ful cook, café waiter and fruit seller at work](docs/pavement.webp)

The [bread seller](game/assets/cairo/baladi.webp) and [shopper](game/assets/cairo/shopper.webp) walk at different strides. Look behind them for the [ful cook](game/assets/cairo/cook.webp) offering a spoonful, the [waiter](game/assets/cairo/waiter.webp) dipping his tray and the [fruit seller](game/assets/cairo/citrus.webp) holding out an orange.

## Six faces of Cairo

![Street elevations from Downtown through Darb El Ahmar](docs/route.webp)

Watch for Downtown's rounded balconies, Bab El Louk's Art Deco lines and the market awnings of Ataba. A stone sabil marks Al Hussein. Wooden screens take over in El Gamaleya before the brickwork and hanging rugs of Darb El Ahmar. The route loops through an imagined Cairo.

<details>
<summary><strong>Inside the street engine</strong></summary>

| Layer | Where to look |
| --- | --- |
| Rules | [Simulation](game/simulation.js) owns route generation, movement, parcel flight, collisions and scoring. It runs without the browser. |
| Scene | [Renderer](game/game.js) follows the courier, composites the street and selects animation frames. |
| Districts | [Cairo](game/cairo.js) attaches architecture, shopfronts and vendors to generated blocks. |
| Background life | [Life](game/life.js) handles walkers, birds, windows and steam. |
| Input | [Controls](game/controls.js) maps keyboard and multi-touch input, handles pause and retries, and updates the Arabic overlays. |
| Sound | [Mixer](game/snd.js) separates effects, ambience and music into independent gain buses. |
| Delivery | The [web loader](game/resources.js) reads local assets. The [offline packager](tools/portable.cjs) embeds them in one HTML file. |

</details>

## Workshop

Serve the game directory from the repository root. Everything needed for play ships with the game.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory game
```

Open [localhost](http://127.0.0.1:8000/). Add `?seed=187` to replay the challenge street.

### Test and pack

Use Node.js 22 or newer. These commands need no package installation.

```sh
npm test
npm run build
```

Open `dist/Mashwar-Cairo.html` directly for offline play. For static hosting, publish only `game/`. The [Vercel configuration](vercel.json) points there.

<details>
<summary><strong>Run the optional Chromium checks</strong></summary>

Keep the local server running. Install the browser driver locally and point it to a Chromium executable.

```sh
npm install --no-save --package-lock=false playwright-core@1.66.1
CHROMIUM_PATH=/path/to/chromium node tools/browser-smoke.mjs http://127.0.0.1:8000
```

The [browser checks](tools/browser-smoke.mjs) cover keyboard input, simultaneous touch gestures, jacket selection, audio suspension, rotating a paused screen, resuming and replaying the same street. Touch checks run in mobile emulation.

</details>

---

<div align="center">

**[One more delivery?](https://mashwar-cairo.vercel.app/)**

</div>
