import { supabase } from './client';
import type { Workout, Feedback } from './client';

export const getAthleteCurrentPlan = async (athleteId: string) => {
  const today = new Date().toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('plans')
    .select(`
      *,
      workouts (*)
    `)
    .eq('athlete_id', athleteId)
    .lte('week_start', today)
    .gte('week_end', today)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const getCoachAthletes = async (coachId: string) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('coach_id', coachId)
    .eq('role', 'athlete');

  if (error) throw error;
  return data;
};

export const createPlan = async (athleteId: string, coachId: string, weekStart: string, weekEnd: string) => {
  const { data, error } = await supabase
    .from('plans')
    .insert({
      athlete_id: athleteId,
      coach_id: coachId,
      week_start: weekStart,
      week_end: weekEnd,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const createWorkout = async (workout: Omit<Workout, 'id' | 'created_at' | 'updated_at' | 'completed'>) => {
  const { data, error } = await supabase
    .from('workouts')
    .insert(workout)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateWorkout = async (workoutId: string, updates: Partial<Workout>) => {
  const { data, error } = await supabase
    .from('workouts')
    .update(updates)
    .eq('id', workoutId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const getWorkoutById = async (workoutId: string) => {
  const { data, error } = await supabase
    .from('workouts')
    .select(`
      *,
      plan:plans (
        *,
        athlete:profiles!plans_athlete_id_fkey (*)
      ),
      feedbacks (*)
    `)
    .eq('id', workoutId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const createFeedback = async (feedback: Omit<Feedback, 'id' | 'created_at' | 'updated_at'>) => {
  const { data, error } = await supabase
    .from('feedbacks')
    .insert(feedback)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const uploadPhoto = async (file: File, path: string) => {
  const { data, error } = await supabase.storage
    .from('workout-photos')
    .upload(path, file);

  if (error) throw error;

  const { data: urlData } = supabase.storage
    .from('workout-photos')
    .getPublicUrl(data.path);

  return urlData.publicUrl;
};

export const getAthleteStats = async (athleteId: string) => {
  const today = new Date().toISOString().split('T')[0];
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const { data: workouts, error } = await supabase
    .from('workouts')
    .select(`
      *,
      plan:plans!inner (
        athlete_id
      )
    `)
    .eq('plan.athlete_id', athleteId)
    .gte('day', weekAgo)
    .lte('day', today);

  if (error) throw error;

  const totalWorkouts = workouts?.length || 0;
  const completedWorkouts = workouts?.filter(w => w.completed).length || 0;
  const totalDistance = workouts?.reduce((sum, w) => sum + (w.distance || 0), 0) || 0;

  return {
    totalWorkouts,
    completedWorkouts,
    completionRate: totalWorkouts > 0 ? (completedWorkouts / totalWorkouts) * 100 : 0,
    totalDistance,
  };
};
