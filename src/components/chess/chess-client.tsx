"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Chessboard } from "@/components/chess/chessboard";
import { BaseSelect } from "@/components/ui/base-select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type Difficulty = "easy" | "medium" | "hard";

type ChessState = {
  gameId: string;
  board: string;
  gameStatus: string;
  turn: "w" | "b";
};

type MoveResult = {
  from: string;
  to: string;
  san?: string;
  color?: "w" | "b";
  piece?: string;
  token?: string;
};

type MoveResponse = {
  playerMoveResult: MoveResult;
  aiMoveResult: MoveResult | null;
};

export function ChessClient({ gameId }: { gameId: string }) {
  const queryClient = useQueryClient();
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [lastPlayerMove, setLastPlayerMove] = useState<MoveResult | null>(null);
  const [lastAiMove, setLastAiMove] = useState<MoveResult | null>(null);

  const stateQuery = useQuery({
    queryKey: ["chess", gameId],
    queryFn: async () => {
      const response = await fetch(`/api/chess/state?gameId=${encodeURIComponent(gameId)}`);
      if (!response.ok) throw new Error("Failed to load game state");
      return (await response.json()) as ChessState;
    },
  });

  const moveMutation = useMutation({
    mutationFn: async ({ from, to }: { from: string; to: string }) => {
      const response = await fetch("/api/chess/move", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId, from, to, difficulty }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error || "Invalid move");
      }

      return (await response.json()) as MoveResponse;
    },
    onSuccess: (data) => {
      setLastPlayerMove(
        data.playerMoveResult ? { ...data.playerMoveResult, token: crypto.randomUUID() } : null,
      );
      setLastAiMove(
        data.aiMoveResult ? { ...data.aiMoveResult, token: crypto.randomUUID() } : null,
      );
      queryClient.invalidateQueries({ queryKey: ["chess", gameId] });
    },
  });

  const resetMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/chess/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId }),
      });
      if (!response.ok) throw new Error("Reset failed");
      return response.json();
    },
    onSuccess: () => {
      setLastPlayerMove(null);
      setLastAiMove(null);
      queryClient.invalidateQueries({ queryKey: ["chess", gameId] });
    },
  });

  const statusText = useMemo(() => {
    const state = stateQuery.data;
    if (!state) return "Loading game...";
    return `${state.gameStatus} | Turn: ${state.turn === "w" ? "White" : "Black"}`;
  }, [stateQuery.data]);

  return (
    <Card className="mx-auto w-full max-w-4xl">
      <CardHeader>
        <CardTitle>Play vs Computer</CardTitle>
        <CardDescription>Custom minimax AI with alpha-beta pruning.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_200px_auto]">
          <div className="text-sm text-slate-700">{statusText}</div>
          <BaseSelect
            value={difficulty}
            onChange={(value) => setDifficulty(value as Difficulty)}
            options={[
              { label: "Easy", value: "easy" },
              { label: "Medium", value: "medium" },
              { label: "Hard", value: "hard" },
            ]}
            placeholder="Select difficulty"
          />
          <Button
            variant="outline"
            onClick={() => resetMutation.mutate()}
            disabled={resetMutation.isPending}
          >
            New Game
          </Button>
        </div>

        {stateQuery.data ? (
          <Chessboard
            fen={stateQuery.data.board}
            busy={moveMutation.isPending || stateQuery.isFetching}
            lastPlayerMove={lastPlayerMove}
            lastAiMove={lastAiMove}
            onMove={(from, to) => moveMutation.mutate({ from, to })}
          />
        ) : (
          <p className="text-sm text-slate-600">Loading board...</p>
        )}

        {lastAiMove?.san ? (
          <p className="text-sm font-medium text-rose-700">AI move: {lastAiMove.san}</p>
        ) : null}

        {moveMutation.error ? (
          <p className="text-sm text-red-600">{moveMutation.error.message}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}
