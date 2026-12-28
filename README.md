# مشوار • Mashwar Cairo

![مشوار في شوارع القاهرة](docs/cairo.jpg)

حقيبة فيها خمس طرود، وشارع طويل ما بيقفش. اطلع على السطوح، انط على المظلات، وارمي الطرد لما الدائرة تنوّر حوالين الزبون. تلات توصيلات ورا بعض بيرجّعوا اللون للبيت الرمادي.

## من وسط البلد للدرب الأحمر

كل ميدان بيفتح على حي جديد. هتعدّي على عمارات وسط البلد، وبلكونات باب اللوق، وسوق العتبة، وسبيل الحسين، ومشربيات الجمالية، وسجاد الدرب الأحمر. بياع العيش والمارة على الرصيف جزء من المشهد، والزبون اللي مستني الطرد هتلاقي عليه علامة.

من زر القميص في شاشة البداية، اختار الجاكت التركواز أو الأحمر. اللعبة بتحفظ اختيارك على جهازك لو المتصفح بيسمح.

## إزاي تلعب؟

| الحركة | كيبورد | موبايل |
| --- | --- | --- |
| انط أو اطلع السلم | Space أو ↑ | الشمال أو زر انط |
| ارمي الطرد | X أو Enter | اليمين أو زر ارمي |
| وقّف وكمّل | Esc أو P | زر الإيقاف |
| الموسيقى والصوت | M و N | زراير الصوت |

- خليك دايس عشان تنط أعلى. عند أول السلم، دوس مطوّل عشان تطلع.
- كل ٣ تسليمات متتالية بيرجعوا لك طردين، والحقيبة بتشيل ٩ بالكتير.
- الخبطة بتوقّع منك طردين. لو اتخبطت وحقيبتك فاضية، المشوار بيخلص.
- اختار «نفس الشارع» عشان تعيد نفس توزيع المباني والعوائق، أو «مشوار جديد» عشان تلعب في شارع مختلف.

## Run locally

Serve only `game/` and open [localhost](http://127.0.0.1:8000/). The game has no runtime dependencies or remote assets.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory game
```

Use Node.js 22+ for the tests and offline packager. No package installation is required.

```sh
npm test
npm run build
```

Open `dist/Mashwar-Cairo.html` directly for offline play. To replay a specific street in the hosted build, add `?seed=187` to the URL. The seed controls the route. Decorative passers-by and sound variations can change.

## Project map

| Path | Responsibility |
| --- | --- |
| `game/simulation.js` | Seeded generation, movement, collisions, deliveries and scoring |
| `game/game.js` | Camera, rendering, animation frames and scene composition |
| `game/cairo.js` | Cairo streets, traffic selection, rooftop details and animated storefronts |
| `game/wardrobe.js` | Cached fabric colours for the seven courier animations |
| `game/life.js` | Street traffic, walkers, birds, steam and animated windows |
| `game/snd.js` | Audio mixing, positional effects, music and ambience |
| `game/controls.js` | Pointer and keyboard input, pause, retry and settings |
| `game/resources.js` | Web asset loading, replaced at build time by the offline reader |
| `tools/portable.cjs` | Single-file packaging |

The neighbourhood names and landmarks create a stylized route. They do not represent a street map. Private development build.
