# Claude's corner: the work log

Every agent that works on this site adds an entry **at the top**: the date, what changed and why,
and anything left open. Keep each entry short. The commits hold the details
(`git log --oneline`), and the README holds how things work. This file is for picking up
where the last chat stopped without re-reading everything.

---

## 28 Dec 2026 · Notes, Story and Portfolio redesigned (`passionate-pages` branch)

- **`/notes/` (The Architect's Table):** `assets/notes-table.js` + `assets/notes-index.css`. Interactive 3D drafting light table with 6 clickable scale models (`m118`, Malaysian shophouse street + `bus` + `lrt` + `rain_tree`, SQL rings, SMK/SLB glass stack, TaskMatch prisms, `sas`), sliding Architect's Spec Sheet drawer, **Blueprint UV** wireframe toggle, **Explode layers** range lever, and **Pick one for me** spotlight roulette.
- **`/story/` (The Living 3D City Timelapse):** `assets/story-timelapse.js` + `assets/story.css`. Interactive 3D KL circular diorama that physically constructs itself from v1.0 (one flat teal card) through Merdeka 118, golden gyroscope rings + circling LRT, Golden Hour + NASA GPM satellite, Sultan Abdul Samad + street + coastal nuclear reactor with steam, to KL Night + halcyon kingfisher trail (v4.8) — with **Play evolution** and a **Show cut ideas** toggle that summons the deleted v2.5 light dragon and v2.2 ghost screen ring.
- **`/portfolio/` (Skydeck HUD & 3D Flagship Showcase):** `assets/portfolio/portfolio-showcase.js` + `assets/portfolio/portfolio.css`. Dark-glass Skydeck HUD with **KL Express Transit Rail** mapping sections to the city's landmarks; `#websites` turned into a full-bleed midnight cinema stage with a draggable **3D Blender artifact pedestal** + Blueprint X-Ray for each flagship site.
- Cache key `v=20261228a`.

## 27 Dec 2026 · My sites is one scene

- The title, both CVs, the links and the trailer now sit inside the night ride (`.nr-in` in `sites/index.html`), so the light cards no longer stop dead at a black block. They scroll away while the train pulls into the first stop, and the end fades to a blue dawn. `sites-line.js`: progress runs -1 to 0 over the opening (`--lead`), then 0 to 1 over the four stops. The header is dark while the ride is on screen (`html.lo-top`, shared with the lab).

## 27 Dec 2026 · halcyon's newer trailer

- `assets/trailer/halcyon-2.*` is the new 62 s trailer from halcyon's own site. The card loop `assets/clips/halcyon-flight-2.*` is cut from it, because the loop it came with was too compressed.

## 27 Dec 2026 · Satellite back on the right, shorter beam

- The satellite passes on the right again (the path and angle of `3ffe80a`), still fixed in space. The *408 km up* caption is back on the left.
- After the scan the beam closes on KL, drains into the city and is gone before the *Kuala Lumpur* title. The target ring and brackets stay. It used to widen and hang over the map ("stuffy").

## 27 Dec 2026 · 4.8: halcyon is the fourth main site

- halcyon's new version is live at `halcyon-xy.vercel.app`; the old `halcyon-xmr` address is a 404, so every link moved. It is on the portfolio, the My sites ride (4th stop), the front page's last screen, `/trailer/` and `/story/`. Clip and trailer come from its repo (commit `d2be376`).
- The name is lowercase: halcyon. The one exception is the front page's last screen, where every name is in capitals (the owner asked).
- halcyon's session made a second 3D `\7` icon (Blender). The owner said no to it: the glass logo stays.

## 27 Dec 2026 · New logo, and KakiLima's own trailer

- The owner's new logo (a clear glass `\7` over the Earth) is the header mark, tab icon, home screen icon and README logo. Source: `tools/logo-source.webp`; `tools/make-icons.py` always uses the whole picture (the owner asked for no cropping, only a soft round edge). The old `7ymera-glass-*` and `favicon-*` files stay, in case another site links to them.
- KakiLima's trailer is now the one from its own site (38 s, `assets/trailer/kakilima-2.*`). The words in it are the owner's.
- 4.6 and 4.7 went live through the owner's own merge on GitHub.

## 26 Dec 2026 · 4.7, taking things away (with 4.6)

- **Home ends on one screen.** Project deck, *Fix this street*, buildings door and the doors are gone; `#next` (`assets/home/finale.js`) has five names over a film. The street lives at `/buildings/#street`; old hashes redirect. `project-deck.*` deleted (git history has it).
- **Satellite on the left**, at the lab's angle (`X.att` and `PATH` in `sat-scan.js`); its caption moved right (`.ds-r`).
- **My sites** is a 3D night ride (`sites-line.js`, state class `.fly`; `.live` is taken by site.css). No WebGL, reduced motion or data saver: plain cards. The stage starts under the header on purpose: Chromium cut a strip off a canvas covered by an opaque bar.
- **`/story/`** covers 1.0 to 4.7 in 31 chapters. Pictures come from the old commits; any with work he keeps private were left out.
- Open: he should try the ride and the intro on a real phone.

## 26 Dec 2026 (4.6: the satellite scan in the front page's descent)

- The owner loved the lab's satellite and wanted it in the intro. `assets/home/sat-scan.js` adds it to `#descent`: a fly-by, a north to south scan that reveals the night lights, coast and rails, lock on KL, dive down the beam. The satellite is fixed in space and the camera flies past it (`PATH`): the owner found the first version, parked on the screen, awkward. It replaces the blurry stretch after "Malaysia". The lab is unchanged.
- `gpm-lite.glb` (515 KB) is the lab's `gpm.glb` merged by material and simplified with gltfpack. It loads after the gate opens; the WebGL context is freed past p .72 and rebuilt on the way back.
- Reduced motion shows still frames, and `descent.js` now redraws for 0.9 s there so the lines match the Earth after its cut. Not tested on a real phone or with sound.

## 26 Dec 2026 (4.5: one look, three trailers)

- UI audit after the owner called it "kind of slop": thick offset shadows, 2px boxes, the browser's own video player and the lab dock did not match the opening. `assets/hud.css` (loaded last on every page but `/play/`) now holds the shared look. Put new panel, button and slider styles there.
- Trailer: new soundtrack (one ElevenLabs take, credited on the page) with a slow fade-in, about -17 LUFS. `assets/player.js` is the player and also fades the volume in on every play.
- KakiLima trailer cut from its own `docs/clips` and `public/audio` (its old trailer said Jalan Kita and an address that is gone). Mind the Train's is its own, re-encoded. Any button with `data-trailer="kakilima"` or `"mind-the-train"` opens the pop-up.
- **Open:** the owner to judge the music by ear. The ElevenLabs free plan is for non-commercial use with credit, so keep the credit line.

## 26 Dec 2026 (new KakiLima clips)

- The five KakiLima clips are re-made from the new 30 fps recordings in `7YMERA/kakilima-my` (`docs/clips`), now 960 px wide, as `assets/clips/kakilima-*-2`. Captions match the new Drive my bus.
- New slow 16:9 recordings of the flight and the lab, for My sites, this README and the profile `7YMERA/7YMERA`. Animated WebP, every frame whole (ffmpeg's own animated WebP leaves broken blocks).
- The slower 16:9 clips from KakiLima (`-3`) and Mind the Train (`-2`).
- `/trailer/`: a 42-second trailer (1080p, with the site's own score from `SFX.render`), cut from frame-by-frame recordings of the flight, street, arcade, night train and lab. Share and Save buttons; linked from My sites and Ctrl K.
- **Open:** nothing.

## 26 Dec 2026 (4.4) · Light up Malaysia, Putrajaya, two CV lines

- **Lab:** he found the opening cluttered and Orbital Dispatch cringe, and wanted the satellite or powering the city to lead. Now both do: see README, "Since 4.4". Mind the map: longitude runs along +z in `lab-orbit.js`, so the usual cross products mirror it.
- **Flight:** Masjid Putra sat on a flat blue square. It now has its lake, Dataran Putra, Perdana Putra, the bridges and the boulevard (`tools/plan-landmarks.py`, `pjaya()` in `tools/blender/landmarks.py`).
- **Town halls, reactor:** he said they were awkward too. Ipoh was filmed from behind and both sat alone on slabs. They now have their squares, streets and shophouses, every landmark sits in a street block, backs have windows (also on /buildings/), and the reactor has its cooling towers with steam.
- **Play:** the previous and next arrows moved with the game's name. They now sit under the Play button (right edge on phones) and stay put.
- **Back room:** he had never cared to try it and asked for an easter egg worth finding. It is now a night train you drive (`night-train.js`), behind three knocks on the broken machine. The five-tap logo trick was broken since the logo began linking home; `night-bell.js` fixes it on every main page.
- **CV:** the prototype and the accounts receivable review are finished, so both are on. CV key `cv20261226i`.
- **Open:** not tried on a real phone.

## 26 Dec 2026 (Axrail role) · Newer work on the CV

- **Why:** the owner said the Résumé page missed his recent work, and picked the lines to add.
- **What:** three new lines in the Axrail role (`tools/cv/cv.html`, both PDFs, `resume.html`), two older ones merged to stay at two pages, and one sentence in the portfolio's Journey. CV key `cv20261226h`.

## 26 Dec 2026 (portfolio rework) · More photos of the owner, Instagram, fewer boxes

- **Why:** the owner wants many more pictures of himself, his Instagram (@xymeraxy) and a bolder portfolio that keeps the day cycle and the 21st.dev ports.
- **What:** the hero photo is a deck you flip (`#pf-deck`); new `#photos` section on the coverflow port (`data-max` makes covers bigger); the lake photo sits beside the goals in `#why`; headings on a sheet lost their second box and got bigger; the day label moved under its dial. Instagram is in the hero, contact, My sites and Ctrl K.
- **Fixed:** every section was numbered 01 (`content-visibility` scopes counters, so they are counted on the section now), and the tab no longer renames itself "Mind the gap" when hidden.
- **Class names:** `.ph` in `site.css` is an old photo card, so the new section is `.pics`.

## 26 Dec 2026 (meme, old text) · KakiLima is up to date everywhere

- **Meme:** the owner wanted it smaller, sharper and next to its punchline, so both fit one screen (`self-driving-meme-2.webp`, `.jt` in `sites.css`).
- **KakiLima:** the Home deck card, notes list, Story caption and palette describe today's site. The note stays as the story of the first version, with an update line on top. The CV says six concept rail lines.

## 26 Dec 2026 (links) · Two more websites, and My sites as the links page

- **Why:** the owner wants visitors to the portfolio to notice his two other sites, linktree style. A redirect would lose the portfolio for recruiters, so `#websites` sits right under the intro with two big cards and a button to `/sites/`, which now also has LinkedIn, GitHub, email, Kracked Devs and Credly.

## 26 Dec 2026 (clips) · KakiLima and Mind the Train move on the site

- **What:** the owner recorded GIFs for both sites. The portfolio has a big card for each with buttons to switch clips; My sites and the street section on Home play the main one. They are videos in `assets/clips/` made from his GIFs (`kakilima-my/docs/gifs`, `mindthetrain-my/docs/gif`), loaded only on screen, paused off screen, still with reduced motion. The READMEs link his GIFs directly.
- **Also:** Mind the Train now says six lines. The portfolio's KakiLima card describes the current site.
- **Open:** the KakiLima card in the Home deck, its note, the notes list and the Story caption still describe the old reporting site. The CV says three concept lines.

## 26 Dec 2026 (KakiLima) · KakiLima and Jalan Kita are one site

- **Why:** the owner merged them. Jalan Kita is now the plan inside KakiLima (`/jalan-kita`), the street builder is at `/3d/play`, and the old Jalan Kita address is going away. Links, both palettes, My sites, the Journey, the CV and both PDFs list one site.
- **Open:** the KakiLima card on Home, its card in the portfolio, the note and the Story caption still describe the older reporting site in four languages.

## 26 Dec 2026 (videos) · GIFs in both READMEs

- **What:** the README and the GitHub profile show short GIFs of the three main websites, the reactor, the street and the arcade (`docs/videos/`). They stack in one column, so they stay large on phones.
- **Open:** Mind the Train has a fourth line, LRT Elmina. The READMEs say so. The rest of the site and the CV still say three lines.

## 26 Dec 2026 (later) · Three main websites, the rest are side projects

- **Why:** the owner's prime sites are 7ymera.github.io, KakiLima and Mind the Train. `/sites/` gives them the rail line; Jalan Kita, Halcyon, MyLokalEvent and TaskMatch are small rows under *Side projects*. Same order in both palettes, the street section on Home, the README and the GitHub profile.
- **Left alone:** the portfolio's work section and the CV, which are for recruiters.

## 26 Dec 2026 · Mind the Train replaces two sites, and the music follows the jingle (in 4.2)

- **Mind the Train:** KTM Selat and LRT Laluan Ipoh are now one site with a Melaka tram, https://mindthetrain-my.vercel.app. One card, one palette entry, one CV line; both PDFs rebuilt. The old `ktmselat-my` address is a 404 and `lrtlaluanipoh-my` is an old copy: link to neither. History pages keep the old names and pictures.
- **Sound:** the owner asked for the audio and the opening button to follow the jingle's high pitch. In `sfx.js`: the press is two glass taps (E7, B7), the orbit pad and choir sit an octave up, and `glassBell` (the jingle's bell) doubles the signature, each new orbit chord (`echoJingle`), the dive and the landing. The jingle itself is untouched.
- **Open:** measured, not heard by the agent.

## 25 Dec 2026 (night) · 4.2: the flight goes to the sea, why nuclear, Play on a train

- **Why:** the owner asked for the reactor in the drone view by the sea, one logical route past every landmark, the old intro jingle back, a new Play, and his Instagram stories (nuclear, trains, buses) worked into the site, fact-checked.
- **Flight:** new coast, plant, Putrajaya, Penang, Ipoh and old KL (`landmarks.json`), 11 captions, `.enter` is 1870vh. `/flight/#reactor` opens at the plant.
- **Lab:** `#why-nuclear`, every figure sourced. "Cheaper" is marked half true: running is cheap, building is not. **My sites:** ECRL ticket line above the self-driving meme.
- **Also:** Merdeka 118 is the city's own model everywhere; the reactor no longer breaks when a material is missing.
- **Jalan Kita:** a "more buses" page is on that repo's branch `suggestion/more-buses`, not merged.
- **Open:** not tried on a real phone. The jingle has not been heard by the agent, only measured.

## 25 Dec 2026 (later) · 4.1: buildings in Blender, a 3D reactor, and Jalan Kita's street

- **Why:** the owner asked for the buildings he loves, a Blender reactor, the street game made from what Jalan Kita has, and his self-driving car meme.
- **New:** `/buildings/`, `tools/blender/` (models as Python code), `assets/models/`, `assets/model-kit.js`, `lab-reactor-3d.js`, `street-3d.js`, soundtrack `build` (Kota Lama).
- **Know this:** Jalan Kita sends `X-Frame-Options: DENY`, so its builder is linked, not embedded. The meme on My sites is the owner's image as is, with his caption word for word (he asked for that instead of a redrawn version). `/buildings/` is not in the menu (seven items is full): it is reached from Home, Story and Ctrl K.
- **Open:** most models were made without photos (Wikimedia was rate-limiting), so the owner should check them. Not measured on a real phone.

## 25 Dec 2026 · 4.0: a street to fix, the story page, and a nuclear reactor in the lab

- **Why:** the owner wanted his passions (trains, safe streets, nuclear energy) visible, a page for the site's whole history, music that fits My sites, and a cooler lab, with every page keeping its core idea.
- **New:** *Fix this street* on Home, `/story/`, the lab's toy nuclear reactor, mixer and table of elements, `docs/about-alif.md` for agents, My sites as a rail line, a score board and daily dare on Play, *Pick one for me* and read ticks on Notes. `compare.js` now holds the slider code (was in `portfolio.js`).
- **Music:** two tracks in `sfx.js` `buildTabBar`: `sites` (Next Stop, 104 BPM, a station stop every 8 bars) and `story` (Version History, 92 BPM, one layer more every 8 bars). Both are in the Score lab.
- **Versions:** the 3.x table had 3.2, 3.3 and 3.4 twice. Renumbered by date: the 23 Dec rows are now 3.7 to 3.9 and My sites is 3.10.
- **README screenshots:** six outdated ones removed or retaken.
- **Open:** Home and Portfolio got no redesign beyond the new section. Not heard on real speakers, not tried on a real phone.

## 24 Dec 2026 (later) · My sites page, December numbers

- **Merged** `draft/dec-2026-portfolio-update` into `main` (fast-forward, reviewed: no phone, client names or work figures).
- **New `/sites/` page:** both CVs and seven live sites as whole-card links, newest first (by when each project started). In every page's menu, both Ctrl K palettes, the sitemap and `tools/check.js`. Both CVs are in the palettes too.
- **KakiLima moved** to kakilima-my.vercel.app (the old address is a 404). Replaced everywhere, and both CV PDFs rebuilt with only that change.
- **Numbers:** 1,231 commits in 16 public repositories on 24 Dec, counted from full clones, bot commits left out. The old 677 / 14 also covered some private repositories. TaskMatch is at 14 releases (its README table). The live feed skips the Jalan Kita repo.
- **Owner's choice:** the two school sites, JumaatFinder and the Join Atlas stay off the My sites page.

## 24 Dec 2026 · CV and portfolio brought up to December

- **Why:** the owner asked for the last three months of work to show on the CV, LinkedIn and this site.
- **Now:** the axrail.ai role, summary and testing skills are rewritten in `tools/cv/cv.html` (no client names, no figures from work); the sector tile and the BA fit text say five sectors; KTM Selat and LRT Laluan Ipoh are on the CV and in Journey.
- Jalan Kita is on the CV and in Journey. The owner's framing: a dream he wants to achieve, not a political manifesto. Link the live site only, never its repo.
- **CV redesigned:** two tight pages in an ATS-friendly layout. `tools/cv/build.py` now makes two PDFs, `Muhammad-Alif-Najmi-CV.pdf` (photo) and `-CV-ATS.pdf` (no photo). Both download from the Résumé page and the portfolio's credentials. These are public copies: the phone number and work figures are left out on purpose, so don't add them from the owner's private copies.
- **For the site builder (this branch, `draft/dec-2026-portfolio-update`):** 1. Read the diff and merge it into `main` when the owner says go; the cache key here is `20261224a`. 2. Consider full Work cards for Jalan Kita, KTM Selat and LRT Laluan Ipoh; they only have Journey entries so far. 3. Refresh `pulse-data.json` and the "677 commits, 14 repositories" text, still from 14 Nov. 4. Make the TaskMatch release count agree: 13 on the portfolio, 14 on the CV.
- **New page the owner wants, for the site builder:** one page where all his active sites live, each a click away. Big obvious cards (picture, name, one line, status), whole card clickable, opens in a new tab, linked from the main menu. Live now: TaskMatch (taskmatch-umber.vercel.app), MyLokalEvent (mylokalevent.vercel.app), KakiLima (kakilima-iota.vercel.app), Jalan Kita (jalankita-my.vercel.app), KTM Selat (ktmselat-my.vercel.app), LRT Laluan Ipoh (lrtlaluanipoh-my.vercel.app). Check each loads first, and ask the owner before listing JumaatFinder or the SMK Subang dashboard, which is a real school's site. Add it to `sitemap.xml` and the palette.
- **Keep out:** client names, test or defect figures from work, and any mention of AI evaluation or freelance rating work.

## 23 Dec 2026 · Highways, KTM and KLIA round the city

- **Why:** the owner found it awkward that the roads just ended, asked for clover highways, bypasses, KTM and an airport like KLIA, and spotted the river running under Merdeka 118.
- **Now:** ring road, eight highways, five cloverleafs, KTM with two trains and three stations, suburbs, lakes and KLIA (README, "The master plan"). The hills start further out. The river bends round Merdeka 118.
- Plan files are now `plan-2*` (`plan-1*` removed). Cost against 3.3: about 60,000 more triangles, 17 more draw calls, one more texture (450 KB).
- **Open:** frame rate on a real phone is not measured.

## 23 Dec 2026 (late night) · The city gets a master plan

- **Why:** the owner found the cityscape ugly: about a hundred buildings loose on an olive satellite photo, no streets, a rail line on stilts, a disc for a pond, cones for trees.
- **Now:** `tools/plan-city.py` plans streets, parks, water, infill blocks, trees and three rail lines round the real buildings (README, "The master plan"). New ground shader in finished colours per theme, new viaducts and stations, boulevard traffic, contour hills. Buildings that stood in the river are cleared.
- The underground line and the ring round the towers are gone; lines are now Sky-Line, East and West, with new station names. The light rings fade when seen from above. The train chase flies on the outer side of the loop.
- Clearance was checked by script on desktop and phone paths: nearest wall 3.4 units (beside The Exchange 106), the rest over 6.
- `terrain_color.jpg` and `terrain_ao.jpg` are no longer loaded (files kept).
- **Open:** frame rate on a real phone is not measured. In the headless test browser the portfolio backdrop stops a header-height short of the bottom; it did before this change too, and the canvas itself holds the full picture. Check on a real screen.

## 23 Dec 2026 (night) · The KL reveal pierces the clouds

- **Why:** the owner found the way into KL "just a buggy scroll". Three causes: half the descent was flat empty blue, the clouds were a few faint blobs, and the city cross-faded in with no moment (its sound came half a screen later).
- **Now:** `assets/home/clouds.js` (new, WebGL, `window.SkyDive`). Real cloud from p .24, thicker and faster, white-out at p 1, then a timed break: a torn hole opens on KL while the camera drops with a twist and a wide lens (`scene.js`, search `SkyDive`). Scrolling back above p .93 closes the sky again.
- Sound: the city zone now flips on `sky-break`, so the boom and the hole land together. If you change `AIR` in `clouds.js`, change `E.descend` too.
- Speed: clouds draw at reduced resolution and step down on slow devices; the city idles while covered and draws every frame of the plunge.
- **Open:** frame rate on a real phone is not measured. In the headless test browser the portfolio backdrop stops a header-height short of the bottom; it did before this change too, and the canvas itself holds the full picture. Check on a real screen.

## 23 Dec 2026 (late) · The dive has a build and a drop; station chimes; city in F#

- **Owner:** the dive into Earth was plain, the city wanted a higher key, old notes welcome, and the bent-glass ding was too sci-fi ("more citylike").
- **Dive (`sfx.js`, `E.dive` / `diveStep`):** driven by scroll depth through `#descent`. The old orbit crystal notes run in eighths then sixteenths; bass from 16 %, kick from 34 %, backbeat from 50 %, a roll at the end. Chords follow depth: E, C#m, A, B, C#. Stop scrolling and the drums step back; scroll up and it unbuilds.
- **Landing (`E.descend`):** half a second of air, a boom, and the city starts at section B on that beat, in F# (`HOMEKEY` 6), pad register up 4.
- **Ding:** now a struck-bar station chime with two short reflections, no pitch bend. Supersedes "bent glass" below.
- Cache key `20261223e`. Open: sound judged by measurement only.

---

## 23 Dec 2026 (night) · One score in E with a three-ding signature; press the glass logo to go back

- **Owner:** wants a "ding ding ding" of our own after the press; the 408 km section jumped from gloomy pad to old jingles. Cause: three keys (gate E, orbit D with random bells, city C) and the logo zone 17 dB under the orbit, which was 90 % sub.
- **Sound (`sfx.js`, front page only):** everything is in E (`HOMEKEY` moves the city score, `UIKEY` the button tones). `sig()` / `ding()`: three bent glass dings, E B F#, on 1.95 / 2.5 / 3.05 s as the glass sets, on arriving at 408 km, on landing in KL, and sparsely between. Logo and orbit share one pad; the orbit only opens the filter. Random bells and twinkles are gone. This replaces the "no bells" rule below: the signature is the only bell.
- **Back to the gate:** the glass logo is a button (`#rv-back`). `__gate.back()` plays the launch in reverse over the page's own Earth (`OrbitStage.hold/steer`, `GlassReveal.rewind/again`, `gate-back` cue), then the gate waits again. The visitor's sound choice is kept on re-entry. With no gate on this visit (a `#hash` link) it loads `/`.
- Cache key `20261223d`. Open: sound judged by measurement only; frame rate on a real phone.

---

## 23 Dec 2026 (later) · Glass ENTER capsule, and no more bells

- **Button:** the plain "Press to enter" text is now a glass capsule (`.gate-btn`, `capsule()` in gate.js): loading fill, rim glint and letters lit from where the light is, drawn up into the mark on press.
- **Sound:** the owner's note: the jingle belonged to the old hyperdrive. The `glass` cue is deleted and `gate-launch` now runs to about 6 s: after the strike, slow voices start flat and bend up into E add9 while the picture melts (1.95 to 3.05 s), then a soft low settle. The glass zone's high shimmer and random bells are now a warm pad on the same chord. (Undone on 25 Dec: the owner asked for the old jingle back.)
- Cache key `20261223c`.

---

## 23 Dec 2026 (fix) · The warped `\7` is back

- **Owner's rule:** the `\7` glass rests warped (tips bent into the glass, orange and blue fringe), never a clean finished logo. v3.6 had tidied it (`cornerOn: 0`, `logoScale .64`); the original tuning is restored and the resting frame matches `cba4d4f` side by side.
- After the gate, the whole mark now melts into the warp (`melt` in `frameAt`, 0.35 to 1.45 s) and ends on the ordinary timeline's own values.
- Cache key `20261223b`.

---

## 23 Dec 2026 · The mark is the gate (v3.6)

- **Why:** the owner found the opening ugly: a stock glass orb, HUD text, then five unrelated effects and a white flash that hid a cut to the logo.
- **Now one idea:** the `\7` hangs backlit over the Earth (loading = the light coming up; the pointer or a finger moves it), press anywhere, the light is drawn in, a dark silent beat, the strike, and the glass condenses round the same mark in the same place. `gate.js` and `gate.css` are rewritten and much smaller. Details in the README, row *00 · Mark*.
- **Timeline** (`IN .62, HIT .78, OPEN 1.6` in gate.js) is shared with `gate-launch` in `sfx.js`. Change both or neither. `gate`, `gate-hit`, `gate-tunnel` are gone; `gate-soft` is the reduced-motion cue. Gate cues skip the 1.5 s volume fade-in, which was swallowing the press.
- **Glass:** `markBox()` and `extra.pre` (tile condenses inward, mark never cut) (the tidied resting logo was undone the same day, see above).
- The gate's Earth now starts with `space: true`, so its stars are the page's stars and nothing pops at the hand-off.
- Cache key `20261223a`. **Open:** checked with a software renderer only, so real-phone frame rate and the sound by ear are still to be judged by the owner.

---

## 19 Dec 2026 (press) · One press launches; geometry launch

- **No more holding.** One press, tap or Enter/Space: the orb charges itself in 0.4 s (`PRESS`), the rise sound is re-timed to match, then the launch runs. Early presses while loading are still queued. Label is "Press to launch" / "Tap to launch". `HOLD` is now only the first scheduling length of the rise.
- **Charge look:** three outlines (hexagon, triangle, square) around the orb spin up and open with `--c` (`.gd-geo` in gate.css), the liquid fills, the dots light.
- **Launch (`hyperLaunch`):** the orb shatters into about 84 coloured blocks (gold, ice, cobalt, teal, white), the gate is a counter-rotating hexagon, triangle and square with six corner nodes, the stream of gate rings is polygons that cycle sides (6, 4, 3, 8, 5) and colours, fewer code glyphs, and the handoff is a **block-grid wipe** (a wave of lit squares from the centre) with the flash. Timing unchanged (flash at 2.2 s, sound cue matches). No magenta or pink anywhere.
- Cache key `20261219d`. Checked desktop and phone emulation, no page errors.

---

## 19 Dec 2026 (polish) · Gate on a real iPhone

- From the owner's phone screenshot: the doubled, off-centre gold ring was the keyboard focus outline (on the tilted button) beside the pulse ring. No auto-focus or focus ring on touch devices; touch no longer tilts the dial (only mouse and pen do); label letter-spacing and size reduced under 640 px so it has margins; the liquid's wave edge no longer peeks out at the bottom when empty.
- Cache key `20261219c`.

---

## 19 Dec 2026 (fix) · Music and flight audio were muted after the gate

- **Cause:** the gate's music mute (`gateM`, a gain upstream of the city bus) sat on a path that `sfx.js` only wires while the city zone is current, so while the page was in the glass or cosmos zone that node was inactive, its automation never ran and it stayed at 0. The city music and the flight swell (everything on that path) stayed silent for the whole visit. Measured with the analyser: city level 2 to 14 with the gate, 43 to 57 without.
- **Fix:** removed `gateM`. The gate now multiplies the three zone levels instead (`zMul` in `applyZ`, used by `E.setZone`), and `E.musicGate(1, _, secs)` ramps `zMul` in 60 ms steps on a cosine, re-aiming the live zone. Silent while the gate is up, blooms at `gate-open`, city levels back to 34 to 50 in the same test. `?sfxdebug=1` now also exposes `window.__sfxAc`; `E.musicGateValue()` returns `zMul`.
- Also fixed `layA` in gate.js (still pointed at the removed text ring, so the dial's tilt and spin threw every frame; the loop's try/catch hid it).
- Cache key `20261219b`.

---

## 19 Dec 2026 · Gate v2: just the button, a glass orb that fills with liquid light

- Removed the `7YMERA` wordmark, the "Alif Najmi · Business Analyst" tag and the four HUD corner labels from the gate (CSS-hidden `.gate-brand`, `.gate-hud`; DOM kept because gate.js writes to the status node). What remains: the dial, its label, the boot log, the KL lock marker, the Earth.
- Dial redesigned (gate.js `dialSVG`, gate.css "v2"): a glass orb with the `\7`, ringed by 72 dots (white while loading, gold as you hold). Holding raises **liquid light** inside the orb (`translate3d` driven by `--c`, two SVG wave layers sliding). On launch the orb **dives**: it scales up 10x and fades while the hypergate opens from its position (`launchRect`), then the code tunnel.
- Launch is shorter: 3.1 s total, flash at 2.2 s (`CL`), fewer readouts. `sfx.js` `gate-tunnel` retimed to match (landing at `t + 2.36`; keep it equal to 0.16 s + `CL`).
- Cache key `20261219a`. Checked at 1280x760 and 390x844, no page errors.

---

## 18 Dec 2026 (fix) · Gate stuck at 0% and "can't press it"

- **Cause of "the loading ain't loading":** on a slow phone the first animation frame carried a timestamp from before the loader's start time, so progress went negative, `segLd[-1]` threw inside `frame()`, and the loop died for good (dial frozen at 000%). Progress is now clamped and `frame()` wraps its work in try/catch so a bad frame can never stop the loop. Reproduced with Chromium at 4x CPU slowdown + slow 4G (phone profile): it now fills, wakes and reaches READY.
- **Can't press:** the dial showed while loading but ignored presses. An early press is now queued ("LAUNCH QUEUED · STAND BY") and launches itself the moment it is ready. The hold also runs on real elapsed time (it was capped per frame, so a 15 fps phone took twice as long and a tap was too slow); tap-latch window 260 to 380 ms.
- Loader no longer waits for the whole page `load` event, only for the Earth (5 s failsafe, was 7.5 s), and creeps from 90 towards 99 instead of freezing.
- Cache key `20261218g`. Open: with a very slow network the screen is black until the page's scripts arrive (the gate only builds at DOMContentLoaded); a tiny pre-paint "loading" mark in `index.html` would fix that if wanted.

---

## 18 Dec 2026 (latest) · Hypergate launch replaces the 1 s warp

- `assets/home/gate.js` `hyperLaunch()` (was `warpDrive`, about 3.5 s): the dial's ring opens into a gold hypergate around the dial, the view flies through a radial **code tunnel** (falling katakana, hex and `\7YMERA` glyphs growing toward you, data readouts flung outward, gate rings streaming past, hyperspace streaks), captions "HYPERGATE · OPENING" > "ROUTE LOCKED" > "ENTERING KUALA LUMPUR" with a progress line, then a flash at 2.5 s hands the live Earth to the page and the glass `\7` zooms in as the tunnel dissolves (same handoff as before, so nothing cuts).
- `sfx.js`: new `gate-tunnel` cue (air rush, a tone that keeps climbing from the hold's rise, ring blips, landing boom and ping timed to the flash). `gate-hit` still fires at launch; the music bloom still starts on `gate-open`, which is now the flash. Reduced motion is unchanged (plain fade, old `gate` cue).
- Cache key `20261218d`. One 2D canvas; about 130 glyph lanes on desktop, 64 on phones. Checked at 1280x760 and 390x844, no page errors. Not heard on real speakers; sound timings are best tuned by ear (`CL = 2500` in gate.js must match `L0 = t + 2.66` in the cue).

---

## 18 Dec 2026 (later) · Gate loads in the dial, launch audio is one gesture

- **Loading:** the big 000..100 counter and the swap to a circle are gone. The dial is on screen from the start: the segments fill white as the page loads (`CALIBRATING 042%` under it), then flash gold in a sweep, the ring text fades in and it becomes the hold control. The boot log and the bottom progress line are docked from the start (no more flying across the screen).
- **Audio:** the hold rise (gate.js) now runs straight into a new `gate-hit` cue in `sfx.js` (boom, glass ping, falling air, low swell), not into a second rise. A quick tap re-times the rise to finish with the charge. The music engine still starts on the first press (the gesture) but is held silent by a new `gateM` gain until `gate-open`, then blooms in over 3.4 s under the glass reveal. The "first sound" chime is skipped on the front page. A plain press (reduced motion, screen reader) keeps the old all-in-one `gate` cue.
- Cache key `20261218c`. Open: not heard on real speakers from this environment, only the event order and errors were checked; tune the numbers (`3.4` bloom, `HOLD`) by ear.

---

## 18 Dec 2026 · The gate's button is now a hold-to-launch ignition dial

- `assets/home/gate.js` + `gate.css`: the pill **ENTER** button is gone. The `\7` mark sits in a large round dial (text ring "HOLD TO LAUNCH", 72 segments, reticle ring). **Press and hold** (mouse, touch, Space or Enter): segments light up gold, the rings spin up, the stars streak, the Earth limb rises, the screen shakes and vignettes, a rising drone plays (WebAudio) and the phone buzzes. At 100% the existing warp and glass reveal fire. Let go early and it winds back ("ABORTED"). A quick tap still launches (it charges itself). Reduced motion and screen-reader activate: one press, no hold.
- Only transform and opacity animate (rings spun by JS, segments by opacity, `--c` charge variable). The old magnetic-button code was removed.
- Cache key `20261218a`. Checked in Chromium at 1000x545, 1440x900 and 390x844, plus reduced motion. Headless GL is slow, so the hold feels longer there than on a real GPU.
- Open: the audio riser has no on/off of its own (the gate already turned sound on at Enter). The README gate row was not edited.

---

## 13 Dec 2026 · Header logo and favicons are the intro's glass \7 (the owner's screenshot)

- The owner's screenshot of the intro tile (cropped, rounded-corner alpha mask, edges cleaned) is the logo: `assets/icons/7ymera-glass-{128,256,512}.png`. Header mark on every page (and `tools/cv/web.py`) uses the 128 px file. Favicons (`favicon-32/192/512.png`, `favicon.ico`, `apple-touch-icon.png`) are made from the same image. Replaces the hand-drawn SVG and `portfolio-logo.svg` (both deleted). Image names are new, so caches refresh.
- Source was a phone screenshot (778 px); the 512 px file is upscaled slightly. A higher-res capture of the intro tile would sharpen it.

## 13 Dec 2026 · New share thumbnail (day and night city split)

- `assets/og-daynight.jpg` (1200x630, name and URL only, no slogan) replaces `og-skyline-3.jpg` in every page's `og:image` and `twitter:image`. New file name so chat apps drop their cached preview.
- Left half is the light city, right half the dark city, from live screenshots of the 3D scene.

## 5 Dec 2026 · Play hero decluttered, portfolio photo becomes an ID card

- `/play/` hero: removed the Pilot Pass card and its Flip/Flight Log buttons (the Flight Log Passport section below has the same pass), the five-score strip (scores already show on each cabinet), the "attract mode" tag, the duplicate "The lab" button (the lab door sits further down) and the scrolling ticker. Applies to phone and laptop.
- `/portfolio/` hero: the photo and the 3D liquid card are now one static "Portfolio ID" card (photo, name, role, live pill). No flip. The old toggle JS and CSS are gone. The contact-section card still flips.
- Cache key `20261205a`. Checked at 390 and 1300 px, no page errors. Open: on desktop the Last Train attract runs behind the CTA row, as before.

---

## 27 Nov 2026 · Header logo swapped to `portfolio-logo.svg`

- Copied `assets/icons/portfolio-logo.svg` from `7YMERA/alif-manifesto` and replaced `/assets/icons/7ymera-glass-logo-256.png` with `/assets/icons/portfolio-logo.svg` across all 21 HTML pages (header mark + skill-tree root badge on `/portfolio/`).

---

## 27 Nov 2026 · Mirage study note

- New note `notes/mirage-study.html` on strukto-ai/mirage (Apache-2.0): what a virtual terminal is, profiles, mounts and the README example. Written from the public README only; the note says it has not been run yet.
- Wired in: card at the top of `notes/index.html` (count now 14), `sitemap.xml`, and `feed.xml`.
- Open: the note has no cover image of its own (it uses `og-skyline-3.jpg`). Add one if wanted. Not added to the "Every project" folders in the index.

---

## 27 Nov 2026 · Glass `\7` becomes the main logo

- **Header mark (all 20 pages with the site header):** the favicon badge is now the glossy glass `\7` square (`assets/icons/7ymera-glass-logo-256.png`, made from `alif-manifesto/assets/icons/7ymera-logo-1024.png`). The `7YMERA` text beside it is unchanged. Favicons are unchanged.
- Open: the owner's call on whether the favicon, the `og:image` share card and the landing sign should use the glass mark too. The browser check (`node tools/check.js`) was not run here because Playwright is not installed in this environment.

## 16 Nov 2026 (logo)

- Home page header logo text is now `\7ymera` (backslash, as the owner asked), and so is the landing sign (`.op-id`). Other pages, titles, share previews, manifest and feed keep Alif Najmi.

## Open items (keep this list current)

- **Check on a real GPU / iPhone (owner):** the glass halo fix (premultiplied alpha; if a big ring still shows at rest, it's the scroll aperture from 3.1), smoothness of the gate → chess grid → glass → descent shot, the descent zoom curve, the reverb and gate sounds, touch drag on the satellite, dark mode of the phone HUD, and the reworked twin-rail KL viaduct + portal arches + train light trails.
- **Gold outline** sits ~15 px off the coast at the closest descent zoom; the gate's 2D stars swap for 3D stars as the halves slide away.
- **Card hover shadow** (`.card`, site.css) still transitions box-shadow (overflow:hidden + both pseudo-elements in use).
- **Unused ports kept on purpose** (owner, 22 Nov): `curved-reel.js`, `glance.js` (not loaded, no cost); `glass.js` is used by lab/glass.html.
- **Cosmos clock** on /portfolio/ shows real MYT time, not the dial's scroll time (owner may want them to agree).
- **UTP subject descriptions** in `#studied` are drafts written from coursework files. The owner hasn't confirmed the descriptions yet. (The subject *names and counts* were checked against the owner's transcript on 13 Nov 2026: all 42 match.)
- **DENDROBYTES** (media / community outreach, in Journey) still needs its year from the owner.
- **REQ cards in the opening's outer columns** (REQ-014, 022, 031, 040): the owner hasn't checked the wording yet.
- **Tumble Deck** (`assets/tumble-deck.js`) is no longer used on the page. It's kept because the README documents it as a port.
- **Jom Al-Quran raw project data** (the Database-2024-Project-Uplift zip) contains real-looking personal data.
  Only the scrubbed `assets/db/jom-al-quran.sqlite` is published. Never commit the raw data.

---

## 2026-11-28 · Cross-Repo Note: `alif-manifesto` Blender Real-KL OSM Map & Hero Assets (`2d5a756`, `d3573b0`)

- **Real-World KL OSM Map (`7YMERA/alif-manifesto` @ `2d5a756`):** Added `assets/city/kl_real_roads.json`, `assets/models/kl_city_map.glb` (`440m × 8.23m × 570m`, 13 batched Golden Hour PBR meshes), `assets/models/road_paths.json` (`bus_routes`, `car_lanes`, `plaza_anchors`, `viaduct_anchors`), and `blender/kl_city_map.blend` — all `+Y`-up and aligned to `klcc` `(18,0,-295)`, `menara_kl` `(-62,10,-262)`, `merdeka118` `(-66,0,-186)`, and `exchange106` `(72,0,-198)`.
- **11 Sculpted Blender 5.3 Hero `.glb` Assets (`d3573b0`):** `rapidkl_750_bus.glb`, `lrt_train.glb`, `kl_sedan.glb`, `kl_bus_shelter.glb`, `kl_shoplot_row.glb`, `kl_covered_walkway.glb`, `kl_jejantas_bridge.glb`, `green_viaduct_module.glb`, `roadside_flower_planter.glb`, `shared_space_plaza.glb`, `tropical_tree_cluster.glb` (source `blender/alif_mirage_assets.blend`, full schema in `assets/models/CATALOG.md`).

## 2026-11-27 · Restore Clean Home Gate & Reveal (from `8aae746`)

- **Restored Clean Gate (`assets/home/gate.css`, `assets/home/gate.js`):** reverted the Home gate to the clean `8aae746` design (3-line boot log docking bottom-left above the clock, `100%` bottom-right, clean centered `Enter →` pill button with `border-radius: 999px` preserved on `:focus-visible`).
- **Removed `.rv-code` Backdrop (`index.html`, `assets/home/home.css`):** removed the 6-line code overlay behind `#reveal`. Key `20261127a` on Home gate & reveal assets.

## 2026-11-26 · Fix Home Gate Boot-Code Overlap & Pill Button Focus Radius

- **No-Overlap Ready Layout (`assets/home/gate.css`):** kept `.gate.ready .gate-lines` in flex flow inside `.gate.ready .gate-stage` cleanly between `[ Alif Najmi · Business Analyst ]` and `Enter Experience` instead of absolutely centering it behind both at `top: 50%`.
- **Preserved Pill Button Shape on Focus (`assets/home/gate.css`, `index.html`):** explicitly set `border-radius: 999px` on `.gate-btn:focus-visible` so `site.css`'s `button:focus-visible { border-radius: 6px }` no longer flattens the pill CTA into a rectangle when auto-focused on ready, and deepened `.gate-btn` backing for crisp legibility. Key `20261126a` on `gate.css`.

## 2026-11-25 · Borderless Boot-Code Opening Highlight Retained Behind Home Gate & Reveal

- **Removed Boxed Repo Tree (`assets/home/gate.js`, `assets/home/gate.css`):** removed `.gate-arch` (no card box or file tree above `Enter Experience`).
- **Expanded 6-Line Boot Telemetry Highlight (`assets/home/gate.js`, `assets/home/gate.css`):** lengthened `BOOT` to 6 glowing borderless `>` lines (`mount`, `shaders`, `optics`, `orbital`, `audio`, `lock`) as the opening highlight during boot; once `ready`, `.gate-lines` stays centered in the back of the gate behind `7YMERA` and `Enter Experience` (`z-index: 1`, `opacity: .28`, zero box background).
- **Retained Behind `#reveal` (`index.html`, `assets/home/home.css`):** mirrored the same 6 borderless `>` lines in `.rv-code` subtly behind the WebGL2 liquid-glass `\7` opening (`z-index: 1`, `pointer-events: none`). Key `20261125a` on Home.

## 2026-11-24 · Orbital Dispatch — NASA Satellite X-Ray × KL Ride City Lens Fusion (`/lab/`)

- **Merged Flagship Lab Hero (`lab/index.html`, `assets/play/play.css`):** fused the live Three.js NASA Satellite X-Ray Inspector (`GPM` / `TRMM` / `AIM`) directly into the KL Ride · City Lens street-dispatch map as **`01 · Orbital Dispatch`** (default), alongside 1-click **`02 · Full Satellite`** and **`03 · City Lens`** view modes in `.lab-hero-bar`.
- **Orbital Telemetry Hooks (`assets/home/sat/satellite.js`, `assets/play/sat.css`):** added compact Picture-in-Picture deck mode (`setPip`), orbital target slewing (`slewTarget`), timed X-Ray dispatch pulse (`pulseXray`), projected 3D satellite anchor reporting (`getAnchor`), visibility sync (`syncVisibility`), and `sat-state` events.
- **Synchronized X-Ray Scanner & Live Downlink Beam (`assets/goride.js`, `assets/goride.css`, `lab/index.html`):** docked the 3D NASA satellite into the KL command column with live GPS coordinates (`3.149° N, 101.701° E`), real-time SVG telemetry cone + dashed laser downlink beam (`#orb-beam-svg`) that tracks the draggable 1.45× phone lens pin and snaps onto live dispatched vehicles turn-by-turn across KL, expanding uplink pulse wave on Hold-to-Book, and two-way synchronized **Orbital X-Ray** mode (3D satellite GLSL DataScan + rotating radar sweep & thermal car glow inside the phone lens). Key `20261124e`.

## 2026-11-24 · Unified Site Header Across Every Page & Dedicated Lab Stage Bar

- **Unified Header Markup (`index.html`, `portfolio/index.html`, `play/index.html`, `lab/index.html`, `notes/index.html`, all 13 `notes/*.html`, `resume.html`, `404.html`):** standardized every `<header class="top">` to the same `7YMERA` mark (with `<span class="mark-t">`), identical 5-link `<nav class="nav" aria-label="Site">` (`Home`, `Portfolio`, `Play`, `Lab`, `Notes`), active `aria-current="page"` pill, and normalized `.icon-btn` / `.k-btn` utility controls (fixed misplaced `k-btn` class on note/resume theme toggles and replaced legacy v1 section links on note pages).
- **Unified Header CSS & Zero Mobile Overflow (`assets/site.css`, `assets/home/home.css`, `assets/portfolio/portfolio.css`, `assets/play/play.css`):** added one canonical `UNIFIED SITE HEADER` block (`1240px` max-width, `60px` height on desktop; compact `50px` bar with all 5 links visible and zero horizontal overflow at `390px` width) and removed conflicting per-page mobile header overrides.
- **Dedicated Lab Stage Bar (`lab/index.html`, `assets/play/play.css`, `assets/goride.css`):** moved `.lab-hero-tabs` and `.lab-scroll` into a dedicated non-overlapping `.lab-hero-bar` header strip above the hero canvas so neither KL Ride nor NASA Satellite X-Ray controls ever overlap. Key `20261124d`.

## 2026-11-24 · Home Code-Structure Gate ("Enter Experience"), Subpage Opener Removal & Per-Page 21st.dev Hero Centerpieces

- **Removed Subpage Opener Gates (`portfolio/index.html`, `play/index.html`, `lab/index.html`, `notes/index.html`):** removed `intro-gate.css` / `intro-gate.js` from every page except Home so subpages open straight into their flagship experience.
- **Upgraded Home Entry Gate (`assets/home/gate.js`, `assets/home/gate.css`):** renamed the CTA to **`Enter Experience`**, upgraded the boot log lines to highlight the zero-framework vanilla HTML/CSS/JS + WebGL2/GLSL stack, and added a syntax-highlighted **Code Architecture Blueprint** card (`.gate-arch`) mapping every route & module right above `Enter Experience`.
- **Signature 21st.dev Centerpiece on Every Page:**
  - **Home (`/`):** Code-Structure Gate → Liquid Glass `\7` Logo Reveal + Chess Grid + Project Deck.
  - **Lab (`/lab/`, `assets/goride.js/.css`, `assets/play/play.css`):** upgraded `.lab-hero` with a 2-tab switcher opening live on **KL Ride · City Lens** (`embedded: true` draggable KL phone lens) with 1-click toggle to **NASA Satellite X-Ray**.
  - **Play (`/play/`, `assets/passport.js`, `assets/play/play.css`):** mounted a live sloshing **3D Liquid Pilot Pass** (`WaterCard`) right inside `.hero-play` beside the arcade headline, synced to Flight Log stamps and live arcade high scores.
  - **Portfolio (`/portfolio/`, `assets/portfolio/portfolio.js/.css`):** added a **`3D Liquid Card ↻`** toggle on `.pf-portrait` alongside the GoRide Live Telemetry Ticker & Expanding Arrow-Tile CTAs.
  - **Notes (`/notes/`, `assets/notes-index.css`):** paired the Image Stream Hero & Glassmorphism Folders with a WebGL1 **Waterline Metaball Topic Filter Bar** (`#ni-filter`). Key `20261124c`.

## 2026-11-24 · KL Ride · City Lens Port, Draggable Phone Lens, Expanding Arrow-Tile CTAs & Live Portfolio Telemetry Ticker

- **City-Lens Dispatch Engine (`assets/goride.js`, `assets/goride.css`, `lab/goride.html`):** ported the React/Motion/Tailwind GoRide city-lens hero to zero-dependency vanilla JS (`window.GoRide = { PRESETS, mount }`) with a **Kuala Lumpur** preset (Klang River, KL avenues, KLCC/Bukit Bintang/TRX/Pasar Seni/KL Sentral districts, MYR fares, 12 live vehicles), a **GoRide Classic** preset toggle, **Daylight / Midnight Radar** dark mode, a genuinely **draggable 1.45× magnifying phone lens**, tap-to-drop destination flags, Hold-to-Book fill bar with miniature moving vehicle, full dispatch/trip lifecycle, 5-star driver rating, and optional Web Audio chimes.
- **Lab Cabinet & Command Palettes (`lab/index.html`, `assets/play/play.js`, `assets/palette.js`, `play/index.html`):** added the **KL Ride · City Lens** (`#goride`) cabinet card to `/lab/` with animated preview (`PV.goride`) and wired it into both command palettes and `/play/#goride` redirect.
- **Reusable Portfolio Micro-Interactions (`portfolio/index.html`, `assets/portfolio/portfolio.css`, `assets/portfolio/portfolio.js`):** upgraded both `Download CV` CTAs with the expanding `clip-path` arrow-tile hover sweep + rolling label (`.pf-btn.pf-roll`) and added a live rolling-number telemetry ticker (`#pf-ticker`) in the hero showcasing real verified project metrics. Key `20261124b`.

## 2026-11-24 · Tidepool Liquid UI Port: Lab Sandbox, 3D Contact Card, 3D Pilot Pass & Waterline Metaball Controls

- **Shared WebGL1 Engine (`assets/liquid-water.js`, `assets/liquid-water.css`):** ported Nimbus UI's "Tidepool" Liquid Checkout to zero-dependency vanilla JS (`window.LiquidWater = { CARD_THEMES, WaterCard, Waterline, Checkout }`), keeping both WebGL1 shaders (3D tilting/sloshing glass card with caustics/bubbles/ripples + Waterline metaball drop with spring-coupled stretching and satellite droplets), tuned to 7YMERA's blue/champagne-gold palette (zero magenta/pink), with per-instance SVG IDs, `IntersectionObserver` pause, `prefers-reduced-motion` support, and CSS fallback.
- **Tidepool Lab Experiment (`lab/tidepool.html`, `lab/index.html`, `assets/play/play.js`, `assets/palette.js`):** added a standalone + embeddable `/lab/tidepool.html` sandbox with quick-fill VISA/Mastercard/AMEX/Decline presets, Auto/Form/Wallet Stack toggle, theme & plip-sound controls, plus the `tidepool` cabinet card, animated canvas preview (`PV.tidepool`), and Ctrl+K command palette entry.
- **3D Liquid Contact Card & Waterline Portfolio Controls (`portfolio/index.html`, `assets/portfolio/portfolio.js`, `assets/portfolio/portfolio.css`):** added an interactive 3D `\7ymera` Liquid Calling Card in `#contact` (tilt, flip for direct details, Deep/Sky/Glass theme switcher, splash on email copy) and attached `Waterline` metaball glass drops to `#ba-sim .pf-sim-tabs` and `#role-fit .pf-fit-bar` (auto-syncing with `daycycle.js` light/dark transitions).
- **3D Liquid Pilot Boarding Pass (`assets/passport.js`, `play/index.html`):** upgraded the full Flight Log Passport on `/play/#passport` with a live 3D `WaterCard` whose internal water level fills with stamp progress (`0/8` → `8/8`), levels up from Deep → Sky → Champagne Gold with rising bubbles at `8/8`, flips to show live Arcade Telemetry & barcode, and splashes on PNG boarding pass download. Key `20261124a`.

## 2026-11-24 · Real 3D Bukit Nanas Hill, Stitched 20-Tile Sahne PBR Terrain & Parabolic KLCC Lake Symphony Fountain

- **Baked 20-Tile PBR Terrain & Sculpted Mountain Heightfield (`assets/city/terrain_color.jpg`, `terrain_ao.jpg`, `terrain_h.json`, `.gitignore`):** stitched all 20 4K `textures/Plane*_Base_Color.png` and `*_Mixed_AO.png` tiles in their exact 5×4 `Sahne.obj` world grid order (`470 KB` + `73 KB`) and extracted the real 200,901-vertex elevation heightfield (`6.7 KB`); ignored raw `source/` and `textures/` folders in `.gitignore`.
- **Real 3D Bukit Nanas Hill (`assets/scene.js`, `assets/scene-glsl.js`):** replaced the flat radial disc with a `96×96` world-space terrain grid featuring a sculpted 3D **Bukit Nanas Forest Eco Park hill** (`y = +22.8` summit plateau at `LAY.kl`, widened `CLEAR` radius to `44` so zero neighboring blocks clip its slopes), lifted **Menara KL** (`+22` units along with its `LM` label, `LCUT`/`uLo` lighting cutoffs, beacon, waypoint, and Act 3 flight halo) onto the hilltop, added 160 instanced low-poly tropical canopy trees carpeting Bukit Nanas & open KLCC Park, and wired `uTerrCol`/`uTerrAO` into the ground/hill shader harmonized across Day, Golden Hour, and Night.
- **Rebuilt KLCC Lake Symphony Fountain (`assets/scene.js`, `assets/scene-glsl.js`):** moved the fountain out of Suria KLCC's footprint `(18, 32)` to the completely open KLCC Park plaza `(72, 62)` (54+ units clear of all buildings and outside the viaduct), and replaced the rigid vertical cones with a sculpted stone reflecting pool, subtle underwater gold nozzle rings, and 180 real ballistic parabolic water-spray droplet arcs reacting organically to `SFX.analyser()`. Key `20261123s`.

## 2026-11-23 · Natural KL Basin Flooring, Weather/Fountain/Fireworks/Tour, Score Lab Jam+WAV, BA Simulator, Sky-Rail Dispatch & Plain-English SQL

- **Reworked Natural KL City Flooring (`assets/scene-glsl.js`, `assets/scene.js`):** replaced the flat ground disc with a subdivided Klang Valley basin mesh (`segA=72, segR=26`: flat urban core `r ≤ 420` rising smoothly into rolling Titiwangsa Range foothills beyond `r > 420`) and added a procedural ground shader inside `facadeBody` painting the meandering **Klang River** (with animated day/golden/night ripples), **KLCC Park**, **KLCC Symphony Lake**, **Bukit Nanas Forest Eco Park**, subtle stone **landmark plaza aprons**, organic urban block grain, and wet **Monsoon Rain** sheen/darkening (zero pink, zero extra textures).
- **Overhauled Grand 8-Act KL Drone Flight (`assets/scene.js`, `index.html`, `flight/index.html`):** completely re-choreographed `buildKF()` (verified against `klcc_district.json` and all 4 landmark tower shafts with 0 building hits, 0 sharp reversals, and zero barrel roll) into an explorative cinema route showcasing the new natural geography: (1) Klang Valley arrival swooping low into **KLCC Park & Lake Symphony Fountain** looking steep up Petronas, (2) 295° helical crane-rise & **Skybridge** needle-thread, (3) **Bukit Nanas** forest canopy sweep & 258° **Menara KL** sky-pod halo, (4) **Klang River** canyon glide, (5) **Merdeka 118** 339° faceted corkscrew & continuous-angle spire vertigo, (6) high-altitude ridge swoop & **Exchange 106** crown waterfall dive, (7) elevated **KL Sky-Rail** viaduct chase, and (8) wide **Klang Valley** panorama pull-out; added `KLCC Park` and `Klang River` Free-Fly waypoints, enriched cinema turn banking (`±8°`) & speed-lens FOV (`+11°`), and updated all 6 `.ride-cap` captions on Home & `/flight/`.
- **Monsoon Lightning, Audio-Reactive Fountain, Skyline Fireworks & Guided Commute Tour (`assets/scene.js`, `assets/scene.css`, `assets/sfx.js`):**
  - Added **Monsoon Sheet Lightning** (`boltLine` jagged sky arc + ambient sky flash + procedural Web Audio distant thunder rumble `sfx-cue: 'thunder'`) whenever Monsoon Rain is active.
  - Added the **KLCC Lake Symphony Audio-Reactive Water Fountain** (`ftnInst`: 36 instanced translucent jets at `(18, 32)` beside Petronas) dancing in real time to `SFX.analyser()` bass/treble bands.
  - Added **Skyline Fireworks** over Petronas & Merdeka 118 (Free-Fly `Fireworks` toggle + procedural Web Audio pops; unlocks **Grand Finale** cadence & radius when all 8/8 Flight Log Passport stamps are collected).
  - Added **Guided Station Commute Tour** (`Guided Tour` toggle in Free Fly + `.fly-tour-cap` station story caption pill + clickable Transit Map station glides).
  - Updated **Free-Fly Controls** (`assets/scene.js`) to Minecraft creative-flight feel: dragging right turns the view right (matching `ArrowRight`), `WASD` moves relative to heading, `Space` (or `E`) ascends, `Shift` (or `Q`) descends, and `Ctrl` sprints faster.
  - Fixed **Clouds → Top-Down Skyline Handoff** (`assets/home/home.js`, `assets/home/home.css`, `assets/scene.js`): wake `city-on` early during the Malaysia zoom (`top - 2.1 * vh`, while `#ds-stage` is still opaque), pre-compile loaded model/district shaders silently via `warmFrame()`, snap `curPose`/`cr`/`followCam` immediately to `OVER` (`y = 1250`) inside `wakeScene()`, and tightened `#gl` opacity fade to `.35s` so the top-down skyline is already locked and rendered behind the clouds before they dissolve.
- **Score Lab Upgrade (`assets/sfx.js`, `assets/play/scorelab.js`, `lab/index.html`, `assets/play/play.css`):** added a **5-Track Live Switcher** (*Night Drive*, *The Grid*, *Lounge*, *Arcade*, *Quiet Study*), **4 playable in-key Jam Pads** (`1`–`4` keys or tap, `SFX.jam()`), and an **8-bar Offline `.WAV` Loop Exporter** (`SFX.exportWav(8)` via `OfflineAudioContext`, 16-bit stereo PCM download).
- **Portfolio Interactive Tools (`portfolio/index.html`, `assets/portfolio/portfolio.js`, `assets/portfolio/portfolio.css`):** added the **"Try My BA Process" Requirement Simulator** (`#ba-sim`, 3 interactive stakeholder prompts → Problem Statement, Acceptance Criteria, Data Model & Shipped System) and the **"Hiring For" Role Fit Matrix** (`#role-fit`: *All 41 skills*, *Business Analyst*, *Solutions Engineer*, *Product Builder*) that highlights matching skills and dims non-matching ones in `#toolkit`'s Skill Tree.
- **New Arcade Cabinet + 8/8 Boarding Pass PNG (`assets/play/dispatch.js`, `play/index.html`, `assets/play/play.js`, `assets/play/play.css`, `assets/passport.js`, `assets/palette.css`, `assets/palette.js`):**
  - Added **KL Sky-Rail Dispatch** (`/play/#dispatch`, cabinet 02 — now 6 cabinets total): 60-second rush-hour rail switchboard routing KL Sentral express trains through 3 junctions (*Pasar Seni*, *KLCC*, *TRX*) to 4 landmark platforms (*Petronas*, *KL Tower*, *Exchange 106*, *Merdeka 118*), with animated live cabinet preview, hero carousel slide, local high-score tracking, and keyboard/touch controls.
  - Upgraded **Flight Log Passport** (`assets/passport.js`) with a Canvas2D **"Download Pilot Boarding Pass (.PNG)"** generator (1200×520 stylized navy & gold pass showing stamps, MYT date, arcade scores, and the **Certified Pilot · Grand Fireworks Unlocked** seal at 8/8).
- **Plain-English → Live SQL Query Builder (`assets/db-playground.js`):** dynamically reads `sqlite_master` + `PRAGMA table_info(...)` on whichever SQLite database is loaded (Company 49 tables & Jom Al-Quran 56 tables across `/lab/` and `/notes/`), letting visitors compose plain-English queries (*Group & count*, *Show rows*, *Top values*, *Unique values*, *Count rows* + optional text filter & limit) that generate formatted SQL and execute live. Key `20261123r`.

## 2026-11-23 · Audit & Hardening Pass: Bug Fixes, GPU/CPU Performance, Accessibility & Cleanup

- **Audio & Score Lab (`assets/sfx.js`, `assets/play/scorelab.js`, `assets/play/play.js`, `lab/index.html`):** added `SFX.setTrack()` / `SFX.track()` so opening Score Lab in `/lab/` switches to the 72-bar `Night Drive over KL` score (restoring `The Grid` on close), making the Day / Golden Hour / Night harmony morphing buttons and `Bar X / 72` readout actually work; removed `sfx.js`'s permanent 60 fps idle `pageFrame()` `getBoundingClientRect()` loop (driven by scroll, resize, and `root` class changes instead); skipped building unused `glass`/`cosmos` oscillator graphs and the second 3 s `ConvolverNode` on non-zone pages; fixed the double-`rnd()` bell note check; throttled Score Lab DOM writes and removed per-frame `size()` reads; derived `/lab/`'s dynamic SQL loader `?v=` key from `document.currentScript`; aligned Jom Al-Quran table count to `56 tables`.
- **3D City, Shaders & Weather (`assets/scene.js`, `assets/scene-glsl.js`, `assets/timeofday.js`):** paused `#gl` WebGL rendering on Home whenever `!html.city-on` (saving an entire 3D render loop during Gate, Reveal, Descent, Deck & Doors); wrapped night window/landmark shader loops in `if (uNight > 0.001)` for faster daytime rendering; removed pink blush on Menara KL's foot (replaced with warm ivory to match the no-pink rule); kept landmark & district meshes indexed (~3× less vertex RAM since toon/facade shaders compute flat normals per-fragment via `dFdx/dFdy(vWP)`); exported `TimeOfDay.current()` and stored `klWet` so Live KL rain auto-enables Monsoon Rain on entering Free Fly; cached static Transit Map tracks/stations onto an offscreen canvas; clamped Underground MRT Train-Cam height above the ground plane; skipped hidden phone cockpit DOM updates; paused idle flight drift while `Ctrl+K` is open; removed dead `moonPlace()`, `tK/tM`, `orbitPose()`, `ringUpdate()`, and phantom `heroOn` chase math.
- **Home Pipeline (`assets/home/earth.js`, `gate.js`, `gate.css`, `glass-reveal.js`, `descent.js`):** replaced `earth.js`'s remaining `CanvasTexture` sky with a `THREE.DataTexture` (eliminates iOS Safari canvas-noise speckles) and guarded `cam.updateProjectionMatrix()`; removed `gate.js`'s 6 leaked `.gate-nosound` window listeners, dead `snapshot()`/`split()` code, and dead `gate.css` rules, and disconnected `ResizeObserver` / `visibilitychange` / `focusin` in `finish()`; switched `glass-reveal.js` to DPR 1.5, `texSubImage2D` reuse, and scroll-derived `uEr` without per-frame `getBoundingClientRect()`; lazy-loaded `land.json` in `descent.js` only on 2D fallback and guarded `SB.move` when off-screen.
- **Gates, Palette, DayCycle & Accessibility (`assets/intro-gate.js`, `intro-gate.css`, `daycycle.js`, `palette.js`, `portfolio.js`, `index.html`, `flight/index.html`, `play/index.html`, `lab/index.html`, `notes/index.html`):** added scroll lock, `inert` background, initial focus, focus trap, `Ctrl+K` guard, and cached magnet rect to `intro-gate.js`; removed `daycycle.js`'s unused dark-theme flip at Portfolio startup; completed all 13 notes + `aria-selected`/`aria-activedescendant`/focus-trap + Portfolio `Pin daylight` action in `palette.js`; added `/lab/` + `Building this site` and lazy comparator image preloading in `portfolio.js`; removed `aria-hidden="true"` from `#hud` wrapping clickable `.lm-tag` links; added SRI hash to `flight/index.html`'s `three.min.js`, inline `<head>` dark-mode restore to `/play/`, `/lab/`, `/notes/`, `/flight/`, and `.skip-link` to `/notes/`. Key `20261123q`.

## 2026-11-23 · Clean Home "Enter" Button & Full-Bleed Canvas2D Cinematic Entry Gates Across All Tabs

- **Home Entry Gate (`assets/home/gate.js`, `assets/home/gate.css`):** simplified the CTA pill to clean centered **`Enter`** (removed headphone icon, subtitle, `Best with headphones` footer, and `Enter without sound` option; clicking `Enter` always enables audio and fires Cosmic Warp Drive).
- **World-Class Per-Tab Full-Bleed Canvas2D Entry Gates (`assets/intro-gate.css`, `assets/intro-gate.js`):** rebuilt all 4 tab gates to match Home's production quality with full-bleed pointer-reactive Canvas2D worlds, corner HUD telemetry brackets, live MYT clock, magnetic glowing buttons with text scramble, zero silent-entry clutter, and bespoke exit choreography:
  - **Play (`/play/`):** scrolling cobalt-gold synthwave horizon grid with vector KL skyline silhouette + 3D spinning gold `\7` coin plunging into an illuminated slot → pixel spark explosion + 6× turbo grid + CRT zoom-through into the arcade hall (`Arcade Pulse · 124 BPM`).
  - **Lab (`/lab/`):** real-time 3D-projected Fibonacci particle sphere + radar telemetry + concentric Level-4 reactor rings → core implosion/shockwave detonation + horizontal laser-cut seam + vertical blast-door hatch split (`The Grid · 118 BPM`).
  - **Portfolio (`/portfolio/`):** midnight-navy architectural blueprint drafting canvas with live wireframe KL skyline elevation + golden compass arcs + self-drawing `\7` SVG monogram → vertical gold rule + twin matte-navy folio doors parting left & right (`Executive Lounge · 78 BPM`).
  - **Notes (`/notes/`):** `7YMERA OS` isometric blueprint dot-matrix canvas with floating wireframe folders + terminal boot console → monitor glass dive into the 10 project folders (`Quiet Study · 64 BPM`), followed by the scroll-driven 3D hardcover **Field Notes Journal** book flip (with ribbon bookmark & embossed spine). Key `20261123p`.

## 2026-11-23 · Underground MRT Tunnel Network, Clean Station-Cleared Viaducts & TRX Camera Jerk Fix

- **Underground MRT Corridor (`assets/scene.js`):** removed the lazy encircling outer oval (`outerCurve`) and the tangled diagonal `helixCurve` stabbing through KLCC station. Replaced them with a cross-city **Underground MRT Line (`mrtCurve`)** that dives below ground (`y = -12`) under Merdeka & KLCC through **sculpted glowing Underground Tunnel Portals (`buildPortals`)**, leaves a glowing subterranean X-ray conduit line visible from overhead (`mrtXray`), and surfaces at KL Sentral, TRX Underground, and Ampang Portal.
- **Clean Viaduct Geometry (`assets/scene.js`):** lowered `skyCurve` to a sleek realistic urban viaduct altitude (`y = 30..38`), replaced blocky 4-sided diamond deck tubes with flat segmented instanced box-girder deck plates (`deckInst`), and added `nearStation()` clearance so piers and portal arches never stab through station platforms.
- **TRX Camera Reversal Fix (`assets/scene.js`):** fixed the Merdeka → TRX forward-then-jerk-back bug in `buildKF()` by computing `e0Pt` first (`fR0 = Math.min(96 * fr, dist(C, E) * 0.46)`) and interpolating `fl1..fl3` strictly forward from Merdeka to `e0Pt`. Key `20261123o`.

## 2026-11-23 · Rework Lab Soundtrack ("The Grid · 118 BPM")

- **Lab Score Overhaul (`assets/sfx.js`, `assets/intro-gate.js`):** replaced the discordant 136 BPM acid/glitch experiment with **The Grid · Lab Pulse (118 BPM)** — dark D-minor TRON: Legacy × Blade Runner 2049 analog sci-fi synth featuring a fat detuned dual-saw Moog rolling 16th bass arp (`tronPulse`) with an 8-bar breathing filter sweep, heavy cyberpunk half-time kick/clap groove, and a soaring heroic D-minor synth lead. Key `20261123n`.

## 2026-11-23 · Unique Per-Tab Interactive Entry Gates & Notes PC-to-Journal Book Flip

- **Per-Tab Audio-Unlocking Entry Gates (`assets/intro-gate.css`, `assets/intro-gate.js`):** added GPU-only (`transform` + `opacity`, reduced-motion safe, auto-skipped on `#hash` deep links) interactive opening screens on `/play/`, `/lab/`, `/portfolio/`, and `/notes/` that unlock each tab's unique Web Audio soundtrack on click (with an `Enter quietly` option):
  - **Play (`/play/`):** gold `\7` coin drops into an arcade coin slot with a dual-tone arcade chime, then the CRT arcade screen zooms in to reveal the game hall (`Arcade Pulse · 124 BPM`).
  - **Lab (`/lab/`):** spinning Level-4 Quantum Reactor core flashes and splits the top/bottom blast-door containment hatches apart (`Quantum Reactor · IDM 136 BPM`).
  - **Portfolio (`/portfolio/`):** gold `\7` Executive Dossier parts twin folio leaves left and right (`Executive Lounge · KLCC 78 BPM`).
  - **Notes (`/notes/`):** boots a `7YMERA OS` Desktop PC screen that zooms into the 10 project folders (`Quiet Study · 64 BPM`), then as you scroll down out of the PC folder workspace into `Every note` (`.ni-list`), a 3D hardcover **Field Notes Journal** (`nj-cover`) flips open (`rotateY(-138deg)`) to reveal all 13 write-ups in journal style. Key `20261123m`.

## 2026-11-23 · Fix & Upgrade The Exchange 106 (TRX) Drone Pathing

- **TRX Hero Showcase (`assets/scene.js`):** fixed beat 6 in `buildKF()` where the reworked `skyCurve` tangent + low `0.5` slow factor + look-away tangent caused the drone to skip past The Exchange 106. Now `fl1..fl4` frame TRX's glowing crown directly ahead as you leave Merdeka 118, and `e0..e10` sweep a guaranteed scenic banking arc around TRX (`slow = 1.45`, gaze locked on TRX's crown and glass facade for the first 68% before smoothly handoff-blending onto the sky-rail train chase). Key `20261123l`.

## 2026-11-23 · Eliminate iOS Safari Scroll-Resize Flicker

- **Static `100lvh` Canvases + Toolbar Resize Guard (`assets/home/home.css`, `assets/scene.css`, `assets/scene.js`):** locked `.orbit`, `#gl`, and `#skybg` to static `height: 100lvh` (so they cover the full screen even when Safari's bottom bar collapses without ever changing height or triggering `ResizeObserver`), restored `.ds-stage` to static `100svh`, and guarded `scene.js`'s `resize` handler against mobile toolbar-only height changes (`W <= 820 && innerWidth === W && Math.abs(innerHeight - Hh) < 180`). Key `20261123k`.

## 2026-11-23 · Fix iOS Bottom Sky Bleed During Space Descent & Unique Music Per Tab

- **iOS Viewport Bleed Fix (`assets/home/home.css`):** switched `.orbit` from `height: 100svh` to `position: fixed; inset: 0`, switched `.ds-stage` to `100dvh`, and gated `#skybg` behind `html.home.city-on` alongside `#gl` so the golden-hour sky can never peek out below the Earth stage when Safari's bottom bar collapses.
- **Unique Soundtracks Per Tab (`assets/sfx.js`):** added route-aware procedural compositions (`buildTabBar`) with custom synth voices (`felt`, `chip`, `acid`, `glitch`) and dynamic sound-popover titles — **Home/Flight** (`Night Drive over KL`), **Portfolio/Resume** (`Executive Lounge · KLCC`, warm Neo-Soul Rhodes jazz at 78 BPM), **Play** (`Arcade Pulse · 124 BPM`, chiptune square arps + octave synthwave bass), **Lab** (`Quantum Reactor · IDM`, 136 BPM Euclidean 5/16 & 7/16 TB-303 acid squelch + FM metallic glitch percussion + broken breakbeat), and **Notes** (`Quiet Study · 64 BPM`, calm felt piano). Also fixed `rainL.start/stop` in `setRain()`. Key `20261123j`.

## 2026-11-23 · Fix iOS Safari Confetti Texture Noise Across Entire 3D Scene

- **Zero `CanvasTexture` in `assets/scene.js`:** replaced all `CanvasTexture`s (`glowTex()`, `discTex()`, `fade()`, `bands()`, and `moonTex()`) with pure `Uint8Array` `THREE.DataTexture`s, completely eliminating iOS Safari's Canvas2D fingerprinting noise speckles on the golden-hour sun/glare, train headlight/taillight glow sprites, moon, light beams, and tower bands. Key `20261123i`.

## 2026-11-23 · Keep Liquid-Glass Logo Shape on Scroll

- **Glass Reveal (`assets/home/glass-reveal.js`):** removed the scroll-driven `ap` scale expansion (`plateScale`, `view`), squircle-to-circle morph (`shapeN`), blur/dome distortion, and halo flare in `frameAt()` so the `\7` liquid-glass tile keeps its crisp rounded-square shape and size as you scroll down into `#descent`, fading out cleanly at the bottom of `#reveal`. Key `20261123g`.

## 2026-11-23 · Cosmic Audio Revamp, Smoother Drone Pathing, Clickable Landmark Portals, Time-Lapse, Audio-Reactive Skyline & Live KL Weather

- **Cosmic-Cinematic Audio Revamp (`assets/sfx.js`):** upgraded `epiano` (lush detuned cosmic pad with slow LPF shimmer), `lead` (crystalline airy saw+triangle voice with subtle stereo pan), `bell` (fifth-harmonic celestial chime), `bassNote` (warm deep sub-bass with filtered fifth), `hat` / `clap` / `kick` (softened, tighter cosmic pulse), while preserving the signature `"VOOOM"` descent cue (`E.descend`).
- **Smoother Drone Pathing (`assets/scene.js`):** switched `rideP` and `rideT` in `buildRide()` to `centripetal` Catmull-Rom splines to eliminate corner overshoot; widened curvature/speed smoothing windows in `flightTabs()` (`16`/`14`) with gentler cinema bank (`±0.105`); softened `followCam` (`5.4`), `rideQ.slerp` (`4.0`), and scroll damping (`0.86`).
- **Clickable Landmark Portals (`assets/scene.js`, `assets/scene.css`):** turned the 4 KL landmark HUD tags into interactive portal links with accent CTA pills — **Petronas Twin Towers** → `/portfolio/`, **Merdeka 118** → `/#projects` (smooth-scrolls when on Home), **Menara KL** → `/notes/`, and **The Exchange 106** → `/lab/` — clickable in both the drone flight and Free Fly (desktop & phone).
- **24-Hour KL Time-Lapse, Audio-Reactive Skyline & Live KL Weather (`assets/scene.js`):** added a `Time-Lapse` toggle in Free Fly that orbits while smoothly sweeping `SceneTime` 0 → 2 → 0; added zero-allocation `audioReact()` modulating `railM2` and `gyroM` opacity from `SFX.analyser()` bass/treble; added silent Open-Meteo KL weather fetch (`3.1579, 101.7116`) populating `#cp-gps` (`KL LIVE · XX°C · CLEAR/RAIN`) and auto-enabling Monsoon Rain if raining in `Live KL` mode. Key `20261123f`.

## 2026-11-23 · Cosmic Warp Drive, Wide Outer KL Rails, Adaptive PERF Governor, Train-Cam, Transit Map, Monsoon Rain, Flight Log & Ctrl+K Palette

- **Cosmic Warp Drive (`assets/home/gate.js`, `assets/home/home.css`, `index.html`):** removed `chess-grid.js` from the front page and replaced it with a Canvas2D cobalt/ice-white radial hyperspace warp tunnel that peaks at the Earth handoff and zooms the glassy `\7` logo (`.rv-gl.warp-zoom`) from deep space into place (`transform` + `opacity` only, reduced-motion safe).
- **Wider KL Rail Network + Adaptive PERF Governor (`assets/scene.js`):** added a sweeping **Outer KL Metro Loop (`outerCurve`)** around the wider basin with Sentral and Ampang stations + express trains. Added a startup device tier (`low` / `mid` / `high` scaling DPR cap, tube segment counts, instanced arches/ties, train count, trails, and rain count) plus a live **FPS watchdog (`perfWatch`)** that automatically steps down DPR, hides trails, and halves sim cadence (`simSkip`) if frame time exceeds 31ms so phones and laptops never lag.
- **Free-Fly Upgrades (`assets/scene.js`, `assets/scene.css`, `assets/sfx.js`):** added **Ride Train (Train-Cam)** riding live viaduct trains through the portal arches (tap again to cycle Sky-Line / Outer Metro / Helix Shuttle), toggleable **Interactive KL Transit Map** minimap (live train dots + tap-to-glide stations), and **Monsoon** rain toggle (GPU-light instanced camera-wrapped rain streaks + wet fog + gated Web Audio rain bed via `SFX.setRain()`).
- **Cross-Site Flight Log Passport & Site-Wide `Ctrl+K` Palette (`assets/passport.js`, `assets/palette.js`, `assets/palette.css`):** 8 localStorage discovery stamps with unlock toasts, full Passport bay on `/play/#passport`, and a site-wide `Ctrl+K` / `⌘K` command palette loaded across Home, Portfolio, Lab, Play, Notes, and Flight. Key `20261123e`.

## 2026-11-23 · Epic KL viaduct railway, Free-Fly waypoints & postcard, Score Lab, Inspect Spec & 3 doors

- **3D Railway rework (`assets/scene.js`):** replaced the thin 5-sided rail tubes and boxy stations with an architectural twin-rail KL viaduct (box-girder deck spine, dual parallel glowing maglev rails, under-deck soffit glow), sweeping multi-elevation `skyCurve`, instanced cross-ties, instanced overhead portal arches/gantries framing the drone chase, sculpted tapered viaduct pylons grounding both the ring and sky lines, ribbed vaulted stations with glowing platform safety edges, and kinetic slipstream light trails behind every train. Full Day / Golden / Night `SceneTime` harmony (no magenta/pink).
- **Free-Fly waypoints & Postcard (`assets/scene.js`, `assets/scene.css`):** smooth `tcx/tcz/tcy` camera glide presets (`Skyline`, `Skybridge`, `Merdeka 118`, `Menara KL`, `Exchange 106`) plus a `Postcard` button exporting a stamped PNG (`\7YMERA · KUALA LUMPUR · [TIME] · ALT`).
- **Score Lab (`/lab/#scorelab`, `assets/play/scorelab.js`, `assets/sfx.js`, `assets/play/play.js`, `play.css`):** exposed `SFX.analyser()`, `SFX.stems()`, `SFX.setStem()`, and `SFX.setMood()` to power a live Web Audio stem mixer (Pad, Bass, FM Keys, Glass Lead, Swell/Air, Drums), Day/Golden/Night harmony switcher, and Canvas2D spectrum + oscilloscope cabinet in `/lab/`.
- **Front page (`index.html`, `project-deck.js/.css`, `home.css`, `orbit.js`):** added `Spec` BA case-file drawer (`Problem / BA Spec / Shipped Outcome` + write-up link) to all 6 project cards; removed per-frame `filter: blur()` from `project-deck.js` (transform/opacity only); upgraded `#doors` to 3 doors (`Portfolio`, `Lab`, `Play`); fixed `orbit.js` `"clientWidth of null"` race on early resize.
- **Polish:** added 701–960 px tablet HUD rules in `scene.css` (fixes picker/compass and horizon/caption overlaps); fixed `12 notes` → `13 notes` in `notes/index.html` and `portfolio/index.html`; updated `404.html` branding to `7YMERA` with Lab & Play waypoints. Key `20261123d`.

## 2026-11-21 → 23 · Session summary: 3.0 to now (one long chat)

The whole arc, so the next chat can pick up without the transcript. Details are in the entries below and the README version table (3.0–3.5).

- **3.0 (21 Nov):** the site split in three. `/` became a cinematic front page (liquid-glass `\7` reveal ported from 21st.dev, orbit → KL descent, drone flight with a Plain / Golden / Night picker, project deck, doors). `/portfolio/` is the recruiter page with a scroll day cycle. `/play/` is the arcade. New sound engine and cursor.
- **3.1 Solstice:** Gemini's branch merged (optical airlock, Live KL mode, free fly unlock, two new cabinets); README rewritten with early/middle/latest eras.
- **Between 3.1 and 3.2:** descent from the top view; picker made foldable; glitching letters; portfolio back on the city with a light dusk (no dark flip) and readable panels; notes camera pulled out of a building; Play hero became a full-background slideshow; Skyline anatomy cleaned; free fly with WASD, hints and time buttons; Notes as folders (three pinned, a note about this site, a "master file"); portfolio notes as one centred row.
- **3.2 Immersion:** glass rests glossy (no replay), sound on by default with glass / cosmos / city zones and cues, NASA satellites, every Malaysian rail line on the descent map, one continuous drone sequence, chrome fades in at drone level.
- **3.3 Orbit hero:** big lit satellite with the Mirage DataScan x-ray, plexus, flare; sound on everywhere; rail map as plain coloured lines (no names, legend or toggle); no sound pill; Live KL by default; chase train removed after a doubled-train bug; finale buttons clear of the horizon gauge.
- **3.4 Gate and lab:** a Get started gate over a NASA Earth (owner's GLB textures, reprojected) that unlocks audio; satellite moved to a new `/lab/` that opens on it; `/play/` games only; SQL toys moved to the lab; perf pass (scrollbus, deferred city models, `#skybg`, DPR 1.5, no animated blur); audio pass (one AudioContext, shorter reverbs, gated loops).
- **3.5 One shot:** the gate's Earth carries into the reveal; the glass refracts it; scroll flies it to "408 km up" and onto Malaysia (map misregistration fixed with `reg()`), into the flight. Gate on every load; cosmos on /portfolio/; slb-screens in the feed; Blue Marble credit.
- **After 3.5:** chess-grid entry (plain-JS port), boot HUD kept on the gate, glass halo guard; Hide HUD toggle and a 70vh hold before free fly; glass reveal shows only the name; satellite starts zoomed out with a smaller x-ray; Notes index on one centre axis; lab and game views fill the screen; calm phone HUD.
- **Decisions the owner made:** keep plain JS (no React / shadcn / npm; 21st.dev components get ported); golden hour allowed as a uniform blend; light mode default; big obvious controls; no magenta/pink, no Maybank sign, moon locked, no barrel roll.

## 2026-11-23 · Calm drone HUD on phones

- Phones (<=700 px) only: `scene.css` (PHONE HUD block at the end), `timeofday.css` (row pill + open sheet), `scene.js` (landmark tags), `index.html` (`Skip<span class="fs-l"> the flight</span> ↓`). Top strip is the compass plus one 48 px icon Hide HUD button; REC, ALT rail, drone ID, speed, horizon, corner brackets, heading box and the scroll hint are hidden. Bottom is one row (Skip, View pill) with the compact caption (number + title on one line, one line of text) above it. Finale: "Fly it again" and "Free fly" stack full width above the row and the caption hides; free-fly times are a 2x2 grid in the same slot. Only the landmark nearest the centre keeps a tag, flipped to hang left near the right edge, kept clear of the strips. Opening the View picker hides the stack. Desktop unchanged. Open: the "Keep scrolling" hint is gone on phones.

## 2026-11-23 · Lab and game views fill the screen

- `assets/play/play.css` (immersive + arcade blocks at the end; `.stage` grid fix `minmax(0,1fr)` stops a 390 px overflow), `play.js` (sets `data-v` on the stage), `lab/index.html` (`.hx-dock`), `lab/glass.html` + `lab/liquid-glass.html` (embed styles; liquid-glass gained `?embed=1`), `arcade.js` (Last Train fits 640–1000 world units wide, 270 high unchanged, spawns just off the visible edge). Every lab view and game fills the view under a dark header; controls float on dark panels; big Jump button bottom-centre. SQL toys left as they were (readability). Checked at 1920/1300/390, light and dark, all 6 lab and 5 play cabinets: no errors, Esc works. Key 20261123b.

## 2026-11-23 · Notes index on one centre axis

- `assets/notes-index.css` rewritten: one container width (`--ni-w`, the top bar's 1128 px) for every section; centred hero card; the image stream is a flat full-width band centred on the page (lost its tilt on purpose); centred section heads; folder grids flex-wrap so a short last row sits on the centre; note list in the same container, odd last card centred. Measured: every container 0 px off the viewport centre at 1920/1440/1300/768/390, light and dark (was -268 px for the hero, +299–454 px for the stream). Satellite: starts zoomed out, smaller x-ray. Key 20261123a.

## 2026-11-22 · Glass reveal: just the name

- The tag line under ALIF NAJMI ("Business analyst who builds what he specifies.") was removed from `#reveal` (owner); `home.js` guards the missing element.

## 2026-11-22 · Data toys to the lab

- Company SQL, Jom Al-Quran SQL and Join Atlas moved from /play/ to /lab/ (own bay 02 "Data toys" below the experiments). `LAB_IDS` in `play.js` updated; /play/'s head redirect also maps `#sql-company`, `#sql-jom`, `#atlas`; /play/ lost `join-atlas.css` and the SQL view; cabinet counts on /play/ now 5. Scripts stay lazy (`mountSql`). README Play and Lab sections updated.

## 2026-11-22 · Hide HUD in the drone view; a hold before free fly

- `scene.js` + `scene.css`: a big "Hide HUD" toggle (top right of the flight, front page only; /flight/ has its own UI switch) hides the cockpit, captions, picker, skip, hints and finale buttons; remembered in localStorage `hud-off`.
- Take control bug (owner's screenshots: the finale buttons stayed up while the stage slid away under the next section, so free fly opened half off screen): the ride now ends BUFV = 0.7 screens before #enter's pinned end (#enter 1250vh → 1320vh, so the flight's pacing is unchanged), the finale buttons hide once the stage starts to leave, and Take control scrolls back onto the pinned stage before the page locks. Checked: from past the end, free fly opens with the stage at top 0. Key 20261122x.

## 2026-11-22 · Chess grid entry, boot HUD kept, glass halo guard

- `assets/home/chess-grid.js`: plain-JS port of the 21st.dev Chess Grid Transition (Hyperiux Vault), Web Animations, transform only. Get started now covers the gate with navy blocks (gold hairline), hands the Earth over, and the blocks sweep away onto the glass; the split seam is the fallback.
- Gate ready state keeps the boot sequence: log bottom-left, 100% counter bottom-right, progress line, clock and KL marker (FLIP glide, transform only).
- Glass halo (owner's screenshot: a huge blurred rounded outline and haze over the Earth): not reproduced on software GL. Likely cause: the shader wrote straight alpha, leaving full-strength halo/ripple colour in near-zero-alpha pixels up to ~1.4 plate widths out, which a premultiplied compositor adds as light. Fixed by premultiplied output with exact zero outside, no ripple over the Earth, halo cut close to the tile; nav gets a dark text-shadow. If a ring still shows on a real GPU, the next suspect is the scroll aperture (scales the plate 2.35x). Key 20261122w.

## 2026-11-22 · 3.5: the \7 on the Earth, one shot from gate to KL

- New `assets/home/orbit.js` (OrbitStage): one fixed `#orbit` OrbitEarth canvas behind #reveal and #descent. The gate hands its live Earth over (`window.__orbitEarth`, `attach()`), the glass shader samples the Earth canvas per spectral tap (re-uploaded each Earth frame), the limb rises behind the tile, scroll eases the camera to the 408 KM UP frame, then zooms/tilts onto KL with the gold outline, rails and reticle registered via `OrbitStage.project()`. Earth fades by p .4, disposed at .9; the city hand-over at .88 is unchanged. Reveal is dark space in both themes.
- `earth.js`: zoom/tilt/pin/sunK view params, `project()`, `setSpace()`, `attach()`; an affine `reg()` fixes the NASA map's ~4° misregistration over South-East Asia. descent.js keeps its 2D Earth only as a fallback.
- Also today: gate on every front-page load (scroll back to top), cosmos on /portfolio/, SQL toys on /lab/, slb-screens in the feed, Blue Marble credit. Key 20261122v.
- Not verified: real-GPU smoothness, the limb-rise timing after the gate, descent zoom curve on a real GPU; the outline is ~15 px off at the closest zoom; a subtle star change as the gate halves slide away.

## 2026-11-22 · Cosmos back on the portfolio

- Owner asked to apply cosmos: `cosmos.css`/`cosmos.js` (key 20261122t) now load on `/portfolio/` only: stars, an orbit arc with AIM/GPM over the 3D sky, corner brackets, and at 1320 px+ the left telemetry readout and right descent rail. No page errors, no sideways scroll at 1440 and 390. Note: its clock is the real MYT time, while the portfolio dial shows the scroll's time of day.

## 2026-11-22 · 3.4: Get started gate, /lab/ split, performance and audio pass

- **Gate** (`assets/home/gate.js`, `gate.css`, `earth.js`, `home/earth/*.webp`): a Get started screen on `/` over a NASA Earth (owner's GLB textures reprojected to equirect; clouds/lights/spec from three.js examples, eoimages.gsfc.nasa.gov was blocked). Its click unlocks audio (`gate` cue). Once per session; `?gate=1` forces, `?gate=0` skips. glass-reveal and home.js's 6.5 s fallback wait for it.
- **Lab**: the satellite inspector left `/` (teaser removed too) and opens `/lab/` as a live hero (`satellite.js` `hero` mode); lab cabinets moved there; `/play/` is games + SQL toys + egg (8 cabinets); old `/play/#sat|orbit|lab|glass|anatomy|lglass` redirect. Lab link in the nav on /, portfolio, notes index, play, lab. `#descent` 700svh with hold .2 → 600svh, no hold; ride still starts at 0.88.
- **Audio** (`sfx.js`): one AudioContext (suspend/resume), engine built on first gesture, stale-clock resync, reverbs 6.4/5 s → 3.4/3.0 s, zone-gated noise loops, readPage per rAF only while on, voice caps, dead hint code removed.
- **Perf**: `assets/scrollbus.js` (one scroll + pointermove dispatcher, reads before writes) used by descent, deck, scene, delight, daycycle, cursor, home, extras, folders, halcyon, glass; `#skybg` fixed layer replaces `background-attachment: fixed`; front page defers the district JSON and landmark models to after first paint; DPR cap 1.5 everywhere; no animated blur in site.css; fewer `will-change`.
- Measured (Playwright, CPU ×4, software GL, so noisy; / measured with ?gate=0 after): long tasks 1300 px 16 / 8.1 s → 11 / 5.1 s, 390 px 22 / 7.2 s → 25 / 6.3 s; satellite requests on / 2 → 0; requests 45 → 37–39; scroll-frame averages fell but are dominated by software GL.
- Not done: P15 `.card` shadow (overflow:hidden and both pseudo-elements in use); P17 nothing to measure (no `.aurora` on live pages); P6 moot (cosmos.js not loaded); feed entry for slb-screens held for the owner. Not verified: real-GPU fps, how the gate and the new reverbs sound, real touch.
- Open questions for the owner: cosmos layer restore or drop docs; delete curved-reel/glance/glass.js or keep; slb-screens in the feed; SQL toys on /play/ or /lab/. Key 20261122s.

## 2026-11-22 · Finale buttons clear of the horizon gauge

- The cockpit horizon gauge (`.cp-adi`, bottom centre) sat under "Fly it again" and "Take control · Free fly". `scene.js` now sets `html.fly-end` while the finale buttons show, and `scene.css` hides the gauge then. Not screenshot-verified (software GL never reaches the finale). Key 20261122r.

## 2026-11-22 · Chase train removed

- `scene.js`: the hero train (driven by the scroll for the drone chase) is gone, and the spacing rule from the last entry is reverted. The chase camera still follows `heroS` along the sky rail; the timed trains run as before. Key 20261122q.

## 2026-11-22 · No more doubled trains

- `scene.js` railUpdate: the parked/chased hero train shared platforms with the timed sky-line trains, so two could sit in one place (owner's screenshot). A timed sky train now keeps a train's length plus a car clear of the hero, holding behind it or staying ahead. Key 20261122p.

## 2026-11-22 · Live KL by default

- `timeofday.js`: with no stored choice and no `?time=`, the flight starts on Live KL (the real MYT time). A picked mode is still remembered. Key 20261122o.

## 2026-11-22 · Rail lines as pure design; README caught up

- Descent rail layer is now just coloured lines: no station dots or names, no tags, no train beads, no Klang Valley label box, and the toggle + legend card are removed from `index.html` (code paths in `descent.js` are switched off with `if (false)`; the `.ds-rail`/`.rl-*` CSS is unused). README: Mark, Descent, Music and Sound rows updated for 3.2/3.3. Key 20261122n.

## 2026-11-22 · No sound pill

- `sfx.js`: the "Sound on · tap anywhere" pill is gone. Sound tries to start at page load (plays at once where the browser allows autoplay); otherwise the first click, tap or key starts it silently. Browsers cannot be forced past that. Key 20261122m.

## 2026-11-22 · Hero satellite with the mirage x-ray (3.3)

- Orbit chapter opens on a big hero satellite (`assets/home/sat/satellite.js` rewritten): PBR look per material, PMREM space env, ACES; plexus, lens flare, follow label. DataScan x-ray re-made from the mirage study: a cursor-targeted, speed-grown, noise-edged reveal with a comet trail over the whole model, closing ~1 s after the cursor stops. GPM/TRMM/AIM as big tabs; Explode with part labels; X-ray sweep button (key x). The Inspect overlay is gone.
- `#descent` is 700svh with `data-hold=".2"`: the satellite owns the first 20%, then flies past and the KL zoom runs; the flight still starts at 0.88.
- Sound on by default on every page. Rail map: every line drawn plainly, no status chips. Sound hint sits under the site bar on phones. Key 20261122l.
- Open: no real-GPU fps check, real touch drag untested, GPM x-ray at 390 untested.

## 2026-11-22 · Immersion pass (3.2)

- Front page: the glass reveal plays once and rests glossy (sheen, breath, pointer rim light), no replay. Sound is on by default on `/` (starts on the first tap/click/key; scroll can't start audio), with glass / cosmos / city zones and cues.
- Orbit chapter: NASA satellite inspector (`assets/home/sat/`, GPM/TRMM/AIM .glb, Draco, three r128 loaders from jsdelivr): Inspect button, drag/zoom, x-ray on hover, explode slider.
- Descent map: Malaysian rail layer (KTM West/East Coast, ECRL "opening 2026–27", Port Klang/Batu Caves, KLIA Ekspres, RTS Link, Penang LRT, Sabah in the legend), toggle + legend.
- Flight: starts from the top view, chrome fades in at drone level, picker pill beside Skip, compass at top. Sound hint moved to bottom centre. Key 20261122j.
- Open: GPM inspect not tested (282k tris, software GL too slow); no real-GPU fps check; confirm ECRL/LRT3/Penang statuses with the owner.

## 2026-11-22 · The "master file"
- Owner: make See all a folder too. `folders.js` takes `link`, `hint`, `metaText`, `linkLabel` on a folder: such a folder (`.fd--master`, dark navy in `portfolio.css`) peeks its files open on hover and is one big link. The portfolio row ends on "All notes · Master file", linking to /notes/. Folders 310 px, gap 28 px so all four fit at 1440 px. Key `20261122i`.

## 2026-11-22 · Portfolio notes: one centred row ending on "See all"
- Owner: the 2 + 1 folder layout looked lopsided. `#notes` is no longer `side-l`: a centred heading, then one full-width row (`.nb-rail`, scrolls sideways with snap, arrows under 1500 px) of the three pinned folders ending on a dark "See all 12 notes" card. Key `20261122h`.

## 2026-11-22 · Notes: folders everywhere, three pinned, a note about this site
- New note `notes/portfolio-site.html` ("Building this site", 22 Nov), images in `assets/notes/site/`; added to `notes/index.html`, `sitemap.xml` and `feed.xml`.
- Portfolio `#notes`: three pinned folders, TaskMatch (studies), This site and Graduation (owner swapped the random third for the convocation); "See all 12 notes".
- `/notes/` rebuilt (`assets/notes-index.css`): shared top bar, a full-width image stream at a softer angle (34 degrees, not 78), Pinned (This site, TaskMatch, Graduation, centred), Every project newest first, then the list of every note. Key `20261122g`.

## 2026-11-22 · Free fly with WASD, a foldable picker, Play's background slideshow, readable At a glance
- Free fly (`scene.js`): WASD moves along the ground relative to the view, Q/E down/up, Shift faster, arrows turn and zoom; a key sheet on the left and Day / Golden hour / Night / Live KL buttons on the right (`.fly-free-hint`, `.fly-free-time`). Fixed Gemini's bug: `overflow:hidden` on html and body made body the scroller and threw the sticky flight overlay off screen, so the free-fly buttons were invisible; the page is now held still by catching wheel, keys and touch.
- `timeofday.js`: the HUD picker folds (a big View tab) instead of disappearing; it folds itself mid-flight and in free fly, and you can open it any time.
- `/play/`: the hero's whole background is the slideshow now (Last Train on its own renderer, the other cabinets' previews full bleed with a dark scrim behind the title), controls top right.
- Portfolio: full-width sections (At a glance, Work, Credentials, Activity, Why) keep a light sheet again so they read over the city; the side sections stay bare. Notes camera pulled back (it sat behind a building). "Merdeka Maybank" labels renamed Merdeka 118. Key `20261122f`.

## 2026-11-22 · Play: a showcase in the hero, a clean Skyline anatomy
- Owner: the cabinets felt hidden and the anatomy lab looked like white noise. `play.js` (`HS`): the hero now has a big live screen on the right that turns through nine cabinets every 5 s (games, labs, a data toy), with big arrows and dots; the title's second line ("the skyline." / "the last train." / "with buildings." ...), the lede and Insert coin follow it, and a click on the screen plays it. Pauses on hover and focus, no auto-turn with reduced motion.
- `anatomy.js`: the mesh kept every Nth triangle, so it was full of holes and read as static; it now keeps the 3000 largest faces (1400 glass), fits the stack's height, and draws no outline on every triangle (only the picked stratum). Key `20261122d`.

## 2026-11-22 · Portfolio back on the city, a light dusk instead of night
- Owner: the centred panel looked plain and the night was too dark and hard on the eyes; wanted the old side layout with the camera showing the landmarks, and the grey wash at the day/night flip gone. `portfolio.css`: the sheet behind every section is gone; Notes and UTP sit left (`side-l`), Experience right (`side-r`), the split skill tree is back, and the `#workstage` (Menara KL) and `#merdekastage` (Merdeka 118) spacers return so the director's shots show again.
- `daycycle.js`: the end of the cycle is a light dusk (`DUSK` tokens: periwinkle paper, navy ink) instead of the dark theme, the sky ends lilac and peach, the city stops at t 1.7 (windows lit, sky light), and `data-theme` never flips, so there is no grey crossover. Dial says Day / Golden hour / Dusk. Key `20261122c`.

## 2026-11-22 · Descent from above, picker steps aside, glitching letters
- Owner: the descent should end looking down on the skyline from above and ease into the drone angle. `scene.js`: on the front page (`#descent` present, `HOMEDS`) three director keys hold a straight-down view (radius 4 to 6, 1250 to 980 high) as the clouds clear, then tilt into the flight's first shot (`END`); the flight now starts at the top of `#enter` instead of one screen earlier, so the director reaches `END` exactly where the flight takes over.
- Owner: Menara KL's label was hidden behind the view picker. `scene.js` sets `html.ride-mid` between 5 % and 90 % of the flight; `timeofday.css` fades the picker out then. It is there at the start and at the finale.
- Owner: letters should glitch now and then. `fx.js`: every 2.6 to 6.8 s one visible heading, label or nav link (plain text only) swaps a few letters for glyphs for about 0.2 s with a colour split, then restores. Off with reduced motion; opt out with `data-noglitch`. Key `20261122b`.
- README rewritten for the three pages (eras in the version history, page tables, new screenshots in `docs/screens/v3-*`).

## 2026-11-22 · 3.1 Solstice (Gemini, merged from `feat/v4-solstice`); Liquid Glass Lab canvas sized by Claude
- Built directly on the zero-build plain HTML/CSS/JS stack (no framework migration), respecting all scene colour & performance rules in `CLAUDE.md`. Key `20261122a`.
- `/` front page: pointer-tracked prismatic rim light + scroll-driven circular aperture morph (`glass-reveal.js`, `home.js`); Halcyon-style city hover probe & pulsing great-circle arcs from KL (`descent.js`, `home.css`); chromatic accent-synced Project Deck stage glow, specular rim, and counter (`project-deck.js`, `.css`).
- Flight & time of day: added **Live KL (MYT)** 4th mode synced to UTC+8 (`timeofday.js`, `.css`) and **`Take control · Free fly`** momentum-damped 3D orbit at the flight finale (`scene.js`, `.css`).
- `/portfolio/`: fixed the logged `t = 1.5` grey-on-grey contrast dip by separating ink vs surface crossover curves, and added a clickable **Pin daylight** lock + simulated MYT solar clock on the dial (`daycycle.js`, `.css`).
- Audio & `/play/`: layered scroll-velocity band-pass wind rush during Descent & Flight into `sfx.js`; added two new `/play/` cabinets (13 total): **Skyline Anatomy** (`assets/play/anatomy.js`, `.css` — real KL landmark meshes sliced into 5 explodable architectural strata) and **Liquid Glass Lab** (`lab/liquid-glass.html` — live WebGL2 shader controls + custom SVG input).

## 2026-11-21 · 3.0: front page, portfolio, play, time of day
- Owner asked for: the 21st.dev liquid glass logo reveal on the front page, the scroll-stacking project deck, a proper soundtrack and a cooler cursor, a portfolio for recruiters on its own page, games on another, scroll turning the portfolio from day to golden hour to night, and a Plain / Golden / Night choice for the drone view. Built by five parallel agents with disjoint files, integrated here. Key `20261121b`.
- `/` new front page (`assets/home/`). `/portfolio/` is the old home page reworked for recruiters (CV/Email/LinkedIn/GitHub up top, At a glance, Highlights switch); notes, resume and 404 links now point at `/portfolio/#...`. `/play/` arcade hall with 11 cabinets and the new Skyline Stack, gamepad support. `SceneTime` + `timeofday.js` + `daycycle.js`; golden hour rebuilt as a uniform blend. `sfx.js` rewritten as a 72-bar composed piece; `cursor.js` replaces the fx.js ring. Flight progress on `/` now ends at the bottom of `#enter`.
- Checked: `node tools/check.js` passes on every page (1300 and 390 px). Not checked: a real phone, a real GPU frame rate, the music by ear (WAV renders were made for the owner).
- Open: the old `#theme-btn` stays on `/` and `/play/` (it now cycles SceneTime); the day/night flip briefly reads grey-on-grey near t 1.5 on the portfolio.

## 2026-11-20 · The score and the sky: city and space as the themes
- Owner: make the music fit the city/space/Halcyon theme and make space a major background theme. `assets/sfx.js` rewritten as a generative score (pad on two detuned saws per voice gliding between chords every ~12.6 s, sub, glassy shimmer, bell pings, convolution reverb, brown-noise traffic hum, 76 BPM plucked arpeggio, trains with rail clicks and a two-note station chime). `scroll progress` mixes space (top) into city (down the page); `data-theme` picks night (Am9, Fmaj7#11, Cmaj9, G6/9) or day (Cmaj9, Em7, Fmaj9, G6) progressions. Measured through an analyser (`?sfxdebug`): running, peak about 0.18 and RMS about 0.05 before a master rise from .55 to .85, no clipping. Not listened to by ear: please judge the taste and tell me what to change (tempo, busier or sparser, louder).
- `assets/cosmos.js` + `cosmos.css`: a canvas sky layer over the top of the city (stars with depth parallax, haze, comets, an orbit arc with AIM and GPM; fades out lower so it never sits in front of buildings), telemetry (`ALT` from 408 km, phase, KL coordinates and clock), a descent rail whose ticks link to the sections, viewfinder corners, and an orbit ring turning behind each `.sec-head`. Hidden during the flight, Highlights mode and print; paused while an arcade game runs or the tab is hidden. Key `20261120m`.
- Checked in the real 3D scene at 1440 px (light and dark) and at phone width (rails hidden under 900 px, rail and readout under 1320 px). Not tried on a real phone.

## 2026-11-20 · The Mirage study, applied
- Owner confirmed the `research/mirage-analysis` scan in the Halcyon repo is theirs and asked to study it and use it. Read the README, `KNOWLEDGE_TRANSFER.md`, `PLAYCANVAS_NOTES.md`, the scan's report/text and screenshots. Findings: a PlayCanvas page with 7 scenes on 14 camera keyframes over about 24,000 px of scroll, a scroll gate on the intro, snap points, and a kit of effects (HaloSatellite lens flare, DataScan cursor reveal, Plexus, RingPulse, Spacecloud, chromatic transition, bloom and grain, text scramble and typewriter, 17 named audio slots, an "AUDIO" meter button, bracketed "enter" button, `+` HUD labels).
- Applied, all written fresh in plain JS/CSS (nothing from the scanned files, its brand, audio or models was copied; the scan page itself carries another handle, so only technique was taken): `assets/sfx.js` (global sound, header meter button `#sfx-btn`, `sec-change` event from `delight.js` drives chimes, scramble in `fx.js` plays decode tones; the arcade's Sound button now drives the same switch), `fx.js`/`fx.css` (press ripples, theme pulse, chromatic h2 arrival, bracket-corner buttons, `+` labels, `_` caret), and in `halcyon.js` a lens flare with chromatic ghosts on KL and satellites, a cursor-proximity scan lens on both stages, a plexus around AIM, a hazy drifting backdrop in the lab and a Plexus form. Key `20261120j`.
- Fixed on the way: my first sound button had its own tap-area `::after` that covered the theme button (clicks were swallowed); removed.
- Not done, on purpose: scroll snap points and a scroll-gated intro (they change how the site scrolls: ask the owner first), shader warm-up of the 3D scene, a PlayCanvas-style bloom pass. Pointer parallax on the camera already exists in `scene.js`.
- Not tried on a real phone. Sound only tested for state, not by ear.

## 2026-11-20 · Halcyon ideas brought in (globe, particle lab, cursor, scramble)
- Owner pointed at their private `7YMERA/halcyon` repo (read only, cloned to `/home/user/halcyon`, nothing from it was edited or pushed). Studied README/HANDOFF/STUDY/AUDIT and `src/lab.js`. Ported to plain canvas 2D (the site's three is r128 and a second WebGL context is a phone risk): `#halcyon` section with Orbit and Particle lab (`assets/halcyon.js`, `.css`), the land bitmap `assets/halcyon/land.json` (21 KB, built from Halcyon's `countries-50m.json`, Natural Earth public domain), and `assets/fx.js`/`fx.css` (cursor ring with a Drag/Jump label over the canvases, header name re-scrambles on hover, section labels decode once, three 4.5% rules at 1100 px+). The lab's landmark forms read the portfolio's own `assets/city/*.json` (fetched on first use).
- NOT taken: anything from `research/mirage-analysis` (a scan of someone else's site) or the GPL study repo; no Halcyon code was copied verbatim (it is the owner's own, rewritten for 2D). Credit line on the section: Natural Earth, NASA models, link to https://halcyon-xmr.vercel.app/ (the public deploy).
- Tested at 1300 and 390 px with WebGL switched off in the test browser (software 3D is too slow): no errors, no sideways scroll. Not tried on a real phone. Keys `20261120g`.
- Ideas left: comets and depth-parallax stars (the city has no starfield), the Halcyon descent as an intro, ghost vertical chapter text, Halcyon's sound, an exploded view of the real model meshes (not just points).

## 2026-11-20 · The arcade (three games after the Journey)
- Owner asked for a game section. `#arcade` sits between Journey and the flight: Last Train (canvas runner, colours read from the page tokens so both themes work), Scope Creep (28 cards, each with a one-line why), Spec Match (8 tool/project pairs from the site). `assets/arcade.js`, `arcade.css`; chip in *This is me*, Ctrl+K entry, `j`/`k` stop, Highlights mode hides it. `scene.js`: a hold key for `arcade` in `DIR`, and `html.arc-on` (set while a game runs) drops the city to about 8 fps and stops the idle-drift speed test counting those slow frames. Key `20261120e`.
- Tested with a bot (survived 25 s, score 1850), a full Scope Creep round, and a full Spec Match (8 moves), at 1300 and 390 px, light and dark, WebGL switched off in the test browser because software 3D ran at about 1 fps. Not tried on a real phone: check the runner's frame rate beside the live city.
- Ideas left: a global high-score board would need a backend (not added), a fourth game, gamepad support.

## 2026-11-20 · Quality-of-life layer (owner asked for fun, clarity, interaction)
- New `assets/delight.js` + `delight.css`, linked from `index.html` (css also on `resume.html` for print). Shortcuts sheet (`?`), `j`/`k`, `t`, `/`; tab title follows the section; KL clock + Share chip in Contact (`#kl-clock`, `#share-site`); labelled Back to top; print rules; hidden train (5 clicks on the name, or Ctrl+K). Quick-jump entries use `#do-...` hrefs that delight.js intercepts. Key `20261120b`.
- Checked at 1300 and 390 px in software-rendered Chromium: no errors, no sideways scroll. Not tried on a real phone. The existing Highlights mode already covers a recruiter brief, so none was added.
- Ideas not done: calm-motion toggle, per-note reading progress already exists, accent themes (scene colour rules).

## 2026-11-19 · Kracked Devs and Credly links
- Added both profiles as chips in "This is me" and the contact section, to the JSON-LD `sameAs` and to the command palette. Credly uses the public profile URL (https://www.credly.com/users/muhammad-alif-najmi-md-hisamudin), not the private `/edit/badges/credly` page the owner pasted. Did not open either profile (no fetch access), so the Kracked Devs link is untested.

## 2026-11-19 · Name changed to 7YMERA
- Owner asked for plain `7YMERA` instead of `\7ymera`: tab title is now `7YMERA · Alif Najmi` and the header mark reads `7YMERA` (index.html only). No CSS/JS change, no key bump.

## 2026-11-19 · Site matched to the new résumé (19 Nov 2026)
- CV and skill tree tidied: the "AI evaluation" branch became "Testing & AI tools". The Claude/ChatGPT/Gemini/Bedrock/Claude Code/Kiro line moved into Business Analysis.
- Axrail role, summary, "Testing & Quality" skills line and FRD/FRS/FSD done in `tools/cv/cv.html`; `resume.html` regenerated with `tools/cv/web.py`. Home page Axrail wording (lede, Work card, journey, typed words) now includes healthcare and the test packs / UAT / prototyping angle. No client names.
- New public (phone-free) PDF from the owner swapped into `assets/Muhammad-Alif-Najmi-CV.pdf` (checked: no phone number); PDF link key now `cv20261119a`. Note `tools/cv/build.py` would regenerate it from `cv.html` and overwrite the owner's Word-made file; don't run it unless asked. The PDF is a shorter two-page version (it omits some projects the site keeps).

## 2026-11-14 · Warp reel tried in the opening, then REVERTED (owner did not like it)
- REVERTED at the owner's request: the curved reel is back and `assets/warp-carousel.js` is deleted. Do not try the Warp Carousel there again. What follows is what was tried.
- Owner supplied Louis Studios' "Warp Carousel" (React/TS/Tailwind, 21st.dev) and asked for it on the curved reel only. Not installed as React (project rule): ported to plain JS in `assets/warp-carousel.js` (ring poses, spin curve and the whole lens-flare WebGL2 shader kept; React wrapper, dragging, glow bands and the stat-card painter dropped). Cards are the existing `data-reel` screenshots, cropped top-aligned to a 256x164 card (`CH`); the stage is transparent (premultiplied output) so the 3D city shows through; no pointer interaction (it is a backdrop at 32 % opacity).
- Wiring: `data-warp` on the `.reel` in `#curtain` (`index.html`); `warp-carousel.js` loads before `curved-reel.js`, sets `data-warp-on`, and curved-reel skips those elements. Without WebGL2 the old CSS curved reel runs as before. Cost controls: texture cap 512 px (384 on phones), canvas DPR 1.25 (1 on phones), 30 to 45 fps while a spin runs, paused off-screen or in a hidden tab, no autoplay with reduced motion. Key `20261114w`.
- Not tested on a real phone (second WebGL context beside the city). Credit: Louis Studios (kept in the file header).

## 2026-11-14 · Rails spread out and joined, no station names, hero train never pops in
- Owner: the metro was too small and disconnected (the KLCC ring was not joined to the lines above); remove the station names; a train popped in while scrolling and the chase no longer made sense. `scene.js`: the low ring is bigger and higher (radius 52, height 24, was 41 and 17; raycast-checked clear of buildings); a helix riser (one turn round the towers, 24 to 88 high) joins the ring to the start of the sky line, with a three-car shuttle that rides up, waits and rides back (`helixCurve`, `pp` train), so it is one connected network. Station name signs removed (a lit strip on each canopy instead; `signTex` deleted).
- Pop-in: the hero train was hidden outside the chase and appeared mid-scroll. It is now always on the rail, parked before the chase and after it. The chase camera also never really had the train in frame (it sat above the top of the screen); camera now 56 units behind and 11 below the rail, looking 50 ahead, and the train projects inside the frame for most of the skim (checked with `__scene.hero()`). Key `20261114v`.
- Not checked on a real phone; shuttle timing only seen in stills.

## 2026-11-14 · Trains with stations; skill tree backdrop removed; Merdeka Maybank centred
- Owner: improve the 3D metro (look like real KL trains, stations and routes, more life, stay light). `scene.js`: six named stations (`STAT`: KLCC, Bukit Nanas, Merdeka, TRX on the sky line; Suria KLCC, Ampang Park on the ring) with a platform, canopy, posts and a name sign each; trains ease into a station, wait 4.5 s and pull out (`trainX`, travel coordinate per direction, so the ring train running the other way also stops with its middle at the platform); cars are instanced mid cars plus two rounded-nose cabs per train (`cabGeo`), head light and a red tail light; a third sky-line train on desktop. The old code put the head of a reverse train at the wrong end; fixed. Cost is still instanced meshes only (about 40 cars at most) plus 6 stations (about 36 small meshes, static) and 12 sprites.
- Owner: remove the metro lines behind the skill tree entirely (done: markup and CSS gone) and put Merdeka Maybank properly in the middle (use that name for the building in labels). The camera was still on the Petronas shot when the Skills heading arrived, because the stage section before it is hidden; a new first key at the top of `#toolkit` (-0.9 screen) puts the camera on Merdeka, and all four toolkit shots are nudged 3 % right so the tower sits between the two columns. "Merdeka PNB 118" in labels is now "Merdeka Maybank". Key `20261114s`.
- Not checked on a real phone: frame rate with the extra train, station sprites.

## 2026-11-18 · Phone: "Why I do this" no longer shakes (native sticky)
- Owner: the panel held well on desktop but shook on the phone while the background moved. Cause: the pinning was done in JS (a `translate` recomputed on every scroll event); iOS scrolls on its compositor thread, so the JS lags a frame behind and the panel jitters. Now the pinning is plain CSS `position: sticky` on `#why > .wrap` (`top: var(--why-top)`, set by `extras.js`), with `#why::after` (120svh of empty space) as the distance it stays pinned (sticky only travels as far as its parent is taller than it; a bottom margin does NOT work, the margin box counts as the element). JS now only does the sideways slide and fade, measured from the moment it pins. The `<main>` clip from the previous fix stays. Key `20261114q`.
- Checked in Chromium (390 and 1300 px): the panel's top stays fixed (78 / 242) through the slide and hold, then releases; no sideways overflow. Not tested on the iPhone: that is the thing to confirm.

## 2026-11-18 · Phone: "Why I do this" lost its top part
- Owner's screen recording (iPhone): while the panel was pinned, its top (heading and the start of card 01) was cut off at a line that moved as they scrolled. Cause (most likely, I cannot run WebKit here): `html.fork-side #why { overflow-x: clip }` also cut off the part of the pinned panel lying above the section's own top edge. The clip now sits on `<main>` (`site.css`), which covers the whole page, so nothing pinned can leave it. Also: a tall panel on a phone is pinned just high enough that its bottom stays on screen (`Tc` in `extras.js`). Checked in Chromium at 390 and 1300 px: no sideways overflow, panel pinned and visible. Key `20261114m`.
- Open: confirm on the iPhone; if the top is still cut, the next suspect is WebKit and `will-change` on `#why > .wrap`.

## 2026-11-17 · "Why I do this": centred, fades in, holds
- Owner: put it in the middle, fade it in (not a plain block), and hold it. `extras.js` fork tick: the panel is pinned at the vertical centre of the screen (top = (viewport - panel height) / 2 + 24, at least 84), slides in from the right while fading 0 to 1 over the first 0.6 of a screen of scrolling, then holds about 600 px of scroll (from 62svh of empty padding above `#why`, `site.css` end) before the page carries it up. Measured at 1300x800: top fixed at 242, left 1370 to 70, opacity 0 to 1, hold from 500 to 1100 px. Key `20261114k`.
- Not checked on a real phone (panel is taller there).

## 2026-11-16 · Idle drift for the background camera (whole site)
- `scene.js`: outside the flight, after 0.9 s without input the background camera swings about 3 degrees (period about 20 s) and breathes about 1.4 % in radius; the page itself never moves. Idle redraw goes from about 15 to 30 fps while it runs (`idleK`, `iv` in `frame()`). Safeguards: off with reduced motion, hidden tab, the flight (its own drift), or the text-only brief; and it switches itself off for the session if the average idle frame takes over 48 ms (`driftOff`, checked every 90 frames). Debug hook `__scene.drift()`. Key `20261114j`.
- Checked in the browser: the camera moves while `scrollY` stays put, and a wheel event ramps it down. Not tested on a real phone (battery and heat are the thing to watch). To tune: amplitude is the `3` and period the `.000314` in `place()`.

## 2026-11-16 · "Why I do this" slides straight in from the right
- Owner: the reveal had an entry angle and faded in ghosted. Cause (`extras.js`, the fork tick): the section slid in sideways from 60vw while the page was also scrolling it up from below (a diagonal), with opacity 0 to 1. Now it is held at one height (like a sticky, 84 px from the top) while it slides in from the right edge of the screen at full opacity, then the normal scroll carries it up. Measured: panel top constant at 84 while its left goes 1370 to 70. Key `20261114i`.
- Not checked on a real phone; reduced-motion visitors still get no slide.

## 2026-11-15 · Landing day/night switch is icon-only
- `#op-theme` on the opening is now a 48 px round icon (moon in day, sun in night), still faint, `aria-label` kept. Key `20261114h`.
- Owner asked whether visitors could leave a "review". Answered in chat (needs an outside service; options Giscus, Supabase, a form service). Nothing built yet.

## 2026-11-14 · Opening card redesign, Menu label, skip link
- The curtain card (name and details) now matches the HUD look of the rest of the site: corner ticks, an ONLINE status bar with KLCC coordinates, pixel-font eyebrow, a segmented pixel rule, a Role / Focus / Shipped readout table, and a solid CTA bar (`scene.css`, end of file; markup in `index.html`). Gotcha: `--fx` is a LENGTH inside `.cur-frame` (site.css), so colours there use the new `--hud` variable. The old card's `var(--fx)` border was silently invalid for that reason.
- Phone "Menu" label was clipping over the search icon: the `.icon-btn::after` hit-area rule clashed with `.k-btn::after{content:"Menu"}`. Now a real `<span class="k-label">` (index.html) shown at 760 px and below; the notes pages no longer get a stray "Menu" on their theme button.
- A "Skip to my work" under the chevrons was added, then REMOVED at the owner's request: the "This is me" hero already has "See my work" and the fork card. Do not add skip links to the bare opening. Key `20261114g`.
- Open: not checked on a real phone.

## 2026-11-13 · Top bar stuck after the theme switch; day/night on the landing screen
- Bug (owner): scroll down, press the day/night button, scroll back up, and the top bar stayed visible over the bare opening. Cause: `html.gl.op-bare .top:focus-within` kept the bar open because the clicked theme button still had focus. Now only keyboard focus (`:has(:focus-visible)`) reopens it, and a mouse click on the theme button blurs it (`index.html`, `site.css`). Checked: switch, scroll up, bar hides again.
- New: a faint day / night pill (`#op-theme`, under the chevrons) on the opening screen, 55 % opacity, full on hover or focus, fades with the rest of the opening. It presses the same switch as the top bar. Key `20261114d`.

## 2026-11-14 · Phone opening: from below first, the group behind the name card

- **What:** on a tall screen `topPose()` is now a view from street level looking up at the towers (camera height 22, radius 330), not a zoom. A new director key at 1.8 screens down (`['curtain',0,1.8,cardPose]`) rises and pulls back to the group of four (radius 560), so that is what sits behind the *Alif Najmi* card. Wide screens are unchanged: `cardPose` equals `topPose` there. Cache key `20261114c`.
- **Why:** the owner wanted either a zoom or a view from below at the start, and the name card over the full skyline, not over a far zoom-out.

## 2026-11-14 · The opening shot fills the screen on every shape

- **What:** the opening pose is now `topPose()` in `scene.js`, a function of the screen's width over height. Wide screens keep the row of four landmarks, a little closer (radius 234). Tall screens come in close and low and look up (radius up to 404, camera at 70, aim at 110), so the towers run the height of a phone and blocks fill the bottom; the outer landmarks may leave the sides. The next shots are farther back, so the page zooms out as you scroll. The pixel arrow is darker with a halo, since it now sits over buildings. Cache key `20261114b`.
- **Why:** on the owner's phone the skyline was a small band with empty ground under it.
- **Checked:** screenshots at 360x780, 390x844, 430x932, 768x1024, 820x1180, 1024x768, 1280x720, 1366x768, 1536x864, 1920x1080 (light theme).

## 2026-11-14 · CV updated to today, shown on the site

- **What:** new two-page CV built from `tools/cv/cv.html` (WeasyPrint, same look as before). Added: Weekly Poster Automation (private repo), MyLokalEvent 2.0, KakiLima, Jom Al-Quran Join Atlas, this portfolio, TaskMatch at 14 releases, SMK dashboard at v2.20, Roblox as a side interest. Axrail, SLB, education and certifications are unchanged.
- **Site:** new `/resume.html` (generated by `tools/cv/web.py` from the same source), linked from the Contact CV chip as *Read*, in Ctrl K, in `sitemap.xml` and in `tools/check.js`. The PDF links use the key `?v=cv20261114a`. The Pulse board is refreshed (14 repos, new poster row).
- **Open:** the CV's Axrail wording is from the earlier CV, nothing new from the owner. Photo is the one already in the old PDF. Outcome numbers for projects are still the owner's to give.

## 2026-11-15 · Stats curved to match the reel

- **What:** the stats card is now three panels (`.cs-p.l / .c / .r` inside `div.cur-sky`): the metre counter, the KL tower ladder, and four tiles. Left and right pivot on the edges beside the centre (`rotateY(±20deg)`, `transform-origin` at the inner edge) inside a `perspective: 1100px` grid, so they fold toward the viewer like the reel's side cards. Transforms only.
- **Phones (<= 760px):** no room to fold, so the panels become one flat card again (the wrapper carries the background; `transform: none !important` on the panels).
- **Why:** the owner found the flat card awkward under the curved reel; he chose "curve the stats" over flattening the reel. **Do not flatten the reel.**
- **Theme:** all panel colours come from the theme tokens (`--surface`, `--ink`, `--muted`, `--line`, `--accent`, `--gold`), with a deeper gradient and accent edge in dark mode. They are no longer navy in both themes (the owner saw that dark mode was not darkmoding).
- **Open:** the tower label is "Exchange" (not "Exchange 106") so the ladder stays on one line.

## 2026-11-15 · Opening is now a full stats card

- **What:** the three at-a-glance chips were removed at the owner's request ("just make it fully flex on my stats"). `div.cur-sky` is now a bigger card: the metre counter with the 26-week mini skyline, a ladder of the four KL towers passed (Menara KL 421 m, The Exchange 106 445 m, Petronas 452 m, Merdeka Maybank 678.9 m), four tiles (public repos, last 30 days, best day, active weeks), and the source line. On phones the hero starts at 52% and the "towers passed" badge is hidden.
- **Data:** `skyline.json` from `7YMERA/7YMERA` now also carries `last30`, `repos`, `towers_passed`, `towers_total`. `assets/glance.js` fills every field; the page ships a snapshot. The `.cur-glance` chips CSS is gone.
- **Open:** numbers are from a local-commit seed until the owner enables write access for Actions in the profile repo and runs "Update skyline card" once.

## 2026-11-15 · Live skyline strip in the opening

- **What:** `div.cur-sky` under the chips: the same "skyline log" as the card on the GitHub profile (one metre per contribution in the last 365 days, a 26-week mini skyline, the landmark passed). `assets/glance.js` reads `https://raw.githubusercontent.com/7YMERA/7YMERA/main/skyline.json`, cached for an hour in `sessionStorage`. The page ships with a snapshot, so a failed fetch leaves the snapshot and nothing breaks.
- **Source of truth:** the daily Action in `7YMERA/7YMERA` writes `skyline.json` next to `skyline-card.svg`. Until the owner turns on write access for Actions and runs it once, the numbers come from a seed drawn from local commit history, not GitHub's exact count.
- **Style:** dark navy and gold in both themes on purpose, to match the profile card.

## 2026-11-15 · At-a-glance chips in the opening

- **What:** three plain chips above the two hero buttons: "Business Analyst · axrail.ai", "BSc Computer Science · UTP", "Kuala Lumpur" (`ul.cur-glance`, CSS appended to `site.css`). Facts only, no slogan, no numbers that go stale.
- **Gotcha:** the class `.cur-facts` already exists (the *This is me* facts grid, styled in `scene.css`). Don't reuse it; the new block is `.cur-glance`.
- **Open:** the owner said "try adding something", so this is a first try. Alternatives if he wants a change: a live stats line (repos, commits), a "now building" ticker, or the name as a title.

## 2026-11-15 · Slogan removed

- **What:** the hero line "I write the spec. Then I build it." and the rotating "For ..." line under it are gone from the opening (`#cur-hero` now holds only the two buttons). The share descriptions in `index.html` no longer carry it. The "For ..." script is guarded so it does nothing without its element.
- **Why:** the owner does not like the slogan and asked for none, not a replacement. **Do not add a new slogan.**
- **Naming:** the tower is Merdeka Maybank Tower (renamed from Merdeka 118 / PNB 118 on 28 July 2026). Visible captions already used it; one code comment and the README were updated.
- **Open:** the REQ-001 user story on the card still says "one person who can write the spec and ship the build". It is not the slogan, so it was left. Say if it should go too.

## 2026-11-14 · Two routes, the /7ymera sign, no gold hour, no roll (version 2.13)

- **What:** a fork after *This is me* (`#fork`): keep scrolling for the full story (the card leaves sideways) or press *Just the highlights* (`html.brief` hides the story-only sections; a chip brings them back). The first screen has the handle `/7ymera` lit like a rooftop sign and a bare pixel arrow; the round button and the short-lived *Skip to my work* link are gone. Page title is `/7ymera · Alif Najmi`. Golden hour removed (it stuttered on phones in light mode), barrel roll off again, The Exchange fall reshaped (turn first, then one drop). Shader text moved to `assets/scene-glsl.js`. The opening eases by the clock and snaps on a jump. Accessibility block appended to `site.css` (`A11Y PASS`): 3 px focus rings, `--fx-ink` for small accent text, 44 px tap areas on phones. Cache key `20261114a`.
- **Why:** the owner's list of 13 Nov, then his notes of 14 Nov.
- **Open:** the accessibility fixes come from an audit that was cut short: axe was not re-run after them, and text sitting on the scene was not measured. Analytics needs the owner's GoatCounter code. Outcome numbers for the projects are the owner's to give. The fall takes 7.5 % of the flight's scroll, a little more than before, though the drop itself is quicker.

## 2026-11-13 · UTP subjects checked against the transcript

- **What:** the owner shared his transcript. Every subject in `#studied` matches it: 42 subjects (5 programming, 5 systems, 4 maths, 5 data and AI, 9 business, 5 big ones, 9 side). Three corrections: "nine semesters" is ten (May 2023 to May 2026), *The big ones* is 5 subjects (Final Year Project I and II are two), and *Engineering Mathematics* is *Engineering Mathematics I*.
- **Privacy:** the transcript is not in the repo. Nothing from it but subject names is on the site: no grades, CGPA, matric or IC number.

## 2026-11-13 · New share image, no photo

- **What:** `assets/og-skyline-3.jpg` (1200 x 630): the site's whole night skyline, all four landmarks, full width, with the pixel mark, "Alif Najmi" alone, the one-line role and the address (the owner did not want the spec headline on it). It replaces `og-card.jpg` (the convocation photo) on the home page and on every note that used the home card; notes with their own card keep it. `og-card.jpg` stays in the repo, unused.
- **Why:** the owner wanted a more modern thumbnail without his photo.
- **How:** a 2x capture of `/flight/` at `draw(0)` in dark, then an HTML card (the first attempt, `og-city.jpg`, cropped to Petronas behind the text; the owner wanted the whole skyline, so it was replaced and deleted) (Bricolage Grotesque, JetBrains Mono) rendered by Playwright. Sources are not in the repo.
- **Open:** social sites cache previews; the old one may show until they re-fetch.

## 2026-11-12 · Barrel roll back on

- **What:** `rollAt` no longer returns 0: the flight rolls one full turn through the skybridge gap (measured 7, 108, 176, -92, 0 degrees across it, level after). Off in reduced motion. The skybridge caption says so again. Cache key `20261113y`.
- **Why:** the owner asked for it back.

## 2026-11-12 · Notes screenshots retaken; contents rail no longer shows through the Join Atlas

- **What:** `sql-playground.webp` and `join-atlas.webp` retaken from the notes pages (Original join 1 run; report query 4 selected). Taking them showed the *On this page* rail printing through the wide Join Atlas: `article.post .ja` now sits above the rail (`site.css`). Cache key `20261113x`.
- **How:** the playground needs sql.js from cdnjs, so launch Chromium with `proxy: {server: process.env.HTTPS_PROXY, bypass: 'localhost'}`.

## 2026-11-12 · README screenshots retaken

- **What:** twelve images in `docs/screens/` retaken at 1300 x 800 from the current site (opening, the six sections, Journey, three flight shots, two dark opening shots); three captions updated. Not retaken: `sql-playground.webp` and `join-atlas.webp` (notes pages), `2026-10-first-version.webp` (history), and the unreferenced `goals`, `opening`, `phone`.
- **How:** Playwright on `/?dbg`; for flight shots, scroll to the progress and call `__scene.set(p)` so the camera does not take a minute to catch up in software rendering.

## 2026-11-12 · Floating roof fixed, README brought up to date (version 2.12)

- **What:** `clearPlots` now also drops separate pieces that do not reach the ground and sit over a dropped block, so no roof floats near Merdeka 118. README: version 2.12 row, and the opening, night, flight, moon and light-palette notes rewritten to match today's changes. CLAUDE.md lists the owner's scene colour rules. Cache key `20261113w`.
- **Open:** the owner has not yet confirmed the *Fly it again* button on screen, or frame rate on a real GPU.

## 2026-11-12 · Opening wordmark removed

- **What:** the "Alif Najmi · Portfolio · Kuala Lumpur" line (`.op-mark`) is gone from `index.html`, so the first screen is the city and the chevron cue only. Its CSS rules are left in `site.css`, unused.
- **Why:** owner's request.

## 2026-11-12 · Bare opening: no top bar, chevrons for the cue; The Exchange matches Petronas

- **What:** while the city has the first screen to itself, `extras.js` sets `html.op-bare`: the top bar is hidden (it returns as the curtain starts in, or on keyboard focus) and the cue is a 64 px round button with two down chevrons (label kept as `aria-label`). Reduced motion never gets `op-bare`. In light mode the landmarks' glass takes the `near` tone, so The Exchange 106 is as deep as Petronas. Cache key `20261113v`.
- **Why:** the owner wanted the opening view free of buttons, and the Exchange still read paler than the rest.

## 2026-11-12 · Light mode: one blue, three steps

- **What:** the light palette in `scene.css` is one hue (`--far`, `--mid`, `--near`, `--ring`, `--glass` re-picked around the same blue; no cyan). The landmarks' glass takes the `mid` tone instead of the cyan `ring`. In `scene.js` the lit faces are a pale tint of the base (`uLitMix` .42, not near white) and the shade is the same blue deepened (`uShadeMul` .46/.62/.95). Cache key `20261113u`.
- **Why:** the owner found the mix of cyan glass, grey-blue bodies and white faces patchy, but one flat colour dull: the depth now comes from value steps and haze, not hue.

## 2026-11-12 · Petronas crowns textured, Maybank sign removed

- **What:** the Petronas crowns (above the window cut-off) keep a window pattern up the tiers instead of a flat white glow; the ball and mast stay lit solid. The Maybank sign on Merdeka 118 is removed entirely (canvas, mesh and `placeSign`). Cache key `20261113t`.
- **Why:** the owner pointed at the untextured crowns. The sign could not sit cleanly on the model's faceted crown (the real one is a flat box), and the owner decided the yellow does not suit the look. Do not add it back unless asked.

## 2026-11-12 · The Exchange 106 at night, from a photo

- **What:** in the `facade` shader (`li==2`) the tower is dark blue glass with offices lit in blocks of floors (cool white, mostly the lower two thirds). The crown is a violet lantern behind a white diamond lattice with a bright white rim under it, replacing the pink bands. Cache key `20261113s`.
- **Why:** the owner asked for the same rework as Menara KL and Merdeka 118.

## 2026-11-12 · Merdeka 118 at night, reworked

- **What:** no magenta. In the `facade` shader (`li==1`) every floor is a thin, even line of cool light, a few office floors glow warmer, the crown is a bright white lantern and the spire is lit white, fading upward. The crease lines (`merEdges`) are ice white, fewer (only creases over 24 units) and fainter. Cache key `20261113r`.
- **Why:** the owner found the magenta lines out of place next to the relit Menara KL and Petronas.

## 2026-11-12 · Menara KL at night, from the owner's photos

- **What:** the magenta pod is gone. The shaft is floodlit white (faintly fluted, a pink blush at the foot), the pod is dark blue-violet with rings of white lamps and a white crown, the lower antenna is lit. All in the `facade` shader (`li==3`). Cache key `20261113q`.
- **Why:** the owner found the purple pod unrealistic and sent two reference photos.

## 2026-11-12 · Hold on the city tag, sign on the wall, towers lit, moon locked, fly again

- **What:** `#spin` ("Where I work and build") is 300vh (260vh on phones), twice as long. The Maybank sign is a plane fixed to Merdeka 118's facade by a ray at load (`placeSign`), shown in both themes, no longer a floating sprite. Petronas at night has real windows (floor strips cut by mullions, a few dark or warm rooms, brighter toward the crowns). Light mode gets shade at building feet and soft cloud shadows on the ground (the day side of the night street glow). The moon is locked at one world position. A "Fly it again in dark/light mode" button shows over the finale (`#fly-again`), switches theme and returns to the flight's start. Cache key `20261113p`.
- **Why:** owner's notes on the live site.
- **Open:** the button was click-tested but not seen on screen in a headless run (the flight eases too slowly there to reach the finale); the owner should confirm it and the day shade on a real device.

## 2026-11-12 · Opening slower and eased, flight levelled

- **What:** the opening's scroll budget is now 690svh (`EST`, `HOLD1`, `ACTS` in `extras.js`): 1.2 screens of bare city, the name card held, the acts over 2.2 screens, the headline held about 1.5 screens. The opening eases toward the scroll position (`glide`) instead of jumping per wheel step. Flight bank cut from 18 to about 7 degrees; the Merdeka climb starts at y 74 and looks across, so the skyline is behind the tower. Cache key `20261113o`.
- **Why:** the owner found the reveal too fast, too short-lived and choppy, and sent a screenshot of a tilted wall of Merdeka.
- **Open:** the owner has not yet judged the new pacing on a real wheel or phone.

## 2026-11-12 · Skyline, opening, flight and night (version 2.11), on branch `claude/eager-ride-vi416b`

- **What:** landmarks grouped by a `LAY` table; the page opens on the bare city and the curtain comes in on scroll; the flight is eight beats (`buildKF`), with banking and a speed FOV; night windows, haze and landmark lighting redone from photos; the Maybank sign shows (a `//` comment had swallowed it). Flight captions rewritten, cache key `20261113n`.
- **Why:** the owner found the map-true spacing dull, wanted a moment of pure city first, a livelier flight and a night that looks like the real skyline.
- **Open:** not merged to `main` (owner to approve). Not measured on a real GPU: fps with the new night shader. Weak flight frames: the start of the Merdeka crane is a flat wall, the Exchange fall is only about 1.4x faster than the slow beats. Gold hour is still light-only. The ground edge at night reads as a purple cloud.

## 2026-11-12 · The polish pass (version 2.10), on branch `claude/eager-ride-vi416b`
- **Not on `main` yet.** This session was told to work on the branch `claude/eager-ride-vi416b`. The owner should look at it on a real GPU, then merge. Work was split by model: small models audited, mid models edited, the lead reviewed every diff and re-ran the checks.
- **Background** (`scene.js` `toon()`, end of `scene.css`): three flat tones per face, near-white day sky, height haze with no horizon seam, day facade grid fades by 420 m, fine grain and vignette layers below all content. Inspired by 0z5a.github.io. README section "The look" has the details.
- **Notes:** `assets/reader.js` (progress bar, contents list, click-to-zoom dialog), page cross-fades, canonical links, BlogPosting data, "All notes" links, index newest first (now lists the app tour), previous/next follow the index. New root files: `sitemap.xml`, `feed.xml`, `robots.txt` (hand-written: update when adding a note).
- **Home page:** Person/WebSite data, social tags, skip link, full keyboard support on the before/after tabs, focus trap in quick jump, footer landmark, dead script blocks removed, three.js integrity hash. Scene starts after `load` and fades in (phone LCP 3.0 s to 2.3 s, measured throttled).
- **Plumbing:** `404.html`, local icons in `assets/icons/` with `site.webmanifest`, and `tools/check.js` now has a static pass (titles, canonicals, headings, alt text, names, ids, links, sitemap, one `?v=` key). Key `20261113m`.
- Open, for the owner to judge on a real screen: grain strength on a high-DPI display; frame rate (not measurable in software GL); golden hour is close to two tones (cream ground, violet buildings); curved landmarks may look faceted under the new shading.
- Open, facts only the owner knows: `#studied` says "42 subjects across nine semesters" but the cards do not add up to 42; the Jom Al-Quran note says "three typos" then lists a different number of problems; the app tour (`slb-screens.html`) has a card date of 10 Nov 2026 (from its first commit) but no date on the page.
- Screenshot tip: headless Chromium needs `--use-angle=swiftshader`; `--use-gl=swiftshader` draws a false band along the bottom.
---

## 2026-11-16 · Night look for the other landmarks
- Same idea as Merdeka (`scene.js`): `edgesFor()` draws each landmark's long creases at night (Merdeka magenta, Petronas warm white, The Exchange pale cyan). Shader glow zones: Petronas spires floodlit white above y=106, The Exchange crown warm gold above y=118, Menara KL pod warm amber (y 78 to 99). Red aircraft lights from the earlier entry stay.
- No reference photos for these three, so colours are from general knowledge of how they are lit. Owner to correct with photos if wanted. Key `20261113j`.
---

## 2026-11-16 · Merdeka 118 at night, from the owner's photos
- Owner's real photos of Merdeka 118 at night: magenta LED lines tracing its facets, lit office bands, dark spire, yellow Maybank sign on the crown. In `scene.js` (night only): the model's long creases (edges over 16 units, 42 degree threshold, via `EdgesGeometry`, `merEdges`) are drawn as additive magenta lines; a yellow "Maybank" sprite sits on the roof (roof at y about 152, centre -214,295 in district coordinates); Merdeka's lit rooms now stop at 154 (the roof). Shader-based crease detection did not work (normals come from derivatives, constant per pixel quad), hence real line geometry.
- Roads and ground patches stay removed. Key `20261113i`.
- Open: the sign is a canvas-text sprite (always faces the camera); the real one is on the faces of the crown.
---

## 2026-11-15 · Night mode: spires, roads, dark blocks
- Facade shader (`scene.js`): no lit rooms on spires or bare shafts. `LCUT` lists, per landmark, the centre, radius and the height above which rooms stay dark (Petronas 106, Merdeka 148, The Exchange 122; Menara KL lit only on the pod, 78 to 99). About one block in five stands dark (not the landmarks), and street level stays unlit.
- Aircraft warning lights: red double flash sprites on both Petronas spires, Merdeka 118, The Exchange 106 and Menara KL (`BEAC`, `beaconUpdate`); dimmer by day.
- Ground: roads with sodium lights and dark patches were tried and both REMOVED at the owner's request (didn't fit the design). The ground is one plain colour again.
- Checked light and dark at 1000 px and dark at 390 px, no console errors, smoke test clean. Key `20261113h`.
- Open: `LCUT` heights are estimates from the model tops (Merdeka spire starts about 148, The Exchange about 122); adjust if the owner sees lit rooms on a crown or a dark top floor.
---

## 2026-11-14 · One camera (the follower)
- Owner's idea: make every movement one system so a change of mode can't snap. `scene.js`: the director (before the flight) and the flight each still compute where the camera should be, but a single follower (`followCam`) is now the only thing that moves it: position, rotation, lens and sideways push all chase their target with the same short lag (about 0.14 s) and a top speed of 700 units/s. Snap, reduced motion and the first frame skip the lag.
- Checked by sampling the real camera every frame while scrolling through the Journey-to-flight entry: no jumps after warm-up. Smoke test clean. Key `20261113e`.
- Open: owner to feel-test. If the flight feels slightly floaty, raise the 7 in `followCam` (higher = tighter).
---

## 2026-11-14 · Golden-hour finale, thin fog, no barrel roll
- Owner's reference photo (hazy sunrise over KL): the finale skyline in light theme now fades to a golden-hour sky and warm haze (`goldHour()` in `scene.js`, driven by the finale factor `fs`; dark theme untouched).
- Fog pushed back (near 620 / far 1700, was 300 / 680) because it hid the city. Barrel roll removed (`rollAt` returns 0); the drone still banks into turns.
- Checked the Journey-to-flight entry: the last pre-flight shot and the first flight frame are the same camera, lens included, and the zoom-out is spread over about 1000 px each way. Idle drift is 28 px/s by formula; software GL here can't show real speed, so the owner should feel-test.
- The two flight repos the owner linked (AndriiShramko/ShramkoGSFPV, chenlong2019/drone-camera) are full simulators (physics FPV, mission/orbit survey planners). No code to reuse: our scripted path already uses the same ideas (waypoints, spiral orbits, eased follow camera, speed limit). Key `20261113d`.
---

## 2026-11-13 · Flight entry no longer snaps, metro lines as a backdrop, slower idle drift
- Owner's video (a phone-camera clip of the page; no speech tool here, so I read the frames plus their description): scrolling past "Started at UTP" the camera snapped out, then snapped in. Two causes: the Journey zoom-out key sat 150 px after the Exchange shot (a 400-unit move in one wheel notch), and the flight began with the lens jumping from 42 to 72 degrees. Fix in `scene.js`: zoom-out key moved to 62% of Journey (about 1000 px each way), and the flight's push-in now starts and ends at the normal lens.
- Idle drift slowed to 28 px/s (20 on phones).
- Metro map is now only a faint SVG backdrop behind the original skill tree (`.mm-bgs` in `index.html`, styles at the end of `site.css`, hidden on phones). Merdeka 118 stays in the middle. Key `20261113c`.
- Open: owner to feel-test the entry transition and the drift speed.
---

## 2026-11-13 · Lower sky rail, calmer slow scrolling (metro-map skill tree tried, then reverted)
- REVERTED at the owner's request (didn't like it): `assets/metro-map.js` built the skill tree as a metro map from the existing `.st-branch` lists (they stay in the page, hidden visually, for screen readers): 6 lines, one station per skill, 5 interchanges (capsules), origin dots, two trains. Sideways scroll on phones. Fun-fact card: the owner is a train and metro freak.
- Sky rail lowered from y=95 to y=58 (88 only over the one tower at the start); raycast-checked against building tops.
- Flight: after 0.9 s without input the page creeps forward by itself (about 42 px/s, 30 on phones) so slow scrolling doesn't show as stutter; camera progress is speed-limited (0.085 per second) so a fast flick can't whip the map. Redraw is every frame while flying. Key `20261113a`.
- Open: phone frame rate untested on a real device; the idle drift and the speed cap need the owner's feel-test.
---

## 2026-11-13 · Trains and the chase
- `scene.js`: a lit rail ring round the Petronas Towers (y=17) and a long sky line (y=95) over the city, with 5 instanced trains and headlight glows. Both routes were raycast-checked against the buildings.
- The drone now chases the hero train between Menara KL and Merdeka 118 (behind and above, gentle sway). Merdeka lead-in shot moved so there is less empty sky.
- Smoke test passes. Key `20261112m`.
- Open: the skill tree as a metro map (owner asked); train style (monorail / metro map / high-speed) not answered; frame rate on a real phone untested.
---

## 2026-11-11 · Compact one-mesh city background (branch, off by default)
- Owner supplied a SketchUp export of central KL (`model.dae`, 69 MB, about 419k triangles). New `tools/convert-klcc-dae.js` (Node, no Python) flattens it, welds vertices on a 3 m grid and writes `assets/city/klcc_district.json`: 36k vertices, 75k triangles, 890 KB, in metres, centred on the Petronas Towers, same int16 format as `kl_city.json`. The towers line up with the existing scene frame.
- `scene.js`: `?bg=district` (works on `/` and `/flight/`) loads that one file in place of the OSM city and the four landmark models (about 1.8 MB). The SketchUp model has no Merdeka 118 or Exchange 106 (they stand outside it), so the converter adds the existing hand-made models into the same file, just south of the built-up area at 60 % of their real offsets from Petronas (file is now 1.14 MB, 46k vertices). The flight route in this mode is a shortened one and is untuned (owner said to leave the flight to the reviewing agent). Without the parameter nothing changes. Cache key `20261111f`.
- Checked in the browser: `/flight/?bg=district` runs with no console errors, facade shader and beams work, end shot is good; `/` unchanged. `tools/check.js` not run.
- Open: the leg after the gap flies close past a tower on its way to Menara KL; the route is untuned. Making this the default means rewriting the Merdeka/Exchange captions, which is the owner's call. The mesh has no textures or colours.

## 2026-11-12 · Dragon removed (frame rate)
- Owner: the dragon was costing frame rate. The whole dragon block (points, shader, loop, update) is removed from `assets/scene.js` (`sciUpdate` no longer calls it, `sciStyle` no longer styles it); stars, the moon pair and the gyroscope rings stay. README 2.5 row and 3D section updated. Cache key `20261112k`. Not measured on a device; the dragon rewrote 120 point positions per frame plus a shader.

## 2026-11-12 · Phones: dock removed, Menu button instead
- Owner (iPhone): the page felt too narrow with the bottom dock and the grey side tab that brings it back; asked to remove it or repurpose it. On screens 760 px and narrower `.dock` and `.dock-show` are `display:none` (`assets/scene.css`), and the top bar's search button now reads "Menu" (`.k-btn::after`); it opens the existing quick-jump dialog. The quick-jump list now starts with the main sections in page order (This is me, Notes, UTP, Skill tree, Selected work, Status report, Journey, Fly over Kuala Lumpur, Contact), then projects, notes and links (`items` in `index.html`). The desktop dock behaviour is unchanged. Cache key `20261112j`.
- Checked at 390 px: no dock or tab, Menu opens the list, a tap on an item jumps; smoke test 30/30. Open: the notes pages' top bar has no Menu list (they never had the dock either).

## 2026-11-12 · Phone: skip button no longer covers the compass
- Owner (iPhone screenshot): "Skip the flight" sat on top of the compass tape. On phones (600 px and narrower) the skip button now sits bottom-left just above the caption and the "Keep scrolling" hint bottom-right beside it (`.fly-skip`, `.ride-hint` in `scene.css`). Also the cockpit (`#hud.on`) now only appears once the flight section fills the screen (`ONLY||flying`), instead of as soon as its top edge enters the view, so it no longer overlaps the last Journey cards. Cache key `20261112h`. Checked at 390 px at three scroll points; smoke test 30/30.

## 2026-11-12 · Drone flight: spirals up every landmark, cockpit, longer finale
- Owner asked for a content-creator FPV drone feel, climbs up every building, a smoother Journey-to-flight entry, an aeroplane-style control overlay, and a longer skyline hold. `assets/scene.js` (`DIST` branch of `buildKF`): new route built with a `spiral()` helper: dive in, two turns up the Petronas Towers, a barrel roll through the skybridge gap (new per-knot `roll` column, `rollAt`), a cruise out of the gap, two turns up Menara KL, two and a half turns up Merdeka 118, then a spiral dive down The Exchange 106 and a sweep round the district to the finale. Bank into turns up to 0.42 rad. `.enter` is now 1250vh. Captions and HUD ticks re-mapped (`CAPS` names `p14`, `exit`, `kEnd`, `eStart`, `rise`, `end`); caption text rewritten in `index.html` and `flight/index.html`.
- Measured with the route diagnostic (901 samples, raycasts): nothing closer than 6 units to a wall, no speed spikes; the spins show as sustained 6 to 9 degrees per step (intended) and one fast turn into the Exchange spiral that the rotation easing covers.
- Finale: the flight is the first 86 % of the scroll (`HOLD0`), the last 14 % holds the skyline (desktop horizontal shot, phone zoom-out) with a slow sideways drift.
- Journey to flight: new `journey` key pulls back to a wide shot, then the `enter` key zooms in to the start; the flight begins with a field-of-view punch-in (`kk`).
- Cockpit overlay (`cockpitBuild`, `cockpitUpdate`, `.cp` styles): compass tape and heading, artificial horizon (roll and pitch), speed and vertical speed, REC timer and battery, crosshair, drone ID. Phones: compass, horizon and REC. Cache key `20261112g`. README version 2.6.
- Open: not tried on a real phone; the Exchange spiral entry is the sharpest turn; some spiral frames are very close to facades (that is the tight-angle look, but tell me if it is too much).

## 2026-11-12 · The sci-fi layer, and a version history
- **Sci-fi layer** (`assets/scene.js`, `THE SCI-FI LAYER`): 900 stars (420 on phones), a cratered moon with two rings and a halo plus a small moon orbiting it (both placed opposite the camera's bearing, so they are always the backdrop behind the city), gyroscope rings (three tilted tori with a bead each) round the Petronas crowns and Merdeka's top, and a dragon: 72 points (46 on phones) along a closed Catmull-Rom loop over the district with a travelling wave, fins every sixth point and a horned head, drawn by a small `ShaderMaterial` (soft round points, head brighter). Styled for light (blue, normal blending) and dark (cyan and white, additive). Camera far plane is 1600; the finale (zoom-out) still works. Cache key `20261112d`.
- Checked: stars, moon, rings and dragon in the opening, spin, finale and a Merdeka shot, light and dark; no page errors. Not checked on a real phone; the dragon is small in some close shots and a blob when the camera is right beside its head.
- **Version history** added to the README (1.0 to 2.5, with the rules for numbering) and a one-line rule in `CLAUDE.md` to add a row on a major overhaul or notable feature.
- Open: the dragon is a ribbon of light, not a modelled creature; more could be added (shooting stars, an aurora), but it is a lot already.

## 2026-11-12 · New finale: a horizontal skyline, or a full zoom-out on phones
- Owner: end the flight on a horizontal shot of the skyline on wide screens; on a portrait phone (a row cannot fit) a full zoom-out. `assets/scene.js`: the district `end` waypoint is now `ENDC` (middle of the four landmarks, (120, 205) in the flight's (u, w) frame) plus 600 units along `ENDN` at height 92 looking level at it (wide), or 560 units back at height 400 looking down at the district (when `mobile`, 820 px or narrower). During the last stretch of the ride (`fs`, from 55 % of the way between `pass` and `end`): the field of view widens (+10 degrees wide, +30 on phones), fog is pushed back (+260 near, +560 far) so the whole skyline is in frame, and the bank-into-turns lean fades out so the horizon is level. Camera far plane is 1600 (was 900). HUD landmark tags show up to 760 units away (was 430).
- Bug caught while testing: I used `c` (undefined there) instead of `cr` for the scroll position, which made fog and camera NaN and blanked the scene; fixed before pushing. Cache key `20261112c`.
- Checked at 1300 px light and dark and 390 px (last two frames). Open: not tried on a real phone; the choice of phone vs wide is made at load and on resize (`mobile`).

## 2026-11-12 · Flight reworked: no clipping, no whips, captions in step
- Owner: the flight "seems buggy as hell". Measured it first (Playwright, `__scene` debug hooks: 389 samples along the route, raycasts from the camera, per-step speed and look-direction change). Found: a 30 degree whip per scroll step at the gap exit (view swung 120 degrees toward Merdeka in one stretch), a wall clip at about 36 % (the path ran through a building), another whip entering the Merdeka circle (it began on the far side of the tower), and a speed spike over the Exchange.
- Fixes in `assets/scene.js`: the district route (`DIST` branch of `buildKF`) now leaves the gap rising with the view turning a little at a time (`exit`, `turn1`, `turn2`, `out`), approaches Merdeka from the near side (`approach`, circle starts at 230 degrees and goes the long way, `arcD`), leaves it with extra turning points (`m5`, `turnA` to `turnC`, `turn`, `cross`), then `pass` looks at the Exchange rather than at the ground. Camera rotation is now eased in the ride (`rideQ`, slerp with about a 0.2 s time constant, reset on snap and when leaving the flight), so any remaining sharp turn cannot show as a jolt. The captions (`CAPS`, district only) were re-mapped to the new waypoints: `over to turn1`, `turn1 to m5`, `m5 to pass`.
- Result: zero samples within 6 units of a wall (was 4 within 1.4), worst route turn 15 degrees per step (was 30), worst per-frame camera rotation 6.5 degrees at full scrub speed, no speed spikes except a mild one over the Exchange; right caption at every point checked.
- Not done yet (owner said later): the extra sci-fi layer (moons, circles, dragons, stars). Open: real-device feel is unchecked. Cache key `20261112b`.

## 2026-11-12 · More Merdeka 118
- Owner: Merdeka 118 is their favourite building. (1) In the district version the flight never visited it (it ended on a wide shot). The district route in `assets/scene.js` (`buildKF`, `DIST` branch) now mirrors the OSM one: out through the gap, a slow climb round Merdeka (`m0`..`m4`, slow factor 2.4, centre `MCD` = (82, 364) in the flight's (u, w) frame), then across to The Exchange (`turn`, `pass`, centre `EXD` = (331, 85)) and the wide `end` shot. Captions are the same six as before (the old district caption hack is gone). `arcAt` takes the district centre when `DIST`.
- (2) A lead-in of its own before Skills: `#merdekastage` ("My favourite building", "679 m, the tallest in Malaysia"), camera low at the base looking up with Menara KL and the Petronas Towers small beside it; label on the right (`.stage-r`). The skill-tree shots still climb it base to spire. Cache key `20261112a`.
- Checked flight points (out, m0 to m4, turn, pass, end) and the lead-in at 1300 px and 390 px; no page errors. Open: the flight now has more scroll spent on Merdeka (`.enter` is still 780vh); the end shot is a rough guess.

## 2026-11-12 · Phones see the city behind the content
- Owner (iPhone screenshot): solid panels hid the whole scene. The "no panels" rules in `assets/scene.css` now apply at every width, not only 1000 px and up: sections and the hero have no panel, headings and loose text keep small plates, cards stay solid. Notes also has no panel on phones (two folder columns are still desktop only). On phones the gaps between blocks are 84 px (were 28) so more of the city shows. The left/right layout and the skill-tree split stay desktop only. Cache key `20261111s`.
- Checked 390 px: me, notes, UTP, journey; smoke test 30/30. Open: legibility of the glass Notes folders over the busy city on a phone; real-phone speed.

## 2026-11-11 · Phone version: the 3D city is the default again, loading note removed
- Owner: the poly city on a phone "ain't so bad", so the lite mode (no 3D, 5 second "use desktop" screen) was removed again: head script, `#lite-load`, the inline loader and the `.lite` CSS are gone; three.js and `scene.js` are plain deferred scripts as before. Phones run the same scene as desktop (with the existing phone camera tweaks in `scene.js`: `mobile` poses, no side offset). Cache key `20261111r`.
- Open: real-phone frame rate is still untested; the lite version is in git history (`e549069`) if it is wanted as a fallback for slow devices.

## 2026-11-11 · Light phone version with a loading note
- Screens up to 820 px wide get the lite version. A small script in the head adds `html.lite` (and `gl`, so the panel styles apply) before first paint. In lite mode three.js, `scene.js` and all of `assets/city/` are never requested (the scripts are now injected by an inline loader that returns early on phones); the canvas, flight, spin and stage sections are hidden; the body has a still sky-blue gradient. The page is about 2.3 MB on a phone against 5.4 MB on desktop (measured by response sizes in Playwright).
- Loading screen (`#lite-load`, styles in `scene.css`): the name, a pulsing block, "Use desktop for the best experience" and a 5 second bar, then it fades out. A big Continue button skips it. Shown once per visit (sessionStorage `lite-seen`; reloading in the same tab skips it). Reduced motion removes the animation. Cache key `20261111q`.
- The decision is made once at load; rotating or resizing a phone later does not switch versions. `/flight/` is unchanged (it always runs the 3D scene).
- Checked 390 px (loading, opening, Notes) and 1300 px (unchanged, 8 scene requests); smoke test 30/30. Open: real-phone speed untested; the opening's reel and the glass folders still run on phones.

## 2026-11-11 · Content goes behind the top bar
- Owner: the Notes folders overflowed on top of the top bar instead of going behind it. The glass folders use `z-index: 10`, the bar only 5. `assets/scene.css`: `.top` is now `z-index: 18` and a solid `var(--bg)` (below the Ctrl+K dialog at 20); this applies to the notes pages too. Cache key `20261111p`. Checked at 1300 px: folders scroll behind the bar, Ctrl+K still opens above it, smoke test 30/30.
- Parked for later (owner's request): lighter phone version, plus a roughly 5 second loading screen that fades out saying "use desktop for the best experience". Not started.

## 2026-11-11 · No panels behind any block on wide screens
- Owner liked how Notes works (no panel, cards straight on the city) and asked for the same everywhere. `assets/scene.css`: at 1000 px and wider, every `main>section.block` and the hero lose their background, border and shadow; section headings (`.sec-head`), the hero's text, the goal cards, fact tiles and the journey legend get their own small plate; the cards that used to sit on the panel (`.jr-card`, `.cf-details`, `.uni-card`, `.st-branch`, `.card`, etc.) are made solid so the city does not ghost through. Phones are unchanged (still panels) at the owner's request ("leave the phone for now"). Cache key `20261111o`.
- Checked 1300 px: me, goals, UTP, work, pulse, journey, contact. Open: some inner text with no card of its own may still sit directly on the city in places; tell me where it is hard to read.

## 2026-11-11 · Floating screens removed entirely
- Owner did not like the floating panel (the conveyor of screens) behind the towers. The code is gone from `assets/scene.js` (`ringUpdate` is a no-op); nothing floats behind the towers any more. The opening keeps its own flat spin reel. Git history has both versions (`dc09e21`, `d1665c5` for the conveyor). Cache key `20261111m`.
- Owner confirmed the landmark zips are the same files as before and that the district's own KL Tower stays (no cut-out for Menara KL).

## 2026-11-11 · District re-baked from the original, Exchange 106 re-cropped, bigger conveyor
- Owner pushed the original KL City Centre to branch `kl-poly-design` (`model.dae`, 69 MB SketchUp 8). Nothing from it is on `main`. `tools/bake-district.py` re-bakes it (after `tools/convert-dae-dump.py`): 413k triangles within 1100 m of the towers, entirely-underground faces dropped, duplicate front/back faces removed, welded at 0.8 m (the weld rises until it fits 65535 vertices) instead of the old 3 m weld that dropped thin walls and many whole buildings. New `assets/city/klcc_district.json` is 1.59 MB (was 1.14 MB), 64.5k vertices, 134k triangles. The district material is now double-sided (SketchUp faces have no consistent winding).
- The ugly Exchange 106 was my own doing: I had clustered it to a 2.5 m grid. Re-cropped at 0.7 m with `tools/convert-dae-crop.py` (now `assets/city/exchange106.json` 765 KB, was 306 KB): clean taper, no shards.
- Conveyor of screens (behind the towers, follows the camera bearing) is now live and bigger (66 x 40, 7 screens). It was meant to be reviewed first; the owner then asked for it bigger and moved on, so it shipped with this. Cache key `20261111l`.
- Open: page weight is up about 1 MB. Real-phone frame rate is untested with 134k triangles. The district's own landmarks inside the cut circles (Petronas 150 m, Merdeka 200 m, Exchange 125 m) are still replaced by the hand-made models.

## 2026-11-11 · Conveyor of screens (branch only, awaiting the owner's look)
- Replaces the removed ring: flat project screens on a belt that always sits behind the towers as the camera sees them (follows the camera bearing, faces it), slides sideways at about 4.5 units/s and fades at the two wrap points. Hidden in the flight. Code: `THE CONVEYOR OF SCREENS` in `assets/scene.js`. Committed to branch `claude/wonderful-galileo-bgrct6` only, not `main`, because the owner asked to see it first.
- Open: the owner thinks some district buildings look hollow (probably the 3 m weld dropping thin faces). The owner may send the original district folder so it can be re-baked at a finer weld.

## 2026-11-11 · District map kept, its ugly landmarks swapped for the hand-made models; ring removed
- Owner: the district looked ugly, but meant only the ugly parts (the blocky landmarks), not the whole map. `assets/scene.js` now cuts the district mesh's own versions of the Petronas Towers (150 m round the midpoint), Merdeka 118 (200 m) and The Exchange 106 (125 m) out when it loads, and stands the hand-made models there (`klcc.json`, `merdeka118.json`, `exchange106.json`); Menara KL and the rest of the district stay as the district has them. `?bg=osm` still gives the full OpenStreetMap city.
- The ring of screens was removed (bent slivers, one clipping into a tower); the opening's flat spin reel is shown again. Cache key `20261111j`.
- Open: "remove background pls" was ambiguous. I took it as the ring and the ugly landmark meshes; if it meant no 3D city at all, say so.

## 2026-11-11 · Ring of screens removed
- Owner: "bro whats this LMAO". The ring of project screens (added earlier the same day) rendered as bent, tilted slivers crowded beside one tower, one clipping into it. Removed from `assets/scene.js` (`ringUpdate` is now a no-op) and the opening's flat spin reel is shown again (the CSS that hid it is gone). Cache key `20261111i`.
- If screens behind the towers are wanted again: build them as flat, camera-facing quads on one fixed side (a slow conveyor behind the crowns) instead of a rotating cylinder.

## 2026-11-11 · Section director, ring of screens, the district as the default city
- **Section director** (`assets/scene.js`, `DIR` keys): before the flight every section has its own camera shot, smoothed by a spring. Notes: under the Petronas Towers looking up, climbing as you read. UTP: the shot follows the coverflow group (`cf-change` event added to `coverflow.js`; 7 shots: whole, crowns, side-on, foot, from above, podium, back). Skills: Merdeka 118 base to spire. Work: Menara KL (new `#workstage` lead-in). Journey: The Exchange 106. Panels keep to one side on wide screens (`side-l`, `side-r`, `tree-split` in `scene.css`); the skill tree splits left and right of the building. Notes has no panel, folders two per row.
- **Ring of screens**: the project screenshots (the old flat reel's list) hang on a ring round the towers' crowns and turn slowly; near-side screens fade so they never block the view; hidden in the flight. The old flat reel is hidden when WebGL runs.
- **District background** (another session's branch `compact-district-background`, merged): one welded mesh of KLCC and its surroundings, far richer than the OSM city, one draw call. It is now the default; `?bg=osm` brings the old city and hand-placed landmarks back. In the district Merdeka 118, Exchange 106 and Menara KL stand just south of KLCC (so `MER`, `EXC`, `KLT` and the flight differ under `DIST`). Its baked Exchange and Merdeka were welded coarsely and had holes, so the full-detail models are drawn over them (1 % larger).
- Checked 1300 px: notes, UTP groups, skills, work, journey and `/flight/` at five points, no page errors. Real-phone frame rate untested. Cache key `20261111h`.
- Open: UTP shots 1 to 6 and the Journey shot were tuned on the old layout and checked only briefly on the district; the left/right layout is wide screens only (phones keep the stacked panels). Not yet reviewed by the owner.

## 2026-11-11 · A scroll buffer after the opening where the city turns
- Owner asked for a scrolling buffer after "I write the spec. Then I build it." where the background rotates a bit before the details start. New `<section id="spin">` between the opening and *This is me* (150vh, 130vh on phones, no panel). In `assets/scene.js` `prog()` now maps the orbit in three parts: slow before, a fast eased turn of about 85 degrees (28 % of the orbit) while `#spin` is on screen, then the old slow drift (the end pose is unchanged, so the flight still starts where it did). A "Kuala Lumpur, 3.158 N 101.712 E" tag fades in mid-buffer. Spin metrics are read on scroll only, not per frame.
- Checked 1300 px light and dark and 390 px: camera bearing goes about 48 to 133 degrees through the buffer, no errors, no sideways scroll; `tools/check.js` 30/30. Cache key `20261111e`.
- Open: the amount and length are guesses; `SPW` and the `.spin` height tune them. Not tried on a real phone.

## 2026-11-11 · Notes pages re-skinned to match, and a flight-only page
- Notes pages (`notes/*.html`) now load `assets/scene.css` too: same blues, article on a hard-shadow panel, and the aurora is replaced by a still, lightly blurred picture of the city (`assets/city-light.webp` 19 KB, `assets/city-dark.webp` 49 KB). No WebGL on notes. The pictures come from `node tools/make-note-backdrops.js` (re-run it if the scene changes). Theme-colour is the blue on notes. Cache key `20261111d`.
- New `/flight/` (`flight/index.html`): the scene with no floating UI, for viewing and debugging. Scroll flies the route; **H** (or `?panel`) opens a panel with a scrub slider, auto-fly with speed, captions + HUD toggle, theme and a link to the current moment (`#t=0.42`). `scene.js` got `BASE` (loads models relative to itself, so it works from any folder) and a `data-flight-only` mode (no orbit phase). Documented in the README. Not linked from the site, noindex.
- Bug found while testing: auto-fly stuck because `site.css` has `scroll-behavior: smooth`; per-frame scrolling is now instant and keeps its own fractional position.
- Checked: notes index, a long note, the slb-screens tour and a phone note in light/dark; `/flight/` clean, with panel, dark and at 390 px; keyboard (H, Space, arrows, T, U) and wheel-stops-auto-fly. `tools/check.js` now includes `/flight/`. Real-phone frame rate still untested.
- Open: `/flight/` has its own copy of the `#enter` markup; if captions change on the home page, change them there too.

## 2026-11-11 · One site: the 3D city is the home page, no more /v2/
- Owner asked to merge v1 and v2 into a single site with no version name. The old flat-aurora site is commit **`f3b9f08`** (a tag could not be pushed to GitHub from here); to get it back: `git checkout f3b9f08`.
- `/` is now the 3D city version: `index.html` carries the canvas, the flight section and the three.js / `scene.js` scripts directly (no generator). Moved: `v2/v2-3d.js` to `assets/scene.js`, `v2/merge.css` to `assets/scene.css`, models and facade textures to `assets/city/`. Removed: `v2/`, `tools/build-v2.py`, `tools/v2-flight.html`, the "Classic site" nav link, the noindex tag and the before/after screenshots. The og/twitter tags are back (the preview had stripped them). Theme colour is now the blue. `tools/check.js` no longer lists `v2/`; the screenshots were renamed `city-*`. README section is now "The 3D city and the flight"; `CLAUDE.md` updated. Cache key `20261111c` everywhere.
- Fixed a miss from my last push: `main` still had the DevFest slide and its (deleted) photo, so the live page had a broken image. That commit had only updated the generated page. Both the DevFest removal and the curtain photos are now in `index.html`.
- Notes pages keep the plain aurora look (they use only `site.css`); the home page is blue. Open: re-skin the notes pages to match if wanted.
- Checked 1300 px light/dark and 390 px: no page errors, no sideways scroll; `tools/check.js` 28/28. Real-phone frame rate still untested. Old links to `/v2/` now 404.

## 2026-11-11 · Photos into the curtain, DevFest slide removed
- Owner: the DevFest photo is just their lanyard, not an event they took part in, so the "At DevFest" slide (claim) and `assets/me/devfest-lanyard.webp` are removed (the carousel is back to 7 slides). `portrait-white-wall.webp` joins the left curtain column and `on-a-call.webp` the right one: a fifth photo in each repeat group (`--k:4`), so they cycle in with the graduation photos. `v2/index.html` regenerated.
- Checked 1300 px and 390 px: all new images load, no errors; `tools/check.js` 30/30. No CSS or JS changed, so no cache-key bump.
- Open: the curtain's "I write the spec" reel act and the earlier reel-wrap change (0e8cf40) were not touched. If the reel change was unwanted, say so and it is a quick revert.

## 2026-11-11 · Spin reel wraps further round on phones
- On narrow screens (under 600 px wide) `assets/curved-reel.js` now uses tiles at 62% of the size, a narrower width cap (30% of the screen) and a deeper bend (85 degrees instead of the page's 70). The reel shows about three tiles curving away on both sides, instead of one flat banner. Desktop is unchanged. Checked on `/v2/` at 390 px (the opening's reel act) and the classic page at 390 px and 1300 px. Cache key `20261111b`.
- Open: not tried on a real phone. If it is too small or too curved, the two numbers are `0.62` and `85` in `render()`.

## 2026-11-11 · Three new photos in the "This is me" card
- Added three photos as slides 6 to 8 of the REQ-001 carousel (photo, title, one line each): `portrait-white-wall.webp` ("Straight on"), `devfest-lanyard.webp` ("At DevFest") and `on-a-call.webp` ("Between meetings"). `index.html` edited, `v2/index.html` regenerated with `tools/build-v2.py`. The card's steady height is unchanged (the new quotes are short).
- Privacy (public repo): the call photo is the webcam frame only, cropped out of a screenshot, so none of the tabs, the work email, the meeting title or colleague names are in it. The DevFest mirror selfie is cropped above the Menara Maxis visitor badge (a client name) and shows only the DevFest lanyard. Metadata stripped (re-encoded, 0 EXIF tags); originals are not in the repo.
- Not used: the fourth upload, a phone photo of a laptop screen showing the same call. It is skewed and shows work tabs, client names and the work email; the cropped webcam frame covers it. A clean screenshot or a normal photo would work.
- Open: the captions are my wording, so the owner should check them (especially "At DevFest" and "Between meetings"). The webcam frame is low resolution, so a better photo would look sharper.

## 2026-11-11 · "This is me" card no longer reserves the tallest slide's height
- Owner's phone screenshots showed a big empty gap under the short slides (the card kept the height of "Why hire me", because hidden slides stayed in layout).
- Now hidden slides are `display:none`, and `extras.js` (`fit()`) sets `--ms-h` on `.ms-slides` to the height of the short slides (never under about 11em). The longer "Why hire me" slide scrolls inside that box (thin scrollbar, soft fade at the bottom while there is more, `overscroll-behavior: contain`). Scrolling inside a slide pauses the auto-advance like any other touch. Works on the classic page and on `/v2/`: same shared `site.css` and `extras.js`.
- Checked on the classic page and `/v2/` at 390 px and 1300 px: the box height is the same on all five slides and the hire slide scrolls (396 px of content in a 215 px box on a phone). `tools/check.js`: 30/30 OK. Cache key is now `20261111a`.
- Open: not yet tried on a real phone (touch scroll inside the card while the page also scrolls).

## 2026-11-10 · /v2/ is now v1 + v2 merged
- Owner asked for both worlds in one: v1's content, readability, components and way of delivering a portfolio, with v2's 3D city background and look. Info boxes and v2's fonts are not needed.
- `tools/build-v2.py` generates `v2/index.html` from `index.html` (paths to `../`, canvas instead of the aurora, `merge.css`, flight section, three.js). `v2/merge.css` remaps v1's tokens to v2's blues (light paper-blue, v2's night navy for dark), makes each section an opaque panel with a hard shadow, plates the opening's words, and holds the flight HUD styles. Fonts stay v1's (readable); Pixelify Sans only on the HUD.
- The flight moved to between Journey and Contact, with a big *Skip the flight* button; the dock hides while it plays. Scene redraws at ~15 fps while only reading. `pulse.js` now finds its data next to itself. Old stand-alone v2 (`v2.css`, `v2.js`, floating windows) removed; it lives at `c5ca5b5`.
- `tools/check.js` now covers `v2/`: no errors, 404s or sideways scroll at 1300 px and 390 px. Screenshots checked light and dark. Real-phone frame rate and scroll feel still untested.
- Open: notes pages are still plain v1. The v2 page loads about 3 MB of models on top of v1's images.

## 2026-11-10 · /v2/ flight v8: calmer route, smoother camera, sci-fi layer
- Owner feedback: Merdeka part too fast, awkward angles, the camera clipped into Suria KLCC near the skybridge, the spin under the bridge and back felt repetitive, only two buildings looked highlighted (Petronas and Exchange used a different material), the motion was rougher than v1.
- New route (one direction, no loop): swing in, head-on at the skybridge, over the bridge and through the gap, one slow turn up Merdeka 118, over The Exchange 106, wide shot of all four. `#enter` is 780vh. Camera never goes below the bridge level near the towers; raycast sweep: nothing closer than 7 units (the gap itself).
- Smoothness: spring-damped follow instead of a per-frame lerp, scroll map built from path length x slow factor with a monotone cubic (no speed jumps), gentler banking, in-between look-at waypoint so the view never whips.
- All four landmarks share one material. The orb moved out of the flight path.
- Sci-fi layer, inspired by 0z5a.github.io: HUD corners, altitude read-out, progress rail with six sector ticks, landmark tags with distance, beams and halos on each crown, glowing links with pulses, radar ring, floating wireframe shapes.
- Cache key for `/v2/` is `20261110c`. Checked 1100 px light/dark and 390 px by screenshots, no page errors. Real-phone frame rate still untested. Owner says the models are free to download; authors still unrecorded.
- Open: Menara KL is only tagged, not flown past. A real scroll-feel check on a phone is still needed.

## 2026-11-10 · Motion ideas lab (branch only)
- `lab/ideas/index.html`: one self-contained page with four playgrounds from the dropped rail's mechanics: a spine-out notes shelf (turn-to-front), skill flip cards (lift and flip view), a draggable journey strip (springs and bumping) and swinging status hang-tags. Real notes, skills, journey and project data; no images.
- Kept on branch `claude/wonderful-galileo-bgrct6` only, not merged to `main`, and not linked from the site. A private artifact copy was published for previewing.
- Open: owner picks which ideas (if any) to port into the site.

## 2026-11-10 · Project rail dropped
- The owner didn't like the clothes-rail look, so the project rail (commit `5c68a02`) was reverted from the home page and `/v2/`. The cache key is back to `20261108b`.
- The code is still in git history if the spring physics, turn-to-front or flip view are wanted for something else.

## 2026-11-10 · /v2/ flight slowed down, map removed, README story
- Owner asked for a slower flight with more time between the towers, no satellite map, and the history in the README.
- Flight: `#enter` is now 620vh (was 340vh). New 15-waypoint path: sink into the gap, look straight up, rise level with the skybridge, up to the crowns, then Merdeka 118 and over the top. `RT`/`rideU()` give the towers about half of the whole scroll. Six captions. Camera and look-at paths now use uniform Catmull-Rom (centripetal drifted apart).
- Satellite plane and `v2/kl_ground.jpg` removed (the look-at map was disliked). Ground is a plain themed disc (radius 1400) that the fog fades out; the real building footprints stay.
- README: new section "The /v2/ preview: a flight over Kuala Lumpur" with the version history (low-poly canvas to now), how it works, how to rebuild the data, how to change the flight, gotchas and the licence caveat.
- Checked 1300 px light/dark and 390 px: no page errors. Frame rate on a real phone untested.
- Open: model and texture licences still unconfirmed (see README).

## 2026-11-10 · /v2/ real KL city, and the ride becomes a flight
- The owner supplied a Kuala Lumpur city FBX (blender-osm: OpenStreetMap footprints extruded to their tagged heights, plus a 4608x3072 satellite photo and four facade textures). `tools/convert-city.py` parses the binary FBX, ear-clips the polygons, drops the OSM stand-ins where the hand-made landmarks stand (KLCC, Merdeka 118, Exchange 106, Menara KL), recentres on KLCC and writes `v2/kl_city.json` (about 535 KB, 34k vertices, int16 at 0.1 m). It replaces the old random block ring. The ground is the satellite photo (`v2/kl_ground.jpg`, downscaled to 2048 px) on a plane trimmed to the part of the map the photo covers, using the FBX's own UV stretch (u 0..1, v 0.083..0.863).
- Windows come from a shader (`facade()` in `v2/v2-3d.js`): the owner's glass texture gives a window grid by day, the night-office texture lights the windows in dark mode. It is applied to the city and to the landmark models, so floors are readable as the camera climbs.
- The scroll ride is now a flight (the masjid was dropped): down to the plaza between the Petronas Towers, straight up their sides ("Look up"), across to Merdeka 118 and up its face, over the top, then a wide shot. The orbit camera is higher (about 330 m) so it clears the real skyline. Bug fixed: `html.gl` must be set before the scroll maths runs, or `#enter` is `display:none` and the ride starts partway in.
- The city is the real layout, but Merdeka 118, Exchange 106 and Menara KL are not at their true places (they are outside this map), so they are placed beside KLCC. Merdeka 118 is not marked as such in the city file.
- Checked 1300 px light and dark and 390 px: no page errors. Frame rate on a real phone is untested; the page now loads about 3 MB of models and textures.
- Open: author and licence of the supplied models and textures are unknown (no readmes); confirm before keeping them public, or delete the `.json` / `.jpg` files in `v2/`.

## 2026-11-10 · /v2/ scroll ride into Masjid Negara
- New `#enter` section at the end of `/v2/` (340vh, sticky captions). The page scroll is now split: the first part still orbits the skyline, then the camera flies along a Catmull-Rom path (`buildRide()` in `v2/v2-3d.js`) over the pool, through the entrance, along the prayer hall toward the mihrab, then up under the dome. `cam.near` is now 0.3 so interior walls don't clip.
- The masjid now has a real interior: hollow hall with an entrance, carpet rows, ring of columns, mihrab niche, coffered ceiling with a round opening under the 18-fold dome (dome and finial heights also fixed). Dark mode adds a warm interior lamp and a dome glow.
- Without WebGL the section is hidden (`html.gl .enter`). Checked 1300 px light/dark and 390 px: no page errors. Real-device frame rate untested.
- Open: the interior is simple geometry; add arches, a minbar or chandeliers if wanted. A taller or longer ride is one CSS value (`.enter` height).

## 2026-11-10 · /v2/ skyline: KL Tower, Exchange 106, Masjid Negara
- Added the owner's Menara KL model (`v2/menara_kl.json`, from an OBJ) and The Exchange 106 (`v2/exchange106.json`, cropped out of a 55 MB SketchUp Collada precinct and simplified by vertex clustering to about 20k triangles). They replace the stand-in cylinder tower. Tools: `tools/convert-obj.py` (replaces `convert-klcc.py`; takes glass materials or a glass height band), `convert-dae-dump.py` + `convert-dae-crop.py` for big Collada files.
- Masjid Negara is built from code in `v2/v2-3d.js` (no model): 18-fold pleated umbrella dome in the flag's blue with a red band and yellow finial, smaller pleated dome, minaret, waffle-coffered roof slabs, sawtooth hall, reflecting pool. It sits at the foot of the towers in the hero. Hero is a little taller (`min(88vh,720px)`) and the camera raised slightly so it shows.
- Checked at 1300 px light/dark and 390 px: no page errors. Frame rate on a real phone is untested; total model data is about 1.1 MB.
- Open: author and licence of all supplied models are unknown. Confirm they can be published, or delete the `.json` files (the page then falls back to the built Petronas tower and the stand-in KL Tower).

## 2026-11-10 · Merdeka PNB 118 added to /v2/
- Added the owner's Merdeka PNB 118 model (SketchUp Collada, zip) to the `/v2/` skyline behind and to the right of the Petronas Towers. `tools/convert-dae.py` flattens the Collada scene graph (inches, Z-up, instanced nodes) into `v2/merdeka118.json` (about 58 KB, 1.2k vertices). Both landmarks share one scale, so Merdeka 118 stands taller than the towers, as in life. `v2-3d.js` now loads both through one `loadModel()`.
- The raw `.skp` upload can't be read here, so the Collada export was used instead.
- Open: author and licence of both models are unknown (no readme). Confirm they may be redistributed, or delete `v2/klcc.json` / `v2/merdeka118.json`; the page falls back to the built tower, or just omits Merdeka.

## 2026-11-10 · /v2/ uses the real Petronas Towers model
- The owner supplied a SketchUp export of the Petronas Twin Towers (OBJ in a zip). `tools/convert-klcc.py` ear-clips it to triangles, splits it into body and glass, recentres it and writes `v2/klcc.json` (about 520 KB, 16.7k vertices). `v2/v2-3d.js` loads it and scales it to the scene; the old hand-built towers remain as a fallback if the file fails to load.
- Merdeka 118 (`.skp`) was also supplied but SketchUp's own format can't be read here. It needs exporting from SketchUp as OBJ, DAE or glTF first.
- Open: the model's author and licence are unknown (the zip came with no readme). Confirm it may be redistributed, or remove `v2/klcc.json` (the page falls back to the built tower).

## 2026-11-09 · /v2/ scroll-driven KLCC
- `/v2/` now has a fixed WebGL background (`v2/v2-3d.js`, three.js r128 from cdnjs): low-poly KLCC twin towers, skybridge, KL Tower, city ring and orb. The camera orbits and rises/falls with scroll. Light/dark recolors it.
- Falls back to the 2D canvas skyline in `v2.js` when WebGL or the CDN script is missing (`html.gl` class marks 3D on). Windows stay opaque, no backdrop-filter. Reduced motion renders only on scroll/resize.
- Tested only with software GL in headless Chromium (no page errors, no sideways scroll at 1300 and 390 px). Real-device fps is untested; check on a phone.

## 2026-11-09 · /v2/ preview
- New preview at `/v2/` (`v2/index.html`, `v2.css`, `v2.js`): low-poly KL skyline hero on a canvas, floating aqua windows (About, Work, Notes, Skills, Journey, Why, Contact), light/dark toggle, big buttons. Inspired by a reference site; all code and text are original.
- Self-contained: doesn't touch `site.css` or `extras.js`, so no cache-key bump. Links back to the main site and notes with `../`.
- Open: owner to review `/v2/`, then decide whether to swap it in as the homepage. Add a card for UTP studies if wanted. Pixelify Sans loads from Google Fonts; self-host if that matters. The main site gained Pulse and the Roblox card in the meantime; `/v2/` doesn't have them yet.

## 2026-11-10 · Glass lab prototype
- `lab/glass.html` (not linked from the site) and `assets/glass.js`: a reeded-glass panel in one WebGL shader, no library. Sliders for ribs, bend and frost; Aurora or app screenshot as the picture.
- Draws only on screen and in a visible tab; reduced motion = one still frame. Not yet checked at 4x CPU throttle on a real phone.
- Open: decide whether it goes on the page (hero or Notes header) or stays a lab.

## 2026-11-08 · Pulse status report, Roblox card
- New `#pulse` section before Journey: stat tiles, project board, commit map and a recent-activity feed (live GitHub events with a snapshot fallback). Code in `assets/pulse.js`, data in `assets/pulse-data.json`.
- Added the EagleSan Sandbox (Roblox) card to Work (now a row of three minis) and a Journey entry. The repo is private, so it has no repo link.
- Open: refresh `pulse-data.json` (commit counts, `heat`, `recent`) and the board text in `index.html` when projects move. Axrail work is left off on purpose; it lives on LinkedIn.

## 2026-11-08 · Handoff setup
- Added `CLAUDE.md` (auto-read by Claude Code), this log, and `tools/check.js`, a smoke test of every page at 1300 and 390 px.
- Why: so a new chat can start from these files instead of a long conversation.

## 2026-11-07 · REQ-001 carousel, Join Atlas
- "Why hire me" is now **slide 2 of the REQ-001 carousel**: a spec sheet in the photo stack, and the acceptance criteria beside it.
  That slide's timer is 12 s (`style="--dur:12s"` on its dot). The flip card and its Photos | Why hire me switch were removed
  because the owner wanted one carousel, not a separate flip. Hidden slides keep their height, so the card doesn't jump.
- Another session added the **Join Atlas** and the original EER diagram to `notes/jom-al-quran.html`.
- Earlier the same day:
  - Glass folders replaced the Notes coverflow.
  - The README now documents the whole site and every 21st.dev port.
  - Outer columns in the opening: spec on the left, built on the right, with REQ cards.
  - The faint spin reel shows from the first frame again.
  - The opening no longer clips photos.
  - "Axrail" became "axrail.ai".
  - KunKwan is named and linked.
  - The UTP coverflow opens on Languages.

## 2026-11-07 · Big revamp
- New section order:
  1. Opening: reel behind the curtain
  2. *This is me*: REQ-001 card with photos, and six fact tiles
  3. Goals
  4. Notes
  5. UTP
  6. Skill tree
  7. Work: reworked `.pj` cards, with before/after sliders on TaskMatch, MyLokalEvent and SLB
  8. Journey
  9. Contact
- Removed: the Mobile Legends awards, "Off the clock" as a section (DENDROBYTES moved into Journey), and the SURVIVED stamp.
- Notes with live SQL playgrounds: the company database (49 tables) and Jom Al-Quran (56 tables). Both databases are scrubbed.

## 2026-11-06 · Content and components
- UTP section: 42 subjects matched to the transcript, with what was done in each.
- Skill tree, with where each skill came from.
- Coverflows for UTP; Image Stream on the Notes page header.
- The *This is me* carousel moves every 5 s and pauses 20 s after a manual move.
- The GitHub avatar is now the logo and favicon.
- Notes added: SMK Subang, MyLokalEvent v2, KakiLima, JumaatFinder, SLB design, AWS TEB3033.
- Light mode is the default; a colourful aurora now runs across the whole site.
- The opening reel was fixed from 21 fps to 57–60 fps: no mask or clip around it, and 8 slices.

## 2026-11-04 → 05 · Foundations
- Curved screenshot reel, aurora, number ticker, timeline beam, mobile dock (can be hidden), and the curtain of convocation photos.
- SLB IT Asset Disposal gallery and note; the TaskMatch note; the CV viewer and download.

## 2026-10-25 · First version
- One static page: a manifesto, the REQ-001 card, three case studies and a timeline.
  Screenshot: `docs/screens/2026-10-first-version.webp`.
