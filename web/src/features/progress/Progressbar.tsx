import React from "react";
import { Box, createStyles } from "@mantine/core";
import { useNuiEvent } from "../../hooks/useNuiEvent";
import { fetchNui } from "../../utils/fetchNui";
import ScaleFade from "../../transitions/ScaleFade";
import type { ProgressbarProps } from "../../typings";
import { useLocales } from "../../providers/LocaleProvider";
import { usePlace, useSkin } from "../../skin/SkinProvider";
import { Key } from "../../skin/kit";
import ProgressLook from "./looks";
import "./looks.css";

const useStyles = createStyles(() => ({
  wrapper: {
    width: "100%",
    height: "20%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    bottom: 0,
    position: "absolute",
    pointerEvents: "none",
  },
}));

export const CancelHint: React.FC<{ keyName?: string }> = ({ keyName }) => {
  const { locale } = useLocales();
  if (!keyName) return null;
  return (
    <>
      <Key>{keyName}</Key> {locale.ui.cancel}
    </>
  );
};

/** Hides the bar once its time is up. Lua treats a bar that ends early as cancelled, so this must never fire early. */
export const useEnd = (visible: boolean, id: number, duration: number, end: () => void) => {
  React.useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(end, duration);
    return () => clearTimeout(timer);
  }, [visible, id, duration]);
};

const Progressbar: React.FC = () => {
  const { classes } = useStyles();
  const { cfg } = useSkin();
  const place = usePlace("progress");
  const [visible, setVisible] = React.useState(false);
  const [data, setData] = React.useState<ProgressbarProps & { id: number }>({ label: "", duration: 0, id: 0 });

  useNuiEvent("progressCancel", () => setVisible(false));

  useNuiEvent<ProgressbarProps>("progress", (next) => {
    setVisible(true);
    setData((last) => ({ ...next, id: last.id + 1 }));
  });

  useEnd(visible, data.id, data.duration, () => setVisible(false));

  return (
    <Box className={classes.wrapper}>
      <div style={place}>
        <ScaleFade visible={visible} onExitComplete={() => fetchNui("progressComplete")}>
          <ProgressLook
            key={data.id}
            n={cfg.parts.progress}
            label={data.label}
            run={data.duration}
            hint={data.cancelKey && <CancelHint keyName={data.cancelKey} />}
          />
        </ScaleFade>
      </div>
    </Box>
  );
};

export default Progressbar;
