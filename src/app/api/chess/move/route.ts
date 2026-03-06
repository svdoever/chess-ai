import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { pickAiMove } from "@/lib/chess-ai";
import { chessMoveRequestSchema } from "@/lib/chess-contract";
import { loadGame, saveGame } from "@/lib/chess-store";
import { isOpenAIOAuthConfigured } from "@/lib/env";

function statusFromGame(game: ReturnType<typeof loadGame>) {
  if (game.isCheckmate()) return "checkmate";
  if (game.isStalemate()) return "stalemate";
  if (game.isDraw()) return "draw";
  if (game.inCheck()) return "check";
  return "active";
}

export async function POST(request: Request) {
  const session = await auth();
  if (isOpenAIOAuthConfigured() && !session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = chessMoveRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const game = loadGame(parsed.data.gameId);

  const playerMoveResult = game.move({
    from: parsed.data.from,
    to: parsed.data.to,
    promotion: parsed.data.promotion,
  });

  if (!playerMoveResult) {
    return NextResponse.json({ error: "Illegal move" }, { status: 400 });
  }

  let aiMoveResult = null;
  if (!game.isGameOver()) {
    const aiMove = pickAiMove(game, parsed.data.difficulty);
    if (aiMove) {
      aiMoveResult = game.move(aiMove);
    }
  }

  saveGame(parsed.data.gameId, game.fen());

  return NextResponse.json({
    playerMoveResult,
    aiMoveResult,
    gameStatus: statusFromGame(game),
    board: game.fen(),
    history: game.history({ verbose: true }),
  });
}
