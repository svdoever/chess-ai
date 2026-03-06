"use client";

import { Chess, type Move, type Square } from "chess.js";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const unicode: Record<string, string> = {
  wp: "♙",
  wn: "♘",
  wb: "♗",
  wr: "♖",
  wq: "♕",
  wk: "♔",
  bp: "♟",
  bn: "♞",
  bb: "♝",
  br: "♜",
  bq: "♛",
  bk: "♚",
};

type ChessboardProps = {
  fen: string;
  onMove: (from: string, to: string) => void;
  busy?: boolean;
  lastPlayerMove?: {
    from: string;
    to: string;
    color?: "w" | "b";
    piece?: string;
    token?: string;
  } | null;
  lastAiMove?: {
    from: string;
    to: string;
    color?: "w" | "b";
    piece?: string;
    token?: string;
  } | null;
};

const initialMaterial = {
  w: { p: 8, n: 2, b: 2, r: 2, q: 1 },
  b: { p: 8, n: 2, b: 2, r: 2, q: 1 },
} as const;

const captureOrder = ["q", "r", "b", "n", "p"] as const;

function materialCaptures(game: Chess) {
  const current = {
    w: { p: 0, n: 0, b: 0, r: 0, q: 0 },
    b: { p: 0, n: 0, b: 0, r: 0, q: 0 },
  };

  for (const row of game.board()) {
    for (const piece of row) {
      if (!piece || piece.type === "k") continue;
      current[piece.color][piece.type] += 1;
    }
  }

  const capturedByWhite: string[] = [];
  const capturedByBlack: string[] = [];

  for (const pieceType of captureOrder) {
    const missingBlack = initialMaterial.b[pieceType] - current.b[pieceType];
    const missingWhite = initialMaterial.w[pieceType] - current.w[pieceType];

    for (let i = 0; i < missingBlack; i += 1) capturedByWhite.push(unicode[`b${pieceType}`]);
    for (let i = 0; i < missingWhite; i += 1) capturedByBlack.push(unicode[`w${pieceType}`]);
  }

  return { capturedByWhite, capturedByBlack };
}

