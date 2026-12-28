// Every list, eye and mouse pointer. Plain DOM with no imports, because our ox_lib keeps an exact copy
// for the preview in its theme picker. Change it here, then run: node dev/test.mjs --copy
const INK = "#0A090E";

const list = (name, accent, font, radius) => ({ name, accent, font, radius });

/** The numbers match the design boards. Accent, font and radius are used while a list does not follow the ox_lib theme. */
export const LISTS = {
  1: list("Hexagons", "#35E4FF", "Geist", 10),
  2: list("Slanted slabs", "#C2FF3D", "Barlow Condensed", 0),
  3: list("Corner marks", "#3DE6A0", "Space Grotesk", 0),
  4: list("Loose pills", "#FF6BA6", "Outfit", 20),
  5: list("Cut corners", "#FFB938", "Chakra Petch", 0),
  6: list("Branch", "#B47CFF", "Outfit", 20),
  7: list("Icon strip", "#FF6BA6", "Sora", 12),
  8: list("Thin lines", "#C2FF3D", "JetBrains Mono", 5),
  9: list("Glass", "#B47CFF", "Nunito", 16),
  10: list("Split blocks", "#FF4A3D", "Barlow Condensed", 0),
  11: list("Key box, gold fade", "#FFCB2D", "Geist", 10),
  12: list("Glow from below", "#B44DFF", "Outfit", 5),
  13: list("Race numbers", "#1FF29A", "Chakra Petch", 0),
  14: list("Diamonds", "#3BC9FF", "Geist", 8),
  15: list("Line under it", "#FF5FB0", "Geist", 6),
  16: list("Only the picked one opens", "#FF4058", "Geist", 10),
};

export const EYES = {
  1: "Open eye", 2: "Ring and dot", 3: "Hexagon", 4: "Corner marks", 5: "Crosshair", 6: "Dot", 7: "Diamond",
  8: "Slanted brackets", 9: "Hold ring", 10: "Three arcs", 11: "Arrows inward", 12: "Plus",
};

export const POINTERS = {
  1: "Round arrow", 2: "Sharp arrow", 3: "Two-tone arrow", 4: "Ring and dot", 5: "Hexagon", 6: "Hand",
};

export const FONTS = [
  "Geist", "Barlow Condensed", "Chakra Petch", "Outfit", "Oxanium", "Space Grotesk", "Nunito", "JetBrains Mono",
  "Saira Condensed", "Archivo", "Sora", "Share Tech Mono",
];

