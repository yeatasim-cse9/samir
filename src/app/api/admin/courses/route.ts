import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { verifyAdminApiRequest } from "@/lib/auth/session";
import { serializeCourse } from "@/lib/db/admin-serializers";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { createCourseInputSchema } from "@/lib/validation";

export async function GET() {
  const auth = await verifyAdminApiRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Firebase Admin SDK is not configured." },
      { status: 503 },
    );
  }

  const snap = await getAdminDb()
    .collection("courses")
    .orderBy("order", "asc")
    .get();

  const courses = snap.docs.map((doc) => serializeCourse(doc.id, doc.data()));
  return NextResponse.json({ courses }, { status: 200 });
}

export async function POST(request: Request) {
  const auth = await verifyAdminApiRequest();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Firebase Admin SDK is not configured." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = createCourseInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const adminDb = getAdminDb();
  const slugConflict = await adminDb
    .collection("courses")
    .where("slug", "==", parsed.data.slug)
    .limit(1)
    .get();

  if (!slugConflict.empty) {
    return NextResponse.json(
      { error: `A course with slug "${parsed.data.slug}" already exists.` },
      { status: 409 },
    );
  }

  const now = FieldValue.serverTimestamp();
  const docRef = adminDb.collection("courses").doc();

  await docRef.set({
    ...parsed.data,
    topicCount: 0,
    createdAt: now,
    updatedAt: now,
  });

  const createdSnap = await docRef.get();
  return NextResponse.json(
    { course: serializeCourse(docRef.id, createdSnap.data() ?? {}) },
    { status: 201 },
  );
}
