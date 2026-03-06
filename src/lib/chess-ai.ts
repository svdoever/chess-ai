import { Chess, type PieceSymbol } from "chess.js";

export type Difficulty = "easy" | "medium" | "hard";

const depthByDifficulty: Record<Difficulty, number> = {
  easy: 1,
  medium: 2,
  hard: 3,
};

const pieceValue: Record<PieceSymbol, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20_000,
};

export function pickAiMove(game: Chess, difficulty: Difficulty) {
  const depth = depthByDifficulty[difficulty];
  const aiColor = game.turn();
  const moves = game.moves({ verbose: true });

  let bestScore = Number.NEGATIVE_INFINITY;
  let bestMove = moves[0] ?? null;

  for (const move of moves) {
    const next = new Chess(game.fen());
    next.move(move);
    const score = minimax(
      next,
      depth - 1,
      Number.NEGATIVE_INFINITY,
      Number.POSITIVE_INFINITY,
      false,
      aiColor,
    );

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}

function minimax(
  game: Chess,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
  aiColor: "w" | "b",
) {
  if (depth === 0 || game.isGameOver()) {
    return evaluate(game, aiColor);
  }

  const moves = game.moves({ verbose: true });

  if (maximizing) {
    let value = Number.NEGATIVE_INFINITY;
    for (const move of moves) {
      const next = new Chess(game.fen());
      next.move(move);
      value = Math.max(value, minimax(next, depth - 1, alpha, beta, false, aiColor));
      alpha = Math.max(alpha, value);
      if (alpha >= beta) break;
    }
    return value;
  }

  let value = Number.POSITIVE_INFINITY;
  for (const move of moves) {
    const next = new Chess(game.fen());
    next.move(move);
    value = Math.min(value, minimax(next, depth - 1, alpha, beta, true, aiColor));
    beta = Math.min(beta, value);
    if (beta <= alpha) break;
  }
  return value;
}

export function evaluate(game: Chess, aiColor: "w" | "b") {
  if (game.isCheckmate()) {
    return game.turn() === aiColor ? -100_000 : 100_000;
  }

  if (game.isDraw() || game.isStalemate() || game.isInsufficientMaterial()) {
    return 0;
  }

  const board = game.board();
  let score = 0;

  for (const row of board) {
    for (const piece of row) {
      if (!piece) continue;
      const base = pieceValue[piece.type];
      score += piece.color === aiColor ? base : -base;
    }
  }

  const mobility = game.moves().length;
  score += game.turn() === aiColor ? mobility : -mobility;

  return score;
}
