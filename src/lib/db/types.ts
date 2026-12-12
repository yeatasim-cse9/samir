import type { AuthProviderType, MessageStatus, UserRole } from "@/lib/validation";

export interface SerializedCourse {
  id: string;
  title: string;
  slug: string;
  description: string;
  thumbnailUrl: string;
  order: number;
  isPublished: boolean;
  topicCount: number;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface SerializedTopicSimulation {
  enabled: boolean;
  storagePath: string;
  publicUrl: string;
  version: number;
  updatedAt: string | null;
}

export interface SerializedTopic {
  id: string;
  title: string;
  slug: string;
  order: number;
  summary: string;
  readingTimeMin: number;
  contentMarkdown: string;
  isPublished: boolean;
  simulation: SerializedTopicSimulation;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface SerializedStudent {
  uid: string;
  username: string;
  displayName: string;
  email: string;
  authProvider: AuthProviderType;
  role: UserRole;
  loginCount: number;
  createdAt: string | null;
  lastLoginAt: string | null;
}

export interface StudentsPageData {
  students: SerializedStudent[];
  totalStudents: number;
  activeToday: number;
  nextCursor: string | null;
  hasNextPage: boolean;
}

export interface SerializedContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  uid: string | null;
  createdAt: string | null;
}

export interface MessagesPageData {
  messages: SerializedContactMessage[];
  unreadCount: number;
  nextCursor: string | null;
  hasNextPage: boolean;
}

export interface StudentCourseProgressSummary {
  course: SerializedCourse;
  publishedTopicCount: number;
  completedCount: number;
  lastTopicId: string;
}

export interface StudentCourseProgress {
  completedTopicIds: string[];
  lastTopicId: string;
  simulationLaunchCount: number;
}

export interface PublishedCourseWithTopics {
  course: SerializedCourse;
  topics: SerializedTopic[];
  progress: StudentCourseProgress;
}

export interface TopicNavLink {
  title: string;
  slug: string;
}

export interface PublishedTopicDetail {
  course: SerializedCourse;
  topic: SerializedTopic;
  prevTopic: TopicNavLink | null;
  nextTopic: TopicNavLink | null;
  isCompleted: boolean;
  preferDirectCdn: boolean;
}

export function estimateReadingTimeMin(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
}

export function slugifyTitle(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
