import { postJson } from "./client";

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  displayName: string;
  email: string;
  password: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface ResetPasswordInput {
  token: string;
  password: string;
}

export interface ProfileInput {
  displayName: string;
}

/** Endpoint-specific browser auth actions; each resolves to an error message or null. */
export const login = (input: LoginInput): Promise<string | null> =>
  postJson("/api/auth/login", input);

export const logout = (): Promise<string | null> => postJson("/api/auth/logout", undefined, "POST");

export const register = (input: RegisterInput): Promise<string | null> =>
  postJson("/api/auth/register", input);

export const forgotPassword = (email: string): Promise<string | null> =>
  postJson("/api/auth/forgot-password", { email });

export const resetPassword = (input: ResetPasswordInput): Promise<string | null> =>
  postJson("/api/auth/reset-password", input);

export const changePassword = (input: ChangePasswordInput): Promise<string | null> =>
  postJson("/api/auth/change-password", input);

export const updateProfile = (input: ProfileInput): Promise<string | null> =>
  postJson("/api/auth/me", input, "PATCH");
