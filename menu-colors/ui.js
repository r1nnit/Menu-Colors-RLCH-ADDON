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
  var EDIT = SLOTS.concat(["buttons", "text"]);                // + Buttons and Text, which this addon paints itself
  var EXTRA = ["buttons", "text"];                             // these two can be "Auto"
  var SLOT_NAME = { ground: "Background", panel2: "Panels", line: "Lines", accent: "Accent", buttons: "Buttons", text: "Text" };
  var SLOT_HINT = {
    ground: "Behind everything",
    panel2: "Cards and windows",
    line: "Stripes, tabs and highlights",
    accent: "Main buttons and links",
    buttons: "Buttons, tiles and cards",
    text: "Names, titles and all other text"
  };
  var GAME = { ground: "#E4E4EA", panel2: "#FFFFFF", line: "#E8646C", accent: "#22C3D6" };

  var THEMES = [
    { name: "Game colors", c: GAME },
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
  function saved() { return (S && S.menuColors) || null; }
  // What the screen shows: the drag in progress, else what is saved.
  function live() {
    var s = saved();
    if (draft) return { on: true, events: !!(s && s.events), bg: (s && s.bg) || "tint", colors: draft, custom: s && s.custom, recent: (s && s.recent) || [] };
    return s;
  }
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
    "--pre-text", "--blue-ink", "--card", "--card-hover"];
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
      }
    } catch (e) { console.error("[menu-colors] buttons", e); }
    return out;
  };
  var origApply = applyTheme;
  applyTheme = function () {
    var out = origApply.apply(this, arguments);
    try { bgClasses(document.documentElement, !!myTheme()); } catch (e) { /* */ }
    return out;
  };
  // How the page background uses your Background colour: tinted picture, solid colour, or the game's picture.
  function bgClasses(root, mine) {
    var mode = mine ? ((live() && live().bg) || "tint") : null;
    root.classList.toggle("mc-on", mine);
    ["tint", "solid", "picture"].forEach(function (m) { root.classList.toggle("mc-bg-" + m, mode === m); });
  }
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
    var next = { on: s.on !== false, events: !!s.events, bg: s.bg || "tint", colors: copy(s.colors || GAME),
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
  function pick(cols) { saveWith({ on: true, colors: copy(cols) }); }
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
  function sameAll(a, b) { return SLOTS.every(function (k) { return a[k] === b[k]; }) && (a.buttons || null) === (b.buttons || null) && (a.text || null) === (b.text || null); }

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
    var slots = EDIT.map(function (k) {
      var sel = k === slot, val = shown(c, k), auto = isAuto(c, k);
      return '<button class="mc-slot' + (sel ? " on" : "") + '" data-action="mc-slot" data-slot="' + k + '" aria-pressed="' + sel + '" title="' + esc(tl(SLOT_HINT[k])) + '">' +
        '<span class="mc-chip" data-mc-chip="' + k + '" style="background:' + val + '"></span>' +
        '<span class="mc-slot-t"><b>' + esc(tl(SLOT_NAME[k])) + '</b><code data-mc-code="' + k + '">' + (auto ? esc(tl("Auto")) : val) + "</code></span></button>";
    }).join("");
    var sw = function (list) {
      return list.map(function (h) {
        return '<button class="mc-sw' + (h === shown(c, slot) && !isAuto(c, slot) ? " on" : "") + '" data-action="mc-sw" data-hex="' + h + '" style="background:' + h + '" title="' + h + '" aria-label="' + h + '"></button>';
      }).join("");
    };
    var recent = (l && l.recent) || [];
    return '<div class="mc">' +
      '<div class="mc-head"><div><div class="mc-title">' + esc(tl("Menu colors")) + "</div>" +
      '<div class="mc-sub">' + esc(tl("Pick a theme, or set each color yourself. Saved with this career.")) + "</div></div>" +
      '<div class="mc-tools">' +
      '<label class="mc-switch"><input type="checkbox" data-action="mc-on"' + (isOn ? " checked" : "") + "><span></span>" + esc(tl("Use my colors")) + "</label>" +
      '<button class="btn mc-reset' + (resetArmed ? " armed" : "") + '" data-action="mc-reset"' + (saved() ? "" : " disabled") + ">" +
        esc(resetArmed ? tl("Click again to reset") : tl("Reset")) + "</button></div></div>" +

      '<div class="mc-box"><div class="mc-h">' + esc(tl("Themes")) + '</div><div class="mc-themes">' + themes + "</div></div>" +

      '<div class="mc-box"><div class="mc-h">' + esc(tl("Your colors")) + '</div><div class="mc-slots">' + slots + "</div>" +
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
  var origRender = render;
  render = function () {
    var out = origRender.apply(this, arguments);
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
