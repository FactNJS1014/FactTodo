'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { todoService } from '@/lib/services/todo.service';
import { categoryService } from '@/lib/services/category.service';
import { TodoItem } from '@/types/todo';
import { CategoryItem } from '@/types/category';
import {
  Search,
  Plus,
  LayoutDashboard,
  Calendar,
  Clock,
  LogOut,
  Folder,
  CheckCircle2,
  X,
  Tag,
} from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenQuickAdd: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onOpenQuickAdd,
}) => {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [query, setQuery] = useState('');
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);

  useEffect(() => {
    if (isOpen && user) {
      todoService.getTodos(user.uid).then(setTodos);
      categoryService.getCategories(user.uid).then(setCategories);
    }
  }, [isOpen, user]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        isOpen ? onClose() : null; // Handled by parent toggle
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredTodos = query.trim()
    ? todos.filter(
        (t) =>
          t.title.toLowerCase().includes(query.toLowerCase()) ||
          t.description?.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  const filteredCategories = query.trim()
    ? categories.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()))
    : [];

  const handleNavigate = (path: string) => {
    router.push(path);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-slate-950/80 backdrop-blur-md">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-[#0a1020] border border-cyan-500/30 rounded-2xl shadow-2xl shadow-cyan-950/80 overflow-hidden font-sans text-slate-200">
        {/* Input Bar */}
        <div className="flex items-center px-4 py-3 border-b border-slate-800 bg-slate-900/60">
          <Search className="w-5 h-5 text-cyan-400 mr-3 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search tasks, categories... (Esc to cancel)"
            className="w-full bg-transparent border-none text-slate-100 placeholder-slate-500 focus:outline-none text-sm font-mono"
          />
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results Area */}
        <div className="max-h-96 overflow-y-auto p-3 space-y-4">
          {/* Quick Actions */}
          <div>
            <div className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase px-3 py-1">
              Quick Actions
            </div>
            <div className="mt-1 space-y-1">
              <button
                onClick={() => {
                  onClose();
                  onOpenQuickAdd();
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-cyan-500/10 hover:text-cyan-300 text-slate-300 text-xs font-mono transition"
              >
                <Plus className="w-4 h-4 text-cyan-400" />
                <span>Create New Task</span>
                <span className="ml-auto text-[10px] text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded">
                  Press N
                </span>
              </button>
              <button
                onClick={() => handleNavigate('/dashboard')}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-cyan-500/10 hover:text-cyan-300 text-slate-300 text-xs font-mono transition"
              >
                <LayoutDashboard className="w-4 h-4 text-cyan-400" />
                <span>Go to Dashboard</span>
              </button>
              <button
                onClick={() => handleNavigate('/todos/today')}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-cyan-500/10 hover:text-cyan-300 text-slate-300 text-xs font-mono transition"
              >
                <Calendar className="w-4 h-4 text-cyan-400" />
                <span>Go to Today&apos;s Tasks</span>
              </button>
              <button
                onClick={() => handleNavigate('/todos/upcoming')}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-cyan-500/10 hover:text-cyan-300 text-slate-300 text-xs font-mono transition"
              >
                <Clock className="w-4 h-4 text-cyan-400" />
                <span>Go to Upcoming Tasks</span>
              </button>
            </div>
          </div>

          {/* Searched Todos */}
          {query.trim() && (
            <div>
              <div className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase px-3 py-1">
                Tasks ({filteredTodos.length})
              </div>
              <div className="mt-1 space-y-1">
                {filteredTodos.length === 0 ? (
                  <div className="text-xs text-slate-500 px-3 py-2 font-mono">No matching tasks</div>
                ) : (
                  filteredTodos.map((todo) => (
                    <button
                      key={todo.id}
                      onClick={() => handleNavigate(`/todos`)}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-slate-800/80 text-left transition"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${
                            todo.status === 'COMPLETED' ? 'text-emerald-400' : 'text-slate-500'
                          }`}
                        />
                        <span className="text-xs text-slate-200 truncate">{todo.title}</span>
                      </div>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-800 text-cyan-400 border border-slate-700 shrink-0">
                        {todo.priority}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Searched Categories */}
          {query.trim() && (
            <div>
              <div className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase px-3 py-1">
                Categories ({filteredCategories.length})
              </div>
              <div className="mt-1 space-y-1">
                {filteredCategories.length === 0 ? (
                  <div className="text-xs text-slate-500 px-3 py-2 font-mono">No matching categories</div>
                ) : (
                  filteredCategories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => handleNavigate('/categories')}
                      className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-800/80 text-xs font-mono text-slate-300 transition"
                    >
                      <Folder className="w-4 h-4 text-cyan-400" />
                      <span>{cat.name}</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
