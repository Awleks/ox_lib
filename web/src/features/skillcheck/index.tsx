import { useRef, useState } from "react";
import { useNuiEvent } from "../../hooks/useNuiEvent";
import SkillGame from "./games";
import { fetchNui } from "../../utils/fetchNui";
import type { GameDifficulty, SkillCheckProps } from "../../typings";
import { usePlace, useSkin } from "../../skin/SkinProvider";
import { playSound } from "../../skin/sound";
import "./games.css";

const difficultyOffsets = {
  easy: 50,
  medium: 40,
  hard: 25,
};

const speeds = { easy: 1, medium: 1.5, hard: 1.75 };

const SkillCheck: React.FC = () => {
  const { cfg } = useSkin();
  const place = usePlace("skill");
  const [visible, setVisible] = useState(false);
  const dataRef = useRef<{ difficulty: GameDifficulty | GameDifficulty[]; inputs?: string[] } | null>(null);
  const dataIndexRef = useRef<number>(0);
  const [skillCheck, setSkillCheck] = useState<SkillCheckProps>({
    round: 0,
    difficultyOffset: 50,
    difficulty: "easy",
    key: "e",
  });

  const startRound = (difficulty: GameDifficulty, inputs?: string[]) => {
    const key = inputs ? inputs[Math.floor(Math.random() * inputs.length)] : "e";
    setSkillCheck((prev) => ({
      round: prev.round + 1,
      difficultyOffset: typeof difficulty === "object" ? difficulty.areaSize : difficultyOffsets[difficulty],
      difficulty,
      keys: inputs?.map((input) => input.toLowerCase()),
      key: key.toLowerCase(),
    }));
  };

  useNuiEvent("startSkillCheck", (data: { difficulty: GameDifficulty | GameDifficulty[]; inputs?: string[] }) => {
    dataRef.current = data;
    dataIndexRef.current = 0;
    startRound(Array.isArray(data.difficulty) ? data.difficulty[0] : data.difficulty, data.inputs);
    setVisible(true);
  });

  useNuiEvent("skillCheckCancel", () => {
    setVisible(false);
    fetchNui("skillCheckOver", false);
  });

  const handleComplete = (success: boolean) => {
    if (!dataRef.current) return;
    playSound(cfg.sound, success ? 1.3 : 0.5);

    const { difficulty, inputs } = dataRef.current;
    if (!success || !Array.isArray(difficulty) || dataIndexRef.current >= difficulty.length - 1) {
      setVisible(false);
      return fetchNui("skillCheckOver", success);
    }

    dataIndexRef.current++;
    startRound(difficulty[dataIndexRef.current], inputs);
  };

  const { difficulty } = skillCheck;

  if (!visible) return null;
  return (
    <div className="center-screen">
      <div style={place}>
        <SkillGame
          key={skillCheck.round}
          n={cfg.parts.skill}
          size={skillCheck.difficultyOffset}
          speed={typeof difficulty === "object" ? difficulty.speedMultiplier : speeds[difficulty]}
          keyName={skillCheck.key}
          keys={skillCheck.keys}
          onDone={handleComplete}
        />
      </div>
    </div>
  );
};

export default SkillCheck;
