-- HireReel Database Schema for Supabase
-- Run this in the Supabase SQL Editor to set up your database

-- Enable Row Level Security
-- (Supabase has this on by default for new tables)

-- ============================================================
-- PROFILES TABLE
-- Extends Supabase auth.users with app-specific fields
-- ============================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  role        TEXT NOT NULL CHECK (role IN ('employee', 'company')),
  full_name   TEXT,
  company_name TEXT,
  avatar_url  TEXT,
  bio         TEXT,
  location    TEXT,
  website     TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS Policies for profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can delete their own profile"
  ON public.profiles FOR DELETE
  USING (auth.uid() = id);

-- ============================================================
-- EMPLOYEE PROFILES TABLE
-- Additional fields specific to job-seeking employees
-- ============================================================

CREATE TABLE IF NOT EXISTS public.employee_profiles (
  id              UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  headline        TEXT,
  bio             TEXT,
  skills          TEXT[] DEFAULT '{}',
  location        TEXT,
  experience_years INTEGER DEFAULT 0,
  resume_url      TEXT,
  video_reel_url  TEXT,
  is_open_to_work BOOLEAN DEFAULT TRUE,
  desired_role    TEXT,
  setup_complete  BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.employee_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Employee profiles viewable by everyone"
  ON public.employee_profiles FOR SELECT USING (true);

CREATE POLICY "Employees can manage their own profile"
  ON public.employee_profiles FOR ALL USING (auth.uid() = id);

-- ============================================================
-- COMPANY PROFILES TABLE
-- Additional fields specific to hiring companies
-- ============================================================

CREATE TABLE IF NOT EXISTS public.company_profiles (
  id              UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  industry        TEXT,
  company_size    TEXT CHECK (company_size IN ('1-10', '11-50', '51-200', '201-500', '500+')),
  description     TEXT,
  website         TEXT,
  location        TEXT,
  logo_url        TEXT,
  cover_url       TEXT,
  linkedin_url    TEXT,
  founded_year    INTEGER,
  setup_complete  BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.company_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Company profiles viewable by everyone"
  ON public.company_profiles FOR SELECT USING (true);

CREATE POLICY "Companies can manage their own profile"
  ON public.company_profiles FOR ALL USING (auth.uid() = id);

-- ============================================================
-- UPDATED_AT TRIGGER
-- Auto-updates updated_at on row changes
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER employee_profiles_updated_at
  BEFORE UPDATE ON public.employee_profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER company_profiles_updated_at
  BEFORE UPDATE ON public.company_profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- STORAGE BUCKETS
-- Run these in Supabase Dashboard > Storage > Policies
-- ============================================================

-- INSERT INTO storage.buckets (id, name, public) VALUES
--   ('avatars', 'avatars', true),
--   ('reels', 'reels', false),
--   ('resumes', 'resumes', false);
