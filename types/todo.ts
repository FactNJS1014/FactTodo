export type TodoPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type TodoStatus = 'TODO' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface TodoItem {
  id: string;
  title: string;
  description?: string;
  userId: string;
  categoryId?: string;
  priority: TodoPriority;
  status: TodoStatus;
  dueDate?: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  order: number;
}
