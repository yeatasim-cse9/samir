import { z } from "zod";
import { firestoreTimestampSchema } from "./user";

/**
 * Exact contract for `userProgress/{uid}_{courseId}` in Cloud Firestore (docs/SCHEMA.md).
 */
export const userProgressSchema = z.object({
  uid: z.string().min(1),
  courseId: z.string().min(1),
  completedTopicIds: z.array(z.string().min(1)),
  lastTopicId: z.string(),
  simulationLaunchCount: z.number().int().min(0),
  updatedAt: firestoreTimestampSchema,
});
export type UserProgress = z.infer<typeof userProgressSchema>;

/**
 * Exact contract for `analytics/global` in Cloud Firestore (docs/SCHEMA.md).
 */
export const analyticsGlobalSchema = z.object({
  totalStudents: z.number().int().min(0),
  totalSimulationsOpened: z.number().int().min(0),
  updatedAt: firestoreTimestampSchema,
});
export type AnalyticsGlobal = z.infer<typeof analyticsGlobalSchema>;

export const completeTopicInputSchema = z.object({
  courseId: z.string().trim().min(1, "courseId is required.").max(128),
  topicId: z.string().trim().min(1, "topicId is required.").max(128),
  completed: z.boolean(),
});
export type CompleteTopicInput = z.infer<typeof completeTopicInputSchema>;

export const launchSimulationInputSchema = z.object({
  courseId: z.string().trim().min(1, "courseId is required.").max(128),
  topicId: z.string().trim().min(1, "topicId is required.").max(128),
});
export type LaunchSimulationInput = z.infer<typeof launchSimulationInputSchema>;
