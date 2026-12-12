import { cache } from "react";
import { connection } from "next/server";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";

export interface PublicCatalogCourse {
  id: string;
  title: string;
  slug: string;
  description: string;
  publishedTopicCount: number;
  simulationCount: number;
}

/**
 * Fetches published courses for the public landing page showcase.
 * Exposes ONLY public course metadata and topic/lab counts:
 * - Zero student data
 * - Zero draft courses or draft topics
 * - Zero simulation storage paths or serve URLs
 */
export const getPublicCatalogPreview = cache(
  async (): Promise<PublicCatalogCourse[]> => {
    if (!isFirebaseAdminConfigured()) {
      return [];
    }

    try {
      await connection();
      const db = getAdminDb();
      const coursesSnap = await db
        .collection("courses")
        .where("isPublished", "==", true)
        .orderBy("order", "asc")
        .select("title", "slug", "description")
        .get();

      if (coursesSnap.empty) {
        return [];
      }

      const catalog = await Promise.all(
        coursesSnap.docs.map(async (courseDoc) => {
          const data = courseDoc.data();
          const title = typeof data.title === "string" ? data.title : "";
          const slug = typeof data.slug === "string" ? data.slug : "";
          const description =
            typeof data.description === "string" ? data.description : "";

          const topicsSnap = await courseDoc.ref
            .collection("topics")
            .where("isPublished", "==", true)
            .select("simulation")
            .get();

          let simulationCount = 0;
          for (const topicDoc of topicsSnap.docs) {
            const sim = topicDoc.data().simulation as
              | { enabled?: unknown; storagePath?: unknown }
              | undefined;
            if (
              sim &&
              sim.enabled === true &&
              typeof sim.storagePath === "string" &&
              sim.storagePath.length > 0
            ) {
              simulationCount += 1;
            }
          }

          return {
            id: courseDoc.id,
            title,
            slug,
            description,
            publishedTopicCount: topicsSnap.size,
            simulationCount,
          };
        }),
      );

      return catalog.filter((item) => item.title.length > 0 && item.slug.length > 0);
    } catch {
      return [];
    }
  },
);
