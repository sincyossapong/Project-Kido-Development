export interface CurriculumLevelSeed {
  level: number;
  gradeHint: number;
  title: string;
  description: string;
  xpRequired: number;
}

export interface CurriculumSubjectSeed {
  slug: string;
  name: string;
  icon: string;
  colorToken: string;
  maxLevel: number;
  sortOrder: number;
  levels: CurriculumLevelSeed[];
}
