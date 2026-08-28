'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { activityService } from '@/lib/services/activity.service';
import { ActivityLogItem } from '@/types/activity';
import { useToast } from '@/components/ui/toast';
import { profileSchema } from '@/lib/validations/profile.schema';

import {
  User,
  Mail,
  Shield,
  Save,
  Activity,
  Calendar,
  Camera,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
];

export default function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const { toast } = useToast();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [activityLogs, setActivityLogs] = useState<ActivityLogItem[]>([]);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (profile) {
      setFirstName(profile.firstName || '');
      setLastName(profile.lastName || '');
      setPhotoURL(profile.photoURL || '');
    }
    if (user) {
      activityService.getActivityLogs(user.uid).then(setActivityLogs);
    }
  }, [profile, user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setErrorMsg('');

    const validation = profileSchema.safeParse({ firstName, lastName, photoURL });
    if (!validation.success) {
      setErrorMsg(validation.error.issues[0]?.message || 'Invalid profile information');
      return;
    }

    setLoading(true);
    try {
      const displayName = `${firstName} ${lastName}`.trim();
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        firstName,
        lastName,
        displayName,
        photoURL,
        updatedAt: serverTimestamp(),
      });

      await activityService.logActivity(user.uid, 'Updated Profile Information', 'PROFILE');
      await refreshProfile();
      toast('Profile updated successfully!', 'success');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update profile');
      toast('Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-mono text-white tracking-tight uppercase">
              User Profile & Audit Log
            </h1>
            <p className="text-xs text-slate-400 font-mono">
              Manage your tactical credentials and activity history.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile Card & Form */}
        <div className="lg:col-span-7">
          <div className="gaming-card p-6 border-cyan-500/30">
            {/* Header Avatar Display */}
            <div className="flex items-center gap-4 pb-6 mb-6 border-b border-slate-800">
              {photoURL ? (
                <img
                  src={photoURL}
                  alt="Avatar"
                  className="w-16 h-16 rounded-2xl object-cover ring-2 ring-cyan-500/50 shadow-lg shadow-cyan-950/50 shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-cyan-950 border border-cyan-500/50 flex items-center justify-center text-cyan-400 text-2xl font-bold font-mono shrink-0 shadow-lg">
                  {firstName.charAt(0) || 'U'}
                </div>
              )}
              <div>
                <h2 className="text-lg font-bold text-white font-mono">
                  {firstName} {lastName}
                </h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 uppercase font-semibold">
                    {profile?.role || 'USER'}
                  </span>
                  <span className="text-xs font-mono text-slate-400">{user?.email}</span>
                </div>
              </div>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1">
                    First Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/80 focus:border-cyan-400 text-slate-100 text-xs font-mono focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/80 focus:border-cyan-400 text-slate-100 text-xs font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1">
                  Email Address (Read-Only)
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    disabled
                    value={user?.email || ''}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-500 text-xs font-mono cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1">
                  Profile Image URL
                </label>
                <input
                  type="text"
                  value={photoURL}
                  onChange={(e) => setPhotoURL(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700/80 focus:border-cyan-400 text-slate-100 text-xs font-mono focus:outline-none"
                />
              </div>

              {/* Avatar Preset Selection */}
              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
                  Or select preset avatar:
                </label>
                <div className="flex items-center gap-3">
                  {PRESET_AVATARS.map((url, idx) => (
                    <img
                      key={idx}
                      src={url}
                      alt={`Preset ${idx + 1}`}
                      onClick={() => setPhotoURL(url)}
                      className={`w-10 h-10 rounded-xl object-cover cursor-pointer border-2 transition ${
                        photoURL === url
                          ? 'border-cyan-400 scale-105 shadow-md shadow-cyan-500/50'
                          : 'border-slate-700 hover:border-slate-500'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl gaming-btn-primary font-mono text-xs uppercase font-bold tracking-wider disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save Profile Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Activity Audit Log Feed */}
        <div className="lg:col-span-5">
          <div className="gaming-card p-6 border-slate-800">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-800">
              <Activity className="w-4 h-4 text-cyan-400" />
              <h3 className="font-bold text-sm text-white font-mono uppercase tracking-wider">
                System Audit Log
              </h3>
            </div>

            <div className="max-h-96 overflow-y-auto space-y-3 pr-1">
              {activityLogs.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500 font-mono">
                  No activity logged yet.
                </div>
              ) : (
                activityLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs font-mono flex items-start justify-between"
                  >
                    <div>
                      <span className="text-cyan-300 font-semibold">{log.action}</span>
                      <span className="text-[10px] text-slate-500 block mt-0.5">
                        Entity: {log.entity}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 shrink-0">
                      {new Date(log.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
