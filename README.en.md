# 口袋小屋 · Pocket Den

[中文](README.md)

A pixel pal that grows as you finish tasks — its author is in the community group: @Oahgnoh. Feed, play and clean to raise 42 companions across six worlds.

> **v2.32.2**: Simplified the plugin introduction in both languages and added its author's community handle, @Oahgnoh. The README opening now matches the plugin listing. Gameplay, values, interface and saves are unchanged.

> **v2.32.1**: Corrected the JOJO World art mapping: all eight companions now use the supplied artwork meant for their names, with frames, silhouettes, palettes, tag colours and the world cover updated together. Their attribute tags are now two Han glyphs each: 波纹 (Ripple), 探知 (Sense), 时停 (Time), 复原 (Fix), 创生 (Life), 丝化 (Thread), 回转 (Spin) and 剥取 (Pluck); only these eight labels are exempt from the single-glyph rule. No other worlds, values, saves or backdrops changed. This supersedes the mismatched mapping and single-glyph tags in v2.32.0.

> **v2.32.0**: Added the sixth world, JOJO World, with eight single-form companions: Jonathan Joestar, Joseph Joestar, Jotaro Kujo, Josuke Higashikata, Giorno Giovanna, Jolyne Cujoh, Johnny Joestar and Gappy Josuke. Its cover shows Jonathan, Joseph and Jotaro, described as "Eight JoJos, from Phantom Blood to JoJolion". Each arrives with 28×28 transparent pixel frames and white silhouettes recovered from the supplied art, bilingual lines, a dex entry and a hatch card; following the repo's single-glyph rule, their attribute tags are Ripple, Sense, Time, Fix, Life, Thread, Spin and Pluck. The hatch page arranges their cards in four columns and two rows, with full names. None of them evolve: Lv.5 lights the dex without changing their look, and Lv.12 graduates them in gold. The roster grows from 34 to 42; other worlds, values, saves and backdrops are unchanged.

> **v2.31.2**: Corrected the Roco World art for "Demon Ding" and "Ding Demon": the round, dark hatchling is Demon Ding, while the horned, long-eared imp is Ding Demon after its Lv.5 evolution. Each RGB frame and its white silhouette were swapped together. Roco World now introduces itself as "Old friends from Roco Kingdom, all here". The roster, growth rules, saves and other worlds are unchanged.

> **v2.31.1**: Corrected the names, portraits and form mapping of Roco World's three new pals. In the order of the supplied art, the last four pictures are Dragon "Abu", the Dark+Wing "Demon Ding" → "Ding Demon", and Light "Dimo". Abu and Dimo never change form; Demon Ding evolves once at Lv.5 into Ding Demon, keeps that final form, and graduates in gold at Lv.12. Roco World has 12 pals and the roster has 34; the hatch cards, pal card, dex, archive and graduation all show only the forms each species really has. The art is still recovered on a 14px pixel grid into transparent 28×28 frames with white silhouettes, dual attribute tags remain, and growth values and other worlds are unchanged.

> **v2.31.0**: Added dual attribute tags and three new Roco World pals. This version paired the names, art and forms incorrectly; use v2.31.1 instead.

> **v2.30.0**: Growth forms are no longer hard-coded to three. Each species can configure `evolvesAt` for zero, one or two evolutions: the archive, codex, memories, graduation and pal card show only the forms and names the species really has, without spoiling forms it never grows. A species with no evolution stages hides the evolution date, and the XP hint points to the next real evolution or to Lv.12 graduation. Pals with one evolution or none still earn their gold frame at Lv.12 with the same graduation ceremony. The existing 31 companions keep their original two evolutions at Lv.5 / Lv.12 and their three forms; levels, XP, care, saves and pages are unchanged, and no species artwork was added or changed.

> **v2.29.0**: Pocket Den plugs into NextTodo 1.5 plugin cards. It now publishes two cards: a **pal card** with the pal's name and world, current form, level, satiety / mood / cleanliness and XP progress to the next level, and a **growth archive card** with the partners lit, gold graduates and collection progress. They show up in NextTodo's plugin-card widgets (the phone widget shows the one you picked; the computer menu-bar panel and desktop widget show all cards on this device), and other plugins can embed them with `<nt-plugin-card plugin="oahgnoh/nexttodo-pixel-pal" name="pet">` or `name="archive"`. On the computer the pal card draws the current form's pixel sprite in its own HTML layout; small screens and text-only views fall back to the title, value, text and progress above. Cards are read-only views of the save: pals, numbers, saves, backdrops and existing pages are unchanged.

> **v2.28.0**: Roco World gains nine more pals in three families: Wing "Snowplume → Winterquill → Galewing", Ground "Stonehide → Spikecrag → Crowncrag", and Ground "Boulderoll → Cragroll → Prismcrag". The nine supplied pictures were recovered on the 14px pixel grid, background removed, and aligned into 24 / 28 / 32px transparent frames with matching white silhouettes. Chinese and English introductions, full dialogue, dex entries and hatch cards are included. Roco World grows from 6 to 9 pals and the roster from 28 to 31; its cover still shows Miao, Spark and Bubble, and existing pals, growth values, saves and backdrops are unchanged.

