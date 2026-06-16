import { z } from 'zod';
import { APP_TEXT } from '@/constants/text';

export const checkoutSchema = z.object({
  fullName: z.string().min(1, { message: APP_TEXT.CHECKOUT.VALIDATION_NAME }),
  phone: z.string()
    .regex(/^(0|84)(3|5|7|8|9)([0-9]{8})$/, { message: APP_TEXT.AUTH.PHONE_INVALID }),
  email: z.string().email({ message: APP_TEXT.AUTH.EMAIL_LABEL }),
  address: z.string().min(1, { message: APP_TEXT.CHECKOUT.VALIDATION_ADDRESS }),
  note: z.string().optional(),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;
