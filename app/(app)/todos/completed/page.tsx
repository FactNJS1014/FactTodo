'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/auth-context';
import { todoService } from '@/lib/services/todo.service';
import { categoryService } from '@/lib/services/category.service';
import { TodoItem } from '@/types/todo';
import { CategoryItem } from '@/types/category';
import { TodoCard } from '@/components/todos/todo-card';
import { TodoDeleteDialog } from '@/components/todos/todo-delete-dialog';
import { useToast } from '@/components/ui/toast';
import { CheckCircle2, RotateCcw } from 'lucide-react';

export default function CompletedTodosPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [todoToDelete, setTodoToDelete] = useState<TodoItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [fetchedTodos, fetchedCats] = await Promise.all([
        todoService.getTodos(user.uid),
        categoryService.getCategories(user.uid),
      ]);
      const completedOnly = fetchedTodos.filter((t) => t.status === 'COMPLETED');
      setTodos(completedOnly);
      setCategories(fetchedCats);
    } catch (err) {
      console.error('Failed to load completed todos', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleToggleComplete = async (todo: TodoItem) => {
    if (!user) return;
    try {
      const newStatus = await todoService.toggleComplete(todo.id, user.uid, todo.status);
      setTodos((prev) => prev.filter((t) => t.id !== todo.id));
      toast('Task restored to active todo list', 'success');
    } catch (err) {
      toast('Failed to restore task', 'error');
    }
  };

  const handleDeleteClick = (todo: TodoItem) => {
    setTodoToDelete(todo);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!user || !todoToDelete) return;
    setIsDeleting(true);
    try {
      await todoService.deleteTodo(todoToDelete.id, user.uid);
      setTodos((prev) => prev.filter((t) => t.id !== todoToDelete.id));
      toast('Task deleted permanently', 'success');
      setIsDeleteOpen(false);
      setTodoToDelete(null);
    } catch (err) {
      toast('Failed to delete task', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const getCategory = (catId?: string) => categories.find((c) => c.id === catId);

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-mono text-white tracking-tight uppercase">
              Completed Tasks Archive
            </h1>
            <p className="text-xs text-slate-400 font-mono">
              History of achieved tactical goals ({todos.length} items).
            </p>
          </div>
        </div>
      </div>

      {todos.length === 0 && !loading ? (
        <div className="py-12 text-center text-xs text-slate-500 font-mono gaming-card">
          No completed tasks in archive.
        </div>
      ) : (
        <div className="space-y-3">
          {todos.map((todo) => (
            <TodoCard
              key={todo.id}
              todo={todo}
              category={getCategory(todo.categoryId)}
              onToggleComplete={handleToggleComplete}
              onEdit={() => {}}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      )}

      <TodoDeleteDialog
        isOpen={isDeleteOpen}
        todoTitle={todoToDelete?.title}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}
