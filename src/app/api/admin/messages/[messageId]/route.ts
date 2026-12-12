import { NextResponse } from "next/server";
import { requireAdminApiContext } from "@/lib/auth/session";
import { assertSafeStorageSegment } from "@/lib/storage";
import { updateMessageStatusInputSchema } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ messageId: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const ctx = await requireAdminApiContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }

  const { messageId } = await context.params;
  let safeId: string;
  try {
    safeId = assertSafeStorageSegment(messageId, "messageId");
  } catch {
    return NextResponse.json({ error: "Invalid message ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = updateMessageStatusInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid message status.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const docRef = ctx.db.collection("contactMessages").doc(safeId);
  const snap = await docRef.get();
  if (!snap.exists) {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
  }

  await docRef.update({ status: parsed.data.status });
  return NextResponse.json(
    { ok: true, id: safeId, status: parsed.data.status },
    { status: 200 },
  );
}

export async function DELETE(_request: Request, context: RouteContext) {
  const ctx = await requireAdminApiContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }

  const { messageId } = await context.params;
  let safeId: string;
  try {
    safeId = assertSafeStorageSegment(messageId, "messageId");
  } catch {
    return NextResponse.json({ error: "Invalid message ID." }, { status: 400 });
  }

  const docRef = ctx.db.collection("contactMessages").doc(safeId);
  const snap = await docRef.get();
  if (!snap.exists) {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
  }

  await docRef.delete();
  return NextResponse.json({ ok: true, id: safeId }, { status: 200 });
}
