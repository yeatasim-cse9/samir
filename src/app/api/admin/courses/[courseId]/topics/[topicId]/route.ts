import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { requireAdminApiContext } from "@/lib/auth/session";
import {
  estimateReadingTimeMin,
  serializeTopic,
} from "@/lib/db/admin-serializers";
import { assertSafeStorageSegment, getStorageProvider } from "@/lib/storage";
import { topicSimulationSchema, updateTopicInputSchema } from "@/lib/validation";

type TopicRouteContext = {
  params: Promise<{ courseId: string; topicId: string }>;
};

function parseIds(courseId: string, topicId: string) {
  return {
    safeCourseId: assertSafeStorageSegment(courseId, "courseId"),
    safeTopicId: assertSafeStorageSegment(topicId, "topicId"),
  };
}

export async function GET(_request: Request, context: TopicRouteContext) {
  const ctx = await requireAdminApiContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }

  const { courseId, topicId } = await context.params;
  let ids: { safeCourseId: string; safeTopicId: string };
  try {
    ids = parseIds(courseId, topicId);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid ID." },
      { status: 400 },
    );
  }

  const topicSnap = await ctx.db
    .collection("courses")
    .doc(ids.safeCourseId)
    .collection("topics")
    .doc(ids.safeTopicId)
    .get();

  if (!topicSnap.exists) {
    return NextResponse.json({ error: "Topic not found." }, { status: 404 });
  }

  return NextResponse.json(
    { topic: serializeTopic(topicSnap.id, topicSnap.data() ?? {}) },
    { status: 200 },
  );
}

export async function PATCH(request: Request, context: TopicRouteContext) {
  const ctx = await requireAdminApiContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }

  const { courseId, topicId } = await context.params;
  let ids: { safeCourseId: string; safeTopicId: string };
  try {
    ids = parseIds(courseId, topicId);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid ID." },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = updateTopicInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const courseRef = ctx.db.collection("courses").doc(ids.safeCourseId);
  const topicRef = courseRef.collection("topics").doc(ids.safeTopicId);
  const existing = await topicRef.get();

  if (!existing.exists) {
    return NextResponse.json({ error: "Topic not found." }, { status: 404 });
  }

  if (parsed.data.slug && parsed.data.slug !== existing.data()?.slug) {
    const conflict = await courseRef
      .collection("topics")
      .where("slug", "==", parsed.data.slug)
      .limit(1)
      .get();
    if (!conflict.empty && conflict.docs[0]?.id !== ids.safeTopicId) {
      return NextResponse.json(
        { error: `A topic with slug "${parsed.data.slug}" already exists.` },
        { status: 409 },
      );
    }
  }

  const { simulationEnabled, ...rest } = parsed.data;
  const updates: Record<string, unknown> = {
    ...rest,
    updatedAt: FieldValue.serverTimestamp(),
  };

  if (simulationEnabled !== undefined) {
    updates["simulation.enabled"] = simulationEnabled;
  }

  if (
    parsed.data.contentMarkdown !== undefined &&
    parsed.data.readingTimeMin === undefined
  ) {
    updates.readingTimeMin = estimateReadingTimeMin(parsed.data.contentMarkdown);
  }

  await topicRef.update(updates);
  const updated = await topicRef.get();

  return NextResponse.json(
    { topic: serializeTopic(updated.id, updated.data() ?? {}) },
    { status: 200 },
  );
}

export async function DELETE(_request: Request, context: TopicRouteContext) {
  const ctx = await requireAdminApiContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }

  const { courseId, topicId } = await context.params;
  let ids: { safeCourseId: string; safeTopicId: string };
  try {
    ids = parseIds(courseId, topicId);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid ID." },
      { status: 400 },
    );
  }

  const courseRef = ctx.db.collection("courses").doc(ids.safeCourseId);
  const topicRef = courseRef.collection("topics").doc(ids.safeTopicId);

  let storagePathToDelete = "";

  const deleted = await ctx.db.runTransaction(async (tx) => {
    const [courseSnap, topicSnap] = await Promise.all([
      tx.get(courseRef),
      tx.get(topicRef),
    ]);

    if (!topicSnap.exists) {
      return false;
    }

    const sim = topicSimulationSchema.safeParse(topicSnap.data()?.simulation);
    if (sim.success && sim.data.storagePath) {
      storagePathToDelete = sim.data.storagePath;
    }

    tx.delete(topicRef);

    if (courseSnap.exists) {
      const currentCount = Number(courseSnap.data()?.topicCount ?? 0);
      tx.update(courseRef, {
        topicCount: Math.max(0, currentCount - 1),
        updatedAt: FieldValue.serverTimestamp(),
      });
    }

    return true;
  });

  if (!deleted) {
    return NextResponse.json({ error: "Topic not found." }, { status: 404 });
  }

  if (storagePathToDelete) {
    try {
      await getStorageProvider().deleteAsset(storagePathToDelete);
    } catch (err) {
      console.warn(
        `Orphan cleanup warning (${storagePathToDelete}):`,
        err,
      );
    }
  }

  return NextResponse.json(
    { ok: true, deletedId: ids.safeTopicId },
    { status: 200 },
  );
}
