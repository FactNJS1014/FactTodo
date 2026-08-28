'use client';

import React from 'react';
import { TodoItem } from '@/types/todo';
import { Clock, CheckCircle2, Calendar } from 'lucide-react';

interface TodayTodoListProps {
  todos: TodoItem[];
  onToggleComplete: (todo: TodoItem) => void;
}

export const TodayTodoList: React.FC<TodayTodoListProps> = ({
  todos,
  onToggleComplete,
}) => {
  return (
    <div className="gaming-card p-5 font-sans">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-cyan-400" />
          <h3 className="font-bold text-sm text-white font-mono uppercase tracking-wider">
            Today&apos;s Schedule
          </h3>
        </div>
        <span className="text-xs font-mono text-cyan-400 bg-cyan-950/60 px-2.5 py-0.5 rounded-full border border-cyan-500/30">
          {todos.length} items
        </span>
      </div>

      {todos.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-500 font-mono">
          No tasks scheduled for today. Enjoy your day!
        </div>
      ) : (
        <div className="space-y-3 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
          {todos.map((todo) => {
            const isDone = todo.status === 'COMPLETED';
            return (
              <div
                key={todo.id}
                className="relative pl-8 flex items-center justify-between p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 transition group"
              >
                {/* Timeline Dot */}
                <div
                  className={`absolute left-1.5 w-3 h-3 rounded-full border-2 ${
                    isDone
                      ? 'bg-emerald-500 border-emerald-400 shadow-sm shadow-emerald-500'
                      : 'bg-slate-950 border-cyan-400'
                  }`}
                />

                <div className="flex items-center gap-3 min-w-0 flex-1 pr-2">
                  <span className="text-xs font-mono text-cyan-400 shrink-0 font-bold">
                    {todo.dueTime || 'All Day'}
                  </span>
                  <span
                    className={`text-xs font-medium truncate ${
                      isDone ? 'line-through text-slate-500' : 'text-slate-200 group-hover:text-cyan-200'
                    }`}
                  >
                    {todo.title}
                  </span>
                </div>

                <button
                  onClick={() => onToggleComplete(todo)}
                  className={`p-1.5 rounded-lg border transition ${
                    isDone
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-cyan-400'
                  }`}
                  aria-label={isDone ? 'Mark incomplete' : 'Mark complete'}
                >
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
