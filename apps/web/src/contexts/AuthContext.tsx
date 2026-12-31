import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase.js';
import { registerProfileInNetwork } from '../lib/socialStore.js';

export type VibeFrequency =
  | 'daily'
  | 'few_times_week'
  | 'weekends'
  | 'inspiration'
  | 'hackathons'
  | 'exploring';

export type BuilderExperience =
  | 'indie_hacker'
  | 'full_stack'
  | 'designer'
  | 'founder'
  | 'student'
  | 'pm'
  | 'creative_tech'
  | 'no_code';

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  bio: string;
  vibe_frequency: VibeFrequency;
  primary_tools: string[];
  experience_level: BuilderExperience;
  building_focus: string[];
  building_goal: string;
  room_intent: string;
  stack_skills: string[];
  reputation_weight: number;
  onboarding_completed: boolean;
  is_adult_confirmed?: boolean;
  looking_for_partner?: boolean;
  partner_skills_needed?: string[];
  partner_time_commitment?: string;
}

export type SaveProfileInput = Omit<UserProfile, 'id' | 'avatar_url' | 'reputation_weight'>;

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  isGuest: boolean;
  signInWithOAuth: (provider: 'github' | 'google') => Promise<{ error?: string }>;
  signInWithPassword: (
    email: string,
    password: string,
    turnstileToken?: string
  ) => Promise<{ error?: string }>;
  signUpWithPassword: (
    email: string,
    password: string,
    turnstileToken?: string
  ) => Promise<{ error?: string; needsConfirmation?: boolean }>;
  signInWithMagicLink: (email: string, turnstileToken?: string) => Promise<{ error?: string }>;
  startLocalEmailOnboarding: (email: string) => void;
  saveProfile: (input: SaveProfileInput) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  onboardingOpen: boolean;
  setOnboardingOpen: (open: boolean) => void;
  walkthroughOpen: boolean;
  setWalkthroughOpen: (open: boolean) => void;
}

