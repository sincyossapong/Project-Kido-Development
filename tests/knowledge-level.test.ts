import { describe, expect, it } from "vitest";
import { MATH_CURRICULUM } from "@/config/curriculum/math";
import { calculateLevelProgress } from "@/modules/knowledge/level-engine";

describe("Knowledge Level Scale Engine", () => {
  it("computes Grade 1-6 Math level boundaries accurately", () => {
    const start = calculateLevelProgress(0, MATH_CURRICULUM.levels);
    expect(start.currentLevel).toBe(1);
    expect(start.currentDef.title).toBe("Addition & Subtraction");
    expect(start.xpNeededForNext).toBe(100);
    expect(start.percentToNext).toBe(0);

    const midLv2 = calculateLevelProgress(175, MATH_CURRICULUM.levels);
    expect(midLv2.currentLevel).toBe(2);
    expect(midLv2.currentDef.title).toBe("Place Value & 2-Digit Math");
    expect(midLv2.xpIntoLevel).toBe(75);
    expect(midLv2.xpNeededForNext).toBe(75);
    expect(midLv2.percentToNext).toBe(50);

    const maxLv = calculateLevelProgress(1500, MATH_CURRICULUM.levels);
    expect(maxLv.currentLevel).toBe(6);
    expect(maxLv.isMaxLevel).toBe(true);
    expect(maxLv.percentToNext).toBe(100);
    expect(maxLv.nextDef).toBeNull();
  });

  it("scales seamlessly to future Level 20 (Calculus) tracks without code changes", () => {
    const futureLevels = Array.from({ length: 20 }, (_, i) => ({
      level: i + 1,
      gradeHint: Math.min(12, i + 1),
      title: i === 0 ? "Add & Minus" : i === 19 ? "Calculus" : `Math Topic ${i + 1}`,
      description: `Level ${i + 1} mastery`,
      xpRequired: i * 100,
    }));

    const lv20 = calculateLevelProgress(1950, futureLevels);
    expect(lv20.currentLevel).toBe(20);
    expect(lv20.currentDef.title).toBe("Calculus");
    expect(lv20.isMaxLevel).toBe(true);
  });
});
