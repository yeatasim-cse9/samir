"use client";

import { useCallback, useEffect, useRef } from "react";
import { SimulationRunner } from "@/components/simulation/SimulationRunner";

interface StudentSimulationViewProps {
  courseId: string;
  topicId: string;
  courseSlug: string;
  topicSlug: string;
  title: string;
  version: number;
  publicUrl: string;
  preferDirectCdn: boolean;
}

export function StudentSimulationView({
  courseId,
  topicId,
  courseSlug,
  topicSlug,
  title,
  version,
  publicUrl,
  preferDirectCdn,
}: StudentSimulationViewProps) {
  const launchReportedRef = useRef(false);

  useEffect(() => {
    if (launchReportedRef.current) return;
    launchReportedRef.current = true;

    void fetch("/api/student/simulations/launch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId, topicId }),
    }).catch(() => undefined);
  }, [courseId, topicId]);

  const handleBridgeComplete = useCallback(() => {
    void fetch("/api/student/progress/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId, topicId, completed: true }),
    }).catch(() => undefined);
  }, [courseId, topicId]);

  return (
    <SimulationRunner
      title={title}
      courseId={courseId}
      topicId={topicId}
      version={version}
      publicUrl={publicUrl}
      preferDirectCdn={preferDirectCdn}
      backHref={`/courses/${courseSlug}/${topicSlug}`}
      onComplete={handleBridgeComplete}
    />
  );
}
