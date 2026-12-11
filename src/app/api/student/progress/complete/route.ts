import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { requireStudentApiContext } from "@/lib/auth/session";
import { verifyPublishedTopicForStudent } from "@/lib/db/student-queries";
import { completeTopicInputSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const ctx = await requireStudentApiContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = completeTopicInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const verified = await verifyPublishedTopicForStudent(
    parsed.data.courseId,
    parsed.data.topicId,
  );
  if (!verified.ok) {
    return NextResponse.json(
      { error: verified.error },
      { status: verified.status },
    );
  }

  const { courseId, topicId } = verified;
  const { completed } = parsed.data;
  const progressRef = ctx.db
    .collection("userProgress")
    .doc(`${ctx.session.uid}_${courseId}`);

  await ctx.db.runTransaction(async (tx) => {
    const snap = await tx.get(progressRef);
    const now = FieldValue.serverTimestamp();

    if (snap.exists) {
      tx.update(progressRef, {
        completedTopicIds: completed
          ? FieldValue.arrayUnion(topicId)
          : FieldValue.arrayRemove(topicId),
        lastTopicId: topicId,
        updatedAt: now,
      });
    } else {
      tx.set(progressRef, {
        uid: ctx.session.uid,
        courseId,
        completedTopicIds: completed ? [topicId] : [],
        lastTopicId: topicId,
        simulationLaunchCount: 0,
        updatedAt: now,
      });
    }
  });

  return NextResponse.json({ ok: true, completed }, { status: 200 });
}
