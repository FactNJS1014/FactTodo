'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { todoService } from '@/lib/services/todo.service';
import { categoryService } from '@/lib/services/category.service';
import { TodoItem, TodoPriority, TodoStatus } from '@/types/todo';
import { CategoryItem } from '@/types/category';
import { todoSchema } from '@/lib/validations/todo.schema';
import { useToast } from '@/components/ui/toast';
import { X, Plus, Save, Calendar, Clock, Tag, Folder, AlertCircle } from 'lucide-react';

interface TodoFormDialogProps {
  isOpen: boolean;
  todoToEdit?: TodoItem | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const TodoFormDialog: React.FC<TodoFormDialogProps> = ({
  isOpen,
  todoToEdit,
  onClose,
  onSuccess,
}) => {
  const { user } = useAuth();
  const { toast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TodoPriority>('MEDIUM');
  const [status, setStatus] = useState<TodoStatus>('TODO');
  const [categoryId, setCategoryId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (user && isOpen) {
      categoryService.getCategories(user.uid).then(setCategories);
    }
  }, [user, isOpen]);

  useEffect(() => {
    if (todoToEdit) {
      setTitle(todoToEdit.title || '');
      setDescription(todoToEdit.description || '');
      setPriority(todoToEdit.priority || 'MEDIUM');
      setStatus(todoToEdit.status || 'TODO');
      setCategoryId(todoToEdit.categoryId || '');
      setDueDate(todoToEdit.dueDate || '');
      setDueTime(todoToEdit.dueTime || '');
      setTags(todoToEdit.tags || []);
    } else {
      setTitle('');
      setDescription('');
      setPriority('MEDIUM');
      setStatus('TODO');
      setCategoryId('');
      setDueDate(new Date().toISOString().split('T')[0]);
      setDueTime('12:00');
      setTags([]);
    }
    setErrorMsg('');
  }, [todoToEdit, isOpen]);

  if (!isOpen) return null;

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setErrorMsg('');
    const validation = todoSchema.safeParse({
      title,
      description,
      priority,
      status,
      categoryId,
      dueDate,
      dueTime,
      tags,
    });

    if (!validation.success) {
      const firstErr = validation.error.issues[0]?.message || 'Invalid form data';
      setErrorMsg(firstErr);
      return;
    }

    setLoading(true);
    try {
      if (todoToEdit) {
        await todoService.updateTodo(todoToEdit.id, user.uid, {
          title,
          description,
          priority,
          status,
          categoryId,
          dueDate,
          dueTime,
          tags,
        });
        toast('Task updated successfully', 'success');
      } else {
        await todoService.createTodo(user.uid, {
          title,
          description,
          priority,
          status,
          categoryId,
          dueDate,
          dueTime,
          tags,
        });
        toast('Task created successfully', 'success');
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save task');
      toast('Failed to save task', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-[#0d1425] border border-cyan-500/30 rounded-2xl shadow-2xl shadow-cyan-950/60 p-6 font-sans text-slate-100 z-50 my-8">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
            {todoToEdit ? <Save className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="text-base font-bold font-mono tracking-wide text-white uppercase">
              {todoToEdit ? 'Edit Tactical Todo' : 'Create New Tactical Todo'}
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Configure parameters & deadlines for your goal.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1">
              Task Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Complete System Documentation"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/80 focus:border-cyan-400 text-slate-100 text-sm focus:outline-none font-sans"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed notes or subtasks..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/80 focus:border-cyan-400 text-slate-100 text-xs focus:outline-none font-sans resize-none"
            />
          </div>

          {/* Priority & Status */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TodoPriority)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900/80 border border-slate-700/80 focus:border-cyan-400 text-slate-100 text-xs font-mono focus:outline-none"
              >
                <option value="LOW">LOW (Neutral)</option>
                <option value="MEDIUM">MEDIUM (Blue)</option>
                <option value="HIGH">HIGH (Orange)</option>
                <option value="URGENT">URGENT (Red)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TodoStatus)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900/80 border border-slate-700/80 focus:border-cyan-400 text-slate-100 text-xs font-mono focus:outline-none"
              >
                <option value="TODO">TODO</option>
                <option value="IN_PROGRESS">IN PROGRESS</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1">
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-900/80 border border-slate-700/80 focus:border-cyan-400 text-slate-100 text-xs font-mono focus:outline-none"
            >
              <option value="">No Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Due Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900/80 border border-slate-700/80 focus:border-cyan-400 text-slate-100 text-xs font-mono focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Due Time
              </label>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900/80 border border-slate-700/80 focus:border-cyan-400 text-slate-100 text-xs font-mono focus:outline-none"
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5" />
              Tags
            </label>
            <div className="flex items-center gap-2 mb-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Add tag and press Enter"
                className="flex-1 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-700/80 focus:border-cyan-400 text-slate-100 text-xs font-mono focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-cyan-400 text-xs font-mono"
              >
                Add
              </button>
            </div>

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/30"
                  >
                    #{t}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(t)}
                      className="hover:text-rose-400"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono hover:bg-slate-700 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl gaming-btn-primary text-xs font-mono font-bold tracking-wider uppercase disabled:opacity-50"
            >
              {loading ? (
                <span>Saving...</span>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{todoToEdit ? 'Update Task' : 'Create Task'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
