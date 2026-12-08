"use client";

import { useParams } from "next/navigation";
import { LessonReader } from "@/components/lesson/LessonReader";

export default function LessonDayPage() {
  const params = useParams<{ day: string }>();
  const day = Number(params?.day);
  return <LessonReader day={Number.isFinite(day) ? day : 1} />;
}
