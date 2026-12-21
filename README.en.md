# 口袋小屋 · Pocket Den

[中文](README.md)

A pixel companion that lives inside NextTodo: every task you finish earns it 10 XP and a little mood, and feeding, playing and cleaning help it grow from a hatchling into its final form.
Nothing bad happens if you forget it, its stats never drop below 20, and its name and growth data stay in NextTodo's plugin data.

The interface now uses one Cartridge Pocket design language across the main pages, settings and panels/tray, following NextTodo's light and dark themes.

> **Fast takedown channel**: If you are a rights holder of character artwork used in any third-party world pack, please contact us via [GitHub Issues](https://github.com/Oahgnoh/nexttodo-pixel-pal/issues). We will remove the material **within 48 hours** of receiving a rights notice.

## How it plays

- **Hatch & world packs**: on first open, pick a "world pack" on the hatch screen — original packs come first: The First Home has three original pals (Sprout, Ember, Aqua), Rainlamp has Rainlet, Wickling and Paperbud, and Lumen Hollow has Wickfawn (Wickling / Candlebud / Lampcrown), Mosshell (Dewtuft / Mosshatchling / Lotushell) and Glowmoth (Glowgrub / Lampwing / Lanternmoth), with six day-part static backdrops. They are followed by the third-party packs: Poke World I (Bulbasaur, Charmander, Squirtle and Pikachu), Poke World II (Chikorita, Cyndaquil and Totodile), Poke World III (Treecko, Torchic and Mudkip), Poke World IV (Turtwig, Chimchar and Piplup) and Roco World (Miao, Spark and Bubble). World packs are minimal cards with just the world name and avatar previews, laid out in a wrapping grid; your last choice is remembered. Picking a pack confirms it and closes the chooser; only that world's pals show below — then choose one and give it a name.
- **Raise the next / start over**: tapping "Raise a new pal" on the "Current pal" page first opens a confirmation sheet listing the reminders (graduated pals go to Memories, ungraduated ones aren't kept, confirming replaces the pal right away, and the new pal starts at Lv.1); you must tick "I understand" to continue. "Next pal" in the graduation celebration goes straight there. **On confirmation**, the old pal is saved into Memories and cleared immediately, then the world-pack chooser opens; the hatch screen only picks the new pal — no "back out until hatch" rule. Cancelling the confirmation changes nothing.
- **Grow & graduate**: finishing a task gives +10 XP. A hatchling evolves at Lv.5 and again at Lv.12, with a short scene each time; at Lv.12 it **graduates with a gold frame**. Levels after Lv.5 cost 120 XP each, and the cumulative Lv.12 threshold drops from 1540 to 1120 (about 112 tasks; progress and titles in existing saves never go backwards). Reaching max level plays a combined "evolve + graduate" scene and opens a gold graduation celebration.
- **Two-tier collection dex**: evolving at Lv.5 gives a species its **ordinary light** (green rim); graduating at Lv.12 adds its **gold frame** (★). Each is recorded once and raising a new pal never clears either. Species already graduated before this update count as both lit and gold-framed. The dex groups species by world, and lit entries open that species' full three-stage evolution line. Ordinary-light all 28 species to become a Dex Master and reveal the on-page brass award; gold frames remain a longer-term collection goal.
- **Care**: Feed +30 satiety (3 h cooldown, 4 a day), Play +25 mood (1 h cooldown, 4 a day), Clean +40 clean (6 h cooldown, 2 a day). Each care action also gives +5 XP.
- **The First Home scenery**: when your companion is from The First Home, its backdrop is its own six-part sunny meadow with blue sky, clouds, far hills and wildflowers; companions from other worlds keep their own backdrops.
- **Tidelume Cove**: The new world pack brings three companions—Pearlfin Puff (Bubble Pip / Twinpearl Puff / Pearlfan Sovereign), Bloompincer Crab (Budsprout Crab / Blossom Pincer / Crownbloom Crab) and Kelpcrest Sea Dragon (Tide Sprout / Gilded Frond / Pearlflame Crown Dragon)—with six day-part static backdrops.
- **The First Home art refresh**: all nine pixel frames for Sprout → Leafhorn → Forestcrown, Cinder → Flametail → Blazecrest and Dewdrop → Wavefin → Tidecrest have been redrawn — rounder pear-shaped bodies, cream bellies and brighter catch-lit eyes; they now grow from twin leaves → leaf horns → a little forest crown, charcoal-tipped ears → a blazing tail → a crown of fire, and a big bubble → wave fins → a pearl-bubble tide crown. Happy, eating, sleeping, blinking, surprised, dizzy and sad faces are new expression frames; dull leaves when hungry, dimmed flames at low mood and grey bubbles when dirty remain as state hints. Backdrops, names, types, dialogue and stats are unchanged.
- **Play**: tap, pat, or pick it up and drop it back on its mat — it reacts to all of it, and naps at night.
- **Time of day**: the scene follows your local clock through six day parts — dawn (07–10), morning (10–13), afternoon (13–17), dusk (17–20), twilight (20–23) and night (23–07) — each with its own sky palette and atmosphere. When a new daytime part arrives it says one fitting line. Night is still sleep time (it sleeps and nothing decays); day parts only change the view and lines, never stats, cooldowns or care rules.
- **Rainlamp scenery**: when your companion is from Rainlamp, the room becomes its own little rainy-town yard — tiled eaves, warm paper windows, paper lanterns under the eaves and across a string, wet flagstones, and a puddle catching the lights while a fine rain keeps falling. The yard follows the same six local day parts with different light (mist blue at dawn, warm orange at dusk, deep blue lantern night after dark). At the final stage each family adds a small signature detail: a rainbow for the rain family, drifting fireflies for the lantern family, wish-stars for the parasol family. Companions from other worlds keep the original meadow; changing the hatch world only affects the next companion, never the one currently in the room.
- **Nearby**: see and care for it from the Up Next card, the tray panel and the task detail line; your agent can also check on it and care for it.
- **Archive**: three tabs — "Current pal", "Dex" and "Memories". Current pal shows growth stages (the current species' three forms), plus three figures — days together, tasks done together and care actions — with the evolution date as a small line under the level; the "Raise a new pal" button lives only on this tab. Dex groups species by world: a green rim records an ordinary light, while a gold frame and ★ record a gold graduation. Memories keeps a separate memory for every **graduated** companion — portrait, name, species and world, graduation date, plus the tasks it helped you finish, days together and care actions. Raising the same species twice leaves two records, newest first. A memory's tasks/days/care are frozen to the last interaction the moment you confirm raising the next pal.

## Reminders and privacy

- The daily reminder is off by default. When on, it sends at most one a day at 20:00, and only on days you haven't opened Pixel Pal.
- The plugin only reads your tasks and completion records. It never goes online, changes your tasks, or collects any analytics.
- Day/night and the six day parts are computed from the local clock only — no location access, no network.

## Install

1. In NextTodo, go to Settings → Plugins → Add plugin → Install from file and pick `dist/plugin.zip`.
2. Or push the repo to GitHub, tag a release, and paste the repository URL in Add plugin.

## Development

Requires Node.js 22.12 or newer.

| Command | What it does |
|---|---|
| `npm run dev` | Rebuilds on change and serves `http://127.0.0.1:5174` for NextTodo's developer mode |
| `npm run build` | Type-checks and writes `dist/plugin.zip` |
| `npm run check` | Checks the package; `-- --strict` also fails on guideline warnings |

Pages live in the root `*.html` files and `src/`: `src/core.ts` is the single source of truth for numbers and saved data, `src/sprites.ts` draws the pixel art, `src/background.ts` handles the daily reminder and agent actions. The UI uses NextTodo's components (`<nt-card>`, `<nt-button>`, `<nt-switch>`) and `--nt-` theme variables, so it follows NextTodo's theme, dark mode and language.

## Assets and license

- Plugin code: MIT License.
- Companion artwork, the Rainlamp yard and the six backdrops for Lumen Hollow and Tidelume Cove in the four original worlds (The First Home, Rainlamp, Lumen Hollow and Tidelume Cove) were drawn for this project and ship under the same MIT License as the code.
- Character artwork in third-party world packs (Poke World I–IV and Roco World) is copyrighted by its respective rights holders. The cropping, outline recolouring and uniform framing done in this project are technical processing only and constitute neither a claim of rights nor a grant of authorisation.
- This project is a non-commercial, fan-made open-source work. It does not profit from the project and asserts no rights over any third-party IP.
- If a rights holder wishes to have any material removed, please reach out via [GitHub Issues](https://github.com/Oahgnoh/nexttodo-pixel-pal/issues); we will remove it promptly (**within 48 hours** of notice).
- We recommend using this project only for personal study and local use.