const TAB_PROFILE_KEY = 'viberoom_tab_profile_v2';
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(() => {
    try {
      const saved = sessionStorage.getItem(TAB_PROFILE_KEY);
      return saved ? (JSON.parse(saved) as UserProfile) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !user) return;

    supabase
      .from('profiles')
      .select(
        'id, email, username, display_name, avatar_url, bio, vibe_frequency, primary_tools, experience_level, building_focus, building_goal, room_intent, stack_skills, onboarding_completed, reputation(weight)'
      )
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (!data) return;
        const rep = Array.isArray(data.reputation) ? data.reputation[0] : data.reputation;
        const loaded: UserProfile = {
          id: data.id,
          email: data.email ?? user.email ?? '',
          username: data.username,
          display_name: data.display_name,
          avatar_url: data.avatar_url,
          bio: data.bio ?? '',
          vibe_frequency: (data.vibe_frequency as VibeFrequency) ?? 'exploring',
          primary_tools: data.primary_tools ?? [],
          experience_level: (data.experience_level as BuilderExperience) ?? 'indie_hacker',
          building_focus: data.building_focus ?? [],
          building_goal: data.building_goal ?? '',
          room_intent: data.room_intent ?? 'find_partners',
          stack_skills: data.stack_skills ?? [],
          reputation_weight: Number((rep as { weight?: number } | null)?.weight ?? 1.0),
          onboarding_completed: Boolean(data.onboarding_completed),
        };
        setProfile(loaded);
        if (!loaded.onboarding_completed) {
          setOnboardingOpen(true);
        }
      });
  }, [user]);

  const signInWithOAuth = async (provider: 'github' | 'google'): Promise<{ error?: string }> => {
    if (!supabase) {
      return { error: 'Supabase Auth is not configured in this environment.' };
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: window.location.origin },
    });
    if (error) return { error: error.message };
    return {};
  };

  const signInWithPassword = async (
    email: string,
    password: string,
    turnstileToken?: string
  ): Promise<{ error?: string }> => {
    if (!supabase) {
      startLocalEmailOnboarding(email);
      return {};
    }
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
      options: turnstileToken ? { captchaToken: turnstileToken } : undefined,
    });
    if (error) return { error: error.message };
    return {};
  };

  const signUpWithPassword = async (
    email: string,
    password: string,
    turnstileToken?: string
  ): Promise<{ error?: string; needsConfirmation?: boolean }> => {
    if (!supabase) {
      startLocalEmailOnboarding(email);
      return {};
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        ...(turnstileToken ? { captchaToken: turnstileToken } : {}),
      },
    });
    if (error) return { error: error.message };
    if (data.user && !data.session) {
      return { needsConfirmation: true };
    }
    return {};
  };

  const signInWithMagicLink = async (email: string, turnstileToken?: string) => {
    if (!supabase) {
      startLocalEmailOnboarding(email);
      return {};
    }
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: window.location.origin,
        ...(turnstileToken ? { captchaToken: turnstileToken } : {}),
      },
    });
    if (error) return { error: error.message };
    return {};
  };

  const startLocalEmailOnboarding = (email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const baseHandle = cleanEmail.split('@')[0]?.replace(/[^a-z0-9_-]/g, '') || 'builder';
    const draft: UserProfile = {
      id: profile?.id ?? `local-${crypto.randomUUID()}`,
      email: cleanEmail,
      username: profile?.username ?? baseHandle,
      display_name: profile?.display_name ?? baseHandle,
      avatar_url: null,
      bio: profile?.bio ?? '',
      vibe_frequency: profile?.vibe_frequency ?? 'daily',
      primary_tools: profile?.primary_tools?.length ? profile.primary_tools : ['cursor', 'claude-code'],
      experience_level: profile?.experience_level ?? 'indie_hacker',
      building_focus: profile?.building_focus?.length ? profile.building_focus : ['SaaS & Web Apps'],
      building_goal: profile?.building_goal ?? '',
      room_intent: profile?.room_intent ?? 'find_partners',
      stack_skills: profile?.stack_skills?.length ? profile.stack_skills : ['react', 'typescript', 'tailwind'],
      reputation_weight: profile?.reputation_weight ?? 1.2,
      onboarding_completed: false,
      is_adult_confirmed: true,
      looking_for_partner: profile?.looking_for_partner ?? false,
      partner_skills_needed: profile?.partner_skills_needed ?? [],
      partner_time_commitment: profile?.partner_time_commitment ?? '',
    };
    setProfile(draft);
    sessionStorage.setItem(TAB_PROFILE_KEY, JSON.stringify(draft));
    registerProfileInNetwork(draft);
    setAuthModalOpen(false);
    setOnboardingOpen(true);
  };

  const saveProfile = async (input: SaveProfileInput): Promise<{ error?: string }> => {
    const wasFirstTime = !profile?.onboarding_completed;
    const nextProfile: UserProfile = {
      id: user?.id ?? profile?.id ?? `local-${crypto.randomUUID()}`,
      avatar_url: profile?.avatar_url ?? null,
      reputation_weight: profile?.reputation_weight ?? 1.25,
      ...input,
      onboarding_completed: true,
    };

    if (supabase && user) {
      const { error } = await supabase
        .from('profiles')
        .update({
          email: nextProfile.email,
          username: nextProfile.username,
          display_name: nextProfile.display_name,
          bio: nextProfile.bio,
          vibe_frequency: nextProfile.vibe_frequency,
          primary_tools: nextProfile.primary_tools,
          experience_level: nextProfile.experience_level,
          building_focus: nextProfile.building_focus,
          building_goal: nextProfile.building_goal,
          room_intent: nextProfile.room_intent,
          stack_skills: nextProfile.stack_skills,
          onboarding_completed: true,
        })
        .eq('id', user.id);

      if (error) return { error: error.message };
    }

    setProfile(nextProfile);
    sessionStorage.setItem(TAB_PROFILE_KEY, JSON.stringify(nextProfile));
    registerProfileInNetwork(nextProfile);
    setOnboardingOpen(false);
    if (wasFirstTime) {
      setWalkthroughOpen(true);
    }
    return {};
  };

  const signOut = async () => {
    sessionStorage.removeItem(TAB_PROFILE_KEY);
    setProfile(null);
    if (supabase) await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        isGuest: !user && !profile,
        signInWithOAuth,
        signInWithPassword,
        signUpWithPassword,
        signInWithMagicLink,
        startLocalEmailOnboarding,
        saveProfile,
        signOut,
        authModalOpen,
        setAuthModalOpen,
        onboardingOpen,
        setOnboardingOpen,
        walkthroughOpen,
        setWalkthroughOpen,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
