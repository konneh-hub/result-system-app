import { z } from "zod";

export const createFacultySchema = z.object({
  name: z.string().min(1),
});
