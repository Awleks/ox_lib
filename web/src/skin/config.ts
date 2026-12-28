import tinycolor from "tinycolor2";
import { EYES, LISTS, POINTERS } from "../features/target/looks";

export const STYLES = [
  "hex", "slant", "bracket", "float", "cut", "orbit", "rail", "outline", "glass",
] as const;
export type StyleId = (typeof STYLES)[number];

export const CORNER_KINDS = ["round", "cut", "notch", "square"] as const;
export interface Corner {
  k: (typeof CORNER_KINDS)[number];
  s: number;
}
/** top left, top right, bottom right, bottom left */
export type Corners = [Corner, Corner, Corner, Corner];

export const FONTS = {
  geist: ["Geist", "Geist Variable"],
  barlow: ["Barlow Condensed", "Barlow Condensed"],
  chakra: ["Chakra Petch", "Chakra Petch"],
  outfit: ["Outfit", "Outfit Variable"],
  oxanium: ["Oxanium", "Oxanium Variable"],
  space: ["Space Grotesk", "Space Grotesk Variable"],
  nunito: ["Nunito", "Nunito Variable"],
  jetbrains: ["JetBrains Mono", "JetBrains Mono Variable"],
  saira: ["Saira Condensed", "Saira Condensed"],
  archivo: ["Archivo", "Archivo Variable"],
  sora: ["Sora", "Sora Variable"],
  techmono: ["Share Tech Mono", "Share Tech Mono"],
  roboto: ["Roboto", "Roboto"],
} as const;
export type FontId = keyof typeof FONTS;

export const TEXTURES = ["none", "dots", "lines", "grid", "scan", "cross"] as const;
export const MENU_PARTS = ["panel", "header", "icon", "row", "bar"] as const;
export type MenuPart = (typeof MENU_PARTS)[number];

/** The looks of each on-screen part. The numbers match the option boards, so dropped ones leave a gap. */
export const OPTIONS = {
  notify: [1, 2, 3, 4, 7, 8, 9, 10, 12, 14, 15, 16],
  prompt: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
  progress: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
  skill: [1, 2, 3, 4, 5, 6, 8, 9, 10, 11],
  radial: [1, 2, 3, 4, 5, 6, 7, 8],
  alert: [1, 2],
};
export type OptionPart = keyof typeof OPTIONS;
/** Progress looks that also work as a progress circle. */
export const CIRCLES = [9, 10, 14];

export const PRESETS: Record<string, string> = {
  Ice: "#35E4FF",
  Violet: "#B47CFF",
  Rose: "#FF6BA6",
  Lime: "#C2FF3D",
  Amber: "#FFB938",
  Emerald: "#3DE6A0",
};
export const PANELS = ["#0A090E", "#0B1220", "#161018", "#0E1712", "#1D1B1A", "#F2F2F4"];

export const ENTERS = ["slide", "fade", "pop", "flip"] as const;
export const SOUNDS = ["none", "soft", "click", "deep"] as const;
export const EFFECTS = [
  "matchCar", "lean", "pulse", "sway", "daynight", "area", "music", "aim", "glitch", "fuel", "idle", "signal",
] as const;
export type EffectId = (typeof EFFECTS)[number];

export const WHENS = ["car", "boat", "night", "aiming", "indoors", "lowhealth"] as const;
export const PLACES = ["notify", "context", "menu", "progress", "prompt", "skill", "radial"] as const;
export type PlaceId = (typeof PLACES)[number];
export const PROFILES = ["foot", "car", "boat"] as const;
export type ProfileId = (typeof PROFILES)[number];

/** x and y move a part from its normal spot, as a share of the screen. */
export interface Place {
  x: number;
  y: number;
  scale: number;
  skew: number;
  opacity: number;
}

