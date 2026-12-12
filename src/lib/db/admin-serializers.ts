import {
  Timestamp,
  type DocumentData,
  type Firestore,
} from "firebase-admin/firestore";
import type { MessageStatus } from "@/lib/validation";
import type {
  MessagesPageData,
  SerializedContactMessage,
  SerializedCourse,
  SerializedStudent,
  SerializedTopic,
  StudentsPageData,
} from "./types";

export * from "./types";

export function timestampToIso(value: unknown): string | null {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof (value as { toDate: unknown }).toDate === "function"
  ) {
    const dt = (value as { toDate: () => Date }).toDate();
    return Number.isNaN(dt.getTime()) ? null : dt.toISOString();
  }
  return null;
}

export function serializeCourse(
  id: string,
  data: DocumentData,
): SerializedCourse {
  return {
    id,
    title: typeof data.title === "string" ? data.title : "",
    slug: typeof data.slug === "string" ? data.slug : "",
    description: typeof data.description === "string" ? data.description : "",
    thumbnailUrl: typeof data.thumbnailUrl === "string" ? data.thumbnailUrl : "",
    order: typeof data.order === "number" ? data.order : 0,
    isPublished: data.isPublished === true,
    topicCount: typeof data.topicCount === "number" ? data.topicCount : 0,
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
  };
}

export function serializeTopic(
  id: string,
  data: DocumentData,
): SerializedTopic {
  const sim = (data.simulation ?? {}) as Record<string, unknown>;
  return {
    id,
    title: typeof data.title === "string" ? data.title : "",
    slug: typeof data.slug === "string" ? data.slug : "",
    order: typeof data.order === "number" ? data.order : 0,
    summary: typeof data.summary === "string" ? data.summary : "",
    readingTimeMin:
      typeof data.readingTimeMin === "number" && data.readingTimeMin >= 1
        ? data.readingTimeMin
        : 1,
    contentMarkdown:
      typeof data.contentMarkdown === "string" ? data.contentMarkdown : "",
    isPublished: data.isPublished === true,
    simulation: {
      enabled: sim.enabled === true,
      storagePath: typeof sim.storagePath === "string" ? sim.storagePath : "",
      publicUrl: typeof sim.publicUrl === "string" ? sim.publicUrl : "",
      version: typeof sim.version === "number" ? sim.version : 0,
      updatedAt: timestampToIso(sim.updatedAt),
    },
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
  };
}

export function serializeStudent(
  id: string,
  data: DocumentData,
): SerializedStudent {
  return {
    uid: typeof data.uid === "string" ? data.uid : id,
    username: typeof data.username === "string" ? data.username : "",
    displayName: typeof data.displayName === "string" ? data.displayName : "",
    email: typeof data.email === "string" ? data.email : "",
    authProvider: data.authProvider === "google" ? "google" : "password",
    role: data.role === "admin" ? "admin" : "student",
    loginCount: typeof data.loginCount === "number" ? data.loginCount : 1,
    createdAt: timestampToIso(data.createdAt),
    lastLoginAt: timestampToIso(data.lastLoginAt),
  };
}

const STUDENTS_PAGE_LIMIT = 20;

export async function fetchStudentsPage(
  db: Firestore,
  cursor: string | null = null,
): Promise<StudentsPageData> {
  const usersCol = db.collection("users");
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  let pageQuery = usersCol
    .orderBy("lastLoginAt", "desc")
    .limit(STUDENTS_PAGE_LIMIT + 1);

  if (cursor) {
    const cursorSnap = await usersCol.doc(cursor).get();
    if (cursorSnap.exists) {
      pageQuery = pageQuery.startAfter(cursorSnap);
    }
  }

  const [totalCountSnap, activeTodaySnap, pageSnap] = await Promise.all([
    usersCol.count().get(),
    usersCol
      .where("lastLoginAt", ">=", Timestamp.fromDate(startOfToday))
      .count()
      .get(),
    pageQuery.get(),
  ]);

  const docs = pageSnap.docs;
  const hasNextPage = docs.length > STUDENTS_PAGE_LIMIT;
  const visibleDocs = hasNextPage ? docs.slice(0, STUDENTS_PAGE_LIMIT) : docs;
  const students = visibleDocs.map((doc) => serializeStudent(doc.id, doc.data()));
  const nextCursor = hasNextPage
    ? (visibleDocs[visibleDocs.length - 1]?.id ?? null)
    : null;

  return {
    students,
    totalStudents: totalCountSnap.data().count,
    activeToday: activeTodaySnap.data().count,
    nextCursor,
    hasNextPage,
  };
}

export function serializeContactMessage(
  id: string,
  data: DocumentData,
): SerializedContactMessage {
  const rawStatus = data.status;
  const status: MessageStatus =
    rawStatus === "read" || rawStatus === "archived" ? rawStatus : "unread";

  return {
    id,
    name: typeof data.name === "string" ? data.name : "",
    email: typeof data.email === "string" ? data.email : "",
    subject: typeof data.subject === "string" ? data.subject : "",
    message: typeof data.message === "string" ? data.message : "",
    status,
    uid: typeof data.uid === "string" ? data.uid : null,
    createdAt: timestampToIso(data.createdAt),
  };
}

const MESSAGES_PAGE_LIMIT = 20;

export async function fetchMessagesPage(
  db: Firestore,
  statusFilter: MessageStatus | null = null,
  cursor: string | null = null,
): Promise<MessagesPageData> {
  const messagesCol = db.collection("contactMessages");

  let pageQuery = statusFilter
    ? messagesCol
        .where("status", "==", statusFilter)
        .orderBy("createdAt", "desc")
        .limit(MESSAGES_PAGE_LIMIT + 1)
    : messagesCol.orderBy("createdAt", "desc").limit(MESSAGES_PAGE_LIMIT + 1);

  if (cursor) {
    const cursorSnap = await messagesCol.doc(cursor).get();
    if (cursorSnap.exists) {
      pageQuery = pageQuery.startAfter(cursorSnap);
    }
  }

  const [unreadCountSnap, pageSnap] = await Promise.all([
    messagesCol.where("status", "==", "unread").count().get(),
    pageQuery.get(),
  ]);

  const docs = pageSnap.docs;
  const hasNextPage = docs.length > MESSAGES_PAGE_LIMIT;
  const visibleDocs = hasNextPage ? docs.slice(0, MESSAGES_PAGE_LIMIT) : docs;
  const messages = visibleDocs.map((doc) =>
    serializeContactMessage(doc.id, doc.data()),
  );
  const nextCursor = hasNextPage
    ? (visibleDocs[visibleDocs.length - 1]?.id ?? null)
    : null;

  return {
    messages,
    unreadCount: unreadCountSnap.data().count,
    nextCursor,
    hasNextPage,
  };
}