> **v2.27.2**: The Up next card's portrait goes back from 56px to 48px (42px sprite). At 56px the sprite almost filled the row and drew more attention than the name and status line; at 48px a two-line status sentence (about 54px) sits level with the portrait, so the row reads evenly. Single-line cards drop from 66px to 60px tall at 380px. Longer sentences still grow the card instead of being cut: two-line Chinese is 66px, three-line English is 84px, and the longest at 320px is about 101px. The tray stays at 107px; portrait styling, level badge, copy, values and interactions are unchanged.

> **v2.27.1**: The icon is back to the previous one: the pointed-ear cat-ear pocket with two square eyes and a softly rounded base. Still a single-colour `currentColor` 12×12 pixel outline that follows the current NextTodo theme automatically and appears consistently in the plugin list, page title and menus. Worlds, pals, care rules, saves and pages are unchanged.

> **v2.27.0**: Pocket Den gets another new icon: the pointed-ear cat-ear pocket now has two enlarged square eyes with a small bridge between them, for a livelier, more pet-like expression. The single-colour `currentColor` glyph keeps its 12×12 pixel outline, follows the current NextTodo theme automatically, and appears consistently in the plugin list, page title and menus. Worlds, pals, care rules, saves and pages are unchanged.

> **v2.26.0**: The pal cards at the top of the tray and the Up next page are more compact. The tray card shrinks from 215px to 107px (about −50%): the quick care button moves up beside the name, and the three stats now sit side by side in three columns, each with its label, five-pixel bar and status word; the status sentence is visible again too. The Up next card goes from 72px to 66px for short and two-line sentences, its portrait grows from 48px to 56px, and the level becomes a small chip beside the name. Status sentences are never cut: very long ones let the card grow (up to 82px in English at 380px). Both cards share the same portrait tile and level badge, and the button is still a native `nt-button`; status colours, values, care rules and other pages stay the same.

> **v2.25.2**: The Raise a new pal hint in the growth archive now uses the full line width again. At 390px and the default type scale it fits on one line, nearly matching the button's right edge above it; on narrower screens or larger type it wraps only between clauses, never inside a word or as a half-width block with a large empty right side. Everything else stays the same.

> **v2.25.1**: Fixed the line break in the growth archive's Raise a new pal hint: a `24em` cap ends the first line at the comma, so the Chinese phrase for "not graduated" no longer splits across lines. The copy, alignment and everything else stay the same.

> **v2.25.0**: Pocket Den has a new icon: a cat-ear pocket with one-pixel pointed ears, two square eyes and a softly rounded base. The single-colour `currentColor` glyph keeps its 12×12 pixel outline, follows the current NextTodo theme automatically, and appears consistently in the plugin list, page title and menus. Worlds, pals, care rules, saves and pages are unchanged.

> **v2.24.3**: The companion portraits in the growth archive, tray and Up next panel now share a quiet solid tinted tile instead of the checkerboard. The Raise a new pal hint is left-aligned with a capped line length, and each memory's three stats now sit in one light row instead of nested cards. Everything else stays the same.

> **v2.24.2**: A cleaner world picker. The subtitle under its title and the hint under the list are gone, leaving the world name, the world list and the asset notice. Everything else stays the same.

> **v2.24.1**: Reverted the keyboard-follow rename behaviour added in v2.24.0; renaming on the hatch screen works as it did in v2.23.0 again, without the page scrolling itself when the keyboard opens. The growth archive's fixed header, independent scrolling pane and theme-following background are kept.

> **v2.24.0**: The growth archive's "Current pal / Dex / Memories" tabs now sit in their own fixed header while only the pane below scrolls, so neither the dex nor memories shift as you scroll and each tab starts at the top. The header paints no extra background, so it stays part of the current theme surface. Everything else is unchanged. The keyboard-follow rename behaviour originally added in v2.24.0 was reverted in v2.24.1.

> **v2.23.0**: The den and the growth archive are steadier. Coming back from another page now gets one greeting instead of two; the "Current pal / Dex / Memories" tabs in the growth archive move as one solid sticky header, so scrolling the dex or memories no longer makes them jump. The world picker is now a NextTodo-style bottom sheet: it stays on the same page, has no close button, and can be pulled down by its top handle. The hatch subtitle is one sentence, and you can rename your pal right in its heading; the separate name field at the bottom is gone. The third-party notice moved to the bottom of the world sheet. Worlds, pals, growth numbers, saves and backdrops are unchanged.

