import type { ThemeConfig } from "./config";

let ctx: AudioContext | undefined;
const TONES = {
  soft: { type: "sine", hz: 660, ms: 90 },
  click: { type: "square", hz: 1400, ms: 25 },
  deep: { type: "sine", hz: 170, ms: 140 },
} as const;

export const playSound = (cfg: ThemeConfig["sound"], pitch = 1) => {
  if (cfg.set === "none" || !cfg.volume) return;
  const t = TONES[cfg.set];
  ctx ??= new AudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const end = ctx.currentTime + t.ms / 1000;
  osc.type = t.type;
  osc.frequency.value = t.hz * pitch;
  gain.gain.setValueAtTime((cfg.volume / 100) * 0.15, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(end);
};
