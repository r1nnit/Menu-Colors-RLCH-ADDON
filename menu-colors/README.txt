Menu Colors - an RLC Hub Addon Manager addon
By r1nnit - for RL Career Hub 0.2.0-beta.35 - manager and player careers - MIT license

A "Colors" tab (next to Setup) to revamp the hub's look and change its colors at will.

- Look (new in 2.0):
  Velocity (default) - cards, tiles and panels get rounder corners and a thin outline in your gradient,
    lit from a different corner on each card. Titles are written in the gradient, next to a small glowing tab on the card edge.
    The open tab has a glowing gradient underline that flows, your rating sits on a gradient, table headers
    have a gradient rule, your own row is lit from the left, and the background gets two soft lights in your
    gradient colors with faint speed lines.
    Motion (can be turned off): a new screen slides in card by card, and a card under the mouse lifts and
    its outline lights up with your gradient running around it. Your system's "reduce motion" setting is respected.
  Classic - the game's own shapes, in your colors (how Menu Colors looked before 2.0).
- Y app (new in 2.0): Y, the social site in Socials, takes your colors too (My colors, default), or keeps
  its own Light/Dark look (Y's own colors). In Velocity it also gets the look: a gradient-edged window with
  soft lights, a gradient Post button, Follow buttons and tab underline, gradient box titles, glowing
  outlines on the side boxes, ringed avatars and your gradient on your chat bubbles. Y's own Light/Dark
  choice (Customize, inside Y) only applies with Y's own colors; Y says so on that page.
- Velocity gradient: Gradient start (Auto = your Accent) and Gradient end (Auto = your Lines), or any colors
  you pick. Titles are lightened or darkened when needed so they stay readable on your Panels.
  Picking a theme keeps your gradient colors.
- Themes: 13 ready-made looks (Velocity, Midnight, Blue team, Orange team, Forest, Neon...) plus the game's own colors.
- Your colors: set the 6 colors of the look - Background, Panels, Lines, Accent, Buttons and Text.
  Buttons (buttons, tiles and cards) is on Auto by default: a shade of your Panels color.
  Text (names, titles and all other text) is on Auto by default: the game picks a readable color.
  Your Text color is only used where it stays readable: on a Panels or Buttons color it would vanish on,
  a readable white or near-black is used there instead (the tab tells you when this happens).
  Pick from the swatches, drag on the color wheel (the hub repaints live as you drag),
  use the brightness bar, or type a hex code like #22C3D6.
- Recent colors are kept for quick reuse.
- Custom: as soon as you change a color yourself, a "Custom" card appears after the themes with your colors.
  Try any theme, then click Custom to get yours back. It follows your latest edits.
- Page background: the game's picture tinted with your Background color (default), your Background color
  alone, or the game's picture as it is.
- "Use my colors" switches between your colors and the game's at any time.
- Reset (click twice to confirm) forgets your colors and your Custom preset.
- Option: let Majors, Worlds and the transfer window keep their own event colors.
- The game's own theme engine builds every shade from your Background, Panels, Lines and Accent.

Works with other addons
- Addons that use the game's colors follow yours automatically.
- Modifier (by Filiphi): its screens use the game's colors; the few places it paints with fixed
  colors (double-group bracket, Office inbox tabs, winners list drop-down) are recolored too.

Good to know
- Updating from 1.x: your colors are kept and the Velocity look is switched on. Pick Classic under Look
  to get the old look back.
- Colors are saved with each career. Turn the addon on in a new career, or add it to a running
  career from the Setup tab.
- The game's Dark mode has no effect while your colors are on (your Background and Panels decide).
- The main menu keeps the game's colors (no career is loaded there).

Install
Put the "menu-colors" folder in Documents\RLC Hub Addon Manager\addons and restart RLC Hub Addon Manager.

Changes in 2.0.1
- Fixed: loading a save could leave the hub on a blank dark screen (it froze while fading into the career's colors).
  The hover effect on cards no longer uses the browser feature that caused it; it now runs your gradient around the outline.
