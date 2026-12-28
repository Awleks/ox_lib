import { useNuiEvent } from "../../../hooks/useNuiEvent";
import { useEffect, useState } from "react";
import { ContextMenuProps } from "../../../typings";
import ContextButton from "./components/ContextButton";
import { fetchNui } from "../../../utils/fetchNui";
import ReactMarkdown from "react-markdown";
import HeaderButton from "./components/HeaderButton";
import ScaleFade from "../../../transitions/ScaleFade";
import MarkdownComponents from "../../../config/MarkdownComponents";
import { usePlace } from "../../../skin/SkinProvider";
import { MenuBox, MenuHead } from "../../../skin/kit";

const openMenu = (id: string | undefined) => {
  fetchNui<ContextMenuProps>("openContext", { id: id, back: true });
};

const ContextMenu: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [contextMenu, setContextMenu] = useState<ContextMenuProps>({
    title: "",
    options: { "": { description: "", metadata: [] } },
  });
  const place = usePlace("context");
  const position = contextMenu.position ?? "top-right";
  const options = Object.entries(contextMenu.options);

  const closeContext = () => {
    if (contextMenu.canClose === false) return;
    setVisible(false);
    fetchNui("closeContext");
  };

  // Hides the context menu on ESC
  useEffect(() => {
    if (!visible) return;

    const keyHandler = (e: KeyboardEvent) => {
      if (["Escape"].includes(e.code)) closeContext();
    };

    window.addEventListener("keydown", keyHandler);

    return () => window.removeEventListener("keydown", keyHandler);
  }, [visible]);

  useNuiEvent("hideContext", () => setVisible(false));

  useNuiEvent<ContextMenuProps>("showContext", async (data) => {
    if (visible) {
      setVisible(false);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    setContextMenu(data);
    setVisible(true);
  });

  return (
    <div className="menu-spot" style={{ [position.includes("bottom") ? "bottom" : "top"]: "15%", [position.includes("left") ? "left" : "right"]: "25%" }}>
      <div style={place}>
        <ScaleFade visible={visible}>
          <MenuBox style={{ width: 360 }}>
            <MenuHead
              title={<ReactMarkdown components={MarkdownComponents}>{contextMenu.title}</ReactMarkdown>}
              icon="bars"
              left={contextMenu.menu && <HeaderButton icon="chevron-left" handleClick={() => openMenu(contextMenu.menu)} />}
              right={<HeaderButton icon="xmark" canClose={contextMenu.canClose} handleClick={closeContext} />}
            />
            <div className="rows rows-context">
              {options.map((option, index) => (
                <ContextButton option={option} at={options.length > 1 ? index / (options.length - 1) : 0.5} key={`context-item-${index}`} />
              ))}
            </div>
          </MenuBox>
        </ScaleFade>
      </div>
    </div>
  );
};

export default ContextMenu;
