'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/auth-context';
import { categoryService } from '@/lib/services/category.service';
import { todoService } from '@/lib/services/todo.service';
import { CategoryItem } from '@/types/category';
import { CategoryDialog } from '@/components/categories/category-dialog';
import { CategoryInput } from '@/lib/validations/category.schema';
import { useToast } from '@/components/ui/toast';

import {
  FolderKanban,
  Plus,
  Edit2,
  Trash2,
  Folder,
  Briefcase,
  User,
  BookOpen,
  ShoppingCart,
  DollarSign,
  Heart,
  Code,
  Target,
  Star,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ElementType> = {
  Folder,
  Briefcase,
  User,
  BookOpen,
  ShoppingCart,
  DollarSign,
  Heart,
  Code,
  Target,
  Star,
};

export default function CategoriesPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [taskCountMap, setTaskCountMap] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<CategoryItem | null>(null);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [fetchedCats, fetchedTodos] = await Promise.all([
        categoryService.getCategories(user.uid),
        todoService.getTodos(user.uid),
      ]);

      const counts: Record<string, number> = {};
      fetchedTodos.forEach((t) => {
        if (t.categoryId) {
          counts[t.categoryId] = (counts[t.categoryId] || 0) + 1;
        }
      });

      setCategories(fetchedCats);
      setTaskCountMap(counts);
    } catch (err) {
      console.error('Failed to fetch categories', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSaveCategory = async (data: CategoryInput) => {
    if (!user) return;
    try {
      if (categoryToEdit) {
        await categoryService.updateCategory(categoryToEdit.id, user.uid, data);
        toast('Category updated successfully', 'success');
      } else {
        await categoryService.createCategory(user.uid, data);
        toast('Category created successfully', 'success');
      }
      fetchData();
    } catch (err: any) {
      toast(err.message || 'Failed to save category', 'error');
    }
  };

  const handleDeleteCategory = async (cat: CategoryItem) => {
    if (!user) return;
    if (confirm(`Are you sure you want to delete the category "${cat.name}"?`)) {
      try {
        await categoryService.deleteCategory(cat.id, user.uid);
        setCategories((prev) => prev.filter((c) => c.id !== cat.id));
        toast('Category deleted successfully', 'success');
      } catch (err: any) {
        toast('Failed to delete category', 'error');
      }
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <FolderKanban className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-mono text-white tracking-tight uppercase">
              Category Management
            </h1>
            <p className="text-xs text-slate-400 font-mono">
              Group and categorize your tactical operations.
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setCategoryToEdit(null);
            setIsDialogOpen(true);
          }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl gaming-btn-primary font-mono text-xs uppercase tracking-wider font-bold shadow-lg"
        >
          <Plus className="w-4 h-4" />
          <span>New Category</span>
        </button>
      </div>

      {categories.length === 0 && !loading ? (
        <div className="py-12 text-center text-xs text-slate-500 font-mono gaming-card">
          No categories found. Create your first category above!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => {
            const IconComp = ICON_MAP[cat.icon] || Folder;
            const count = taskCountMap[cat.id] || 0;
            return (
              <div
                key={cat.id}
                className="gaming-card p-5 flex items-center justify-between group"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center shadow-lg shrink-0 border border-slate-700/60"
                    style={{
                      backgroundColor: `${cat.color || '#3b82f6'}15`,
                      color: cat.color || '#3b82f6',
                    }}
                  >
                    <IconComp className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white group-hover:text-cyan-300 font-sans transition">
                      {cat.name}
                    </h3>
                    <span className="text-xs font-mono text-slate-400">
                      {count} {count === 1 ? 'task' : 'tasks'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 opacity-90 sm:opacity-0 group-hover:opacity-100 transition">
                  <button
                    onClick={() => {
                      setCategoryToEdit(cat);
                      setIsDialogOpen(true);
                    }}
                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 hover:text-cyan-300 transition"
                    title="Edit category"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteCategory(cat)}
                    className="p-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 hover:text-rose-400 transition"
                    title="Delete category"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CategoryDialog
        isOpen={isDialogOpen}
        categoryToEdit={categoryToEdit}
        onClose={() => setIsDialogOpen(false)}
        onSubmit={handleSaveCategory}
      />
    </div>
  );
}
