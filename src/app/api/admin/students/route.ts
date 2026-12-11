import { NextResponse } from "next/server";
import { requireAdminApiContext } from "@/lib/auth/session";
import { fetchStudentsPage } from "@/lib/db/admin-serializers";

export async function GET(request: Request) {
  const ctx = await requireAdminApiContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: ctx.error }, { status: ctx.status });
  }

  const url = new URL(request.url);
  const cursor = url.searchParams.get("cursor")?.trim() || null;

  const data = await fetchStudentsPage(ctx.db, cursor);
  return NextResponse.json(data, { status: 200 });
}
