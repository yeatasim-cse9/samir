import { z } from "zod";

export const messageStatusSchema = z.enum(["unread", "read", "archived"]);
export type MessageStatus = z.infer<typeof messageStatusSchema>;

export const createContactMessageInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(100, "Name cannot exceed 100 characters."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(254, "Email address is too long."),
  subject: z
    .string()
    .trim()
    .min(3, "Subject must be at least 3 characters.")
    .max(160, "Subject cannot exceed 160 characters."),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters.")
    .max(4000, "Message cannot exceed 4000 characters."),
  // Hidden spam honeypot field — must stay empty for real users
  website: z.string().max(200).optional().default(""),
});

export type CreateContactMessageInput = z.infer<
  typeof createContactMessageInputSchema
>;

export const updateMessageStatusInputSchema = z.object({
  status: messageStatusSchema,
});

export type UpdateMessageStatusInput = z.infer<
  typeof updateMessageStatusInputSchema
>;

export const contactMessageSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(254),
  subject: z.string().min(3).max(160),
  message: z.string().min(10).max(4000),
  status: messageStatusSchema,
  uid: z.string().nullable(),
  createdAt: z.unknown(),
});

export type ContactMessage = z.infer<typeof contactMessageSchema>;
