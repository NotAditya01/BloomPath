import { z } from "zod";
import { taskSchema } from "./taskSchema.js";

export const roadmapCategorySchema = z.enum([
  "fitness",
  "sleep",
  "skincare",
  "haircare",
  "nutrition",
  "hydration",
  "ergonomics",
  "mental",
  "study",
  "wellness",
  "eyecare",
  "other",
]);

export const milestoneSchema = z
  .object({
    weekNumber: z.number().int().min(1).optional(),
    week: z.number().int().min(1).optional(),
    title: z.string().optional(),
    rewardBadge: z.string().optional(),
    goal: z.string().optional(),
    isAchieved: z.boolean().optional(),
    achievedAt: z.string().datetime({ offset: true }).optional(),
  })
  .strict()
  .refine((m) => m.weekNumber !== undefined || m.week !== undefined, {
    message: "milestone must include either weekNumber or week",
    path: ["weekNumber"],
  });

export const phaseSchema = z
  .object({
    phaseNumber: z.number().int().min(1),
    title: z.string().min(1),
    description: z.string().optional(),
    weeks: z.string().optional(),
    durationWeeks: z.number().int().min(1).optional(),
    tasks: z.array(taskSchema).min(1),
  })
  .strict();

export const roadmapSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    category: roadmapCategorySchema,
    description: z.string().optional(),
    targetAudience: z.string().optional(),
    estimatedDurationWeeks: z.number().int().min(1),
    safetyDisclaimer: z.string().min(1),
    weeklySchedule: z.record(z.string(), z.unknown()).optional(),
    createdAt: z.string().datetime({ offset: true }).optional(),
    milestones: z.array(milestoneSchema).min(1),
    phases: z.array(phaseSchema).min(1),
  })
  .strict();

export type RoadmapCategory = z.infer<typeof roadmapCategorySchema>;
export type MilestoneInput = z.infer<typeof milestoneSchema>;
export type PhaseInput = z.infer<typeof phaseSchema>;
export type RoadmapInput = z.infer<typeof roadmapSchema>;
