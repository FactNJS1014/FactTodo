import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  getDoc,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { CategoryItem } from '@/types/category';
import { CategoryInput } from '@/lib/validations/category.schema';

export const categoryService = {
  async getCategories(userId: string): Promise<CategoryItem[]> {
    if (!userId) return [];
    try {
      const q = query(
        collection(db, 'categories'),
        where('userId', '==', userId)
      );
      const snapshot = await getDocs(q);
      const items: CategoryItem[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        items.push({
          id: docSnap.id,
          name: data.name || '',
          icon: data.icon || 'Folder',
          color: data.color || '#3b82f6',
          userId: data.userId,
          createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt || new Date().toISOString(),
          updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt || new Date().toISOString(),
        });
      });
      return items;
    } catch (err) {
      console.error('Error fetching categories:', err);
      return [];
    }
  },

  async createCategory(userId: string, data: CategoryInput): Promise<CategoryItem> {
    const catId = `cat_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
    const catRef = doc(db, 'categories', catId);
    
    const payload = {
      id: catId,
      name: data.name,
      icon: data.icon || 'Folder',
      color: data.color || '#3b82f6',
      userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(catRef, payload);

    return {
      id: catId,
      name: data.name,
      icon: data.icon || 'Folder',
      color: data.color || '#3b82f6',
      userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  },

  async updateCategory(catId: string, userId: string, data: Partial<CategoryInput>): Promise<void> {
    const catRef = doc(db, 'categories', catId);
    const catSnap = await getDoc(catRef);
    if (!catSnap.exists() || catSnap.data().userId !== userId) {
      throw new Error('Unauthorized or category not found');
    }
    await updateDoc(catRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
  },

  async deleteCategory(catId: string, userId: string): Promise<void> {
    const catRef = doc(db, 'categories', catId);
    const catSnap = await getDoc(catRef);
    if (!catSnap.exists() || catSnap.data().userId !== userId) {
      throw new Error('Unauthorized or category not found');
    }
    await deleteDoc(catRef);
  },
};
