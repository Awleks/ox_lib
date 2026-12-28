import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNuiEvent } from "../../../hooks/useNuiEvent";
import ListItem from "./ListItem";
import FocusTrap from "focus-trap-react";
import { fetchNui } from "../../../utils/fetchNui";
import type { MenuSettings } from "../../../typings";
import LibIcon from "../../../components/LibIcon";
import { MenuBox, MenuHead, Panel } from "../../../skin/kit";
import { usePlace, useSkin } from "../../../skin/SkinProvider";
import { playSound } from "../../../skin/sound";

const ListMenu: React.FC = () => {
  const [menu, setMenu] = useState<MenuSettings>({
    position: "top-left",
    title: "",
    items: [],
  });
  const [selected, setSelected] = useState(0);
  const [visible, setVisible] = useState(false);
  const [indexStates, setIndexStates] = useState<Record<number, number>>({});
  const [checkedStates, setCheckedStates] = useState<Record<number, boolean>>({});
  const listRefs = useRef<Array<HTMLDivElement | null>>([]);
  const firstRenderRef = useRef(false);
  const { cfg } = useSkin();
  const place = usePlace("menu");
  const position = menu.position ?? "top-left";

  const closeMenu = (ignoreFetch?: boolean, keyPressed?: string, forceClose?: boolean) => {
    if (menu.canClose === false && !forceClose) return;
    setVisible(false);
    if (!ignoreFetch) fetchNui("closeMenu", keyPressed);
  };

  const moveMenu = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (firstRenderRef.current) firstRenderRef.current = false;
    if (e.code.startsWith("Arrow") || e.code === "Enter") playSound(cfg.sound, e.code === "Enter" ? 1.3 : 1);
    switch (e.code) {
      case "ArrowDown":
        setSelected((selected) => {
          if (selected >= menu.items.length - 1) return (selected = 0);
          return selected + 1;
        });
        break;
      case "ArrowUp":
        setSelected((selected) => {
          if (selected <= 0) return (selected = menu.items.length - 1);
          return selected - 1;
        });
        break;
      case "ArrowRight":
        if (Array.isArray(menu.items[selected].values))
          setIndexStates({
            ...indexStates,
            [selected]:
              indexStates[selected] + 1 <= menu.items[selected].values?.length! - 1 ? indexStates[selected] + 1 : 0,
          });
        break;
      case "ArrowLeft":
        if (Array.isArray(menu.items[selected].values))
          setIndexStates({
            ...indexStates,
            [selected]:
              indexStates[selected] - 1 >= 0 ? indexStates[selected] - 1 : menu.items[selected].values?.length! - 1,
          });

        break;
      case "Enter":
        if (!menu.items[selected]) return;
        if (menu.items[selected].checked !== undefined && !menu.items[selected].values) {
          return setCheckedStates({
            ...checkedStates,
            [selected]: !checkedStates[selected],
          });
        }
        fetchNui("confirmSelected", [selected, indexStates[selected]]).catch();
        if (menu.items[selected].close === undefined || menu.items[selected].close) setVisible(false);
        break;
    }
  };

  useEffect(() => {
    if (menu.items[selected]?.checked === undefined || firstRenderRef.current) return;
    const timer = setTimeout(() => {
      fetchNui("changeChecked", [selected, checkedStates[selected]]).catch();
    }, 100);
    return () => clearTimeout(timer);
  }, [checkedStates]);

  useEffect(() => {
    if (!menu.items[selected]?.values || firstRenderRef.current) return;
    const timer = setTimeout(() => {
      fetchNui("changeIndex", [selected, indexStates[selected]]).catch();
    }, 100);
    return () => clearTimeout(timer);
  }, [indexStates]);

  useEffect(() => {
    if (!menu.items[selected]) return;
    listRefs.current[selected]?.scrollIntoView({
      block: "nearest",
      inline: "start",
    });
    listRefs.current[selected]?.focus({ preventScroll: true });
    // debounces the callback to avoid spam
    const timer = setTimeout(() => {
      fetchNui("changeSelected", [
        selected,
        menu.items[selected].values
          ? indexStates[selected]
          : menu.items[selected].checked
            ? checkedStates[selected]
            : null,
        menu.items[selected].values ? "isScroll" : menu.items[selected].checked ? "isCheck" : null,
      ]).catch();
    }, 100);
    return () => clearTimeout(timer);
  }, [selected, menu]);

  useEffect(() => {
    if (!visible) return;

    const keyHandler = (e: KeyboardEvent) => {
      if (["Escape", "Backspace"].includes(e.code)) closeMenu(false, e.code);
    };

    window.addEventListener("keydown", keyHandler);

    return () => window.removeEventListener("keydown", keyHandler);
  }, [visible]);

  const isValuesObject = useCallback(
    (values?: Array<string | { label: string; description: string }>) => {
      return Array.isArray(values) && typeof values[indexStates[selected]] === "object";
    },
    [indexStates, selected],
  );

  useNuiEvent("closeMenu", () => closeMenu(true, undefined, true));

  useNuiEvent("setMenu", (data: MenuSettings) => {
    firstRenderRef.current = true;
    if (!data.startItemIndex || data.startItemIndex < 0) data.startItemIndex = 0;
    else if (data.startItemIndex >= data.items.length) data.startItemIndex = data.items.length - 1;
    setSelected(data.startItemIndex);
    if (!data.position) data.position = "top-left";
    listRefs.current = [];
    setMenu(data);
    setVisible(true);
    const arrayIndexes: { [key: number]: number } = {};
    const checkedIndexes: { [key: number]: boolean } = {};
    for (let i = 0; i < data.items.length; i++) {
      if (Array.isArray(data.items[i].values)) arrayIndexes[i] = (data.items[i].defaultIndex || 1) - 1;
      else if (data.items[i].checked !== undefined) checkedIndexes[i] = data.items[i].checked || false;
    }
    setIndexStates(arrayIndexes);
    setCheckedStates(checkedIndexes);
    listRefs.current[data.startItemIndex]?.focus();
  });

  if (!visible) return null;

  const item = menu.items[selected];
  const value = item?.values?.[indexStates[selected]];
  const note = isValuesObject(item?.values) && typeof value === "object" ? value.description : item?.description;

  return (
    <div
      className="menu-spot"
      style={{ [position.includes("bottom") ? "bottom" : "top"]: 20, [position.includes("right") ? "right" : "left"]: 20 }}
    >
      <div style={place}>
        <div className={`menu-list ${position.includes("bottom") ? "from-bottom" : ""} in-${cfg.motion.enter}`}>
          <MenuBox style={{ width: 384 }}>
            <MenuHead title={menu.title} icon="bars" note={`${selected + 1}/${menu.items.length}`} />
            <div onKeyDown={(e: React.KeyboardEvent<HTMLDivElement>) => moveMenu(e)}>
              <FocusTrap active={visible} focusTrapOptions={{ allowOutsideClick: true }}>
                <div className="rows rows-list">
                  {menu.items.map((item, index) => (
                    <React.Fragment key={`menu-item-${index}`}>
                      {item.label && (
                        <ListItem
                          index={index}
                          item={item}
                          scrollIndex={indexStates[index]}
                          checked={checkedStates[index]}
                          selected={index === selected}
                          at={menu.items.length > 1 ? index / (menu.items.length - 1) : 0.5}
                          ref={listRefs}
                        />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </FocusTrap>
            </div>
            {menu.items.length > 7 && selected !== menu.items.length - 1 && (
              <div className="menu-more">
                <LibIcon icon="chevron-down" />
              </div>
            )}
          </MenuBox>
          {note && (
            <Panel className="menu-note" key={note}>
              {note}
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
};

export default ListMenu;
