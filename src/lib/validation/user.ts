import { z } from "zod";

export const RESERVED_USERNAMES = [
  "admin",
  "root",
  "support",
  "system",
  "api",
  "login",
  "register",
  "dashboard",
  "courses",
  "onboarding",
] as const;

const RESERVED_USERNAME_SET = new Set<string>(RESERVED_USERNAMES);

/**
 * Validates and normalizes a unique platform username:
 * 3-24 lowercase alphanumeric characters or underscores, excluding reserved route/system slugs.
 */
export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(
    /^[a-z0-9_]{3,24}$/,
    "Username must be 3-24 characters using only lowercase letters, numbers, and underscores.",
  )
  .refine(
    (value) => !RESERVED_USERNAME_SET.has(value),
    "This username is reserved and cannot be used.",
  );

export const authProviderSchema = z.enum(["google", "password"]);
export type AuthProviderType = z.infer<typeof authProviderSchema>;

export const userRoleSchema = z.enum(["student", "admin"]);
export type UserRole = z.infer<typeof userRoleSchema>;

/**
 * Runtime guard for Firestore Timestamp instances (client or Admin SDK) or JS Date objects.
 */
export const firestoreTimestampSchema = z.custom<Date | { toDate: () => Date }>(
  (val) => {
    if (val instanceof Date) {
      return !Number.isNaN(val.getTime());
    }
    if (typeof val === "object" && val !== null) {
      const candidate = val as { toDate?: unknown };
      return typeof candidate.toDate === "function";
    }
    return false;
  },
  { message: "Expected a valid Firestore Timestamp or Date." },
);

/**
 * Exact contract for `users/{uid}` in Cloud Firestore (docs/SCHEMA.md).
 */
export const userProfileSchema = z.object({
  uid: z.string().min(1),
  username: usernameSchema,
  displayName: z.string().trim().min(1).max(80),
  email: z.string().trim().email(),
  authProvider: authProviderSchema,
  role: userRoleSchema,
  createdAt: firestoreTimestampSchema,
  lastLoginAt: firestoreTimestampSchema,
  loginCount: z.number().int().min(1),
});
export type UserProfile = z.infer<typeof userProfileSchema>;

/**
 * Exact contract for `usernames/{lowercase_username}` in Cloud Firestore.
 */
export const usernameReservationSchema = z.object({
  uid: z.string().min(1),
  createdAt: firestoreTimestampSchema,
});
export type UsernameReservation = z.infer<typeof usernameReservationSchema>;

export const loginInputSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});
export type LoginInput = z.infer<typeof loginInputSchema>;

export const registerInputSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters.")
    .max(80, "Display name must be 80 characters or fewer."),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password must be 128 characters or fewer."),
});
export type RegisterInput = z.infer<typeof registerInputSchema>;

export const onboardingInputSchema = z.object({
  username: usernameSchema,
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters.")
    .max(80, "Display name must be 80 characters or fewer."),
});
export type OnboardingInput = z.infer<typeof onboardingInputSchema>;

export const sessionTokenInputSchema = z.object({
  idToken: z.string().min(1, "Firebase ID token is required."),
});
export type SessionTokenInput = z.infer<typeof sessionTokenInputSchema>;
