import { z } from 'zod';
import { APP_TEXT } from '@/constants/text';

export const categorySchema = z.object({
  name: z.string({ message: APP_TEXT.VALIDATION.CATEGORY_NAME_MIN }).min(2, { message: APP_TEXT.VALIDATION.CATEGORY_NAME_MIN }),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  parentId: z.number().nullable().optional(),
});

export const productSchema = z.object({
  name: z.string({ message: APP_TEXT.VALIDATION.PRODUCT_NAME_REQ }).min(2, { message: APP_TEXT.VALIDATION.PRODUCT_NAME_REQ }),
  sku: z.string({ message: APP_TEXT.VALIDATION.PRODUCT_SKU_REQ }).min(1, { message: APP_TEXT.VALIDATION.PRODUCT_SKU_REQ }),
  categoryId: z.number().min(1, { message: APP_TEXT.VALIDATION.PRODUCT_CATEGORY_REQ }),
  brand: z.string().optional(),
  origin: z.string().optional(),
  unitId: z.number({ message: APP_TEXT.VALIDATION.PRODUCT_UNIT_REQ }).min(1, { message: APP_TEXT.VALIDATION.PRODUCT_UNIT_REQ }),
  shortDescription: z.string().optional(),
  description: z.string().optional(),
  price: z.number({ message: APP_TEXT.VALIDATION.PRODUCT_PRICE_REQ }).min(0, { message: APP_TEXT.VALIDATION.PRODUCT_PRICE_MIN }),
  quantity: z.number().min(0, { message: APP_TEXT.VALIDATION.PRODUCT_QUANTITY_MIN }),
  importPrice: z.number().optional(),
  images: z.array(z.string()).optional(),
  videoUrl: z.string().optional(),
  status: z.number().optional(),
  isNew: z.boolean().optional(),
}).superRefine((data, ctx) => {
  if (data.isNew && (!data.importPrice || data.importPrice <= 0)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: APP_TEXT.VALIDATION.PRODUCT_IMPORT_PRICE_REQ,
      path: ['importPrice']
    });
  }
});

export const promotionSchema = z.object({
  name: z.string({ message: APP_TEXT.VALIDATION.PROMOTION_NAME_REQ }).min(2, { message: APP_TEXT.VALIDATION.PROMOTION_NAME_REQ }),
  description: z.string().optional(),
  promotionValue: z.number().min(1, { message: APP_TEXT.VALIDATION.PROMOTION_VALUE_MIN }),
  dates: z.array(z.any()).min(2, { message: APP_TEXT.VALIDATION.PROMOTION_DATES_REQ }).optional(),
  isActive: z.boolean().default(true),
}).superRefine((data, ctx) => {
  if (!data.dates || data.dates.length < 2 || !data.dates[0] || !data.dates[1]) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: APP_TEXT.VALIDATION.PROMOTION_DATES_REQ,
      path: ['dates']
    });
  }
});

export const userSchema = z.object({
  fullName: z.string({ message: APP_TEXT.VALIDATION.USER_FULLNAME_REQ }).min(2, { message: APP_TEXT.VALIDATION.USER_FULLNAME_REQ }),
  email: z.string({ message: APP_TEXT.VALIDATION.USER_EMAIL_INV }).email({ message: APP_TEXT.VALIDATION.USER_EMAIL_INV }),
  password: z.string().optional(), // Có thể rỗng khi update
  phone: z.string({ message: APP_TEXT.VALIDATION.USER_PHONE_INV }).regex(/^0[0-9]{9}$/, { message: APP_TEXT.VALIDATION.USER_PHONE_INV }),
  gender: z.enum(['male', 'female', 'other'], { message: APP_TEXT.VALIDATION.USER_GENDER_REQ }),
  role: z.string({ message: APP_TEXT.VALIDATION.USER_ROLE_REQ }).min(1, { message: APP_TEXT.VALIDATION.USER_ROLE_REQ }),
});

export const importStockSchema = z.object({
  quantity: z
    .preprocess(
      (val) => {
        if (val === '' || val === null || val === undefined) return 0;
        const num = Number(val);
        return isNaN(num) ? 0 : num;
      },
      z.number().refine(val => val !== 0, { message: APP_TEXT.VALIDATION.IMPORT_QUANTITY_MIN })
    ),
  importPrice: z
    .preprocess(
      (val) => {
        if (val === '' || val === null || val === undefined) return 0;
        const num = Number(val);
        return isNaN(num) ? 0 : num;
      },
      z.number().refine(val => val !== 0, { message: APP_TEXT.VALIDATION.IMPORT_PRICE_MIN })
    ),
  sellingPrice: z
    .preprocess(
      (val) => {
        if (val === '' || val === null || val === undefined) return undefined;
        const num = Number(val);
        return isNaN(num) ? 0 : num;
      },
      z.number()
        .min(1, { message: APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.SELLING_PRICE_ERROR })
        .optional()
    ),
  note: z.string().optional()
}).superRefine((data, ctx) => {
  const qty = data.quantity;
  const price = data.importPrice;
  if ((qty > 0 && price < 0) || (qty < 0 && price > 0)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Số lượng và tiền nhập phải cùng dấu (cùng âm hoặc cùng dương)',
      path: ['importPrice']
    });
  }
});

export type CategoryFormData = z.infer<typeof categorySchema>;
export type ProductFormData = z.infer<typeof productSchema>;
export type PromotionFormData = z.infer<typeof promotionSchema>;
export type UserFormData = z.infer<typeof userSchema>;
export type ImportStockFormData = z.infer<typeof importStockSchema>;
