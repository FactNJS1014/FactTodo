'use client';

import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

interface TodoDeleteDialogProps {
  isOpen: boolean;
  todoTitle?: string;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}

export const TodoDeleteDialog: React.FC<TodoDeleteDialogProps> = ({
  isOpen,
  todoTitle,
  onClose,
  onConfirm,
  isDeleting = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative w-full max-w-md bg-[#0d1425] border border-rose-500/40 rounded-2xl shadow-2xl shadow-rose-950/60 p-6 font-sans text-slate-100 z-50">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
            <AlertTriangle className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-bold font-mono tracking-wide text-white uppercase">
              Delete Task Confirmation
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              This tactical action cannot be undone.
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono text-slate-300 mb-6">
          <span className="text-slate-500 block mb-1">Target Task:</span>
          <span className="text-rose-300 font-semibold line-clamp-2">&quot;{todoTitle || 'Selected Task'}&quot;</span>
        </div>

        <p className="text-xs text-slate-300 font-mono mb-6">
          Are you sure you want to delete this task?
        </p>

        <div className="flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono font-medium hover:bg-slate-700 transition"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 border border-rose-400 text-white text-xs font-mono font-semibold shadow-lg shadow-rose-950/50 transition disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{isDeleting ? 'Deleting...' : 'Delete Task'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
