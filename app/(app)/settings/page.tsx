"use client";

import {
  Check,
  Code2,
  Database,
  Download,
  GraduationCap,
  Info,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  Type,
  Upload,
  User,
  Volume2,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import {
  Badge,
  Button,
  Callout,
  ConfirmDialog,
  PageHeader,
  StatCard,
  Switch,
  cn,
} from "@/components/ui";
import { todayKey } from "@/lib/date";
import { useForge } from "@/lib/store";
import type { ExplanationLanguage, Profile } from "@/lib/types";

type Section = "profile" | "appearance" | "learning" | "editor" | "data" | "about";

const SECTIONS: { id: Section; label: string; icon: typeof User }[] = [
  { id: "profile", label: "Profile", icon: User },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "learning", label: "Learning", icon: GraduationCap },
  { id: "editor", label: "Code editor", icon: Code2 },
  { id: "data", label: "Data & privacy", icon: Database },
  { id: "about", label: "About", icon: Info },
];

const WEEKDAYS = [
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
];

const EXPERIENCE_LABELS: Record<Profile["experience"], string> = {
  none: "No coding experience",
  some: "Some coding experience",
  comfortable: "Comfortable with code",
};

export default function SettingsPage() {
  const profile = useForge((state) => state.profile);
  const settings = useForge((state) => state.settings);
  const stats = useForge((state) => state.stats);
  const sessions = useForge((state) => state.sessions);
  const attempts = useForge((state) => state.attempts);
  const notes = useForge((state) => state.notes);
  const cards = useForge((state) => state.cards);
  const updateProfile = useForge((state) => state.updateProfile);
  const updateStartDate = useForge((state) => state.updateStartDate);
  const updateSettings = useForge((state) => state.updateSettings);
  const exportData = useForge((state) => state.exportData);
  const importData = useForge((state) => state.importData);
  const resetLearningProgress = useForge((state) => state.resetLearningProgress);
  const resetEverything = useForge((state) => state.resetEverything);
  const addToast = useForge((state) => state.addToast);

  const [section, setSection] = useState<Section>("profile");
  const [name, setName] = useState(profile?.name ?? "");
  const [experience, setExperience] = useState<Profile["experience"]>(profile?.experience ?? "none");
  const [careerGoal, setCareerGoal] = useState(profile?.careerGoal ?? "");
  const [preferredTime, setPreferredTime] = useState<Profile["preferredTime"]>(profile?.preferredTime ?? "evening");
  const [dailyMinutes, setDailyMinutes] = useState(profile?.dailyMinutes ?? 120);
  const [weekdays, setWeekdays] = useState<number[]>(profile?.studyWeekdays ?? [1, 2, 3, 4, 5]);
  const [startDraft, setStartDraft] = useState(profile?.startDate ?? todayKey());
  const [confirmStart, setConfirmStart] = useState(false);
  const [confirmResetLearning, setConfirmResetLearning] = useState(false);
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const [testingAi, setTestingAi] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const storageCounts = useMemo(
    () => ({ sessions: sessions.length, attempts: attempts.length, notes: notes.length, cards: cards.length }),
    [sessions.length, attempts.length, notes.length, cards.length],
  );

  const saveProfile = async () => {
    await updateProfile({
      name: name.trim() || "Learner",
      experience,
      careerGoal: careerGoal.trim() || "AI Product Engineer",
      preferredTime,
      dailyMinutes,
    });
    addToast({ tone: "success", title: "Profile updated" });
  };

  const toggleWeekday = (day: number) => {
    const active = weekdays.includes(day);
    const next = active ? weekdays.filter((value) => value !== day) : [...weekdays, day].sort((a, b) => a - b);
    if (next.length === 0) {
      addToast({ tone: "error", title: "Keep at least one study day", message: "Your roadmap needs at least one weekday." });
      return;
    }
    setWeekdays(next);
    void updateProfile({ studyWeekdays: next });
    addToast({ tone: "info", title: "Study days updated", message: next.map((value) => WEEKDAYS.find((item) => item.value === value)?.label).join(", ") });
  };

  const setLanguage = (language: ExplanationLanguage) => {
    void updateSettings({ explanationLanguage: language });
    void updateProfile({ explanationLanguage: language });
  };

  const doExport = async () => {
    try {
      const payload = await exportData();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `ai-forge-backup-${todayKey()}.json`;
      anchor.click();
      URL.revokeObjectURL(url);
      addToast({ tone: "success", title: "Backup downloaded", message: "Keep the JSON file somewhere safe." });
    } catch {
      addToast({ tone: "error", title: "Export failed", message: "Browser storage could not be read." });
    }
  };

  const doImport = async (file: File) => {
    try {
      const text = await file.text();
      const payload = JSON.parse(text) as unknown;
      const result = await importData(payload);
      addToast({ tone: result.ok ? "success" : "error", title: result.ok ? "Backup imported" : "Import rejected", message: result.message });
    } catch {
      addToast({ tone: "error", title: "Could not read that file", message: "Choose a JSON backup exported from AI FORGE." });
    }
  };

  const testAiFeedback = async () => {
    setTestingAi(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Settings connection test",
          language: "python",
          code: "def add(a, b):\n    return a - b\n\nprint(add(2, 3))",
          question: "Does this function match its name? Point out the bug and one improvement.",
        }),
      });
      const data = (await response.json()) as { ok?: boolean; feedback?: string; error?: string };
      if (response.ok && data.ok && data.feedback) {
        addToast({ tone: "success", title: "Secure AI route works", message: data.feedback.slice(0, 140) });
      } else {
        addToast({ tone: "info", title: "AI feedback unavailable", message: data.error ?? "Add OPENAI_API_KEY on the server to enable optional feedback." });
      }
    } catch {
      addToast({ tone: "error", title: "Could not reach the feedback route", message: "The app still works fully without it." });
    } finally {
      setTestingAi(false);
    }
  };

  if (!profile) return null;

  return (
    <div>
      <PageHeader
        eyebrow="Settings"
        title="Make the forge fit the way you study"
        description="Theme, accessibility, sound, learning preferences, code editor, and your local data. Everything is stored in this browser; there is no account and no server-side profile."
        actions={<Badge tone="success"><ShieldCheck size={11} /> Local-first</Badge>}
      />

      <div className="grid-4" style={{ marginBottom: 18 }}>
        <StatCard label="Study days complete" value={`${stats.completedDays}`} unit="/ 40" icon={<GraduationCap size={15} />} hint={`${stats.overallPercent}% verified`} />
        <StatCard label="Study time" value={`${Math.round(stats.minutesStudied / 60)}`} unit="hours" icon={<Monitor size={15} />} hint={`${storageCounts.sessions} timer sessions`} />
        <StatCard label="Saved items" value={`${storageCounts.notes + storageCounts.cards}`} icon={<Database size={15} />} hint={`${storageCounts.notes} notes · ${storageCounts.cards} cards`} />
        <StatCard label="Assessments" value={`${storageCounts.attempts}`} icon={<Check size={15} />} hint="Submitted attempts on this device" />
      </div>

      <div className="settings-layout">
        <nav className="settings-nav" aria-label="Settings sections">
          {SECTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} type="button" className={cn(section === item.id && "active")} onClick={() => setSection(item.id)} aria-current={section === item.id ? "page" : undefined}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}><Icon size={14} /> {item.label}</span>
              </button>
            );
          })}
        </nav>

        <div>
          {section === "profile" ? (
            <>
              <section className="settings-section">
                <h2>Your profile</h2>
                <p>This shapes your roadmap and the tone of the learning experience. It is never sent anywhere.</p>
                <div className="profile-line" style={{ marginBottom: 16 }}>
                  <span className="profile-initial">{(name || "L").slice(0, 1)}</span>
                  <div>
                    <strong style={{ fontSize: "0.88rem" }}>{name || "Learner"}</strong>
                    <div className="muted" style={{ fontSize: "0.72rem" }}>{careerGoal || "AI Product Engineer"} · joined {profile.createdAt.slice(0, 10)}</div>
                  </div>
                </div>

                <div className="grid-2">
                  <div>
                    <label className="field-label" htmlFor="profile-name">Name</label>
                    <input id="profile-name" className="input" value={name} onChange={(event) => setName(event.target.value)} />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="profile-goal">Career goal</label>
                    <input id="profile-goal" className="input" value={careerGoal} onChange={(event) => setCareerGoal(event.target.value)} placeholder="AI Product Engineer" />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="profile-experience">Starting experience</label>
                    <select id="profile-experience" className="select" value={experience} onChange={(event) => setExperience(event.target.value as Profile["experience"])}>
                      {Object.entries(EXPERIENCE_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="field-label" htmlFor="profile-time">Preferred study time</label>
                    <select id="profile-time" className="select" value={preferredTime} onChange={(event) => setPreferredTime(event.target.value as Profile["preferredTime"])}>
                      <option value="morning">Morning</option>
                      <option value="afternoon">Afternoon</option>
                      <option value="evening">Evening</option>
                    </select>
                  </div>
                  <div>
                    <label className="field-label" htmlFor="profile-minutes">Minutes per study day</label>
                    <select id="profile-minutes" className="select" value={dailyMinutes} onChange={(event) => setDailyMinutes(Number(event.target.value))}>
                      <option value={60}>60 minutes</option>
                      <option value={90}>90 minutes</option>
                      <option value={120}>120 minutes (recommended)</option>
                    </select>
                  </div>
                </div>

                <div style={{ marginTop: 14 }}>
                  <Button variant="primary" icon={<Check size={14} />} onClick={() => void saveProfile()}>Save profile</Button>
                </div>
              </section>

              <section className="settings-section">
                <h2>Study days</h2>
                <p>Weekends are reserved as rest days. Choose which weekdays you will study; changing this regenerates future study dates.</p>
                <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
                  {WEEKDAYS.map((day) => (
                    <Button key={day.value} size="sm" variant={weekdays.includes(day.value) ? "primary" : "ghost"} onClick={() => toggleWeekday(day.value)} aria-pressed={weekdays.includes(day.value)}>
                      {day.label}
                    </Button>
                  ))}
                </div>
                <p className="muted" style={{ fontSize: "0.72rem", marginTop: 9 }}>
                  Current plan: {weekdays.map((value) => WEEKDAYS.find((item) => item.value === value)?.label).join(" · ")}. Saturday and Sunday are rest days.
                </p>
              </section>

              <section className="settings-section">
                <h2>Start date</h2>
                <p>Changing the start date recalculates all 40 study dates and clears custom reschedules. Learning progress is kept.</p>
                <div style={{ display: "flex", gap: 9, alignItems: "flex-end", flexWrap: "wrap" }}>
                  <div style={{ flex: "0 1 220px" }}>
                    <label className="field-label" htmlFor="profile-start">Start date</label>
                    <input id="profile-start" type="date" className="input" value={startDraft} onChange={(event) => setStartDraft(event.target.value)} />
                  </div>
                  <Button variant="secondary" icon={<RotateCcw size={14} />} disabled={!startDraft || startDraft === profile.startDate} onClick={() => setConfirmStart(true)}>
                    Regenerate calendar
                  </Button>
                </div>
                <p className="muted" style={{ fontSize: "0.7rem", marginTop: 8 }}>Current start: {profile.startDate}</p>
              </section>
            </>
          ) : null}

          {section === "appearance" ? (
            <>
              <section className="settings-section">
                <h2>Theme</h2>
                <p>Midnight is the default dark Liquid Glass surface. Light mode keeps the same structure with higher-contrast surfaces.</p>
                <div className="theme-options">
                  <button type="button" className={cn("theme-option", settings.theme === "dark" && "active")} onClick={() => void updateSettings({ theme: "dark" })} aria-pressed={settings.theme === "dark"}>
                    <span className="theme-preview dark" aria-hidden="true">
                      <span className="bar" /><span className="bar short" /><span className="block" />
                    </span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><Moon size={12} /> Midnight</span>
                  </button>
                  <button type="button" className={cn("theme-option", settings.theme === "light" && "active")} onClick={() => void updateSettings({ theme: "light" })} aria-pressed={settings.theme === "light"}>
                    <span className="theme-preview light" aria-hidden="true">
                      <span className="bar" /><span className="bar short" /><span className="block" />
                    </span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><Sun size={12} /> Light</span>
                  </button>
                </div>
              </section>

              <section className="settings-section">
                <h2>Accessibility</h2>
                <p>Reduce motion, transparency, or increase text size. These settings apply immediately and are remembered on this device.</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                    <div>
                      <strong style={{ fontSize: "0.82rem" }}>Reduce motion</strong>
                      <p className="muted" style={{ fontSize: "0.72rem" }}>Turns off decorative transitions and animation.</p>
                    </div>
                    <Switch checked={settings.reducedMotion} onChange={(next) => void updateSettings({ reducedMotion: next })} label="Reduce motion" />
                  </div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                    <div>
                      <strong style={{ fontSize: "0.82rem" }}>Reduce transparency</strong>
                      <p className="muted" style={{ fontSize: "0.72rem" }}>Uses more opaque backgrounds for readability.</p>
                    </div>
                    <Switch checked={settings.reducedTransparency} onChange={(next) => void updateSettings({ reducedTransparency: next })} label="Reduce transparency" />
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                      <strong style={{ fontSize: "0.82rem" }}>Text size</strong>
                      <span className="muted" style={{ fontSize: "0.72rem" }}>{Math.round(settings.textScale * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.9}
                      max={1.25}
                      step={0.05}
                      value={settings.textScale}
                      onChange={(event) => void updateSettings({ textScale: Number(event.target.value) })}
                      aria-label="Text size"
                      style={{ width: "100%", accentColor: "var(--violet)" }}
                    />
                  </div>
                </div>
              </section>
            </>
          ) : null}

          {section === "learning" ? (
            <>
              <section className="settings-section">
                <h2>Explanation language</h2>
                <p>Simple English is the default. Telugu adds short Telugu explanations where the lesson provides them; the core lesson content stays in English.</p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <Button variant={settings.explanationLanguage === "english" ? "primary" : "secondary"} onClick={() => setLanguage("english")}>Simple English</Button>
                  <Button variant={settings.explanationLanguage === "telugu" ? "primary" : "secondary"} onClick={() => setLanguage("telugu")}>English + Telugu</Button>
                </div>
              </section>

              <section className="settings-section">
                <h2>Sound</h2>
                <p>Short synthesized tones confirm runs, submissions, and milestones. Sound never plays without your interaction and can be muted at any time.</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                    <div>
                      <strong style={{ fontSize: "0.82rem" }}>Interface sounds</strong>
                      <p className="muted" style={{ fontSize: "0.72rem" }}>Code runs, assessment submit, milestones, and level unlocks.</p>
                    </div>
                    <Switch checked={settings.soundEnabled} onChange={(next) => { void updateSettings({ soundEnabled: next }); void updateProfile({ soundEnabled: next }); }} label="Interface sounds" />
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                      <strong style={{ fontSize: "0.82rem", display: "inline-flex", alignItems: "center", gap: 6 }}><Volume2 size={14} /> Volume</strong>
                      <span className="muted" style={{ fontSize: "0.72rem" }}>{Math.round(settings.volume * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={settings.volume}
                      disabled={!settings.soundEnabled}
                      onChange={(event) => void updateSettings({ volume: Number(event.target.value) })}
                      aria-label="Sound volume"
                      style={{ width: "100%", accentColor: "var(--violet)" }}
                    />
                  </div>
                </div>
              </section>

              <section className="settings-section">
                <h2>Optional AI feedback</h2>
                <p>When enabled and the server has an API key, you can request feedback on a specific exercise. Without a key, the app works normally and this section stays unavailable. Keys are never stored in the browser.</p>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
                  <div>
                    <strong style={{ fontSize: "0.82rem" }}>Allow AI feedback requests</strong>
                    <p className="muted" style={{ fontSize: "0.72rem" }}>Only the text you explicitly send is transmitted.</p>
                  </div>
                  <Switch checked={settings.aiFeedbackEnabled} onChange={(next) => void updateSettings({ aiFeedbackEnabled: next })} label="Allow AI feedback" />
                </div>
                <Button variant="secondary" icon={<Sparkles size={14} />} onClick={() => void testAiFeedback()} disabled={!settings.aiFeedbackEnabled || testingAi}>
                  {testingAi ? "Testing…" : "Test the secure route"}
                </Button>
                <p className="muted" style={{ fontSize: "0.7rem", marginTop: 8 }}>
                  The request goes to this app&apos;s own `/api/feedback` route. The route reads the key from a server environment variable, rejects oversized payloads, and returns a short review.
                </p>
              </section>
            </>
          ) : null}

          {section === "editor" ? (
            <section className="settings-section">
              <h2>Code editor</h2>
              <p>Adjust the editor used in lessons, the playground, and coding tasks. The change applies the next time an editor mounts.</p>
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <strong style={{ fontSize: "0.82rem", display: "inline-flex", alignItems: "center", gap: 6 }}><Type size={14} /> Editor font size</strong>
                  <span className="muted" style={{ fontSize: "0.72rem" }}>{settings.editorFontSize}px</span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={20}
                  step={1}
                  value={settings.editorFontSize}
                  onChange={(event) => void updateSettings({ editorFontSize: Number(event.target.value) })}
                  aria-label="Editor font size"
                  style={{ width: "100%", accentColor: "var(--violet)" }}
                />
              </div>
              <div className="callout info" style={{ marginTop: 14 }}>
                <Code2 size={16} />
                <div className="callout-copy">
                  <strong>Isolation reminder</strong>
                  <div>Python, JavaScript, TypeScript, and SQL run in dedicated workers, never in the main page. HTML and CSS render inside a sandboxed frame. Runs have time and output limits and a real stop button.</div>
                </div>
              </div>
            </section>
          ) : null}

          {section === "data" ? (
            <>
              <section className="settings-section">
                <h2>Backup and restore</h2>
                <p>Export a complete JSON backup of your profile, settings, progress, assessments, notes, cards, projects, achievements, and activity. Import it into another browser to continue.</p>
                <div className="data-actions">
                  <Button variant="primary" icon={<Download size={14} />} onClick={() => void doExport()}>Export backup</Button>
                  <Button variant="secondary" icon={<Upload size={14} />} onClick={() => fileRef.current?.click()}>Import backup</Button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="application/json,.json"
                    className="file-input"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void doImport(file);
                      event.target.value = "";
                    }}
                  />
                </div>
                <p className="muted" style={{ fontSize: "0.7rem", marginTop: 10 }}>
                  No login and no cloud sync. Clearing browser data without an export removes your progress permanently.
                </p>
              </section>

              <section className="settings-section danger-zone">
                <h2>Reset learning progress</h2>
                <p>Removes lessons, practicals, assessments, notes, cards, project milestones, XP, and achievements. Your profile and settings are kept.</p>
                <Button variant="danger" icon={<RotateCcw size={14} />} onClick={() => setConfirmResetLearning(true)}>Reset progress</Button>
              </section>

              <section className="settings-section danger-zone">
                <h2>Delete everything</h2>
                <p>Removes all local data, including your profile and settings, and returns you to onboarding. This cannot be undone without a backup.</p>
                <Button variant="danger" icon={<Trash2 size={14} />} onClick={() => setConfirmResetAll(true)}>Delete all data</Button>
              </section>
            </>
          ) : null}

          {section === "about" ? (
            <>
              <section className="settings-section">
                <h2>About AI FORGE</h2>
                <p>Learn. Practice. Build. Become.</p>
                <div className="grid-2">
                  <div>
                    <strong style={{ fontSize: "0.8rem" }}>What this is</strong>
                    <p className="muted" style={{ fontSize: "0.75rem", lineHeight: 1.6, marginTop: 3 }}>
                      An eight-week, forty-day foundation for application-focused AI Product Engineering. Each study day combines reading, worked examples, a practical, and an assessment.
                    </p>
                  </div>
                  <div>
                    <strong style={{ fontSize: "0.8rem" }}>What this is not</strong>
                    <p className="muted" style={{ fontSize: "0.75rem", lineHeight: 1.6, marginTop: 3 }}>
                      It is not a guarantee of employment, expert mastery, or a substitute for real project experience. It is a structured starting point you still have to do the work for.
                    </p>
                  </div>
                </div>
              </section>
              <section className="settings-section">
                <h2>Architecture</h2>
                <p>Built with Next.js App Router, React, TypeScript, Dexie/IndexedDB, Zustand, CodeMirror, Pyodide, sql.js, and a custom CSS design system.</p>
                <div className="revision-stat-row"><span>Curriculum days</span><strong>40</strong></div>
                <div className="revision-stat-row"><span>Study weeks</span><strong>8</strong></div>
                <div className="revision-stat-row"><span>Planned study time</span><strong>80 hours</strong></div>
                <div className="revision-stat-row"><span>Projects</span><strong>7</strong></div>
                <div className="revision-stat-row"><span>Data storage</span><strong>This browser only</strong></div>
              </section>
              <Callout tone="info" title="A calm, honest product">
                There are no chatbots, fake statistics, avatars, or decorative filler here. The interface reports what happened and gets out of the way so you can read, write code, and build.
              </Callout>
            </>
          ) : null}
        </div>
      </div>

      <ConfirmDialog
        open={confirmStart}
        onClose={() => setConfirmStart(false)}
        onConfirm={() => void updateStartDate(startDraft)}
        title="Regenerate the 40-day calendar?"
        description="All study dates are recalculated from the new start date and any custom reschedules are cleared. Lessons, practicals, notes, and assessment attempts stay intact."
        confirmLabel="Regenerate calendar"
        tone="primary"
      />

      <ConfirmDialog
        open={confirmResetLearning}
        onClose={() => setConfirmResetLearning(false)}
        onConfirm={() => void resetLearningProgress()}
        title="Reset all learning progress?"
        description="This removes lessons, practicals, assessments, notes, cards, project milestones, XP, and achievements. Your profile and settings remain. Export a backup first if you may want this data later."
        confirmLabel="Reset progress"
        tone="danger"
      />

      <ConfirmDialog
        open={confirmResetAll}
        onClose={() => setConfirmResetAll(false)}
        onConfirm={() => void resetEverything()}
        title="Delete everything on this device?"
        description="This removes your profile, settings, and every piece of learning data. The app returns to onboarding. This cannot be undone without a backup."
        confirmLabel="Delete all data"
        tone="danger"
      />
    </div>
  );
}
