'use client';

import React, { useState, useEffect } from 'react';
import { CategoryItem } from '@/types/category';
import { CategoryInput, categorySchema } from '@/lib/validations/category.schema';
import { X, Folder, Palette, Save, Plus } from 'lucide-react';

interface CategoryDialogProps {
  isOpen: boolean;
  categoryToEdit?: CategoryItem | null;
  onClose: () => void;
  onSubmit: (data: CategoryInput) => Promise<void>;
}

const PRESET_COLORS = [
  '#3b82f6', // Electric Blue
  '#06b6d4', // Cyan
  '#8b5cf6', // Purple
  '#ec4899', // Pink
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#64748b', // Slate
];

const PRESET_ICONS = [
  'Folder',
  'Briefcase',
  'User',
  'BookOpen',
  'ShoppingCart',
  'DollarSign',
  'Heart',
  'Code',
  'Target',
  'Star',
];

export const CategoryDialog: React.FC<CategoryDialogProps> = ({
  isOpen,
  categoryToEdit,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('Folder');
  const [color, setColor] = useState('#3b82f6');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (categoryToEdit) {
      setName(categoryToEdit.name || '');
      setIcon(categoryToEdit.icon || 'Folder');
      setColor(categoryToEdit.color || '#3b82f6');
    } else {
      setName('');
      setIcon('Folder');
      setColor('#3b82f6');
    }
    setErrorMsg('');
  }, [categoryToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const validation = categorySchema.safeParse({ name, icon, color });
    if (!validation.success) {
      setErrorMsg(validation.error.issues[0]?.message || 'Invalid category data');
      return;
    }

    setLoading(true);
    try {
      await onSubmit({ name, icon, color });
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save category');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative w-full max-w-md bg-[#0d1425] border border-cyan-500/40 rounded-2xl shadow-2xl shadow-cyan-950/80 p-6 font-sans text-slate-100 z-50">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shrink-0">
            <Folder className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold font-mono tracking-wide text-white uppercase">
              {categoryToEdit ? 'Edit Category' : 'Create Category'}
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Organize your tasks efficiently.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1">
              Category Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Work, Health, Personal..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/80 focus:border-cyan-400 text-slate-100 text-sm focus:outline-none font-sans"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider mb-2 flex items-center gap-1">
              <Palette className="w-3.5 h-3.5" />
              Accent Color
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  style={{ backgroundColor: c }}
                  className={`w-7 h-7 rounded-lg transition transform hover:scale-110 ${
                    color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-950 scale-110' : ''
                  }`}
                />
              ))}
            </div>
          </div>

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
              disabled={loading || !name.trim()}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl gaming-btn-primary text-xs font-mono font-bold uppercase tracking-wider disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{loading ? 'Saving...' : categoryToEdit ? 'Save Changes' : 'Create Category'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
