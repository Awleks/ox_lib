import React, { useEffect, useState } from "react";
import { applyStyle, clean, DEFAULT, OptionPart, OPTIONS, STYLE_INFO, STYLES } from "../../skin/config";
import { Btn } from "../../skin/kit";
import { Skin, useSkin } from "../../skin/SkinProvider";
import { setClipboard } from "../../utils/setClipboard";
import { Fit, MenuCard, OPTION_INFO, optionName, OptionSample, SAMPLE_SIZE } from "../picker/samples";
import LibIcon from "../../components/LibIcon";
import { playOption, stopAll } from "./play";
import "./gallery.css";

const KEY = "ox_lib:dropped";
const PARTS = Object.keys(OPTIONS) as OptionPart[];
type Tab = OptionPart | "style";

/** Styles have no number, so they use their place in the list. */
const listOf = (tab: Tab) => (tab === "style" ? STYLES.map((_, i) => i + 1) : OPTIONS[tab]);
const nameOf = (tab: Tab, n: number) => (tab === "style" ? STYLE_INFO[STYLES[n - 1]].name : optionName(tab, n));
const idOf = (tab: Tab, n: number) => (tab === "style" ? nameOf(tab, n) : OPTION_INFO[tab].letter + n);
const ALL_IDS = [...PARTS, "style" as const].flatMap((t) => listOf(t).map((n) => idOf(t, n)));

/** Browser only: every look as a card you can play and mark. */
const Gallery: React.FC<{ onPicker: () => void }> = ({ onPicker }) => {
  const { mine, setBase, cfg } = useSkin();
  const [open, setOpen] = useState(true);
  const [tab, setTab] = useState<Tab>("notify");
  const [n, setN] = useState(0);
  const [copied, setCopied] = useState(false);
  const [dropped, setDropped] = useState<string[]>(() => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(v) ? v.filter((id) => ALL_IDS.includes(id)) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(dropped));
    setCopied(false);
  }, [dropped]);

  const drop = (id: string) => setDropped((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));

  const play = (at: number) => {
    setN(at);
    setOpen(false);
    setBase(tab === "style" ? applyStyle(mine, STYLES[at - 1]) : { ...mine, parts: { ...mine.parts, [tab]: at } });
    playOption(tab, at);
  };

  const near = (by: number) => {
    const list = listOf(tab);
    return list[(list.indexOf(n) + by + list.length) % list.length];
  };

  const look = clean({ ...DEFAULT, colors: { ...DEFAULT.colors, accent: cfg.colors.accent } });
  const mark = (id: string) => (
    <button type="button" className={`gl-bad ${dropped.includes(id) ? "on" : ""}`} aria-pressed={dropped.includes(id)} onClick={() => drop(id)}>
      <LibIcon icon="thumbs-down" /> {dropped.includes(id) ? "Dropped" : "Drop it"}
    </button>
  );

  if (!open)
    return (
      <Skin cfg={look} className="gl-dock">
        {n > 0 && (
          <>
            <button type="button" className="gl-ic" aria-label="Previous option" onClick={() => play(near(-1))}><LibIcon icon="chevron-left" /></button>
            <span className="gl-now"><b>{idOf(tab, n)}</b> {tab !== "style" && nameOf(tab, n)}</span>
            <button type="button" className="gl-ic" aria-label="Next option" onClick={() => play(near(1))}><LibIcon icon="chevron-right" /></button>
            <Btn onClick={() => play(n)}>Play again</Btn>
            {mark(idOf(tab, n))}
          </>
        )}
        <Btn kind="main" onClick={() => { stopAll(); setOpen(true); }}>All options</Btn>
        <Btn onClick={() => { stopAll(); onPicker(); }}>Theme picker</Btn>
      </Skin>
    );

  return (
    <Skin cfg={look} className="gl">
      <div className="gl-top">
        <h1>Pick what you like</h1>
        <div className="gl-tabs" role="tablist">
          {[...PARTS, "style" as const].map((t) => (
            <button key={t} type="button" role="tab" aria-selected={t === tab} className={t === tab ? "on" : ""} onClick={() => setTab(t)}>
              {t === "style" ? "Menu styles" : OPTION_INFO[t].title} <small>{listOf(t).length}</small>
            </button>
          ))}
        </div>
        <button type="button" className="gl-ic" aria-label="Hide the options" onClick={() => setOpen(false)}><LibIcon icon="xmark" /></button>
      </div>
      <div className={`gl-grid gl-${tab}`} key={tab}>
        {listOf(tab).map((at) => {
          const id = idOf(tab, at);
          return (
            <div key={id} className={`gl-card ${dropped.includes(id) ? "gone" : ""}`}>
              <div className="gl-view">
                {tab === "style" ? (
                  <MenuCard cfg={applyStyle(DEFAULT, STYLES[at - 1])} />
                ) : (
                  <Fit w={SAMPLE_SIZE[tab][0]} h={SAMPLE_SIZE[tab][1]}><OptionSample part={tab} n={at} two /></Fit>
                )}
                <button type="button" aria-label={`Play ${id} ${nameOf(tab, at)}`} onClick={() => play(at)} />
              </div>
              <div className="gl-foot">
                <span>{tab !== "style" && <b>{id}</b>} {nameOf(tab, at)}</span>
                {mark(id)}
              </div>
            </div>
          );
        })}
      </div>
      <div className="gl-bar">
        <span>{dropped.length ? `Dropped: ${dropped.join(", ")}` : "Click a card to play it for real. Drop the ones you hate, then copy the list and send it to me."}</span>
        {dropped.length > 0 && <Btn onClick={() => { setClipboard(`Drop these: ${dropped.join(", ")}`); setCopied(true); }}>{copied ? "Copied" : "Copy list"}</Btn>}
        <Btn kind="main" onClick={() => { setOpen(false); onPicker(); }}>Theme picker</Btn>
      </div>
    </Skin>
  );
};

export default Gallery;
