# Endorfin design framework

The rules for how www.endorfin.run looks, reads and moves. Follow it for any new page or change.

- **Values** (colours, corners, shadows, motion) live in `src/app/tokens.css`. Use `var(--ef-…)`; never type a colour that has a token.
- **Rules** live here.
- If the code and this file disagree, check with the founder, then fix whichever is wrong in the same change.
- This covers the website. The mobile app has its own design system, in the app repo's `CLAUDE.md`.

## The idea

Endorfin is the running super app: one bright, calm place for races, clubs, training and rewards. Pages are light grey and white, with one strong red and soft candy tints. Things feel like real running objects: race bibs, vests, tracks, coins, phones.

Three tests for any screen:

1. **Bright.** Light ground, white cards, dark text. No dark pages.
2. **One thing to do.** One main button per section.
3. **Real.** Live races, clubs and photos from the API, not made-up ones.

## Words

- Short, plain, warm. Talk to "you". "Find your kind of run club." "See you at the start line."
- Sentence case everywhere: headings, buttons, menus. **No all caps.**
- Headings are full sentences and end with a full stop or question mark. The hero, "India's Running SuperApp", is the exception.
- Buttons say what happens: "Create event", "List your club". Never "Submit" or "Click here".
- Say **"hype up"**. Never "kudos" or "high five".
- "Runics" are the points. "Run club", not "running group". Write 5K, 10K, 21K, 42K; ₹ before the number with no space; "Sat, 26 Dec, 6 AM".
- Errors say what went wrong and what to do next.

## Colour

Mostly neutral. A screen is roughly 80% grey and white, 15% ink and tint, 5% red.

| Use | Token |
|---|---|
| Text, dark buttons, focus ring | `--ef-ink` |
| Descriptions | `--ef-ink-2` |
| Captions, placeholders (lightest text allowed) | `--ef-ink-3` |
| Page | `--ef-page`, with `--ef-sky` fading in at the top |
| Section behind white cards | `--ef-band` |
| Icon tiles, quiet buttons | `--ef-tile` |
| Cards | `#fff` |
| Input borders | `--ef-control` |

- **Red** (`--ef-red`) is for the logo, the download button and the last card on the home page. White on it is fine for buttons and headings. For small red text on a light ground use `--ef-red-text`.
- **Blue** (`--ef-blue`) belongs to club owners and to focus rings on form fields.
- **Tints** always carry ink text, never white and never grey. One tint means one thing:

| Tint | Distance | Club |
|---|---|---|
| `--ef-sun` | 5K | Coffee crew |
| `--ef-coral` | 10K | Race crew |
| `--ef-periwinkle` | 21K | Games crew |
| `--ef-mint` | 42K | Fitness crew |
| `--ef-pink` | Ultra | Party crew |

`--ef-sky-blue` is the spare, for training and recovery.

- Never use colour alone to say something. Add a word or an icon.
- No purple-to-blue gradients, no neon glows, no cream or brown grounds.

## Type

**Poppins** for everything. It is loaded in `src/app/layout.tsx`; the bold italic is loaded only by the pages that use it.

| Style | Size | Weight | Spacing / line |
|---|---|---|---|
| Hero | fills the width | 700 italic | -.045em / .88 |
| Closing headline | 36 to 68px | 700 italic | -.045em / 1 |
| Section heading (`.h2`) | 32 to 52px | 600 | -.04em / 1.04 |
| Panel title | 24 to 32px | 500 | -.03em / 1.18 |
| Big number (`.stat-n`) | 40px | 700 italic | -.045em / 1.1 |
| Card title | 18px | 600 | -.015em / 1.28 |
| Lead paragraph | 18px | 400 | 0 / 1.5 |
| Body, buttons | 15 to 16px | 400 to 500 | 0 / 1.5 |
| Caption | 14px | 400 to 500 | 0 / 1.4 |

- **Bold italic is the running voice.** Use it only for the hero, the closing headline, race distances and big numbers.
- New text is never smaller than 14px. Fields are at least 16px, or iPhones zoom in.
- Words never break in the middle. If a long word might not fit, shrink the text (see the event card in `PlanEvent.tsx`).
- Exceptions, and nowhere else: Instrument Serif for the word "first" and JetBrains Mono for day labels in Amit's story; Oswald and Instrument Serif as font choices on the event card. No Fraunces.

## Shape, depth and space

- Everything is round. Sections `--ef-r-section` (32px on phones), pop-ups `--ef-r-panel`, race and club cards `--ef-r-card`, smaller cards `--ef-r-tile`, fields `--ef-r-field`, buttons and chips `--ef-r-pill`. A corner inside another is smaller than the one around it.
- White cards sit on grey with `--ef-lift`. No borders on cards.
- **Liquid glass** (`.glass`) is only for things that float: the menu, tab pickers, open menus. Never for reading text or for whole cards.
- Pages are 1240px wide with 24px at the sides (`.wrap`). Sections have 110px above and below on desktop and phone.
- Gaps: 8, 12, 16, 20, 24, 28, 36, 48.
- Layout changes at 1099px (cards go from 4 to 2 across), 980px (menu folds away) and 699px (phone). Check 320, 360, 390, 768 and 1440.

## Building blocks

