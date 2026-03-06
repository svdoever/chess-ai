"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function AuthButtons({ oauthEnabled }: { oauthEnabled: boolean }) {
  const { data: session } = useSession();

  if (!oauthEnabled) {
    return (
      <Button disabled variant="secondary">
        Guest Mode Enabled
      </Button>
    );
  }

  if (session?.user) {
    return (
      <Button variant="secondary" onClick={() => signOut({ callbackUrl: "/" })}>
        Sign out
      </Button>
    );
  }

  return (
    <Button onClick={() => signIn("openai", { callbackUrl: "/play" })}>Sign in with OpenAI</Button>
  );
}
