import { z } from "zod";
import { ACTIVITY_TYPE_KEYS } from "@/config/activity-types";

export const activityTypeSchema = z.enum(
  ACTIVITY_TYPE_KEYS as [string, ...string[]]
);

export const createActivitySchema = z.object({
  childIds: z.array(z.string().min(1)).min(1, "Select at least one child."),
  type: activityTypeSchema,
  title: z.string().trim().min(1, "Title is required.").max(100),
  description: z.string().trim().max(400).optional().nullable(),
  subjectId: z.string().min(1).optional().nullable(),
  tokenReward: z.number().int().min(1, "Token reward must be at least 1.").max(10000),
  xpReward: z.number().int().min(0).max(2000).default(35),
  dueDate: z.string().optional().nullable(),
});

export const submitActivitySchema = z.object({
  submissionNote: z.string().trim().max(240).optional().nullable(),
});

export const approveActivitySchema = z.object({
  scoreLabel: z.string().trim().max(32).optional().nullable(),
});

export const returnActivitySchema = z.object({
  note: z.string().trim().max(240).optional().nullable(),
});
