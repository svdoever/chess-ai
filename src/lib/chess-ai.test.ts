import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { evaluate, pickAiMove } from "@/lib/chess-ai";

describe("chess ai", () => {
  it("evaluates checkmate as decisive", () => {
    const game = new Chess("7k/6Q1/6K1/8/8/8/8/8 b - - 0 1");
    expect(game.isCheckmate()).toBe(true);
    expect(evaluate(game, "w")).toBeGreaterThan(10_000);
  });

  it("returns a legal move", () => {
    const game = new Chess();
    const move = pickAiMove(game, "easy");
    expect(move).toBeTruthy();
    if (move) {
      const legalUcis = new Set(
        game.moves({ verbose: true }).map((item) => `${item.from}${item.to}`),
      );
      expect(legalUcis.has(`${move.from}${move.to}`)).toBe(true);
    }
  });
});
