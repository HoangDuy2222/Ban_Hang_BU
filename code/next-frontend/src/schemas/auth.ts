import { z } from 'zod';
import { APP_TEXT } from '@/constants/text';
import dayjs from 'dayjs';

export const loginSchema = z.object({
  email: z.string().email({ message: APP_TEXT.AUTH.EMAIL_LABEL }),
  password: z.string().min(8, { message: APP_TEXT.AUTH.PASSWORD_PLACEHOLDER }),
});

export const registerSchema = z.object({
  fullName: z.string().min(2, { message: APP_TEXT.AUTH.FULL_NAME_PLACEHOLDER }),
  gender: z.enum(['male', 'female', 'other']),
  dob: z.any().refine((val) => val, { message: APP_TEXT.VALIDATION.DOB_REQ }).refine((val) => {
    if (!val) return true;
    return dayjs(val).isBefore(dayjs().endOf('day'));
  }, { message: APP_TEXT.VALIDATION.DOB_MAX_TODAY }),
  phone: z.string()
    .regex(/^0[0-9]{9}$/, { message: APP_TEXT.AUTH.PHONE_INVALID }),
  email: z.string().email({ message: APP_TEXT.AUTH.EMAIL_LABEL }),
  password: z.string()
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=.])[A-Za-z\d@$!%*?&#^()_\-+=.]{8,}$/, 
    { message: APP_TEXT.AUTH.PASSWORD_STRENGTH_MSG }),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: APP_TEXT.AUTH.PASSWORD_MISMATCH,
  path: ['confirmPassword'],
});

export const resetPasswordSchema = z.object({
  token: z.string(),
  password: z.string()
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=.])[A-Za-z\d@$!%*?&#^()_\-+=.]{8,}$/, 
    { message: APP_TEXT.AUTH.PASSWORD_STRENGTH_MSG }),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: APP_TEXT.AUTH.PASSWORD_MISMATCH,
  path: ['confirmPassword'],
});

export const forgotPasswordSchema = z.object({
  email: z.string().email({ message: APP_TEXT.AUTH.EMAIL_LABEL }),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
