-- ============================================================
-- ScholarPath — Supabase Database Schema
-- Run this in your Supabase SQL Editor:
-- Dashboard -> SQL Editor -> New Query -> Paste & Run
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
    eligibility JSONB NOT NULL DEFAULT '[]'::jsonb,
    documents JSONB NOT NULL DEFAULT '[]'::jsonb,
    official_link TEXT NOT NULL,
    source TEXT NOT NULL,
    last_checked DATE DEFAULT CURRENT_DATE,
    tags JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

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
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Student Applications & Document Readiness
CREATE TABLE IF NOT EXISTS public.student_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    scheme_id TEXT NOT NULL,
    college TEXT,
    status TEXT DEFAULT 'preparing',
    applied_at DATE,
    documents JSONB DEFAULT '{}'::jsonb,
    consent_given BOOLEAN DEFAULT true,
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
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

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

-- Enable Row Level Security (RLS)
ALTER TABLE public.schemes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.college_scholarships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outdated_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

-- Allow public read for schemes and notices (Prototype testing)
CREATE POLICY "Public schemes read" ON public.schemes FOR SELECT USING (true);
CREATE POLICY "Public college scholarships read" ON public.college_scholarships FOR SELECT USING (true);
CREATE POLICY "Public feedback insert" ON public.feedback FOR INSERT WITH CHECK (true);
CREATE POLICY "Public feedback read" ON public.feedback FOR SELECT USING (true);
CREATE POLICY "Public outdated reports insert" ON public.outdated_reports FOR INSERT WITH CHECK (true);
CREATE POLICY "Public outdated reports read" ON public.outdated_reports FOR SELECT USING (true);
CREATE POLICY "Public profiles read" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Public profiles write" ON public.profiles FOR ALL USING (true);
CREATE POLICY "Public applications read" ON public.student_applications FOR SELECT USING (true);
CREATE POLICY "Public applications write" ON public.student_applications FOR ALL USING (true);
CREATE POLICY "Public college scholarships write" ON public.college_scholarships FOR ALL USING (true);
CREATE POLICY "Public schemes write" ON public.schemes FOR ALL USING (true);
