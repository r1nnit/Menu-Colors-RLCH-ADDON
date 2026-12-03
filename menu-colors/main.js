// Menu Colors - main process part. Keeps your colours in the save (hub.data) and hands them to the game window.
"use strict";

const HEX = /^#[0-9a-f]{6}$/i;
const SLOTS = ["ground", "panel2", "line", "accent"];
const EXTRA = ["buttons", "text", "g1", "g2"];   // null = "Auto" (g1, g2: the Velocity look's gradient)
const STYLES = ["velocity", "classic"];     // the look: Velocity (gradient outlines, lit background, motion) or the game's own shapes
const MOTION = ["on", "off"];
const YAPP = ["mine", "own"];               // Y (the social site): painted in your colours, or left with its own
const BG = ["tint", "solid", "picture"];    // how the page background uses your Background colour

function cleanHex(v) { return typeof v === "string" && HEX.test(v) ? v.toUpperCase() : null; }

function cleanColors(src) {
  if (!src || typeof src !== "object") return null;
  const colors = {};
  for (const k of SLOTS) {
    const c = cleanHex(src[k]);
    if (!c) return null;
    colors[k] = c;
  }
  for (const k of EXTRA) colors[k] = cleanHex(src[k]);
  return colors;
}

// Whatever comes from the window is checked again here, so the save only ever holds valid colours.
function normalize(input) {
  const src = input && typeof input === "object" ? input : {};
  const colors = cleanColors(src.colors);
  if (!colors) return null;
  const recent = (Array.isArray(src.recent) ? src.recent : []).map(cleanHex).filter(Boolean);
  return {
    on: src.on !== false,
    events: !!src.events,
    bg: BG.indexOf(src.bg) >= 0 ? src.bg : "tint",
    style: STYLES.indexOf(src.style) >= 0 ? src.style : "velocity",
    motion: MOTION.indexOf(src.motion) >= 0 ? src.motion : "on",
    yapp: YAPP.indexOf(src.yapp) >= 0 ? src.yapp : "mine",
    colors,
    custom: cleanColors(src.custom),       // your own preset, shown next to the themes
    recent: recent.filter((c, i) => recent.indexOf(c) === i).slice(0, 12)
  };
}

module.exports = function (hub) {
  hub.action("save", (payload, state) => {
    const next = normalize(payload);
    if (!next) return { saved: false, error: "bad colours" };
    hub.data(state).theme = next;
    return { saved: true };
  });

  hub.action("reset", (payload, state) => {
    delete hub.data(state).theme;
    return { saved: true };
  });

  hub.onSnapshot((snap, state) => {
    const t = hub.data(state).theme;
    snap.menuColors = t ? normalize(t) : null;   // checked again: only valid colours ever reach the screen
  });

  hub.log("ready");
};

module.exports.normalize = normalize;
