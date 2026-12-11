# Third-Party Asset Credits

Fantasma uses free-to-use community assets. This file credits every external
asset in the game, per the asset authors' licensing wishes.

## Source: Team Aqua's Asset Repo
A community library of free-to-use Gen-3 decomp assets.
<https://github.com/TeamAquasHideout/Team-Aquas-Asset-Repo>

License posture: assets are free to use and edit by default; a few are marked
"not free to edit" in their folder README and we respect that. Credit to the
original creator is required for every asset used.

### Character sprites (in use)
- **spilledpizza** — DP_Scientist overworld sprite, the shared base for the
  Kanto color-coat lab aides.
- **hyo** (Steven and Wally overworld redraws), via the GBA Sprites Pack.

### Hoenn overworld tiles (in use)
- **Game Freak / Nintendo** — Pokémon Diamond/Pearl/Platinum long grass,
  via **Bulbapedia**. Fantasma maps its shading to moonlit greens, joins and
  varies its blades, and bakes the original tips/roots into ragged cell
  borders. It replaced the earlier Minish Quest grass, none of which ships any
  more.
- **Roger Wrightshoe (aka Gray Ninja)** — plain ground art from
  `Tilesets/Other Tilesets/Roger Wrightshoe/greenery.png` in **Team Aqua's Asset
  Repo**. Fantasma quantizes and recolors the ground for its moonlit palette.
  Unbound's park was a ground color reference; its pixels are not imported.
  Source credit request: the folder's `README.md`.
- **LeoB (leob0505)** — ORAS-style Hoenn General terrain, Petalburg town
  tiles and matching door animations, from **Team Aqua's Asset Repo**, folder
  `Tilesets/The Great Tileset Exchange/Full Tilesets/LeoB ORAS/`.
  Inspired by **TheDeadHeroAlistair** and **Pokemon Omega Ruby/Alpha Sapphire**,
  as credited in the author's `credits.md`. Fantasma preserves gameplay
  attributes and merges its custom town dressing and legacy-town palettes.

### Tiles in the ROM, not used by any map
- **Princess-phoenix** and the **Pokémon Rejuvenation team** — the Pyramid
  Interior tileset, in the insertable version by **Rahtak**, from **Team Aqua's
  Asset Repo** (The Great Tileset Exchange). Credit required. It was brought in
  while the Golden Mine was being designed and is compiled into the game, but
  no map uses it. The Battle Pyramid's own tiles are Game Freak's.

## Source: Platinum OW/Trainer Sprite Pack (SPRITEPACK-PLATINUM)
A pokeemerald-format D/P (Sinnoh) trainer and overworld sprite pack by
**spilledpizza**, with **TheWiggliestJiggliest**, **RichardPT**, **robloxmaster376**,
**The Spriters Resource** and the **Radiant Quartz / Prismatic Platinum team**
([PokéCommunity thread](https://www.pokecommunity.com/threads/platinum-ow-trainer-sprite-pack-for-pokeemerald-pokefirered.537257/)).
License: "use as you please, but credit all those below". Used as the base art for the
recast Hoenn gym leaders (e.g. Regina from Cynthia, Bruno from Crasher Wake,
Fortuna from Fantina, Lucia from Maylene, Spettro from Volkner), the Kanto cast and the HQ crew.

## Source: FRLG Accurate NPC Megapack (Relic Castle Edition)
Compiled by **SoulfulLex**, who asks that the original spriters be credited.
- **Kalarie** — the Anime Butch overworld, used for the Rocket Admin.

## Source: Unbound-style start menu
The menu framework credit goes to **miriamlefae** and the USM branch authors;
see `CREDITS.md`. The icons themselves are Fantasma's own (see below).

## Fantasma's own art and music

Fantasma's new art and music were made with AI tools at the owner's
direction, mostly Gemini (Google) for images and Codex (OpenAI) for music.
That covers the battle backgrounds, the new map art, the title screen, the
menu icons, the Trainer Card trophies and pages, the Golden Mine tiles and the
soundtrack. No third-party art or music is reused in them.

Earlier builds used high-resolution paintings. In v1.0 the title screen
and battle backgrounds are redrawn as GBA pixel art, and a few late-game
screens (the credits roll and the Hall of Fame among them) are still
paintings. Emerald's music is replaced by Music V2: an original soundtrack of
22 looping themes and 10 short cues, played on Emerald's own GBA instrument
samples, plus the Fantasma boot bell. The Golden Mine floor is Granite Cave's
floor from Pokémon Emerald.
