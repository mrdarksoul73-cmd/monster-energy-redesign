# Monster Energy × Yebramate — Asset Handoff & Shot List

> **Status:** Folders staged only — website build has **not** started yet.
> **Portfolio Concept:** Unofficial concept redesign — not affiliated with Monster Beverage Corp.

---

## Locked Project Decisions

- **Scope:** Full multi-page site (built one page at a time for maximum polish):
  1. Homepage + Preloader + Cart Drawer + Shop/Learn Mega-Menus + Credits Modal
  2. Shop / Collection (`/collections/all`)
  3. Product Detail Pages (all 5 flavors + Variety Pack)
  4. Subscription Page (`/subscription`)
  5. Ingredients / Story Page (`/ingredients`)
  6. FAQ Page (`/faq`)
- **Typography:** **Satoshi** (`300` / `400` / `500`, downloaded in `fonts/Satoshi-{300,400,500}.woff2` from Fontshare) with `DM Sans` fallback.
- **Global Homepage Benefit Cards (4 cards):** `150–200 MG CAFFEINE` · `TAURINE + GINSENG` · `B-GROUP VITAMINS` · `ICE-COLD ENERGY` *(`ZERO SUGAR` appears **only** on White / Ultra Rosa / Ultra Red PDPs — NOT globally, since OG has 54g sugar and Java has 36g sugar!).*
- **Header Logo Over OG Charcoal (`#181c18`):** Verify contrast of `brand/monster-logo-full.png`'s black outlines over `#181c18`; add a crisp subtle light edge halo if needed during Homepage build.
- **Language Toggle:** None (`EN` only).
- **Pricing (mock):** `4 × 500 ml ($11.99)` · `12 × 500 ml ($29.99)` · `24 × 500 ml ($54.99)` · Variety Pack `12 × 500 ml ($31.99)`.
- **Credits Info (from Cloudflare — LOCKED):**
  - Display Name: **Firstpage Studio** (`https://firstpage-studio.pages.dev`)
  - Email: `samalarohith01@gmail.com`
  - 3D Base Mesh Attribution (CC-BY-4.0): **ForevereQ** on Sketchfab *(all 5 cans share this base mesh — Laser Design & JusterFoto scans are no longer used)*.

---

## 5-Flavor Color System

| Folder Slug | Flavor Name | Hero / Card BG | Accent Pill | Pill Text |
| :--- | :--- | :--- | :--- | :--- |
| `og-monster` | **OG Monster** | `#181c18` (deep charcoal) | `#95d600` (acid green) | `#0e0e0e` |
| `white-monster` | **White Monster (Zero Ultra)** | `#dce6ed` (frosted ice silver) | `#1f2428` (obsidian) | `#fff` |
| `ultra-rosa` | **Monster Ultra Rosa** | `#f6b1cf` (pastel rose pink) | `#d62865` (deep berry) | `#fff` |
| `java-mean-bean` | **Java Monster Mean Bean** | `#dfc29e` (warm latte cream) | `#3c2216` (espresso) | `#fff` |
| `ultra-red` | **Monster Ultra Red** | `#f28382` (berry coral red) | `#b3122c` (ruby crimson) | `#fff` |
| `variety-pack` | **Variety Pack** *(6th grid card)* | `#ffd372` (golden yellow) | `#0e0e0e` (charcoal) | `#fff` |

*(Global canvas: Warm Cream `#fef7e6` · Hairline borders & ink: `#0e0e0e` · Announcement bar & hard offsets: `#2b3d73` navy · Instagram wave, FAQ & Payment button: `#ffd372` golden yellow.)*

---

## `brand/` — Logos & Fonts

- `brand/monster-logo-full.png` (`802×363`, RGBA transparent) — **Primary header & brand logo.**
- `brand/monster-claw-icon.png` (`512×512`, RGBA transparent) — **Standalone M claw icon / favicon**, cleanly cropped from `monster-logo-full.png`.
- `fonts/Satoshi-300.woff2`, `Satoshi-400.woff2`, `Satoshi-500.woff2` — **Bundled local webfonts** from Fontshare.

