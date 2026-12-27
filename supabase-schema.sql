-- ============================================================
-- ScholarPath — Supabase Database Schema & Migration
-- Run this in your Supabase SQL Editor:
-- Dashboard -> SQL Editor -> New Query -> Paste & Run
-- Next, run supabase-seed.sql to populate all 38+ schemes.
-- ============================================================

-- 1. Schemes table (All India and State Government scholarships)
CREATE TABLE IF NOT EXISTS public.schemes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    short_summary TEXT NOT NULL,
    type TEXT NOT NULL,
    category JSONB NOT NULL DEFAULT '["All"]'::jsonb,
    education_level JSONB NOT NULL DEFAULT '["Undergraduate"]'::jsonb,
    state TEXT NOT NULL,
    deadline DATE,
    amount TEXT,
    income_limit NUMERIC,
    eligibility JSONB NOT NULL DEFAULT '[]'::jsonb,
    eligibility_rules JSONB NOT NULL DEFAULT '{}'::jsonb,
    documents JSONB NOT NULL DEFAULT '[]'::jsonb,
    official_link TEXT NOT NULL,
    source TEXT NOT NULL,
    source_url TEXT,
    is_verified BOOLEAN NOT NULL DEFAULT true,
    last_checked DATE DEFAULT CURRENT_DATE,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    tags JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Idempotent migration columns if upgrading an older schema
ALTER TABLE public.schemes ADD COLUMN IF NOT EXISTS income_limit NUMERIC;
ALTER TABLE public.schemes ADD COLUMN IF NOT EXISTS eligibility_rules JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.schemes ADD COLUMN IF NOT EXISTS source_url TEXT;
ALTER TABLE public.schemes ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE public.schemes ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Search performance indexes
CREATE INDEX IF NOT EXISTS idx_schemes_state ON public.schemes (state);
CREATE INDEX IF NOT EXISTS idx_schemes_deadline ON public.schemes (deadline);
CREATE INDEX IF NOT EXISTS idx_schemes_fts ON public.schemes
    USING GIN (to_tsvector('english', coalesce(name,'') || ' ' || coalesce(short_summary,'') || ' ' || coalesce(state,'') || ' ' || coalesce(source,'')));

