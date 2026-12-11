import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { assertSafeStorageSegment, getStorageProvider } from "@/lib/storage";
import { topicSimulationSchema } from "@/lib/validation";

const SIMULATION_CSP =
  "sandbox allow-scripts allow-pointer-lock allow-forms; default-src 'none'; script-src 'unsafe-inline' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://unpkg.com; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com data:; img-src data: blob: https:; connect-src 'none';";

export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );
  }

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Firebase Admin SDK is not configured." },
      { status: 503 },
    );
  }

  const url = new URL(request.url);
  const rawCourseId = url.searchParams.get("courseId") ?? "";
  const rawTopicId = url.searchParams.get("topicId") ?? "";

  let courseId: string;
  let topicId: string;
  try {
    courseId = assertSafeStorageSegment(rawCourseId, "courseId");
    topicId = assertSafeStorageSegment(rawTopicId, "topicId");
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid parameters." },
      { status: 400 },
    );
  }

  const adminDb = getAdminDb();
  const courseRef = adminDb.collection("courses").doc(courseId);
  const topicRef = courseRef.collection("topics").doc(topicId);

  const [courseSnap, topicSnap] = await Promise.all([
    courseRef.get(),
    topicRef.get(),
  ]);

  if (!courseSnap.exists || !topicSnap.exists) {
    return NextResponse.json(
      { error: "Simulation topic not found." },
      { status: 404 },
    );
  }

  const courseData = courseSnap.data();
  const topicData = topicSnap.data();

  const isPublished =
    courseData?.isPublished === true && topicData?.isPublished === true;
  if (!isPublished && !session.isAdmin) {
    return NextResponse.json(
      { error: "This simulation is not published yet." },
      { status: 403 },
    );
  }

  const simParsed = topicSimulationSchema.safeParse(topicData?.simulation);
  if (!simParsed.success || !simParsed.data.storagePath) {
    return NextResponse.json(
      { error: "No simulation uploaded for this topic." },
      { status: 404 },
    );
  }

  if (!simParsed.data.enabled && !session.isAdmin) {
    return NextResponse.json(
      { error: "Simulation is currently disabled for this topic." },
      { status: 403 },
    );
  }

  try {
    const htmlBuffer = await getStorageProvider().downloadAsset(
      simParsed.data.storagePath,
    );

    return new NextResponse(new Uint8Array(htmlBuffer), {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "private, max-age=31536000, immutable",
        "Content-Security-Policy": SIMULATION_CSP,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to load simulation file.",
      },
      { status: 500 },
    );
  }
}
