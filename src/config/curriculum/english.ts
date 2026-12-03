import type { CurriculumSubjectSeed } from "./types";

export const ENGLISH_CURRICULUM: CurriculumSubjectSeed = {
  slug: "english",
  name: "English",
  icon: "book-open",
  colorToken: "subject-english",
  maxLevel: 6,
  sortOrder: 3,
  levels: [
    {
      level: 1,
      gradeHint: 1,
      title: "Phonics & Sight Words",
      description: "Blend letter sounds and read short illustrated sentences.",
      xpRequired: 0,
    },
    {
      level: 2,
      gradeHint: 2,
      title: "Story Reading & Sentences",
      description: "Write complete sentences with capitals and punctuation.",
      xpRequired: 100,
    },
    {
      level: 3,
      gradeHint: 3,
      title: "Grammar & Paragraphs",
      description: "Use nouns, verbs, adjectives, and organize clear paragraphs.",
      xpRequired: 250,
    },
    {
      level: 4,
      gradeHint: 4,
      title: "Vocabulary & Summarizing",
      description: "Find main ideas, context clues, and retell stories in your own words.",
      xpRequired: 450,
    },
    {
      level: 5,
      gradeHint: 5,
      title: "Creative & Opinion Writing",
      description: "Support ideas with evidence and craft engaging short stories.",
      xpRequired: 700,
    },
    {
      level: 6,
      gradeHint: 6,
      title: "Reading Analysis & Essays",
      description: "Analyze themes, compare texts, and write structured multi-paragraph essays.",
      xpRequired: 1000,
    },
  ],
};
