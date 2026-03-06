import { z } from "zod";

export const difficultySchema = z.enum(["easy", "medium", "hard"]);

export const chessMoveRequestSchema = z.object({
  gameId: z.string().min(1),
  from: z.string().regex(/^[a-h][1-8]$/),
  to: z.string().regex(/^[a-h][1-8]$/),
  promotion: z.enum(["q", "r", "b", "n"]).optional(),
  difficulty: difficultySchema.default("medium"),
});

export const chessStateRequestSchema = z.object({
  gameId: z.string().min(1),
});
