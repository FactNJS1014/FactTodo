'use server';

import { categorySchema, CategoryInput } from '@/lib/validations/category.schema';

export async function validateCategoryData(data: CategoryInput) {
  const parsed = categorySchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }
  return { success: true, data: parsed.data };
}
