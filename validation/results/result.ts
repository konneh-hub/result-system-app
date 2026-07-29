import { z } from "zod";

export const resultEntrySchema = z.object({
  registrationId: z.string().min(1),
  caScore: z.number().min(0).max(40),
  examScore: z.number().min(0).max(60),
});

export const resultReviewSchema = z.object({
  resultId: z.string().min(1),
  comment: z.string().trim().optional(),
});

export const resultApprovalSchema = z.object({
  resultId: z.string().min(1),
});

export const resultPublicationSchema = z.object({
  resultId: z.string().min(1),
  version: z.string().trim().optional(),
  notes: z.string().trim().optional(),
});
