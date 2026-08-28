'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/auth-context';
import { todoService } from '@/lib/services/todo.service';
import { categoryService } from '@/lib/services/category.service';
import { TodoItem, TodoPriority, TodoStatus } from '@/types/todo';
import { CategoryItem } from '@/types/category';
import { TodoFilterBar } from '@/components/todos/todo-filter-bar';
import { TodoList } from '@/components/todos/todo-list';
import { TodoFormDialog } from '@/components/todos/todo-form-dialog';
import { TodoDeleteDialog } from '@/components/todos/todo-delete-dialog';
import { useToast } from '@/components/ui/toast';
import { CheckSquare } from 'lucide-react';

export default function TodosPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('NEWEST');

  // Modal states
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
      console.error('Failed to load todos', err);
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

  // Handlers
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
      toast('Failed to update task status', 'error');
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

  const handleReorder = async (newOrderedIds: string[]) => {
    if (!user) return;
    // Optimistic reorder
    const map = new Map(todos.map((t) => [t.id, t]));
    const reorderedList = newOrderedIds
      .map((id, index) => {
        const item = map.get(id);
        return item ? { ...item, order: index } : null;
      })
      .filter(Boolean) as TodoItem[];

    setTodos(reorderedList);
    try {
      await todoService.reorderTodos(user.uid, newOrderedIds);
    } catch (err) {
      toast('Failed to update task order', 'error');
      fetchData();
    }
  };

  // Filter & Sort Logic
  const filteredTodos = todos.filter((t) => {
    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const titleMatch = t.title.toLowerCase().includes(q);
      const descMatch = t.description?.toLowerCase().includes(q);
      if (!titleMatch && !descMatch) return false;
    }

    // Status filter
    if (statusFilter === 'OVERDUE') {
      const isOverdue =
        t.status !== 'COMPLETED' &&
        t.dueDate &&
        new Date(t.dueDate).getTime() < new Date().setHours(0, 0, 0, 0);
      if (!isOverdue) return false;
    } else if (statusFilter !== 'ALL') {
      if (t.status !== statusFilter) return false;
    }

    // Priority filter
    if (priorityFilter !== 'ALL') {
      if (t.priority !== priorityFilter) return false;
    }

    // Category filter
    if (categoryFilter !== 'ALL') {
      if (t.categoryId !== categoryFilter) return false;
    }

    return true;
  });

  // Sort Logic
  const sortedTodos = [...filteredTodos].sort((a, b) => {
    if (sortBy === 'NEWEST') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (sortBy === 'OLDEST') {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    }
    if (sortBy === 'DUE_DATE') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    }
    if (sortBy === 'PRIORITY') {
      const priorityWeight: Record<TodoPriority, number> = {
        URGENT: 4,
        HIGH: 3,
        MEDIUM: 2,
        LOW: 1,
      };
      return priorityWeight[b.priority] - priorityWeight[a.priority];
    }
    if (sortBy === 'MANUAL') {
      return (a.order || 0) - (b.order || 0);
    }
    return 0;
  });

  return (
    <div className="space-y-6 font-sans">
      {/* Title Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-mono text-white tracking-tight uppercase">
              My Todo Operations
            </h1>
            <p className="text-xs text-slate-400 font-mono">
              Manage, reorder, and execute your tactical tasks.
            </p>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <TodoFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        priorityFilter={priorityFilter}
        onPriorityFilterChange={setPriorityFilter}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={setCategoryFilter}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        categories={categories}
        onOpenAddModal={() => {
          setTodoToEdit(null);
          setIsFormOpen(true);
        }}
      />

      {/* Todo List */}
      <TodoList
        todos={sortedTodos}
        categories={categories}
        loading={loading}
        onToggleComplete={handleToggleComplete}
        onEdit={handleEdit}
        onDelete={handleDeleteClick}
        onReorder={handleReorder}
        isDndEnabled={sortBy === 'MANUAL'}
        onOpenAddModal={() => {
          setTodoToEdit(null);
          setIsFormOpen(true);
        }}
      />

      {/* Form Dialog */}
      <TodoFormDialog
        isOpen={isFormOpen}
        todoToEdit={todoToEdit}
        onClose={() => setIsFormOpen(false)}
        onSuccess={fetchData}
      />

      {/* Delete Confirmation Dialog */}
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
