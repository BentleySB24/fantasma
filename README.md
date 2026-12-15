![Fantasma](media/banner_pixel.png)

# Fantasma: Steal Pokémon Abilities. Steal Their Identities.

Play as a ghost that haunts a darker Hoenn. Steal abilities, identities and rob stores. Be the villain.

A Pokémon Emerald ROM hack built on [pokeemerald-expansion](https://github.com/rh-hideout/pokeemerald-expansion).

![Beat a trainer, reave their Drizzle, stitch it into Duskull, make it rain](media/03_drizzle_steal.gif)

**Fantasma v1.1 (Part I: Hoenn)** is out: the full Hoenn story, start to finish.

**[Patch in your browser at fantasmaromhack.com](https://fantasmaromhack.com/patch/)** · [Download on Hackdex](https://www.hackdex.app/hack/fantasma) · [Manual BPS patch](https://github.com/BentleySB24/fantasma/releases/latest) · [Report a bug](https://github.com/BentleySB24/fantasma/issues/new/choose) · [Leave playtest feedback](https://github.com/BentleySB24/fantasma/issues/new?template=playtest_feedback.md) · [Discord](https://discord.gg/TY6rjSCEAt)

This repository hosts release patches and bug reports. It contains no ROMs and no game data.

---

I've played Pokemon since the 90's and have always had an idea for a rom hack built around stealing abilities and applying them to ANY pokemon. Ghost typing always intrigued me growing up (big Gengar fan) and thus Fantasma (ghost in Italian) was born. I picked the Duskull line because it seemed the most likely to steal your abilities and it has the 3 stages that most starters have. Plus their art is dope.

## Features

- 50+ boss battles
- 100+ sigil items (stolen abilities). Works just like a nature mint. (It's very fun playing with a Huge Power Slaking or a Volt Absorb Gyarados... Trust me.) The enemies fight fire with fire and have custom abilities too!
- Original maps, handmade in Porymap: Lunar Woods, Bellgrave Abbey and the Cellar HQ
- Original quests: rob the mart, crack the Game Corner vault, hunt down Hoenn's gods after the League, plus a bunch of side stuff
- Minimal grind: Cap Candy, level catch up, EV Ashes, IV Salts (like bottle caps)
- Memory Altar: learn level up, TM, egg and move tutor moves all in one place
- 8+ disguises: play as the ghost and steal identities as you move through the gym ranks
- Wanted system, think GTA. The more evil stuff you do the more the heat rises and hunters come to ambush you!
- Big Game: steal a rare Pokemon right from beside its trainer. A stolen Pokemon wears the outlaw mark, a crimson trim and a burglar's mask, on its battle, party and summary cards.
- Golden Grave - in game slot machine that gives out items, mints and some special sigils you can't get anywhere else. The hotter your heat, the better the odds.
- Custom dark menu with modern graphics and tools: Venom Cup (pre-poison your mons), Grave Dial (edit the time), Spirit Sight (reveals hidden Pokémon and secrets)
- New soundtrack: 22 looping themes and 10 short cues made for Fantasma, played on Emerald's own GBA instruments
- Tons of QoL: Life Flask party heal, on-screen Heat and Flask gauge, improved fly, sneak, portable PC, Phantom Charm (a repel or lure that never runs out), speed controls, two registered key items, Litwick Candle (auto-Flash), Type Chart item, move relearning anywhere, boss scouting before big fights. Plus a dozen smaller things you'll notice.

| | |
|---|---|
| ![Duskull's summary card with the stolen SIGIL Drizzle over Spirit Reaver](media/02_stolen_sigil_summary.png) | ![A beaten Leader turns to stone and Duskull takes the identity](media/04_identity_theft.gif) |
| ![Lunar Woods at night](media/06_lunar_woods_night.png) | ![Duskull robs the Oldale Mart](media/07_mart_robbery.png) |
| ![A League hunter scout ambushes you on the road](media/05_wanted_ambush.png) | ![Battle moves with type effectiveness tags](media/08_battle_hud_moves.png) |
| ![The Fly map with the Duskull cursor](media/09_fly_map_pixel.png) | ![The New Game screen: Standard, Unfair, Remix locked, Nuzlocke rules](media/10_mode_picker_v10.png) |

## Modes

Pick on the New Game screen. All of them are open from the start:

- **Standard**: Shift or Set, and Bag items allowed. An easy early game that opens wide after Gym 6.
- **Unfair**: +2 boss levels, full EVs and smart AI, Set mode locked, no Bag items in trainer fights.
- **Nuzlocke rules**: a switch on the same screen, with either mode.

v1.1 is Part I, the full Hoenn story through the League and the God Hunt after it. **Hoenn Remix** and **Part II (Kanto)** come in later updates.

## How to play

**Recommended:** patch it in your browser at [fantasmaromhack.com/patch](https://fantasmaromhack.com/patch/). Pick your Emerald file and it checks it, patches it on your own device and hands you the game. You need a clean **Pokémon Emerald (USA/Europe)** ROM dumped from your own cartridge. The [Hackdex page](https://www.hackdex.app/hack/fantasma) works too.

**Manual patching**, if you prefer your own patcher:

1. Download **Fantasma Part I v1.1.zip** from the [latest release](https://github.com/BentleySB24/fantasma/releases/latest).
2. Patch a clean **Pokémon Emerald (USA/Europe)** ROM dumped from your own cartridge:
   - size 16,777,216 bytes, CRC32 `1F1C08FB`, SHA-1 `f3ae088181bf583e55daf962a92bb46f4f1d07b7`
   - use [Rom Patcher JS](https://www.marcrobledo.com/RomPatcher.js/), Floating IPS, or any BPS patcher.
3. A correctly patched game is 33,554,432 bytes, CRC32 `1CF4A54D`, SHA-1 `7af65153f0bbfdc183ae19d16fd5e645bd70ac86`.

Play on **mGBA** (tested). If your emulator asks for a save type, choose **Flash 128K**.

Start a NEW GAME, save with the in-game SAVE option, and keep your save file for future versions. Coming from an older build? Keep your save and choose CONTINUE. If you get stuck, START > GUIDE has a recap and an UNSTUCK option.

## Reporting bugs

[Open an issue](https://github.com/BentleySB24/fantasma/issues/new/choose) with the version (v1.1), your emulator and device, where you were and what you were doing, and a screenshot if you can.

## Playtest feedback

Played it? [Leave playtest feedback](https://github.com/BentleySB24/fantasma/issues/new?template=playtest_feedback.md): how far you got, what was fun, and where you got stuck. Short answers are fine, and nothing has to be broken.

## Credits

Fantasma is a one-person project. The concept, the design, the story direction, the balance and every call on what goes in are mine. I built the new maps myself in Porymap, and I've playtested every build start to finish. I built it with AI tools. They wrote most of the code and scripts, drafted dialogue that I directed and edited, and helped make the pixel art (title, battle backgrounds, map tiles, menus and portraits) and the soundtrack. Earlier builds used high-res paintings; for v1.0 the title screen and battle backgrounds were redrawn as GBA pixel art, and Emerald's music was replaced by Music V2, an original soundtrack of 22 themes and 10 cues on Emerald's own GBA instruments.

Built on pokeemerald-expansion by Rom Hacking Hideout, with sprites by the Platinum OW/Trainer Sprite Pack team (spilledpizza and others), Kalarie, hyo, merrp and aarant, and tiles by LeoB and Roger Wrightshoe. Full credits: [CREDITS.md](CREDITS.md) and [ASSET_CREDITS.md](ASSET_CREDITS.md). Thank you to everyone listed there.

Fantasma is a free fan project. It is not affiliated with or endorsed by Nintendo, Game Freak, Creatures, or The Pokémon Company.
