import { HoverCard } from "@mantine/core";
import { Fragment, useState } from "react";
import ReactMarkdown from "react-markdown";
import { ContextMenuProps, Option } from "../../../../typings";
import { fetchNui } from "../../../../utils/fetchNui";
import MarkdownComponents from "../../../../config/MarkdownComponents";
import LibIcon from "../../../../components/LibIcon";
import { color, MenuBar, Panel, Row } from "../../../../skin/kit";
import { useSkin } from "../../../../skin/SkinProvider";
import { playSound } from "../../../../skin/sound";

const openMenu = (id: string | undefined) => {
  fetchNui<ContextMenuProps>("openContext", { id: id, back: false });
};

const clickContext = (id: string) => {
  fetchNui("clickContext", id);
};

type Meta = { label: string; value?: any; progress?: number; colorScheme?: string };

const ContextButton: React.FC<{
  option: [string, Option];
  at: number;
}> = ({ option, at }) => {
  const [buttonKey, button] = option;
  const { cfg } = useSkin();
  const [hover, setHover] = useState(false);
  const idle = button.disabled || button.readOnly;
  const hasTitle = button.title || Number.isNaN(+buttonKey);

  const metadata: (string | Meta)[] = Array.isArray(button.metadata)
    ? button.metadata
    : Object.entries(button.metadata ?? {}).map(([label, value]) => ({ label, value }));

  const choose = () => {
    if (idle) return;
    playSound(cfg.sound);
    if (button.menu) openMenu(button.menu);
    else clickContext(buttonKey);
  };

  const description = button.description && (
    <ReactMarkdown components={MarkdownComponents}>{button.description}</ReactMarkdown>
  );

  return (
    <HoverCard
      position="right-start"
      disabled={button.disabled || !(button.metadata || button.image)}
      openDelay={200}
      offset={14}
      withinPortal
      classNames={{ dropdown: "clear-modal ox-float" }}
    >
      <HoverCard.Target>
        <Row
          role="button"
          tabIndex={button.disabled ? -1 : 0}
          aria-disabled={button.disabled}
          at={at}
          title={hasTitle ? <ReactMarkdown components={MarkdownComponents}>{button.title || buttonKey}</ReactMarkdown> : description}
          desc={hasTitle ? description : undefined}
          icon={hasTitle ? button.icon : undefined}
          iconColor={button.iconColor}
          iconAnimation={button.iconAnimation}
          bar={button.progress}
          barColor={color(button.colorScheme)}
          right={
            (button.menu || button.arrow) && button.arrow !== false ? <LibIcon icon="chevron-right" fixedWidth /> : undefined
          }
          sel={hover && !idle}
          disabled={button.disabled}
          readOnly={button.readOnly}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onFocus={(e) => e.target.matches(":focus-visible") && setHover(true)}
          onBlur={() => setHover(false)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" && e.key !== " ") return;
            e.preventDefault();
            choose();
          }}
          onClick={choose}
        />
      </HoverCard.Target>
      <HoverCard.Dropdown p={0} sx={{ border: 0 }}>
        <Panel flat className="card">
          {button.image && <img src={button.image} alt="" />}
          {metadata.map((data, index) => {
            if (typeof data === "string") return <div key={index}>{data}</div>;
            return (
              <Fragment key={index}>
                <div className="card-l">
                  <span>{data.label}</span>
                  <b>{data.value ?? (data.progress !== undefined ? `${data.progress}%` : "")}</b>
                </div>
                {data.progress !== undefined && (
                  <MenuBar value={data.progress} color={color(data.colorScheme || button.colorScheme)} />
                )}
              </Fragment>
            );
          })}
        </Panel>
      </HoverCard.Dropdown>
    </HoverCard>
  );
};

export default ContextButton;
