import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { ChessClient } from "@/components/chess/chess-client";
import { isOpenAIOAuthConfigured } from "@/lib/env";

export default async function PlayPage() {
  const session = await auth();
  const oauthEnabled = isOpenAIOAuthConfigured();

  if (oauthEnabled && !session?.user?.id) {
    redirect("/api/auth/signin");
  }

  const gameId = `game:${session?.user?.id ?? "guest-local"}`;

  return (
    <main className="container mx-auto px-4 py-10">
      <ChessClient gameId={gameId} />
    </main>
  );
}
