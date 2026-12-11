import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { requireStudentApiContext } from "@/lib/auth/session";
import { verifyPublishedTopicForStudent } from "@/lib/db/student-queries";
import {
  launchSimulationInputSchema,
  topicSimulationSchema,
} from "@/lib/validation";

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

  const parsed = launchSimulationInputSchema.safeParse(body);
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

  const simParsed = topicSimulationSchema.safeParse(
    verified.topicData.simulation,
  );
  if (
    !simParsed.success ||
    !simParsed.data.enabled ||
    !simParsed.data.storagePath
  ) {
    return NextResponse.json(
      { error: "Simulation is not enabled for this topic." },
      { status: 403 },
    );
  }

  const { courseId, topicId } = verified;
  const progressRef = ctx.db
    .collection("userProgress")
    .doc(`${ctx.session.uid}_${courseId}`);
  const analyticsRef = ctx.db.collection("analytics").doc("global");

  await ctx.db.runTransaction(async (tx) => {
    const [progressSnap, analyticsSnap] = await Promise.all([
      tx.get(progressRef),
      tx.get(analyticsRef),
    ]);

    const now = FieldValue.serverTimestamp();

    if (progressSnap.exists) {
      tx.update(progressRef, {
        simulationLaunchCount: FieldValue.increment(1),
        lastTopicId: topicId,
        updatedAt: now,
      });
    } else {
      tx.set(progressRef, {
        uid: ctx.session.uid,
        courseId,
        completedTopicIds: [],
        lastTopicId: topicId,
        simulationLaunchCount: 1,
        updatedAt: now,
      });
    }

    if (analyticsSnap.exists) {
      tx.update(analyticsRef, {
        totalSimulationsOpened: FieldValue.increment(1),
        updatedAt: now,
      });
    } else {
      tx.set(analyticsRef, {
        totalStudents: 0,
        totalSimulationsOpened: 1,
        updatedAt: now,
      });
    }
  });

  return NextResponse.json({ ok: true }, { status: 200 });
}
