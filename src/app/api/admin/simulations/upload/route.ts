import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { verifyAdminApiRequest } from "@/lib/auth/session";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import {
  MAX_SIMULATION_HTML_BYTES,
  runHtmlPreflightCheck,
} from "@/lib/simulation/preflight";
import { assertSafeStorageSegment, getStorageProvider } from "@/lib/storage";
import { topicSimulationSchema } from "@/lib/validation";

function isHtmlUploadFile(file: File): boolean {
  const lowerName = file.name.toLowerCase();
  const mime = file.type.toLowerCase();
  return (
    lowerName.endsWith(".html") ||
    lowerName.endsWith(".htm") ||
    mime === "text/html"
  );
}

export async function POST(request: Request) {
  const authResult = await verifyAdminApiRequest();
  if (!authResult.ok) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status },
    );
  }

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Firebase Admin SDK is not configured." },
      { status: 503 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid multipart/form-data payload." },
      { status: 400 },
    );
  }

  const rawCourseId = formData.get("courseId");
  const rawTopicId = formData.get("topicId");
  const rawFile = formData.get("file");

  if (typeof rawCourseId !== "string" || typeof rawTopicId !== "string") {
    return NextResponse.json(
      { error: "courseId and topicId are required." },
      { status: 400 },
    );
  }

  let courseId: string;
  let topicId: string;
  try {
    courseId = assertSafeStorageSegment(rawCourseId, "courseId");
    topicId = assertSafeStorageSegment(rawTopicId, "topicId");
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid ID." },
      { status: 400 },
    );
  }

  if (!(rawFile instanceof File)) {
    return NextResponse.json(
      { error: "An HTML simulation file is required." },
      { status: 400 },
    );
  }

  if (!isHtmlUploadFile(rawFile)) {
    return NextResponse.json(
      { error: "Only .html simulation files are permitted." },
      { status: 400 },
    );
  }

  if (rawFile.size <= 0 || rawFile.size > MAX_SIMULATION_HTML_BYTES) {
    return NextResponse.json(
      { error: "Simulation HTML file must be between 1 byte and 10 MB." },
      { status: 400 },
    );
  }

  const htmlBuffer = Buffer.from(await rawFile.arrayBuffer());
  const htmlText = htmlBuffer.toString("utf8");
  const preflight = runHtmlPreflightCheck(htmlText);

  if (!preflight.valid) {
    return NextResponse.json(
      {
        error: "HTML simulation failed pre-flight validation.",
        errors: preflight.errors,
        warnings: preflight.warnings,
      },
      { status: 400 },
    );
  }

  const adminDb = getAdminDb();
  const topicRef = adminDb
    .collection("courses")
    .doc(courseId)
    .collection("topics")
    .doc(topicId);
  const topicSnap = await topicRef.get();

  if (!topicSnap.exists) {
    return NextResponse.json({ error: "Topic not found." }, { status: 404 });
  }

  const existingSim = topicSimulationSchema.safeParse(
    topicSnap.data()?.simulation,
  );
  const previousStoragePath = existingSim.success
    ? existingSim.data.storagePath
    : "";
  const previousVersion = existingSim.success ? existingSim.data.version : 0;

  let storage: ReturnType<typeof getStorageProvider>;
  let uploaded: { storagePath: string; publicUrl: string };
  try {
    storage = getStorageProvider();
    uploaded = await storage.uploadHtmlSimulation({
      courseId,
      topicId,
      htmlBuffer,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to upload simulation file.",
      },
      { status: 500 },
    );
  }

  const nextVersion = (previousVersion ?? 0) + 1;
  const now = FieldValue.serverTimestamp();

  try {
    await topicRef.update({
      simulation: {
        enabled: true,
        storagePath: uploaded.storagePath,
        publicUrl: uploaded.publicUrl,
        version: nextVersion,
        updatedAt: now,
      },
      updatedAt: now,
    });
  } catch {
    // Roll back newly uploaded object if Firestore metadata update fails
    await storage.deleteAsset(uploaded.storagePath).catch((cleanupErr) => {
      console.warn("Simulation rollback cleanup failed:", cleanupErr);
    });
    return NextResponse.json(
      { error: "Failed to update topic simulation metadata." },
      { status: 500 },
    );
  }

  // ADR-005: Best-effort orphan cleanup of replaced simulation asset
  if (
    previousStoragePath &&
    previousStoragePath !== uploaded.storagePath
  ) {
    try {
      await storage.deleteAsset(previousStoragePath);
    } catch (cleanupErr) {
      console.warn(
        `Orphan simulation cleanup warning (${previousStoragePath}):`,
        cleanupErr,
      );
    }
  }

  return NextResponse.json(
    {
      simulation: {
        enabled: true,
        storagePath: uploaded.storagePath,
        publicUrl: uploaded.publicUrl,
        version: nextVersion,
        updatedAt: new Date().toISOString(),
      },
      warnings: preflight.warnings,
    },
    { status: 200 },
  );
}
