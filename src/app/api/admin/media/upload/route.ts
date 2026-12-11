import { NextResponse } from "next/server";
import { verifyAdminApiRequest } from "@/lib/auth/session";
import { assertSafeStorageSegment, getStorageProvider } from "@/lib/storage";

const MAX_BLOG_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_IMAGE_MIME_TO_EXT: Record<string, string> = {
  "image/webp": "webp",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
};

export async function POST(request: Request) {
  const authResult = await verifyAdminApiRequest();
  if (!authResult.ok) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status },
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
      { error: "An image file is required." },
      { status: 400 },
    );
  }

  const mimeType = rawFile.type.toLowerCase();
  const ext = ALLOWED_IMAGE_MIME_TO_EXT[mimeType];
  if (!ext) {
    return NextResponse.json(
      {
        error:
          "Unsupported image MIME type. Allowed: image/webp, image/png, image/jpeg, image/gif.",
      },
      { status: 400 },
    );
  }

  if (rawFile.size <= 0 || rawFile.size > MAX_BLOG_IMAGE_BYTES) {
    return NextResponse.json(
      { error: "Blog image must be between 1 byte and 5 MB." },
      { status: 400 },
    );
  }

  try {
    const buffer = Buffer.from(await rawFile.arrayBuffer());
    const uploaded = await getStorageProvider().uploadBlogImage({
      courseId,
      topicId,
      buffer,
      mimeType,
      ext,
    });

    return NextResponse.json(uploaded, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to upload blog image.",
      },
      { status: 500 },
    );
  }
}
