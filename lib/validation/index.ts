import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const courseSchema = z.object({
  code: z.string().min(3),
  title: z.string().min(3),
  creditUnits: z.number().min(1).max(6),
});

export type LoginSchema = z.infer<typeof loginSchema>;
export type CourseSchema = z.infer<typeof courseSchema>;
