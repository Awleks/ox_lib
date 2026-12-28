import { isEnvBrowser } from "../../utils/misc";
import { OptionPart } from "../../skin/config";
import { PROMPT_TEXT, RADIAL_ITEMS, RADIAL_SUB } from "../picker/samples";

const send = (action: string, data?: unknown) =>
  window.dispatchEvent(new MessageEvent("message", { data: { action, data } }));

let radial = RADIAL_ITEMS;

export const stopAll = () => {
  window.onmousemove = null;
  send("textUiPoint", false);
  for (const a of ["textUiHide", "progressCancel", "hideContext", "closeMenu", "closeAlertDialog"]) send(a);
  send("openRadialMenu", false);
  send("skillCheckCancel");
};

const showRadial = (items: typeof radial, sub?: boolean) => {
  radial = items;
  send("openRadialMenu", false);
  setTimeout(() => send("openRadialMenu", { items, sub }), 120);
};

/** Runs the real part with real messages, the way a script would. */
export const playOption = (part: OptionPart | "style", n: number) => {
  stopAll();
  // The old one needs a moment to leave.
  setTimeout(() => {
    if (part === "notify") {
      const note = n === 15
        ? { title: "Incoming call", description: "Los Santos Customs", icon: "phone" }
        : { title: "Success", description: "Your profile was saved", type: "success" };
      send("notify", { ...note, duration: 7000 });
      setTimeout(() => send("notify", { title: "Error", description: "Could not save your changes", type: "error", duration: 7000 }), 500);
    } else if (part === "prompt") {
      if (n === 13) {
        // Here the mouse plays the object.
        send("textUiPoint", { x: 0.55, y: 0.6 });
        window.onmousemove = (e) => send("textUiPoint", { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight });
      }
      send("textUi", { text: PROMPT_TEXT[n] ?? "[E] Open door", icon: n === 15 ? "door-open" : undefined });
    } else if (part === "progress") send("progress", { label: "Repairing engine", duration: 7000, cancelKey: "X" });
    else if (part === "skill") send("startSkillCheck", { difficulty: ["easy", "easy", "medium"], inputs: ["w", "a", "s", "d"] });
    else if (part === "radial") showRadial([...RADIAL_ITEMS, { icon: "music", label: "Radio" }, { icon: "gear", label: "Settings" }]);
    else if (part === "alert")
      send("sendAlert", {
        header: "Sell this vehicle?",
        content: "You get **$42,500** for your Sultan RS.",
        centered: true,
        cancel: true,
        labels: { confirm: "Sell", cancel: "Keep it" },
      });
    else {
      send("setMenu", {
        title: "Vehicle menu",
        items: [
          { label: "Lock doors", icon: "lock", checked: true, description: "Nobody else gets in" },
          { label: "Radio", icon: "radio", values: ["LS Rock", "Blue Ark", "Off"] },
          { label: "Engine", icon: "wrench", progress: 70 },
          { label: "Fuel", icon: "gas-pump", progress: 35, colorScheme: "yellow" },
          { label: "Garage", icon: "warehouse" },
        ],
      });
      send("showContext", {
        title: "Sultan RS",
        options: [
          { title: "Lock doors", description: "Doors are open", icon: "lock" },
          { title: "Garage", description: "Store it or take another one out", icon: "warehouse", arrow: true, metadata: [{ label: "Plate", value: "LS 4821" }, { label: "Body", progress: 92, value: "92%" }] },
          { title: "Fuel", icon: "gas-pump", progress: 68, description: "68% left" },
          { title: "Sell", description: "Only at the dealer", icon: "dollar-sign", disabled: true },
        ],
      });
    }
  }, 150);
};

if (isEnvBrowser())
  // Answers the UI the way the Lua side does.
  (window as any).oxDevReply = async (name: string, data: any) => {
    if (name === "radialTransition") {
      await new Promise((r) => setTimeout(r, 100));
      return true;
    }
    if (name === "radialClick") {
      if (radial[data]?.menu) showRadial(RADIAL_SUB, true);
      else send("openRadialMenu", false);
    }
    if (name === "radialBack") showRadial(RADIAL_ITEMS);
    if (name === "clickContext") send("hideContext");
  };