const rgba = (hex, alpha) => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(",")},${alpha})`;

/** Narrow fonts look small at the same size. */
export const fontScale = (font) => (/Condensed/.test(font) ? 1.26 : 1);

/** The colours and sizes a list needs, on the dark box. Our ox_lib sends its own values with the same names. */
export const tokens = ({ accent, font, radius = 10, skewX = 0 }) => ({
  "--ac": accent, "--act": accent, "--on": INK,
  "--acs": rgba(accent, 0.12), "--acl": rgba(accent, 0.5), "--acf": rgba(accent, 0.38),
  "--panel": rgba(INK, 0.94), "--solid": INK, "--line": "rgba(255,255,255,.13)", "--line2": "rgba(255,255,255,.26)",
  "--track": "rgba(255,255,255,.17)", "--text": "#F4F4F6", "--muted": "#B9B9C4",
  "--font": `"${font}", sans-serif`, "--fs": "1", "--rg": "1", "--ls": "0px", "--fw": "600", "--fst": "normal", "--shadow": "none",
  "--tg-fk": String(fontScale(font)), "--tg-r": `${radius}px`, "--tg-skew": `skewX(${skewX}deg)`, "--tg-unsk": "none",
});

const div = (className, ...children) => {
  const el = document.createElement("div");
  el.className = className;
  el.append(...children);
  return el;
};

/** Scripts may put HTML in a label. Only its words are kept: a player name in it can then never run code. */
const plain = (label) => {
  const t = document.createElement("template");
  t.innerHTML = String(label ?? "");
  return t.content.textContent;
};

/**
 * rows: { label, icon, iconColor, hold } with hold in milliseconds.
 * icon(row) makes the picture for a row, because the game page and ox_lib load icons in different ways.
 */
export function makeList({ look, rows, picked = 0, keys = true, holdText = "Hold", icon }) {
  const el = div("tg");
  el.dataset.look = look;

  // The branch bends around the eye, and gets flatter when there are many rows.
  const pitch = 43;
  const mid = (rows.length - 1) / 2;
  const R = Math.max(92, (mid * pitch) / 0.8);
  const bend = (dy) => 26 - R + Math.sqrt(R * R - dy * dy);
  if (look === 6 && rows.length > 1) {
    const h = rows.length * pitch - 7;
    const x = bend(mid * pitch).toFixed(2);
    const d = `M${x} 18A${R} ${R} 0 0 1 ${x} ${h - 18}`;
    el.insertAdjacentHTML("beforeend", `<svg class="tg-line" viewBox="0 0 200 ${h}" style="height:calc(${h}*var(--tg-u))"><path d="${d}"/></svg>`);
  }

  rows.forEach((row, i) => {
    const label = document.createElement("span");
    label.className = "tg-lb";
    label.textContent = plain(row.label);
    const pic = div("tg-ic", icon(row));
    if (row.iconColor) pic.style.setProperty("--tg-ico", row.iconColor);
    const r = div(`tg-r${row.hold ? " hold" : ""}`, div("tg-bg"), div("tg-fill", document.createElement("b")));
    const number = i < 9 ? String(i + 1) : "";
    if (keys) r.append(div("tg-n", number));
    r.append(pic, label);
    if (row.hold) r.append(div("tg-hd", holdText));
    if (look === 6) r.style.setProperty("--tg-bx", (bend((i - mid) * pitch) - 17).toFixed(2));
    el.append(r);
  });
  if (!keys) el.classList.add("nokeys");
  pickRow(el, picked);
  return el;
}

export const rowsOf = (el) => [...el.querySelectorAll(".tg-r")];
export const pickRow = (el, i) => rowsOf(el).forEach((r, n) => r.classList.toggle("on", n === i));

/** Starts the hold bar. `done` is how many milliseconds were already held, for when the list is drawn again. */
export function holdRow(row, ms, done = 0) {
  row.style.setProperty("--tg-ms", `${ms}ms`);
  row.style.setProperty("--tg-at", `${-done}ms`);
  row.classList.add("holding");
}

const arc = (r, a, b) => {
  const at = (t) => `${(r * Math.sin((t * Math.PI) / 180)).toFixed(2)} ${(-r * Math.cos((t * Math.PI) / 180)).toFixed(2)}`;
  return `M${at(a)}A${r} ${r} 0 0 1 ${at(b)}`;
};
const hex = (r) => [0, 1, 2, 3, 4, 5].map((i) => [r * Math.sin((i * Math.PI) / 3), -r * Math.cos((i * Math.PI) / 3)].map((v) => v.toFixed(2)).join()).join(" ");
const dot = (r) => `<circle class="e-dot" r="${r}"/>`;
const EYE = "M288 32c-80.8 0-145.5 36.8-192.6 80.6C48.6 156 17.3 208 2.5 243.7c-3.3 7.9-3.3 16.7 0 24.6C17.3 304 48.6 356 95.4 399.4C142.5 443.2 207.2 480 288 480s145.5-36.8 192.6-80.6c46.8-43.5 78.1-95.4 93-131.1c3.3-7.9 3.3-16.7 0-24.6c-14.9-35.7-46.2-87.7-93-131.1C433.5 68.8 368.8 32 288 32zM144 256a144 144 0 1 1 288 0 144 144 0 1 1 -288 0zm144-64c0 35.3-28.7 64-64 64c-7.1 0-13.9-1.2-20.3-3.3c-5.5-1.8-11.9 1.6-11.7 7.4c.3 6.9 1.3 13.8 3.2 20.7c13.7 51.2 66.4 81.6 117.6 67.9s81.6-66.4 67.9-117.6c-11.1-41.5-47.8-69.4-88.6-71.1c-5.8-.2-9.2 6.1-7.4 11.7c2.1 6.4 3.3 13.2 3.3 20.3z";

// Drawn as "found something". looks.css moves the pieces apart while it is still looking.
const EYE_ART = {
  1: `<circle class="e-back" r="21"/><g class="e-shut"><path d="M-10 -1Q0 7 10 -1M-6 3L-8 6.5M0 5V9M6 3L8 6.5"/></g><g class="e-open"><path class="e-full" transform="translate(-11 -9.78) scale(.0382)" d="${EYE}"/></g>`,
  2: `<circle class="e-grow" r="16"/>${dot(6)}`,
  3: `<polygon class="e-grow e-back" points="${hex(19)}"/><polygon class="e-dot" points="${hex(8)}"/>`,
  4: `<path style="--mx:-7px;--my:-7px" d="M-12 -4V-12H-4"/><path style="--mx:7px;--my:-7px" d="M4 -12H12V-4"/><path style="--mx:7px;--my:7px" d="M12 4V12H4"/><path style="--mx:-7px;--my:7px" d="M-4 12H-12V4"/>${dot(4)}`,
  5: `<circle class="e-snap" r="10"/><path d="M9.9 -9.9L16.3 -16.3M9.9 9.9L16.3 16.3M-9.9 9.9L-16.3 16.3M-9.9 -9.9L-16.3 -16.3"/>${dot(4)}`,
  6: `<circle class="e-glow" r="15"/>${dot(8)}`,
  7: `<path class="e-grow e-back" d="M0 -19L19 0L0 19L-19 0Z"/><path class="e-dot" d="M0 -9L9 0L0 9L-9 0Z"/>`,
  8: `<path style="--mx:-5px" d="M-8 15L-16 15L-6 -15H1"/><path style="--mx:5px" d="M8 -15L16 -15L6 15H-1"/>${dot(4.5)}`,
  9: `<circle class="e-track" r="16"/>${dot(5)}`,
  10: `<path class="e-turn" d="${arc(17, -45, 45)}${arc(17, 75, 165)}${arc(17, 195, 285)}"/>${dot(5)}`,
  11: `<path style="--mx:-7px" d="M-18 -8L-10 0L-18 8"/><path style="--mx:7px" d="M18 -8L10 0L18 8"/>${dot(5)}`,
  12: [0, 90, 180, 270].map((t) => `<g transform="rotate(${t})"><path class="e-arm" d="M0 -3V-18"/></g>`).join(""),
};

export function makeEye(n) {
  const el = div("tg-eye");
  el.dataset.eye = n;
  // The ring that fills while a row is held. Only the hold ring shows it.
  el.innerHTML = `<svg viewBox="-30 -30 60 60">${EYE_ART[n]}<circle class="e-hold" r="16" pathLength="100" transform="rotate(-90)"/></svg>`;
  return el;
}

const HAND = "M128 40c0-22.1 17.9-40 40-40s40 17.9 40 40l0 148.2c8.5-7.6 19.7-12.2 32-12.2c20.6 0 38.2 13 45 31.2c8.8-9.3 21.2-15.2 35-15.2c25.3 0 46 19.5 47.9 44.3c8.5-7.7 19.8-12.3 32.1-12.3c26.5 0 48 21.5 48 48l0 48 0 16 0 48c0 70.7-57.3 128-128 128l-16 0-64 0-.1 0-5.2 0c-5 0-9.9-.3-14.7-1c-55.3-5.6-106.2-34-140-79L8 336c-13.3-17.7-9.7-42.7 8-56s42.7-9.7 56 8l56 74.7L128 40z";
const arrow = (d, join) => `<path d="${d}" fill="#fff" stroke="${INK}" stroke-width="1.6" stroke-linejoin="${join}"/>`;
const hexAt = (r) => hex(r).split(" ").map((p) => p.split(",").map((v) => (+v + 12).toFixed(2)).join()).join(" ");
// Each one has the spot that clicks, inside a box of 24.
const POINTER_ART = {
  1: [4, 3, () => arrow("M4 3L20 10.5L12.8 13L10 20Z", "round")],
  2: [4, 2, () => arrow("M4 2L18 16H11L6.5 21Z", "miter")],
  3: [4, 2, (ac) => arrow("M4 2L20 9.5L12 12L9.5 20Z", "miter") + `<path d="M4 2L12 12L9.5 20Z" fill="${ac}"/>`],
  4: [12, 12, (ac) => `<circle cx="12" cy="12" r="9" fill="${INK}" fill-opacity=".35" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="${ac}"/>`],
  5: [12, 12, (ac) => `<polygon points="${hexAt(10)}" fill="${INK}" fill-opacity=".5" stroke="#fff" stroke-width="2"/><polygon points="${hexAt(4)}" fill="${ac}"/>`],
  6: [9.7, 2, () => `<path transform="translate(2.5 1) scale(.043)" d="${HAND}" fill="#fff" stroke="${INK}" stroke-width="36"/>`],
};

export const pointerSvg = (n, accent, size = 28) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24">${POINTER_ART[n][2](accent)}</svg>`;

/** For CSS `cursor`. The word at the end is what shows when the picture does not load. */
export const pointerCss = (n, accent, size = 28) => {
  const [x, y] = POINTER_ART[n].map((v) => Math.round((v * size) / 24));
  return `url("data:image/svg+xml,${encodeURIComponent(pointerSvg(n, accent, size))}") ${x} ${y}, pointer`;
};
