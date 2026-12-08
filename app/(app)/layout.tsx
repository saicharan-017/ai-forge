"use client";

import { useForge } from "@/lib/store";
import { BootScreen } from "@/components/shell/BootScreen";
import { AppShell } from "@/components/shell/AppShell";
import { Onboarding } from "@/components/onboarding/Onboarding";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const hydrated = useForge((state) => state.hydrated);
  const profile = useForge((state) => state.profile);

  if (!hydrated) return <BootScreen />;
  if (!profile) return <Onboarding />;
  return <AppShell>{children}</AppShell>;
}
