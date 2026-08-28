import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { NotificationItem, NotificationType } from '@/types/notification';

export const notificationService = {
  async getNotifications(userId: string): Promise<NotificationItem[]> {
    if (!userId) return [];
    try {
      const q = query(
        collection(db, 'notifications'),
        where('userId', '==', userId)
      );
      const snapshot = await getDocs(q);
      const items: NotificationItem[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        items.push({
          id: docSnap.id,
          userId: data.userId,
          title: data.title || '',
          message: data.message || '',
          type: (data.type as NotificationType) || 'SYSTEM',
          read: !!data.read,
          createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt || new Date().toISOString(),
          todoId: data.todoId || undefined,
        });
      });
      return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (err) {
      console.error('Error fetching notifications:', err);
      return [];
    }
  },

  async createNotification(
    userId: string,
    title: string,
    message: string,
    type: NotificationType = 'SYSTEM',
    todoId?: string
  ): Promise<void> {
    const id = `notif_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
    const ref = doc(db, 'notifications', id);
    await setDoc(ref, {
      id,
      userId,
      title,
      message,
      type,
      read: false,
      todoId: todoId || null,
      createdAt: serverTimestamp(),
    });
  },

  async markAsRead(notificationId: string, userId: string): Promise<void> {
    const ref = doc(db, 'notifications', notificationId);
    await updateDoc(ref, {
      read: true,
    });
  },

  async markAllAsRead(userId: string): Promise<void> {
    const notifications = await this.getNotifications(userId);
    const unread = notifications.filter((n) => !n.read);
    const promises = unread.map((n) => updateDoc(doc(db, 'notifications', n.id), { read: true }));
    await Promise.all(promises);
  },
};
