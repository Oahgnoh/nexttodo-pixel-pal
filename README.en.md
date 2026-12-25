# 口袋小屋 · Pocket Den

[中文](README.md)

**The author is in the community group: @Oahgnoh.** A pixel pal that grows as you finish tasks; feed, play and clean to raise 46 companions across six worlds.

## How to use

- **Pick a pal**: choose a world, pick a first-meeting companion, name it and welcome it, all on one hatch screen. There are six worlds: three original worlds of three (The First Home, Rainlamp and Windloom), the merged Poke World with 13 pals, Roco World with 16, and JOJO World with 8; use the world entry in the top right to switch from a radio-list bottom sheet, which you can also pull down by its top handle. The pal's name in its heading is editable; the separate bottom name field is gone. The hatch page only shows first forms; later looks and names wait for you to unlock in the dex.
- **Grow together**: each finished task gives +10 XP. Unchecking and rechecking an already-credited task, or deleting an old completion record, neither takes XP back nor pays twice. Feed gives +30 satiety, Play +25 mood and Clean +40 cleanliness, plus +5 XP each; every care action has its own cooldown and daily limit. Stats never drop below 20, and nothing bad happens if you forget. Even if you check a panel first, your pal saves the recap of tasks you finished away and the graduation celebration for your return to the den.
- **Evolve and graduate**: Each species shows the forms it really has, driven by its `evolvesAt` (0, 1 or 2 evolutions); the original 31 still evolve into their middle form at Lv.5 and their final form at Lv.12, then **graduate with a gold frame**. Roco World's new Abu and Dimo keep one form: they light the dex at Lv.5 without changing shape and graduate straight into a gold frame at Lv.12, with no evolution animation. Demon Ding evolves once at Lv.5 into Ding Demon and stays in that final form through Lv.12 graduation; the archive and dex show only the two forms it really has. Species with no next form simply level up, and the Lv.12 gold graduation is unchanged when there are fewer forms. Roco World also welcomes four more: Guard Hound evolves into Sonic Hound at Lv.5, Little Unicorn into Platinum Unicorn at Lv.5, and Latt into Kula at Lv.5, while Big-Ear Bonnet becomes Bonnet Doll at Lv.5 and Snowshade Doll at Lv.12. Gold graduates are saved to Memories, and pals with evolution stages play a short evolution-and-graduation scene at max level.
- **A two-tier dex**: Lv.5 lights a species (green rim), and Lv.12 adds its gold frame (★). Lights and gold frames survive raising a new pal; light all 46 species to become a Dex Master.
- **Raise the next one**: choose "Raise a new pal" on the Current pal tab, read the rules and confirm to return to the hatchery. The handover happens only when you welcome the newcomer — come back first and your current pal is unchanged. The new pal starts at Lv.1; a gold graduate you leave behind gets a Memories page, and the dex and Memories are never cleared by raising a new pal.
- **Your room**: the backdrop follows your local clock through six light palettes; The First Home, Rainlamp, Windloom, JOJO World and Roco World each have their own scene. The First Home keeps its familiar sunny meadow and layers life over it: clouds drift across the sky, birds and butterflies cross the meadow, petals ride the breeze; fireflies glow from dusk, stars twinkle after dark and a meteor occasionally streaks past. Poke World's original meadow keeps its old sky, clouds, rolling ridge, wildflowers and central mat, and now adds layered hills with a far treeline, two round trees, daisies, mushrooms, stones and tall grass that sways in the breeze, plus a woven rim on the mat; morning brings mist, the forenoon has birds, afternoon butterflies and drifting pollen, and fireflies flicker from dusk through night. JOJO World's Golden Wind canal adds a 6-second seamless loop of drifting clouds, gulls, a bobbing gondola, rippling water and warm window light; Roco World is now a Lakeside Academy of Magic: a clock tower, blue-roofed halls and an observatory mirror stand across the lake, with a stone terrace, an open spellbook, a street lamp and an inlaid magic circle up close; its 48-second seamless loop drifts clouds overhead and reflections across the water, moves the clock hands, flutters the banner and floating pages, sends a little boat across the lake, and lights the stars, windows and lamp after dusk. Windloom's cloth-drying terrace now centres on a windmill on a mid-ground knoll, with three dyed cloths on the left rack, two cord lanterns on the right, a grass ring and far trees, and a smoother dithered sky; in its 48-second seamless loop clouds drift, the mill sails turn and the cloths, bunting and ribbons sway, while after dark stars twinkle, the mill window and lanterns glow and fireflies wander. Tap, pat, pick up or put your pal down and it responds; you can also care for it from Up Next, the tray and the task detail line. Names and growth data live in NextTodo's plugin storage.

- **Plugin cards**: Partner cards adapt to the widget size across 2×1, 1×2, 2×2 and 4×2; the 2×1 card drops the name and top row to give the space to the pal and stats, and desktop cards keep a square shape. The pet card (`pet`) shows the pal, level, three stats and XP progress; the growth archive card (`archive`) shows partners lit and gold graduates. Other plugins can embed them with `<nt-plugin-card plugin="oahgnoh/nexttodo-pixel-pal" name="pet">` or `name="archive"`.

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
- **What if my save can't be read for a moment?** The den, cards and panels say so instead of showing an empty file. Tap "Try again" in the den; nothing is written while the save is unreadable, and your progress is there once it's back.
- **What if the den is open in more than one place, or a retry happens?** Each feed, play or clean is saved once, so XP, daily counts and cooldowns move together and a retry is never counted twice. If another page cared for the pal first, this page recalculates from the latest progress instead of overwriting it.
