import React from "react";
import { useNuiEvent } from "../../hooks/useNuiEvent";
import { fetchNui } from "../../utils/fetchNui";
import { Box, createStyles } from "@mantine/core";
import ScaleFade from "../../transitions/ScaleFade";
import type { TextUiPosition, TextUiProps } from "../../typings";
import PromptLook from "./looks";
import { usePlace, useSkin } from "../../skin/SkinProvider";
import { vars } from "../../skin/kit";
import "./looks.css";

const useStyles = createStyles((_theme, params: { position?: TextUiPosition }) => ({
  wrapper: {
    height: "100%",
    width: "100%",
    position: "absolute",
    padding: 16,
    pointerEvents: "none",
    display: "flex",
    alignItems:
      params.position === "top-center" ? "baseline" : params.position === "bottom-center" ? "flex-end" : "center",
    justifyContent:
      params.position === "right-center" ? "flex-end" : params.position === "left-center" ? "flex-start" : "center",
  },
}));

// Follows the object every frame, so the text itself must not draw again each time.
const Prompt = React.memo(PromptLook);

/** Where the box and the line go for an object at this place on the screen. */
const pin = (p: { x: number; y: number }) => {
  const [w, h] = [window.innerWidth, window.innerHeight];
  const [x, y] = [p.x * w, p.y * h];
  const side = x > w - 560 ? -1 : 1; // no room on the right
  const top = Math.min(Math.max(y - 50, 60), h - 60);
  const start = 9 / Math.hypot(30, top - y);
  return {
    x, y,
    line: `M${x + side * 30 * start} ${y + (top - y) * start} ${x + side * 30} ${top}H${x + side * 62}`,
    box: side > 0 ? { top, left: x + 62 } : { top, right: w - x + 62 },
  };
};

const TextUI: React.FC = () => {
  const [data, setData] = React.useState<TextUiProps>({
    text: "",
    position: "right-center",
  });
  const [visible, setVisible] = React.useState(false);
  const { classes } = useStyles({ position: data.position });
  const { cfg } = useSkin();
  const place = usePlace("prompt");
  const points = cfg.parts.prompt === 13;
  const [point, setPoint] = React.useState<{ x: number; y: number } | false>(false);
  const at = points && point ? pin(point) : null;

  useNuiEvent("textUiPoint", setPoint);
  React.useEffect(() => {
    fetchNui("textUiFollow", points);
  }, [points]);

  useNuiEvent<TextUiProps>("textUi", (data) => {
    if (!data.position) data.position = "right-center"; // Default right position
    setData(data);
    setVisible(true);
  });

  useNuiEvent("textUiHide", () => setVisible(false));

  const { backgroundColor, background, ...style } = (data.style ?? {}) as Record<string, any>;
  const own = backgroundColor ?? background;

  return (
    <Box className={classes.wrapper}>
      {at && (
        <svg className="tp-line tp-over" style={{ opacity: visible ? 1 : 0 }} aria-hidden>
          <path d={at.line} />
          <circle cx={at.x} cy={at.y} r="9" />
          <circle cx={at.x} cy={at.y} r="4" className="tp-pt" />
        </svg>
      )}
      <div className={at ? "tp-pin" : undefined} style={at ? at.box : place}>
        <ScaleFade visible={visible}>
          <Box style={{ ...style, ...(own ? vars({ "--panel": own }) : {}) }}>
            <Prompt
              n={cfg.parts.prompt}
              text={data.text}
              icon={data.icon}
              iconColor={data.iconColor}
              iconAnimation={data.iconAnimation}
              alignTop={data.alignIcon === "top"}
              progress={data.progress}
              noLine
            />
          </Box>
        </ScaleFade>
      </div>
    </Box>
  );
};

export default TextUI;