export interface ThemeConfig {
  style: StyleId;
  parts: Record<MenuPart, StyleId> & Record<OptionPart, number> & { circle: number };
  colors: {
    accent: string;
    panel: string;
    opacity: number;
    glow: number;
    ok: string;
    warn: string;
    bad: string;
    blind: "off" | "redgreen" | "blueyellow";
  };
  text: { font: FontId; size: number; spacing: number; rows: "tight" | "normal" | "roomy"; bold: boolean; slanted: boolean };
  shape: {
    skewX: number;
    skewY: number;
    turnX: number;
    turnY: number;
    curve: number;
    upright: boolean;
    corners: Corners | null;
    border: number;
    copies: number;
    gap: number;
    shadow: number;
    texture: (typeof TEXTURES)[number];
  };
  motion: { enter: (typeof ENTERS)[number]; speed: number; less: boolean };
  sound: { set: (typeof SOUNDS)[number]; volume: number };
  live: Record<EffectId, boolean>;
  rules: { when: (typeof WHENS)[number]; style: StyleId; accent: string }[];
  layout: Partial<Record<ProfileId, Partial<Record<PlaceId, Place>>>>;
  /** ox_target, when ours is on the server. With `follow` it takes colours, font, corners and skew from this theme. */
  target: { list: number; eye: number; pointer: number; keys: boolean; follow: boolean };
}

const c = (k: Corner["k"], s: number): Corner => ({ k, s });
export const round = (s: number): Corners => [c("round", s), c("round", s), c("round", s), c("round", s)];
export const square: Corners = [c("square", 0), c("square", 0), c("square", 0), c("square", 0)];
export const cutCorners = (s: number): Corners => [c("square", 0), c("cut", s), c("square", 0), c("cut", s)];

interface StyleInfo {
  name: string;
  note: string;
  accent: string;
  font: FontId;
  corners: Corners;
  notify: number;
  prompt: number;
  progress: number;
  circle: number;
  skill: number;
  radial: number;
  alert: number;
  list: number;
  eye: number;
  pointer: number;
}

const info = (name: string, note: string, accent: string, font: FontId, corners: Corners, o: number[]): StyleInfo => ({
  name, note, accent: PRESETS[accent], font, corners,
  notify: o[0], prompt: o[1], progress: o[2], circle: o[3], skill: o[4], radial: o[5], alert: o[6],
  list: o[7], eye: o[8], pointer: o[9],
});

export const STYLE_INFO: Record<StyleId, StyleInfo> = {
  hex: info("Hex", "Soft glow, hexagon icons", "Ice", "geist", round(10), [2, 2, 1, 10, 3, 1, 2, 1, 3, 3]),
  slant: info("Slant", "Slanted slabs, no panel", "Lime", "barlow", square, [3, 7, 4, 10, 2, 6, 1, 2, 8, 2]),
  bracket: info("Bracket", "Corner marks and ticks", "Emerald", "space", square, [9, 8, 7, 10, 4, 4, 2, 3, 4, 2]),
  float: info("Float", "Loose rows that slide out", "Rose", "outfit", round(20), [4, 4, 11, 9, 2, 5, 1, 4, 2, 1]),
  cut: info("Cut", "Cut corners, solid blocks", "Amber", "chakra", cutCorners(16), [7, 3, 3, 10, 9, 3, 2, 5, 7, 3]),
  orbit: info("Orbit", "Rings show the value", "Violet", "outfit", round(22), [12, 5, 9, 9, 1, 4, 1, 6, 9, 4]),
  rail: info("Rail", "Icons on their own strip", "Rose", "sora", round(12), [10, 12, 1, 9, 2, 5, 1, 7, 6, 1]),
  outline: info("Outline", "Thin lines only", "Lime", "jetbrains", round(4), [16, 16, 10, 10, 3, 1, 2, 8, 12, 2]),
  glass: info("Glass", "Light edge and switches", "Violet", "nunito", round(16), [14, 6, 11, 9, 1, 2, 2, 9, 1, 1]),
};

/** Puts a style's own look on top of a theme. Layout, sounds, effects and text size stay as they were. */
export const applyStyle = (cfg: ThemeConfig, id: StyleId, accent?: string): ThemeConfig => {
  const s = STYLE_INFO[id];
  const { notify, prompt, progress, circle, skill, radial, alert } = s;
  return {
    ...cfg,
    style: id,
    parts: { panel: id, header: id, icon: id, row: id, bar: id, notify, prompt, progress, circle, skill, radial, alert },
    colors: { ...cfg.colors, accent: accent || s.accent },
    text: { ...cfg.text, font: s.font },
    shape: { ...cfg.shape, corners: null },
    target: { ...cfg.target, list: s.list, eye: s.eye, pointer: s.pointer },
  };
};

