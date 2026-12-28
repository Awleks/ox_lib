import { Box, createStyles } from "@mantine/core";
import { useMemo, useRef, useState } from "react";
import { useNuiEvent } from "../../../hooks/useNuiEvent";
import { fetchNui } from "../../../utils/fetchNui";
import ScaleFade from "../../../transitions/ScaleFade";
import type { RadialMenuItem } from "../../../typings";
import { useLocales } from "../../../providers/LocaleProvider";
import { usePlace, useSkin } from "../../../skin/SkinProvider";
import { playSound } from "../../../skin/sound";
import RadialLook, { pageSize } from "./looks";
import "./looks.css";

const useStyles = createStyles((_theme, params: { side: boolean }) => ({
  wrapper: {
    position: "absolute",
    top: "50%",
    left: params.side ? 0 : "50%",
    transform: params.side ? "translateY(-50%)" : "translate(-50%, -50%)",
  },
}));

type Menu = { items: RadialMenuItem[]; sub?: boolean; page: number };

/** Every page but the last ends in a "More" item, so it holds one item less. */
export const pageOf = (items: RadialMenuItem[], page: number, size: number, more: string) => {
  if (items.length <= size) return items;
  const start = (size - 1) * (page - 1);
  const shown = items.slice(start, start + size);
  if (start + size < items.length) shown[size - 1] = { icon: "ellipsis-h", label: more, isMore: true };
  return shown;
};

const RadialMenu: React.FC = () => {
  const { cfg } = useSkin();
  const look = cfg.parts.radial;
  const size = pageSize(look);
  const { classes } = useStyles({ side: look === 5 });
  const place = usePlace("radial");
  const { locale } = useLocales();
  const [visible, setVisible] = useState(false);
  const [menu, setMenu] = useState<Menu>({ items: [], sub: false, page: 1 });
  const parent = useRef<{ items: RadialMenuItem[]; index: number }>();

  const items = useMemo(
    () => pageOf(menu.items, menu.page, size, locale.ui.more),
    [menu.items, menu.page, size, locale.ui.more],
  );

  const changePage = async (increment?: boolean) => {
    setVisible(false);

    const didTransition: boolean = await fetchNui("radialTransition");

    if (!didTransition) return;

    setVisible(true);
    setMenu({ ...menu, page: increment ? menu.page + 1 : menu.page - 1 });
  };

  useNuiEvent("openRadialMenu", async (data: { items: RadialMenuItem[]; sub?: boolean; option?: string } | false) => {
    if (!data) return setVisible(false);
    let page = 1;
    if (data.option && data.items.length > size) {
      const index = data.items.findIndex((item) => item.menu === data.option);
      const last = Math.ceil((data.items.length - 1) / (size - 1));
      if (index > 0) page = Math.min(last, Math.floor(index / (size - 1)) + 1);
    }
    if (!data.sub) parent.current = undefined;
    setMenu({ ...data, page });
    setVisible(true);
  });

  useNuiEvent("refreshItems", (data: RadialMenuItem[]) => {
    setMenu({ ...menu, items: data });
  });

  const goBack = async () => {
    if (menu.page > 1) await changePage();
    else if (menu.sub) fetchNui("radialBack");
    else return false;
    return true;
  };

  return (
    <Box className={classes.wrapper} onContextMenu={goBack}>
      <div style={place}>
        <ScaleFade visible={visible}>
          <RadialLook
            n={look}
            items={items}
            parent={menu.sub ? parent.current : undefined}
            back={menu.sub || menu.page > 1}
            closeLabel={menu.sub || menu.page > 1 ? "" : locale.ui.close}
            onPick={async (index) => {
              playSound(cfg.sound);
              if (items[index].isMore) return changePage(true);
              if (items[index].menu) parent.current = { items, index };
              fetchNui("radialClick", (size - 1) * (menu.page - 1) + index);
            }}
            onMiddle={async () => {
              if (await goBack()) return;
              setVisible(false);
              fetchNui("radialClose");
            }}
          />
        </ScaleFade>
      </div>
    </Box>
  );
};

export default RadialMenu;
