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
import { Clock, Calendar, Plus } from 'lucide-react';

export default function UpcomingTodosPage() {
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
    try {
      const [fetchedTodos, fetchedCats] = await Promise.all([
        todoService.getTodos(user.uid),
        categoryService.getCategories(user.uid),
      ]);
      setTodos(fetchedTodos);
      setCategories(fetchedCats);
    } catch (err) {
      console.error('Failed to load upcoming todos', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    fetchData();
  }, [user, fetchData]);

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

  // Grouping logic
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];

  const tomorrowDate = new Date();
  tomorrowDate.setDate(now.getDate() + 1);
  const tomorrowStr = tomorrowDate.toISOString().split('T')[0];

  const weekLaterDate = new Date();
  weekLaterDate.setDate(now.getDate() + 7);

  const todayTasks = todos.filter((t) => t.dueDate === todayStr);
  const tomorrowTasks = todos.filter((t) => t.dueDate === tomorrowStr);
  const thisWeekTasks = todos.filter((t) => {
    if (!t.dueDate || t.dueDate === todayStr || t.dueDate === tomorrowStr) return false;
    const d = new Date(t.dueDate);
    return d > tomorrowDate && d <= weekLaterDate;
  });
  const laterTasks = todos.filter((t) => {
    if (!t.dueDate) return true; // Undated tasks put in later
    const d = new Date(t.dueDate);
    return d > weekLaterDate;
  });

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-mono text-white tracking-tight uppercase">
              Upcoming Tactical Roadmap
            </h1>
            <p className="text-xs text-slate-400 font-mono">
              Future tasks categorized by timeline horizon.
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

      {/* Today Section */}
      <div className="space-y-3">
        <div className="text-xs font-mono text-cyan-300 uppercase tracking-wider font-semibold">
          Today ({todayTasks.length})
        </div>
        {todayTasks.map((todo) => (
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

      {/* Tomorrow Section */}
      <div className="space-y-3 pt-4">
        <div className="text-xs font-mono text-blue-300 uppercase tracking-wider font-semibold">
          Tomorrow ({tomorrowTasks.length})
        </div>
        {tomorrowTasks.map((todo) => (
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

      {/* This Week Section */}
      <div className="space-y-3 pt-4">
        <div className="text-xs font-mono text-purple-300 uppercase tracking-wider font-semibold">
          This Week ({thisWeekTasks.length})
        </div>
        {thisWeekTasks.map((todo) => (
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

      {/* Later Section */}
      <div className="space-y-3 pt-4">
        <div className="text-xs font-mono text-slate-400 uppercase tracking-wider font-semibold">
          Later / Flexible ({laterTasks.length})
        </div>
        {laterTasks.map((todo) => (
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
