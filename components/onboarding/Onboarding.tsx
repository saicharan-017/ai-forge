"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Flame, LockKeyhole, Sparkles } from "lucide-react";
import { generateSchedule } from "@/lib/scheduling";
import { useForge } from "@/lib/store";
import { guessDefaultStartDate } from "@/lib/db";
import { formatDateKey, todayKey, weekdayName } from "@/lib/date";
import { Button, ProgressBar, Switch } from "@/components/ui";
import type { Profile } from "@/lib/types";

type Experience = Profile["experience"];

const EXPERIENCE_OPTIONS: { value: Experience; title: string; description: string }[] = [
  { value: "none", title: "Starting from zero", description: "I have never written code. Teach me the foundations carefully." },
  { value: "some", title: "Some experience", description: "I have tried tutorials or written small scripts before." },
  { value: "comfortable", title: "Comfortable coding", description: "I can build simple programs and want the product and AI layers." },
];

const TIME_OPTIONS: { value: Profile["preferredTime"]; title: string; description: string }[] = [
  { value: "morning", title: "Morning", description: "Study before the day gets busy." },
  { value: "afternoon", title: "Afternoon", description: "Study in the middle of the day." },
  { value: "evening", title: "Evening", description: "Study after work or school." },
];

const GOAL_PRESETS = ["AI Product Engineer", "AI Application Developer", "Full-stack AI Builder", "Product-minded Developer"];

const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7];

