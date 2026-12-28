import React, { useLayoutEffect, useRef } from "react";
import { icon as faIcon } from "@fortawesome/fontawesome-svg-core";
import type { IconName } from "@fortawesome/fontawesome-svg-core";
import { FONTS, ThemeConfig, themeVars } from "../../skin/config";
import { shapeTransform } from "../../skin/kit";
import { fontScale, holdRow, LISTS, makeEye, makeList, pointerSvg, rowsOf, TargetRow, tokens } from "./looks";
// looks.js and looks.css are exact copies from ox_target (web/js/looks.js, web/looks.css). Change them there.
import "./looks.css";

/** Everything ox_target needs to draw itself. The font files have other names there than here. */
export const targetLook = (cfg: ThemeConfig, here = false) => {
  const { list, eye, pointer, keys, follow } = cfg.target;
  const own = LISTS[list];
  const font = follow ? FONTS[cfg.text.font] : Object.values(FONTS).find(([name]) => name === own.font)!;
  const vars = tokens(own);
  const theme = themeVars(cfg);
  if (follow) {
    for (const k of Object.keys(vars)) if (k in theme) vars[k] = theme[k];
    const corner = cfg.shape.corners?.[0];
    if (corner) vars["--tg-r"] = `${corner.k === "round" ? corner.s : 0}px`;
    vars["--tg-skew"] = shapeTransform(cfg) ?? "none";
    vars["--tg-unsk"] = theme["--unsk"];
  }
  // Text size is there to help people read, so it always counts.
  vars["--fs"] = theme["--fs"];
  vars["--font"] = `"${font[here ? 1 : 0]}", "Roboto", sans-serif`;
  vars["--tg-fk"] = String(fontScale(font[0]));
  return { list, eye, pointer, keys, accent: vars["--ac"], vars };
};

const DEMO: TargetRow[] = [
  { label: "Toggle front driver door", icon: "car-side" },
  { label: "Give keys", icon: "key" },
  { label: "Search the trunk", icon: "magnifying-glass", hold: 1000 },
];
const icon = (row: TargetRow) => faIcon({ prefix: "fas", iconName: row.icon as IconName }).node[0];

/** Eye and list side by side, the way they stand on the screen, with a hold that is half way. */
export const TargetPreview: React.FC<{ cfg: ThemeConfig }> = ({ cfg }) => {
  const ref = useRef<HTMLDivElement>(null);
  const look = targetLook(cfg, true);
  const { list, eye, keys, vars } = look;
  useLayoutEffect(() => {
    const el = makeList({ look: list, rows: DEMO, keys, icon });
    const found = makeEye(eye);
    found.classList.add("on");
    for (const x of [el, found]) x.classList.add("still");
    for (const x of [rowsOf(el)[2], found]) holdRow(x, 1000, 550);
    ref.current!.replaceChildren(found, el);
  }, [list, eye, keys]);
  return <div ref={ref} className="tg-demo" style={vars as React.CSSProperties} />;
};

export const PointerPreview: React.FC<{ cfg: ThemeConfig }> = ({ cfg }) => (
  <div className="tg-pointer" dangerouslySetInnerHTML={{ __html: pointerSvg(cfg.target.pointer, targetLook(cfg).accent, 42) }} />
);