const off = Object.fromEntries(EFFECTS.map((e) => [e, false])) as Record<EffectId, boolean>;

export const DEFAULT: ThemeConfig = applyStyle(
  {
    style: "hex",
    parts: {} as ThemeConfig["parts"],
    colors: { accent: "", panel: "#0A090E", opacity: 94, glow: 40, ok: "#3DDC84", warn: "#FFC03D", bad: "#FF6B74", blind: "off" },
    text: { font: "geist", size: 100, spacing: 0, rows: "normal", bold: true, slanted: false },
    shape: {
      skewX: 0, skewY: 0, turnX: 0, turnY: 0, curve: 0, upright: false, corners: null,
      border: 1, copies: 0, gap: 10, shadow: 25, texture: "none",
    },
    motion: { enter: "pop", speed: 1, less: false },
    sound: { set: "none", volume: 35 },
    live: off,
    rules: [],
    layout: {},
    target: { list: 1, eye: 3, pointer: 3, keys: true, follow: true },
  },
  "hex",
);

export const PLACE_ZERO: Place = { x: 0, y: 0, scale: 100, skew: 0, opacity: 100 };

// Themes come from share codes and from the server, so nothing reaches CSS unless it was checked here.
type Any = Record<string, any>;
const obj = (v: unknown): Any => (v && typeof v === "object" && !Array.isArray(v) ? (v as Any) : {});
const num = (v: unknown, min: number, max: number, d: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d;
const pick = <T extends string>(v: unknown, list: readonly T[], d: T): T => (list.includes(v as T) ? (v as T) : d);
const bool = (v: unknown, d: boolean) => (typeof v === "boolean" ? v : d);
const hex = (v: unknown, d: string) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v.toUpperCase() : d);

const cleanCorners = (v: unknown): Corners | null =>
  Array.isArray(v) && v.length === 4
    ? (v.map((x) => c(pick(obj(x).k, CORNER_KINDS, "round"), num(obj(x).s, 0, 40, 10))) as Corners)
    : null;

export const clean = (input: unknown): ThemeConfig => {
  const i = obj(input);
  const style = pick(i.style, STYLES, "hex");
  const d = applyStyle(DEFAULT, style);
  const [p, co, t, s, m, so, l, tg] = [i.parts, i.colors, i.text, i.shape, i.motion, i.sound, i.live, i.target].map(obj);
  const of = (v: unknown, list: object, dflt: number) => (typeof v === "number" && Object.hasOwn(list, v) ? v : dflt);
  const parts = { ...d.parts };
  for (const k of MENU_PARTS) parts[k] = pick(p[k], STYLES, d.parts[k]);
  for (const k of Object.keys(OPTIONS) as OptionPart[])
    parts[k] = OPTIONS[k].includes(p[k]) ? p[k] : d.parts[k];
  parts.circle = CIRCLES.includes(p.circle) ? p.circle : d.parts.circle;

  const layout: ThemeConfig["layout"] = {};
  for (const profile of PROFILES) {
    const from = obj(obj(i.layout)[profile]);
    for (const place of PLACES) {
      if (!from[place]) continue;
      const x = obj(from[place]);
      (layout[profile] ??= {})[place] = {
        x: num(x.x, -1, 1, 0),
        y: num(x.y, -1, 1, 0),
        scale: num(x.scale, 50, 200, 100),
        skew: num(x.skew, -25, 25, 0),
        opacity: num(x.opacity, 20, 100, 100),
      };
    }
  }

  return {
    style,
    parts,
    colors: {
      accent: hex(co.accent, d.colors.accent),
      panel: hex(co.panel, d.colors.panel),
      opacity: num(co.opacity, 30, 100, d.colors.opacity),
      glow: num(co.glow, 0, 100, d.colors.glow),
      ok: hex(co.ok, d.colors.ok),
      warn: hex(co.warn, d.colors.warn),
      bad: hex(co.bad, d.colors.bad),
      blind: pick(co.blind, ["off", "redgreen", "blueyellow"], "off"),
    },
    text: {
      font: pick(t.font, Object.keys(FONTS) as FontId[], d.text.font),
      size: num(t.size, 80, 150, 100),
      spacing: num(t.spacing, -1, 3, 0),
      rows: pick(t.rows, ["tight", "normal", "roomy"], "normal"),
      bold: bool(t.bold, true),
      slanted: bool(t.slanted, false),
    },
    shape: {
      skewX: num(s.skewX, -25, 25, 0),
      skewY: num(s.skewY, -10, 10, 0),
      turnX: num(s.turnX, -45, 45, 0),
      turnY: num(s.turnY, -45, 45, 0),
      curve: num(s.curve, 0, 100, 0),
      upright: bool(s.upright, false),
      corners: cleanCorners(s.corners),
      border: num(s.border, 0, 4, 1),
      copies: Math.round(num(s.copies, 0, 4, 0)),
      gap: num(s.gap, 2, 24, 10),
      shadow: num(s.shadow, 0, 100, 25),
      texture: pick(s.texture, TEXTURES, "none"),
    },
    motion: { enter: pick(m.enter, ENTERS, "pop"), speed: num(m.speed, 0.5, 2, 1), less: bool(m.less, false) },
    sound: { set: pick(so.set, SOUNDS, "none"), volume: num(so.volume, 0, 100, 35) },
    live: Object.fromEntries(EFFECTS.map((e) => [e, bool(l[e], false)])) as Record<EffectId, boolean>,
    rules: (Array.isArray(i.rules) ? i.rules : []).slice(0, 8).map((r: unknown) => {
      const rs = pick(obj(r).style, STYLES, "hex");
      return { when: pick(obj(r).when, WHENS, "car"), style: rs, accent: hex(obj(r).accent, STYLE_INFO[rs].accent) };
    }),
    layout,
    target: {
      list: of(tg.list, LISTS, d.target.list),
      eye: of(tg.eye, EYES, d.target.eye),
      pointer: of(tg.pointer, POINTERS, d.target.pointer),
      keys: bool(tg.keys, true),
      follow: bool(tg.follow, true),
    },
  };
};

