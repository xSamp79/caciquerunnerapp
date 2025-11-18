/*
  # Cacique Runner Database Schema

  1. New Tables
    - `profiles`
      - `id` (uuid, references auth.users)
      - `name` (text)
      - `email` (text)
      - `role` (text: 'athlete' or 'coach')
      - `avatar_url` (text, nullable)
      - `coach_id` (uuid, nullable, references profiles)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `plans`
      - `id` (uuid, primary key)
      - `athlete_id` (uuid, references profiles)
      - `coach_id` (uuid, references profiles)
      - `week_start` (date)
      - `week_end` (date)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `workouts`
      - `id` (uuid, primary key)
      - `plan_id` (uuid, references plans)
      - `day` (date)
      - `type` (text: 'Fondo', 'Series', 'Tempo', 'Descanso', etc.)
      - `distance` (numeric, in km)
      - `pace` (text, e.g., '5:30/km')
      - `notes` (text, nullable)
      - `completed` (boolean, default false)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `feedbacks`
      - `id` (uuid, primary key)
      - `workout_id` (uuid, references workouts)
      - `user_id` (uuid, references profiles)
      - `feeling` (text)
      - `photo_url` (text, nullable)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Profiles: Users can read their own data and their coach's data
    - Plans: Athletes can read their own plans, coaches can manage plans for their athletes
    - Workouts: Athletes can read and update their workouts, coaches can manage all
    - Feedbacks: Users can create and read their own feedback
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  role text NOT NULL CHECK (role IN ('athlete', 'coach')),
  avatar_url text,
  coach_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create plans table
CREATE TABLE IF NOT EXISTS plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  athlete_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  coach_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  week_start date NOT NULL,
  week_end date NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create workouts table
CREATE TABLE IF NOT EXISTS workouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id uuid NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
  day date NOT NULL,
  type text NOT NULL,
  distance numeric,
  pace text,
  notes text,
  completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create feedbacks table
CREATE TABLE IF NOT EXISTS feedbacks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workout_id uuid NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  feeling text NOT NULL,
  photo_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedbacks ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can view their coach profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT coach_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Coaches can view their athletes"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    coach_id = auth.uid()
  );

-- Plans policies
CREATE POLICY "Athletes can view their own plans"
  ON plans FOR SELECT
  TO authenticated
  USING (athlete_id = auth.uid());

CREATE POLICY "Coaches can view plans for their athletes"
  ON plans FOR SELECT
  TO authenticated
  USING (coach_id = auth.uid());

CREATE POLICY "Coaches can create plans"
  ON plans FOR INSERT
  TO authenticated
  WITH CHECK (
    coach_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'coach'
    )
  );

CREATE POLICY "Coaches can update their plans"
  ON plans FOR UPDATE
  TO authenticated
  USING (coach_id = auth.uid())
  WITH CHECK (coach_id = auth.uid());

CREATE POLICY "Coaches can delete their plans"
  ON plans FOR DELETE
  TO authenticated
  USING (coach_id = auth.uid());

-- Workouts policies
CREATE POLICY "Athletes can view their workouts"
  ON workouts FOR SELECT
  TO authenticated
  USING (
    plan_id IN (
      SELECT id FROM plans WHERE athlete_id = auth.uid()
    )
  );

CREATE POLICY "Coaches can view workouts for their athletes"
  ON workouts FOR SELECT
  TO authenticated
  USING (
    plan_id IN (
      SELECT id FROM plans WHERE coach_id = auth.uid()
    )
  );

CREATE POLICY "Athletes can update workout completion"
  ON workouts FOR UPDATE
  TO authenticated
  USING (
    plan_id IN (
      SELECT id FROM plans WHERE athlete_id = auth.uid()
    )
  )
  WITH CHECK (
    plan_id IN (
      SELECT id FROM plans WHERE athlete_id = auth.uid()
    )
  );

CREATE POLICY "Coaches can manage workouts"
  ON workouts FOR INSERT
  TO authenticated
  WITH CHECK (
    plan_id IN (
      SELECT id FROM plans WHERE coach_id = auth.uid()
    )
  );

CREATE POLICY "Coaches can update workouts"
  ON workouts FOR UPDATE
  TO authenticated
  USING (
    plan_id IN (
      SELECT id FROM plans WHERE coach_id = auth.uid()
    )
  )
  WITH CHECK (
    plan_id IN (
      SELECT id FROM plans WHERE coach_id = auth.uid()
    )
  );

CREATE POLICY "Coaches can delete workouts"
  ON workouts FOR DELETE
  TO authenticated
  USING (
    plan_id IN (
      SELECT id FROM plans WHERE coach_id = auth.uid()
    )
  );

-- Feedbacks policies
CREATE POLICY "Users can view their own feedback"
  ON feedbacks FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Coaches can view feedback from their athletes"
  ON feedbacks FOR SELECT
  TO authenticated
  USING (
    workout_id IN (
      SELECT w.id FROM workouts w
      JOIN plans p ON w.plan_id = p.id
      WHERE p.coach_id = auth.uid()
    )
  );

CREATE POLICY "Athletes can create feedback"
  ON feedbacks FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid() AND
    workout_id IN (
      SELECT w.id FROM workouts w
      JOIN plans p ON w.plan_id = p.id
      WHERE p.athlete_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own feedback"
  ON feedbacks FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own feedback"
  ON feedbacks FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_plans_updated_at
  BEFORE UPDATE ON plans
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_workouts_updated_at
  BEFORE UPDATE ON workouts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_feedbacks_updated_at
  BEFORE UPDATE ON feedbacks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();