import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdminPageSession } from "@/lib/auth/session";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { fetchMessagesPage } from "@/lib/db/admin-serializers";
import { MessagesInbox } from "@/components/admin/MessagesInbox";
import { AdminMessagesSkeleton } from "@/components/ui";

async function AdminMessagesContent() {
  await requireAdminPageSession();
  await connection();

  const initialData = isFirebaseAdminConfigured()
    ? await fetchMessagesPage(getAdminDb(), null, null)
    : {
        messages: [],
        unreadCount: 0,
        nextCursor: null,
        hasNextPage: false,
      };

  return <MessagesInbox initialData={initialData} />;
}

export default function AdminMessagesPage() {
  return (
    <Suspense fallback={<AdminMessagesSkeleton />}>
      <AdminMessagesContent />
    </Suspense>
  );
}
