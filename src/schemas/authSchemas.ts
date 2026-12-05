import { z } from "zod";

const emailField = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .email("Enter a valid email address.");

export const signInSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Enter your password."),
});

export const signUpSchema = z
  .object({
    full_name: z
      .string()
      .trim()
      .min(2, "Enter your full name (at least 2 characters).")
      .max(60, "Your full name must be 60 characters or fewer."),
    email: emailField,
    password: z.string().min(8, "Use a password with at least 8 characters."),
    confirm_password: z.string().min(1, "Re-enter your password."),
    home_country: z
      .string()
      .refine(
        (value): value is "CA" | "US" | "GB" =>
          ["CA", "US", "GB"].includes(value),
        "Choose your home country.",
      ),
  })
  .superRefine((value, context) => {
    if (value.password !== value.confirm_password) {
      context.addIssue({
        code: "custom",
        path: ["confirm_password"],
        message: "The two passwords do not match.",
      });
    }
  });

export type SignInValues = z.output<typeof signInSchema>;
export type SignUpInput = z.input<typeof signUpSchema>;
export type SignUpValues = z.output<typeof signUpSchema>;
