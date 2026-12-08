"use client";

import { useEffect, useRef } from "react";
import { useForge } from "@/lib/store";
import { sound } from "@/lib/sound";
import { ToastViewport } from "@/components/ui";

const INACTIVITY_MS = 5 * 60 * 1000;

export function AppProviders({ children }: { children: React.ReactNode }) {
  const hydrated = useForge((state) => state.hydrated);
  const profile = useForge((state) => state.profile);
  const settings = useForge((state) => state.settings);
  const timerActive = useForge((state) => state.timer.active);
  const hydrate = useForge((state) => state.hydrate);
  const tickTimer = useForge((state) => state.tickTimer);
  const pauseTimer = useForge((state) => state.pauseTimer);
  const addToast = useForge((state) => state.addToast);
  const storageError = useForge((state) => state.storageError);
  const started = useRef(false);
  const lastActivity = useRef<number>(0);
  const pausing = useRef(false);

  // Hydrate the local database exactly once on the client.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void hydrate();
  }, [hydrate]);

  // Apply theme, motion, transparency, and text scale to the document root.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = settings.theme;
    root.dataset.motion = settings.reducedMotion || settings.animations === "reduced" ? "reduced" : "full";
    root.dataset.transparency = settings.reducedTransparency ? "reduced" : "full";
    root.style.setProperty("--text-scale", String(Math.min(1.25, Math.max(0.9, settings.textScale))));
    root.style.colorScheme = settings.theme;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = settings.theme === "dark" ? "#08090f" : "#f2f0f9";
  }, [settings.theme, settings.reducedMotion, settings.animations, settings.reducedTransparency, settings.textScale]);

  // Keep the sound engine in sync with settings.
  useEffect(() => {
    sound.configure({ enabled: settings.soundEnabled, volume: settings.volume });
  }, [settings.soundEnabled, settings.volume]);

  // Honor the saved explanation language preference on the profile.
  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.lang = settings.explanationLanguage === "telugu" ? "en-IN" : "en";
  }, [hydrated, settings.explanationLanguage]);

  // One shared one-second tick. The store owns the session persistence.
  useEffect(() => {
    if (!timerActive) return;
    const interval = window.setInterval(() => {
      tickTimer();
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerActive, tickTimer]);

  // Real activity only: pause when the tab is hidden, and after five minutes of inactivity.
  useEffect(() => {
    if (!timerActive) return;
    pausing.current = false;
    lastActivity.current = Date.now();

    const markActivity = () => {
      lastActivity.current = Date.now();
    };
    const events: Array<keyof WindowEventMap> = ["pointerdown", "keydown", "wheel", "touchstart", "mousemove"];
    for (const event of events) window.addEventListener(event, markActivity, { passive: true });

    const pause = (reason: string) => {
      if (pausing.current) return;
      pausing.current = true;
      void pauseTimer().then(() => {
        addToast({ tone: "info", title: "Study timer paused", message: reason });
      });
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") pause("The tab was hidden. Background time is never counted as study time.");
    };
    document.addEventListener("visibilitychange", onVisibility);

    const watchdog = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;
      if (Date.now() - lastActivity.current > INACTIVITY_MS) {
        pause("No activity was detected for five minutes. Press continue when you are ready.");
      }
    }, 15_000);

    return () => {
      for (const event of events) window.removeEventListener(event, markActivity);
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearInterval(watchdog);
    };
  }, [timerActive, pauseTimer, addToast]);

  // Global command shortcut.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        window.dispatchEvent(new CustomEvent("forge:command"));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Sound needs a user gesture; unlock it on the first interaction.
  useEffect(() => {
    const unlock = () => sound.unlock();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  return (
    <>
      {storageError ? (
        <div
          role="alert"
          style={{
            position: "fixed",
            left: "50%",
            bottom: 16,
            transform: "translateX(-50%)",
            zIndex: 95,
            maxWidth: "min(560px, calc(100vw - 32px))",
            padding: "10px 14px",
            borderRadius: 10,
            border: "1px solid rgba(248,113,113,0.32)",
            background: "rgba(40,14,20,0.94)",
            color: "#fca5a5",
            fontSize: "0.78rem",
            boxShadow: "var(--shadow-lg)",
          }}
        >
          {storageError}
        </div>
      ) : null}
      {hydrated && profile ? <ToastViewport /> : null}
      {children}
    </>
  );
}
