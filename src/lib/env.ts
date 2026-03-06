import { z } from "zod";

const schema = z.object({
  AUTH_SECRET: z.string().min(16, "AUTH_SECRET must be at least 16 chars").optional(),
  OPENAI_OAUTH_CLIENT_ID: z.string().min(1).optional(),
  OPENAI_OAUTH_CLIENT_SECRET: z.string().min(1).optional(),
  OPENAI_OAUTH_ISSUER: z.string().url().default("https://auth.openai.com"),
  OPENAI_API_KEY: z.string().min(1).optional(),
  OPENAI_MODEL: z.string().default("gpt-4.1-mini"),
});

let parsed: z.infer<typeof schema> | null = null;

export function getEnv() {
  if (parsed) {
    return parsed;
  }

  parsed = schema.parse({
    AUTH_SECRET: process.env.AUTH_SECRET,
    OPENAI_OAUTH_CLIENT_ID: process.env.OPENAI_OAUTH_CLIENT_ID,
    OPENAI_OAUTH_CLIENT_SECRET: process.env.OPENAI_OAUTH_CLIENT_SECRET,
    OPENAI_OAUTH_ISSUER: process.env.OPENAI_OAUTH_ISSUER,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    OPENAI_MODEL: process.env.OPENAI_MODEL,
  });

  return parsed;
}

export function isOpenAIOAuthConfigured() {
  const env = getEnv();
  return Boolean(env.AUTH_SECRET && env.OPENAI_OAUTH_CLIENT_ID && env.OPENAI_OAUTH_CLIENT_SECRET);
}

export function isOpenAIChatConfigured() {
  const env = getEnv();
  return Boolean(env.OPENAI_API_KEY);
}
