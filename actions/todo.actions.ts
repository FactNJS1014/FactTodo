'use server';

import { todoSchema, TodoInput } from '@/lib/validations/todo.schema';

export async function validateTodoData(data: TodoInput) {
  const parsed = todoSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }
  return { success: true, data: parsed.data };
}
