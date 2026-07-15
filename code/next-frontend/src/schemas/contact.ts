import { z } from 'zod';
import { APP_TEXT } from '@/constants/text';

export const contactSchema = z.object({
  name: z.string({ message: APP_TEXT.VALIDATION.CONTACT_NAME_MIN }).min(2, { message: APP_TEXT.VALIDATION.CONTACT_NAME_MIN }),
  email: z.string({ message: APP_TEXT.VALIDATION.USER_EMAIL_INV }).email({ message: APP_TEXT.VALIDATION.USER_EMAIL_INV }),
  subject: z.string().optional(),
  message: z.string({ message: APP_TEXT.VALIDATION.CONTACT_MESSAGE_MIN }).min(10, { message: APP_TEXT.VALIDATION.CONTACT_MESSAGE_MIN }),
});

export type ContactFormData = z.infer<typeof contactSchema>;
