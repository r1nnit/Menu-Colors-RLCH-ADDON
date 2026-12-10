// Menu Colors - game window part. Runs in the game page, like the game's own renderer/app.js.
// Adds a "Colors" tab: pick the hub's colours (background, panels, lines, accent, buttons, text) from ready-made
// themes, colour swatches or a full colour wheel. The game's own theme engine builds every shade from the first
// four, so the game's screens and addons built on its colours (like Modifier) follow; this file adds the rest.
// RLC Hub Addon Manager turns everything here off for saves that did not pick this addon.
(function () {
  "use strict";
  var ID = "menu-colors";
  var TAB = "colors";
  var SLOTS = ["ground", "panel2", "line", "accent"];          // the 4 colours the game's theme engine takes
  var FLUX = ["g1", "g2"];                                     // Velocity look only: the two ends of its gradient
  var EDIT = SLOTS.concat(["buttons", "text"]);                // + Buttons and Text, which this addon paints itself
  var EXTRA = ["buttons", "text"].concat(FLUX);                // these can be "Auto"
  var SLOT_NAME = { ground: "Background", panel2: "Panels", line: "Lines", accent: "Accent", buttons: "Buttons", text: "Text",
    g1: "Gradient start", g2: "Gradient end" };
  var SLOT_HINT = {
    ground: "Behind everything",
    panel2: "Cards and windows",
    line: "Stripes, tabs and highlights",
    accent: "Main buttons and links",
    buttons: "Buttons, tiles and cards",
    text: "Names, titles and all other text",
    g1: "Card outlines, titles and the open tab fade from this color...",
    g2: "...to this one"
  };
  var GAME = { ground: "#E4E4EA", panel2: "#FFFFFF", line: "#E8646C", accent: "#22C3D6" };

  var THEMES = [
    { name: "Game colors", c: GAME },
    { name: "Velocity", c: { ground: "#0A0A12", panel2: "#14141F", line: "#FF3D8B", accent: "#7B61FF" } },
    { name: "Midnight", c: { ground: "#0E1320", panel2: "#1B2336", line: "#3D7BFF", accent: "#22C3D6" } },
    { name: "Blue team", c: { ground: "#0B1E3F", panel2: "#14305E", line: "#2F7BFF", accent: "#7FD4FF" } },
    { name: "Orange team", c: { ground: "#2A1405", panel2: "#45230B", line: "#FF7A1A", accent: "#FFC06B" } },
    { name: "Forest", c: { ground: "#0F1E16", panel2: "#1A3326", line: "#3FBF6A", accent: "#B6E36B" } },
    { name: "Crimson", c: { ground: "#1C0B0E", panel2: "#33141A", line: "#E0303F", accent: "#FF8A65" } },
    { name: "Royal", c: { ground: "#160E26", panel2: "#2A1B45", line: "#9B5CFF", accent: "#FF6BD6" } },
    { name: "Gold", c: { ground: "#17140C", panel2: "#2B2516", line: "#E8B632", accent: "#FFE08A" } },
    { name: "Neon", c: { ground: "#07070C", panel2: "#12121C", line: "#00F0FF", accent: "#FF2BD6" } },
    { name: "Mono", c: { ground: "#121212", panel2: "#1F1F1F", line: "#8A8A8A", accent: "#FFFFFF" } },
    { name: "Ice", c: { ground: "#E8F1F8", panel2: "#FFFFFF", line: "#4BA3E3", accent: "#1FC8B4" } },
    { name: "Rose", c: { ground: "#F7E9EE", panel2: "#FFFFFF", line: "#E0507C", accent: "#8A5CF0" } }
  ];
  var SWATCHES = [
    "#FFFFFF", "#E4E4EA", "#B8BCC6", "#80858C", "#3A3D44", "#1F1F1F", "#121212", "#000000",
    "#FF4D5E", "#E0303F", "#FF7A1A", "#FFB020", "#FFE08A", "#B6E36B", "#3FBF6A", "#1FA05A",
    "#1FC8B4", "#22C3D6", "#7FD4FF", "#2F7BFF", "#3D55C8", "#9B5CFF", "#FF6BD6", "#E0507C",
    "#33141A", "#45230B", "#2B2516", "#1A3326", "#0F2A2E", "#14305E", "#1B2336", "#2A1B45"
  ];

  var draft = null;   // colours being dragged on the wheel (not saved yet)
  var slot = "accent";
  var hsv = null;     // [h 0-360, s 0-1, v 0-1] of the slot being edited
  var drag = null;    // "wheel" or "value"
  var saving = false;
  var resetArmed = false; // Reset asks for a second click: it also forgets your Custom preset

  function on() { return typeof window.__hubPlusOn !== "function" || window.__hubPlusOn(ID); }
  function career() { return (S && S.career) || null; }
  // In a career: the colours saved in it. With no career loaded (the start screens, Kick Off, the World editor): the
  // colours of the last career you loaded with Menu Colors, kept in this window's own storage (not in any save).
  function saved() { return career() ? ((S && S.menuColors) || null) : lastColors(); }
  var LAST = "menu-colors:last";
  var lastText;   // what was last written, so loading the same career again does not write again
  function lastColors() {
    try {
      var x = JSON.parse(localStorage.getItem(LAST) || "null");
      if (!x || typeof x !== "object") return null;
      if (x.on === false) return { on: false };
      var c = {}, ok = true;
      SLOTS.forEach(function (k) { c[k] = cleanHex(x.colors && x.colors[k]); if (!c[k]) ok = false; });
      if (!ok) return null;
      EXTRA.forEach(function (k) { c[k] = (x.colors && x.colors[k]) ? cleanHex(x.colors[k]) : null; });
      return { on: true, events: false, bg: ["tint", "solid", "picture"].indexOf(x.bg) >= 0 ? x.bg : "tint",
        style: x.style === "classic" ? "classic" : "velocity", motion: x.motion === "off" ? "off" : "on", yapp: "mine",
        colors: c, custom: null, recent: [] };
    } catch (e) { return null; }
  }
  // Called on every paint while a career with Menu Colors is loaded: what it shows is what the start screens get next.
  function rememberLast() {
    if (!career() || !on()) return;
    var s = (S && S.menuColors) || null;
    var keep = !s ? null : s.on === false ? { on: false } : { on: true, bg: s.bg, style: s.style, motion: s.motion, colors: s.colors };
    var text = keep ? JSON.stringify(keep) : "";
    if (text === lastText) return;
    lastText = text;
    try { if (keep) localStorage.setItem(LAST, text); else localStorage.removeItem(LAST); } catch (e) { /* storage off: start screens keep the game's look */ }
  }
  // What the screen shows: the drag in progress, else what is saved.
  function live() {
    var s = saved();
    if (draft) return { on: true, events: !!(s && s.events), bg: (s && s.bg) || "tint", style: (s && s.style) || "velocity",
      motion: (s && s.motion) || "on", yapp: (s && s.yapp) || "mine", colors: draft, custom: s && s.custom, recent: (s && s.recent) || [] };
    return s;
  }
  // The look: "velocity" (the revamp: gradient outlines and titles, lit background) or "classic" (the game's own shapes).
  function look() { var l = live(); return (l && l.on && l.style !== "classic") ? "velocity" : (l && l.on ? "classic" : null); }
  function colors() { var l = live(); return (l && l.colors) || GAME; }
  function copy(c) {
    var o = {};
    SLOTS.forEach(function (k) { o[k] = c[k]; });
    EXTRA.forEach(function (k) { o[k] = c[k] || null; });
    return o;
  }
  // The colour a slot shows: Buttons on "Auto" is a shade of your Panels colour, Text on "Auto" is
  // white or near-black, whichever reads better on your Panels.
  function shown(c, k) {
    if (k === "buttons") return c.buttons || autoButtons(c.panel2);
    if (k === "text") return c.text || (inkFor(c.panel2) === "#fff" ? "#FFFFFF" : "#111111");
    if (k === "g1") return c.g1 || c.accent;      // Auto: your Accent...
    if (k === "g2") return c.g2 || c.line;        // ...fading to your Lines
    return c[k];
  }
  function isAuto(c, k) { return EXTRA.indexOf(k) >= 0 && !c[k]; }

  // ---- colour maths ----
  function hexToRgb(h) {
    h = String(h).replace("#", "");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function rgbToHex(r) {
    return "#" + r.map(function (x) { return Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0"); }).join("").toUpperCase();
  }
  function hsvToRgb(h, s, v) {
    var c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c, r, g, b;
    if (h < 60) { r = c; g = x; b = 0; } else if (h < 120) { r = x; g = c; b = 0; }
    else if (h < 180) { r = 0; g = c; b = x; } else if (h < 240) { r = 0; g = x; b = c; }
    else if (h < 300) { r = x; g = 0; b = c; } else { r = c; g = 0; b = x; }
    return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
  }
  function rgbToHsv(rgb, keepHue) {
    var r = rgb[0] / 255, g = rgb[1] / 255, b = rgb[2] / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = keepHue || 0;
    if (d) {
      if (mx === r) h = 60 * (((g - b) / d) % 6);
      else if (mx === g) h = 60 * ((b - r) / d + 2);
      else h = 60 * ((r - g) / d + 4);
      if (h < 0) h += 360;
    }
    return [h, mx ? d / mx : 0, mx];
  }
  function hsvHex(c) { return rgbToHex(hsvToRgb(c[0] % 360, c[1], c[2])); }
  function cleanHex(v) {
    v = String(v || "").trim().replace(/^#?/, "#");
    if (/^#[0-9a-f]{3}$/i.test(v)) v = "#" + v.slice(1).split("").map(function (x) { return x + x; }).join("");
    return /^#[0-9a-f]{6}$/i.test(v) ? v.toUpperCase() : null;
  }
  function rgbToHsl(rgb) {
    var r = rgb[0] / 255, g = rgb[1] / 255, b = rgb[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    var l = (mx + mn) / 2, d = mx - mn, h = 0, s2 = 0;
    if (d) {
      s2 = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? ((b - r) / d + 2) : ((r - g) / d + 4);
      h *= 60;
    }
    return [h, s2 * 100, l * 100];
  }
  function hslToHex(h, s2, l) {
    s2 /= 100; l /= 100;
    var k = function (n) { return (n + h / 30) % 12; }, a = s2 * Math.min(l, 1 - l);
    var f = function (n) { return l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); };
    return rgbToHex([f(0) * 255, f(8) * 255, f(4) * 255]);
  }
  // Same hue as the colour, a bit lighter on dark colours and a bit darker on light ones.
  function shadeOf(hex, step) {
    var c = rgbToHsl(hexToRgb(hex));
    return hslToHex(c[0], c[1], c[2] < 55 ? Math.min(100, c[2] + step) : Math.max(0, c[2] - step * 0.75));
  }
  function autoButtons(panel) { return shadeOf(panel, 9); }
  function lum(hex) {
    var c = hexToRgb(hex).map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  var READABLE = 3;   // below this, text is hard to read
  // Your Text colour where it reads well on that colour, else the game's readable white or near-black.
  function textOn(bgHex, tx) {
    if (tx && contrast(tx, bgHex) >= READABLE) return tx;
    return inkFor(bgHex) === "#fff" ? "#FFFFFF" : "#111111";
  }
  function inkFor(hex) {
    var c = hexToRgb(hex).map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] > 0.4 ? "#111" : "#fff";
  }
  function mixHex(a, b) { var x = hexToRgb(a), y = hexToRgb(b); return rgbToHex([0, 1, 2].map(function (i) { return (x[i] + y[i]) / 2; })); }
  // The colour itself if it reads on bg, else the same hue walked lighter (on dark) or darker (on light) until it does.
  function readableOn(hex, bg) {
    if (contrast(hex, bg) >= READABLE) return hex;
    var c = rgbToHsl(hexToRgb(hex)), up = lum(bg) < 0.4, out = hex;
    for (var i = 0; i < 25 && contrast(out, bg) < READABLE; i++) {
      c[2] = up ? Math.min(100, c[2] + 4) : Math.max(0, c[2] - 4);
      out = hslToHex(c[0], c[1], c[2]);
    }
    return contrast(out, bg) >= READABLE ? out : textOn(bg, null);
  }
  function syncHsv() { hsv = rgbToHsv(hexToRgb(shown(colors(), slot)), hsv ? hsv[0] : 0); }

  // ---- the theme: handed to the game's own theme engine ----
  function myTheme() {
    var l = live();
    if (!l || !l.on) return null;
    return { name: tl("your colors"), colors: copy(l.colors), __menuColors: true };
  }
  var origTheme = currentTheme;
  currentTheme = function () {
    var base = origTheme.apply(this, arguments);
    try {
      var mine = myTheme();
      if (!mine) return base;
      // "Let events use their own colours": keep Majors, Worlds, the transfer window... (anything but the plain season).
      if (live().events && base && themeKey(base) !== themeKey(BASE_THEME)) return base;
      return mine;
    } catch (e) { console.error("[menu-colors]", e); return base; }
  };
  // The game's dark mode swaps the background and panels: your own colours already decide those.
  var origAppearance = appearanceTheme;
  appearanceTheme = function (t) {
    if (t && t.__menuColors) return t;
    return origAppearance.apply(this, arguments);
  };
  // After the game paints a theme of yours: give buttons, tiles and cards your Buttons colour
  // (the game would mix one from Background and Panels, which can give an odd colour).
  // Values this file paints on top of the game's. Taken off again before any other theme is painted, so
  // nothing of yours is left behind when you switch your colours off or an event takes over.
  var MINE = ["--raise", "--raise-line", "--raise-ink", "--plate", "--plate-ink", "--plate-dim", "--text", "--text-dim",
    "--pre-text", "--blue-ink", "--card", "--card-hover", "--mc-acc-ink",
    "--mc-line-ink", "--mc-line-txt", "--mc-line-gtxt", "--mc-acc-gtxt", "--mc-ground-ink", "--mc-raise-dim"]
    .concat(["--mc-g1", "--mc-g2", "--mc-g1-ink", "--mc-g2-ink", "--mc-gx-ink"]);
  var origApplyTo = applyThemeTo;
  applyThemeTo = function (el, t) {
    try {
      if (el && el.style && el.dataset && el.dataset.mcPainted) {
        MINE.forEach(function (k) { el.style.removeProperty(k); });
        delete el.dataset.mcPainted;
      }
    } catch (e) { /* */ }
    var out = origApplyTo.apply(this, arguments);
    try {
      if (t && t.__menuColors && el && el.style) {
        if (el.dataset) el.dataset.mcPainted = "1";
        var b = t.colors.buttons || autoButtons(t.colors.panel2), tx = t.colors.text;
        var ink = textOn(b, tx), dim = function (c) { return "color-mix(in srgb, " + c + " 68%, transparent)"; };
        el.style.setProperty("--raise", b);
        el.style.setProperty("--raise-line", shadeOf(b, 10));
        el.style.setProperty("--raise-ink", ink);
        el.style.setProperty("--plate", b);
        el.style.setProperty("--plate-ink", ink);
        el.style.setProperty("--plate-dim", dim(ink));     // the club name under yours, top left
        if (tx) {                                          // your Text colour: every normal text, if it reads on your Panels
          var main = textOn(t.colors.panel2, tx);
          el.style.setProperty("--text", main);
          el.style.setProperty("--text-dim", dim(main));
          el.style.setProperty("--pre-text", main);
          el.style.setProperty("--blue-ink", main);
        }
        el.style.setProperty("--card", shadeOf(t.colors.panel2, 4));
        el.style.setProperty("--card-hover", shadeOf(b, 4));
        // Velocity colours (only used by the Velocity look, harmless otherwise).
        var pc = t.colors.panel2, g1 = shown(t.colors, "g1"), g2 = shown(t.colors, "g2");
        el.style.setProperty("--mc-g1", g1);
        el.style.setProperty("--mc-g2", g2);
        el.style.setProperty("--mc-g1-ink", readableOn(g1, pc));   // the gradient for text, walked until it reads on your Panels
        el.style.setProperty("--mc-g2-ink", readableOn(g2, pc));
        el.style.setProperty("--mc-acc-ink", readableOn(t.colors.accent, pc));
        el.style.setProperty("--mc-gx-ink", textOn(mixHex(g1, g2), null));   // text on a gradient fill
        // For the start screens and Kick Off, which have their own palette (white tiles, coral, slate):
        var gr = t.colors.ground, ln = t.colors.line;
        el.style.setProperty("--mc-line-ink", textOn(ln, null));                // text on a Lines fill
        el.style.setProperty("--mc-line-txt", readableOn(ln, pc));              // Lines as text on your Panels
        el.style.setProperty("--mc-line-gtxt", readableOn(ln, gr));             // ... and on your Background
        el.style.setProperty("--mc-acc-gtxt", readableOn(t.colors.accent, gr));
        el.style.setProperty("--mc-ground-ink", textOn(gr, tx));                // text right on your Background
        el.style.setProperty("--mc-raise-dim", dim(ink));                       // the quieter text on Buttons
      }
    } catch (e) { console.error("[menu-colors] buttons", e); }
    return out;
  };
  var origApply = applyTheme;
  applyTheme = function () {
    var out = origApply.apply(this, arguments);
    try { rememberLast(); } catch (e) { /* */ }
    try { bgClasses(document.documentElement, !!myTheme()); } catch (e) { /* */ }
    return out;
  };
  // How the page background uses your Background colour: tinted picture, solid colour, or the game's picture.
  function bgClasses(root, mine) {
    var mode = mine ? ((live() && live().bg) || "tint") : null;
    root.classList.toggle("mc-on", mine);
    root.classList.toggle("mc-menu", mine && !career());   // the start screens and Kick Off, with your last career's colours
    var vel = mine && look() === "velocity";
    root.classList.toggle("mc-vel", vel);
    root.classList.toggle("mc-still", vel && live().motion === "off");
    root.classList.toggle("mc-y", mine && live().yapp !== "own");
    if (vel) markEdges();
    syncY();
    ["tint", "solid", "picture"].forEach(function (m) { root.classList.toggle("mc-bg-" + m, mode === m); });
  }
  // Velocity: each outer card, tile and panel gets the gradient outline, lit from a different corner (1 to 4, then round again).
  var BOXES = ".card, .tile, .panel, .mc-box";
  function markEdges() {
    var app = document.getElementById("app");
    if (!app) return;
    var n = 0;
    Array.prototype.forEach.call(app.querySelectorAll(BOXES), function (el) {
      var outer = !(el.parentElement && el.parentElement.closest(BOXES));
      if (!outer) { if (el.dataset.mcE) { delete el.dataset.mcE; el.classList.remove("mc-edged"); } return; }
      var want = String((n++ % 4) + 1);
      if (el.dataset.mcE !== want) el.dataset.mcE = want;
      if (!el.classList.contains("mc-edged")) {
        el.classList.add("mc-edged");
        if (getComputedStyle(el).position === "static") el.classList.add("mc-rel");   // room for the outline ring
      }
    });
  }
  // ---- Y (the social site in Socials) ----
  // Y carries its own white and black colour sets, written on .xs itself, so the hub's colours never reach it.
  // With "Y app: My colors" every colour Y redeclares is copied onto it from the hub as it is painted now.
  var Y_TOKENS = ["--ground", "--navy-0", "--navy-1", "--navy-2", "--navy-3", "--panel", "--panel-2", "--card", "--card-hover",
    "--raise", "--raise-line", "--raise-ink", "--blue", "--blue-ink", "--text", "--text-dim", "--rule", "--accent", "--accent-ink",
    "--neon", "--neon-ink", "--red", "--red-fill", "--red-ink", "--red-deep", "--red-deep-ink", "--teal", "--teal-ink", "--teal-deep",
    "--teal-deep-ink", "--gold", "--gold-ink", "--gold-deep", "--gold-deep-ink", "--green", "--green-ink", "--taken", "--taken-ink",
    "--line", "--head", "--accent-deep"];
  var Y_SITES = ".xs, .xm-wrap";
  function syncY() {
    var root = document.documentElement, on = root.classList.contains("mc-y");
    var cs = on ? getComputedStyle(root) : null;
    var link = on ? (cs.getPropertyValue(root.classList.contains("mc-vel") ? "--mc-g1-ink" : "--mc-acc-ink") || "").trim() : "";
    Array.prototype.forEach.call(document.querySelectorAll(Y_SITES), function (el) {
      if (!on) {
        if (el.dataset.mcY) { Y_TOKENS.concat(["--link"]).forEach(function (k) { el.style.removeProperty(k); }); delete el.dataset.mcY; }
        return;
      }
      Y_TOKENS.forEach(function (k) {
        var v = (cs.getPropertyValue(k) || "").trim();
        if (v) el.style.setProperty(k, v); else el.style.removeProperty(k);
      });
      if (link) el.style.setProperty("--link", link);
      el.dataset.mcY = "1";
      // Y's own Light / Dark choice does nothing while it is painted: say so, under the choice.
      var picks = el.querySelector(".xs-pick");
      if (picks && !el.querySelector(".mc-ynote")) {
        var note = document.createElement("div");
        note.className = "xs-panel-note mc-ynote";
        note.textContent = tl("Menu Colors is painting Y in your colors. To use Light or Dark here, set Y app to \"Y's own colors\" in the Colors tab.");
        picks.parentElement.appendChild(note);
      }
    });
  }
  // Screens the game redraws in part (without a full render) get their edges too.
  var edgeQueued = false;
  try {
    new MutationObserver(function () {
      var r = document.documentElement;
      if (edgeQueued || !r.classList.contains("mc-on")) return;
      edgeQueued = true;
      requestAnimationFrame(function () {
        edgeQueued = false;
        try { if (r.classList.contains("mc-vel")) markEdges(); syncY(); } catch (e) { /* */ }
      });
    }).observe(document.body || document.documentElement, { childList: true, subtree: true });
  } catch (e) { /* */ }
  // While dragging: repaint at once, without a full redraw (and without the game's 1 s fade).
  function paintNow() {
    var root = document.documentElement, t = myTheme();
    try {
      applyThemeTo(root, t || currentTheme());
      root.dataset.themeKey = "";   // the game's next applyTheme() paints again
      bgClasses(root, !!t);
    } catch (e) { console.error("[menu-colors] paint", e); }
  }

  // ---- saving ----
  async function save(next) {
    saving = true;
    try {
      var res = await hubPlus.call(ID, "save", next);
      if (res && res.ok && res.result && res.result.saved) {
        if (res.snapshot) S = res.snapshot;
      } else showToast(tl("Could not save your colors."), "error");
    } catch (e) { showToast(tl("Could not save your colors."), "error"); }
    saving = false;
    draft = null;
    render();
  }
  function withRecent(list, hex) {
    return [hex].concat((list || []).filter(function (c) { return c !== hex; })).slice(0, 12);
  }
  // Everything saved goes through here: what is already saved, with the changes in "over".
  function saveWith(over) {
    var s = saved() || {};
    var next = { on: s.on !== false, events: !!s.events, bg: s.bg || "tint", style: s.style || "velocity", motion: s.motion || "on", yapp: s.yapp || "mine",
      colors: copy(s.colors || GAME),
      custom: s.custom || null, recent: s.recent || [] };
    Object.keys(over).forEach(function (k) { next[k] = over[k]; });
    save(next);
  }
  // A colour you changed yourself: it also becomes your Custom preset, next to the themes.
  function edit(cols, hex) {
    var s = saved() || {};
    saveWith({ on: true, colors: copy(cols), custom: copy(cols), recent: hex ? withRecent(s.recent, hex) : (s.recent || []) });
  }
  // A theme or your Custom preset picked: your Custom preset stays as it is.
  // A theme has no Velocity colours of its own: the ones you set stay.
  function pick(cols) {
    var c = copy(cols), now = colors();
    FLUX.forEach(function (k) { if (!(k in cols)) c[k] = now[k] || null; });
    saveWith({ on: true, colors: c });
  }
  function setSlot(hex) {
    var c = copy(colors());
    c[slot] = hex;
    edit(c, hex);
  }

  // ---- the tab ----
  function stripe(c) {
    return '<div class="mc-stripe">' + SLOTS.map(function (k) {
      return '<div class="mc-p mc-p-' + k + '" style="background-color:' + c[k] + ' !important"></div>';
    }).join("") + "</div>";
  }
  function same(a, b) { return SLOTS.every(function (k) { return a[k] === b[k]; }) && !b.buttons && !b.text; }
  function sameAll(a, b) {
    return SLOTS.every(function (k) { return a[k] === b[k]; }) && EXTRA.every(function (k) { return (a[k] || null) === (b[k] || null); });
  }

  // Tell when your Text colour is swapped for a readable one somewhere.
  function readWarn(c) {
    if (!c.text) return "";
    var where = [];
    if (contrast(c.text, c.panel2) < READABLE) where.push(tl("Panels"));
    if (contrast(c.text, shown(c, "buttons")) < READABLE) where.push(tl("Buttons"));
    if (!where.length) return "";
    return '<div class="mc-warn">' + esc(tl("Your Text color is hard to read on your {where}, so a readable color is used there instead.", { where: where.join(" & ") })) + "</div>";
  }
  function tabHtml() {
    var l = live(), isOn = !!(l && l.on), c = colors();
    var vel = (l && l.style) !== "classic", motion = (l && l.motion) || "on", yapp = (l && l.yapp) || "mine";
    if (!vel && FLUX.indexOf(slot) >= 0) { slot = "accent"; hsv = null; }
    if (!hsv) syncHsv();
    var themes = THEMES.map(function (t, i) {
      var cur = isOn && same(t.c, c);
      return '<button class="mc-theme' + (cur ? " on" : "") + '" data-action="mc-theme" data-i="' + i + '" aria-pressed="' + cur + '">' +
        stripe(t.c) + '<span class="mc-theme-n">' + esc(tl(t.name)) + "</span></button>";
    }).join("");
    var cu = l && l.custom;
    if (cu) {
      var curC = isOn && sameAll(cu, c);
      themes += '<button class="mc-theme mc-custom' + (curC ? " on" : "") + '" data-action="mc-custom" aria-pressed="' + curC + '" title="' +
        esc(tl("Your own colors: changes as you edit them")) + '">' + stripe(cu) + '<span class="mc-theme-n">★ ' + esc(tl("Custom")) + "</span></button>";
    }
    var bgMode = (l && l.bg) || "tint";
    var bgBtn = function (m, name) {
      var onB = bgMode === m;
      return '<button class="mc-seg' + (onB ? " on" : "") + '" data-action="mc-bg" data-bg="' + m + '" aria-pressed="' + onB + '"' + (isOn ? "" : " disabled") + ">" + esc(tl(name)) + "</button>";
    };
    var seg = function (act, key, val, cur, name) {
      var onS = cur === val;
      return '<button class="mc-seg' + (onS ? " on" : "") + '" data-action="' + act + '" data-' + key + '="' + val + '" aria-pressed="' + onS + '"' + (isOn ? "" : " disabled") + ">" + esc(tl(name)) + "</button>";
    };
    var slotBtn = function (k) {
      var sel = k === slot, val = shown(c, k), auto = isAuto(c, k);
      return '<button class="mc-slot' + (sel ? " on" : "") + '" data-action="mc-slot" data-slot="' + k + '" aria-pressed="' + sel + '" title="' + esc(tl(SLOT_HINT[k])) + '">' +
        '<span class="mc-chip" data-mc-chip="' + k + '" style="background:' + val + '"></span>' +
        '<span class="mc-slot-t"><b>' + esc(tl(SLOT_NAME[k])) + '</b><code data-mc-code="' + k + '">' + (auto ? esc(tl("Auto")) : val) + "</code></span></button>";
    };
    var slots = EDIT.map(slotBtn).join("");
    var velSlots = vel ? '<div class="mc-h2">' + esc(tl("Velocity gradient")) + '</div><div class="mc-slots">' + FLUX.map(slotBtn).join("") +
      '<div class="mc-grad" style="background:linear-gradient(90deg,' + shown(c, "g1") + "," + shown(c, "g2") + ')"></div></div>' : "";
    var sw = function (list) {
      return list.map(function (h) {
        return '<button class="mc-sw' + (h === shown(c, slot) && !isAuto(c, slot) ? " on" : "") + '" data-action="mc-sw" data-hex="' + h + '" style="background:' + h + '" title="' + h + '" aria-label="' + h + '"></button>';
      }).join("");
    };
    var recent = (l && l.recent) || [];
    return '<div class="mc">' +
      '<div class="mc-head"><div><div class="mc-title">' + esc(tl("Menu colors")) + "</div>" +
      '<div class="mc-sub">' + esc(tl("Pick a theme, or set each color yourself. Saved with this career.")) + " " + esc(tl("The start screens and Kick Off use the colors of the last career you loaded.")) + "</div></div>" +
      '<div class="mc-tools">' +
      '<label class="mc-switch"><input type="checkbox" data-action="mc-on"' + (isOn ? " checked" : "") + "><span></span>" + esc(tl("Use my colors")) + "</label>" +
      '<button class="btn mc-reset' + (resetArmed ? " armed" : "") + '" data-action="mc-reset"' + (saved() ? "" : " disabled") + ">" +
        esc(resetArmed ? tl("Click again to reset") : tl("Reset")) + "</button></div></div>" +

      '<div class="mc-box"><div class="mc-h">' + esc(tl("Look")) + "</div>" +
      '<div class="mc-segs">' + seg("mc-style", "style", "velocity", vel ? "velocity" : "classic", "Velocity") + seg("mc-style", "style", "classic", vel ? "velocity" : "classic", "Classic") + "</div>" +
      '<div class="mc-note">' + esc(tl(vel ? "Gradient outlines and titles, a lit background and smooth motion, all in your colors." : "The game's own shapes, in your colors.")) + "</div>" +
      (vel ? '<div class="mc-h2">' + esc(tl("Motion")) + '</div><div class="mc-segs">' +
        seg("mc-motion", "motion", "on", motion, "On") + seg("mc-motion", "motion", "off", motion, "Off") + "</div>" +
        '<div class="mc-note">' + esc(tl("Screens slide in, outlines light up under the mouse. Off for a still screen.")) + "</div>" : "") +
      '<div class="mc-h2">' + esc(tl("Y app")) + '</div><div class="mc-segs">' +
        seg("mc-yapp", "yapp", "mine", yapp, "My colors") + seg("mc-yapp", "yapp", "own", yapp, "Y's own colors") + "</div>" +
      '<div class="mc-note">' + esc(tl(yapp === "own" ? "Y keeps its own Light or Dark look (Customize, inside Y)." : (vel ? "Y, the social site in Socials, gets your colors and the Velocity look." : "Y, the social site in Socials, gets your colors."))) + "</div>" +
      "</div>" +

      '<div class="mc-box"><div class="mc-h">' + esc(tl("Themes")) + '</div><div class="mc-themes">' + themes + "</div></div>" +

      '<div class="mc-box"><div class="mc-h">' + esc(tl("Your colors")) + '</div><div class="mc-slots">' + slots + "</div>" + velSlots +
      '<div class="mc-edit">' +
      '<div class="mc-wheelcol">' +
      '<div class="mc-wheel" data-mc-drag="wheel"><canvas width="220" height="220" data-mc-canvas="wheel"></canvas><i class="mc-dot" data-mc-dot></i></div>' +
      '<div class="mc-val" data-mc-drag="value"><canvas width="220" height="18" data-mc-canvas="value"></canvas><i class="mc-knob" data-mc-knob></i></div>' +
      '<div class="mc-val-l"><span>' + esc(tl("Dark")) + "</span><span>" + esc(tl("Bright")) + "</span></div></div>" +
      '<div class="mc-side">' +
      '<div class="mc-now"><span class="mc-big" data-mc-big style="background:' + shown(c, slot) + '"></span>' +
      '<label class="mc-hex"><span>' + esc(tl(SLOT_NAME[slot])) + '</span><input type="text" maxlength="7" spellcheck="false" data-mc-hex value="' + shown(c, slot) + '"></label>' +
      (EXTRA.indexOf(slot) >= 0 ? '<button class="btn ghost mc-auto' + (isAuto(c, slot) ? " on" : "") + '" data-action="mc-auto" aria-pressed="' + isAuto(c, slot) + '">' +
        esc(tl("Auto")) + "</button>" : "") + "</div>" +
      '<div class="mc-note">' + esc(tl(SLOT_HINT[slot])) +
        (slot === "buttons" ? " · " + esc(tl("Auto: a shade of your Panels color.")) : "") +
        (slot === "text" ? " · " + esc(tl("Auto: the game picks a readable color.")) : "") + "</div>" +
      readWarn(c) +
      '<div class="mc-h2">' + esc(tl("Swatches")) + '</div><div class="mc-sws">' + sw(SWATCHES) + "</div>" +
      (recent.length ? '<div class="mc-h2">' + esc(tl("Recent")) + '</div><div class="mc-sws">' + sw(recent) + "</div>" : "") +
      "</div></div></div>" +

      '<div class="mc-box"><div class="mc-h">' + esc(tl("Page background")) + "</div>" +
      '<div class="mc-segs">' + bgBtn("tint", "Picture tinted with your Background") + bgBtn("solid", "Solid Background color") + bgBtn("picture", "Game picture") + "</div></div>" +
      '<div class="mc-box"><label class="mc-check"><input type="checkbox" data-action="mc-events"' + (l && l.events ? " checked" : "") + (isOn ? "" : " disabled") + ">" +
      esc(tl("Let Majors, Worlds and the transfer window use their own colors")) + "</label>" +
      '<div class="mc-note">' + esc(tl("Text stays readable on any color. Dark mode has no effect while your colors are on. Reset also forgets your Custom preset.")) + "</div></div>" +
      "</div>";
  }

  // ---- wheel drawing (after each redraw of the tab) ----
  function drawWheel() {
    var cv = document.querySelector('[data-mc-canvas="wheel"]');
    if (!cv || !hsv) return;
    var ctx = cv.getContext("2d"), W = cv.width, R = W / 2, img = ctx.createImageData(W, W), d = img.data;
    for (var y = 0; y < W; y++) {
      for (var x = 0; x < W; x++) {
        var dx = x - R + 0.5, dy = y - R + 0.5, r = Math.sqrt(dx * dx + dy * dy), i = (y * W + x) * 4;
        if (r > R) { d[i + 3] = 0; continue; }
        var h = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
        var rgb = hsvToRgb(h, Math.min(1, r / R), hsv[2]);
        d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2];
        d[i + 3] = r > R - 1 ? Math.round(255 * (R - r)) : 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function drawValue() {
    var cv = document.querySelector('[data-mc-canvas="value"]');
    if (!cv || !hsv) return;
    var ctx = cv.getContext("2d"), g = ctx.createLinearGradient(0, 0, cv.width, 0);
    g.addColorStop(0, "#000");
    g.addColorStop(1, rgbToHex(hsvToRgb(hsv[0], hsv[1], 1)));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cv.width, cv.height);
  }
  function placeMarks() {
    if (!hsv) return;
    var dot = document.querySelector("[data-mc-dot]"), knob = document.querySelector("[data-mc-knob]");
    var hex = hsvHex(hsv);
    if (dot) {
      var a = hsv[0] * Math.PI / 180, r = hsv[1] * 50;
      dot.style.left = (50 + Math.cos(a) * r) + "%";
      dot.style.top = (50 + Math.sin(a) * r) + "%";
      dot.style.background = hex;
    }
    if (knob) { knob.style.left = (hsv[2] * 100) + "%"; knob.style.background = hex; }
  }
  function drawAll() { drawWheel(); drawValue(); placeMarks(); }

  // During a drag: update only our own marks and labels, and repaint the hub's colours.
  function showDraft(hex) {
    var big = document.querySelector("[data-mc-big]"), chip = document.querySelector('[data-mc-chip="' + slot + '"]');
    var code = document.querySelector('[data-mc-code="' + slot + '"]'), inp = document.querySelector("[data-mc-hex]");
    if (big) big.style.background = hex;
    if (chip) chip.style.background = hex;
    if (code) code.textContent = hex;
    if (inp && document.activeElement !== inp) inp.value = hex;
    placeMarks();
    paintNow();
  }
  function pointAt(ev) {
    var el = document.querySelector('[data-mc-drag="' + drag + '"]');
    if (!el) return;
    var b = el.getBoundingClientRect();
    if (drag === "wheel") {
      var R = b.width / 2, dx = ev.clientX - b.left - R, dy = ev.clientY - b.top - R;
      hsv[0] = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
      hsv[1] = Math.min(1, Math.sqrt(dx * dx + dy * dy) / R);
      if (hsv[2] < 0.05) hsv[2] = 0.6;   // a black colour has no hue to show: lift it so the wheel does something
    } else {
      hsv[2] = Math.max(0, Math.min(1, (ev.clientX - b.left) / b.width));
      drawWheel();
    }
    drawValue();
    draft = draft || copy(colors());
    draft[slot] = hsvHex(hsv);
    showDraft(draft[slot]);
  }

  // ---- styles (use the game's own colour variables, so the tab follows the theme too) ----
  var css = document.createElement("style");
  css.textContent =
    ".mc-scroll{height:100%;overflow-y:auto;overscroll-behavior:contain;scrollbar-gutter:stable;padding-right:4px}" +
    ".mc{display:flex;flex-direction:column;gap:12px;padding:4px 6px 18px;max-width:980px}" +
    ".mc-head{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap}" +
    ".mc-title{font-size:1.35em;font-weight:800}.mc-sub,.mc-note{color:var(--text-dim);font-size:.85em}" +
    ".mc-tools{display:flex;gap:10px;align-items:center}" +
    // Reset is always red, whatever colours are on (it is the one button here that throws something away).
    ".btn.mc-reset,.btn.mc-reset:not(.primary):not(.ghost){background:#c62733!important;border-color:#c62733!important;color:#fff!important;box-shadow:none!important}" +
    ".btn.mc-reset:hover,.btn.mc-reset:not(.primary):not(.ghost):hover{background:#a81f2a!important;border-color:#a81f2a!important}" +
    ".btn.mc-reset.armed,.btn.mc-reset.armed:not(.primary):not(.ghost){background:#8f1620!important;border-color:#ff5a66!important;box-shadow:0 0 0 2px #ff5a66!important}" +
    ".btn.mc-reset:disabled{opacity:.45}" +
    ".mc-box{background:var(--panel-2);border:1px solid var(--rule,rgba(127,127,127,.25));border-radius:10px;padding:12px 14px}" +
    ".mc-h{font-weight:700;margin-bottom:8px}.mc-h2{font-size:.8em;font-weight:700;color:var(--text-dim);margin:10px 0 6px;text-transform:uppercase;letter-spacing:.04em}" +
    ".mc-themes{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px}" +
    ".mc-theme{display:flex;flex-direction:column;gap:6px;padding:7px;border-radius:8px;border:2px solid transparent;background:var(--raise,rgba(127,127,127,.12));color:var(--raise-ink,inherit);cursor:pointer;text-align:left}" +
    ".mc-theme:hover{border-color:var(--rule,rgba(127,127,127,.4))}.mc-theme.on{border-color:var(--accent)}" +
    ".mc-stripe{display:flex!important;flex-direction:row!important;width:100%!important;height:28px!important;border-radius:5px;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(127,127,127,.3)}" +
    ".mc-p{display:block!important;flex:1 1 0!important;height:100%!important;min-width:4px!important;margin:0!important;padding:0!important;border:0!important;opacity:1!important;visibility:visible!important}" +
    ".mc-p-ground,.mc-p-panel2{flex-grow:2!important}" +
    ".mc-theme-n{font-size:.82em;font-weight:600}" +
    ".mc-slots{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin-bottom:12px}" +
    ".mc-slot{display:flex;align-items:center;gap:9px;padding:7px 9px;border-radius:8px;border:2px solid transparent;background:var(--raise,rgba(127,127,127,.12));color:var(--raise-ink,inherit);cursor:pointer;text-align:left}" +
    ".mc-slot.on{border-color:var(--accent)}.mc-slot-t{display:flex;flex-direction:column;flex:1;min-width:0}" +
    ".mc-slot-t small{opacity:.72;font-size:.75em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".mc-slot code{font-size:.75em;opacity:.75;color:inherit;background:none;padding:0}" +
    ".mc-auto{min-height:0!important;padding:6px 14px!important;align-self:flex-end;color:var(--raise-ink)!important}.mc-auto.on{box-shadow:0 0 0 2px var(--accent)!important}" +
    ".mc-chip{width:30px;height:30px;border-radius:7px;flex:none;box-shadow:inset 0 0 0 1px rgba(127,127,127,.4)}" +
    ".mc-edit{display:flex;gap:22px;flex-wrap:wrap;align-items:flex-start}" +
    ".mc-wheelcol{width:220px;flex:none}" +
    ".mc-wheel{position:relative;width:220px;height:220px;cursor:crosshair;touch-action:none}" +
    ".mc-wheel canvas{width:220px;height:220px;display:block;border-radius:50%}" +
    ".mc-dot,.mc-knob{position:absolute;width:16px;height:16px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.5),0 2px 6px rgba(0,0,0,.4);transform:translate(-50%,-50%);pointer-events:none}" +
    ".mc-val{position:relative;margin-top:14px;height:18px;cursor:pointer;touch-action:none}" +
    ".mc-val canvas{width:220px;height:18px;display:block;border-radius:9px}.mc-knob{top:50%}" +
    ".mc-val-l{display:flex;justify-content:space-between;font-size:.72em;color:var(--text-dim);margin-top:4px}" +
    ".mc-side{flex:1;min-width:240px}" +
    ".mc-now{display:flex;gap:12px;align-items:center}" +
    ".mc-big{width:54px;height:54px;border-radius:10px;flex:none;box-shadow:inset 0 0 0 1px rgba(127,127,127,.4)}" +
    ".mc-hex{display:flex;flex-direction:column;gap:3px;font-size:.8em;font-weight:700}" +
    ".mc-hex input{font:inherit;font-size:1.15em;font-family:monospace;width:110px;padding:5px 8px;border-radius:6px;border:1px solid var(--rule,rgba(127,127,127,.4));background:var(--ground);color:var(--text);text-transform:uppercase}" +
    ".mc-sws{display:grid;grid-template-columns:repeat(auto-fill,26px);gap:6px}" +
    ".mc-sw{width:26px;height:26px;border-radius:6px;border:0;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(127,127,127,.4)}" +
    ".mc-sw:hover{transform:scale(1.12)}.mc-sw.on{box-shadow:0 0 0 2px var(--panel-2),0 0 0 4px var(--accent)}" +
    ".mc-check{display:flex;gap:8px;align-items:center;font-weight:600;cursor:pointer}.mc-check+.mc-note{margin-top:6px}" +
    ".mc-switch{display:flex;gap:8px;align-items:center;font-weight:700;cursor:pointer;user-select:none}" +
    ".mc-switch input{position:absolute;opacity:0;pointer-events:none}" +
    ".mc-switch span{width:38px;height:22px;border-radius:11px;background:rgba(127,127,127,.45);position:relative;transition:background .15s}" +
    ".mc-switch span:after{content:'';position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .15s}" +
    ".mc-switch input:checked+span{background:var(--accent)}.mc-switch input:checked+span:after{left:19px}" +
    ".mc-custom .mc-theme-n{color:var(--accent)}" +
    ".mc-warn{margin-top:8px;padding:7px 10px;border-radius:7px;font-size:.82em;font-weight:600;background:color-mix(in srgb, #e6a817 22%, transparent);border-left:3px solid #e6a817}" +
    ".mc-segs{display:flex;flex-wrap:wrap;gap:6px}" +
    ".mc-seg{padding:8px 14px;border-radius:8px;border:2px solid transparent;background:var(--raise);color:var(--raise-ink);font:inherit;font-size:.85em;font-weight:700;cursor:pointer}" +
    ".mc-seg.on{border-color:var(--accent)}.mc-seg:disabled{opacity:.45;cursor:default}" +
    // Page background. Tinted: your Background colour over the game's picture. Solid: only your colour.
    "html.mc-on:not(.mc-bg-picture):not(.has-bg) body{background:var(--ground)!important}" +
    "html.mc-on.mc-bg-tint.has-bg body::after{background:color-mix(in srgb, var(--ground) 72%, transparent)!important}" +
    "html.mc-on.mc-bg-solid body::before{display:none!important}" +
    "html.mc-on.mc-bg-solid.has-bg body::after{background:var(--ground)!important}" +
    // ---- the Velocity look: everything from your colours (variables set above), nothing fixed ----
    // (No @property here: registering one while the game fades its own registered colours froze the hub on loading a save.)
    "@keyframes mc-run{to{background-position:300% 0}}" +
    "@keyframes mc-flow{to{background-position:200% 0}}" +
    "@keyframes mc-in{from{opacity:0;transform:translateY(16px) scale(.985)}}" +
    "html.mc-vel{--mc-hair:color-mix(in srgb, var(--text) 10%, transparent);--mc-grad:linear-gradient(90deg, var(--mc-g1), var(--mc-g2))}" +
    // Cards, tiles and panels: rounder, a faint wash of your gradient at the top, and a thin gradient outline
    // lit from one corner (each card from a different one).
    "html.mc-vel #app .mc-edged:not(.active){background:linear-gradient(180deg, color-mix(in srgb, var(--mc-g1) 8%, transparent), transparent 140px), var(--panel-2)!important}" +
    "html.mc-vel #app .mc-edged{border-radius:14px!important;border-color:transparent!important;box-shadow:0 14px 32px -16px rgba(0,0,0,.6);" +
      "transition:transform .25s cubic-bezier(.2,.8,.2,1), box-shadow .25s}" +
    "html.mc-vel #app .mc-rel{position:relative}" +
    "html.mc-vel #app .mc-edged::before{content:'';position:absolute;inset:0;border-radius:inherit;padding:1.5px;pointer-events:none;z-index:3;" +
      "background:linear-gradient(var(--mc-a,135deg), var(--mc-g1), transparent 36%, transparent 64%, var(--mc-g2));" +
      "-webkit-mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}" +
    "html.mc-vel #app [data-mc-e='2']{--mc-a:225deg}html.mc-vel #app [data-mc-e='3']{--mc-a:45deg}html.mc-vel #app [data-mc-e='4']{--mc-a:315deg}" +
    // Under the mouse: the card lifts, glows, and its outline lights up and runs around it.
    "html.mc-vel #app .mc-edged.clickable:hover{transform:translateY(-3px);box-shadow:0 20px 40px -16px color-mix(in srgb, var(--mc-g1) 60%, transparent)}" +
    "html.mc-vel #app .mc-edged.clickable:hover::before{padding:2px;background:linear-gradient(90deg, var(--mc-g1), var(--mc-g2), transparent, var(--mc-g1), var(--mc-g2), transparent, var(--mc-g1));background-size:300% 100%;animation:mc-run 2.6s linear infinite}" +
    // Titles: your gradient as the letters.
    "html.mc-vel #app .mc-edged:not(.active):not(.world-tile) :is(.card-h,.tile-title,.panel-title,.sp-big,.mc-h){background:linear-gradient(90deg, var(--mc-g1-ink), var(--mc-g2-ink) 16em);" +
      "-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;letter-spacing:.04em}" +
    "html.mc-vel #app .mc-edged :is(.card-h,.tile-title,.panel-title,.sp-big,.mc-h) > *{-webkit-text-fill-color:currentColor}" +
    // A short glowing gradient tab on each card's left edge, level with its title.
    "html.mc-vel #app .mc-edged::after{content:'';position:absolute;left:0;top:15px;width:3px;height:20px;border-radius:0 3px 3px 0;pointer-events:none;z-index:3;" +
      "background:linear-gradient(180deg, var(--mc-g1), var(--mc-g2));box-shadow:0 0 10px var(--mc-g1)}" +
    "html.mc-vel #app .mc-edged :is(.mc-h){text-transform:uppercase;font-weight:800}" +
    "html.mc-vel #app .mc-edged .card,html.mc-vel #app .mc-edged .tile{border-radius:10px}" +
    // Tabs: a rounded bar; the open tab gets a glowing gradient underline that flows, and a soft lift of colour.
    "html.mc-vel .nav{background:color-mix(in srgb, var(--panel-2) 80%, transparent)!important;border-radius:12px;overflow:hidden;box-shadow:inset 0 0 0 1px var(--mc-hair)}" +
    "html.mc-vel .nav button{color:var(--text-dim)}" +
    "html.mc-vel .nav button:hover{color:var(--text);background:color-mix(in srgb, var(--text) 5%, transparent)}" +
    "html.mc-vel .nav button.active,html.mc-vel .nav button.active:hover{color:var(--text);background:linear-gradient(180deg, transparent 30%, color-mix(in srgb, var(--mc-g1) 20%, transparent))}" +
    "html.mc-vel .nav button.active::after{left:16px;right:16px;bottom:5px;height:3px;border-radius:3px;background:linear-gradient(90deg, var(--mc-g1), var(--mc-g2), var(--mc-g1));" +
      "background-size:200% 100%;box-shadow:0 0 12px var(--mc-g1);animation:mc-flow 3s linear infinite}" +
    // Name plate: your rating on a gradient; the stat strip with a gradient rule along its bottom.
    "html.mc-vel .ident{background:var(--panel-2)!important;color:var(--text)!important}" +
    "html.mc-vel .ident-club{color:var(--mc-g1-ink)!important}" +
    "html.mc-vel .ident-ovr{background:linear-gradient(135deg, var(--mc-g1), var(--mc-g2))!important;color:var(--mc-gx-ink)!important}" +
    "html.mc-vel .statstrip{background:linear-gradient(90deg, var(--mc-g1), var(--mc-g2)) bottom/100% 2px no-repeat, var(--panel-2)!important}" +
    "html.mc-vel .ss-k{color:var(--mc-g2-ink)!important}" +
    // Tables: header text in your gradient's start colour over a gradient rule; your own row lit from the left.
    "html.mc-vel .tbl thead tr{background:linear-gradient(90deg, var(--mc-g1), var(--mc-g2)) bottom/100% 2px no-repeat}" +
    "html.mc-vel .tbl thead th{color:var(--mc-g1-ink)!important;border-bottom-color:transparent!important;background-color:transparent!important}" +
    "html.mc-vel .tbl tbody tr.me{background:linear-gradient(90deg, color-mix(in srgb, var(--mc-g1) 28%, transparent), transparent 75%)}" +
    "html.mc-vel .tbl tbody tr.me td{background-color:transparent!important}" +
    "html.mc-vel .tbl tbody tr:hover td{background-color:color-mix(in srgb, var(--text) 4%, transparent)}" +
    "html.mc-vel .chip{background:color-mix(in srgb, var(--panel-2) 70%, transparent)!important;box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--mc-g1) 45%, transparent);border-radius:12px}" +
    "html.mc-vel .chip .v{color:var(--mc-g1-ink)}" +
    // Background: two soft lights of your gradient colours in opposite corners, and faint speed lines.
    "html.mc-on.mc-vel.mc-bg-tint.has-bg body::after{background:" +
      "repeating-linear-gradient(115deg, color-mix(in srgb, var(--text) 3%, transparent) 0 1px, transparent 1px 26px)," +
      "radial-gradient(70vw 65vh at 0% 0%, color-mix(in srgb, var(--mc-g1) 28%, transparent), transparent 70%)," +
      "radial-gradient(70vw 70vh at 100% 100%, color-mix(in srgb, var(--mc-g2) 24%, transparent), transparent 70%)," +
      "color-mix(in srgb, var(--ground) 78%, transparent)!important}" +
    "html.mc-on.mc-vel.mc-bg-tint:not(.has-bg) body{background:" +
      "repeating-linear-gradient(115deg, color-mix(in srgb, var(--text) 3%, transparent) 0 1px, transparent 1px 26px)," +
      "radial-gradient(70vw 65vh at 0% 0%, color-mix(in srgb, var(--mc-g1) 24%, transparent), transparent 70%)," +
      "radial-gradient(70vw 70vh at 100% 100%, color-mix(in srgb, var(--mc-g2) 20%, transparent), transparent 70%), var(--ground) fixed!important}" +
    // A new screen slides in, card after card.
    "html.mc-vel.mc-enter #app .mc-edged{animation:mc-in .5s cubic-bezier(.2,.8,.2,1) both}" +
    "html.mc-vel.mc-enter #app [data-mc-e='2']{animation-delay:.06s}html.mc-vel.mc-enter #app [data-mc-e='3']{animation-delay:.12s}html.mc-vel.mc-enter #app [data-mc-e='4']{animation-delay:.18s}" +
    // Motion off (or the system asks for less motion): everything stays still.
    "html.mc-vel.mc-still #app .mc-edged,html.mc-vel.mc-still #app .mc-edged::before,html.mc-vel.mc-still .nav button.active::after{animation:none!important}" +
    "html.mc-vel.mc-still #app .mc-edged.clickable:hover{transform:none}" +
    "@media (prefers-reduced-motion: reduce){html.mc-vel #app .mc-edged,html.mc-vel #app .mc-edged::before,html.mc-vel .nav button.active::after{animation:none!important}html.mc-vel #app .mc-edged.clickable:hover{transform:none}}" +
    // ---- Y in the Velocity look ----
    "html.mc-vel.mc-y .office-window.ow-x .ow-panel{border:1.5px solid transparent!important;border-radius:20px!important;" +
      "background:linear-gradient(var(--panel-2), var(--panel-2)) padding-box, linear-gradient(135deg, var(--mc-g1), transparent 40%, transparent 60%, var(--mc-g2)) border-box!important;" +
      "box-shadow:0 30px 90px -30px color-mix(in srgb, var(--mc-g1) 55%, transparent)!important}" +
    "html.mc-vel.mc-y .xs{background:radial-gradient(700px 460px at 0% 0%, color-mix(in srgb, var(--mc-g1) 14%, transparent), transparent 70%)," +
      "radial-gradient(700px 520px at 100% 100%, color-mix(in srgb, var(--mc-g2) 12%, transparent), transparent 70%), var(--panel-2)}" +
    "html.mc-vel.mc-y .xs-logo svg{fill:var(--mc-g1-ink);filter:drop-shadow(0 0 8px color-mix(in srgb, var(--mc-g1) 70%, transparent))}" +
    "html.mc-vel.mc-y .xs-nav.on{background:linear-gradient(90deg, color-mix(in srgb, var(--mc-g1) 24%, transparent), transparent 90%)}" +
    "html.mc-vel.mc-y .xs-nav.on .xs-ico{stroke:var(--mc-g1-ink)}" +
    "html.mc-vel.mc-y :is(.xs-post,.xm-post){background:linear-gradient(120deg, var(--mc-g1), var(--mc-g2), var(--mc-g1));background-size:200% 100%;color:var(--mc-gx-ink);" +
      "box-shadow:0 8px 24px -8px color-mix(in srgb, var(--mc-g1) 70%, transparent);transition:background-position .6s, transform .2s}" +
    "html.mc-vel.mc-y :is(.xs-post,.xm-post):hover{background:linear-gradient(120deg, var(--mc-g1), var(--mc-g2), var(--mc-g1));background-size:200% 100%;background-position:100% 0;transform:translateY(-1px)}" +
    "html.mc-vel.mc-y .xs-tab.on::after{width:72px;background:linear-gradient(90deg, var(--mc-g1), var(--mc-g2));box-shadow:0 0 10px var(--mc-g1)}" +
    "html.mc-vel.mc-y :is(.xs-head-title,.xs-box-h){background:linear-gradient(90deg, var(--mc-g1-ink), var(--mc-g2-ink) 12em);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}" +
    "html.mc-vel.mc-y :is(.xs-head-title,.xs-box-h) > *{-webkit-text-fill-color:currentColor}" +
    "html.mc-vel.mc-y .xs-box{border:1.5px solid transparent;background:linear-gradient(180deg, color-mix(in srgb, var(--mc-g1) 9%, var(--card)), var(--card) 130px) padding-box," +
      "linear-gradient(135deg, var(--mc-g1), transparent 38%, transparent 62%, var(--mc-g2)) border-box}" +
    "html.mc-vel.mc-y .xs-feed .x-post{transition:background .2s}" +
    "html.mc-vel.mc-y .xs-feed .x-post:hover{background:linear-gradient(90deg, color-mix(in srgb, var(--mc-g1) 10%, transparent), transparent 80%)}" +
    "html.mc-vel.mc-y .xs-feed .x-post .chat-face{box-shadow:0 0 0 2px var(--panel-2), 0 0 0 3.5px color-mix(in srgb, var(--mc-g1) 75%, transparent)}" +
    "html.mc-vel.mc-y .xs-follow:not(.ghost):not(.on){background:linear-gradient(120deg, var(--mc-g1), var(--mc-g2));color:var(--mc-gx-ink)}" +
    "html.mc-vel.mc-y .xs-follow:not(.ghost):not(.on):hover{filter:brightness(1.1)}" +
    "html.mc-vel.mc-y :is(.xs-follow.ghost,.xs-follow.on){box-shadow:inset 0 0 0 1.5px color-mix(in srgb, var(--mc-g1) 70%, transparent)}" +
    "html.mc-vel.mc-y .xs-search:focus-within{box-shadow:inset 0 0 0 1.5px var(--mc-g1)}" +
    "html.mc-vel.mc-y .xs-pick.on{border-color:var(--mc-g1)}" +
    "html.mc-vel.mc-y .xs-box-more{color:var(--mc-g1-ink)}" +
    "html.mc-vel.mc-y .xs-note.fresh{background:linear-gradient(90deg, color-mix(in srgb, var(--mc-g1) 18%, var(--panel-2)), var(--panel-2) 85%);box-shadow:inset 3px 0 0 var(--mc-g1)}" +
    "html.mc-vel.mc-y .xc-msg.mine .xc-bubble{background:linear-gradient(135deg, var(--mc-g1), var(--mc-g2));color:var(--mc-gx-ink)}" +
    "html.mc-vel.mc-still.mc-y :is(.xs-post,.xm-post){transition:none}" +
    ".mc-ynote{margin-top:10px;font-weight:700}" +
    ".mc-grad{grid-column:1/-1;height:10px;border-radius:5px;margin-top:2px}" +
    // ---- The start screens and Kick Off. They have their own palette (white tiles, coral, slate, red): each part
    // takes the matching colour of yours. Lines = coral and red, Panels = white tiles, Buttons = slate, Accent = the away side.
    // Page background, as on your other screens: tinted picture, solid colour or the game's picture.
    "html.mc-on.mc-bg-tint :is(.pm,.pre){background:linear-gradient(color-mix(in srgb, var(--ground) 72%, transparent), color-mix(in srgb, var(--ground) 72%, transparent))," +
      "#d8d9da url('art/backgrounds/WhiteThemeBackground.png') center / cover no-repeat!important}" +
    "html.mc-on.mc-bg-solid :is(.pm,.pre){background:var(--ground)!important}" +
    "html.mc-on.mc-vel.mc-bg-tint :is(.pm,.pre){background:" +
      "radial-gradient(70vw 65vh at 0% 0%, color-mix(in srgb, var(--mc-g1) 24%, transparent), transparent 70%)," +
      "radial-gradient(70vw 70vh at 100% 100%, color-mix(in srgb, var(--mc-g2) 20%, transparent), transparent 70%)," +
      "linear-gradient(color-mix(in srgb, var(--ground) 78%, transparent), color-mix(in srgb, var(--ground) 78%, transparent))," +
      "#d8d9da url('art/backgrounds/WhiteThemeBackground.png') center / cover no-repeat!important}" +
    "html.mc-on.mc-vel.mc-bg-solid :is(.pm,.pre){background:" +
      "radial-gradient(70vw 65vh at 0% 0%, color-mix(in srgb, var(--mc-g1) 22%, transparent), transparent 70%)," +
      "radial-gradient(70vw 70vh at 100% 100%, color-mix(in srgb, var(--mc-g2) 18%, transparent), transparent 70%), var(--ground)!important}" +
    // The start screens' own colour names, pointed at yours.
    "html.mc-on .pm{--pm-coral:var(--line);--pm-white:var(--panel-2);--pm-red:var(--mc-line-txt);--pm-ink:var(--text)}" +
    "html.mc-on .ko{--ko-slate:var(--raise);--ko-slate-2:color-mix(in srgb, var(--raise) 84%, #000);color:var(--mc-ground-ink)!important}" +
    "html.mc-on .pre{--pre-panel:var(--raise);--pre-panel-2:color-mix(in srgb, var(--raise) 88%, #000);--pre-white:var(--panel-2);--pre-ink:var(--mc-ground-ink);" +
      "--pre-text:var(--raise-ink);--pre-dim:var(--mc-raise-dim);--pre-red:var(--line);--pre-back:color-mix(in srgb, var(--raise) 80%, #000)}" +
    "html.mc-on .pre :is(.pick-mid,.pick-right,.pre-form){color:var(--raise-ink)!important;--pre-dim:var(--mc-raise-dim);--pre-text:var(--raise-ink)}" +
    // Text right on the page background.
    "html.mc-on .pre :is(.pre-title,.pre-empty,.pre-note:not(.pre-form .pre-note),.pick-leagues-k){color:var(--mc-ground-ink)!important}" +
    "html.mc-on :is(.pre-back,.pre-hint){color:var(--mc-ground-ink)!important}" +
    "html.mc-on :is(.pre-back,.pre-hint):hover{color:var(--mc-line-gtxt)!important}" +
    "html.mc-on :is(.pre-back,.pre-hint):hover .pre-key{background:var(--line)!important;border-color:var(--line)!important;color:var(--mc-line-ink)!important}" +
    "html.mc-on .ko-side-k.home{color:var(--mc-line-gtxt)!important}html.mc-on .ko-side-k.away{color:var(--mc-acc-gtxt)!important}" +
    // Slate (Buttons): the bar over the tiles, grey buttons, saves, panels and windows.
    "html.mc-on .pm-crumb,html.mc-on .pm-crumb :is(.pm-crumb-a,.pm-crumb-sep){background-color:var(--raise);color:var(--raise-ink)!important}" +
    "html.mc-on :is(.pre,.pm) .btn.ghost{background:var(--raise)!important;color:var(--raise-ink)!important}" +
    "html.mc-on :is(.pre,.pm) .btn.ghost:hover,html.mc-on .pre :is(.pre-save-open,.pre-save-edit,.pre-save-alt,.pick-league-chip):hover{background:color-mix(in srgb, var(--raise) 86%, #000)!important}" +
    "html.mc-on .pre :is(.pre-save-open,.pre-save-edit,.pre-save-alt,.pick-league-chip,.pick-league-select){color:var(--raise-ink)!important}" +
    "html.mc-on .pre .pick-league-chip.on{background:color-mix(in srgb, var(--raise) 70%, #000)!important}" +
    "html.mc-on .pre :is(.pre-save-sub,.pick-league-year){color:var(--mc-raise-dim)!important}" +
    "html.mc-on .pre.wed > .wed-top{background:color-mix(in srgb, var(--raise) 78%, #000)!important}" +
    "html.mc-on .pre.wed > .wed-body{background:linear-gradient(180deg, var(--raise), color-mix(in srgb, var(--raise) 84%, #000))!important}" +
    "html.mc-on .pre-select option,html.mc-on .ko :is(.ko-form .pre-select option,.ko-pick option){background:var(--panel-2)!important;color:var(--text)!important}" +
    "html.mc-on .ko-mid{background:linear-gradient(180deg, color-mix(in srgb, var(--raise) 85%, transparent), var(--raise))!important}" +
    "html.mc-on .ko-window{background:linear-gradient(180deg, var(--raise), color-mix(in srgb, var(--raise) 78%, #000))!important}" +
    "html.mc-on .ko-pick .pre-select{background:var(--raise)!important}" +
    "html.mc-on :is(.ko,.ko-window) :is(.ko-mid,.ko-pill,.ko-pick .pre-select,.ko-trio,.ko-panel,.ko-set,.ko-row,.ko-kit,.ko-btn,.ko-list-club,.ko-q,.ko-drive,.ko-any)," +
      "html.mc-on :is(.ko-window,.ko-window .ko-x,.ko-form input:not([type='range']),.ko-form .pre-select){color:var(--raise-ink)!important}" +
    // The rows and fields on slate: a see-through layer of the text colour (the game's fixed black one goes muddy on light Buttons).
    "html.mc-on :is(.ko-row,.ko-kit,.ko-list-club,.ko-btn:not(.red),.ko-q,.ko-form input:not([type='range']),.ko-form .pre-select,.ko-set-note){background:color-mix(in srgb, var(--raise-ink) 10%, transparent)!important}" +
    "html.mc-on .ko-set-row:nth-child(even),html.mc-on .ko-row.on .ko-drive:not(.on){background:color-mix(in srgb, var(--raise-ink) 7%, transparent)!important}" +
    "html.mc-on :is(.ko-row,.ko-kit,.ko-btn:not(.red)):hover:not(:disabled),html.mc-on .ko-drive:not(.on){background:color-mix(in srgb, var(--raise-ink) 18%, transparent)!important}" +
    "html.mc-on :is(.ko-q,.ko-form input:not([type='range']),.ko-form .pre-select){border-color:color-mix(in srgb, var(--raise-ink) 35%, transparent)!important}" +
    "html.mc-on :is(.ko-mid-k,.ko-panel-sub,.ko-panel-k,.ko-note,.ko-list-k,.ko-list-note,.ko-set-note),html.mc-on .ko-q::placeholder{color:var(--mc-raise-dim)!important}" +
    "html.mc-on :is(.ko-row.on,.ko-kit.on,.ko-set-row.on){background:var(--panel-2)!important;color:var(--text)!important;border-left-color:var(--line)!important}" +
    // The list screens (saves, worlds): one slate panel with rows.
    "html.mc-on .pl-panel{background:linear-gradient(180deg, var(--raise), color-mix(in srgb, var(--raise) 84%, #000))!important;color:var(--raise-ink)!important}" +
    "html.mc-on .pl-head{background:color-mix(in srgb, var(--raise-ink) 5%, transparent)!important}" +
    "html.mc-on :is(.pl-title,.pl-cols,.pl-act){background:color-mix(in srgb, var(--raise-ink) 10%, transparent)!important}" +
    "html.mc-on .pl-act:hover:not(:disabled){background:color-mix(in srgb, var(--raise-ink) 18%, transparent)!important}" +
    "html.mc-on .pl-row{background:color-mix(in srgb, var(--raise-ink) 7%, var(--raise))!important}" +
    "html.mc-on .pl-row:nth-child(even){background:color-mix(in srgb, var(--raise-ink) 3%, var(--raise))!important}" +
    "html.mc-on .pl-row:hover{background:color-mix(in srgb, var(--raise-ink) 14%, var(--raise))!important}" +
    "html.mc-on .pl-row.on{background:var(--panel-2)!important;color:var(--text)!important;border-left-color:var(--line)!important}" +
    "html.mc-on .pl-row.on .pl-act{background:color-mix(in srgb, var(--text) 8%, transparent)!important}" +
    "html.mc-on .pl-head-rule{background:color-mix(in srgb, var(--raise-ink) 35%, transparent)!important}" +
    "html.mc-on :is(.pl-head-v,.pl-head-world,.pl-head-club-sub,.pl-next-sub,.pl-stat-k,.pl-head-intro,.pl-tools .pick-leagues-k)," +
      "html.mc-on .pl-panel :is(.pre-empty,.pre-note,.pick-leagues-k){color:var(--mc-raise-dim)!important}" +
    "html.mc-on :is(.pre,.pm) .btn.primary{background:var(--line)!important;border-color:var(--line)!important;color:var(--mc-line-ink)!important}" +
    "html.mc-on :is(.pre,.pm) .btn.primary:hover{background:color-mix(in srgb, var(--line) 85%, #000)!important}" +
    // Coral (Lines): the club cards, the hovered tile, Play, the score strip and every red mark.
    "html.mc-on .ko-club,html.mc-on .ko-club :is(.ko-club-name,.ko-arrow,.ko-figs),html.mc-on .ko-strip-side,html.mc-on .ko-strip-side *:not(.pre-stars):not(.pre-stars *){color:var(--mc-line-ink)!important}" +
    "html.mc-on .ko-club :is(.ko-club-name,.ko-arrow):hover{color:var(--mc-line-ink)!important;opacity:.8}" +
    "html.mc-on :is(.pm-tile:hover,.pm-tile:focus-visible) :is(.pm-title,.pm-desc),html.mc-on :is(.ko-tile:hover:not(:disabled),.ko-tile:focus-visible) :is(.ko-tile-k,.ko-tile-sub,.ko-tile-icon){color:var(--mc-line-ink)!important}" +
    "html.mc-on .pm-title::before{background:var(--mc-line-ink)!important}" +
    "html.mc-on .pm-desc{color:var(--text)!important}" +
    "html.mc-on :is(.ko-who,.ko-region,.ko-region .ko-arrow:hover,.ko-strip-vs,.ko-strip-score,.ko-tile-icon,.ko-tile-k){color:var(--mc-line-txt)!important}" +
    "html.mc-on .ko-card.away .ko-who{color:var(--mc-acc-ink)!important}" +
    "html.mc-on :is(.ko-region,.ko-tile,.ko-strip) :is(.ko-arrow,.ko-tile-sub,.ko-strip-name){color:var(--text)!important}" +
    "html.mc-on :is(.ko-play-big,.ko-btn.red,.ko-chip:hover,.ko-list-club:hover:not(:disabled)){background:var(--line)!important;color:var(--mc-line-ink)!important}" +
    "html.mc-on :is(.ko-play-big:hover,.ko-btn.red:hover){background:color-mix(in srgb, var(--line) 85%, #000)!important}" +
    "html.mc-on .ko-x:hover,html.mc-on .ko-set-row .ko-arrow:hover{color:var(--line)!important}" +
    "html.mc-on .ko-form-row input[type='range']{accent-color:var(--line)}" +
    "html.mc-on .ko-tm .pcard.ko-picked{box-shadow:0 0 0 3px var(--line), 0 2px 7px rgba(0,0,0,.16)!important}" +
    "html.mc-on :is(.ko-tm .pcard.empty.ko-slot-add,.ko-bench-add):hover{border-color:var(--line)!important;color:var(--mc-line-txt)!important}" +
    "html.mc-on .ko-tm-tab.on{border-bottom-color:var(--line)!important}" +
    "html.mc-on .ko-tm .mp-tile.ko-tile-hot{background:var(--line)!important;color:var(--mc-line-ink)!important}" +
    "html.mc-on .ko-list-custom{background:color-mix(in srgb, var(--line) 25%, transparent)!important}" +
    // Velocity: the big coloured parts take your gradient, and the tile titles are written in it.
    "html.mc-on.mc-vel :is(.pm-tile:hover,.pm-tile:focus-visible,.ko-club,.ko-strip-side,.ko-play-big,.ko-tile:hover:not(:disabled),.ko-tile:focus-visible){background:linear-gradient(135deg, var(--mc-g1), var(--mc-g2))!important}" +
    "html.mc-on.mc-vel :is(.ko-club,.ko-strip-side,.ko-play-big) *:not(.pre-stars):not(.pre-stars *),html.mc-on.mc-vel :is(.ko-club,.ko-strip-side,.ko-play-big)," +
      "html.mc-on.mc-vel :is(.pm-tile:hover,.pm-tile:focus-visible,.ko-tile:hover:not(:disabled),.ko-tile:focus-visible) :is(.pm-title,.pm-desc,.ko-tile-k,.ko-tile-sub,.ko-tile-icon){color:var(--mc-gx-ink)!important}" +
    "html.mc-on.mc-vel .pm-tile:not(:hover):not(:focus-visible) .pm-title{background:linear-gradient(90deg, var(--mc-g1-ink), var(--mc-g2-ink));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}" +
    "html.mc-on.mc-vel :is(.pm-tile,.ko-card,.ko-tile,.ko-panel,.ko-set,.ko-trio){border-radius:12px;overflow:hidden}" +
    // Modifier (by Filiphi) paints a few of its screens with fixed colours: give those yours when your colours are on.
    "html.mc-on .dg{background:var(--ground)!important;color:var(--text)!important}" +
    "html.mc-on .dg-h{background:var(--panel-2)!important;color:var(--text)!important}" +
    "html.mc-on .dg-team b{background:var(--raise,var(--panel-2))!important}" +
    "html.mc-on .ux-ibtabs .ptab{color:var(--text)!important}" +
    "html.mc-on .ux-fh-sel option{background:var(--panel-2)!important;color:var(--text)!important}";
  document.head.appendChild(css);

  // ---- the tab button (before Setup) and its content ----
  var origTopbar = topbarHtml;
  topbarHtml = function () {
    var html = origTopbar.apply(this, arguments);
    if (!career() || html.indexOf('data-tab="' + TAB + '"') >= 0) return html;
    var btn = '<button class="' + (tab === TAB ? "active" : "") + '" data-action="tab" data-tab="' + TAB + '">' + esc(tl("Colors")) + "</button>";
    var at = html.search(/<button class="[^"]*" data-action="tab" data-tab="setup">/);
    return at < 0 ? html : html.slice(0, at) + btn + html.slice(at);
  };
  var keepScroll = 0;
  var origInner = tabInnerHtml;
  tabInnerHtml = function () {
    if (tab === TAB && career()) {
      var box = document.querySelector && document.querySelector(".mc-scroll");
      keepScroll = box ? box.scrollTop : 0;
      try { return '<div class="mc-scroll">' + tabHtml() + "</div>"; } catch (e) { console.error("[menu-colors]", e); }
    }
    return origInner.apply(this, arguments);
  };
  function afterRender() {
    if (tab !== TAB || !career()) return;
    var box = document.querySelector(".mc-scroll");
    if (box && keepScroll) box.scrollTop = keepScroll;
    drawAll();
  }
  var lastTab = null, enterTimer = 0;
  var origRender = render;
  render = function () {
    var out = origRender.apply(this, arguments);
    // Velocity: a new screen slides in (only when you change tab, not on every redraw).
    try {
      var root = document.documentElement;
      if (root.classList.contains("mc-vel")) {
        markEdges();
        if (lastTab !== null && tab !== lastTab && !root.classList.contains("mc-still")) {
          root.classList.add("mc-enter");
          clearTimeout(enterTimer);
          enterTimer = setTimeout(function () { root.classList.remove("mc-enter"); }, 900);
        }
      }
      lastTab = tab;
    } catch (e) { /* */ }
    try { afterRender(); } catch (e) { console.error("[menu-colors]", e); }
    return out;
  };

  // ---- input ----
  document.addEventListener("click", function (ev) {
    var el = ev.target.closest && ev.target.closest("[data-action]");
    if (!el || !on() || !career()) return;
    var a = el.dataset.action;
    if (a.indexOf("mc-") !== 0) return;
    if (a !== "mc-on" && a !== "mc-events") ev.preventDefault();
    ev.stopPropagation();
    if (saving) return;
    var s = saved();
    if (a !== "mc-reset" && resetArmed) resetArmed = false;
    if (a === "mc-theme") {
      var t = THEMES[+el.dataset.i];
      if (t) { pick(t.c); hsv = null; }
    } else if (a === "mc-custom") {
      if (s && s.custom) { pick(s.custom); hsv = null; }
    } else if (a === "mc-style") {
      saveWith({ style: el.dataset.style === "classic" ? "classic" : "velocity" });
    } else if (a === "mc-yapp") {
      saveWith({ yapp: el.dataset.yapp === "own" ? "own" : "mine" });
    } else if (a === "mc-motion") {
      saveWith({ motion: el.dataset.motion === "off" ? "off" : "on" });
    } else if (a === "mc-bg") {
      saveWith({ bg: el.dataset.bg });
    } else if (a === "mc-slot") {
      slot = el.dataset.slot; hsv = null; render();
    } else if (a === "mc-sw") {
      var h = cleanHex(el.dataset.hex);
      if (h) { hsv = rgbToHsv(hexToRgb(h), hsv ? hsv[0] : 0); setSlot(h); }
    } else if (a === "mc-auto") {
      var ca = copy(colors());
      ca[slot] = null; hsv = null;
      edit(ca, null);
    } else if (a === "mc-on") {
      var want = !!el.checked;
      saveWith({ on: want, colors: copy(colors()) });
    } else if (a === "mc-events") {
      if (s) saveWith({ events: !!el.checked });
    } else if (a === "mc-reset") {
      if (!s) return;
      if (!resetArmed) { resetArmed = true; render(); return; }
      resetArmed = false;
      saving = true;
      hubPlus.call(ID, "reset", {}).then(function (res) {
        if (res && res.ok && res.snapshot) S = res.snapshot;
        saving = false; draft = null; hsv = null; render();
      }, function () { saving = false; render(); });
    }
  }, true);

  // Hex box: Enter or leaving the box applies it.
  function hexIn(el) {
    var h = cleanHex(el.value);
    if (!h) { el.value = shown(colors(), slot); showToast(tl("Type a color like #22C3D6."), "error"); return; }
    if (h === shown(colors(), slot) && !isAuto(colors(), slot)) return;
    hsv = rgbToHsv(hexToRgb(h), hsv ? hsv[0] : 0);
    setSlot(h);
  }
  document.addEventListener("keydown", function (ev) {
    var el = ev.target;
    if (!on() || !el || !el.matches || !el.matches("[data-mc-hex]")) return;
    if (ev.key === "Enter") { ev.preventDefault(); hexIn(el); }
    ev.stopPropagation();   // typing here must not trigger the game's keyboard shortcuts
  }, true);
  document.addEventListener("focusout", function (ev) {
    var el = ev.target;
    if (on() && el && el.matches && el.matches("[data-mc-hex]") && !saving) hexIn(el);
  }, true);

  // Wheel and brightness bar: drag to preview live, let go to save.
  document.addEventListener("pointerdown", function (ev) {
    var el = ev.target.closest && ev.target.closest("[data-mc-drag]");
    if (!el || !on() || !career() || saving) return;
    ev.preventDefault();
    if (!hsv) syncHsv();
    drag = el.dataset.mcDrag;
    try { el.setPointerCapture(ev.pointerId); } catch (e) { /* */ }
    pointAt(ev);
  }, true);
  document.addEventListener("pointermove", function (ev) { if (drag) pointAt(ev); }, true);
  function endDrag() {
    if (!drag) return;
    drag = null;
    if (draft) edit(draft, draft[slot]); else render();
  }
  document.addEventListener("pointerup", endDrag, true);
  document.addEventListener("pointercancel", endDrag, true);

  // Draw once now, in case the game drew its screen before this file loaded.
  try { if (S && S.career) render(); } catch (e) { /* the game draws soon anyway */ }
})();