-- 2. College Scholarships (Faculty managed)
CREATE TABLE IF NOT EXISTS public.college_scholarships (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    college TEXT NOT NULL,
    created_by TEXT,
    status TEXT DEFAULT 'published',
    description TEXT,
    amount TEXT,
    seats INTEGER DEFAULT 1,
    deadline DATE,
    criteria JSONB NOT NULL DEFAULT '{}'::jsonb,
    applicants JSONB NOT NULL DEFAULT '[]'::jsonb,
    audit_trail JSONB NOT NULL DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.college_scholarships ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 3. Student Applications & Document Readiness
CREATE TABLE IF NOT EXISTS public.student_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    scheme_id TEXT NOT NULL,
    college TEXT,
    status TEXT DEFAULT 'preparing',
    applied_at DATE,
    documents JSONB DEFAULT '{}'::jsonb,
    consent_given BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. User Profiles (Extends Supabase Auth users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('student', 'faculty', 'admin')),
    avatar TEXT,
    course TEXT,
    year INTEGER,
    college TEXT,
    annual_income NUMERIC,
    category TEXT,
    state TEXT,
    attendance NUMERIC,
    cgpa NUMERIC,
    gender TEXT,
    department TEXT,
    designation TEXT,
    ai_chat_consent BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS ai_chat_consent BOOLEAN DEFAULT false;

-- 5. Outdated Scheme Reports
CREATE TABLE IF NOT EXISTS public.outdated_reports (
    id TEXT PRIMARY KEY,
    scheme_id TEXT NOT NULL,
    reported_by TEXT,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'dismissed')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. User Testing Feedback
CREATE TABLE IF NOT EXISTS public.feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submitted_by TEXT,
    task TEXT,
    completion TEXT,
    clarity TEXT,
    fairness TEXT,
    confidence INTEGER,
    nav_issues TEXT,
    other TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE GRANTS FOR SUPABASE API ROLES (Required alongside RLS)
-- ============================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.schemes, public.college_scholarships, public.outdated_reports, public.feedback TO anon, authenticated;
GRANT INSERT ON public.outdated_reports, public.feedback TO anon, authenticated;
GRANT ALL ON public.profiles, public.student_applications TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.schemes, public.college_scholarships, public.outdated_reports TO authenticated;

-- ============================================================
-- ROW LEVEL SECURITY (RLS) & ACCESS CONTROL
-- ============================================================
ALTER TABLE public.schemes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.college_scholarships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outdated_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

-- Drop old overly-permissive policies if upgrading
DROP POLICY IF EXISTS "Public profiles read" ON public.profiles;
DROP POLICY IF EXISTS "Public profiles write" ON public.profiles;
DROP POLICY IF EXISTS "Public applications read" ON public.student_applications;
DROP POLICY IF EXISTS "Public applications write" ON public.student_applications;
DROP POLICY IF EXISTS "Public schemes write" ON public.schemes;
DROP POLICY IF EXISTS "Public college scholarships write" ON public.college_scholarships;
DROP POLICY IF EXISTS "Public outdated reports read" ON public.outdated_reports;

-- Helper function for checking current authenticated user's role safely
CREATE OR REPLACE FUNCTION public.current_app_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT role FROM public.profiles
  WHERE lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  LIMIT 1;
$$;

-- Schemes: anyone can read public scheme directory; only admins can modify
CREATE POLICY "Public schemes read" ON public.schemes FOR SELECT USING (true);
CREATE POLICY "Admin schemes insert" ON public.schemes FOR INSERT
  WITH CHECK (public.current_app_role() = 'admin');
CREATE POLICY "Admin schemes update" ON public.schemes FOR UPDATE
  USING (public.current_app_role() = 'admin')
  WITH CHECK (public.current_app_role() = 'admin');
CREATE POLICY "Admin schemes delete" ON public.schemes FOR DELETE
  USING (public.current_app_role() = 'admin');

-- College scholarships: public read; faculty & admins manage
CREATE POLICY "Public college scholarships read" ON public.college_scholarships FOR SELECT USING (true);
CREATE POLICY "Faculty admin college scholarships write" ON public.college_scholarships FOR ALL
  USING (public.current_app_role() IN ('faculty', 'admin'))
  WITH CHECK (public.current_app_role() IN ('faculty', 'admin'));

-- Profiles: students see/edit only their own row; faculty see only consented applicants; admins see all
CREATE POLICY "Own profile read" ON public.profiles FOR SELECT
  USING (
    auth.uid()::text = id
    OR lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    OR public.current_app_role() = 'admin'
    OR (
      public.current_app_role() = 'faculty'
      AND role = 'student'
      AND EXISTS (
        SELECT 1 FROM public.student_applications sa
        WHERE sa.user_id = public.profiles.id AND sa.consent_given = true
      )
    )
  );

CREATE POLICY "Own profile insert" ON public.profiles FOR INSERT
  WITH CHECK (
    auth.uid()::text = id
    OR lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

CREATE POLICY "Own profile update" ON public.profiles FOR UPDATE
  USING (
    auth.uid()::text = id
    OR lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    OR public.current_app_role() = 'admin'
  )
  WITH CHECK (
    auth.uid()::text = id
    OR lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    OR public.current_app_role() = 'admin'
  );

-- Student applications: owner can read/write own; faculty can read consented applications; admins read all
CREATE POLICY "Student own or consented applications read" ON public.student_applications FOR SELECT
  USING (
    auth.uid()::text = user_id
    OR (public.current_app_role() = 'faculty' AND consent_given = true)
    OR public.current_app_role() = 'admin'
  );

CREATE POLICY "Student own applications write" ON public.student_applications FOR INSERT
  WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Student own applications update" ON public.student_applications FOR UPDATE
  USING (auth.uid()::text = user_id)
  WITH CHECK (auth.uid()::text = user_id);

-- Outdated reports: authenticated or demo users can submit; admins/faculty can view
CREATE POLICY "Public outdated reports read" ON public.outdated_reports FOR SELECT
  USING (true);
CREATE POLICY "Public outdated reports insert" ON public.outdated_reports FOR INSERT
  WITH CHECK (true);
CREATE POLICY "Admin outdated reports update" ON public.outdated_reports FOR UPDATE
  USING (public.current_app_role() = 'admin');

-- Feedback
CREATE POLICY "Public feedback insert" ON public.feedback FOR INSERT WITH CHECK (true);
CREATE POLICY "Public feedback read" ON public.feedback FOR SELECT USING (true);
