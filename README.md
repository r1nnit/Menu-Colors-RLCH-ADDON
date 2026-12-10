# Menu Colors — an RLC Hub Addon Manager addon

By **r1nnit** · for RL Career Hub 0.2.0-beta.38 · manager and player careers · MIT license

Change the hub's menu colors to anything you want. Adds a **Colors** tab next to Setup.

## Features

- **Look (new in 2.0):** *Velocity* (default) — rounder cards with a thin outline in your gradient, gradient titles, a glowing gradient underline on the open tab, your rating on a gradient, and a background lit by your gradient colors with faint speed lines. Motion (optional): screens slide in card by card, and cards lift and their outline lights up under the mouse. *Classic* — the game's own shapes in your colors.
- **Y app:** Y, the social site in Socials, takes your colors (and the Velocity look) too, or keeps its own Light/Dark look.
- **Velocity gradient:** Gradient start (Auto = Accent) and Gradient end (Auto = Lines), or any colors you pick.
- **Themes:** 13 ready-made looks (Velocity, Midnight, Blue team, Orange team, Forest, Crimson, Royal, Gold, Neon, Mono, Ice, Rose) plus the game's own colors.
- **Your colors:** set **Background, Panels, Lines, Accent, Buttons and Text** with
  - a full **color wheel** and brightness bar (the hub repaints live as you drag),
  - **32 swatches**, your **recent colors**, or a **hex code** like `#22C3D6`.
- **Buttons** and **Text** can stay on **Auto**: a shade of your Panels color, and a readable white or near-black.
- **Always readable:** your Text color is only used where it can be read; elsewhere a readable color is used and the tab tells you.
- **★ Custom preset:** as soon as you change a color yourself, a Custom card appears after the themes. Try any theme, then click it to get your colors back.
- **Page background:** the game's picture tinted with your Background color, your Background color alone, or the game's picture as it is.
- **Event colors** (optional): let Majors, Worlds and the transfer window keep their own colors.
- **Use my colors** switch and a **Reset** button (click twice).
- Saved with each career.
- **Start screens and Kick Off (new in 2.1):** with no career loaded, the start screens, Kick Off and the World editor use the colors of the last career you loaded (with Menu Colors on). Kick Off's own palette follows yours: Lines for its coral and red, Panels for the white tiles, Buttons for the slate panels, Accent for the away side.

## Works with other addons

Built on the game's own theme engine, so the game's screens and addons that use its colors follow yours.
**Modifier** (by Filiphi) is supported: the few places it paints with fixed colors are recolored too.

## Needs

- [RLC Hub Addon Manager](https://github.com/Dizuyte/RLC-Hub-Addon-Manager).

## Install

1. Download this repository (green **Code** button > **Download ZIP**) or the latest release.
2. Put the `menu-colors` folder in `Documents\RLC Hub Addon Manager\addons`.
3. Restart RLC Hub Addon Manager, then turn **Menu Colors** on when you create a career (or add it from the Setup tab) and open the **Colors** tab.

## Good to know

- The game's Dark mode has no effect while your colors are on.
- The start screens remember your colors in RLC Hub Addon Manager's own window storage (not in a save). Load a career with **Use my colors** off, or one that never picked colors, and the start screens go back to the game's look.

## Update from an older version

1. Close RLC Hub Addon Manager.
2. In `Documents\RLC Hub Addon Manager\addons`, delete the old `menu-colors` folder.
3. Put the new `menu-colors` folder in its place.
4. Start RLC Hub Addon Manager again. The colors saved in your careers are kept.
5. Load one of your careers once: from then on the start screens and Kick Off use its colors.

## Changes

- **2.1.0**: the start screens, Kick Off (new in RL Career Hub 0.2.0-beta.38) and the World editor use the colors of the last career you loaded.
- **2.0.1**: fixed the hub freezing on a blank screen when loading a save.
- **2.0.0**: new Velocity look (gradient outlines and titles, lit background, optional motion), Y in your colors, Classic kept.

## License

MIT — see [LICENSE](LICENSE). Not affiliated with RL Career Hub, Psyonix or Epic Games.
