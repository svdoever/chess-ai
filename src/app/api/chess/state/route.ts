import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { chessStateRequestSchema } from "@/lib/chess-contract";
import { loadGame, saveGame } from "@/lib/chess-store";
import { isOpenAIOAuthConfigured } from "@/lib/env";

function statusFromGame(game: ReturnType<typeof loadGame>) {
  if (game.isCheckmate()) return "checkmate";
  if (game.isStalemate()) return "stalemate";
  if (game.isDraw()) return "draw";
  if (game.inCheck()) return "check";
  return "active";
}

export async function GET(request: Request) {
  const session = await auth();
  if (isOpenAIOAuthConfigured() && !session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = chessStateRequestSchema.safeParse({ gameId: searchParams.get("gameId") });
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid gameId" }, { status: 400 });
  }

  const game = loadGame(parsed.data.gameId);
  saveGame(parsed.data.gameId, game.fen());

  return NextResponse.json({
    gameId: parsed.data.gameId,
    board: game.fen(),
    gameStatus: statusFromGame(game),
    turn: game.turn(),
  });
}
