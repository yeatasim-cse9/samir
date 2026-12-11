import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdminApiContext } from "@/lib/auth/session";
import { serializeCourse } from "@/lib/db/admin-serializers";
import { assertSafeStorageSegment, getStorageProvider } from "@/lib/storage";
import { topicSimulationSchema, updateCourseInputSchema } from "@/lib/validation";

type CourseRouteContext = { params: Promise<{ courseId: string }> };

export async function GET(_request: Request, context: CourseRouteContext) {
  const ctx = await requireAdminApiContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }

  const { courseId } = await context.params;
  let safeId: string;
  try {
    safeId = assertSafeStorageSegment(courseId, "courseId");
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid courseId." },
      { status: 400 },
    );
  }

  const snap = await ctx.db.collection("courses").doc(safeId).get();
  if (!snap.exists) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  return NextResponse.json(
    { course: serializeCourse(snap.id, snap.data() ?? {}) },
    { status: 200 },
  );
}

export async function PATCH(request: Request, context: CourseRouteContext) {
  const ctx = await requireAdminApiContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }

  const { courseId } = await context.params;
  let safeId: string;
  try {
    safeId = assertSafeStorageSegment(courseId, "courseId");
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

  const parsed = updateCourseInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const courseRef = ctx.db.collection("courses").doc(safeId);
  const existing = await courseRef.get();
  if (!existing.exists) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  if (parsed.data.slug && parsed.data.slug !== existing.data()?.slug) {
    const conflict = await ctx.db
      .collection("courses")
      .where("slug", "==", parsed.data.slug)
      .limit(1)
      .get();
    if (!conflict.empty && conflict.docs[0]?.id !== safeId) {
      return NextResponse.json(
        { error: `A course with slug "${parsed.data.slug}" already exists.` },
        { status: 409 },
      );
    }
  }

  await courseRef.update({
    ...parsed.data,
    updatedAt: FieldValue.serverTimestamp(),
  });

  const updated = await courseRef.get();
  return NextResponse.json(
    { course: serializeCourse(updated.id, updated.data() ?? {}) },
    { status: 200 },
  );
}

export async function DELETE(_request: Request, context: CourseRouteContext) {
  const ctx = await requireAdminApiContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }

  const { courseId } = await context.params;
  let safeId: string;
  try {
    safeId = assertSafeStorageSegment(courseId, "courseId");
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid courseId." },
      { status: 400 },
    );
  }

  const courseRef = ctx.db.collection("courses").doc(safeId);
  const courseSnap = await courseRef.get();
  if (!courseSnap.exists) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }

  const topicsSnap = await courseRef.collection("topics").get();
  const storagePathsToDelete: string[] = [];

  for (const topicDoc of topicsSnap.docs) {
    const sim = topicSimulationSchema.safeParse(topicDoc.data()?.simulation);
    if (sim.success && sim.data.storagePath) {
      storagePathsToDelete.push(sim.data.storagePath);
    }
  }

  // Delete topics in batches (Firestore limit 500 ops/batch) + parent course
  const CHUNK_SIZE = 400;
  for (let i = 0; i < topicsSnap.docs.length; i += CHUNK_SIZE) {
    const batch = ctx.db.batch();
    for (const topicDoc of topicsSnap.docs.slice(i, i + CHUNK_SIZE)) {
      batch.delete(topicDoc.ref);
    }
    await batch.commit();
  }

  await courseRef.delete();

  // Best-effort orphan cleanup for all stored simulation assets (ADR-005)
  if (storagePathsToDelete.length > 0) {
    try {
      const storage = getStorageProvider();
      await Promise.allSettled(
        storagePathsToDelete.map((p) => storage.deleteAsset(p)),
      );
    } catch (err) {
      console.warn("Orphan cleanup warning during course deletion:", err);
    }
  }

  return NextResponse.json({ ok: true, deletedId: safeId }, { status: 200 });
}