// ---- theme codes ----
// The code is the theme itself, packed small, so it works on any server without a database.
// It stores places in the lists above: add to the end of a list, and raise CODE_VERSION for any other change.
const CODE_VERSION = 1;
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-";
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Walks over the theme in a fixed order. `bits` either writes the value it gets or answers with the one it read. */
const walk = (theme: ThemeConfig | null, bits: (value: number, size: number) => number): Any => {
  const style = STYLES[bits(STYLES.indexOf(theme?.style ?? "hex"), 5)];
  const plain: Any = applyStyle(DEFAULT, style ?? "hex");
  const t: Any = JSON.parse(JSON.stringify(theme ?? plain));

  type Field = (o: Any, k: string) => void;
  const number = (min: number, step: number, size: number): Field => (o, k) =>
    (o[k] = +(min + bits(Math.round((o[k] - min) / step), size) * step).toFixed(4));
  const one = (list: readonly unknown[], size: number): Field => (o, k) => (o[k] = list[bits(list.indexOf(o[k]), size)]);
  const flag: Field = (o, k) => (o[k] = !!bits(+!!o[k], 1));
  const color: Field = (o, k) => (o[k] = "#" + bits(parseInt(String(o[k]).slice(1), 16), 24).toString(16).padStart(6, "0"));
  /** Costs one bit while a value is still the style's own. */
  const changed = (o: Any, base: Any, k: string, field: Field) => {
    if (bits(+!same(o[k], base[k]), 1)) field(o, k);
  };
  const section = (name: string, fields: Record<string, Field>) =>
    changed(t, plain, name, () => {
      for (const k of Object.keys(fields)) changed(t[name], plain[name], k, fields[k]);
    });

  section("parts", {
    ...Object.fromEntries(MENU_PARTS.map((k) => [k, one(STYLES, 5)])),
    ...Object.fromEntries([...Object.keys(OPTIONS), "circle"].map((k) => [k, number(0, 1, 6)])),
  });
  section("colors", {
    accent: color, panel: color, opacity: number(30, 1, 7), glow: number(0, 1, 7), ok: color, warn: color, bad: color,
    blind: one(["off", "redgreen", "blueyellow"], 2),
  });
  section("text", {
    font: one(Object.keys(FONTS), 5), size: number(80, 1, 7), spacing: number(-1, 0.25, 5),
    rows: one(["tight", "normal", "roomy"], 2), bold: flag, slanted: flag,
  });
  section("shape", {
    skewX: number(-25, 1, 6), skewY: number(-10, 1, 5), turnX: number(-45, 1, 7), turnY: number(-45, 1, 7),
    curve: number(0, 1, 7), upright: flag, border: number(0, 0.5, 4), copies: number(0, 1, 3), gap: number(2, 1, 5),
    shadow: number(0, 1, 7), texture: one(TEXTURES, 4),
    corners: (o, k) => {
      o[k] = [0, 1, 2, 3].map((i) => ({ ...o[k]?.[i] }));
      for (const x of o[k]) one(CORNER_KINDS, 3)(x, "k"), number(0, 1, 6)(x, "s");
    },
  });
  section("motion", { enter: one(ENTERS, 3), speed: number(0.5, 0.1, 4), less: flag });
  section("sound", { set: one(SOUNDS, 3), volume: number(0, 1, 7) });
  changed(t, plain, "live", () => EFFECTS.forEach((e) => flag(t.live, e)));
  changed(t, plain, "rules", () => {
    t.rules = Array.from({ length: bits(t.rules.length, 4) }, (_, i) => ({ ...t.rules[i] }));
    for (const r of t.rules) one(WHENS, 4)(r, "when"), one(STYLES, 5)(r, "style"), color(r, "accent");
  });
  changed(t, plain, "layout", () => {
    for (const profile of PROFILES)
      for (const id of PLACES) {
        if (!bits(+!!t.layout[profile]?.[id], 1)) continue;
        const place = ((t.layout[profile] ??= {})[id] ??= {});
        number(-1, 0.0001, 15)(place, "x");
        number(-1, 0.0001, 15)(place, "y");
        number(50, 1, 8)(place, "scale");
        number(-25, 1, 6)(place, "skew");
        number(20, 1, 7)(place, "opacity");
      }
  });
  // New parts go at the end: older codes stop before them, and nothing reads as "unchanged".
  section("target", { list: number(0, 1, 6), eye: number(0, 1, 6), pointer: number(0, 1, 5), keys: flag, follow: flag });
  return t;
};

