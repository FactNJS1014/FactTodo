import { collection, doc, setDoc, getDocs, query, where, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { ActivityLogItem } from '@/types/activity';

export const activityService = {
  async logActivity(
    userId: string,
    action: string,
    entity: 'TODO' | 'CATEGORY' | 'PROFILE' | 'AUTH',
    entityId?: string
  ): Promise<void> {
    if (!userId) return;
    try {
      const id = `act_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
      const ref = doc(db, 'activityLogs', id);
      await setDoc(ref, {
        id,
        userId,
        action,
        entity,
        entityId: entityId || null,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.error('Error logging activity:', err);
    }
  },

  async getActivityLogs(userId: string): Promise<ActivityLogItem[]> {
    if (!userId) return [];
    try {
      const q = query(collection(db, 'activityLogs'), where('userId', '==', userId));
      const snapshot = await getDocs(q);
      const items: ActivityLogItem[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        items.push({
          id: docSnap.id,
          userId: data.userId,
          action: data.action,
          entity: data.entity,
          entityId: data.entityId || undefined,
          createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt || new Date().toISOString(),
        });
      });
      return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (err) {
      console.error('Error fetching activity logs:', err);
      return [];
    }
  },
};
