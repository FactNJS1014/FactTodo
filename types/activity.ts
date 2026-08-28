export interface ActivityLogItem {
  id: string;
  userId: string;
  action: string;
  entity: 'TODO' | 'CATEGORY' | 'PROFILE' | 'AUTH';
  entityId?: string;
  createdAt: string;
}
