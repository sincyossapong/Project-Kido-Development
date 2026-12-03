import type { CurriculumSubjectSeed } from "./types";

export const LIFE_SKILLS_CURRICULUM: CurriculumSubjectSeed = {
  slug: "life-skills",
  name: "Life Skills",
  icon: "compass",
  colorToken: "subject-life",
  maxLevel: 6,
  sortOrder: 4,
  levels: [
    {
      level: 1,
      gradeHint: 1,
      title: "Daily Routines & Kindness",
      description: "Tidy up toys, brush teeth on time, and practice polite words.",
      xpRequired: 0,
    },
    {
      level: 2,
      gradeHint: 2,
      title: "Self-Care & Helping Hands",
      description: "Pack your own school bag and help with simple family chores.",
      xpRequired: 100,
    },
    {
      level: 3,
      gradeHint: 3,
      title: "Focus & Responsibility",
      description: "Finish homework before screen time and keep track of belongings.",
      xpRequired: 250,
    },
    {
      level: 4,
      gradeHint: 4,
      title: "Teamwork & Problem Solving",
      description: "Communicate calmly, cooperate with others, and bounce back from mistakes.",
      xpRequired: 450,
    },
    {
      level: 5,
      gradeHint: 5,
      title: "Planning & Smart Saving",
      description: "Plan weekly goals and save tokens toward bigger rewards.",
      xpRequired: 700,
    },
    {
      level: 6,
      gradeHint: 6,
      title: "Independence & Leadership",
      description: "Manage study schedules independently and set a great example.",
      xpRequired: 1000,
    },
  ],
};