/** Two letters that no longer fit when any other letter is wrong. */
const checkOf = (body: string) => {
  let h = 5381;
  for (const ch of body) h = (Math.imul(h, 33) ^ ch.charCodeAt(0)) >>> 0;
  h = (h ^ (h >>> 13)) >>> 0;
  return ABC[h & 63] + ABC[(h >>> 6) & 63];
};

export const toCode = (cfg: ThemeConfig): string => {
  let raw = "";
  const write = (value: number, size: number) => ((raw += value.toString(2).padStart(size, "0")), value);
  write(CODE_VERSION, 3);
  walk(cfg, write);
  const body = (raw.match(/.{1,6}/g) ?? []).map((x) => ABC[parseInt(x.padEnd(6, "0"), 2)]).join("");
  return "OX-" + body + checkOf(body);
};

/** Finds the code in whatever was pasted. Null when it is missing or damaged. */
export const fromCode = (text: string): ThemeConfig | null => {
  const m = text.match(/OX-([A-Za-z0-9+-]{2,600})([A-Za-z0-9+-]{2})(?![A-Za-z0-9+-])/);
  if (!m || checkOf(m[1]) !== m[2]) return null;
  const raw = [...m[1]].map((x) => ABC.indexOf(x).toString(2).padStart(6, "0")).join("");
  let at = 0;
  const read = (_: number, size: number) => parseInt(raw.slice(at, (at += size)) || "0", 2);
  return read(0, 3) === CODE_VERSION ? clean(walk(null, read)) : null;
};

// ---- what the server owner decides ----
export const LOCKS = ["style", "colors", "shape", "layout", "live", "messages", "skill"] as const;
export type LockId = (typeof LOCKS)[number];
export interface ServerTheme {
  theme: ThemeConfig;
  name: string;
  locks: Record<LockId, boolean>;
  styles: StyleId[];
  groups: { group: string; theme: ThemeConfig }[];
}

