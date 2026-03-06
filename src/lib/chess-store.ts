import { Chess } from "chess.js";

const store = new Map<string, string>();

export function loadGame(gameId: string) {
  const fen = store.get(gameId);
  return new Chess(fen);
}

export function saveGame(gameId: string, fen: string) {
  store.set(gameId, fen);
}

export function resetGame(gameId: string) {
  const game = new Chess();
  store.set(gameId, game.fen());
  return game;
}
