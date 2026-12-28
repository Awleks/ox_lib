import { AnimatePresence, motion } from "framer-motion";
import { useSkin } from "../skin/SkinProvider";

const FROM = {
  pop: { opacity: 0, scale: 0.92 },
  fade: { opacity: 0 },
  slide: { opacity: 0, y: 24 },
  flip: { opacity: 0, rotateX: 70, transformPerspective: 800 },
};

const ScaleFade: React.FC<{ visible: boolean; children: React.ReactNode; onExitComplete?: () => void }> = ({
  visible,
  children,
  onExitComplete,
}) => {
  const { motion: move } = useSkin().cfg;
  const from = move.less ? FROM.fade : FROM[move.enter];

  return (
    <>
      <AnimatePresence onExitComplete={onExitComplete}>
        {visible && (
          <motion.div
            initial={from}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              rotateX: 0,
              transition: { duration: 0.2 / move.speed, ease: [0, 0, 0.2, 1] },
            }}
            // Scripts wait for the exit, so its length never changes.
            exit={{ ...from, transition: { duration: 0.1, ease: [0.4, 0, 1, 1] } }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ScaleFade;
