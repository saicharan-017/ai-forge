"use client";

import { useParams } from "next/navigation";
import { AssessmentRunner } from "@/components/assessment/AssessmentRunner";

export default function TestPage() {
  const params = useParams<{ id: string }>();
  const id = typeof params?.id === "string" ? decodeURIComponent(params.id) : "daily-1";
  return <AssessmentRunner assessmentId={id} />;
}
