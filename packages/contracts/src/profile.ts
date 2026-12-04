import { z } from "zod";

export const AVATAR_IDS = ["panda", "fox", "bluePanda", "frog", "monkey", "pigeon", "pinkPanda"] as const;
export const avatarIdSchema = z.enum(AVATAR_IDS);
export type AvatarId = z.infer<typeof avatarIdSchema>;
export const DEFAULT_AVATAR: AvatarId = "panda";

export const usernameSchema = z.string().trim().min(2).max(20)
  .regex(/^[\p{L}\p{N}_ -]+$/u, "Use letters, numbers, spaces, hyphens or underscores");
export const playerProfileSchema = z.object({
  username: usernameSchema,
  avatarId: avatarIdSchema.default(DEFAULT_AVATAR),
});
export type PlayerProfile = z.infer<typeof playerProfileSchema>;
export type LeaderboardEntry = PlayerProfile & { rank: number; xp: number };

const emailSchema = z.string().trim().email("Enter a valid email address").max(254).toLowerCase();
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128),
}).strict();
export const registrationSchema = loginSchema.extend({
  ...playerProfileSchema.shape,
  password: z.string().min(15, "Use at least 15 characters for your password").max(128),
});
export const avatarUpdateSchema = z.object({ avatarId: avatarIdSchema }).strict();

export type LoginInput = z.infer<typeof loginSchema>;
export type RegistrationInput = z.infer<typeof registrationSchema>;
