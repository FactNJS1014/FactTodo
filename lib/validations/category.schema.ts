import { z } from 'zod';

export const categorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(50, 'Category name is too long'),
  icon: z.string().default('Folder'),
  color: z.string().optional(),
});

export type CategoryInput = z.infer<typeof categorySchema>;
