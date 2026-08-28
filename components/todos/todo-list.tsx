'use client';

import React from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { TodoItem } from '@/types/todo';
import { CategoryItem } from '@/types/category';
import { TodoCard } from './todo-card';
import { Skeleton } from '@/components/ui/skeleton';
import { CheckSquare, Plus } from 'lucide-react';

interface SortableTodoItemProps {
  todo: TodoItem;
  category?: CategoryItem;
  onToggleComplete: (todo: TodoItem) => void;
  onEdit: (todo: TodoItem) => void;
  onDelete: (todo: TodoItem) => void;
  isDndEnabled: boolean;
}

const SortableTodoItem: React.FC<SortableTodoItemProps> = ({
  todo,
  category,
  onToggleComplete,
  onEdit,
  onDelete,
  isDndEnabled,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: todo.id, disabled: !isDndEnabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <TodoCard
        todo={todo}
        category={category}
        onToggleComplete={onToggleComplete}
        onEdit={onEdit}
        onDelete={onDelete}
        dragHandleProps={isDndEnabled ? { ...attributes, ...listeners } : undefined}
      />
    </div>
  );
};

interface TodoListProps {
  todos: TodoItem[];
  categories: CategoryItem[];
  loading: boolean;
  onToggleComplete: (todo: TodoItem) => void;
  onEdit: (todo: TodoItem) => void;
  onDelete: (todo: TodoItem) => void;
  onReorder?: (newOrder: string[]) => void;
  isDndEnabled?: boolean;
  onOpenAddModal: () => void;
}

export const TodoList: React.FC<TodoListProps> = ({
  todos,
  categories,
  loading,
  onToggleComplete,
  onEdit,
  onDelete,
  onReorder,
  isDndEnabled = false,
  onOpenAddModal,
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id && onReorder) {
      const oldIndex = todos.findIndex((t) => t.id === active.id);
      const newIndex = todos.findIndex((t) => t.id === over.id);
      const newItems = arrayMove(todos, oldIndex, newIndex);
      onReorder(newItems.map((t) => t.id));
    }
  };

  const getCategory = (catId?: string) => {
    if (!catId) return undefined;
    return categories.find((c) => c.id === catId);
  };

  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (todos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl bg-slate-900/40 border border-slate-800/80 my-4 font-sans">
        <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-4 shadow-lg shadow-cyan-950/30">
          <CheckSquare className="w-8 h-8" />
        </div>
        <h3 className="text-base font-bold text-white font-mono uppercase tracking-wide">
          No tasks yet
        </h3>
        <p className="text-xs text-slate-400 max-w-sm font-mono mt-1 mb-6">
          Create your first task and start organizing your day.
        </p>
        <button
          onClick={onOpenAddModal}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl gaming-btn-primary font-mono text-xs uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" />
          <span>Create Todo</span>
        </button>
      </div>
    );
  }

  if (isDndEnabled && onReorder) {
    return (
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={todos.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {todos.map((todo) => (
              <SortableTodoItem
                key={todo.id}
                todo={todo}
                category={getCategory(todo.categoryId)}
                onToggleComplete={onToggleComplete}
                onEdit={onEdit}
                onDelete={onDelete}
                isDndEnabled={true}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    );
  }

  return (
    <div className="space-y-3">
      {todos.map((todo) => (
        <TodoCard
          key={todo.id}
          todo={todo}
          category={getCategory(todo.categoryId)}
          onToggleComplete={onToggleComplete}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};
