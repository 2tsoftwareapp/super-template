import { z } from "zod";

/** Mirrors the API's class-validator DTOs (apps/api/src/modules/auth/auth.dto.ts). */
export const emailField = z.string().email("Enter a valid email address");
export const passwordField = z
  .string()
  .min(8, "At least 8 characters")
  .max(128, "At most 128 characters");
export const nameField = z.string().min(1, "Required").max(100, "At most 100 characters");
