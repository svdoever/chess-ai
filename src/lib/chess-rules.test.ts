import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";

describe("chess rules", () => {
  it("generates legal pawn and knight opening moves", () => {
    const game = new Chess();
    const legal = game.moves();
    expect(legal).toContain("e4");
    expect(legal).toContain("Nf3");
  });

  it("detects stalemate", () => {
    const game = new Chess("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1");
    expect(game.isStalemate()).toBe(true);
  });
});
