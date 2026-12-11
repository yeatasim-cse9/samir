import { z } from "zod";
import { firestoreTimestampSchema } from "./user";

/**
 * URL-safe lowercase slug: 2-80 chars using lowercase letters, digits, and single hyphens.
 */
export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Slug must be at least 2 characters.")
  .max(80, "Slug must be 80 characters or fewer.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must contain only lowercase letters, numbers, and single hyphens.",
  );

const optionalUrlSchema = z.union([
  z.literal(""),
  z.string().trim().url("Must be a valid URL."),
]);

/**
 * Exact contract for `topic.simulation` sub-object (docs/SCHEMA.md).
 */
export const topicSimulationSchema = z.object({
  enabled: z.boolean(),
  storagePath: z.string(),
  publicUrl: optionalUrlSchema,
  version: z.number().int().min(0),
  updatedAt: firestoreTimestampSchema.nullable(),
});
export type TopicSimulation = z.infer<typeof topicSimulationSchema>;

/**
 * Exact contract for `courses/{courseId}` in Cloud Firestore (docs/SCHEMA.md).
 */
export const courseSchema = z.object({
  title: z.string().trim().min(1).max(160),
  slug: slugSchema,
  description: z.string().trim().max(2000),
  thumbnailUrl: optionalUrlSchema,
  order: z.number().int().min(0),
  isPublished: z.boolean(),
  topicCount: z.number().int().min(0),
  createdAt: firestoreTimestampSchema,
  updatedAt: firestoreTimestampSchema,
});
export type Course = z.infer<typeof courseSchema>;

export const createCourseInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Course title is required.")
    .max(160, "Course title must be 160 characters or fewer."),
  slug: slugSchema,
  description: z.string().trim().max(2000).default(""),
  thumbnailUrl: optionalUrlSchema.default(""),
  order: z.number().int().min(0).default(0),
  isPublished: z.boolean().default(false),
});
export type CreateCourseInput = z.infer<typeof createCourseInputSchema>;

export const updateCourseInputSchema = createCourseInputSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one course field must be provided to update.",
  );
export type UpdateCourseInput = z.infer<typeof updateCourseInputSchema>;

/**
 * Exact contract for `courses/{courseId}/topics/{topicId}` in Cloud Firestore (docs/SCHEMA.md).
 */
export const topicSchema = z.object({
  title: z.string().trim().min(1).max(160),
  slug: slugSchema,
  order: z.number().int().min(0),
  summary: z.string().trim().max(500),
  readingTimeMin: z.number().int().min(1),
  contentMarkdown: z.string(),
  isPublished: z.boolean(),
  simulation: topicSimulationSchema,
  createdAt: firestoreTimestampSchema,
  updatedAt: firestoreTimestampSchema,
});
export type Topic = z.infer<typeof topicSchema>;

export const createTopicInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Topic title is required.")
    .max(160, "Topic title must be 160 characters or fewer."),
  slug: slugSchema,
  order: z.number().int().min(0).default(0),
  summary: z.string().trim().max(500).default(""),
  readingTimeMin: z.number().int().min(1).optional(),
  contentMarkdown: z.string().default(""),
  isPublished: z.boolean().default(false),
});
export type CreateTopicInput = z.infer<typeof createTopicInputSchema>;

export const updateTopicInputSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Topic title cannot be empty.")
      .max(160, "Topic title must be 160 characters or fewer.")
      .optional(),
    slug: slugSchema.optional(),
    order: z.number().int().min(0).optional(),
    summary: z.string().trim().max(500).optional(),
    readingTimeMin: z.number().int().min(1).optional(),
    contentMarkdown: z.string().optional(),
    isPublished: z.boolean().optional(),
    simulation: topicSimulationSchema.optional(),
    simulationEnabled: z.boolean().optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one topic field must be provided to update.",
  );
export type UpdateTopicInput = z.infer<typeof updateTopicInputSchema>;
