export interface FeatureFlags {
  /** Leaderboard / sibling ranking is intentionally disabled in MVP. */
  enableRanking: boolean;
  /** MVP focuses on Grades 1-6. Can be expanded to 12 in future releases. */
  minGrade: number;
  maxGrade: number;
  /** Future multi-language switcher (en is active in MVP; add th later). */
  enableLocaleSwitcher: boolean;
}

export const FEATURES: FeatureFlags = {
  enableRanking: false,
  minGrade: 1,
  maxGrade: 6,
  enableLocaleSwitcher: false,
};