> **v2.22.0**: The hatch flow feels like Pocket Den again. The dark Pocket Den brand bar, flat paper surfaces and NextTodo's buttons, focus rings and bottom sheet make it sit naturally beside the rest of the app. Choosing a world, picking a first-meeting pal, naming it and welcoming it all happen on one screen: the world entry is in the top right and opens a radio-list bottom sheet; worlds of 3 and 6 use three-column cards while Poke World's 13 tighten into a five-column grid. Only first forms are shown; worlds, pals, numbers, saves and backdrops are unchanged.

> **v2.21.0**: The hatch flow is now one page for the world and one for the pal. Worlds only show their first-meeting forms, and each cover shows just the three first pals; later forms and names stay out of the hatch flow and wait to be unlocked in the dex. The four Poke World packs are now one "Poke World" with 13 pals, led by Bulbasaur, Charmander and Squirtle; Roco World's cover now shows Miao, Spark and Bubble. Five worlds and 28 pals in all; growth rules, existing saves and backdrops are unchanged.

> **v2.20.0**: Roco World gains three new families of three. Water: Panshell → Clackshell → Bubblehelm. Ghost: Conetail → Lilybell → Bloomgazelle, and Wispcap → Phantcap → Umbralume. Each of the nine supplied pictures was restored pixel by pixel into a clean transparent frame at 24 / 28 / 32 px, with full Chinese and English introductions, dialogue, dex entries and hatch cards. The roster is now 28 species, and Roco World grows from three to six.

## How to use

- **Pick a pal**: choose a world, pick a first-meeting companion, name it and welcome it, all on one hatch screen. There are six worlds: three original worlds of three (The First Home, Rainlamp and Windloom), the merged Poke World with 13 pals, Roco World with 12, and JOJO World with 8; use the world entry in the top right to switch from a radio-list bottom sheet, which you can also pull down by its top handle. The pal's name in its heading is editable; the separate bottom name field is gone. The hatch page only shows first forms; later looks and names wait for you to unlock in the dex.
- **Grow together**: each finished task gives +10 XP. Feed gives +30 satiety, Play +25 mood and Clean +40 cleanliness, plus +5 XP each; every care action has its own cooldown and daily limit. Stats never drop below 20, and nothing bad happens if you forget.
- **Evolve and graduate**: Each species shows the forms it really has, driven by its `evolvesAt` (0, 1 or 2 evolutions); the original 31 still evolve into their middle form at Lv.5 and their final form at Lv.12, then **graduate with a gold frame**. Roco World's new Abu and Dimo keep one form: they light the dex at Lv.5 without changing shape and graduate straight into a gold frame at Lv.12, with no evolution animation. Demon Ding evolves once at Lv.5 into Ding Demon and stays in that final form through Lv.12 graduation; the archive and dex show only the two forms it really has. Species with no next form simply level up, and the Lv.12 gold graduation is unchanged when there are fewer forms. Gold graduates are saved to Memories, and pals with evolution stages play a short evolution-and-graduation scene at max level.
- **A two-tier dex**: Lv.5 lights a species (green rim), and Lv.12 adds its gold frame (★). Lights and gold frames survive raising a new pal; light all 42 species to become a Dex Master.
- **Raise the next one**: choose "Raise a new pal" on the Current pal tab. After you confirm, the old pal is replaced immediately and the new one starts at Lv.1; only gold graduates are kept in Memories. The dex and Memories are never cleared by raising a new pal.
- **Your room**: the backdrop follows your local clock through six light palettes; The First Home, Rainlamp and Windloom each have their own scene. Tap, pat, pick up or put your pal down and it responds; you can also care for it from Up Next, the tray and the task detail line. Names and growth data live in NextTodo's plugin storage.

- **Plugin cards**: NextTodo's plugin-card widget, menu-bar panel and desktop widget show two cards that keep themselves up to date: the pal card with your current pal, its three stats and XP progress, and the growth archive card with the partners lit and gold graduates. Other plugins can embed them too; on the computer the pal card draws the current form's pixel sprite.

## Settings

- **A daily reminder**: off by default. When on, it sends at most one notification a day, only on a day you have not opened the room yet; the default time is 20:00 and can be changed. Needs notification permission.
- **Sound**: short 8-bit sounds for taps, eating, level-ups and evolving; can be turned off at any time.
- **Your data**: the name, level, form and care records are kept in NextTodo's plugin data and synced with your account.

## Permissions

- `read`: reads tasks and completion records to give the current pal XP when you finish a task, show how much XP is left to the next level, and update the pal cards.
- `notify`: sends the optional daily reminder; no notification is sent unless you turn it on.

No network, no task edits, no analytics. Day parts come from the local clock only; there is no location access.

## FAQ

- **Does changing the world pack move my current pal?** No. The yard follows the world of the pal you are raising; only welcoming a new pal changes your current companion.
- **Do tasks finished while NextTodo was closed count?** Yes. Completed tasks that have not been claimed yet turn into XP next time you open the app.
