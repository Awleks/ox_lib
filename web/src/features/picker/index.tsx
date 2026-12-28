import React, { useEffect, useRef, useState } from "react";
import { useNuiEvent } from "../../hooks/useNuiEvent";
import { fetchNui } from "../../utils/fetchNui";
import { clean, DEFAULT } from "../../skin/config";
import { Btn } from "../../skin/kit";
import { Skin, useSkin } from "../../skin/SkinProvider";
import LibIcon from "../../components/LibIcon";
import { ColourPage, LayoutPage, LivePage, MixPage, SavedPage, ServerPage, ShapePage, StylesPage, TargetPage } from "./pages";
import "./picker.css";

const PAGES = [
  ["Styles", "swatchbook", "Pick a look for all menus. You can change every part of it after.", StylesPage],
  ["Mix and match", "shuffle", "Take each part from a different style.", MixPage],
  ["Shape", "draw-polygon", "Skew it, turn it, cut the corners.", ShapePage],
  ["Colours and text", "palette", "Colours, fonts, movement and sound.", ColourPage],
  ["Layout", "up-down-left-right", "Drag the parts to where you want them.", LayoutPage],
  ["Target", "crosshairs", "The list, the eye and the mouse pointer you use to target things.", TargetPage],
  ["Live effects", "bolt", "Let the menus react to what happens in the game.", LivePage],
  ["Saved themes", "bookmark", "Keep your themes and take them to any server with a code.", SavedPage],
  ["Server theme", "server", "Pick the main theme for the whole server.", ServerPage],
] as const;
const TARGET = 5;
const SERVER = 8;

const ThemePicker: React.FC = () => {
  const { history, setBase, admin, hasTarget, cfg } = useSkin();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  const close = () => {
    setOpen(false);
    fetchNui("closeTheme");
  };

  useNuiEvent("openTheme", (at: unknown) => {
    setPage(at === "target" ? TARGET : 0);
    setOpen(true);
  });
  useNuiEvent("closeTheme", () => setOpen(false));

  useEffect(() => {
    if (!open) return;
    box.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  if (!open) return null;

  // The picker keeps its own plain look, so a wild theme can never make it unusable.
  const look = clean({ ...DEFAULT, colors: { ...DEFAULT.colors, accent: cfg.colors.accent, opacity: 100 } });
  const [title, , note, Page] = PAGES[page === 7 && !admin ? 0 : page];

  const nav = (i: number) => (
    <button key={i} type="button" aria-current={i === page ? "page" : undefined} className={i === page ? "on" : ""} onClick={() => setPage(i)}>
      <LibIcon icon={PAGES[i][1]} fixedWidth /> {PAGES[i][0]}
    </button>
  );

  return (
    <Skin cfg={look} className="pk-back">
      <div className="pk" role="dialog" aria-modal="true" aria-label="Theme picker" tabIndex={-1} ref={box}>
        <nav className="pk-nav">
          <h1>Themes</h1>
          {[0, 1, 2, 3, 4, 5, 6, 7].filter((i) => i !== TARGET || hasTarget).map(nav)}
          {admin && <><h2>Only for admins</h2>{nav(SERVER)}</>}
        </nav>
        <main>
          <header>
            <div><h2>{title}</h2><p>{note}</p></div>
            <Btn disabled={!history.length} onClick={() => setBase(history[0])}><LibIcon icon="arrow-rotate-left" /> Undo</Btn>
          </header>
          <Page key={title} />
        </main>
      </div>
    </Skin>
  );
};

export default ThemePicker;
