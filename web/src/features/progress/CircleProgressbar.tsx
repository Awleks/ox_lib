import React from "react";
import { Box, createStyles } from "@mantine/core";
import { useNuiEvent } from "../../hooks/useNuiEvent";
import { fetchNui } from "../../utils/fetchNui";
import ScaleFade from "../../transitions/ScaleFade";
import type { CircleProgressbarProps } from "../../typings";
import { usePlace, useSkin } from "../../skin/SkinProvider";
import { CancelHint, useEnd } from "./Progressbar";
import ProgressLook from "./looks";

const useStyles = createStyles((_theme, params: { position: "middle" | "bottom" }) => ({
  container: {
    width: "100%",
    height: params.position === "middle" ? "100%" : "20%",
    bottom: 0,
    position: "absolute",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    pointerEvents: "none",
  },
}));

const CircleProgressbar: React.FC = () => {
  const { cfg } = useSkin();
  const place = usePlace("progress");
  const [visible, setVisible] = React.useState(false);
  const [data, setData] = React.useState<CircleProgressbarProps & { id: number }>({ duration: 0, id: 0 });
  const position = data.position || "middle";
  const { classes } = useStyles({ position });

  useNuiEvent("progressCancel", () => setVisible(false));

  useNuiEvent<CircleProgressbarProps>("circleProgress", (next) => {
    if (visible) return;
    setVisible(true);
    setData((last) => ({ ...next, id: last.id + 1 }));
  });

  useEnd(visible, data.id, data.duration, () => setVisible(false));

  return (
    <Box className={classes.container}>
      <div style={position === "bottom" ? place : undefined}>
        <ScaleFade visible={visible} onExitComplete={() => fetchNui("progressComplete")}>
          <ProgressLook
            key={data.id}
            n={cfg.parts.circle}
            label={data.label}
            run={data.duration}
            hint={data.cancelKey && <CancelHint keyName={data.cancelKey} />}
          />
        </ScaleFade>
      </div>
    </Box>
  );
};

export default CircleProgressbar;
