import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Invalid email address').optional().or(z.literal('')),
    username: z.preprocess(
      (val) => (typeof val === 'string' ? val.trim().replace(/^@+/, '').replace(/\s+/g, '_') : val),
      z
        .string()
        .min(2, 'User ID must be at least 2 characters')
        .max(30, 'User ID cannot exceed 30 characters')
        .regex(/^[a-zA-Z0-9_.-]+$/, 'User ID can only use letters, numbers, _, ., or -')
    ),
    password: z.string().min(4, 'Password must be at least 4 characters'),
    displayName: z.string().trim().max(32).optional().or(z.literal('')),
    inviteCode: z.string().trim().optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    emailOrUsername: z.string().min(1, 'Email or username is required'),
    password: z.string().min(1, 'Password is required'),
    inviteCode: z.string().trim().optional(),
  }),
});

export const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().optional(),
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    emailOrUsername: z.string().min(1, 'Email or username is required'),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().min(1, 'Reset token is required'),
    newPassword: z.string().min(6, 'Password must be at least 6 characters'),
  }),
});

export const verifyEmailSchema = z.object({
  body: z.object({
    token: z.string().min(1, 'Verification token is required'),
  }),
});
