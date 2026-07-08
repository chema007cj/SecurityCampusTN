'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { Profile, Campus } from '../lib/types';
import { MOCK_CAMPUSES } from '../lib/mockData';

interface AuthUser {
  id: string;
  email: string;
  user_metadata: {
    full_name?: string;
    phone_number?: string;
    campus_id?: string;
  };
  created_at: string;
}

interface AuthContextType {
  user: AuthUser | null;
  profile: Profile | null;
  campuses: Campus[];
  isLoading: boolean;
  isMock: boolean;
  signUp: (data: SignUpData) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: any }>;
  uploadStudentCard: (file: File) => Promise<{ url: string | null; error: any }>;
  refreshProfile: () => Promise<void>;
}

export interface SignUpData {
  email: string;
  password: string;
  full_name: string;
  phone_number: string;
  campus_id: string;
  student_card?: File;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [campuses, setCampuses] = useState<Campus[]>(MOCK_CAMPUSES);
  const [isLoading, setIsLoading] = useState(true);
  const isMock = !isSupabaseConfigured;

  useEffect(() => {
    if (!isMock && supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setUser(session.user as any);
          loadProfile(session.user.id);
        } else {
          setIsLoading(false);
        }
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          setUser(session.user as any);
          await loadProfile(session.user.id);
        } else {
          setUser(null);
          setProfile(null);
          setIsLoading(false);
        }
      });

      // Load campuses from DB
      loadCampuses();

      return () => subscription.unsubscribe();
    } else {
      // Mock: load from localStorage
      const sessionStr = localStorage.getItem('sc_session');
      if (sessionStr) {
        try {
          const { user: u, profile: p } = JSON.parse(sessionStr);
          setUser(u);
          setProfile(p);
        } catch {
          localStorage.removeItem('sc_session');
        }
      }
      setCampuses(MOCK_CAMPUSES);
      setIsLoading(false);
    }
  }, [isMock]);

  const loadProfile = async (userId: string) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (!error && data) setProfile(data as Profile);
    setIsLoading(false);
  };

  const loadCampuses = async () => {
    if (!supabase) return;
    const { data } = await supabase.from('campuses').select('*');
    if (data && data.length > 0) setCampuses(data as Campus[]);
    else setCampuses(MOCK_CAMPUSES);
  };

  const refreshProfile = async () => {
    if (user && !isMock) await loadProfile(user.id);
    else if (isMock) {
      const sessionStr = localStorage.getItem('sc_session');
      if (sessionStr) {
        const { profile: p } = JSON.parse(sessionStr);
        setProfile(p);
      }
    }
  };

  const signUp = async (data: SignUpData): Promise<{ error: any }> => {
    if (isMock) {
      await new Promise(r => setTimeout(r, 800));
      const users = JSON.parse(localStorage.getItem('sc_users') || '[]');
      if (users.find((u: any) => u.email === data.email)) {
        return { error: { message: 'Un compte avec cet email existe déjà.' } };
      }
      const newUser: AuthUser = {
        id: `mock-${Math.random().toString(36).substr(2, 9)}`,
        email: data.email,
        user_metadata: { full_name: data.full_name, phone_number: data.phone_number, campus_id: data.campus_id },
        created_at: new Date().toISOString(),
      };
      const newProfile: Profile = {
        id: newUser.id,
        full_name: data.full_name,
        phone_number: data.phone_number,
        campus_id: data.campus_id,
        status: 'pending',
        created_at: new Date().toISOString(),
      };
      users.push({ ...newUser, password: data.password });
      localStorage.setItem('sc_users', JSON.stringify(users));
      const session = { user: newUser, profile: newProfile };
      localStorage.setItem('sc_session', JSON.stringify(session));
      setUser(newUser);
      setProfile(newProfile);
      return { error: null };
    } else {
      if (!supabase) return { error: { message: 'Supabase not configured' } };
      const { error: signUpError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.full_name,
            phone_number: data.phone_number,
            campus_id: data.campus_id,
          },
        },
      });
      if (signUpError) return { error: signUpError };
      // Profile is created via DB trigger
      return { error: null };
    }
  };

  const signIn = async (email: string, password: string): Promise<{ error: any }> => {
    if (isMock) {
      await new Promise(r => setTimeout(r, 700));
      const users = JSON.parse(localStorage.getItem('sc_users') || '[]');
      const found = users.find((u: any) => u.email === email);
      if (!found) return { error: { message: 'Email non trouvé. Veuillez créer un compte.' } };
      const { password: _p, ...userWithoutPassword } = found;
      const profileStr = localStorage.getItem('sc_session');
      let profileData: Profile | null = null;
      if (profileStr) {
        try { profileData = JSON.parse(profileStr).profile; } catch {}
      }
      if (!profileData || profileData.id !== found.id) {
        profileData = {
          id: found.id,
          full_name: found.user_metadata?.full_name || email.split('@')[0],
          phone_number: found.user_metadata?.phone_number || '',
          campus_id: found.user_metadata?.campus_id || null,
          status: 'pending',
          created_at: found.created_at,
        };
      }
      const session = { user: userWithoutPassword, profile: profileData };
      localStorage.setItem('sc_session', JSON.stringify(session));
      setUser(userWithoutPassword);
      setProfile(profileData);
      return { error: null };
    } else {
      if (!supabase) return { error: { message: 'Supabase not configured' } };
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return { error };
    }
  };

  const signOut = async () => {
    if (isMock) {
      localStorage.removeItem('sc_session');
    } else {
      await supabase?.auth.signOut();
    }
    setUser(null);
    setProfile(null);
  };

  const resetPassword = async (email: string): Promise<{ error: any }> => {
    if (isMock) {
      await new Promise(r => setTimeout(r, 600));
      const users = JSON.parse(localStorage.getItem('sc_users') || '[]');
      if (!users.find((u: any) => u.email === email)) {
        return { error: { message: 'Aucun compte trouvé avec cet email.' } };
      }
      return { error: null };
    } else {
      if (!supabase) return { error: { message: 'Supabase not configured' } };
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login?type=recovery`,
      });
      return { error };
    }
  };

  const uploadStudentCard = async (file: File): Promise<{ url: string | null; error: any }> => {
    if (isMock) {
      // Simulate upload by storing file name
      return { url: `mock-upload://${file.name}`, error: null };
    } else {
      if (!supabase || !user) return { url: null, error: { message: 'Not authenticated' } };
      const fileExt = file.name.split('.').pop();
      const filePath = `student-cards/${user.id}.${fileExt}`;
      const { error } = await supabase.storage.from('documents').upload(filePath, file, { upsert: true });
      if (error) return { url: null, error };
      const { data: { publicUrl } } = supabase.storage.from('documents').getPublicUrl(filePath);
      // Update profile
      await supabase.from('profiles').update({ student_card_url: publicUrl }).eq('id', user.id);
      return { url: publicUrl, error: null };
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, campuses, isLoading, isMock, signUp, signIn, signOut, resetPassword, uploadStudentCard, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
