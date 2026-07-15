import { z } from 'zod';
import { FormInstance } from 'antd';

/**
 * Tạo một validator rule cho Ant Design Form sử dụng Zod schema.
 * @param schema Zod schema chung của cả form
 * @param form Instance của form (lấy từ Form.useForm())
 * @param fieldName Tên của trường cần validate (để tìm đúng lỗi trong issues của Zod)
 */
export const createZodRule = (schema: z.ZodTypeAny, form: FormInstance, fieldName: string | string[]) => {
  return {
    validator: async (_: any, __: any) => {
      // Dùng form.getFieldsValue(true) để lấy giá trị mới nhất bao gồm cả field đang được gõ
      const values = form.getFieldsValue(true);
      const result = schema.safeParse(values);
      
      if (!result.success) {
        const fieldPathArray = Array.isArray(fieldName) ? fieldName : [fieldName];
        
        // Tìm issue tương ứng với field hiện tại
        const issue = result.error.issues.find(i => {
          if (i.path.length !== fieldPathArray.length) return false;
          return i.path.every((p, idx) => String(p) === String(fieldPathArray[idx]));
        });

        if (issue) {
          let errorMessage = issue.message;
          if (
            (issue.code === 'invalid_type' && (issue as any).received === 'undefined') ||
            errorMessage.includes('received undefined')
          ) {
            errorMessage = 'Trường này bắt buộc nhập';
          }
          return Promise.reject(new Error(errorMessage));
        }
      }
      return Promise.resolve();
    }
  };
};
