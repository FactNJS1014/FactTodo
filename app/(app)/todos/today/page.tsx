'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/auth-context';
import { todoService } from '@/lib/services/todo.service';
import { categoryService } from '@/lib/services/category.service';
import { TodoItem } from '@/types/todo';
import { CategoryItem } from '@/types/category';
import { TodoCard } from '@/components/todos/todo-card';
import { TodoFormDialog } from '@/components/todos/todo-form-dialog';
import { TodoDeleteDialog } from '@/components/todos/todo-delete-dialog';
import { useToast } from '@/components/ui/toast';
import { Calendar, Sun, Sunset, Moon, Plus } from 'lucide-react';

export default function TodayTodosPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [todoToEdit, setTodoToEdit] = useState<TodoItem | null>(null);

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
      const todayStr = new Date().toISOString().split('T')[0];
      const todayOnly = fetchedTodos.filter((t) => t.dueDate === todayStr);
      setTodos(todayOnly);
      setCategories(fetchedCats);
    } catch (err) {
      console.error('Failed to load today todos', err);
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
      setTodos((prev) =>
        prev.map((t) => (t.id === todo.id ? { ...t, status: newStatus } : t))
      );
      toast(
        newStatus === 'COMPLETED' ? 'Task completed!' : 'Task status restored.',
        'success'
      );
    } catch (err) {
      toast('Failed to update task', 'error');
    }
  };

  const handleEdit = (todo: TodoItem) => {
    setTodoToEdit(todo);
    setIsFormOpen(true);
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
      toast('Task deleted successfully', 'success');
      setIsDeleteOpen(false);
      setTodoToDelete(null);
    } catch (err) {
      toast('Failed to delete task', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const getCategory = (catId?: string) => categories.find((c) => c.id === catId);

  // Split into Morning, Afternoon, Evening
  const morningTasks = todos.filter((t) => {
    if (!t.dueTime) return true; // Default morning if no time specified
    const hour = parseInt(t.dueTime.split(':')[0], 10);
    return hour < 12;
  });

  const afternoonTasks = todos.filter((t) => {
    if (!t.dueTime) return false;
    const hour = parseInt(t.dueTime.split(':')[0], 10);
    return hour >= 12 && hour < 17;
  });

  const eveningTasks = todos.filter((t) => {
    if (!t.dueTime) return false;
    const hour = parseInt(t.dueTime.split(':')[0], 10);
    return hour >= 17;
  });

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-mono text-white tracking-tight uppercase">
              Today&apos;s Tactical Schedule
            </h1>
            <p className="text-xs text-slate-400 font-mono">
              Tasks segmented by time of day.
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setTodoToEdit(null);
            setIsFormOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl gaming-btn-primary font-mono text-xs uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" />
          <span>Add Task</span>
        </button>
      </div>

      {todos.length === 0 && !loading && (
        <div className="py-12 text-center text-xs text-slate-500 font-mono gaming-card">
          No tasks scheduled for today.
        </div>
      )}

      {/* Morning Section */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono text-amber-300 uppercase tracking-wider font-semibold">
          <Sun className="w-4 h-4 text-amber-400" />
          <span>Morning Operations (Before 12:00)</span>
          <span className="text-slate-500 text-[10px]">({morningTasks.length})</span>
        </div>
        {morningTasks.map((todo) => (
          <TodoCard
            key={todo.id}
            todo={todo}
            category={getCategory(todo.categoryId)}
            onToggleComplete={handleToggleComplete}
            onEdit={handleEdit}
            onDelete={handleDeleteClick}
          />
        ))}
      </div>

      {/* Afternoon Section */}
      <div className="space-y-3 pt-4">
        <div className="flex items-center gap-2 text-xs font-mono text-cyan-300 uppercase tracking-wider font-semibold">
          <Sunset className="w-4 h-4 text-cyan-400" />
          <span>Afternoon Operations (12:00 - 17:00)</span>
          <span className="text-slate-500 text-[10px]">({afternoonTasks.length})</span>
        </div>
        {afternoonTasks.map((todo) => (
          <TodoCard
            key={todo.id}
            todo={todo}
            category={getCategory(todo.categoryId)}
            onToggleComplete={handleToggleComplete}
            onEdit={handleEdit}
            onDelete={handleDeleteClick}
          />
        ))}
      </div>

      {/* Evening Section */}
      <div className="space-y-3 pt-4">
        <div className="flex items-center gap-2 text-xs font-mono text-purple-300 uppercase tracking-wider font-semibold">
          <Moon className="w-4 h-4 text-purple-400" />
          <span>Evening Operations (17:00 Onwards)</span>
          <span className="text-slate-500 text-[10px]">({eveningTasks.length})</span>
        </div>
        {eveningTasks.map((todo) => (
          <TodoCard
            key={todo.id}
            todo={todo}
            category={getCategory(todo.categoryId)}
            onToggleComplete={handleToggleComplete}
            onEdit={handleEdit}
            onDelete={handleDeleteClick}
          />
        ))}
      </div>

      <TodoFormDialog
        isOpen={isFormOpen}
        todoToEdit={todoToEdit}
        onClose={() => setIsFormOpen(false)}
        onSuccess={fetchData}
      />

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
