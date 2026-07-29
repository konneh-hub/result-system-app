import { z } from "zod";

export const courseSchema = z.object({
  code: z.string().min(1),
  title: z.string().min(1),
  creditUnits: z.number().min(1),
  programmeId: z.string().min(1),
  semesterId: z.string().min(1),
});
