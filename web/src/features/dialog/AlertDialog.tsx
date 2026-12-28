import { Modal } from "@mantine/core";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { useNuiEvent } from "../../hooks/useNuiEvent";
import { fetchNui } from "../../utils/fetchNui";
import { useLocales } from "../../providers/LocaleProvider";
import remarkGfm from "remark-gfm";
import type { AlertProps } from "../../typings";
import MarkdownComponents from "../../config/MarkdownComponents";
import { useSkin } from "../../skin/SkinProvider";
import { playSound } from "../../skin/sound";
import AlertLook from "./alertLooks";
import "./alertLooks.css";

const AlertDialog: React.FC = () => {
  const { locale } = useLocales();
  const { cfg } = useSkin();
  const [opened, setOpened] = useState(false);
  const [dialogData, setDialogData] = useState<AlertProps>({
    header: "",
    content: "",
  });

  const closeAlert = (button: string) => {
    // A held key or a double click must not answer twice.
    if (!opened) return;
    setOpened(false);
    playSound(cfg.sound, button === "confirm" ? 1.2 : 0.8);
    fetchNui("closeAlert", button);
  };

  useNuiEvent("sendAlert", (data: AlertProps) => {
    setDialogData(data);
    setOpened(true);
  });

  useNuiEvent("closeAlertDialog", () => {
    setOpened(false);
  });

  return (
    <Modal
      opened={opened}
      centered={dialogData.centered}
      size={dialogData.size || "md"}
      overflow="outside"
      closeOnClickOutside={false}
      onClose={() => closeAlert("cancel")}
      withCloseButton={false}
      overlayOpacity={0.5}
      exitTransitionDuration={150}
      transition="fade"
      padding={0}
      classNames={{ modal: "clear-modal" }}
    >
      <AlertLook
        n={cfg.parts.alert}
        title={dialogData.header}
        icon={dialogData.icon}
        confirm={dialogData.labels?.confirm || locale.ui.confirm}
        cancel={dialogData.cancel ? dialogData.labels?.cancel || locale.ui.cancel : undefined}
        onAnswer={closeAlert}
      >
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            ...MarkdownComponents,
            img: ({ ...props }) => <img style={{ maxWidth: "100%", maxHeight: "100%" }} {...props} />,
          }}
        >
          {dialogData.content}
        </ReactMarkdown>
      </AlertLook>
    </Modal>
  );
};

export default AlertDialog;
