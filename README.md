<p align="center">
  <a href="https://7ymera.github.io"><img src="assets/icons/logo-readme.webp" alt="The 7YMERA logo: a glass \7 over the Earth, with the sun catching both edges" width="320"></a>
</p>

# 7ymera.github.io

Portfolio and notes of **Muhammad Alif Najmi**, business analyst at [axrail.ai](https://axrail.ai) and Computer Science graduate of Universiti Teknologi PETRONAS. Live at **<https://7ymera.github.io>**.

## My four main websites

### [7ymera.github.io](https://7ymera.github.io)

[![A slow flight past two cooling towers by the sea at golden hour, then over Kuala Lumpur as night falls](docs/videos/city.webp)](https://7ymera.github.io)

This one: a 3D Kuala Lumpur, my work, games and a lab.

### [KakiLima](https://kakilima-my.vercel.app)

[![Shophouses spell KakiLima above a traffic jam, then a bus with its own lane rides on to Kuala Lumpur](https://raw.githubusercontent.com/7YMERA/kakilima-my/main/docs/gifs/ride.gif)](https://kakilima-my.vercel.app)

My ideas for safer streets in Malaysia, with Jalan Kita, the plan to get there by 2036.

### [Mind the Train](https://mindthetrain-my.vercel.app)

[![A yellow train flies past floating stations, from dawn to night](https://raw.githubusercontent.com/7YMERA/mindthetrain-my/main/docs/gif/sky-ride.gif)](https://mindthetrain-my.vercel.app)

Six railways Malaysia could have. Independent concepts, not official projects.

### [halcyon](https://halcyon-xy.vercel.app)

[![A kingfisher beside a train in the rain](assets/clips/halcyon-flight-2.webp)](https://halcyon-xy.vercel.app)

My lab: one flight behind a kingfisher, from orbit to a nest at sunrise.

Side projects: [MyLokalEvent](https://mylokalevent.vercel.app), [TaskMatch](https://taskmatch-umber.vercel.app).

Plain HTML, CSS and JavaScript, served by GitHub Pages. There is no framework, no build step and nothing to install: edit a file, push to `main`, and the site updates in a minute or two.

> **AI agents:** start with [`CLAUDE.md`](CLAUDE.md) and the latest entry in [`docs/claude-log.md`](docs/claude-log.md), then read only the README section you need.

![The front page today: the liquid glass \7 reveal](docs/screens/v3-home-reveal.webp)

### See it move

**Power the city**, in the [lab](https://7ymera.github.io/lab/#reactor)

![A satellite over Malaysia at night, as its towns light up one by one](docs/videos/malaysia.webp)

**Fix this street**, with the [buildings](https://7ymera.github.io/buildings/#street)

![A street gains a crossing, trees, a bus lane and a train](docs/videos/street.gif)

**An arcade on a train**, on the [play page](https://7ymera.github.io/play/)

![An arcade cabinet inside a moving train](docs/videos/play.gif)

The site's main pages are: **[`/`](https://7ymera.github.io)** (the cinematic front page), **[`/portfolio/`](https://7ymera.github.io/portfolio/)** (for recruiters) and **[`/play/`](https://7ymera.github.io/play/)** (games and labs), plus **[`/sites/`](https://7ymera.github.io/sites/)** (every live site and both CVs). The drone flight also stands alone at [`/flight/`](https://7ymera.github.io/flight/).

---

## Contents

1. [How it started](#how-it-started)
2. [Version history](#version-history)
3. [The three pages](#the-three-pages)
4. [21st.dev components, ported to plain JS](#21stdev-components-ported-to-plain-js) ← start here if you're an agent borrowing code
5. [The 3D city and the flight](#the-3d-city-and-the-flight)
6. [Rules that kept it fast](#rules-that-kept-it-fast)
7. [The notes](#the-notes)
8. [Repository layout](#repository-layout)
9. [Editing the site](#editing-the-site)
10. [Privacy rules](#privacy-rules)

---

## How it started

The first version (25 October 2026) was one static page: a manifesto, a "REQ-001 · Hire Alif" user-story card, three case studies and a timeline.

![The first version of the site, October 2026](docs/screens/2026-10-first-version.webp)

*The first version. The old personal email is blurred.*

The REQ-001 card and the teal-and-gold palette survived. (The "I write the spec. Then I build it." hero line, and the rotating "For ..." line under it, were removed in Nov 2026 at the owner's request. Do not put a slogan back.) Almost everything else has been rebuilt since, in about 100 commits.

## Version history

**Current version: 4.8.** Numbering: the first number changes when the site changes character (1.0 was a static page, 2.0 became the 3D city). The second number goes up for a major overhaul or a notable new feature. Small fixes and tweaks do not get a number; they live in [`docs/claude-log.md`](docs/claude-log.md). Dates come from the work log. Commit ids are on `main`: `git show <id>`.

### Early versions (1.x): one flat page, October to early November 2026

A static page that grew a curtain opening, an aurora, folders, a coverflow and live SQL. The first 3D skyline appeared at the end of this era as a separate preview.

![The first version of the site, October 2026](docs/screens/2026-10-first-version.webp)

| Version | Date | What changed | Commit |
|---|---|---|---|
| **1.0** | 25 Oct 2026 | The first page: a manifesto, the REQ-001 "Hire Alif" card, three case studies and a timeline. Teal and gold. | (before this history) |
| **1.1** | 6 Nov | Light mode by default, the curtain opening, a colourful aurora, a photo carousel in *This is me*, the first project notes. | `c0784a1` |
| **1.2** | 6 Nov | *What UTP put me through* (42 subjects), the skill tree, coverflow carousels, the image stream, the spin reel. | `2d44530`, `3e55370` |
| **1.3** | 7 Nov | The glass project folders, live SQL playgrounds in two database notes, the two-sided REQ-001 card, the outer photo columns, the README. | `62d5f10` |
| **1.4** | 8 Nov | The Pulse status report with a live activity feed, and the handoff files (`CLAUDE.md`, the work log, the smoke test). | `85c014f` |
| **1.5** | 9 Nov | The first low-poly Kuala Lumpur skyline, as a separate `/v2/` preview with floating windows. | `88e63a8` |
| **1.6** | 10 Nov | A real 3D scene: scroll-driven camera, the real Petronas Towers, Merdeka 118, Menara KL and The Exchange 106, an OpenStreetMap city with windows lit at night. | `a77da07` to `6818a90` |
| **1.7** | 10 Nov | The whole home page merged into the 3D version, with a calm one-way flight and a sci-fi HUD. | `c5ca5b5`, `a1478db` |

### Middle versions (2.x): the 3D city becomes the site, 10 to 20 November 2026

One long page over a live 3D Kuala Lumpur: a camera shot per section, the drone flight, trains, night lighting, then the arcade, the Halcyon section and the first sound.

| The 3D home page at night | The drone flight |
|---|---|
| ![The 3D home page in dark mode](docs/screens/city-hero-dark.webp) | ![The drone flight, wide](docs/screens/city-flight-wide.webp) |

| Version | Date | What changed | Commit |
|---|---|---|---|
| **2.0** | 10 Nov | **One site.** The 3D city became the home page at `/`; no more `/v2/`. The flat-aurora site is kept at commit `f3b9f08`. | `76230a4` |
| **2.1** | 10 Nov | The notes pages re-skinned to match, `/flight/` (the flight on its own, with a viewer panel), a scroll buffer after the opening where the city turns. | `2759adb`, `ea000cd` |
| **2.2** | 11 Nov | A camera shot for every section (a director): the UTP shots follow the coverflow, the skill tree splits round Merdeka 118. The KLCC district becomes the map. | `183c59e`, `8e7c9aa`, `209e535` |
| **2.3** | 11 Nov | No panels behind any block, so the city shows through everywhere, phones included. The content goes behind the top bar. | `0b93ad8`, `813d708` |
| **2.4** | 12 Nov | More love for Merdeka 118 (a lead-in and a flight that climbs it), the flight reworked (no wall clips, no whips, captions in step), a new finale: a horizontal skyline, or a full zoom-out on phones. | `d6e08db`, `a37d9c2`, `e4acb09` |
| **2.5** | 12 Nov | **The sci-fi layer:** stars, a ringed moon with a moon of its own, gyroscope rings round the Petronas and Merdeka crowns. (A dragon of light was part of 2.5 and was removed again: it cost frame rate.) | `1be0d1f` |
| **2.6** | 12 Nov | **The drone flight.** A new route: a spiral climb up the Petronas Towers, Menara KL and Merdeka 118, a barrel roll through the skybridge gap, a spiral dive down The Exchange 106; a zoom out then zoom in from Journey; a pilot cockpit overlay (compass, artificial horizon, speed, REC timer); and a finale that holds the skyline much longer. | `3354488` |
| **2.7** | 13 Nov | **Trains and the chase.** A glowing rail ring round the Petronas Towers and a sky line over the city, with lit trains; the drone chases a train from Menara KL to Merdeka 118. | `fd61fe3` |
| **2.8** | 13 Nov | **Smoother flight.** The drone flight drifts forward when idle and limits camera speed; sky rail lowered. (A metro-map skill tree was tried and removed at the owner's request.) | `00069d4` |
| **2.9** | 13 Nov | **Smooth entry to the flight.** The camera no longer snaps out and in when you scroll from Journey into the drone flight; metro lines as a faint backdrop behind the skill tree. | `6d4d631` |
| **2.10** | 12 Nov | **The polish pass.** The city is shaded in three flat tones under a near-white sky, with height haze, a fine paper grain and a soft vignette (inspired by 0z5a.github.io). Notes get a progress bar, a contents list and click-to-zoom. Under the hood: structured data, a sitemap and RSS feed, a 404 page, local icons, keyboard and screen-reader fixes, a faster first load, and a smoke test that checks all of it. | `a6321ec`, `3ae25af`, `b466bf9` |
| **2.11** | 12 Nov | **One skyline, a clean opening, a new flight, a real night.** The four landmarks stand in one group (a `LAY` table, no longer their map positions). The page opens on the city alone; the curtain comes in on scroll. The flight is eight different beats instead of four spirals, with banking and a wider view at speed. Night is lit from photos of Kuala Lumpur: scattered warm and cool windows, a warm horizon haze, each landmark with its own lighting. | `4db598a`, `e878183`, `1e808e6` |
| **2.12** | 12 Nov | **The owner's notes pass.** The opening is longer, held and eased, and its first screen is the bare city with only a chevron cue (no top bar until you scroll). Each landmark is relit at night from photos: Petronas with real windows up to its crowns, Menara KL white with a lamp-ringed pod, Merdeka 118 in thin floor lines with a white crown and spire, The Exchange 106 with office blocks and a violet lattice crown. Light mode is one blue in three steps. The moon is locked in place, a *Fly it again in dark mode* button sits over the finale, the flight banks less and frames Merdeka against the skyline. | `d8cc850` to `319a6cd` |
| **2.13** | 13 Nov | **Two routes.** After *This is me* the page offers the full story (keep scrolling) or just the highlights (work, journey, contact). The first screen carries only the handle `/7ymera`, lit like a sign, and a pixel arrow; the golden hour and the barrel roll removed (the first for phone frame rate); a new share image of the skyline with no photo; the shaders moved to their own file; an accessibility pass; the UTP subjects checked against the transcript. | see log |
| **2.14** | 14 Nov | **KL trains with stations.** Six named stops on the rails (KLCC, Bukit Nanas, Merdeka, TRX, Suria KLCC, Ampang Park); trains with rounded-nose cabs, head and tail lights that ease into each station, wait and pull out; three trains on the sky line. Merdeka Maybank is centred behind the skill tree from its first screen. | `b186c9e` |
| **2.15** | 20 Nov | A small quality-of-life layer (`delight.js`, `delight.css`): keyboard shortcuts (`?` sheet, `j`/`k` sections, `t` theme, `/` quick jump), the tab title follows the section, a live Kuala Lumpur clock and Share button in Contact, a labelled Back to top button, print rules, and one hidden train. | (this commit) |
| **2.16** | 20 Nov | **The arcade.** A new section after the Journey (`#arcade`, `arcade.js`, `arcade.css`) with three games built from the day job: *Last Train* (a one-button runner along the KL rail), *Scope Creep* (45-second triage: build it or park it) and *Spec Match* (pair each tool with the project it went into). Best scores saved on the device, optional sound, phone-friendly big buttons. | (this commit) |
| **2.17** | 20 Nov | **From Halcyon.** Ideas and data brought over from my separate Halcyon project (a scroll descent from orbit to KL): a new `#halcyon` section with an *Orbit* globe (real country outlines as dots, arcs from KL, NASA satellite rings, an arc from where you are, guessed from your time zone only) and a *Particle lab* (dust that morphs between a Chladni plate, the Earth and the real KL landmark models, with an Explode slider); plus a trailing cursor ring, scrambling labels and faint rules (`fx.js`). | (this commit) |
| **2.18** | 20 Nov | **The Mirage study.** Techniques from my scan of the Mirage reference, applied from scratch: site-wide synthesised sound with a four-bar audio meter in the header (`sfx.js`: scroll-driven drone, section chimes, decode tones), a ring ripple on every press and a gold pulse from the theme switch, headings that arrive with a brief colour split, bracket-corner buttons, `+` labels and blinking `_` captions, and in the Halcyon section a lens flare with chromatic spread, a cursor-proximity scan lens, a plexus network around a satellite and a full Plexus form in the lab. | (this commit) |
| **2.19** | 20 Nov | **A city seen from orbit.** The sound is now a generative score (`sfx.js`): a gliding pad, shimmer and bell pings through a long reverb for space, and as you scroll down a sub bass, traffic hum, a plucked arpeggio and trains passing with a station chime for the city; night plays Am9 / Fmaj7#11 / Cmaj9 / G6/9, day a brighter set. Space becomes the page's second backdrop (`cosmos.js`): parallax stars, haze, comets and an orbit arc with satellites over the 3D sky, a telemetry readout (altitude falling from 408 km), a clickable descent rail of the sections, viewfinder corners, and a slowly turning orbit behind every section heading. | (this commit) |

### Latest versions (3.x): three pages and a time of day, from 21 November 2026

The site splits into a front page, a recruiter portfolio and a play page. The city gets a real time of day (plain, golden hour, night), a composed score plays under it, and a HUD cursor follows the pointer.

| Day | Golden hour | Night |
|---|---|---|
| ![The flight finale by day](docs/screens/v3-flight-day.webp) | ![The flight finale at golden hour](docs/screens/v3-flight-golden.webp) | ![The flight finale at night](docs/screens/v3-flight-night.webp) |

| Version | Date | What changed | Commit |
|---|---|---|---|
| **3.0** | 21 Nov | The site splits in three. `/` is a cinematic front page (liquid-glass `\7` reveal ported from 21st.dev, orbit-to-KL descent, the drone flight with a Plain / Golden hour / Night picker, a scroll-stacked project deck, two doors). `/portfolio/` is the recruiter page; scrolling it turns day into golden hour into night. `/play/` is the arcade hall with the new Skyline Stack. A composed score (`sfx.js`) and a HUD cursor (`cursor.js`) on every page. | `4fb9124` |
| **3.1** | 22 Nov | **Solstice.** Living Optical Airlock on `/` (pointer-tracked rim light + scroll-driven circular aperture morph into orbit), Halcyon city hover probe & beacon arcs on Descent, Live KL (MYT) atmosphere mode + *Take control · Free fly* unlock at the flight finale, chromatic accent-synced Project Deck with counter, contrast-locked `/portfolio/` circadian flip with *Pin daylight* & MYT solar clock, scroll-velocity wind in `sfx.js`, and two new `/play/` cabinets (*Skyline Anatomy* exploded KL meshes + *Liquid Glass Lab*). | `fe27877`, `444d4da` |
| **3.2** | 22 Nov | **Immersion.** The glass reveal rests glossy, sound on by default on `/` with glass / cosmos / city zones, a NASA satellite inspector in the orbit chapter (x-ray, explode), every Malaysian rail line on the descent map (ECRL included), and one continuous drone sequence from the top view. | `995bbfe` |
| **3.3** | 22 Nov | **Orbit hero.** The orbit chapter opens on a big, richly lit NASA satellite with a cursor-targeted x-ray (re-made from the mirage study), plexus and lens flare, then it flies past into the KL zoom. Sound on by default everywhere with no hint pill; the rail map is just coloured lines. | `0b8df91`, `74d2942` |
| **3.4** | 22 Nov | **Gate and lab.** A cinematic **Get started** gate on `/` over a realistic NASA Earth (it unlocks the sound with a power-up cue). The satellite inspector moved to a new **`/lab/`** page that opens on it; `/play/` is games only. Performance pass: one scroll dispatcher, deferred city models, sky on a fixed layer, DPR 1.5, no animated blur; sound keeps one AudioContext, shorter reverbs, gated noise loops. | (22 Nov, see the log) |
| **3.5** | 22 Nov | **One shot.** The `\7` glass now sits on the HD NASA Earth: the gate hands its live Earth to the reveal, the glass refracts it, and scrolling flies the same Earth to "408 km up" and down onto Malaysia, the gold outline and rail lines drawn on the real map, into the drone flight. Gate on every visit, cosmos sky on the portfolio, SQL toys in the lab. | (22 Nov, see the log) |
| **3.6** | 23 Dec | **The mark is the gate.** The orb, boot log and code tunnel are gone. The `\7` hangs backlit over the Earth, the pointer moves the light, and one press draws it in and strikes; the glass then forms around that same mark with no cut. New launch sound composed to the same timeline. | `82e25c7` |
| **3.7** | 23 Dec | **The `\7` is the gate, and KL is behind the clouds.** New opening (the mark lit from behind, a glass ENTER, click the glass logo to go back), one score for the whole front page with a station-chime signature, and a WebGL cloud deck that tears open on the city (`assets/home/clouds.js`). | `caae4f8` |
| **3.8** | 23 Dec | **Kuala Lumpur gets a master plan.** Streets, boulevards with traffic, parks, a shaped Lake Symphony, a drawn river, 442 infill blocks, 1774 trees and three elevated lines, all planned round the real buildings (`tools/plan-city.py`) and coloured per theme. | `c6ff6b7` |
| **3.9** | 23 Dec | **The city gets its region.** A ring road, eight highways, five cloverleafs, a KTM line with two trains, suburbs and new towns, lakes, and KLIA with aircraft that take off behind the skyline and land. The river now bends round Merdeka 118. | `4a6aa4b` |
| **3.10** | 24 Dec | **My sites.** A new page at `/sites/` with both CVs and every live site as a big card, in the menu and the Ctrl K palette. A second CV without the photo for job portals. | `4707068` |
| **4.0** | 25 Dec | **The things I care about.** *Fix this street* on the front page (safe streets and trains, `assets/home/street.js`), `/story/` with the whole history, a version dial and October against December, My sites as a rail line, a toy nuclear reactor in the lab, with a mixer (55 mixes) and a table of elements, a score board on Play, *Pick one for me* and read ticks on Notes, and two new soundtracks (*Next Stop*, *Version History*). | `e09e5f2` |
| **4.1** | 25 Dec | **Buildings, in Blender.** `/buildings/` with nine models (build from the ground, night, line-up at real size, a ride to the roof), the lab reactor as a 3D model, *Fix this street* rebuilt from Jalan Kita's models, a self-driving car joke on My sites, one new soundtrack (*Kota Lama*). | this commit |
| **4.2** | 25 Dec | **The flight goes to the sea.** The drone now visits every landmark in one route: old KL, the towers, Masjid Putra, KLIA, a nuclear plant on the Selat Melaka coast, Penang and Ipoh, then home. *Why I like a hot rock* in the lab, with sources. Play is an arcade on a train, the old intro jingle is back, and one Merdeka 118 model is used everywhere. |
| **4.3** | 26 Dec | **More of me.** The portfolio gets a photo deck in the hero, a photo section, Instagram, clips of KakiLima and Mind the Train, and bigger headings with fewer boxes. My sites becomes the links page. | `69699d8` |
| **4.4** | 26 Dec | **Light up Malaysia.** The lab opens on a NASA satellite over a dark Malaysia; one lever starts the reactor and NASA's real night lights come back. The drone flight gets a proper Putrajaya, town squares for Ipoh and Penang, a coast road and two steaming cooling towers. The broken arcade machine hides a night train you can drive. | (latest) |
| **4.5** | 26 Dec | **One look, and three trailers.** `assets/hud.css` brings the opening's glass, thin rims and corner ticks to every inner page except the arcade. New lab console, own video player (`assets/player.js`), a softer trailer soundtrack that fades in, and trailers for KakiLima and Mind the Train on the portfolio. | `git log -- assets/hud.css` |
| **4.6** | 26 Dec | **The satellite finds my home.** The front page's descent is now a scan: you fly past NASA's GPM, its beam draws Malaysia's night lights, coast and rail lines, locks on Kuala Lumpur, and the page falls down the beam (`assets/home/sat-scan.js`). | `git log -- assets/home/sat-scan.js` |
| **4.7** | 26 Dec | **Taking things away.** The front page ends on one screen, *Where to next?* (`assets/home/finale.js`); *Fix this street* moved to `/buildings/`. The satellite now passes on the left, at the lab's angle. My sites is a 3D night ride down the west coast (`assets/sites-line.js`). `/story/` covers every version from 1.0, with pictures taken from the old commits. | `git log -- assets/home/finale.js` |
| **4.8** | 27 Dec | **A new logo and halcyon.** The owner's glass `\7` over the Earth is the logo everywhere (`tools/logo-source.webp`). halcyon becomes the fourth main site: portfolio, the last stop of the night ride, the front page's last screen and the trailer page. KakiLima's own trailer. | `git log -- tools/logo-source.webp` |

Tried and dropped along the way (still in git history): a clothes-rail project gallery (`5c68a02`), a ring and then a conveyor of floating screens, a Masjid Negara you could fly into, and a 5 second phone loading screen. The longer story of the 3D city is in *The 3D city and the flight* below.

---

## The three pages

### `/` · the front page (`index.html`, `assets/home/`)

A short film you scroll through. Light by default, dark supported.

| Chapter | What it is | Built with |
|---|---|---|
| **00 · Mark** (`#reveal`) | The `\7` monogram in a clear glass tile **sitting on the HD Earth**, in space in both themes. The glass is a mirror: its shader samples the stage's Earth canvas (re-uploaded after every Earth render) and refracts it, so the limb, stars and sea bend through the bevel, and the canvas is transparent outside the tile so the real Earth shows at full sharpness. It plays once, then rests glossy (sheen, slow breath, rim light that follows the pointer); no replay. When the entry gate opens, the camera tips down from the gate's limb view (the same Earth instance is handed over) so the limb rises behind the lower half of the tile. **The gate** (`gate.js`, `gate.css`) is one idea: the `\7` itself, lit from behind over the live Earth. The light coming up is the loading bar and the pointer moves it. A press anywhere (a tap's release on phones, Enter or Space on a keyboard) draws the light in (0 to .62 s), holds a beat of dark and silence, then strikes at .78 s: the mark turns white, shafts fill the screen and a shock ring bends the Earth. At 1.6 s the page takes over: `GlassReveal.markBox()` tells the gate where the glass will draw the same mark, so it never moves or cuts, and a faint tile condenses inward around it, then melts it into the warped resting mark (`extra.pre` in `frameAt`). The way in is a capsule of the same glass marked ENTER: it fills while loading, its rim and letters follow the light, and the press draws it up into the mark. Pressing the glass logo plays the launch backwards and returns to the gate (`__gate.back()`). The light is a two-pass WebGL shader (radial light scattering after GPU Gems 3, ch. 13, in a small buffer, then the crisp mark). The `gate-launch` cue in `sfx.js` is composed to the same numbers: change both or neither. The glass canvas is premultiplied alpha and writes exactly (0,0,0,0) where nothing is drawn, with no ripple ring over the Earth and a halo that is cut off close to the tile (before, pixels with near-zero alpha carried full-strength glow colour, which some compositors add as a huge ghost outline and haze). The GL context is freed once you scroll past. Without the stage (no WebGL / three.js) it falls back to the flat glass on the page colour. | `assets/home/glass-reveal.js` (ported from the 21st.dev Liquid Glass Logo Reveal, shader and spring timeline from zanwei/glass-icon-reveal, MIT; Earth overlay mode added), `assets/home/orbit.js` |
| **01 · Descent** (`#descent`) | **The satellite scan** (`assets/home/sat-scan.js`, model `assets/models/gpm-lite.glb`): `descent.js` calls `SatScan.under` and `.over` around its map lines; the timeline is in the file's header. Without WebGL or with Save-Data the older descent runs, with its own captions (`data-plain`). From 408 km up on **the same HD Earth** as the gate and the mark (NASA Blue Marble, normal map, clouds, city lights; three.js, one WebGL context for the whole sequence, DPR <= 1.5, 2k textures on phones, paused off screen and when the tab is hidden): the limb arcs across the frame, then the camera falls toward Kuala Lumpur (zoom about KL, tilting to look straight down, north up). The imagery holds up to about 5x zoom, so the Earth fades into the old deep blue between p = .24 and .4; the camera maths keeps running so the overlays stay registered, and the Earth is disposed at p = .9 (the city takes over at .88). On top, on the 2D canvas: Malaysia traced in gold with its rail network drawn as plain coloured lines (a design, no names or legend), a telemetry readout counting down, then through the clouds to the city. The orbit chapter carries one big card, *The satellite inspector is in the lab*, linking to `/play/#sat` (the satellite used to be the hero here; it moved to the lab, so the front page loads no 3D models or satellite code). `#descent` is 600svh with no `data-hold` (the old satellite hold of 20% is gone, the map runs from the first pixel of scroll); the overlays are projected with `OrbitStage.project(lat, lon)` so the gold outline, rails and the KL reticle sit on the real map (the NASA colour map is registered up to 4 degrees east of true lat/lon over South-East Asia; `reg()` in `earth.js` is an affine fit that corrects it, so KL is on the Klang valley and not on Sumatra); the drone flight still starts at `RIDE_FROM` = .88 of the section, kept in step between `descent.js` and `scene.js`. A phase with `data-hit` (the card) is only clickable while it shows. | `assets/home/descent.js` (canvas 2D overlays; its old canvas-2D Earth from `assets/halcyon/land.json` is only the fallback when the stage fails), `assets/home/orbit.js` (the stage), `assets/home/earth.js` (the Earth) **The clouds** (`assets/home/clouds.js`, `window.SkyDive`): one WebGL layer over the Earth and the city, under the page. You fall through the deck by scroll; at the end of the descent the break plays by the clock (`AIR` = .52 s of white-out, then a torn hole opens on KL while the camera drops), so it lands with the boom of `E.descend` in `sfx.js`. The city's sound starts on `sky-break`, not at a scroll position. The city idles while it is covered. Reduced motion or no WebGL: the old canvas sky. |
| **02 · The flight** (`#enter`) | The 3D drone flight over KL, with a big **Plain / Golden hour / Night / Live KL** picker in the HUD (first visit starts on **Live KL**, the real time in Malaysia) and a free-fly unlock at the finale. | `scene.js`, `timeofday.js` |
| **03 · Where to next?** (`#next`) | One screen, five names (Portfolio, KakiLima, Mind the Train, Lab, Arcade). Pointing at a name changes the film behind it; small links and contacts sit underneath. It replaced the project deck, *Fix this street* and the doors. | `assets/home/finale.js`, `.fn` in `home.css` |

| Descent | The flight at golden hour |
|---|---|
| ![The descent from orbit](docs/screens/v3-home-descent.webp) | ![The drone flight at golden hour](docs/screens/v3-flight-golden.webp) |

### `/portfolio/` · for recruiters (`portfolio/index.html`, `assets/portfolio/`)

The old home page's content, reordered for someone with 30 seconds: Download CV, Email, LinkedIn and GitHub in the first screen, then *At a glance* (facts and four numbers taken from the page itself), then the work. A big **Highlights | Full story** switch hides the extras (`?view=brief` forces it). The 3D city stays behind the page, and **scrolling turns it from day to golden hour to night** (`assets/daycycle.js`); a sun and moon dial in the corner shows where you are, and the page's own colours cross over with it.

Photos of the owner: a deck in the hero (`#pf-deck`, tap to flip), the `#photos` coverflow (`.pics`, hidden in Highlights) and the lake beside `#why`. To add one, put a metadata-free WebP in `assets/me/` and copy a `.cf-item` with its `.cf-detail`.

| Top of the page, day | Halfway, golden hour | The end, night |
|---|---|---|
| ![Portfolio by day](docs/screens/v3-portfolio-day.webp) | ![Portfolio at golden hour](docs/screens/v3-portfolio-golden.webp) | ![Portfolio at night](docs/screens/v3-portfolio-night.webp) |

| Section | What it is | Built with |
|---|---|---|
| **This is me** (`#me`) | Intro and links, the REQ-001 card holding a five-slide carousel (slide 2, *Why hire me*, swaps the photo for a spec sheet and lists the acceptance criteria), and six fact tiles (based in, day job, side, studied, speaks, learning Mandarin). | `extras.js` |
| **Why I do this** (`#why`) | Three goals. | CSS only |
| **Notes** (`#notes`) | One glass folder per project. Opening one fans out the stories, demos, diagrams and repos. | `folders.js` |
| **What UTP put me through** (`#studied`) | A coverflow of eight subject groups. The centre group's subjects, with what I did in each, show underneath. | `coverflow.js` |
| **Skill tree** (`#toolkit`) | 41 skills in six branches, each dotted by where it came from (work, SLB, side projects, UTP, certification). | CSS + `extras.js` |
| **Selected work** (`#work`) | Seven projects, with filters, screenshots and before/after sliders. | inline script in `index.html` |
| **Pulse** (`#pulse`) | Status report: stat tiles, project board, 17-week commit map and a recent-activity feed. The feed tries GitHub's public events API and falls back to the snapshot. | `assets/pulse.js`, `assets/pulse-data.json` |
| **Journey** (`#journey`) | Alternating cards on a centre line, coloured by kind, with a beam that fills as you scroll. | `extras.js` |
| **Contact** | Links and the CV. | |

| This is me | Notes as folders |
|---|---|
| ![This is me](docs/screens/this-is-me-2.webp) | ![Notes as glass folders](docs/screens/notes-folders.webp) |
| **UTP coverflow** | **Skill tree** |
| ![What UTP put me through](docs/screens/utp.webp) | ![Skill tree](docs/screens/skill-tree.webp) |
| **Selected work** | **Journey** |
| ![Selected work](docs/screens/work.webp) | ![Journey](docs/screens/journey-2.webp) |

### `/sites/` · My sites (`sites/index.html`, `assets/sites.css`)

The opening (`.nr-in`: both CVs, every link, the trailer) rides over the same 3D night scene and scrolls away as the train reaches the first stop. Then the owner's four main sites as stops on the ride (7ymera.github.io, KakiLima, Mind the Train, halcyon), then everything else as small rows under *Side projects* (`.sp`). He chose the first three on 26 Dec 2026 and halcyon on 27 Dec: don't promote another without asking. To add a side project: copy a row, put a 1280 x 800 WebP in `assets/sites/`, add it to the page's JSON-LD and to both palettes (`assets/palette.js`, `assets/portfolio/portfolio.js`). Check that it loads first. Jalan Kita is the plan inside KakiLima (`/jalan-kita`), not a site of its own; the Mind the Train lines are labelled independent concepts.

### `/play/` · the games (`play/index.html`, `assets/play/`)

**Since 4.2** the hero is a 3D arcade on a train (`assets/play/hall-3d.js`, `hall.css`; model `assets/models/arcade.glb` from `tools/blender/arcade.py`).

An arcade hall, games only. Last Train plays itself behind the title, and the hero slideshow turns through the four games (`HS` in `play.js`). Every cabinet below has a live preview and opens full screen (Esc or Back closes it, `#stack` style links open one directly). Best scores are kept on the device; games take touch, keyboard and a gamepad (`pad.js`). The experiments moved to `/lab/`: a big **The lab** card (and a hero button) links there, and the SQL data toys moved there too; old links such as `/play/#sat`, `/play/#anatomy` or `/play/#sql-company` redirect to `/lab/#...` with a small inline script in the page head. `play.js` serves both pages: `<body data-page="play|lab">` picks which cabinets (`LAB_IDS` in `play.js`) and whether the hero exists.

| Cabinet | What it is | File |
|---|---|---|
| **Skyline Stack** | One-button stacker past Menara TM, KL Tower, The Exchange 106, Petronas and Merdeka 118 at their real heights. | `assets/play/stack.js` |
| **Last Train**, **Scope Creep**, **Spec Match** | The three original arcade games. | `assets/arcade.js` |
| **Out of order** | The hidden train, found. | `assets/play/play.js` |

| The hall | The cabinets |
|---|---|
| ![Play, the hall](docs/screens/v3-play.webp) | ![Play, the cabinets](docs/screens/v3-play-cabinets.webp) |

### `/buildings/` · Fix this street (`#street`, `assets/home/street.js`, `assets/street.css`)

A Malaysian street on one 2D canvas and seven switches (pavement, crossing, trees, 30, bus lane, bike lane, train). Each switch eases a value in `P` and the drawing follows. The number on it is the number of people drawn, not a statistic: don't add invented figures. Cars stop before anyone steps onto the crossing. `/#street` opens on it and skips the gate.

Since 4.1 the picture is 3D: `street-3d.js` places Jalan Kita's own models (`assets/models/street/`) and `street.js` keeps the switches and the traffic rules. The 2D drawing is the fallback.

### `/buildings/` · Buildings I love (`buildings/index.html`, `assets/buildings.js`, `assets/buildings.css`)

Nine models in metres, each loaded only when picked. `assets/model-kit.js` is the shared 3D stage (three r128, glTF loader, day and night), also used by the reactor and the street.
**To change a model:** edit `tools/blender/buildings.py` (or `reactor.py`), run it with a Python that has `bpy` (`pip install bpy`), then compress: `gltfpack -i x.glb -o assets/models/x.glb -cc -kn -km -vp 14`. Materials called `win*` and `lamp` light up at night; `rods__`, `turbine__` and `train__` parts move. The roof ride uses the `path` in `rumpun.json`, pasted into the page as `ROOF_PATH`.
The models are simplified. Bank Negara and Sultan Abdul Samad were checked against photos, the rest against written sources only. Keep the note that says so.

### `/story/` · the story so far (`story/index.html`, `assets/story.css`, `assets/story.js`)

Every version as a chapter (`data-v`, `data-d`, `--ca` for its colour), a sticky dial that follows the scroll and can be dragged, the October and December sliders (`assets/compare.js`), the cutting room, the sources and how it is made. All of it comes from the work log and this table. Add a chapter for a big version, and raise the dial's `max` (story.js does it from the chapter count).

### `/lab/` · the lab (`lab/index.html`, `assets/play/`)

**Since 4.2** `#why-nuclear` sits under the reactor: the owner's meme, deaths per TWh, his Instagram claims checked against sources, and where Malaysia is. Keep every figure linked to its source, and don't call a site chosen: Selangor is only studying its coast.

**Since 4.4** it opens on **Light up Malaysia** (`#satellite`, `assets/lab-orbit.js`, styles at the end of `lab.css`): one shader draws a true-to-scale Earth from NASA Black Marble 2016 and Blue Marble (`assets/lab-orbit/`: `asia.webp`, `malaysia.webp`, each night on top and land/sea below, and `mine.png`, the area the reactor feeds). Light spreads from the coast plant with the lever, which is tied to the reactor's own (`#nk-rods`). The satellite's lens follows the pointer or tours the towns. `SatelliteStage.place({x, y, s})` puts the model where the page wants it. Orbital Dispatch, the old opening, is gone; City Lens is still a card in the table. The fact check and Malaysia's nuclear news now fold away.

**Since 4.0** the page has a toy **nuclear reactor** (`#reactor`, `assets/lab-reactor.js`: a lever lifts the control rods, the core glows blue, KL lights up; heat pushes back and it scrams itself), a **mixer** (`#mixer`, `assets/lab-mixer.js`: pick two elements, 55 mixes, found ones saved on the device) and one table of eleven elements (`assets/lab.css`), each still a `.cab` that opens the same stage. The experiments, split off `/play/`. It **starts with the satellite inspector**: the first screen is the live inspector, not a card you open. Below it, five cabinets (Orbit, Particle lab, Glass lab, Skyline anatomy, Liquid glass lab) open full screen exactly as on `/play/` (same `play.js`, `play.css`, stage dialog; `/lab/#anatomy` opens one directly), then a second bay, **Data toys** (Company SQL, Jom Al-Quran SQL, Join Atlas; `#sql-company`, `#sql-jom`, `#atlas`), and a big **The games** card links back to `/play/`. `play/index.html` therefore no longer loads `join-atlas.css` or any SQL script: `mountSql()` in `play.js` fetches the playground markup from the database notes only when a data toy is opened (so on `/lab/` it loads `db-playground.js` / `join-atlas.js` lazily, and sql.js from cdnjs after that). `/lab/` loads `join-atlas.css`. **Immersive views:** every lab cabinet and every game on `/play/` fills the whole view under a dark header (`.stage[data-v]` rules at the end of `play.css`, `data-v` set in `show()`): the canvas or experiment is the background and the tabs, option pills, caption and stratum panel float over it as near-solid dark panels (no `backdrop-filter`); the two glass labs do the same inside their iframes via `?embed=1`. Last Train fits its 270-unit-high scene to the canvas (visible width 640 to 1000 units, sky and ground extended, same speeds); the SQL toys keep the normal light layout. `Lab` sits between Play and Notes in the nav.

| Part | What it is | File |
|---|---|---|
| **Satellite inspector** (the hero, `#satellite`) | The NASA satellite from the old home page: GPM, TRMM and AIM as big tabs, lit like the Mirage reference, with a plexus and lens flare. A **cursor-targeted x-ray** turns only the patch under the cursor see-through (it grows with cursor speed, trails, closes about a second after you stop; on touch the finger scans while it drags, or press X-ray for an automatic sweep). Explode pulls the parts apart with labelled leader lines; drag spins it; zoom buttons. Built with three.js r128 + GLTF/Draco from jsdelivr and the NASA 3D Resources models (`assets/home/sat/*.glb`, credited on screen). It is mounted by `new Sat(null, { mode: 'cabinet', hero: true, stage })` on the `[data-sat-hero]` element: three.js (cdnjs r128 + SRI), the loaders and the glb load on `/lab/` only; it renders only while the hero is on screen (IntersectionObserver), the tab is visible and no cabinet is open over it (the GL context is freed a few seconds after it stops, the models stay cached), and it sizes from its own stage with a ResizeObserver. `SatelliteStage.frames` counts renders (a debug counter). Sound cues `sat-on`, `sat-off`, `sat-xray`, `sat-explode`, `sat-assemble` go out as `sfx-cue` events as before. The front page's orbit chapter links to `/play/#sat`, which redirects here. | `assets/home/sat/satellite.js`, `assets/play/sat.css` |
| **Orbit**, **Particle lab** | The Halcyon globe and the morphing particle cloud. | `assets/halcyon.js` |
| **Skyline anatomy** | The real landmark meshes sliced into strata, with an Explode slider. | `assets/play/anatomy.js` |
| **Glass lab**, **Liquid Glass Lab** | The glass shader toys, with sliders. | `lab/glass.html`, `lab/liquid-glass.html` |
| **Company SQL**, **Jom Al-Quran SQL**, **Join Atlas** | The data toys (bay 2): the playgrounds from the database notes, loaded from those notes at run time. | `assets/db-playground.js`, `assets/join-atlas.js`, `assets/db/*.sqlite` |
### On every page

- **Time of day:** `window.SceneTime` in `scene.js` (t 0 day, 1 golden hour, 2 night), blended in the shader with a few uniforms. The flight's picker is `timeofday.js`; the portfolio's scroll is `daycycle.js`.
- **Front page sound:** gate, logo and orbit in E; the descent is played by the scroll (`diveStep`: old orbit notes, bass and drums that build, climbing chords) and drops into the city a step higher, in F# (`HOMEKEY`). Signature: three station chimes (`sig`, `ding`) at the logo, 408 km and the landing in KL.
- **Music:** `sfx.js`, a composed piece (about 3 min 40) that follows the time of day and gets louder during the flight. **On by default on every page**. Browsers block audio until the first click, tap or key, so nothing is built before that: on the front page the press on the entry gate is that gesture (the `gate-launch` cue, then the score fades in); elsewhere the first interaction starts it silently. One AudioContext lives for the whole visit: turning sound off suspends it, on resumes it. The meter button in the header turns it off, and that choice is remembered.
- **Cursor:** `cursor.js`, bracket corners that wrap links, a caret over text and a crosshair with coordinates over canvases. Off on touch screens and with reduced motion.
- **Ctrl+K** quick jump, the shared top bar (Home · Portfolio · My sites · Play · Lab · Notes · Story; phones hide Home and Story), and the city as a still picture behind the notes pages.

---

## 21st.dev components, ported to plain JS

Every interactive piece below started as a React + Tailwind component on [21st.dev](https://21st.dev). This site has no React, so each one was **rewritten as a small standalone script** that reads its data from a `data-*` attribute and builds its own markup. No dependencies, no build.

**To reuse one in another project:** copy the `.js` file, copy its block from `assets/site.css` (search for the heading comment named below), and add the markup from the *Usage* line. Each file starts with a comment explaining what it does and how to use it.

| # | 21st.dev component | Our version | File | Where it's used | Status |
|---|---|---|---|---|---|
| 1 | **Tilted Grid Hero** | A single row of screenshots running round the inside of a cylinder ("Spin" reel) | `assets/curved-reel.js` | Behind the opening | ✅ live |
| 2 | **Aurora Background** | A pre-rendered aurora *image* that slides with `transform` | CSS `.sky`, `.aurora` + `assets/aurora-*.webp` | Nothing now: the home page and the notes pages both use the city (the CSS is kept in `site.css`) | 💤 unused |
| 3 | **Tumble Deck Showcase** | A scroll-driven stack of cards that tip forward one by one | `assets/tumble-deck.js` | — | 💤 in the repo, not on the page |
| 4 | **Image Stream Hero** | One-sided corridor of images flowing towards you | `assets/image-stream.js` | Notes page header (`notes/`), as a flat centred band | ✅ live |
| 5 | **Circular Testimonials** | Photo carousel with side photos tilted behind, text that blurs in word by word | `extras.js` (*This is me* block) | REQ-001 card | ✅ live |
| 6 | **Coverflow Carousel** | Album-style covers turned away on each side, detail panel below | `assets/coverflow.js` | UTP section | ✅ live |
| 7 | **Glassmorphism Folder Cards** | Glass folders that lean on hover and fan out their files when opened | `assets/folders.js` | Notes section | ✅ live |
| 8 | Number ticker, Timeline beam, Border spotlight, Dock, Marquee | Small effects | `extras.js` | Around the page | ✅ live |
| 11 | **Chess Grid Transition** (Hyperiux Vault) | A fixed grid of blocks that slides in from the right to cover the view and out to the left to reveal the next one | `assets/home/chess-grid.js` | Kept as a reference port; the front-page gate now hands its mark straight to the glass (`gate.js`) | 💤 unused |

### 1 · Tilted Grid Hero → curved reel (`curved-reel.js`)

```html
<div class="reel" data-reel='["a.webp","b.webp"]' data-tile="54" data-speed="3.5" data-curve="70" data-slices="8"></div>
```

- **How it works:** each tile is cut into vertical strips (`data-slices`, default 16), each strip rotated to be one facet of the cylinder. The *tile* is what animates (one CSS `@keyframes` per reel), so its strips can't drift apart. A tile swaps to its next image on `animationiteration`, while it's out of sight, after `decode()` so it never flashes empty.
- **Changed from the original:** no React state per frame. Geometry is computed once per resize with `ResizeObserver`, and everything else is CSS animation. Press and hold to pause (`.held`).
- **Lessons:**
  - Fewer strips means fewer 3D layers: the opening uses `data-slices="8"`.
  - Never put a 3D scene inside a `mask-image` or a rounded `clip-path`. That forces a full repaint every frame: we measured 21 fps vs 60.
  - Never fade it with background-coloured overlays if the page behind it moves. They stop matching and look like flicker.

### 2 · Aurora Background → a picture that slides (`.sky`)

- The original animates big blurred, blended gradients live. That cost 12 fps on the hero.
- Here it's **rendered once into a WebP** (`aurora-light-2.webp`, `aurora-dark.webp`) and a single fixed `.sky` layer slides it with `translate3d` over 90 s. The GPU just moves a finished image.
- Light and dark images are swapped through CSS variables. If you change the image, give it a new filename so browsers drop the cached one.

### 3 · Tumble Deck Showcase → `tumble-deck.js`

```html
<section class="deck" data-aspect="1.6" data-deck='[{"src":"a.webp","alt":"…","title":"…","sub":"…"}]'>
  <div class="deck-stage"><div class="deck-head">…</div><div class="deck-scene"></div>
  <div class="deck-cap"><span class="deck-count"></span><span class="deck-title"></span><span class="deck-sub"></span></div></div>
</section>
```

- **Driven by page scroll, not the wheel.** The original hijacks the wheel. Here the section is tall, the stage is `position: sticky`, and progress is how far you've scrolled through it, eased with exponential smoothing in `requestAnimationFrame`. The page never gets stuck.
- Uses the original's `fallAngle` / `deckAdvance` / `cardPose` maths. Click or the arrow keys jump to the next card.
- It was on the home page with a Tumble/Spin switch until the November revamp moved the reel into the opening.

### 4 · Image Stream Hero → `image-stream.js`

```html
<div class="stream" data-stream='["a.webp","b.webp"]' data-speed="28"></div>
```

- **One wall instead of two.** Panels ride a single wall rotated `-78deg` in a `perspective` container and animate with one shared keyframe at staggered negative delays.
- Only `transform` and `opacity` animate. Paused off-screen with `IntersectionObserver`.

### 5 · Circular Testimonials → the *This is me* carousel (`extras.js`)

- Three positions (`.on`, `.prev`, `.next`) switched by class. CSS transitions do the swing.
- Each quote is split into word `<span>`s that blur in one after another.
- **Timing:**
  - It moves on every 5 s. The timer is the progress bar's CSS animation, and `animationend` advances it.
  - Any manual move (arrows, dots, swipe, keys, clicking a side photo) pauses it for 20 s.
  - It also pauses off-screen.
- **Bug to avoid:** don't pause on `focus`. A clicked arrow keeps focus and the carousel never resumes.

### 6 · Coverflow Carousel → `coverflow.js`

```html
<div class="cf" data-cf data-start="0">
  <div class="cf-stage"><div class="cf-item">…</div>…</div>
  <div class="cf-nav"><button class="cf-btn" data-dir="-1"></button><div class="cf-dots"></div><button class="cf-btn" data-dir="1"></button></div>
  <div class="cf-details"><div class="cf-detail">…</div>…</div>
</div>
```

- **Loops:** the offset is wrapped, so there are always covers on both sides. A cover jumping from one end to the other skips its transition.
- **Spacing uses the covers' real width.** Wide covers spaced as if square overlap the centre.
- Arrows, dots, swipe, keys and clicking a side cover all work. The reflection is `-webkit-box-reflect`.
- **Covers must match the frame's shape.** Portrait images in a landscape frame crop badly. We make dedicated covers: a 2×2 photo grid, or a diagram fitted whole with margins.

### 7 · Glassmorphism Folder Cards → `folders.js`

```html
<div class="fd-grid" data-folders='[{"label":"TaskMatch","kicker":"FYP, rebuilt","cover":"cover.webp",
  "files":[{"name":"Live demo","meta":"No login","href":"https://…","img":"shot.webp"}]}]'></div>
```

- Same geometry as the original (`clip-path: path()` shapes drawn at 340 × 272 and scaled to the real width). Same states: rest, lean on hover, open and fan.
- **Fake glass.** The original frosts with `backdrop-filter`. Over a moving background that re-blurs every frame, so the front panel is a translucent milky gradient plus a cursor-following highlight instead.
- **Real screenshots instead of generated art.** The original paints its own noise-art into a canvas. We use project screenshots for the back panel and the files.
- The files are real `<a>` links, out of the tab order while closed. Escape or a click outside closes it, and only one folder is open at a time.

### 8 · Small effects (`extras.js`)

- **Number ticker:** counts up once when it scrolls into view.
- **Timeline beam:** a gold line fills down the journey as you scroll and lights each dot.
- **Border spotlight:** a card edge glows under the cursor via `--mx` / `--my`.
- **Dock:** a phone-only bottom bar that highlights the section you're in and can be tucked away (remembered in `localStorage`).
- **Marquee:** the scrolling tool names above the skill tree.

### 9 · Liquid Glass Logo Reveal → `assets/home/glass-reveal.js`

The front page's opening. The original is a React component (one WebGL2 pass: a signed distance field of the logo, a superellipse glass tile refracted per wavelength in 20 taps, and a spring timeline). Ported line for line to a plain class, `new GlassReveal(el, opts)` with `replay()`, `setLook()` and `dispose()`; the shader and timeline come from zanwei/glass-icon-reveal (MIT). Changes: the owner's `\7` mark instead of the 21st.dev one, play once and rest on the mark (no loop), the tile sits above centre (`centerY`), the canvas is disposed when you scroll past, and a CSS mask shows the flat mark without WebGL2. Lesson: the 1024 px SDF is built on the main thread, so build it once per logo and cache it.

### 10 · Project Deck (Aakash Mehra) → `assets/home/project-deck.js`

**Removed on 26 Dec 2026** with the old home page ending. The files are in git history: `git log -- assets/home/project-deck.js`.

Scroll-stacking cards. The original uses `motion/react` springs; the port uses one critically damped spring on the scroll progress, and every card's `transform`, `filter` and dim are computed from it in one rAF. The cut-out corner with the visit button is two small SVG quarter-circles filled with the page ground. Reduced motion: no travel, each card simply appears. The sample sites and their embedded screenshots were not used; the cards are the owner's projects.

### 11 · Chess Grid Transition (Hyperiux Vault) → `assets/home/chess-grid.js`

Once the transition between the entry gate and the `\7` glass; not on the page now. The original is a React + GSAP component built with Hyperiux Vault (https://vault.hyperiux.com): a fixed full-screen grid of blocks, each sliding in from the right with a diagonal stagger to cover the view, the view is swapped, then the blocks slide out to the left. Ported to `window.ChessGrid.play({ cols, color, color2, edge, duration, onCovered, onDone })` (cols 4 to 16, default 8). Kept from the original: the viewport-shaped grid (phone up to 639 px: `cols * 1.125` rows and blocks 1.6 times wide; tablet up to 1025 px: `cols * 1.25` rows; desktop: `cols * .5` rows), the 2 px overlap that hides the seams, the start offset `(cols - col + 1) * 100 %` and the exit offset `-(col + 2) * 100 %`, the stagger `row * .1 + col * .1` s, power2.out to cover and power2.in to leave, the reduced-motion version (no blocks, a .2 s opacity fade). Changed: no GSAP and no React; each block is a `<div>` animated with the Web Animations API (`transform` only, compositor thread), the easings are their cubic-bezier equivalents, the delays and the block time scale with `duration`. `onCovered` fires once, when the last block has landed (the gate dismisses itself and hands the Earth to the reveal there); a chessboard of two colours (the gate passes deep navy and a lighter navy, with a gold hairline `edge`) replaces the single block colour. Fixed, `aria-hidden`, `pointer-events: none`, z-index 1100 (above the gate's 1000). The gate falls back to its old split-seam exit if this script is missing.

### 12 · Tidepool Liquid Checkout & Water Card (Nimbus UI / guglielmogiannattasio.it) → `assets/liquid-water.js`, `assets/liquid-water.css`

Ported from the React + WebGL1 "Tidepool" Liquid Checkout component into a zero-dependency vanilla-JS module exposing `window.LiquidWater = { CARD_THEMES, WaterCard, Waterline, Checkout }`, deployed in four places across the site: (1) a full interactive sandbox at `/lab/tidepool.html` (linked as the **Tidepool liquid UI** cabinet in `/lab/#tidepool`, with one-tap VISA/Mastercard/AMEX/Decline presets, layout switcher, and Wallet stack); (2) a 3D `\7ymera` Liquid Calling Card in `/portfolio/#contact` (tilts, sloshes, flips on click or button, switches Deep/Sky/Glass themes, and splashes on email copy); (3) a live 3D Liquid Pilot Boarding Pass inside the Flight Log Passport (`/play/#passport`, whose water level rises with stamp count `0/8` → `8/8`, upgrades from Deep → Sky → Champagne Gold with rising bubbles at `8/8`, and flips to reveal live Arcade Telemetry); and (4) the Waterline metaball drop shader attached to `/portfolio/`'s BA Requirement Simulator (`#ba-sim`) and Role Fit Matrix (`#role-fit`) bars. Shader optics were tuned to the site's blue/champagne-gold palette (zero magenta/pink), SVG gradient IDs are generated per instance, `backdrop-filter` is avoided on portfolio panels, and every canvas pauses off-screen via `IntersectionObserver`, respects `prefers-reduced-motion`, and falls back to CSS if WebGL1 is unavailable.

### 13 · GoRide City-Lens Dispatch ("KL Ride · City Lens") → `assets/goride.js`, `assets/goride.css`, `lab/goride.html`

Ported from the React + Motion + Tailwind GoRide ride-hailing hero into a zero-dependency vanilla-JS city simulation (`window.GoRide = { PRESETS, mount }`), localized for **Kuala Lumpur** (Klang River, *Jalan Ampang*, *Jalan Tun Razak*, *KLCC*, *Bukit Bintang*, *TRX*, *Pasar Seni*, *KL Sentral*, MYR fares, Perodua Myvi / Proton X90 / KL E-Bike) with a one-click toggle to the original **GoRide Classic** preset and **Daylight / Midnight Radar** dark mode. Upgraded over the original by making the **1.45× magnifying phone lens genuinely draggable** across the paper city map so pickup district, nearby vehicle counts, ETAs, and dotted preview routes stay locked pixel-for-pixel as you slide the phone over KL. Also extracted two reusable micro-interactions onto `/portfolio/`: the `clip-path` expanding arrow-tile CTA (`.pf-btn.pf-roll`) on Download CV buttons and the live rolling-number telemetry ticker (`#pf-ticker`) in the hero. Pauses off-screen via `IntersectionObserver` + `visibilitychange` and respects `prefers-reduced-motion`.

### Our own pieces (not from 21st.dev)

- **Cosmos** (`cosmos.js`, `cosmos.css`, on `/portfolio/` since 22 Nov): sky layer on `#cosmos` (z-index -1, after `#gl`), telemetry `#tele` (left readout and right rail at 1320 px+, corner brackets at 900 px+), hidden in the flight and Highlights mode.
- **Sound** (`sfx.js`): a generative score, all synthesised (no audio files), on by default (see Music above). On the front page it follows zones (`data-sfx-zone`: glass, cosmos, city, with 2.5 s crossfades) and cues sent as `sfx-cue` events (glass, flight-start on the front page; sat-on/off, sat-xray, sat-explode/assemble from the Satellite inspector cabinet on `/play/`; the handler is page-wide, so it plays wherever the sound is on). Layers: pad, sub, shimmer, bells (space) and hum, arpeggio, trains, chimes (city, mixed in by scroll depth). `window.__sfx` has `beep`, `tick`, `glyph`, `lock`, `done`, `chime`; the arcade's Sound button drives the same switch. **fx.js** also does the click ripples, the theme pulse and the chromatic headings.
- **Quality-of-life layer** (`delight.js` + `delight.css`): `?` shortcuts sheet, `j`/`k` section stepping, `t` theme, `/` quick jump; tab title follows the section and nudges when hidden; Kuala Lumpur clock and Share button in Contact; labelled Back to top; print rules; click the name five times (or use Ctrl+K, "hidden train") for a train.

- **The opening:** a sticky stage whose progress drives the photo columns, name, reel and headline in three acts, all with `transform` and `opacity`.
- **Spec / built columns** beside the photos.
- **Before/after sliders** (a range input over two images clipped with `--pos`).
- **The skill tree.**
- **SQL playgrounds** (`db-playground.js`): sql.js (SQLite in WebAssembly) loads a database file only when the playground nears the screen, then runs the original coursework queries in the browser.
- **Join Atlas** (`join-atlas.js` + `join-atlas.css`, on the Jom Al-Quran note): a map of the database's 20 main tables, with the 36 link tables as diamonds and the EER's subtypes as arrows. Pick tables and it finds the shortest foreign-key route, writes the JOINs and runs them. It can switch to the 2024 diagram's layout, colour link tables by their real cardinality, and compare each table with the report's attribute list (`assets/db/jom-al-quran-drift.json`). Everything is read from the database itself, and it shares sql.js with the playground on the same page. Built in [database-project-uplift](https://github.com/7YMERA/database-project-uplift).

![The Join Atlas showing report query 4's shortest route](docs/screens/join-atlas.webp)

---

## The 3D city and the flight

The home page (`index.html`) sits over a WebGL scene of Kuala Lumpur (three.js from cdnjs) that the page scroll drives. Between *Journey* and *Contact* there is a long scroll **flight** over the city. It started as a separate preview called "v2"; it is now simply the site. The site before it (the same page over a flat aurora) is commit **`f3b9f08`** in git history: `git checkout f3b9f08` gets it back (or `git show f3b9f08:index.html`).

| What | Where |
|---|---|
| The page (all sections, the flight markup, the `<canvas id="gl">`) | `index.html`, edited by hand (nothing is generated) |
| Scene, flight, HUD | `assets/scene.js` |
| Shader text (GLSL) for the scene, loaded just before it | `assets/scene-glsl.js` |
| Flight on its own, with a viewer panel | `flight/index.html` |
| Palette, section panels, opening plates, flight and HUD styles; loads after `site.css` | `assets/scene.css` |
| Landmark models, the city, facade textures | `assets/city/` |

![The opening: the mark over the Earth](docs/screens/opening-2.webp)

| | |
|---|---|
| ![Hero line over the city, dark](docs/screens/city-hero-dark.webp) | ![The flight at night: out of the skybridge gap toward Menara KL](docs/screens/city-flight-bridge.webp) |
| ![Journey over the city at golden hour](docs/screens/journey-2.webp) | ![The flight's finale, with the Fly it again button](docs/screens/city-flight-wide.webp) |

- **`assets/scene.css`** re-skins `site.css` by overriding its tokens (`--bg`, `--ink`, `--accent`, ...) with the blues, so every component follows with no per-component work. It also holds the panel style (opaque, a hard offset shadow, 2 px blue border), the opening's plates and the flight/HUD styles.
- **Readability rules:** sections are opaque panels (93 % paper), no `backdrop-filter`; the opening's words get a plate or a halo because they sit straight on the city.
- **Theme:** the site's own button flips `data-theme`; `scene.js` watches the attribute (MutationObserver) and recolours the scene. Scene colours come from CSS variables (`--sky1`, `--far`, `--mid`, `--near`, `--glass`, `--orb`, `--ring`, `--fx`).
- **Performance:** while you only read, the scene redraws at about 15 fps; while you scroll, every frame. The dock hides during the flight so it doesn't cover the captions. *Skip the flight* is a big button at the top of the flight.
- **Notes pages** (`notes/*.html`) share the palette and panel look; see *The notes pages match* below.

### Seeing the flight on its own: `/flight/`

`/flight/` is the scene and nothing else: no panels, no captions, no HUD. Scroll to fly the whole route. It is for looking at the flight and for debugging it. It is not linked from the site and is marked noindex.

- **Panel (hidden by default):** press **H**, or open `/flight/?panel`. It has a scrub slider, **Auto-fly** with a speed button (0.5×, 1×, 2×, 3×; a full flight is about 90 s at 1×), **Captions + HUD** on and off, **Light / dark**, and **Copy link to this moment**. It also shows the flight position in percent and the camera position in metres.
- **Keys:** `H` panel, `Space` auto-fly, `←` `→` nudge 1 %, `U` captions and HUD, `T` theme. The wheel or a touch stops auto-fly.
- **Links to a moment:** `/flight/#t=0.42` opens 42 % through the flight. Other parameters: `?theme=dark`, `?ui` (captions on), `?panel`. The scene is exposed as `window.__scene` on this page (camera, `rideP`, `rideU`, `snap`, ...) for checking clearance.
- **How:** `<html data-flight-only>` makes `scene.js` skip the orbit phase and map the page scroll straight onto the flight. The flight markup is a copy of the `#enter` section of `index.html`, so **if you change the captions or the HUD there, change them in `flight/index.html` too**. Per-frame scrolling must be instant (`behavior:'instant'`), because `site.css` sets `scroll-behavior: smooth`.

### The notes pages match

The notes pages (`notes/*.html`) load `site.css` and `assets/scene.css` (no WebGL, no three.js). `scene.css` gives them the same blues and a hard-shadow article panel, and replaces the aurora with a still, lightly blurred picture of the city (`assets/city-light.webp`, `assets/city-dark.webp`, about 20 and 50 KB). Regenerate the pictures after the scene changes with `node tools/make-note-backdrops.js` (home page served on port 8765).

### How it got here (the first 3D preview was called "v2")

| # | Version | What it was | Commit |
|---|---|---|---|
| 1 | **Low-poly canvas** | A 2D canvas skyline of flat prisms: two tapered towers, a KL Tower stick, a ringed orb. Floating windows over it. Light and dark themes. | `88e63a8` |
| 2 | **First WebGL scroll scene** | Real 3D. The camera orbited a hand-built KLCC (stepped octagon cylinders turned 22.5° so they read as a star) as you scrolled. Random grey boxes made the city. | `a77da07` |
| 3 | **Real Petronas Towers** | The owner's SketchUp model replaced the hand-built towers. | `067b605` |
| 4 | **More real landmarks** | Merdeka PNB 118 (SketchUp Collada), Menara KL, The Exchange 106 (cropped from a 55 MB precinct and simplified). | `5fa22dc`, `d8af849` |
| 5 | **A Masjid Negara, then dropped** | Built from code (18-fold dome, minaret, hollow prayer hall) with a scroll ride into the hall. Dropped: no free model to base it on, and the owner preferred a flight through the skyline. | `42d61e2` |
| 6 | **The real city** | An OpenStreetMap city (FBX) replaced the random boxes: true footprints and heights. A facade shader gave every wall windows: a glass grid by day, lit offices at night. | `6818a90` |
| 7 | **The first flight** | A long, slow scroll flight: down between the Petronas Towers, straight up their sides, level with the skybridge, up to the crowns, then across to Merdeka 118 and up its face, over the top and out. The satellite "map" under the city was removed (the owner didn't like the map look). | `6797f26` |
| 8 | **The calm one-way flight** | Re-routed after feedback: one direction only (no spinning back under the bridge), head-on at the skybridge, over the bridge and through the gap, one slow turn up Merdeka 118, over The Exchange 106, then a wide shot of all four. Smoother camera, one material for every landmark, and a sci-fi layer (HUD, landmark tags, beams, links, radar ring, wireframe shapes) inspired by `0z5a.github.io`. | `c5ca5b5` |
| 9 | **One page** | The whole home page over the 3D city, the flight as an interlude before Contact, still at `/v2/` while it was reviewed. The old stand-alone preview (floating windows, the 2D canvas skyline) was removed; find it at `c5ca5b5`. | `a1478db` |
| 10 | **No more versions** | The 3D city became the home page itself, at `/`. `/v2/` and the generator script were removed; the aurora-only site that came before is commit `f3b9f08`. | `1be0d1f` |

Things tried and dropped along the way, still in git history: a clothes-rail component port for the Work section (`5c68a02`, reverted in `2ecf38a`), and a lab of four motion ideas that was never merged (`lab/ideas/index.html` on branch `claude/wonderful-galileo-bgrct6`).

### How it works

- **The city is the district by default** (`assets/city/klcc_district.json`, built with `tools/convert-klcc-dae.js`): one mesh, KLCC and its surroundings. Its own Petronas Towers, Merdeka 118 and The Exchange 106 were blocky, so `scene.js` cuts them out of the mesh on load and stands the hand-made models there. `?bg=osm` loads the OpenStreetMap city instead.
- **The landmarks are composed, not mapped.** `LAY` at the top of `scene.js` gives each landmark `[x, z, rotation]`; Menara KL, Merdeka 118 and The Exchange 106 sit within 150 units of the Petronas Towers so all four read as one skyline. The window cut-offs, beacons, crease lines, the sky rail, the director shots and the flight all derive from `LAY`; `CLEAR` removes district blocks under each plot. One exception: the Merdeka crane-up dodges a block at a fixed bearing, so re-run the flight clearance check if `LAY` changes. When a block is dropped, any separate piece that does not reach the ground and sits over it (a roof) goes too, so nothing is left floating.
- **The flight, beat by beat** (`buildKF`): a street-level rush in, a climb round the Petronas Towers, the skybridge gap, one level orbit of Menara KL's pod, a crane up Merdeka 118 to a look straight down, a fall down The Exchange 106, a run beside the hero train, the pull-out. The climb round Petronas passes over the sky rail (it once flew through its glow), and the Merdeka climb starts at y 74 looking across, so the skyline is behind the tower. The camera banks by path curvature (about 7 degrees at most; 18 read as a tilted mess) and widens its view by up to 9 degrees at speed; both are off in reduced motion. There is no barrel roll (`rollAt` returns 0): the owner tried it twice and turned it off twice. There is no golden hour either (`goldHour` always resets): on phones in light mode it made the finale stutter, because each step rewrote the page's sky gradient and every material colour. The fall down The Exchange turns first, while high, then loses its height in one nearly straight drop, so the turn limit does not slow it. Over the finale a large button, `#fly-again`, offers *Fly it again in dark mode* (or light): it switches the theme and jumps back to the start of the flight.
- **Night** (the `facade` shader, dark theme only): each window is a hash cell in world space, with a lit share and a warm/cool bias per building, fading to an average with distance so nothing shimmers. Each landmark has its own branch, keyed by `li` and worked from photos. *Petronas* (`li==0`): floor strips cut by the steel mullions, a few dark and a few warm rooms, brighter toward the crowns, and the crowns keep a smaller window pattern up their tiers. *Merdeka 118* (`li==1`): a thin, even line of cool light on every floor, a bright white crown, a white spire fading upward; its crease lines (`merEdges`) are ice white and faint. *The Exchange 106* (`li==2`): dark glass, offices lit in blocks of floors, a violet crown behind a white diamond lattice with a white rim. *Menara KL* (`li==3`): a white floodlit shaft, a dark blue-violet pod with rings of white lamps, a white crown and lit antenna. No magenta or pink anywhere: the owner removed both. The dark sky is three stops ending in a warm haze (`--sky3` in `scene.css`). There is no Maybank sign: it could not sit cleanly on the model's faceted crown and the owner had it removed.
- **The opening shot** (`topPose` in `scene.js`) depends on the screen's shape: a row of four landmarks on a wide screen; from street level looking up on a tall one, so the towers fill a phone. As the name card comes in, `cardPose` rises and pulls back to the group of four (tall screens only). Tune both with the numbers in `TOPF`.
- **The opening** (`#op-intro`, `extras.js`): the first screen is the city alone. While it is, `html.op-bare` hides the top bar and the only things on it are the handle `/7ymera` in the pixel font, top left (`.op-id`: it comes on like a rooftop sign, a few stutters and then steady, with a rare soft flicker), and a small pixel arrow at the bottom (`#op-cue`, a real button labelled *Scroll to begin*, with no button chrome); the bar returns as the curtain starts in. The scroll budget is 690svh, set by three numbers in `extras.js`: `EST` 1.8 screens of city (the curtain comes in over the last third), `HOLD1` 0.8 with the name card held, `ACTS` 2.2 for the columns, reel and headline, and the rest holds the headline. The opening does not jump to the scroll position; it eases toward it (`glide`), so a wheel notch does not show as a step. Without WebGL or JavaScript the curtain shows at once; reduced motion keeps the top bar and skips the animation. The buffer after it (`#spin`, *Where I work and build*) is 300vh so the tag holds while the city turns. A jump of more than 1.2 screens (a link to a section) snaps instead of easing, and the easing runs by the clock, so a slow device takes the same time, not more frames.
- **The fork** (`#fork`, after *This is me*; `extras.js`, last block): the page pins for a moment and offers two routes. *The full story* is the default: keep scrolling, the card slides off to the left and the next section comes in from the right. *Just the highlights* sets `html.brief`, which hides the story-only sections in CSS (`#why`, `#notes`, `#studied`, `#merdekastage`, `#toolkit`, `#pulse`, `#enter`), so the page runs straight down through work, journey and contact; a chip, *Show everything*, undoes it, and so does any link to a hidden section. After each switch the code fires a `resize` so `scene.js` re-reads where the sections are (`layoutKeys` skips sections with no height).
- **The sci-fi layer** (`scene.js`, block `THE SCI-FI LAYER`): stars (`stars`), a ringed moon with a small moon of its own, locked at one place in the sky (`moonG`; it used to follow the camera, and the owner asked for it to stay put); gyroscope rings round the Petronas crowns and the top of Merdeka 118 (`addGyro`); the dragon of light that was here cost frame rate and was removed. Fewer stars on screens 820 px or narrower. Light and dark are styled in `sciStyle`.
- **Fallback:** `scene.js` adds `html.gl` only when WebGL and three.js load. Without it the page is the plain site on a flat background and `#enter` (the flight) is hidden.
- **The buffer after the opening (`#spin`).** A 150vh (130vh on phones) section with no panel, right after the opening and before *This is me*. While it is on screen the orbit turns about 85° (`SP0` and `SPW` in `scene.js`: the orbit is 6 % done when it starts and 28 % of it happens inside, eased in and out), and a small "Kuala Lumpur" coordinates tag fades in. Change its length with `height` on `html.gl .spin` in `scene.css`, the amount of turn with `SPW`. Without WebGL it is hidden. `/flight/` does not have it.
- **Two scroll phases.** From the top of the page to just before `#enter`, the camera follows the section director (`DIR`, one shot per section). Inside `#enter` (a 1250vh section with sticky captions) it flies the drone route (`buildRide()`, `KF` rows `[name, camera, look-at, slow factor, roll]`). The route (district version): dive in, a two-turn spiral up the Petronas Towers (`p0`..`p16`), a barrel roll through the skybridge gap (the `roll` column, cumulative radians), a cruise rising out of the gap, a two-turn spiral up Menara KL (`k0`..), two and a half turns up Merdeka 118 (`m0`..), a spiral dive down The Exchange 106 (`e0`..), then a sweep out round the district to the finale. The `spiral()` helper writes a spiral's knots. The first 86 % of the scroll (`HOLD0`) is the flight; the last 14 % holds the finale, drifting slowly sideways. Scroll is mapped to the path by length times the slow factors, with a monotone cubic.
- **Journey to flight:** the last Journey keys zoom out to a wide shot and then in to the start point, and the flight opens with a quick field-of-view punch-in.
- **Cockpit** (`cockpitBuild`/`cockpitUpdate` in `scene.js`, `.cp` in `scene.css`): built into `#hud`, so `/flight/` has it too. Compass tape and heading, artificial horizon (tilts with the camera's roll and pitch), speed and vertical speed (from the camera's own motion), REC timer and battery (from the flight progress), a crosshair and the drone ID. Phones get the compass, horizon and REC only.
- **Models** are loaded as small JSON (`loadModel()`): positions as float32 or int16 and triangle indices, base64. All landmarks share one scale (`SC = 132 / 444.138`) so their real heights compare truthfully (Merdeka 118 is taller than the towers). Each model has a `body` and a `glass` part so the light and dark themes recolour them.
- **City:** `assets/city/kl_city.json` (about 535 KB, 34k vertices) is real OpenStreetMap geometry centred on KLCC. Buildings under the hand-made landmarks are removed. Flat normals are computed on load.
- **Facade shader:** `facade()` patches a Lambert material in `onBeforeCompile`. Windows are laid on walls from world position and a derivative-based normal, with `facade_glass.jpg` by day and `facade_night.jpg` as emissive at night. Roofs are left plain.
- **Performance:** windows over the scene are opaque (no `backdrop-filter`); the renderer pixel ratio is capped (1.5 on phones); with reduced motion it only renders on scroll or resize; the loop pauses when the tab is hidden. Not yet measured on a real phone.

### Rebuilding the data (all tools are plain Python with numpy, no other installs)

| Source | Tool | Output |
|---|---|---|
| SketchUp OBJ (Petronas Towers, Menara KL) | `tools/convert-obj.py model.obj out.json "glassMaterials" "yMin,yMax"` | `assets/city/klcc.json`, `assets/city/menara_kl.json` |
| SketchUp Collada (Merdeka 118) | `tools/convert-dae.py model.dae out.json "glassSubstr" "skipSubstr"` | `assets/city/merdeka118.json` |
| Huge Collada precinct (Exchange 106) | `tools/convert-dae-dump.py` then `tools/convert-dae-crop.py dump.pkl out.json grid x0,x1,z0,z1 "glass" "skip"` | `assets/city/exchange106.json` |
| OpenStreetMap city FBX | `tools/convert-city.py city.fbx out.json` | `assets/city/kl_city.json` |

A `.skp` file cannot be read here: export it from SketchUp as OBJ, DAE or glTF first.

### Changing the flight

- **Longer or shorter:** change `height` on `html.gl .enter` in `assets/scene.css` (currently `1870vh`).
- **More time somewhere:** raise that waypoint's slow factor (last number) in `KF` in `assets/scene.js`.
- **Different route:** edit `KF`. Camera and look-at share the same knots (uniform Catmull-Rom), so they stay in step. Open the page with `?dbg` to get `window.__scene` (camera, scene, `rideP`, `rideU`, `draw(c)`) for checking: sample `rideP` and raycast from each point to measure clearance (the current route stays at least 7 units from every wall; that is the width of the gap).
- **Where the flight sits:** the `<section class="enter" id="enter">` block in `index.html`, just before `<section class="contact">`. Move the block to move the flight.
- **Captions and HUD:** the `.ride-cap` paragraphs in `index.html` are matched to the `CAPS` pairs in `scene.js` by order; their `data-from`/`data-to` are filled in by the script. The right-hand rail, the altitude read-out and the landmark tags (`LM`) are built from them.

### The master plan: streets, parks, water, rail

- **One planner, run by hand:** `tools/plan-city.py` reads the footprints of what really stands in the scene and writes `assets/city/plan-2.png` (three distance fields: street, water, green) and `plan-2.json` (infill blocks, trees, boulevards). It also prints `RAILS`, which is pasted into `scene.js`. Its header says how to make the export it needs. Streets run half way between buildings, so none crosses one; blocks and trees keep clear of the camera path and the rail. Run it again if `LAY`, the flight or the city mesh changes, and give the files a new number.
- **The ground** is drawn from the plan in the shader (`scene-glsl.js`, search `uPlan`). Every colour is a finished colour in threes, `TRI(day, golden hour, night)`: change those to restyle it. `gFlat` keeps the building light off it.
- **The region** (out to 1000 units) is the second half of the planner: `plan-2-region.png` holds the same three fields, coarser, and the shader takes the smaller of the two. Streets are only drawn round lived-in blocks, so none ends in a field. Bridges, cloverleaf loops and piers are 3D (`region()` in `scene.js`, from `decks`, `loops`, `piers`); everything flat is drawn on the ground. The hills start at `hillFrom()` (planner: `hillStart`), further out round the airport.
- **The coast and the outer landmarks (4.2):** `coastD()` in `scene.js` and `cd` / `sea` in `scene-glsl.js` are the same line, 905 units out past KLIA: change both. `MARKS` holds each landmark's place, `PLOTS` clears the city under it, and `landmarks()` loads `assets/city/landmarks-2.json`, made by `tools/blender/landmarks.py` (light versions of the buildings page models, plus the plant). The plant has no cooling towers because the sea cools it.
- **Putrajaya (4.4):** `tools/plan-landmarks.py` reshapes the lake, square, bridges' banks and boulevard on top of the planner's output and writes `plan-3-region.png` and `plan-3.json` (those are what the site loads; `plan-2.png` is still the city's fine plan). Its buildings are `pjaya()` in `tools/blender/landmarks.py`, placed in world units. `python landmarks.py <out.json> putra pjaya` rebuilds only those two.
- **The blocks and the coast (4.4):** the same tool rings every landmark with its own street, keeps other streets from running under it, and draws the coast road from the city to Ipoh, Penang and the reactor (`d.streets` in `plan-3.json`, with cars). `landmarks.py` holds the city versions of Ipoh (Town Hall, station, clock tower, shophouses) and Penang (City Hall, Town Hall, Padang, Fort Cornwallis), and the reactor's two cooling towers; their steam is `steam()` in `scene.js`, one instanced draw. If a block moves, change it in both `MARKS` and `BLK`.
- **The night train (4.4):** the "Out of order" machine on `/play/` is a secret. Knock three times (`knock()` in `play.js`) and `assets/play/night-train.js` opens: hold to go, let go to brake, five stations from a tunnel under KL to sunrise in George Town, using the models of `/buildings/`. Finishing prints a ticket and turns the hidden train gold. `assets/night-bell.js` is that hidden train: five taps on the logo on any main page, then tap the train to drive. It replaces the old back room.
- **Real distance in the shader:** three.js does not fill `cameraPosition` for the city material, so use `fogDepth` when you need the distance from the camera.
- **KLIA** stands at (-610, -330), in its own frame: x along the runways, z towards the city (`AIR`, `AU`, `AV` in the planner). It was put there because the opening shot and the last panorama look that way. `planes(t)` moves one take-off (every 74 s) and one landing (every 62 s).
- **KTM:** `RAILS.ktm`, at ground level, two tracks, in and out of the hills. Stations marked `far` stay off the mini map.
- **The river** is one function, `riverX`, in the planner and once in `clearPlots()`: keep the two the same.
- **Rail:** `loop` (Sky-Line, height 22), `east` and `west` (height 15). One girder profile (`GIRDER`) is swept along each line; piers every 24 units; stations are baked into one mesh per material. The flight's chase follows the loop.
- **Colours** of trees, deck, piers, roofs and cars are rows in `TB` (`tree`, `deck`, `pillar`, `roof`, `carA`, `carB`).

### The look: three tones, haze, grain

The buildings are not smoothly lit. A helper in `scene.js`, `toon(sh)`, runs in every `mat()` material's `onBeforeCompile` and picks one of three flat tones per face from the face normal against one fixed light direction (the same side the orb sits on): lit, mid and shade, with thresholds 0.42 and -0.12. The tones are derived from each material's role colour in the palette `C`, so theme switching and the golden-hour blend still work: by day lit is the role colour pushed halfway to ice white and shade is a saturated cobalt; at golden hour the shade turns dusky violet; at night the three tones stay close together and dark so the lit windows, crease lines and beacons remain the brightest things. The day sky is near white (`#fcfeff` to `#e4f0fa`, overridden at the end of `scene.css`), which is what makes the pale faces and cobalt shadows read.

Haze is added in the same shader, not as a pass: stronger low down and far away, plus a radial fade at the ground's edge, fading toward the CSS sky gradient at that pixel so the ground meets the sky with no seam. It eases off at golden hour. The day facade grid fades out by 420 m so distant blocks are clean shapes. A fine grain tile (drawn once on a canvas, sized per device pixel) and a radial vignette are two fixed layers right after the canvas, at the canvas's z-index, so they never sit over text or the HUD. No extra render passes; draw calls and shader programs are unchanged.

**Light mode is one blue in three steps.** The palette in `scene.css` (`--far`, `--mid`, `--near`, `--ring`, `--glass`) is picked round a single hue, and the landmarks' glass uses the `near` tone, so no building is cyan next to a grey-blue neighbour. Lit faces are a pale tint of the base (`uLitMix` .42), not white, and shade is the same blue deepened (`uShadeMul` .46/.62/.95). Depth comes from those steps and the haze, not from changing hue. By day the facade shader also darkens the feet of buildings and lays soft cloud shadows on the ground: the daytime counterpart of the night street glow.

The idea came from [0z5a.github.io](https://0z5a.github.io), the owner's early inspiration for the building background: three flat tones per face, a near-white sky and visible paper grain. The code here is our own.

The scene now starts after the page's `load` event and fades in, so the text paints first (`/flight/` still starts at once). Measured with a CPU slowed four times on a fast-4G link: largest contentful paint at phone width went from 3.0 s to 2.3 s and the load event from 5.4 s to 2.7 s.

### Lessons and gotchas

- Set `html.gl` **before** measuring scroll: `#enter` is `display:none` until then, and the ride would start part-way in.
- All four landmarks must share one material (`bodyM`). When two used a different one, only two looked highlighted and the Petronas Towers looked bluer.
- A look-at point that moves far in a short scroll makes the view whip round. Add an in-between waypoint (see `turn`).
- Use uniform (`catmullrom`) curves for both paths. Centripetal curves space their knots by distance, so the camera and its target drift apart.
- The camera must clear the skyline: the real city has 100 to 300 m blocks, so the orbit sits at about 330 m. `cam.near` is 0.3 so close walls do not clip.
- The city mesh needs normals (computed after `toNonIndexed()`), or Lambert lighting turns it black.
- If you point the look-at at the empty column between the towers, the towers fall outside the field of view; aim at a crown instead.
- The FBX ground plane maps its satellite photo with a stretched UV range (u -0.084 to 1.102, v 0.083 to 0.863). The photo was removed from the page, but that is how to line it up if it comes back.
- Bump the `?v=` on every CSS and JS link (including `scene.css` and `scene.js`) after changes, as everywhere else.
- `pulse.js` finds `pulse-data.json` next to itself; any new relative `fetch()` in a shared script should do the same.

### Credit and licence (to confirm)

The landmark models (`klcc`, `menara_kl`, `merdeka118`, `exchange106`), the city FBX and the facade textures were supplied by the owner, who says they are all free to download. They arrived without readme or licence files, so the authors and exact licences are still unrecorded. If an author asks for credit or removal, delete the `.json` and facade `.jpg` files in `assets/city/`; the page falls back to the hand-built tower and omits the rest.

---

## Rules that kept it fast

Measured with Playwright and Chrome DevTools' CPU throttling (×4), scrolling the whole page in 6 seconds. Target: 60 fps on a phone, 50+ on desktop.

1. **Animate only `transform` and `opacity`**, and write them straight to the element that moves. Changing a CSS variable on a big subtree restyles the whole subtree.
2. **No live blur over moving things.** No `backdrop-filter` over the aurora (the header and dock are near-solid instead), and no animated `filter: blur`.
3. **No `mask-image` and no rounded `clip-path` on anything containing 3D.** A plain rectangle clip is cheap; rounded corners and masks are not.
4. **One scroll dispatcher.** `assets/scrollbus.js` runs a single passive scroll listener: every reader measures first, then the writes run, so nothing forces a layout mid-frame. Pointer moves are coalesced to one per frame the same way. Cache section offsets on load/resize (ResizeObserver), not per scroll.
5. **Pre-render what you can:** the aurora is an image, and diagrams are SVG drawn once.
6. **Pause what's off-screen** with `IntersectionObserver` (`.offscreen` class → `animation-play-state: paused`).
7. **Respect `prefers-reduced-motion`.** Every animated piece has a still fallback.
8. **Bump the cache key.** Stylesheets and scripts load as `file.css?v=YYYYMMDDx`. Change it on every CSS/JS change, or visitors keep the old file. When replacing an image, use a new filename.

## The notes

Long-form write-ups in `notes/`, linked from the Notes folders and listed at [`/notes/`](https://7ymera.github.io/notes/):

The index page (`notes/index.html`, `assets/notes-index.css`) is built on one centre axis: a centred hero card, a flat full-width image stream whose wall is centred on the page, centred section heads, flex-wrapped folder grids (a short last row stays on the middle line) and the note list, all inside the same container as the top bar (`--ni-w`). Keep new blocks in that container.

| Note | About |
|---|---|
| `slb-power-apps.html` | The SLB internship app, from Excel and email to Power Apps |
| `slb-design.html` | Its flowcharts, ERDs and the final data model, drawn as SVG |
| `slb-screens.html` | A 26-screen click-through of the app |
| `taskmatch-v2.html` | Rebuilding the final year project properly |
| `mylokalevent-v2.html` | From coursework to something people could trust |
| `smk-dashboard.html` | A school data dashboard ~150 teachers use |
| `kakilima.html` | Accessible first, in four languages |
| `jumaatfinder.html` | Finding Friday prayers from official data |
| `aws-two-departments.html` | The UTP AWS assignment, where my AWS started |
| `database.html` | A company database in 49 tables, with a live SQL playground |
| `jom-al-quran.html` | A 56-table tuition business database, with a live SQL playground, the original EER diagram and a join map (`join-atlas.js`) that writes and runs JOINs |
| `convocation-2026.html` | Graduation day |

![The SQL playground running an original join](docs/screens/sql-playground.webp)

The note pages share one template. Their themed SVG diagrams (flowcharts, sequence diagrams, ERDs) are inline, so they follow light and dark mode.

**Reading a note** (`assets/reader.js`, styles under the READER banner at the end of `site.css`): a progress bar under the header, a contents list built from the note's `h2` headings (a sticky rail in the card's left gutter from 1180 px, a closed "On this page" block below that), and click-to-zoom on charts and photos in a native `<dialog>` with Previous/Next, arrow keys and a Fit / Actual size toggle. Images inside widgets (the SQL playground, the Join Atlas, the app tour) are left alone. Pages cross-fade into each other with `@view-transition`; browsers without it just navigate.

**Being found:** every page has a canonical link and structured data (`Person` and `WebSite` on the home page, `BlogPosting` on each dated note). `sitemap.xml`, `robots.txt` and `feed.xml` (RSS of the notes) sit at the repo root and are written by hand: **when you add a note, add it to `notes/index.html`, `sitemap.xml` and `feed.xml`, and fix the previous/next links of its neighbours** (they follow the index order, newest first). `tools/check.js` fails if a page is missing from the sitemap.

## Repository layout

```
index.html               the front page (chapters listed above), scripts in assets/home/
portfolio/index.html     the recruiter page, scripts in assets/portfolio/
sites/index.html         "My sites": the two CVs and one card per live site (assets/sites.css, pictures in assets/sites/)
play/index.html          the games page, scripts in assets/play/
lab/index.html           the lab page (satellite hero + experiments), same scripts plus assets/home/sat/
flight/index.html        the drone flight on its own (panel on H)
lab/                     index.html, plus glass.html and liquid-glass.html (opened inside the lab cabinets)
resume.html              the on-site résumé, its CV text comes from tools/cv/cv.html (tools/cv/web.py)
404.html                 the "Signal lost" page GitHub Pages serves for a missing URL (root-absolute URLs only)
sitemap.xml, robots.txt, feed.xml, site.webmanifest   for search engines, feed readers and home-screen icons
notes/                   the notes, plus notes/index.html
assets/
  site.css               shared site styles, one file, with a comment heading per component
  scene.js, scene-glsl.js, scene.css   the 3D city, its shaders and SceneTime (day, golden hour, night)
  timeofday.js / daycycle.js           the flight's view picker / the portfolio's scroll day cycle
  sfx.js, cursor.js, fx.js             music, cursor, small effects (every page)
  scrollbus.js                         one scroll and pointermove dispatcher, reads before writes
  home/gate.js, gate.css, earth.js     the front page's entry gate (the backlit \7) and its NASA Earth (home/earth/*.webp)
  home/chess-grid.js                   the Chess Grid Transition, ported from 21st.dev (not on the page now)
  home/orbit.js                        the orbit stage: one Earth for the gate, the mark and the descent (camera, glass texture, overlay projection)
  home/ portfolio/ play/               per-page scripts and styles
  extras.js              opening, carousel, ticker, beam, dock, skill tree
  curved-reel.js         21st.dev Tilted Grid Hero port
  tumble-deck.js         21st.dev Tumble Deck Showcase port (not on the page now)
  image-stream.js        21st.dev Image Stream Hero port
  coverflow.js           21st.dev Coverflow Carousel port
  folders.js             21st.dev Glassmorphism Folder Cards port
  liquid-water.js / .css 21st.dev Nimbus UI Tidepool port (WaterCard, Waterline metaball drop, Checkout; used in /lab/tidepool.html, /portfolio/, /play/)
  goride.js / .css       21st.dev GoRide City-Lens port (KL Ride & Classic presets, draggable magnifying phone lens, 12-vehicle fleet; /lab/goride.html)
  reader.js              notes only: reading progress, contents list, click-to-zoom
  db-playground.js       sql.js playground for the database notes
  join-atlas.js / .css   the Join Atlas on the Jom Al-Quran note (its own file, every rule scoped under .ja)
  db/                    the two SQLite databases (personal data replaced with fake values),
                         plus jom-al-quran-drift.json (report attributes vs the built tables)
  icons/                 the logo at every size (logo-*), made from tools/logo-source.webp by tools/make-icons.py
  me/                    photos
  notes/                 note images, covers, diagrams
  slb-screens/           the SLB click-through
  Muhammad-Alif-Najmi-CV.pdf   owner-supplied (Word), 19 Nov 2026
tools/cv/                cv.html (the one source for the CV), build.py (PDF, needs weasyprint), web.py (resume.html), photo.jpg
docs/screens/            screenshots used in this README
assets/clips/            the main sites as short silent videos (mp4, webm, first frame as webp), played by assets/clips.js on the portfolio, My sites and Home
docs/videos/             GIFs used in this README (12 fps, up to 720 px wide, keep each under about 7 MB)
```

## Editing the site

- **Text:** edit `index.html` or the note pages directly.
- **Styles:** `assets/site.css`. Newer rules sit lower in the file and win over older ones.
- **After changing any CSS or JS,** bump the `?v=` key in every page, for example `sed -i 's/?v=20261107k/?v=20261107l/g' index.html notes/*.html`. `join-atlas.css` and `join-atlas.js` are only loaded by `notes/jom-al-quran.html` and keep their own key there, so bump that one separately.
- **Theme colours** are CSS variables on `:root`, redefined for dark mode under both `prefers-color-scheme: dark` and `[data-theme="dark"]`.
- **Check before pushing:** load the page at 1300 px and 390 px wide, make sure nothing scrolls sideways, and watch the console for errors.
- **The smoke test does this for you:** `python3 -m http.server 8765 &` then `node tools/check.js`. It loads every page at both widths, then runs a static pass: title and description length, canonical link, one `h1`, heading order, `alt` on every image, a name on every button and link, no duplicate ids, valid structured data, every local link and `#fragment` resolving, one shared `?v=` key, and the sitemap and feed matching the files. `node tools/check.js --static` runs only that pass and takes a few seconds. The rules are a table (`PAGE_RULES`, `SITE_RULES`) so a new one is a few lines.
- **Screenshots in headless Chromium:** launch with `--use-angle=swiftshader`. With `--use-gl=swiftshader` a flat band appears along the bottom of the viewport; it is a capture artifact, not a page bug.

## Privacy rules

- No client names or project details from work at axrail.ai.
- Colleagues' names, emails and phone numbers are blurred in SLB screenshots. No internal SharePoint addresses.
- Photo metadata (EXIF, GPS) is stripped. Images are re-saved as WebP.
- The coursework databases have every name, IC number, email and phone number replaced with a consistent fake value, so the joins still work.
- Classmates' names and student IDs from group work are never published.

## The CV (PDF and `/resume.html`)

One source: `tools/cv/cv.html`. Edit that, then run `pip install weasyprint` (once), `python3 tools/cv/build.py` (writes `assets/Muhammad-Alif-Najmi-CV.pdf` with the photo and `-CV-ATS.pdf` without it, two A4 pages, Carlito) and `python3 tools/cv/web.py` (refreshes the CV text inside `resume.html`). After changing a PDF, bump the `?v=cv...` key on the CV links in `portfolio/index.html` and `assets/portfolio/portfolio.js`. The CV is public: no phone number, no client names and no figures from work. Change the axrail.ai entry only when asked. The private project (the weekly poster automation) is named without a link and without any school names.
