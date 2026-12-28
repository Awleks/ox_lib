import React, { forwardRef } from "react";
import type { MenuItem } from "../../../typings";
import LibIcon from "../../../components/LibIcon";
import { color, Row, Toggle } from "../../../skin/kit";

interface Props {
  item: MenuItem;
  index: number;
  scrollIndex: number;
  checked: boolean;
  selected: boolean;
  /** Position in the list, from 0 to 1. */
  at: number;
}

const ListItem = forwardRef<Array<HTMLDivElement | null>, Props>(
  ({ item, index, scrollIndex, checked, selected, at }, ref) => {
    const value = item.values?.[scrollIndex];

    return (
      <Row
        tabIndex={index}
        ref={(element: HTMLDivElement | null) => {
          if (ref && "current" in ref && ref.current) ref.current[index] = element;
        }}
        at={at}
        sel={selected}
        title={item.label}
        icon={item.icon}
        iconColor={item.iconColor}
        iconAnimation={item.iconAnimation}
        bar={!item.values && item.checked === undefined ? item.progress : undefined}
        barColor={color(item.colorScheme)}
        right={
          Array.isArray(item.values) ? (
            <>
              <LibIcon icon="chevron-left" />
              <span>{typeof value === "object" ? value.label : value}</span>
              <LibIcon icon="chevron-right" />
              <small>
                {scrollIndex + 1}/{item.values.length}
              </small>
            </>
          ) : item.checked !== undefined ? (
            <Toggle on={checked} />
          ) : undefined
        }
      />
    );
  },
);

export default React.memo(ListItem);
