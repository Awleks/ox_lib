import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_THEME } from "@mantine/core";
import { useNuiEvent } from "../hooks/useNuiEvent";
import { fetchNui } from "../utils/fetchNui";
import { isEnvBrowser } from "../utils/misc";
import { useConfig } from "../providers/ConfigProvider";
import {
  clean, cleanServer, cornerVars, DEFAULT, Place, PlaceId, ServerTheme, STYLE_INFO, themeVars,
  ThemeConfig, withLocks,
} from "./config";
import { targetLook } from "../features/target";
import { CALM, GameState, liveClasses, profileOf, withLive } from "./live";

export interface SavedTheme {
  name: string;
  theme: ThemeConfig;
}
interface Stored {
  theme: ThemeConfig | null;
  saved: SavedTheme[];
}

interface SkinValue {
  /** What is on screen now. */
  cfg: ThemeConfig;
  /** What the player picked, before rules and live effects. */
  base: ThemeConfig;
  /** The player's own theme, before the server's locks. Change this one. */
  mine: ThemeConfig;
  game: GameState;
  setGame: (g: Partial<GameState>) => void;
  setBase: (t: ThemeConfig | null) => void;
  saved: SavedTheme[];
  setSaved: (s: SavedTheme[]) => void;
  history: ThemeConfig[];
  server: ServerTheme;
  setServer: (s: ServerTheme) => Promise<boolean>;
  admin: boolean;
  /** Our ox_target is on this server. */
  hasTarget: boolean;
}

const Ctx = createContext<SkinValue | null>(null);
export const useSkin = () => useContext(Ctx) as SkinValue;

const KEY = "ox_lib:theme";
const read = (key: string): any => {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
};
const readStored = (raw: any): Stored => ({
  theme: raw?.theme ? clean(raw.theme) : null,
  saved: (Array.isArray(raw?.saved) ? raw.saved : [])
    .slice(0, 30)
    .map((s: any) => ({ name: String(s?.name ?? "Theme").slice(0, 32), theme: clean(s?.theme) })),
});

const SkinProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const browser = isEnvBrowser();
  const { config } = useConfig();
  const [stored, setStored] = useState<Stored>(() => readStored(browser ? read(KEY) : null));
  const [ownServer, setOwnServer] = useState<ServerTheme | null>(() => {
    const raw = browser && read(KEY + ":server");
    return raw ? cleanServer(raw) : null;
  });
  const [admin, setAdmin] = useState(browser);
  const [hasTarget, setHasTarget] = useState(browser);
  /** The saved theme has arrived. Before that the default would flash by. */
  const [ready, setReady] = useState(false);
  const [groups, setGroups] = useState<string[]>([]);
  const [game, setGameState] = useState<GameState>(CALM);
  const [history, setHistory] = useState<ThemeConfig[]>([]);

  // Servers that already set ox:primaryColor keep that colour until they pick a server theme.
  const server = useMemo(() => {
    if (ownServer) return ownServer;
    const old = DEFAULT_THEME.colors[config.primaryColor as string]?.[config.primaryShade];
    const theme = old ? clean({ ...DEFAULT, colors: { ...DEFAULT.colors, accent: old } }) : DEFAULT;
    const s = cleanServer({ theme, name: "ox_lib default" });
    // In the browser everything is open, so you can try it all.
    return browser ? { ...s, locks: { ...s.locks, skill: false } } : s;
  }, [ownServer, config, browser]);

  const mine = useMemo(
    () => stored.theme ?? server.groups.find((g) => groups.includes(g.group))?.theme ?? server.theme,
    [stored.theme, server, groups],
  );
  const base = useMemo(() => withLocks(mine, server, groups), [mine, server, groups]);
  const cfg = useMemo(() => withLive(base, game), [base, game]);

  useNuiEvent("loadTheme", (d: { player?: string; server?: string; admin?: boolean; target?: boolean; groups?: string[] }) => {
    const parse = (s?: string) => {
      try {
        return s ? JSON.parse(s) : null;
      } catch {
        return null;
      }
    };
    if (d.player !== undefined) {
      setStored(readStored(parse(d.player)));
      setReady(true);
    }
    if (d.server !== undefined) {
      const raw = parse(d.server);
      setOwnServer(raw ? cleanServer(raw) : null);
    }
    if (d.admin !== undefined) setAdmin(d.admin);
    if (d.target !== undefined) setHasTarget(d.target);
    if (Array.isArray(d.groups)) setGroups(d.groups);
  });
  const setGame = useCallback((g: Partial<GameState>) => setGameState((old) => ({ ...old, ...g })), []);
  useNuiEvent("themeState", setGame);
  useEffect(() => {
    if (!browser) fetchNui("themeReady");
  }, [browser]);

  // Tell the game what to watch, so unused effects cost nothing.
  const needs = JSON.stringify([
    ...Object.entries(base.live).filter(([, on]) => on).map(([k]) => k),
    ...base.rules.map((r) => r.when),
    ...(base.layout.car || base.layout.boat ? ["vehicle"] : []),
  ]);
  useEffect(() => {
    if (browser) return;
    fetchNui("themeNeeds", JSON.parse(needs));
    setGameState(CALM);
  }, [needs, browser]);

  const timer = useRef(0);
  const save = (next: Stored) => {
    setStored(next);
    clearTimeout(timer.current);
    // Sliders change many times a second; write once they rest.
    timer.current = window.setTimeout(() => {
      const json = JSON.stringify(next);
      if (browser) localStorage.setItem(KEY, json);
      else fetchNui("themeSave", json);
    }, 400);
  };

  const lastStep = useRef(0);
  const setBase = (theme: ThemeConfig | null) => {
    if (Date.now() - lastStep.current > 800) setHistory((h) => [mine, ...h].slice(0, 12));
    lastStep.current = Date.now();
    save({ ...stored, theme });
  };

  const setServer = async (s: ServerTheme) => {
    if (browser) localStorage.setItem(KEY + ":server", JSON.stringify(s));
    else if (!(await fetchNui<boolean>("themeSaveServer", JSON.stringify(s)))) return false;
    setOwnServer(s);
    return true;
  };

  const vars = useMemo(() => skinVars(cfg), [cfg]);
  // On the page root too, because dropdowns and hover cards open outside the stage.
  useLayoutEffect(() => {
    for (const [k, v] of Object.entries(vars)) document.documentElement.style.setProperty(k, v);
  }, [vars]);

  // ox_target draws itself, so tell it how it looks each time that changes.
  const target = useMemo(() => JSON.stringify(targetLook(cfg)), [cfg]);
  useEffect(() => {
    if (!browser && ready) fetchNui("themeTarget", JSON.parse(target));
  }, [target, browser, ready]);

  const [glitch, setGlitch] = useState(false);
  useEffect(() => {
    if (!game.hits || !cfg.live.glitch) return;
    setGlitch(true);
    const t = setTimeout(() => setGlitch(false), 380);
    return () => clearTimeout(t);
  }, [game.hits]);

  const sway = cfg.live.sway ? { transform: `translate(${game.lookX * -14}px,${game.lookY * -10}px)` } : undefined;

  return (
    <Ctx.Provider
      value={{
        cfg, base, mine, game, setGame, setBase, history, server, setServer, admin, hasTarget,
        saved: stored.saved,
        setSaved: (saved) => save({ ...stored, saved }),
      }}
    >
      <div className={`ox-stage ${liveClasses(cfg, game)} ${glitch ? "lv-glitch" : ""}`} style={sway}>
        {children}
      </div>
    </Ctx.Provider>
  );
};

export const skinVars = (cfg: ThemeConfig) => ({
  ...themeVars(cfg),
  ...cornerVars(cfg.shape.corners ?? STYLE_INFO[cfg.parts.panel].corners, cfg.shape.border),
});

/** Shows its children in another theme, for previews. */
export const Skin: React.FC<{ cfg: ThemeConfig; className?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({
  cfg, className, style, children,
}) => {
  const parent = useSkin();
  const vars = useMemo(() => skinVars(cfg), [cfg]);
  const value = useMemo(() => ({ ...parent, cfg }), [parent, cfg]);
  return (
    <Ctx.Provider value={value}>
      <div className={`ox-skin ${className ?? ""}`} style={{ ...(vars as React.CSSProperties), ...style }}>
        {children}
      </div>
    </Ctx.Provider>
  );
};

/** Where the player dragged a part, for walking, driving or sailing. Undefined while it is in its normal spot. */
export const usePlace = (part: PlaceId): React.CSSProperties | undefined => {
  const { cfg, game } = useSkin();
  const p = cfg.layout[profileOf(game)]?.[part] ?? cfg.layout.foot?.[part];
  return p && placeStyle(p);
};

export const placeStyle = (p: Place): React.CSSProperties => ({
  transform: `translate(${p.x * 100}vw,${p.y * 100}vh) scale(${p.scale / 100}) skewX(${p.skew}deg)`,
  opacity: p.opacity / 100,
});

export default SkinProvider;
