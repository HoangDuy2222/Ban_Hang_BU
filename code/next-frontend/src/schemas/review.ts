import { z } from 'zod';
import { APP_TEXT } from '@/constants/text';

export const userReviewSchema = z.object({
  star: z.number().min(1, { message: APP_TEXT.VALIDATION.REVIEW_STAR_REQ }).max(5),
  comment: z.string({ message: APP_TEXT.VALIDATION.REVIEW_COMMENT_REQ }).min(1, { message: APP_TEXT.VALIDATION.REVIEW_COMMENT_REQ }),
});

export const reviewSchema = z.object({
  adminResponse: z.string({ message: APP_TEXT.VALIDATION.REVIEW_RESPONSE_REQ }).min(1, { message: APP_TEXT.VALIDATION.REVIEW_RESPONSE_REQ }),
});

export type UserReviewFormData = z.infer<typeof userReviewSchema>;
export type ReviewFormData = z.infer<typeof reviewSchema>;
