import tinycolor from "tinycolor2";
import { applyStyle, PROFILES, readable, ThemeConfig } from "./config";

/** What the game tells the UI. The Lua side only sends the parts a theme uses. */
export interface GameState {
  vehicle: "none" | "car" | "boat";
  carColor: string;
  speed: number;
  fuel: number;
  health: number;
  hour: number;
  aiming: boolean;
  indoors: boolean;
  radio: boolean;
  zone: string;
  hits: number;
  lookX: number;
  lookY: number;
}

export const CALM: GameState = {
  vehicle: "none", carColor: "", speed: 0, fuel: 100, health: 100, hour: 12, aiming: false, indoors: false,
  radio: false, zone: "", hits: 0, lookX: 0, lookY: 0,
};

export const LOW_HEALTH = 25;
const isNight = (h: number) => h >= 21 || h < 6;

const holds = (when: ThemeConfig["rules"][number]["when"], g: GameState) =>
  when === "car" ? g.vehicle === "car"
  : when === "boat" ? g.vehicle === "boat"
  : when === "night" ? isNight(g.hour)
  : when === "aiming" ? g.aiming
  : when === "indoors" ? g.indoors
  : g.health <= LOW_HEALTH;

const zoneColor = (zone: string) => {
  let h = 0;
  for (const ch of zone) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return tinycolor({ h, s: 0.85, l: 0.65 }).toHexString();
};

/** The theme as it should look right now: rules first, then the effects that change colour or shape. */
export const withLive = (cfg: ThemeConfig, g: GameState): ThemeConfig => {
  const rule = cfg.rules.find((r) => holds(r.when, g));
  let out = rule ? applyStyle(cfg, rule.style, rule.accent) : cfg;
  const { live } = cfg;
  let accent = out.colors.accent;
  if (live.area && g.zone) accent = zoneColor(g.zone);
  if (live.matchCar && g.vehicle !== "none" && tinycolor(g.carColor).isValid()) 
    accent = readable(g.carColor, cfg.colors.panel, 3); // a black car would hide everything
  if (live.daynight && isNight(g.hour)) accent = tinycolor.mix(accent, "#FF9A3D", 30).toHexString();
  if (live.fuel && g.vehicle !== "none" && g.fuel < 40)
    accent = tinycolor(accent).desaturate((1 - g.fuel / 40) * 90).toHexString();
  if (accent !== out.colors.accent) out = { ...out, colors: { ...out.colors, accent } };
  if (live.lean && g.vehicle !== "none" && g.speed > 5) {
    const skewX = Math.max(-25, Math.round(out.shape.skewX - Math.min(16, g.speed / 11)));
    out = { ...out, shape: { ...out.shape, skewX } };
  }
  return out;
};

export const liveClasses = (cfg: ThemeConfig, g: GameState): string => {
  const { live } = cfg;
  return [
    live.pulse && g.health <= LOW_HEALTH && "lv-pulse",
    live.music && g.radio && "lv-beat",
    live.aim && g.aiming && "lv-aim",
    live.idle && "lv-idle",
    live.signal && g.indoors && "lv-signal",
    live.daynight && isNight(g.hour) && "lv-night",
  ]
    .filter(Boolean)
    .join(" ");
};

export const profileOf = (g: GameState): (typeof PROFILES)[number] => (g.vehicle === "none" ? "foot" : g.vehicle);