export const cleanServer = (input: unknown): ServerTheme => {
  const i = obj(input);
  const styles = STYLES.filter((s) => !Array.isArray(i.styles) || i.styles.includes(s));
  return {
    theme: clean(i.theme),
    name: typeof i.name === "string" ? i.name.slice(0, 32) : "Server theme",
    // Some skill checks are easier than others, so the owner picks that one unless they unlock it.
    locks: Object.fromEntries(LOCKS.map((l) => [l, bool(obj(i.locks)[l], l === "skill")])) as Record<LockId, boolean>,
    styles: styles.length ? styles : [...STYLES],
    groups: (Array.isArray(i.groups) ? i.groups : [])
      .slice(0, 40)
      .filter((g: unknown) => typeof obj(g).group === "string" && obj(g).group)
      .map((g: Any) => ({ group: String(g.group).slice(0, 40), theme: clean(g.theme) })),
  };
};

/** The player's theme with every locked part swapped for the owner's version. */
export const withLocks = (player: ThemeConfig, server: ServerTheme, groups: string[] = []): ThemeConfig => {
  const own = server.groups.find((g) => groups.includes(g.group))?.theme ?? server.theme;
  const { locks } = server;
  const out = { ...player };
  const styleLocked = locks.style || !server.styles.includes(player.style);
  out.style = styleLocked ? own.style : player.style;
  out.parts = { ...(styleLocked ? own : player).parts };
  if (!styleLocked) for (const k of MENU_PARTS) if (!server.styles.includes(out.parts[k])) out.parts[k] = own.parts[k];
  if (locks.skill) out.parts.skill = own.parts.skill;
  if (styleLocked) out.text = { ...player.text, font: own.text.font };
  // A list that does not follow the theme brings its own colour and font, so the locks decide that too.
  if (styleLocked) out.target = { ...own.target, keys: player.target.keys };
  else if (locks.colors) out.target = { ...player.target, follow: own.target.follow };
  if (locks.colors) out.colors = { ...out.colors, accent: own.colors.accent, panel: own.colors.panel };
  if (locks.messages) {
    const { ok, warn, bad } = own.colors;
    out.colors = { ...out.colors, ok, warn, bad };
  }
  if (locks.shape) out.shape = own.shape;
  if (locks.layout) out.layout = own.layout;
  if (locks.live) {
    out.live = own.live;
    out.rules = own.rules;
  }
  return out;
};

// ---- shapes ----
const from = (v: number, far: boolean) => (far ? `calc(100% - ${+v.toFixed(2)}px)` : `${+v.toFixed(2)}px`);

const outline = (corners: Corners, inset: number): string[] => {
  const pts: string[] = [];
  corners.forEach(({ k, s }, n) => {
    const right = n === 1 || n === 2;
    const bottom = n >= 2;
    // Points for a top left corner, going clockwise, then mirrored into place.
    let p: [number, number][];
    if (k === "cut") p = [[inset, s + inset * 0.414], [s + inset * 0.414, inset]];
    else if (k === "notch") p = [[inset, s + inset], [s + inset, s + inset], [s + inset, inset]];
    else if (k === "round" && s > inset)
      p = [0, 1, 2, 3, 4, 5, 6].map((q) => {
        const a = (q / 6) * (Math.PI / 2);
        return [s - (s - inset) * Math.cos(a), s - (s - inset) * Math.sin(a)];
      });
    else p = [[inset, inset]];
    if (n === 1 || n === 3) p = p.reverse();
    p.forEach(([x, y]) => pts.push(`${from(x, right)} ${from(y, bottom)}`));
  });
  return pts;
};

/** CSS variables for a box shape. Plain corners use border-radius, everything else a clipped outline. */
export const cornerVars = (corners: Corners, border: number): Record<string, string> => {
  if (corners.every((x) => x.k === "round" || x.k === "square"))
    return {
      "--rad": corners.map((x) => (x.k === "round" ? x.s : 0) + "px").join(" "),
      "--clip": "none", "--ring": "none", "--rb": `${border}px`, "--rbg": "transparent",
    };
  const out = outline(corners, 0);
  const inn = outline(corners, border);
  return {
    "--rad": "0px",
    "--clip": `polygon(${out.join(",")})`,
    "--ring": `polygon(evenodd,${[...out, out[0], ...inn, inn[0]].join(",")})`,
    "--rb": "0px",
    "--rbg": "var(--pl,var(--line))",
  };
};

