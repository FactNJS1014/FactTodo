'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/auth-context';
import { todoService } from '@/lib/services/todo.service';
import { categoryService } from '@/lib/services/category.service';
import { TodoItem } from '@/types/todo';
import { CategoryItem } from '@/types/category';
import { StatCard } from '@/components/dashboard/stat-card';
import { ProgressCard } from '@/components/dashboard/progress-card';
import { TodayTodoList } from '@/components/dashboard/today-todo-list';
import { RecentTodoList } from '@/components/dashboard/recent-todo-list';
import { TodoFormDialog } from '@/components/todos/todo-form-dialog';
import { TodoDeleteDialog } from '@/components/todos/todo-delete-dialog';
import { useToast } from '@/components/ui/toast';

import {
  CheckSquare,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  Zap,
} from 'lucide-react';

export default function DashboardPage() {
  const { user, profile } = useAuth();
  const { toast } = useToast();

  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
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
      setTodos(fetchedTodos);
      setCategories(fetchedCats);
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
    const handleRefresh = () => fetchData();
    window.addEventListener('facttodo_refresh', handleRefresh);
    return () => window.removeEventListener('facttodo_refresh', handleRefresh);
  }, [fetchData]);

  // Greeting logic based on time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const formattedToday = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const firstName = profile?.firstName || user?.displayName?.split(' ')[0] || 'User';

  // Statistics calculation
  const totalTasks = todos.length;
  const todayStr = new Date().toISOString().split('T')[0];
  const todayTodos = todos.filter((t) => t.dueDate === todayStr);
  const completedCount = todos.filter((t) => t.status === 'COMPLETED').length;
  const inProgressCount = todos.filter((t) => t.status === 'IN_PROGRESS').length;

  const todayCompletedCount = todayTodos.filter((t) => t.status === 'COMPLETED').length;

  const overdueCount = todos.filter(
    (t) =>
      t.status !== 'COMPLETED' &&
      t.dueDate &&
      new Date(t.dueDate).getTime() < new Date().setHours(0, 0, 0, 0)
  ).length;

  // Handlers
  const handleToggleComplete = async (todo: TodoItem) => {
    if (!user) return;
    try {
      const newStatus = await todoService.toggleComplete(todo.id, user.uid, todo.status);
      setTodos((prev) =>
        prev.map((t) => (t.id === todo.id ? { ...t, status: newStatus } : t))
      );
      toast(
        newStatus === 'COMPLETED' ? 'Task completed!' : 'Task status updated.',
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

  return (
    <div className="space-y-6 font-sans">
      {/* Welcome Banner */}
      <div className="gaming-card p-6 border-cyan-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden">
        <div>
          <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest font-semibold">
            Operational Dashboard
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-mono text-white tracking-tight mt-1">
            {getGreeting()}, {firstName}
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1 flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            <span>Today: {formattedToday}</span>
          </p>
        </div>

        <button
          onClick={() => {
            setTodoToEdit(null);
            setIsFormOpen(true);
          }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl gaming-btn-primary font-mono text-xs uppercase tracking-wider font-bold shrink-0 shadow-lg"
        >
          <Plus className="w-4 h-4" />
          <span>Quick Create Task</span>
        </button>
      </div>

      {/* Statistics Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        <StatCard
          title="Total Tasks"
          value={totalTasks}
          icon={CheckSquare}
          color="bg-cyan-500/10 border-cyan-500/40 text-cyan-400"
          subtext="All targets"
        />
        <StatCard
          title="Today's Tasks"
          value={todayTodos.length}
          icon={Calendar}
          color="bg-blue-500/10 border-blue-500/40 text-blue-400"
          subtext="Scheduled today"
        />
        <StatCard
          title="Completed"
          value={completedCount}
          icon={CheckCircle2}
          color="bg-emerald-500/10 border-emerald-500/40 text-emerald-400"
          subtext="Goal achieved"
        />
        <StatCard
          title="In Progress"
          value={inProgressCount}
          icon={Clock}
          color="bg-amber-500/10 border-amber-500/40 text-amber-400"
          subtext="Active execution"
        />
        <StatCard
          title="Overdue"
          value={overdueCount}
          icon={AlertTriangle}
          color="bg-rose-500/10 border-rose-500/40 text-rose-400"
          subtext="Attention required"
          isAlert={true}
        />
      </div>

      {/* Middle Row: Progress Bar & Today's Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-6">
          <ProgressCard
            completedCount={todayCompletedCount}
            totalCount={todayTodos.length}
          />
        </div>
        <div className="lg:col-span-7">
          <TodayTodoList
            todos={todayTodos}
            onToggleComplete={handleToggleComplete}
          />
        </div>
      </div>

      {/* Bottom Row: Recent Tasks */}
      <RecentTodoList
        todos={todos}
        categories={categories}
        onToggleComplete={handleToggleComplete}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
      />

      {/* Todo Create/Edit Modal */}
      <TodoFormDialog
        isOpen={isFormOpen}
        todoToEdit={todoToEdit}
        onClose={() => setIsFormOpen(false)}
        onSuccess={fetchData}
      />

      {/* Todo Delete Confirmation Modal */}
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
