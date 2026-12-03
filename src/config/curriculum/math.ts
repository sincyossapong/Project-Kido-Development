import type { CurriculumSubjectSeed } from "./types";

/**
 * Math Knowledge Scale — MVP covers Grade 1–6 (Levels 1–6).
 * Future roadmap: append Levels 7–20 (e.g., Lv 7 Integers, ..., Lv 12 Algebra, ..., Lv 20 Calculus)
 * and update maxLevel without changing UI or level engine code.
 */
export const MATH_CURRICULUM: CurriculumSubjectSeed = {
  slug: "math",
  name: "Math",
  icon: "calculator",
  colorToken: "subject-math",
  maxLevel: 6,
  sortOrder: 1,
  levels: [
    {
      level: 1,
      gradeHint: 1,
      title: "Addition & Subtraction",
      description: "Count, add, and subtract numbers up to 20 with confidence.",
      xpRequired: 0,
    },
    {
      level: 2,
      gradeHint: 2,
      title: "Place Value & 2-Digit Math",
      description: "Regroup tens and ones to add and subtract up to 100.",
      xpRequired: 100,
    },
    {
      level: 3,
      gradeHint: 3,
      title: "Multiplication & Division",
      description: "Master times tables, equal groups, and basic division.",
      xpRequired: 250,
    },
    {
      level: 4,
      gradeHint: 4,
      title: "Fractions & Decimals",
      description: "Compare equivalent fractions, mixed numbers, and tenths.",
      xpRequired: 450,
    },
    {
      level: 5,
      gradeHint: 5,
      title: "Geometry & Measurement",
      description: "Calculate area, perimeter, angles, and multi-step word problems.",
      xpRequired: 700,
    },
    {
      level: 6,
      gradeHint: 6,
      title: "Ratios & Pre-Algebra",
      description: "Solve ratios, percentages, proportions, and simple equations.",
      xpRequired: 1000,
    },
  ],
};
