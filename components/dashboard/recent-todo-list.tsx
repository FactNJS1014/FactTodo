'use client';

import React from 'react';
import { TodoItem } from '@/types/todo';
import { TodoCard } from '@/components/todos/todo-card';
import { CategoryItem } from '@/types/category';
import { ListFilter } from 'lucide-react';

interface RecentTodoListProps {
  todos: TodoItem[];
  categories: CategoryItem[];
  onToggleComplete: (todo: TodoItem) => void;
  onEdit: (todo: TodoItem) => void;
  onDelete: (todo: TodoItem) => void;
}

export const RecentTodoList: React.FC<RecentTodoListProps> = ({
  todos,
  categories,
  onToggleComplete,
  onEdit,
  onDelete,
}) => {
  const getCategory = (catId?: string) => categories.find((c) => c.id === catId);

  return (
    <div className="space-y-3 font-sans">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ListFilter className="w-4 h-4 text-cyan-400" />
          <h3 className="font-bold text-sm text-white font-mono uppercase tracking-wider">
            Recent Activity Tasks
          </h3>
        </div>
      </div>

      {todos.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-500 font-mono gaming-card">
          No recent tasks found.
        </div>
      ) : (
        todos.slice(0, 5).map((todo) => (
          <TodoCard
            key={todo.id}
            todo={todo}
            category={getCategory(todo.categoryId)}
            onToggleComplete={onToggleComplete}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))
      )}
    </div>
  );
};
