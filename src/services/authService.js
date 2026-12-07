import { supabase } from '../lib/supabaseClient.js';
import { SUPABASE_CONFIG } from '../lib/supabaseConfig.js';
import { getInitials } from '../utils/authValidation.js';

const DEV_SESSION_KEY = 'learnverse_dev_session';
const DEV_PROFILES_KEY = 'learnverse_dev_profiles';

function safeParse(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function deriveNameFromEmail(email = '') {
  const localPart = email.split('@')[0] || 'Student';
  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ');
}

function buildStudentSession({
  id,
  name,
  email,
  role,
  level,
  dailyGoalMinutes,
  provider,
  joinedAt,
}) {
  const cleanName = name?.trim() || deriveNameFromEmail(email);
  return {
    id,
    name: cleanName,
    email: (email || '').trim().toLowerCase(),
    initials: getInitials(cleanName),
    role: role || 'AI & Spatial Computing Track',
    level: level || 'Level 1 · Initiate',
    dailyGoalMinutes: dailyGoalMinutes || 60,
    provider,
    joinedAt: joinedAt || new Date().toISOString(),
  };
}

function readDevProfiles() {
  return safeParse(localStorage.getItem(DEV_PROFILES_KEY), {});
}

function saveDevProfile(session) {
  const profiles = readDevProfiles();
  // Store only non-sensitive student metadata — never store passwords.
  profiles[session.email] = {
    id: session.id,
    name: session.name,
    email: session.email,
    role: session.role,
    joinedAt: session.joinedAt,
  };
  localStorage.setItem(DEV_PROFILES_KEY, JSON.stringify(profiles));
}

async function fetchOrBootstrapSupabaseProfile(authUser, fallbackName) {
  if (!supabase || !authUser) return null;

  const { data: existingProfile } = await supabase
    .from('student_profiles')
    .select('id, full_name, email, academic_track, level_title, daily_goal_minutes, created_at')
    .eq('id', authUser.id)
    .maybeSingle();

  if (existingProfile) {
    return buildStudentSession({
      id: existingProfile.id,
      name: existingProfile.full_name,
      email: existingProfile.email || authUser.email,
      role: existingProfile.academic_track,
      level: existingProfile.level_title,
      dailyGoalMinutes: existingProfile.daily_goal_minutes,
      provider: 'supabase',
      joinedAt: existingProfile.created_at || authUser.created_at,
    });
  }

  const resolvedName =
    fallbackName?.trim() ||
    authUser.user_metadata?.full_name ||
    deriveNameFromEmail(authUser.email || '');

  const { data: inserted } = await supabase
    .from('student_profiles')
    .upsert(
      {
        id: authUser.id,
        full_name: resolvedName,
        email: (authUser.email || '').toLowerCase(),
      },
      { onConflict: 'id' },
    )
    .select('id, full_name, email, academic_track, level_title, daily_goal_minutes, created_at')
    .maybeSingle();

  return buildStudentSession({
    id: authUser.id,
    name: inserted?.full_name || resolvedName,
    email: inserted?.email || authUser.email || '',
    role: inserted?.academic_track,
    level: inserted?.level_title,
    dailyGoalMinutes: inserted?.daily_goal_minutes,
    provider: 'supabase',
    joinedAt: inserted?.created_at || authUser.created_at,
  });
}

export const authService = {
  isSupabaseConfigured: SUPABASE_CONFIG.isConfigured,

  getSession() {
    if (supabase) {
      return null;
    }
    return safeParse(localStorage.getItem(DEV_SESSION_KEY), null);
  },

  async hydrateSession() {
    if (!supabase) {
      return this.getSession();
    }

    const { data, error } = await supabase.auth.getSession();
    if (error || !data?.session?.user) {
      return null;
    }
    return fetchOrBootstrapSupabaseProfile(data.session.user);
  },

  onAuthStateChange(callback) {
    if (!supabase) {
      return () => {};
    }

    const { data } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT' || !session?.user) {
        callback(null);
        return;
      }
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        const student = await fetchOrBootstrapSupabaseProfile(session.user);
        callback(student);
      }
    });

    return () => {
      data?.subscription?.unsubscribe();
    };
  },

  async registerStudent({ name, email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    if (supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: { full_name: cleanName },
        },
      });

      if (error) {
        throw new Error(error.message || 'Unable to register student account.');
      }

      if (data.session?.user) {
        const student = await fetchOrBootstrapSupabaseProfile(
          data.session.user,
          cleanName,
        );
        return { student, requiresEmailConfirmation: false };
      }

      return { student: null, requiresEmailConfirmation: true };
    }

    // Safe development-only flow when Supabase env vars are not configured.
    const student = buildStudentSession({
      id: `dev-${Date.now()}`,
      name: cleanName,
      email: normalizedEmail,
      provider: 'dev-local',
    });
    saveDevProfile(student);
    localStorage.setItem(DEV_SESSION_KEY, JSON.stringify(student));
    return { student, requiresEmailConfirmation: false };
  },

  async loginStudent({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase();

    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (error) {
        throw new Error(error.message || 'Invalid student email or password.');
      }

      return fetchOrBootstrapSupabaseProfile(data.user);
    }

    // Safe development-only flow: restore registered metadata if present, never validate hardcoded passwords.
    const existing = readDevProfiles()[normalizedEmail];
    const student = buildStudentSession({
      id: existing?.id || `dev-${Date.now()}`,
      name: existing?.name,
      email: normalizedEmail,
      role: existing?.role,
      provider: 'dev-local',
      joinedAt: existing?.joinedAt,
    });
    saveDevProfile(student);
    localStorage.setItem(DEV_SESSION_KEY, JSON.stringify(student));
    return student;
  },

  loginDemoStudent() {
    if (supabase) {
      throw new Error('Demo login is disabled when Supabase Auth is active.');
    }
    const student = buildStudentSession({
      id: 'dev-demo-student',
      name: 'Aarav Mehta',
      email: 'aarav.mehta@learnverse.edu',
      role: 'AI & Spatial Computing Track',
      level: 'Level 14 · Neural Explorer',
      provider: 'dev-local',
    });
    saveDevProfile(student);
    localStorage.setItem(DEV_SESSION_KEY, JSON.stringify(student));
    return student;
  },

  async updateProfile(currentStudent, updates) {
    if (!currentStudent) return null;

    const updated = buildStudentSession({
      ...currentStudent,
      ...updates,
    });

    if (supabase && currentStudent.provider === 'supabase') {
      const { error } = await supabase
        .from('student_profiles')
        .upsert(
          {
            id: currentStudent.id,
            full_name: updated.name,
            email: updated.email,
            academic_track: updated.role,
            daily_goal_minutes: updated.dailyGoalMinutes,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' },
        );

      if (error) {
        throw new Error(error.message || 'Failed to update Supabase student profile.');
      }

      await supabase.auth.updateUser({
        data: { full_name: updated.name },
      });

      return updated;
    }

    saveDevProfile(updated);
    localStorage.setItem(DEV_SESSION_KEY, JSON.stringify(updated));
    return updated;
  },

  async logout() {
    if (supabase) {
      await supabase.auth.signOut();
      return;
    }

    localStorage.removeItem(DEV_SESSION_KEY);
  },
};
