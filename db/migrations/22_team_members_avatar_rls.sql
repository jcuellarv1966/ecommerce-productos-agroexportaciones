-- ============================================================
-- MIGRATION 22: Add avatar_url column + admin RLS for team tables
-- ============================================================

-- 1. Add avatar_url column to team_members
ALTER TABLE team_members ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- 2. Admin RLS policies for team_members
CREATE POLICY "team_members_insert_admin" ON public.team_members
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "team_members_update_admin" ON public.team_members
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "team_members_delete_admin" ON public.team_members
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- 3. Admin RLS policies for team_member_education
CREATE POLICY "team_education_insert_admin" ON public.team_member_education
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "team_education_update_admin" ON public.team_member_education
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "team_education_delete_admin" ON public.team_member_education
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- 4. Admin RLS policies for team_member_experience
CREATE POLICY "team_experience_insert_admin" ON public.team_member_experience
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "team_experience_update_admin" ON public.team_member_experience
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "team_experience_delete_admin" ON public.team_member_experience
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- 5. Admin RLS policies for team_member_skills
CREATE POLICY "team_skills_insert_admin" ON public.team_member_skills
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "team_skills_update_admin" ON public.team_member_skills
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "team_skills_delete_admin" ON public.team_member_skills
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- 6. Admin RLS policies for team_member_achievements
CREATE POLICY "team_achievements_insert_admin" ON public.team_member_achievements
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "team_achievements_update_admin" ON public.team_member_achievements
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "team_achievements_delete_admin" ON public.team_member_achievements
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- 7. Admin RLS policies for team_member_interests
CREATE POLICY "team_interests_insert_admin" ON public.team_member_interests
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "team_interests_update_admin" ON public.team_member_interests
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "team_interests_delete_admin" ON public.team_member_interests
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
