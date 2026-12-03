import { z } from "zod";

export const setChildSubjectLevelSchema = z.object({
  childId: z.string().min(1),
  subjectId: z.string().min(1),
  targetLevel: z.number().int().min(1).max(20),
});

export type SetChildSubjectLevelInput = z.infer<typeof setChildSubjectLevelSchema>;
