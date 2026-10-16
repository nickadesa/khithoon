CREATE TABLE public.ai_ranking_snapshots (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 period text NOT NULL CHECK (period IN ('daily','weekly','monthly')),
 period_start date NOT NULL,
 analyzed_at timestamptz NOT NULL DEFAULT now(),
 data jsonb NOT NULL,
 UNIQUE(period, period_start)
);
GRANT SELECT ON public.ai_ranking_snapshots TO anon, authenticated;
GRANT ALL ON public.ai_ranking_snapshots TO service_role;
ALTER TABLE public.ai_ranking_snapshots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published rankings are public" ON public.ai_ranking_snapshots FOR SELECT TO anon, authenticated USING (true);
CREATE TABLE public.ai_ranking_job (
 id text PRIMARY KEY DEFAULT 'rankings' CHECK (id = 'rankings'),
 lease_until timestamptz,
 paused boolean NOT NULL DEFAULT false,
 reason text,
 status_code integer,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.ai_ranking_job TO service_role;
ALTER TABLE public.ai_ranking_job ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.acquire_ai_ranking_lease() RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 INSERT INTO public.ai_ranking_job(id, lease_until) VALUES ('rankings', now() + interval '10 minutes')
 ON CONFLICT(id) DO UPDATE SET lease_until = now() + interval '10 minutes', updated_at = now()
 WHERE ai_ranking_job.paused = false AND (ai_ranking_job.lease_until IS NULL OR ai_ranking_job.lease_until < now());
 RETURN FOUND;
END;
$$;
REVOKE ALL ON FUNCTION public.acquire_ai_ranking_lease() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.acquire_ai_ranking_lease() TO service_role;