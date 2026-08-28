export type NotificationType = 'DUE_SOON' | 'OVERDUE' | 'COMPLETED' | 'SYSTEM';

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
  todoId?: string;
}
