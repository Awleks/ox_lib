import { IconProp } from "@fortawesome/fontawesome-svg-core";
import LibIcon from "../../../../components/LibIcon";

interface Props {
  icon: IconProp;
  canClose?: boolean;
  handleClick: () => void;
}

const HeaderButton: React.FC<Props> = ({ icon, canClose, handleClick }) => (
  <button type="button" className="hd-x" disabled={canClose === false} onClick={handleClick}>
    <LibIcon icon={icon} fixedWidth />
  </button>
);

export default HeaderButton;
