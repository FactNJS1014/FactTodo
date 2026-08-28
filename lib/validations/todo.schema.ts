import { z } from 'zod';

export const todoSchema = z.object({
  title: z.string().min(1, 'Task title is required').max(150, 'Title is too long'),
  description: z.string().optional(),
  categoryId: z.string().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
  status: z.enum(['TODO', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']).default('TODO'),
  dueDate: z.string().optional(),
  dueTime: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

export type TodoInput = z.infer<typeof todoSchema>;
