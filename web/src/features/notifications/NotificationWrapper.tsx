import { useNuiEvent } from "../../hooks/useNuiEvent";
import { toast, Toaster } from "react-hot-toast";
import ReactMarkdown from "react-markdown";
import { Box } from "@mantine/core";
import React, { useRef } from "react";
import type { NotificationProps } from "../../typings";
import MarkdownComponents from "../../config/MarkdownComponents";
import NotifyLook from "./looks";
import { statusColor } from "../../skin/config";
import { tone, vars } from "../../skin/kit";
import { playSound } from "../../skin/sound";
import { usePlace, useSkin } from "../../skin/SkinProvider";
import "./looks.css";

import type { ToastPosition } from "react-hot-toast";

const customPositions = {
  "center-left": {
    position: "top-left",
    containerStyle: {
      top: "50%",
      bottom: "auto",
      transform: "translateY(-50%)",
    },
  },
  center: {
    position: "top-center",
    containerStyle: {
      top: "50%",
      bottom: "auto",
      transform: "translateY(-50%)",
    },
  },
  "center-right": {
    position: "top-right",
    containerStyle: {
      top: "50%",
      bottom: "auto",
      transform: "translateY(-50%)",
    },
  },
} as const satisfies Record<
  string,
  {
    position: ToastPosition;
    containerStyle: React.CSSProperties;
  }
>;

type CustomPosition = keyof typeof customPositions;

const isCustomPosition = (position: string): position is CustomPosition => position in customPositions;

const ICONS: Record<string, "circle-xmark" | "check" | "triangle-exclamation"> = {
  error: "circle-xmark",
  success: "check",
  warning: "triangle-exclamation",
};

const leave = (position: string) =>
  position.includes("right") ? ["110%", "0"]
  : position.includes("left") ? ["-110%", "0"]
  : position === "top-center" ? ["0", "-110%"]
  : ["0", "110%"];

const ago = (since: number) => {
  const s = Math.round((Date.now() - since) / 1000);
  return s < 2 ? "Just now" : s < 60 ? `${s} sec ago` : `${Math.round(s / 60)} min ago`;
};

const Item: React.FC<{ data: NotificationProps; position: string; visible: boolean; duration: number; count: number; since: number }> = ({
  data, position, visible, duration, count, since,
}) => {
  const { cfg } = useSkin();
  const place = usePlace("notify");
  const [x, y] = leave(position);
  // Scripts that set their own background colour still get it, now in the new shape.
  const { backgroundColor, background, ...style } = (data.style ?? {}) as Record<string, any>;
  const own = backgroundColor ?? background;

  return (
    <div style={place}>
      <div style={vars({ "--dur": `${duration}ms`, "--x": x, "--y": y })} className={`nt-fold ${visible ? `in-${cfg.motion.enter}` : "nt-out"}`}>
        <Box sx={style} style={{ ...tone(statusColor(cfg, data.type), cfg), ...(own ? vars({ "--panel": own }) : {}) }}>
          <NotifyLook
            n={cfg.parts.notify}
            title={data.title}
            description={data.description && <ReactMarkdown components={MarkdownComponents}>{data.description}</ReactMarkdown>}
            icon={data.icon ?? ICONS[data.type ?? ""] ?? "info"}
            iconColor={data.iconColor}
            iconAnimation={data.iconAnimation}
            alignTop={data.alignIcon === "top"}
            run={data.showDuration === false ? 0 : duration}
            count={count}
            age={ago(since)}
          />
        </Box>
      </div>
    </div>
  );
};

const Notifications: React.FC = () => {
  const { cfg } = useSkin();
  // How often a notification with the same id was sent while it was still on screen.
  const repeats = useRef(new Map<string, { count: number; until: number }>());

  useNuiEvent<NotificationProps>("notify", (data) => {
    if (!data.title && !data.description) return;

    const toastId = data.id?.toString();
    const duration = data.duration || 3000;
    const now = Date.now();

    let position = data.position || "top-right";

    // Backwards compat with old notifications
    switch (position) {
      case "top":
        position = "top-center";
        break;
      case "bottom":
        position = "bottom-center";
        break;
    }

    let count = 1;
    if (toastId) {
      for (const [id, r] of repeats.current) if (r.until < now) repeats.current.delete(id);
      count = (repeats.current.get(toastId)?.count ?? 0) + 1;
      repeats.current.set(toastId, { count, until: now + duration });
    }

    playSound(cfg.sound, data.type === "error" ? 0.6 : data.type === "success" ? 1.25 : 1);

    toast.custom(
      (t) => <Item key={now} data={data} position={position} visible={t.visible} duration={duration} count={count} since={now} />,
      {
        id: toastId,
        duration,
        ...(isCustomPosition(position) ? { toasterId: position } : { position: position as ToastPosition }),
      },
    );
  });

  return (
    <>
      <Toaster />

      {Object.entries(customPositions).map(([id, options]) => (
        <Toaster key={id} toasterId={id} position={options.position} containerStyle={options.containerStyle} />
      ))}
    </>
  );
};

export default Notifications;
