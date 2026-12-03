export interface LevelDefinitionLike {
  level: number;
  gradeHint: number;
  title: string;
  description: string;
  xpRequired: number;
}

export interface ComputedLevelProgress<T extends LevelDefinitionLike = LevelDefinitionLike> {
  currentXp: number;
  currentLevel: number;
  maxLevel: number;
  isMaxLevel: boolean;
  currentDef: T;
  nextDef: T | null;
  xpIntoLevel: number;
  xpNeededForNext: number;
  percentToNext: number;
}

/**
 * Pure, data-driven level calculator.
 * Works identically for MVP Grade 1–6 (6 levels) and future tracks (e.g., Lv 1–20 Calculus).
 */
export function calculateLevelProgress<T extends LevelDefinitionLike>(
  rawXp: number,
  levelDefs: T[]
): ComputedLevelProgress<T> {
  if (levelDefs.length === 0) {
    throw new Error("At least one KnowledgeLevelDef is required to compute level progress.");
  }

  const sorted = [...levelDefs].sort((a, b) => a.level - b.level);
  const currentXp = Math.max(0, Math.floor(rawXp));

  let activeIndex = 0;
  for (let i = 0; i < sorted.length; i++) {
    if (currentXp >= sorted[i].xpRequired) {
      activeIndex = i;
    } else {
      break;
    }
  }

  const currentDef = sorted[activeIndex];
  const nextDef = sorted[activeIndex + 1] ?? null;
  const maxLevel = sorted[sorted.length - 1].level;

  if (!nextDef) {
    return {
      currentXp,
      currentLevel: currentDef.level,
      maxLevel,
      isMaxLevel: true,
      currentDef,
      nextDef: null,
      xpIntoLevel: Math.max(0, currentXp - currentDef.xpRequired),
      xpNeededForNext: 0,
      percentToNext: 100,
    };
  }

  const span = Math.max(1, nextDef.xpRequired - currentDef.xpRequired);
  const xpIntoLevel = Math.max(0, currentXp - currentDef.xpRequired);
  const xpNeededForNext = Math.max(0, nextDef.xpRequired - currentXp);
  const percentToNext = Math.min(100, Math.max(0, Math.round((xpIntoLevel / span) * 100)));

  return {
    currentXp,
    currentLevel: currentDef.level,
    maxLevel,
    isMaxLevel: false,
    currentDef,
    nextDef,
    xpIntoLevel,
    xpNeededForNext,
    percentToNext,
  };
}