export function Chessboard({
  fen,
  onMove,
  busy = false,
  lastPlayerMove = null,
  lastAiMove = null,
}: ChessboardProps) {
  const game = useMemo(() => new Chess(fen), [fen]);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [boardSize, setBoardSize] = useState(0);
  const board = game.board();
  const [selected, setSelected] = useState<string | null>(null);
  const [movingPiece, setMovingPiece] = useState<{
    symbol: string;
    type: "player" | "ai";
    startX: number;
    startY: number;
    endX: number;
    endY: number;
    started: boolean;
  } | null>(null);

  useEffect(() => {
    if (!boardRef.current) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      setBoardSize(entry.contentRect.width);
    });
    observer.observe(boardRef.current);
    return () => observer.disconnect();
  }, []);

  const legalTargets = useMemo(() => {
    if (!selected) return [];
    return game
      .moves({ square: selected as Square, verbose: true })
      .map((move) => String((move as Move).to));
  }, [game, selected]);

  const captures = useMemo(() => materialCaptures(game), [game]);

  const squareCenter = useCallback(
    (square: string) => {
      const file = square.charCodeAt(0) - 97;
      const rank = 8 - Number.parseInt(square[1] ?? "8", 10);
      const cell = boardSize / 8;
      return {
        x: file * cell + cell / 2,
        y: rank * cell + cell / 2,
      };
    },
    [boardSize],
  );

  useEffect(() => {
    const source = lastAiMove ?? lastPlayerMove;
    if (!source || !boardSize) return;

    const from = source.from;
    const to = source.to;
    if (!from || !to) return;

    const destinationPiece = game.get(to as Square);
    const color = source.color ?? destinationPiece?.color;
    const piece = source.piece ?? destinationPiece?.type;
    if (!color || !piece) return;

    const symbol = unicode[`${color}${piece}`];
    if (!symbol) return;

    const start = squareCenter(from);
    const end = squareCenter(to);
    const type = source === lastAiMove ? "ai" : "player";

    setMovingPiece({
      symbol,
      type,
      startX: start.x,
      startY: start.y,
      endX: end.x,
      endY: end.y,
      started: false,
    });

    const raf = requestAnimationFrame(() => {
      setMovingPiece((prev) => (prev ? { ...prev, started: true } : null));
    });
    const timer = window.setTimeout(() => setMovingPiece(null), 520);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [lastAiMove, lastPlayerMove, boardSize, game, squareCenter]);

  const clickSquare = (square: string, hasOwnPiece: boolean) => {
    if (busy) return;

    if (selected && legalTargets.includes(square)) {
      onMove(selected, square);
      setSelected(null);
      return;
    }

    if (hasOwnPiece) {
      setSelected(square);
      return;
    }

    setSelected(null);
  };

  return (
    <div className="space-y-3">
      <div
        ref={boardRef}
        className="relative mx-auto grid aspect-square w-full max-w-[640px] grid-cols-8 overflow-hidden rounded-lg border-4 border-slate-700 shadow-xl"
      >
        {board.map((row, rankIndex) =>
          row.map((piece, fileIndex) => {
            const square = `${String.fromCharCode(97 + fileIndex)}${8 - rankIndex}`;
            const isLight = (rankIndex + fileIndex) % 2 === 0;
            const symbol = piece ? unicode[`${piece.color}${piece.type}`] : "";
            const ownTurnPiece = !!piece && piece.color === game.turn();
            const isSelected = selected === square;
            const isTarget = legalTargets.includes(square);
            const isPlayerLastMove =
              square === lastPlayerMove?.from || square === lastPlayerMove?.to;
            const isAiLastMove = square === lastAiMove?.from || square === lastAiMove?.to;
            const isLastPieceSquare = square === lastAiMove?.to || square === lastPlayerMove?.to;

            return (
              <button
                className={cn(
                  "relative flex aspect-square w-full items-center justify-center text-4xl transition-all duration-300 sm:text-5xl",
                  isLight ? "bg-[#f0d9b5]" : "bg-[#b58863]",
                  isSelected && "ring-2 ring-sky-500 ring-inset",
                  isPlayerLastMove && "animate-move-glow ring-2 ring-sky-300 ring-inset",
                  isAiLastMove && "animate-move-glow-ai ring-2 ring-rose-300 ring-inset",
                )}
                key={square}
                onClick={() => clickSquare(square, ownTurnPiece)}
                type="button"
              >
                <span
                  className={cn(
                    "drop-shadow-[0_2px_1px_rgba(0,0,0,0.35)]",
                    piece?.color === "w" ? "text-slate-100" : "text-slate-900",
                    isLastPieceSquare &&
                      (square === lastAiMove?.to ? "piece-glow-ai" : "piece-glow-player"),
                  )}
                >
                  {symbol}
                </span>
                {isTarget ? (
                  <span className="absolute h-3.5 w-3.5 rounded-full bg-sky-500/85" />
                ) : null}
              </button>
            );
          }),
        )}
        {movingPiece ? (
          <span
            className={cn(
              "pointer-events-none absolute z-30 text-4xl sm:text-5xl",
              movingPiece.type === "ai" ? "piece-glow-ai" : "piece-glow-player",
              "transition-transform duration-500 ease-out",
            )}
            style={{
              left: movingPiece.startX,
              top: movingPiece.startY,
              transform: movingPiece.started
                ? `translate(calc(-50% + ${movingPiece.endX - movingPiece.startX}px), calc(-50% + ${movingPiece.endY - movingPiece.startY}px))`
                : "translate(-50%, -50%)",
            }}
          >
            {movingPiece.symbol}
          </span>
        ) : null}
      </div>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="mb-2 font-medium text-slate-700">Captured by White</p>
          <Badge className="text-lg">{captures.capturedByWhite.join(" ") || "-"}</Badge>
        </div>
        <div>
          <p className="mb-2 font-medium text-slate-700">Captured by Black</p>
          <Badge className="text-lg">{captures.capturedByBlack.join(" ") || "-"}</Badge>
        </div>
      </div>
    </div>
  );
}
