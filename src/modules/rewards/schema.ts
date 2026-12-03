import { z } from "zod";

export const createRewardSchema = z.object({
  title: z.string().trim().min(1, "Reward title is required.").max(80),
  description: z.string().trim().max(240).optional().nullable(),
  icon: z.string().min(1).default("gift"),
  tokenCost: z.number().int().min(1, "Token cost must be at least 1.").max(100000),
  stock: z.number().int().min(0).max(999).optional().nullable(),
  isActive: z.boolean().default(true),
});

export const updateRewardSchema = z.object({
  title: z.string().trim().min(1).max(80).optional(),
  description: z.string().trim().max(240).optional().nullable(),
  icon: z.string().min(1).optional(),
  tokenCost: z.number().int().min(1).max(100000).optional(),
  stock: z.number().int().min(0).max(999).optional().nullable(),
  isActive: z.boolean().optional(),
});

export const reviewRedemptionSchema = z.object({
  parentNote: z.string().trim().max(240).optional().nullable(),
});