export function Onboarding() {
  const router = useRouter();
  const completeOnboarding = useForge((state) => state.completeOnboarding);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [experience, setExperience] = useState<Experience>("none");
  const [careerGoal, setCareerGoal] = useState("AI Product Engineer");
  const [startDate, setStartDate] = useState(guessDefaultStartDate());
  const [preferredTime, setPreferredTime] = useState<Profile["preferredTime"]>("evening");
  const [studyWeekdays, setStudyWeekdays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [dailyMinutes, setDailyMinutes] = useState(120);
  const [explanationLanguage, setExplanationLanguage] = useState<Profile["explanationLanguage"]>("english");
  const [soundEnabled, setSoundEnabled] = useState(true);

  const schedule = useMemo(() => generateSchedule(startDate, studyWeekdays), [startDate, studyWeekdays]);
  const firstDate = schedule[0]?.date ?? startDate;
  const lastDate = schedule[schedule.length - 1]?.date ?? startDate;

  const toggleWeekday = (weekday: number) => {
    setStudyWeekdays((current) => {
      if (current.includes(weekday)) {
        if (current.length === 1) return current;
        return current.filter((value) => value !== weekday);
      }
      return [...current, weekday].sort((a, b) => a - b);
    });
  };

  const canContinue =
    step === 0 ? name.trim().length >= 1 : step === 1 ? startDate >= todayKey() || startDate.length === 10 : studyWeekdays.length > 0;

  const finish = async () => {
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      await completeOnboarding({
        name,
        experience,
        careerGoal,
        startDate,
        studyWeekdays,
        dailyMinutes,
        preferredTime,
        explanationLanguage,
        soundEnabled,
      });
      router.replace("/");
    } catch {
      setError("Your profile could not be saved. Check that this browser allows local storage, then try again.");
      setBusy(false);
    }
  };

  const next = () => {
    setError(null);
    if (step < 2) {
      setStep(step + 1);
      return;
    }
    void finish();
  };

  return (
    <div className="onboarding">
      <div className="onboarding-top">
        <div className="hstack gap-10">
          <span className="brand-mark" style={{ width: 32, height: 32, borderRadius: 9 }}>
            <Flame size={16} />
          </span>
          <div className="brand-copy">
            <strong style={{ fontSize: "0.78rem" }}>AI FORGE</strong>
            <span style={{ fontSize: "0.52rem" }}>Learn · Practice · Build</span>
          </div>
        </div>
        <div className="onboarding-progress">
          <span>
            Step {step + 1} of 3
          </span>
          <ProgressBar value={((step + 1) / 3) * 100} size="thin" label="Onboarding progress" />
        </div>
      </div>

      <div className="onboarding-stage">
        <div className="onboarding-card glass glass-strong">
          {step === 0 ? (
            <div className="animate-in">
              <div className="eyebrow">Your local learning workspace</div>
              <h1 style={{ marginTop: 8 }}>Build the skills to ship real AI products.</h1>
              <p>
                Forty focused study days. Eight weeks. A complete path from your first line of code to a deployed AI product
                you can explain with confidence. Everything is stored in this browser — there is no account and no tracking.
              </p>

              <div className="onboarding-fields">
                <div className="field">
                  <label htmlFor="onboarding-name">What should I call you?</label>
                  <input
                    id="onboarding-name"
                    className="input"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your first name"
                    maxLength={40}
                    autoComplete="off"
                  />
                  <span className="field-hint">Used only for greetings inside this app.</span>
                </div>

                <div className="field">
                  <span className="field-label">Where are you starting from?</span>
                  <div className="onboarding-options three">
                    {EXPERIENCE_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        className={`option-card${experience === option.value ? " active" : ""}`}
                        onClick={() => setExperience(option.value)}
                        aria-pressed={experience === option.value}
                      >
                        <strong>
                          {experience === option.value ? <Check size={13} /> : null}
                          {option.title}
                        </strong>
                        <span>{option.description}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {step === 1 ? (
            <div className="animate-in">
              <div className="eyebrow">Direction and rhythm</div>
              <h1 style={{ marginTop: 8 }}>Where are you headed?</h1>
              <p>
                Your goal shapes the examples and the capstone you build. It is a direction, not a promise: this roadmap builds
                practical skills and a portfolio, not a guaranteed job.
              </p>

              <div className="onboarding-fields two">
                <div className="field span-2">
                  <label htmlFor="onboarding-goal">Your career goal</label>
                  <input
                    id="onboarding-goal"
                    className="input"
                    value={careerGoal}
                    onChange={(event) => setCareerGoal(event.target.value)}
                    placeholder="AI Product Engineer"
                    maxLength={80}
                  />
                  <div className="pill-row">
                    {GOAL_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className={`chip${careerGoal === preset ? " active" : ""}`}
                        onClick={() => setCareerGoal(preset)}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="onboarding-start">Start date</label>
                  <input
                    id="onboarding-start"
                    className="input"
                    type="date"
                    value={startDate}
                    min={todayKey()}
                    onChange={(event) => setStartDate(event.target.value)}
                  />
                  <span className="field-hint">Study days are generated forward from this date. Weekends stay free.</span>
                </div>

                <div className="field">
                  <span className="field-label">When do you prefer to study?</span>
                  <div className="onboarding-options three">
                    {TIME_OPTIONS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        className={`option-card${preferredTime === option.value ? " active" : ""}`}
                        onClick={() => setPreferredTime(option.value)}
                        aria-pressed={preferredTime === option.value}
                      >
                        <strong>{option.title}</strong>
                        <span>{option.description}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="animate-in">
              <div className="eyebrow">Preferences</div>
              <h1 style={{ marginTop: 8 }}>Shape your study rhythm.</h1>
              <p>
                A 120-minute day is the designed pace: roughly 100 minutes of explanation and worked practice, then a practical
                task and a short assessment. You can change all of this later in Settings.
              </p>

              <div className="onboarding-fields">
                <div className="field">
                  <span className="field-label">Study days</span>
                  <div className="pill-row">
                    {WEEKDAYS.map((weekday) => (
                      <button
                        key={weekday}
                        type="button"
                        className={`chip${studyWeekdays.includes(weekday) ? " active" : ""}`}
                        onClick={() => toggleWeekday(weekday)}
                        aria-pressed={studyWeekdays.includes(weekday)}
                      >
                        {weekdayName(weekday).slice(0, 3)}
                      </button>
                    ))}
                  </div>
                  <span className="field-hint">
                    The standard plan is Monday to Friday. Missed days are never marked complete automatically.
                  </span>
                </div>

                <div className="onboarding-fields two" style={{ marginTop: 0 }}>
                  <div className="field">
                    <label htmlFor="onboarding-minutes">Session length</label>
                    <select
                      id="onboarding-minutes"
                      className="select"
                      value={dailyMinutes}
                      onChange={(event) => setDailyMinutes(Number(event.target.value))}
                    >
                      <option value={90}>90 minutes per day</option>
                      <option value={120}>120 minutes per day (recommended)</option>
                      <option value={150}>150 minutes per day</option>
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor="onboarding-language">Explanation language</label>
                    <select
                      id="onboarding-language"
                      className="select"
                      value={explanationLanguage}
                      onChange={(event) => setExplanationLanguage(event.target.value as Profile["explanationLanguage"])}
                    >
                      <option value="english">Simple English</option>
                      <option value="telugu">Simple English + Telugu notes</option>
                    </select>
                  </div>
                </div>

                <div className="setting-row" style={{ paddingTop: 4 }}>
                  <div className="setting-copy">
                    <strong>Sound effects</strong>
                    <span>Quiet cues for completed actions and assessments. You can mute them any time.</span>
                  </div>
                  <Switch checked={soundEnabled} onChange={setSoundEnabled} label="Sound effects" />
                </div>

                <div className="onboarding-preview">
                  <strong>{studyWeekdays.length} study days per week</strong> · 40 days total
                  <br />
                  {formatDateKey(firstDate)} → {formatDateKey(lastDate)}
                  <br />
                  {studyWeekdays.map((weekday) => weekdayName(weekday).slice(0, 3)).join(", ")} ·{" "}
                  {dailyMinutes >= 60 ? `${Math.round((dailyMinutes / 60) * 10) / 10} hours` : `${dailyMinutes} minutes`} per study day
                  {explanationLanguage === "telugu" ? " · Telugu explanations enabled" : ""}
                </div>
              </div>
            </div>
          ) : null}

          {error ? (
            <div className="callout warning" style={{ marginTop: 18 }} role="alert">
              <div className="callout-copy">
                <strong>Could not save your profile</strong>
                <div>{error}</div>
              </div>
            </div>
          ) : null}

          <div className="onboarding-actions">
            <div className="onboarding-note">
              {step === 0 ? (
                <>
                  <LockKeyhole size={14} /> No account. No cloud. Your progress stays in this browser.
                </>
              ) : step === 1 ? (
                <>
                  <CalendarDays size={14} /> 40 weekdays, generated automatically.
                </>
              ) : (
                <>
                  <Sparkles size={14} /> You can reschedule missed days from My Roadmap.
                </>
              )}
            </div>
            <div className="hstack gap-8">
              {step > 0 ? (
                <Button variant="ghost" icon={<ArrowLeft size={15} />} onClick={() => setStep(step - 1)} disabled={busy}>
                  Back
                </Button>
              ) : null}
              <Button
                variant="primary"
                iconRight={step === 2 ? <Flame size={15} /> : <ArrowRight size={15} />}
                onClick={next}
                disabled={!canContinue || busy}
              >
                {step === 2 ? (busy ? "Preparing your forge…" : "Open my workspace") : "Continue"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

