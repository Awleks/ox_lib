interface CustomGameDifficulty {
  areaSize: number;
  speedMultiplier: number;
}

export type GameDifficulty = "easy" | "medium" | "hard" | CustomGameDifficulty;

export interface SkillCheckProps {
  /** Goes up with every check, so each one starts fresh. */
  round: number;
  difficultyOffset: number;
  difficulty: GameDifficulty;
  keys?: string[];
  key: string;
}
