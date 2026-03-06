import Link from "next/link";
import { auth } from "@/auth";
import { AuthButtons } from "@/components/auth-buttons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { isOpenAIOAuthConfigured } from "@/lib/env";

export default async function Home() {
  const session = await auth();
  const oauthEnabled = isOpenAIOAuthConfigured();

  return (
    <main className="container mx-auto max-w-5xl px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl">Chess AI App</CardTitle>
          <CardDescription>
            React 19 + Next.js + TypeScript + shadcn-style UI + Base UI + TanStack Query.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-slate-700">
            {session?.user
              ? `Signed in as ${session.user.email ?? session.user.name ?? "OpenAI user"}.`
              : oauthEnabled
                ? "Sign in with OpenAI OAuth to play and chat."
                : "Guest mode active. OAuth vars are not configured."}
          </p>
          <div className="flex flex-wrap gap-3">
            <AuthButtons oauthEnabled={oauthEnabled} />
            <Link href="/play">
              <Button variant="outline">Play Chess</Button>
            </Link>
            <Link href="/chat">
              <Button variant="outline">Open Chat</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
