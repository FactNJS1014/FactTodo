'use client';

import React from 'react';
import { TodoItem, TodoPriority, TodoStatus } from '@/types/todo';
import { CategoryItem } from '@/types/category';
import {
  Check,
  Calendar,
  Clock,
  Edit2,
  Trash2,
  GripVertical,
  Tag,
  Folder,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface TodoCardProps {
  todo: TodoItem;
  category?: CategoryItem;
  onToggleComplete: (todo: TodoItem) => void;
  onEdit: (todo: TodoItem) => void;
  onDelete: (todo: TodoItem) => void;
  dragHandleProps?: any;
}

export const TodoCard: React.FC<TodoCardProps> = ({
  todo,
  category,
  onToggleComplete,
  onEdit,
  onDelete,
  dragHandleProps,
}) => {
  const isCompleted = todo.status === 'COMPLETED';
  const isCancelled = todo.status === 'CANCELLED';

  // Check if overdue
  const isOverdue =
    !isCompleted &&
    todo.dueDate &&
    new Date(todo.dueDate).getTime() < new Date().setHours(0, 0, 0, 0);

  const getPriorityBadge = (p: TodoPriority) => {
    switch (p) {
      case 'URGENT':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-rose-950/40';
      case 'HIGH':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-amber-950/40';
      case 'MEDIUM':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/50 shadow-blue-950/40';
      case 'LOW':
      default:
        return 'bg-slate-700/30 text-slate-400 border-slate-600/40';
    }
  };

  return (
    <div
      className={`gaming-card group relative p-4 flex items-start gap-3 transition-all duration-200 ${
        isCompleted ? 'opacity-70 bg-slate-950/60 border-slate-800' : ''
      }`}
    >
      {/* Drag Handle */}
      {dragHandleProps && (
        <button
          {...dragHandleProps}
          className="cursor-grab active:cursor-grabbing text-slate-600 hover:text-cyan-400 mt-1 p-0.5 rounded transition"
          aria-label="Drag to reorder task"
        >
          <GripVertical className="w-4 h-4" />
        </button>
      )}

      {/* Complete Checkbox */}
      <button
        onClick={() => onToggleComplete(todo)}
        className={`mt-0.5 w-5 h-5 rounded-lg border flex items-center justify-center transition-all duration-200 shrink-0 ${
          isCompleted
            ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/30'
            : 'border-slate-600 hover:border-cyan-400 bg-slate-900/90 text-transparent'
        }`}
        aria-label={isCompleted ? 'Mark task incomplete' : 'Mark task complete'}
      >
        <Check className="w-3.5 h-3.5 stroke-[3]" />
      </button>

      {/* Main Task Content */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          {/* Priority Badge */}
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold tracking-wider uppercase border shadow-sm ${getPriorityBadge(
              todo.priority
            )}`}
          >
            {todo.priority}
          </span>

          {/* Status Tag */}
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-mono uppercase tracking-wider border ${
              todo.status === 'COMPLETED'
                ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400'
                : todo.status === 'IN_PROGRESS'
                ? 'bg-cyan-950/40 border-cyan-500/40 text-cyan-300'
                : todo.status === 'CANCELLED'
                ? 'bg-rose-950/40 border-rose-500/30 text-rose-400'
                : 'bg-slate-800/50 border-slate-700 text-slate-400'
            }`}
          >
            {todo.status.replace('_', ' ')}
          </span>

          {/* Overdue Badge */}
          {isOverdue && (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-mono uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1 animate-pulse">
              <AlertCircle className="w-3 h-3" />
              Overdue
            </span>
          )}

          {/* Category Tag */}
          {category && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono bg-slate-800/80 text-cyan-300 border border-slate-700">
              <Folder className="w-3 h-3 text-cyan-400" />
              {category.name}
            </span>
          )}
        </div>

        {/* Title */}
        <h4
          className={`font-semibold text-sm leading-snug font-sans transition-colors ${
            isCompleted
              ? 'line-through text-slate-500'
              : isCancelled
              ? 'line-through text-slate-600'
              : 'text-slate-100 group-hover:text-cyan-200'
          }`}
        >
          {todo.title}
        </h4>

        {/* Description */}
        {todo.description && (
          <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
            {todo.description}
          </p>
        )}

        {/* Footer info: Due date, tags */}
        <div className="flex flex-wrap items-center gap-3 mt-3 pt-2 border-t border-slate-800/60 text-[11px] font-mono text-slate-400">
          {todo.dueDate && (
            <div className={`flex items-center gap-1 ${isOverdue ? 'text-rose-400 font-semibold' : ''}`}>
              <Calendar className="w-3.5 h-3.5" />
              <span>{todo.dueDate}</span>
              {todo.dueTime && <span>at {todo.dueTime}</span>}
            </div>
          )}

          {todo.tags && todo.tags.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <Tag className="w-3 h-3 text-slate-500" />
              {todo.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-1.5 py-0.2 rounded bg-slate-900 border border-slate-800 text-[10px] text-cyan-300/80"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-90 sm:opacity-0 group-hover:opacity-100 transition duration-200 shrink-0">
        <button
          onClick={() => onEdit(todo)}
          className="p-1.5 rounded-lg bg-slate-900/80 border border-slate-700/60 hover:border-cyan-500/50 text-slate-400 hover:text-cyan-300 transition"
          title="Edit task"
          aria-label="Edit task"
        >
          <Edit2 className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => onDelete(todo)}
          className="p-1.5 rounded-lg bg-slate-900/80 border border-slate-700/60 hover:border-rose-500/50 text-slate-400 hover:text-rose-400 transition"
          title="Delete task"
          aria-label="Delete task"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
