import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  name: string;
  email: string;
  role: 'athlete' | 'coach';
  avatar_url: string | null;
  coach_id: string | null;
  created_at: string;
  updated_at: string;
};

export type Plan = {
  id: string;
  athlete_id: string;
  coach_id: string;
  week_start: string;
  week_end: string;
  created_at: string;
  updated_at: string;
};

export type Workout = {
  id: string;
  plan_id: string;
  day: string;
  type: string;
  distance: number | null;
  pace: string | null;
  notes: string | null;
  completed: boolean;
  created_at: string;
  updated_at: string;
};

export type Feedback = {
  id: string;
  workout_id: string;
  user_id: string;
  feeling: string;
  photo_url: string | null;
  created_at: string;
  updated_at: string;
};
