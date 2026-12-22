import { z } from "zod";

export const dayOfWeekSchema = z.enum([
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
]);

export const taskSchema = z
  .object({
    taskId: z.string().min(1).optional(),
    id: z.string().min(1).optional(),
    title: z.string().min(1),
    description: z.string().optional(),
    durationMinutes: z.number().int().min(0).optional(),
    frequency: z.string().min(1).optional(),
    dayOfWeek: z.array(dayOfWeekSchema).optional(),
    recommendedTime: z.string().optional(),
    equipmentNeeded: z.array(z.string()).optional(),
    customReminderTime: z.string().optional(),
    completedAt: z.string().datetime({ offset: true }).optional(),
    isCompleted: z.boolean().optional(),
    safetyNote: z.string().optional(),
    safetyNotes: z.string().optional(),
    sets: z.number().int().min(1).optional(),
    repetitions: z.number().int().min(1).optional(),
    restBetweenSets: z.string().optional(),
    mainVariation: z.string().optional(),
    easierVariation: z.string().optional(),
    progressionTip: z.string().optional(),
    holdDurationSeconds: z.number().int().min(1).optional(),
  })
  .strict()
  .refine((task) => Boolean(task.taskId || task.id), {
    message: "task must include either taskId or id",
    path: ["taskId"],
  });

export type TaskInput = z.infer<typeof taskSchema>;
