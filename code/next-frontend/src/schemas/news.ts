import { z } from 'zod';
import { APP_TEXT } from '@/constants/text';
import { NEWS_UI_SIZES } from '@/constants/news';

export const newsArticleSchema = z.object({
  title: z
    .string({ message: APP_TEXT.VALIDATION.NEWS_TITLE_MIN })
    .trim()
    .min(NEWS_UI_SIZES.MIN_TITLE_LENGTH, { message: APP_TEXT.VALIDATION.NEWS_TITLE_MIN }),
  categoryId: z
    .number({ message: APP_TEXT.VALIDATION.NEWS_CATEGORY_REQ })
    .min(1, { message: APP_TEXT.VALIDATION.NEWS_CATEGORY_REQ }),
  authorName: z
    .string({ message: APP_TEXT.VALIDATION.NEWS_AUTHOR_MIN })
    .trim()
    .min(NEWS_UI_SIZES.MIN_AUTHOR_LENGTH, { message: APP_TEXT.VALIDATION.NEWS_AUTHOR_MIN }),
  summary: z.string().optional(),
  content: z
    .string({ message: APP_TEXT.VALIDATION.NEWS_CONTENT_MIN })
    .refine(
      (val) => val.replace(/<[^>]*>/g, '').trim().length >= NEWS_UI_SIZES.MIN_TITLE_LENGTH,
      { message: APP_TEXT.VALIDATION.NEWS_CONTENT_MIN }
    ),
  thumbnailUrl: z.string().optional(),
  imageCaption: z.string().optional(),
  medicalNote: z.string().optional(),
  tagsInput: z.string().optional(),
  readingMinutes: z
    .number()
    .min(1)
    .max(NEWS_UI_SIZES.MAX_READING_MINUTES)
    .optional(),
  isFeatured: z.boolean().optional(),
  status: z.number(),
  suggestedProductIds: z.array(z.number()).optional(),
});

export const newsCategorySchema = z.object({
  name: z
    .string({ message: APP_TEXT.VALIDATION.NEWS_CATEGORY_NAME_MIN })
    .trim()
    .min(NEWS_UI_SIZES.MIN_CATEGORY_NAME_LENGTH, {
      message: APP_TEXT.VALIDATION.NEWS_CATEGORY_NAME_MIN,
    }),
  badgeTheme: z.string().optional(),
});

export const newsletterSchema = z.object({
  email: z
    .string({ message: APP_TEXT.VALIDATION.NEWSLETTER_EMAIL_INV })
    .trim()
    .email({ message: APP_TEXT.VALIDATION.NEWSLETTER_EMAIL_INV }),
});

export type NewsArticleFormValues = z.infer<typeof newsArticleSchema>;
export type NewsCategoryFormValues = z.infer<typeof newsCategorySchema>;