Use these before drawing anything new.

| Need | Use | Where |
|---|---|---|
| Header, footer | `<Header />`, `<Footer />` | `src/components/` |
| Dark button | `.btn` | `chrome.css` |
| Big red button | `.btn .btn-lg` | `home.css` |
| Buttons on club and race pages | `.btn-primary`, `.btn-jet` | `club-profile.css` |
| Floating surface | `.glass` | `chrome.css` |
| Tab picker with sliding thumb | `CityTabs` | `src/components/home/` |
| Race or club card | `.bb`, `.bb .cl` | `Picks.tsx` |
| Form field | `.ho-q` label, `.ho-in` field | `PlanEvent.tsx` |
| Icons, faces, coin, vest | `Icon`, `Face`, `Coin`, `Vest` | `Art.tsx` |
| Cover photo with fallback | `Photo` | `src/components/home/` |
| Sign-in | `LoginModal` through `useLogin` | `src/components/` |

- **Buttons** are pills: 48px tall, 60px for the main one on a page. Ink is the normal button, red means "get the app" or the page's main action, white is for coloured grounds. The label stays on one line.
- **Header:** logo, menu, Sign in, Create event. No Download button up there. Create event has the light sweep; nothing else does.
- **Cards** are one link, all of it clickable: picture 16:9, title, place, then price or day with a round arrow.
- **Forms:** a label above every field, 52px fields, one column. Ask for sign-in at the end, never before, and keep what was typed.
- **Pop-ups:** white, `--ef-r-panel`, close button top right, headline in the middle, no logo.
- **On phones** card rows scroll sideways with the next card peeking in. Lists and forms stack.

## Building a page

- **Page wrapper.** The home page is `.hm`. Club, club event and race pages are `.club-profile`. Every other page puts `.lite` on its root, which turns the older dark styles light. New pages use `.hm` or `.lite`.
- **Order for a landing page:** promise and one button; proof (numbers or a story); what you can do; live races or clubs; one closing card.
- Alternate the plain page with an `--ef-band` section so sections are easy to tell apart. At most one full-colour section (red or blue) on screen at a time.
- Each page needs its own title, description, share image and one `<h1>`.

## Pictures and drawings

- **Real photos** for races and clubs, straight from the API. Race banners have words up to the edges, so show all of them over a blurred copy (`Photo whole`).
- **Drawn pieces** for explaining features: flat shapes, round line ends, tints, simple app screens. Do not use stock photos.
- **Phones** are thin black frames with a real or drawn Endorfin screen.
- **Icons** are 24px line icons, 2px stroke, from `Art.tsx`. No emoji as icons.
- **Amit** wears a blue vest, neon green shorts, blue socks and neon green and blue shoes. No sunglasses. The track is faded red so the runner stands out.
- The logo is the red ring mark plus "endorfin" in lower case. In code use `LogoMark`; the ring alone is `public/brand/endorfin-mark.svg`.

## Motion

- It should feel springy and light, like a good stride. Hover and colour use `--ef-ease`, sliding thumbs `--ef-slide`, lifting cards `--ef-spring`.
- Move only `transform` and `opacity`. Nothing longer than .7s, except slow background floats.
- One thing loops per screen at most.
- Everything stops under `prefers-reduced-motion`, and the page must still make sense.

## Everyone can use it

- Text contrast is at least 4.5:1. The text and tint pairs above pass.
- Anything you tap is at least 44px in both directions.
- Everything works by keyboard with a visible ring: 3px ink, blue on form fields, white on red or blue.
- Icon-only buttons have a label. Pictures that only decorate have an empty `alt`.

## Data

- Races, clubs, photos, prices and counts come from the API. Do not hardcode them. If the API has nothing, hide the section.
- Two figures are set by hand, by the founder's choice: "5,000+ runners" and "₹25,000+ paid out", both in `Hero.tsx`. So is the app rating.

## Settled, do not reopen

- Cash prizes, physios and the marketplace stay on the home page before they launch.
- There is no Coaches page and, for now, no Runners page.
- The sign-in pop-up has no logo.
- The app rating stays as it is.

## Known gaps

Old code that does not follow this yet. Do not copy it; fix it when you are in that file.

- The race sign-up page (`race-detail.css`) still uses the old cream palette.
- Club and race pages still have some all-caps labels and text of 10 to 12px (`club-profile.css`).
- Amit's story uses all-caps day labels, 12px text and slightly different tints.
- Page widths differ: 1240px here, 1288px on club pages, 1140px on For clubs.
- Four dark greens are in use. New work uses `--ef-green-text`.
- `globals.css` still holds the old dark styles that `.lite` overrides.
- Pages that use drawn SVGs, share images and emails cannot read CSS tokens, so they repeat the hex values. Change them by hand if a token changes.

## Before you ship

1. No typed colour that has a token, no new font, no all caps.
2. One main button per section, and it says what happens.
3. Looked at in 320, 390, 768 and 1440. Nothing cut off, no word split, no sideways scroll.
4. Tap targets 44px, keyboard ring visible, reduced motion checked.
5. Real data in place, and the empty state looks fine.
6. `npx tsc --noEmit` and `npm run build` pass.
7. If a rule or value changed, this file and `tokens.css` changed too.
