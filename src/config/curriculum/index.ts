import { ENGLISH_CURRICULUM } from "./english";
import { LIFE_SKILLS_CURRICULUM } from "./life-skills";
import { MATH_CURRICULUM } from "./math";
import { SCIENCE_CURRICULUM } from "./science";
import type { CurriculumSubjectSeed } from "./types";

/**
 * Master list of Grade 1–6 Knowledge Subjects seeded into the database.
 * Add new subjects (e.g., Thai, Coding, Music) here and run `npm run db:seed`.
 */
export const DEFAULT_CURRICULUM: CurriculumSubjectSeed[] = [
  MATH_CURRICULUM,
  SCIENCE_CURRICULUM,
  ENGLISH_CURRICULUM,
  LIFE_SKILLS_CURRICULUM,
];

export type { CurriculumLevelSeed, CurriculumSubjectSeed } from "./types";
