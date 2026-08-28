import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { TodoItem, TodoPriority, TodoStatus } from '@/types/todo';
import { TodoInput } from '@/lib/validations/todo.schema';

export const todoService = {
  async getTodos(userId: string): Promise<TodoItem[]> {
    if (!userId) return [];
    try {
      const q = query(
        collection(db, 'todos'),
        where('userId', '==', userId)
      );
      const snapshot = await getDocs(q);
      const items: TodoItem[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        items.push({
          id: docSnap.id,
          title: data.title || '',
          description: data.description || '',
          userId: data.userId,
          categoryId: data.categoryId || '',
          priority: (data.priority as TodoPriority) || 'MEDIUM',
          status: (data.status as TodoStatus) || 'TODO',
          dueDate: data.dueDate || '',
          dueTime: data.dueTime || '',
          completedAt: data.completedAt?.toDate?.()?.toISOString() || data.completedAt || '',
          createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt || new Date().toISOString(),
          updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt || new Date().toISOString(),
          tags: Array.isArray(data.tags) ? data.tags : [],
          order: typeof data.order === 'number' ? data.order : 0,
        });
      });
      // Sort in memory by order ascending, then by createdAt desc
      return items.sort((a, b) => {
        if (a.order !== b.order) return a.order - b.order;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    } catch (err) {
      console.error('Error fetching todos:', err);
      return [];
    }
  },

  async createTodo(userId: string, data: TodoInput): Promise<TodoItem> {
    const todoId = `todo_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
    const todoRef = doc(db, 'todos', todoId);
    
    // Get highest current order
    const existing = await this.getTodos(userId);
    const maxOrder = existing.length > 0 ? Math.max(...existing.map((t) => t.order || 0)) : 0;

    const newTodoPayload = {
      id: todoId,
      title: data.title,
      description: data.description || '',
      userId,
      categoryId: data.categoryId || '',
      priority: data.priority,
      status: data.status || 'TODO',
      dueDate: data.dueDate || '',
      dueTime: data.dueTime || '',
      tags: data.tags || [],
      order: maxOrder + 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      completedAt: data.status === 'COMPLETED' ? serverTimestamp() : null,
    };

    await setDoc(todoRef, newTodoPayload);

    return {
      id: todoId,
      title: data.title,
      description: data.description || '',
      userId,
      categoryId: data.categoryId || '',
      priority: data.priority,
      status: data.status || 'TODO',
      dueDate: data.dueDate || '',
      dueTime: data.dueTime || '',
      tags: data.tags || [],
      order: maxOrder + 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: data.status === 'COMPLETED' ? new Date().toISOString() : undefined,
    };
  },

  async updateTodo(todoId: string, userId: string, data: Partial<TodoInput>): Promise<void> {
    const todoRef = doc(db, 'todos', todoId);
    const todoSnap = await getDoc(todoRef);
    if (!todoSnap.exists() || todoSnap.data().userId !== userId) {
      throw new Error('Unauthorized or todo not found');
    }

    const payload: Record<string, any> = {
      ...data,
      updatedAt: serverTimestamp(),
    };

    if (data.status === 'COMPLETED') {
      payload.completedAt = serverTimestamp();
    } else if (data.status && data.status !== 'COMPLETED') {
      payload.completedAt = null;
    }

    await updateDoc(todoRef, payload);
  },

  async toggleComplete(todoId: string, userId: string, currentStatus: TodoStatus): Promise<TodoStatus> {
    const nextStatus: TodoStatus = currentStatus === 'COMPLETED' ? 'TODO' : 'COMPLETED';
    const todoRef = doc(db, 'todos', todoId);
    const todoSnap = await getDoc(todoRef);
    if (!todoSnap.exists() || todoSnap.data().userId !== userId) {
      throw new Error('Unauthorized or todo not found');
    }

    await updateDoc(todoRef, {
      status: nextStatus,
      completedAt: nextStatus === 'COMPLETED' ? serverTimestamp() : null,
      updatedAt: serverTimestamp(),
    });

    return nextStatus;
  },

  async deleteTodo(todoId: string, userId: string): Promise<void> {
    const todoRef = doc(db, 'todos', todoId);
    const todoSnap = await getDoc(todoRef);
    if (!todoSnap.exists() || todoSnap.data().userId !== userId) {
      throw new Error('Unauthorized or todo not found');
    }
    await deleteDoc(todoRef);
  },

  async reorderTodos(userId: string, orderedIds: string[]): Promise<void> {
    const promises = orderedIds.map((id, index) => {
      const todoRef = doc(db, 'todos', id);
      return updateDoc(todoRef, {
        order: index,
        updatedAt: serverTimestamp(),
      });
    });
    await Promise.all(promises);
  },
};
