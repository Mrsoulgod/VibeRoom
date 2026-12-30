-- 0014_viberoom_idea_nominations.sql
-- Community Ideation & Feature Nomination system for VibeRoom itself.
-- Allows builders to propose improvements, collaborate via structured refinements, and nominate ideas for upcoming sprints.

CREATE TABLE IF NOT EXISTS public.viberoom_idea_proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  author_username text NOT NULL,
  title text NOT NULL CHECK (char_length(title) BETWEEN 4 AND 140),
  category text NOT NULL CHECK (category IN ('Core Platform', 'Vibe Bar', 'App Showcase', 'Live Rooms & Video', 'Security & Privacy', 'UX & Design')),
  problem_statement text NOT NULL CHECK (char_length(problem_statement) BETWEEN 5 AND 1000),
  proposed_solution text NOT NULL CHECK (char_length(proposed_solution) BETWEEN 5 AND 1500),
  expected_impact text NOT NULL DEFAULT '' CHECK (char_length(expected_impact) <= 400),
  status text NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed', 'nominated', 'under_consideration', 'building', 'shipped')),
  nominations_count integer NOT NULL DEFAULT 0 CHECK (nominations_count >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.viberoom_idea_nominations (
  proposal_id uuid NOT NULL REFERENCES public.viberoom_idea_proposals(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (proposal_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.viberoom_idea_refinements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id uuid NOT NULL REFERENCES public.viberoom_idea_proposals(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  author_username text NOT NULL,
  angle_tag text NOT NULL DEFAULT 'UX Twist' CHECK (angle_tag IN ('Architecture', 'UX Twist', 'Growth Loop', 'Edge Case')),
  note text NOT NULL CHECK (char_length(note) BETWEEN 3 AND 800),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_idea_proposals_rank
  ON public.viberoom_idea_proposals (nominations_count DESC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_idea_refinements_proposal
  ON public.viberoom_idea_refinements (proposal_id, created_at ASC);

ALTER TABLE public.viberoom_idea_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.viberoom_idea_proposals FORCE ROW LEVEL SECURITY;

ALTER TABLE public.viberoom_idea_nominations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.viberoom_idea_nominations FORCE ROW LEVEL SECURITY;

ALTER TABLE public.viberoom_idea_refinements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.viberoom_idea_refinements FORCE ROW LEVEL SECURITY;

CREATE POLICY idea_proposals_select_all ON public.viberoom_idea_proposals
  FOR SELECT USING (true);

CREATE POLICY idea_proposals_insert_own ON public.viberoom_idea_proposals
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY idea_proposals_update_own ON public.viberoom_idea_proposals
  FOR UPDATE TO authenticated
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY idea_nominations_select_all ON public.viberoom_idea_nominations
  FOR SELECT USING (true);

CREATE POLICY idea_nominations_manage_own ON public.viberoom_idea_nominations
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY idea_refinements_select_all ON public.viberoom_idea_refinements
  FOR SELECT USING (true);

CREATE POLICY idea_refinements_insert_own ON public.viberoom_idea_refinements
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = author_id);

GRANT SELECT ON TABLE
  public.viberoom_idea_proposals,
  public.viberoom_idea_nominations,
  public.viberoom_idea_refinements
TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON TABLE
  public.viberoom_idea_proposals,
  public.viberoom_idea_nominations,
  public.viberoom_idea_refinements
TO authenticated;

GRANT ALL PRIVILEGES ON TABLE
  public.viberoom_idea_proposals,
  public.viberoom_idea_nominations,
  public.viberoom_idea_refinements
TO service_role;