---

## `3d/` — ALL 5 Unified PBR `.glb` Cans (COMPLETE!)

All 5 cans share the clean `2,804`-tri base mesh (`ForevereQ`, CC-BY-4.0) with custom embossed PBR normal + metallic/roughness maps and matching `*-preview.png` / `*-flat-wrap.png` files (~`6.4 MB` total across all 5!):
- `3d/og-monster/og-monster.glb` (`1.19 MB`) — Glossy anodized obsidian + glowing neon-green claw & lightning bolts
- `3d/white-monster/white-monster.glb` (`1.29 MB`) — Matte pearl-white + sculpted chrome-silver baroque frost crests
- `3d/ultra-rosa/ultra-rosa.glb` (`1.49 MB`) — Satin frosted rose-pink + embossed botanical roses & filigree
- `3d/ultra-red/ultra-red.glb` (`1.31 MB`) — Glossy ruby metallic + sunburst medallions & berry clusters
- `3d/java-mean-bean/java-mean-bean.glb` (`1.14 MB`) — Brushed warm latte tin + antique gold claw & roasted coffee beans

---

## `stickers/` — Hero Floating Art & Videos (NO Text / NO Logos!)

**Style rule:** Flat, bold, chunky risograph / folk-art cartoon illustrations (playful rounded shapes, subtle dot stippling, hard dark offset shadows where fitting). **Transparent `.png`/`.webp`** is best — or generate on the **exact solid hex background** listed below so it blends seamlessly. **Optional videos:** Any slot can be a **3–5 sec muted looping `.mp4`/`.webm`** on the exact matching hex background.

### `stickers/og-monster/` (`#181c18` bg — 4 stickers/loops, `1:1` ~`800×800`)
1. `1.png` — Glowing neon-green lightning bolt wrapped with playful cartoon flames
2. `2.png` — Goofy dark-emerald/acid-green winged eyeball or friendly creature peeking
3. `3.png` — Chunky retro electric starburst + comic speed lines in `#95d600` & cream
4. `4.png` — Playful stylized floating planet/battery icon bursting with sparkles

### `stickers/white-monster/` (`#dce6ed` bg — 4 stickers/loops, `1:1` ~`800×800`)
1. `1.png` — Ornate white/silver baroque snowflake + delicate icy blue sparkles
2. `2.png` — Crisp citrus wedge (yuzu/grapefruit) with frosted water droplets, flat vector
3. `3.png` — Floating minimalist puffy cloud with subtle halftone stipple shading
4. `4.png` — Stylized silver retro winged boot / feather gliding upward

### `stickers/ultra-rosa/` (`#f6b1cf` bg — 4 stickers/loops, `1:1` ~`800×800`)
1. `1.png` — Chunky blooming pink/crimson rose with hard navy/berry offset shadow
2. `2.png` — Playful cartoon hummingbird or butterfly in berry-pink & cream
3. `3.png` — Cut grapefruit/berry slice floating with cute sparkles & petals
4. `4.png` — Minimalist wavy pink ribbon / petal swirl

### `stickers/java-mean-bean/` (`#dfc29e` bg — 4 stickers/loops, `1:1` ~`800×800`)
1. `1.png` — Cute grinning cartoon coffee bean wearing tiny sunglasses / sneakers
2. `2.png` — Vanilla bean flower + golden caramel swirl splash, flat folk-art style
3. `3.png` — Steaming chunky vintage diner mug with wavy cream steam lines
4. `4.png` — Scattered espresso sparkles & mini roasted beans

