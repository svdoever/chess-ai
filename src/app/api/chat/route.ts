import { NextResponse } from "next/server";
import OpenAI from "openai";
import { z } from "zod";
import { auth } from "@/auth";
import { getEnv, isOpenAIChatConfigured, isOpenAIOAuthConfigured } from "@/lib/env";
import { enforceRateLimit } from "@/lib/rate-limit";

const chatSchema = z.object({
  model: z.string().min(1),
  messages: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string().min(1),
    }),
  ),
});

export async function POST(request: Request) {
  const session = await auth();
  if (isOpenAIOAuthConfigured() && !session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userKey =
    session?.user?.id ??
    request.headers.get("x-forwarded-for") ??
    request.headers.get("x-real-ip") ??
    "guest";

  try {
    enforceRateLimit(`chat:${userKey}`, 20, 60_000);
  } catch {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = chatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payload", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  if (!isOpenAIChatConfigured()) {
    return NextResponse.json(
      { error: "OpenAI chat is not configured. Set OPENAI_API_KEY to enable chat." },
      { status: 503 },
    );
  }

  const env = getEnv();
  const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });

  const response = await client.responses.create({
    model: parsed.data.model || env.OPENAI_MODEL,
    input: parsed.data.messages.map((message) => ({
      role: message.role,
      content: [{ type: "input_text", text: message.content }],
    })),
  });

  return NextResponse.json({
    message: {
      role: "assistant",
      content: response.output_text || "No response content.",
    },
  });
}