// ---- colours ----
export const readable = (color: string, on: string, min = 4.5): string => {
  const light = tinycolor(on).isLight();
  let col = tinycolor(color);
  for (let i = 0; i < 20 && tinycolor.readability(col, on) < min; i++) col = light ? col.darken(4) : col.lighten(4);
  return col.toHexString();
};

const onColor = (color: string) => tinycolor.mostReadable(color, ["#0A090E", "#FFFFFF"]).toHexString();
const a = (color: string, alpha: number) => tinycolor(color).setAlpha(alpha).toRgbString();

const BLIND = {
  off: null,
  redgreen: { ok: "#4DA3FF", warn: "#FFD23D", bad: "#FF8A1F" },
  blueyellow: { ok: "#2FE0C0", warn: "#FF9EC4", bad: "#FF4D4D" },
};

export const toneVars = (color: string, panel: string): Record<string, string> => ({
  "--c": color,
  "--ct": readable(color, panel),
  "--cs": a(color, 0.12),
  "--cf": a(color, 0.38),
  "--cl": a(color, 0.5),
  "--co": onColor(color),
});

export const themeVars = (cfg: ThemeConfig): Record<string, string> => {
  const { colors, text, shape, motion } = cfg;
  const { panel, accent } = colors;
  const ink = tinycolor(panel).isLight() ? "#101014" : "#FFFFFF";
  const dark = ink === "#FFFFFF";
  const st = { ok: colors.ok, warn: colors.warn, bad: colors.bad, ...BLIND[colors.blind] };
  const rows = { tight: 0.75, normal: 1, roomy: 1.35 }[text.rows];
  const [, family] = FONTS[text.font];
  const vars: Record<string, string> = {
    "--ac": accent,
    "--act": readable(accent, panel),
    "--on": onColor(accent),
    "--acs": a(accent, dark ? 0.12 : 0.18),
    "--acl": a(accent, 0.5),
    "--acf": a(accent, 0.38),
    "--glow": colors.glow ? `0 0 ${colors.glow * 0.4}px ${a(accent, colors.glow / 130)}` : "none",
    "--panel": a(panel, colors.opacity / 100),
    "--solid": panel,
    "--raised": tinycolor.mix(panel, ink, 9).toHexString(),
    "--row": a(ink, 0.05),
    "--rowh": a(ink, 0.1),
    "--line": a(ink, 0.13),
    "--line2": a(ink, 0.26),
    "--track": a(ink, 0.17),
    "--text": dark ? "#F4F4F6" : "#101014",
    "--muted": dark ? "#B9B9C4" : "#45454F",
    "--font": `"${family}", "Roboto", sans-serif`,
    "--fs": String(text.size / 100),
    "--ls": `${text.spacing}px`,
    "--rg": String(rows),
    "--fw": text.bold ? "600" : "500",
    "--fst": text.slanted ? "italic" : "normal",
    "--shadow": shape.shadow ? `drop-shadow(0 6px ${shape.shadow * 0.3}px rgba(0,0,0,${shape.shadow / 125}))` : "none",
    "--bw": `${shape.border}px`,
    "--unsk": shape.upright && shape.skewX ? `skewX(${-shape.skewX}deg)` : "none",
    "--spd": `${(motion.less ? 0.01 : 1) / motion.speed}s`,
  };
  for (const [k, v] of Object.entries(st)) {
    vars[`--${k}`] = v;
    vars[`--${k}t`] = readable(v, panel);
    vars[`--${k}s`] = a(v, 0.13);
    vars[`--${k}l`] = a(v, 0.5);
  }
  return vars;
};

export const statusColor = (cfg: ThemeConfig, type?: string): string => {
  const c2 = { ...cfg.colors, ...BLIND[cfg.colors.blind] };
  if (type === "success") return c2.ok;
  if (type === "warning") return c2.warn;
  if (type === "error") return c2.bad;
  return cfg.colors.accent;
};
