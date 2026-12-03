import type { CurriculumSubjectSeed } from "./types";

export const SCIENCE_CURRICULUM: CurriculumSubjectSeed = {
  slug: "science",
  name: "Science",
  icon: "flask",
  colorToken: "subject-science",
  maxLevel: 6,
  sortOrder: 2,
  levels: [
    {
      level: 1,
      gradeHint: 1,
      title: "Living Things & Senses",
      description: "Explore plants, animals, weather, and the five senses.",
      xpRequired: 0,
    },
    {
      level: 2,
      gradeHint: 2,
      title: "Habitats & Matter",
      description: "Identify solids, liquids, gases, and where animals live.",
      xpRequired: 100,
    },
    {
      level: 3,
      gradeHint: 3,
      title: "Forces, Magnets & Life Cycles",
      description: "Understand push/pull forces, magnetism, and plant life cycles.",
      xpRequired: 250,
    },
    {
      level: 4,
      gradeHint: 4,
      title: "Energy, Light & Sound",
      description: "Investigate how light travels, sound vibrates, and energy transfers.",
      xpRequired: 450,
    },
    {
      level: 5,
      gradeHint: 5,
      title: "Ecosystems & Earth Systems",
      description: "Study food webs, the water cycle, and Earth's changing surface.",
      xpRequired: 700,
    },
    {
      level: 6,
      gradeHint: 6,
      title: "Electricity, Cells & Space",
      description: "Build simple circuits, learn cell basics, and explore the solar system.",
      xpRequired: 1000,
    },
  ],
};
