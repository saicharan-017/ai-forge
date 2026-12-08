import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface FeedbackBody {
  title?: unknown;
  language?: unknown;
  code?: unknown;
  question?: unknown;
  note?: unknown;
}

function cleanString(value: unknown, limit: number): string {
  return typeof value === "string" ? value.slice(0, limit) : "";
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        ok: false,
        error: "AI feedback is not configured on this server. Add OPENAI_API_KEY to the server environment to enable it. The rest of the app works fully without it.",
      },
      { status: 503 },
    );
  }

  let body: FeedbackBody;
  try {
    body = (await request.json()) as FeedbackBody;
  } catch {
    return NextResponse.json({ ok: false, error: "The request body must be valid JSON." }, { status: 400 });
  }

  const title = cleanString(body.title, 160) || "Coding exercise";
  const language = cleanString(body.language, 32) || "code";
  const code = cleanString(body.code, 6000);
  const question = cleanString(body.question, 1000);
  const note = cleanString(body.note, 1000);

  if (!code.trim()) {
    return NextResponse.json({ ok: false, error: "There is no code to review yet." }, { status: 400 });
  }

  const baseUrl = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const system = [
    "You are a patient, precise coding tutor for a beginner learning to become an AI Product Engineer.",
    "Review only the submitted code and question. Be concrete and kind, never condescending.",
    "Structure your answer in at most four short sections: What works, The main problem, A fix, One next step.",
    "Do not invent test results or claim the code was executed. Do not give a numeric grade.",
    "If the code is unsafe or the request is unrelated to learning, say so briefly.",
  ].join(" ");

  const user = [
    `Exercise: ${title}`,
    `Language: ${language}`,
    question ? `Learner question: ${question}` : "",
    note ? `Learner note: ${note}` : "",
    "Code:",
    "```" + language,
    code,
    "```",
  ]
    .filter(Boolean)
    .join("\n");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25_000);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        max_tokens: 600,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error("[ai-forge] feedback provider error", response.status, detail.slice(0, 500));
      return NextResponse.json(
        { ok: false, error: "The feedback provider rejected the request. Check the server key, model, and quota." },
        { status: 502 },
      );
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const feedback = data.choices?.[0]?.message?.content?.trim();
    if (!feedback) {
      return NextResponse.json({ ok: false, error: "The feedback provider returned an empty response." }, { status: 502 });
    }
    return NextResponse.json({ ok: true, feedback });
  } catch (error) {
    const aborted = error instanceof Error && error.name === "AbortError";
    return NextResponse.json(
      {
        ok: false,
        error: aborted
          ? "The feedback request timed out. Try again with a shorter question or later."
          : "Could not reach the feedback provider. The app still works fully without it.",
      },
      { status: aborted ? 504 : 502 },
    );
  } finally {
    clearTimeout(timeout);
  }
}
