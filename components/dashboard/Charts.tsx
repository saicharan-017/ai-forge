"use client";

import { useEffect, useMemo, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useForge } from "@/lib/store";
import { addDays, formatShort, todayKey } from "@/lib/date";
import { GlassCard } from "@/components/ui";

function ChartTooltip({ active, payload, label, suffix }: { active?: boolean; payload?: Array<{ value: number; name?: string }>; label?: string; suffix: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="forge-tooltip">
      <strong>{label}</strong>
      <span>
        {payload[0].value} {suffix}
      </span>
    </div>
  );
}

export function StudyMinutesChart() {
  const sessions = useForge((state) => state.sessions);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const data = useMemo(() => {
    const today = todayKey();
    const byDay = new Map<string, number>();
    for (let i = 13; i >= 0; i -= 1) byDay.set(addDays(today, -i), 0);
    for (const session of sessions) {
      if (!session.startedAt) continue;
      const key = session.startedAt.slice(0, 10);
      if (!byDay.has(key)) continue;
      byDay.set(key, (byDay.get(key) ?? 0) + Math.round((session.seconds || 0) / 60));
    }
    return [...byDay.entries()].map(([date, minutes]) => ({ label: formatShort(date), minutes }));
  }, [sessions]);

  const total = data.reduce((sum, item) => sum + item.minutes, 0);

  return (
    <GlassCard className="chart-card">
      <div className="card-header" style={{ marginBottom: 6 }}>
        <div>
          <div className="card-title">Study time</div>
          <div className="card-subtitle">Active timer only, last 14 days · {total} min</div>
        </div>
        <div className="chart-legend">
          <span>
            <i /> Minutes
          </span>
        </div>
      </div>
      <div className="chart-wrap">
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 6, left: -22, bottom: 0 }}>
              <defs>
                <linearGradient id="forge-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} interval="preserveStartEnd" />
              <YAxis tickLine={false} axisLine={false} width={36} allowDecimals={false} />
              <Tooltip content={<ChartTooltip suffix="minutes" />} cursor={{ stroke: "rgba(167,139,250,0.3)" }} />
              <Area type="monotone" dataKey="minutes" stroke="#a78bfa" strokeWidth={2} fill="url(#forge-area)" />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="skeleton" style={{ height: "100%", borderRadius: 10 }} />
        )}
      </div>
    </GlassCard>
  );
}

export function WeeklyScoreChart() {
  const weekly = useForge((state) => state.stats.weeklyByWeek);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const data = weekly.map((week) => ({ label: `W${week.week}`, percent: week.percent ?? 0, has: week.percent !== null }));

  return (
    <GlassCard className="chart-card">
      <div className="card-header" style={{ marginBottom: 6 }}>
        <div>
          <div className="card-title">Weekly assessments</div>
          <div className="card-subtitle">Latest attempt · target 70%</div>
        </div>
        <div className="chart-legend">
          <span>
            <i className="success" /> Score
          </span>
        </div>
      </div>
      <div className="chart-wrap">
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 6, left: -26, bottom: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} tickLine={false} axisLine={false} width={36} />
              <ReferenceLine y={70} stroke="rgba(251,191,36,0.5)" strokeDasharray="4 4" />
              <Tooltip content={<ChartTooltip suffix="%" />} cursor={{ fill: "rgba(139,92,246,0.08)" }} />
              <Bar dataKey="percent" radius={[5, 5, 0, 0]} maxBarSize={26}>
                {data.map((entry, index) => (
                  <Cell key={index} fill={entry.has && entry.percent >= 70 ? "#34d399" : entry.has ? "#fbbf24" : "rgba(255,255,255,0.09)"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="skeleton" style={{ height: "100%", borderRadius: 10 }} />
        )}
      </div>
    </GlassCard>
  );
}
