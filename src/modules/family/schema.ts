import { z } from "zod";
import { FEATURES } from "@/config/features";

export const pinSchema = z
  .string()
  .regex(/^\d{4}$/, "PIN must be exactly 4 digits.");

export const unlockParentSchema = z.object({
  familyId: z.string().min(1).optional(),
  pin: pinSchema,
});

export const selectChildSchema = z.object({
  childId: z.string().min(1),
});

export const createChildSchema = z.object({
  name: z.string().trim().min(1, "Child name is required.").max(40),
  grade: z
    .number()
    .int()
    .min(FEATURES.minGrade, `Grade must be between ${FEATURES.minGrade} and ${FEATURES.maxGrade}.`)
    .max(FEATURES.maxGrade, `Grade must be between ${FEATURES.minGrade} and ${FEATURES.maxGrade}.`),
  avatarKey: z.string().min(1).default("fox"),
});

export const updateChildSchema = z.object({
  name: z.string().trim().min(1).max(40).optional(),
  grade: z.number().int().min(FEATURES.minGrade).max(FEATURES.maxGrade).optional(),
  avatarKey: z.string().min(1).optional(),
});

export const updatePinSchema = z.object({
  currentPin: pinSchema,
  newPin: pinSchema,
});

export const adjustTokensSchema = z.object({
  childId: z.string().min(1),
  amount: z.number().int().refine((v) => v !== 0, "Amount cannot be zero."),
  note: z.string().trim().min(1, "Please add a short reason.").max(120),
});
