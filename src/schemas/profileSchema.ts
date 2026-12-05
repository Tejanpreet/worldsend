import { z } from "zod";

export const profileSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Enter your full name (at least 2 characters).")
    .max(60, "Your full name must be 60 characters or fewer."),
});

export type ProfileValues = z.infer<typeof profileSchema>;
