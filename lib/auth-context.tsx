'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider } from './firebase';
import { UserProfile } from '@/types/user';

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (firstName: string, lastName: string, email: string, pass: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEFAULT_CATEGORIES = [
  { name: 'Work', icon: 'Briefcase', color: '#3b82f6' },
  { name: 'Personal', icon: 'User', color: '#06b6d4' },
  { name: 'Study', icon: 'BookOpen', color: '#8b5cf6' },
  { name: 'Shopping', icon: 'ShoppingCart', color: '#ec4899' },
  { name: 'Finance', icon: 'DollarSign', color: '#10b981' },
  { name: 'Health', icon: 'Heart', color: '#f43f5e' },
  { name: 'Other', icon: 'Folder', color: '#64748b' },
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const syncUserProfile = async (fbUser: FirebaseUser, extraNames?: { firstName: string; lastName: string }) => {
    try {
      const userDocRef = doc(db, 'users', fbUser.uid);
      const userSnap = await getDoc(userDocRef);

      const nowIso = new Date().toISOString();

      if (!userSnap.exists()) {
        const displayName = fbUser.displayName || `${extraNames?.firstName || ''} ${extraNames?.lastName || ''}`.trim() || 'Tactical User';
        const nameParts = displayName.split(' ');
        const firstName = extraNames?.firstName || nameParts[0] || 'User';
        const lastName = extraNames?.lastName || (nameParts.slice(1).join(' ') || '');

        const newProfile: UserProfile = {
          uid: fbUser.uid,
          firstName,
          lastName,
          displayName,
          email: fbUser.email || '',
          photoURL: fbUser.photoURL || '',
          role: 'USER',
          isActive: true,
          createdAt: nowIso,
          updatedAt: nowIso,
          lastLoginAt: nowIso,
        };

        await setDoc(userDocRef, {
          ...newProfile,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          lastLoginAt: serverTimestamp(),
        });
        setProfile(newProfile);

        // Seed default categories for new user
        for (const cat of DEFAULT_CATEGORIES) {
          const catId = `cat_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
          await setDoc(doc(db, 'categories', catId), {
            id: catId,
            name: cat.name,
            icon: cat.icon,
            color: cat.color,
            userId: fbUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } else {
        const data = userSnap.data() as UserProfile;
        const updatedData = {
          ...data,
          lastLoginAt: nowIso,
        };
        await updateDoc(userDocRef, {
          lastLoginAt: serverTimestamp(),
        });
        setProfile(updatedData);
      }
    } catch (err) {
      console.error('Error syncing user profile:', err);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await syncUserProfile(currentUser);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const refreshProfile = async () => {
    if (user) {
      const userDocRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userDocRef);
      if (userSnap.exists()) {
        setProfile(userSnap.data() as UserProfile);
      }
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    setLoading(true);
    try {
      const res = await signInWithEmailAndPassword(auth, email, pass);
      await syncUserProfile(res.user);
    } finally {
      setLoading(false);
    }
  };

  const signUpWithEmail = async (firstName: string, lastName: string, email: string, pass: string) => {
    setLoading(true);
    try {
      const res = await createUserWithEmailAndPassword(auth, email, pass);
      await syncUserProfile(res.user, { firstName, lastName });
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    setLoading(true);
    try {
      const res = await signInWithPopup(auth, googleProvider);
      await syncUserProfile(res.user);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await signOut(auth);
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        logout,
        resetPassword,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
