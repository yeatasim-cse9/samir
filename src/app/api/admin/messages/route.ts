import { NextResponse } from "next/server";
import { requireAdminApiContext } from "@/lib/auth/session";
import { fetchMessagesPage } from "@/lib/db/admin-serializers";
import { messageStatusSchema, type MessageStatus } from "@/lib/validation";

export async function GET(request: Request) {
  const ctx = await requireAdminApiContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }

  const url = new URL(request.url);
  const rawStatus = url.searchParams.get("status")?.trim() ?? "";
  const cursor = url.searchParams.get("cursor")?.trim() || null;

  let statusFilter: MessageStatus | null = null;
  if (rawStatus && rawStatus !== "all") {
    const parsedStatus = messageStatusSchema.safeParse(rawStatus);
    if (!parsedStatus.success) {
      return NextResponse.json(
        { error: "Invalid message status filter." },
        { status: 400 },
      );
    }
    statusFilter = parsedStatus.data;
  }

  const data = await fetchMessagesPage(ctx.db, statusFilter, cursor);
  return NextResponse.json(data, { status: 200 });
}