### `stickers/ultra-red/` (`#f28382` bg — 4 stickers/loops, `1:1` ~`800×800`)
1. `1.png` — Bold cranberry/raspberry cluster with crisp leaf & ruby offset shadow
2. `2.png` — Dynamic crimson liquid splash burst with white highlights
3. `3.png` — Playful cherry/berry slice radiating retro sunburst lines
4. `4.png` — Chunky cartoon sunglasses or cool retro flame heart in red & cream

### Footer Direction (LOCKED: Option A — Clean Editorial Footer)
- **No goofy giant mascot / no runner mini-game:** Giant `"UNLEASH"` display typography, golden circular social pills (`f`, `in`, `ig`), subtle hover-bouncing claw/star stickers, legal links & `Firstpage Studio` Credits modal.

---

## `menu/` — Learn Mega-Menu Illustrations (**Temporary Placeholders OK For Now**)

Final art will be swapped in later — for now, placeholder cards will sit in the `Learn ▾` dropdown on `#acd084`, `#ffd372`, `#88c1f8`, and `#f6b1cf`.

---

## `lifestyle/` — Photos & Optional Loops (35mm Sunlit Film Look, NO Fake AI Text)

### `lifestyle/duo/` — Homepage 50/50 Split (`1:1` or `4:5`, `1200×1200`–`1200×1500`)
- `duo-1.jpg` — Sunlit candid close-up: condensation-covered cold energy can resting in crushed ice/water splashes (clean warm tones)
- `duo-2.jpg` — Sunlit candid lifestyle shot: hands reaching for a drink at a creative desk, skate spot, or kitchen counter

### `lifestyle/instagram/` — Golden Wave Section (`4:3` or `1:1`, `1000×1000`)
- `ig-1.jpg` — Cans chilling on a sunny tiled windowsill or bathroom vanity
- `ig-2.jpg` — Lineup of colorful cans on a picnic blanket / outdoor concrete steps
- `ig-3.jpg` — Overhead shot of a creative workspace (sketchbook, headphones, iced coffee/can)
- `ig-4.jpg` — Close-up of hands popping open an aluminum pull-tab in warm sunlight

### `lifestyle/pdp/<flavor>/` — Product Page Carousel Extras (2–3 per flavor, `1:1` `1000×1000`)
- `pdp-1.jpg` — Macro condensation droplets / frost on the can surface matching that flavor color
- `pdp-2.jpg` — Flavor ingredient splash (e.g. lime/spark for OG, frost/citrus for White, pink petals/berries for Ultra Rosa, pouring iced latte/beans for Java Mean Bean, red berries/ice for Ultra Red)
- `pdp-3.jpg` — *(Optional)* Candid hand holding the cold can outdoors in natural sunlight

### `lifestyle/collection/` — Shop Bottom Banner (`21:9` or `16:6`, `2100×800`)
- `collection-banner.jpg` — Angled sunlit macro row of colorful aluminum can lids/rims

### `lifestyle/story/` — Ingredients / Story Page
- `story-hero.jpg` (`16:9`, `1920×1080`) — Crisp dramatic sunlit botanical/citrus/ice/coffee-bean flatlay or mountain-fresh water splash
- `story-detail.jpg` (`4:5`, `1000×1250`) — Moody warm portrait close-up of raw ingredients (coffee beans, taurine/citrus/berries, condensation glass)

---

## `studio/` — Front-Facing Transparent Renders (COMPLETE!)

Rendered directly from all 5 finished `.glb` cans via F3D (`1000×1000` transparent RGBA PNGs):
- `studio/og-monster.png`, `white-monster.png`, `ultra-rosa.png`, `java-mean-bean.png`, `ultra-red.png`
- `studio/variety-pack.png` (all 5 cans fanned side-by-side with soft ground shadows)
- `studio/all_studio_preview.png` (3×2 color-blocked contact sheet)

---

## Drop-In Workflow

You can place files directly into this folder (or the copy on your `Desktop/monster-assets`) — or upload batches here and I'll file them cleanly. We'll build **page by page** once you say go!
