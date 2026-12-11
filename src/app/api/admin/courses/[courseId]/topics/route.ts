import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdminApiContext } from "@/lib/auth/session";
import {
  estimateReadingTimeMin,
  serializeTopic,
} from "@/lib/db/admin-serializers";
import { assertSafeStorageSegment } from "@/lib/storage";
import { createTopicInputSchema } from "@/lib/validation";

type TopicsRouteContext = { params: Promise<{ courseId: string }> };

export async function GET(_request: Request, context: TopicsRouteContext) {
  const ctx = await requireAdminApiContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }

  const { courseId } = await context.params;
  let safeCourseId: string;
  try {
    safeCourseId = assertSafeStorageSegment(courseId, "courseId");
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid courseId." },
      { status: 400 },
    );
  }

  const courseRef = ctx.db.collection("courses").doc(safeCourseId);
  const courseSnap = await courseRef.get();
  if (!courseSnap.exists) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  const topicsSnap = await courseRef
    .collection("topics")
    .orderBy("order", "asc")
    .get();

  const topics = topicsSnap.docs.map((doc) => serializeTopic(doc.id, doc.data()));
  return NextResponse.json({ topics }, { status: 200 });
}

export async function POST(request: Request, context: TopicsRouteContext) {
  const ctx = await requireAdminApiContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }

  const { courseId } = await context.params;
  let safeCourseId: string;
  try {
    safeCourseId = assertSafeStorageSegment(courseId, "courseId");
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid courseId." },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = createTopicInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const courseRef = ctx.db.collection("courses").doc(safeCourseId);
  const courseSnap = await courseRef.get();
  if (!courseSnap.exists) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  const slugConflict = await courseRef
    .collection("topics")
    .where("slug", "==", parsed.data.slug)
    .limit(1)
    .get();

  if (!slugConflict.empty) {
    return NextResponse.json(
      { error: `A topic with slug "${parsed.data.slug}" already exists in this course.` },
      { status: 409 },
    );
  }

  const topicRef = courseRef.collection("topics").doc();
  const readingTimeMin =
    parsed.data.readingTimeMin ??
    estimateReadingTimeMin(parsed.data.contentMarkdown);

  await ctx.db.runTransaction(async (tx) => {
    const freshCourse = await tx.get(courseRef);
    if (!freshCourse.exists) {
      throw new Error("Course not found.");
    }

    const now = FieldValue.serverTimestamp();
    tx.set(topicRef, {
      title: parsed.data.title,
      slug: parsed.data.slug,
      order: parsed.data.order,
      summary: parsed.data.summary,
      readingTimeMin,
      contentMarkdown: parsed.data.contentMarkdown,
      isPublished: parsed.data.isPublished,
      simulation: {
        enabled: false,
        storagePath: "",
        publicUrl: "",
        version: 0,
        updatedAt: null,
      },
      createdAt: now,
      updatedAt: now,
    });

    tx.update(courseRef, {
      topicCount: FieldValue.increment(1),
      updatedAt: now,
    });
  });

  const createdSnap = await topicRef.get();
  return NextResponse.json(
    { topic: serializeTopic(topicRef.id, createdSnap.data() ?? {}) },
    { status: 201 },
  );
}
