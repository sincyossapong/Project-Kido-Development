export type ActivityTypeKey = "HOMEWORK" | "EXAM" | "CHALLENGE";

export interface ActivityTypeConfig {
  key: ActivityTypeKey;
  label: string;
  shortLabel: string;
  description: string;
  defaultTokens: number;
  defaultXp: number;
  supportsScore: boolean;
  colorVar: string;
  softBgVar: string;
}

/**
 * Declarative registry for Activity Types.
 * To add a new type in the future (e.g., DAILY_HABIT, READING_LOG, PROJECT),
 * add a new entry here and include its key in ActivityTypeKey.
 */
export const ACTIVITY_TYPES: Record<ActivityTypeKey, ActivityTypeConfig> = {
  HOMEWORK: {
    key: "HOMEWORK",
    label: "Homework",
    shortLabel: "Homework",
    description: "Daily school worksheets, exercises, and study practice",
    defaultTokens: 15,
    defaultXp: 35,
    supportsScore: false,
    colorVar: "var(--type-homework)",
    softBgVar: "var(--type-homework-soft)",
  },
  EXAM: {
    key: "EXAM",
    label: "Exam",
    shortLabel: "Exam",
    description: "Quizzes, chapter tests, and graded assessments",
    defaultTokens: 40,
    defaultXp: 80,
    supportsScore: true,
    colorVar: "var(--type-exam)",
    softBgVar: "var(--type-exam-soft)",
  },
  CHALLENGE: {
    key: "CHALLENGE",
    label: "Challenge",
    shortLabel: "Challenge",
    description: "Bonus missions, streak goals, and creative quests",
    defaultTokens: 25,
    defaultXp: 50,
    supportsScore: false,
    colorVar: "var(--type-challenge)",
    softBgVar: "var(--type-challenge-soft)",
  },
};

export const ACTIVITY_TYPE_LIST: ActivityTypeConfig[] = Object.values(ACTIVITY_TYPES);
export const ACTIVITY_TYPE_KEYS = Object.keys(ACTIVITY_TYPES) as ActivityTypeKey[];
