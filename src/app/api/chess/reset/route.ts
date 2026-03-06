import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { chessStateRequestSchema } from "@/lib/chess-contract";
import { resetGame } from "@/lib/chess-store";
import { isOpenAIOAuthConfigured } from "@/lib/env";

export async function POST(request: Request) {
  const session = await auth();
  if (isOpenAIOAuthConfigured() && !session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = chessStateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const game = resetGame(parsed.data.gameId);

  return NextResponse.json({
    gameId: parsed.data.gameId,
    board: game.fen(),
    gameStatus: "active",
    turn: game.turn(),
  });
}
