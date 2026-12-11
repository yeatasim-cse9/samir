import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { serializeCourse, serializeTopic } from "@/lib/db/admin-serializers";
import { assertSafeStorageSegment } from "@/lib/storage";
import type {
  PublishedCourseWithTopics,
  PublishedTopicDetail,
  StudentCourseProgress,
  StudentCourseProgressSummary,
} from "@/lib/db/types";
import { slugSchema } from "@/lib/validation";

function parseCourseProgress(
  data: Record<string, unknown> | undefined,
): StudentCourseProgress {
  if (!data) {
    return {
      completedTopicIds: [],
      lastTopicId: "",
      simulationLaunchCount: 0,
    };
  }

  return {
    completedTopicIds: Array.isArray(data.completedTopicIds)
      ? data.completedTopicIds.filter(
          (item): item is string => typeof item === "string",
        )
      : [],
    lastTopicId: typeof data.lastTopicId === "string" ? data.lastTopicId : "",
    simulationLaunchCount:
      typeof data.simulationLaunchCount === "number"
        ? data.simulationLaunchCount
        : 0,
  };
}

/**
 * Fetches all published courses ordered by `order ASC`, computes exact
 * publishedTopicCount per course, and merges the student's progress.
 */
export async function listPublishedCoursesWithProgress(
  uid: string,
): Promise<StudentCourseProgressSummary[]> {
  if (!isFirebaseAdminConfigured()) {
    return [];
  }

  const db = getAdminDb();
  const [coursesSnap, progressSnap] = await Promise.all([
    db
      .collection("courses")
      .where("isPublished", "==", true)
      .orderBy("order", "asc")
      .get(),
    db.collection("userProgress").where("uid", "==", uid).get(),
  ]);

  if (coursesSnap.empty) {
    return [];
  }

  const progressByCourseId = new Map<string, StudentCourseProgress>();
  for (const doc of progressSnap.docs) {
    const data = doc.data();
    if (typeof data.courseId === "string") {
      progressByCourseId.set(data.courseId, parseCourseProgress(data));
    }
  }

  const summaries = await Promise.all(
    coursesSnap.docs.map(async (courseDoc) => {
      const course = serializeCourse(courseDoc.id, courseDoc.data());
      const publishedTopicsSnap = await courseDoc.ref
        .collection("topics")
        .where("isPublished", "==", true)
        .select()
        .get();

      const publishedIds = new Set(publishedTopicsSnap.docs.map((d) => d.id));
      const progress = progressByCourseId.get(course.id);
      const completedCount = progress
        ? progress.completedTopicIds.filter((id) => publishedIds.has(id)).length
        : 0;

      return {
        course,
        publishedTopicCount: publishedTopicsSnap.size,
        completedCount,
        lastTopicId: progress?.lastTopicId ?? "",
      };
    }),
  );

  return summaries;
}

/**
 * Resolves a published course by `courseSlug`, lists ordered published topics,
 * and attaches the student's `userProgress/{uid}_{courseId}`.
 */
export async function getPublishedCourseBySlug(
  courseSlug: string,
  uid: string,
): Promise<PublishedCourseWithTopics | null> {
  if (!isFirebaseAdminConfigured()) {
    return null;
  }

  const slugCheck = slugSchema.safeParse(courseSlug);
  if (!slugCheck.success) {
    return null;
  }

  const db = getAdminDb();
  const courseSnap = await db
    .collection("courses")
    .where("isPublished", "==", true)
    .where("slug", "==", slugCheck.data)
    .limit(1)
    .get();

  const courseDoc = courseSnap.docs[0];
  if (!courseDoc) {
    return null;
  }

  const course = serializeCourse(courseDoc.id, courseDoc.data());
  const [topicsSnap, progressSnap] = await Promise.all([
    courseDoc.ref
      .collection("topics")
      .where("isPublished", "==", true)
      .orderBy("order", "asc")
      .get(),
    db.collection("userProgress").doc(`${uid}_${course.id}`).get(),
  ]);

  const topics = topicsSnap.docs.map((doc) =>
    serializeTopic(doc.id, doc.data()),
  );
  const progress = parseCourseProgress(
    progressSnap.exists ? progressSnap.data() : undefined,
  );

  return { course, topics, progress };
}

/**
 * Resolves a published topic inside a published course by slugs along with
 * previous/next published topics and completion state.
 */
export async function getPublishedTopicBySlugs(
  courseSlug: string,
  topicSlug: string,
  uid: string,
): Promise<PublishedTopicDetail | null> {
  const topicSlugCheck = slugSchema.safeParse(topicSlug);
  if (!topicSlugCheck.success) {
    return null;
  }

  const courseBundle = await getPublishedCourseBySlug(courseSlug, uid);
  if (!courseBundle) {
    return null;
  }

  const { course, topics, progress } = courseBundle;
  const index = topics.findIndex((t) => t.slug === topicSlugCheck.data);
  if (index === -1) {
    return null;
  }

  const topic = topics[index]!;
  const prev = index > 0 ? topics[index - 1] : undefined;
  const next = index < topics.length - 1 ? topics[index + 1] : undefined;

  return {
    course,
    topic,
    prevTopic: prev ? { title: prev.title, slug: prev.slug } : null,
    nextTopic: next ? { title: next.title, slug: next.slug } : null,
    isCompleted: progress.completedTopicIds.includes(topic.id),
    preferDirectCdn:
      (process.env.STORAGE_PROVIDER ?? "supabase").trim().toLowerCase() ===
      "r2",
  };
}

export async function verifyPublishedTopicForStudent(
  rawCourseId: string,
  rawTopicId: string,
): Promise<
  | {
      ok: true;
      courseId: string;
      topicId: string;
      topicData: Record<string, unknown>;
    }
  | { ok: false; status: 400 | 403 | 404; error: string }
> {
  let courseId: string;
  let topicId: string;
  try {
    courseId = assertSafeStorageSegment(rawCourseId, "courseId");
    topicId = assertSafeStorageSegment(rawTopicId, "topicId");
  } catch (err) {
    return {
      ok: false,
      status: 400,
      error: err instanceof Error ? err.message : "Invalid ID.",
    };
  }

  const db = getAdminDb();
  const courseRef = db.collection("courses").doc(courseId);
  const topicRef = courseRef.collection("topics").doc(topicId);
  const [courseSnap, topicSnap] = await Promise.all([
    courseRef.get(),
    topicRef.get(),
  ]);

  if (!courseSnap.exists || !topicSnap.exists) {
    return { ok: false, status: 404, error: "Course or topic not found." };
  }

  if (
    courseSnap.data()?.isPublished !== true ||
    topicSnap.data()?.isPublished !== true
  ) {
    return {
      ok: false,
      status: 403,
      error: "This lesson is not published.",
    };
  }

  return {
    ok: true,
    courseId,
    topicId,
    topicData: (topicSnap.data() ?? {}) as Record<string, unknown>,
  };
}
