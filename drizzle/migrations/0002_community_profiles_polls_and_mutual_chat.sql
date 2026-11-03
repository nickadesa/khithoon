CREATE TABLE public.profiles (
 id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 display_name text NOT NULL DEFAULT 'Investor' CHECK (char_length(trim(display_name)) BETWEEN 1 AND 60),
 bio text NOT NULL DEFAULT '' CHECK (char_length(bio) <= 160),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO anon, authenticated;
GRANT INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public display profiles" ON public.profiles FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Create own display profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());
CREATE POLICY "Edit own display profile" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());
INSERT INTO public.profiles (id,display_name) SELECT id, 'Investor' FROM auth.users ON CONFLICT DO NOTHING;
CREATE FUNCTION public.create_community_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN INSERT INTO public.profiles(id) VALUES (NEW.id) ON CONFLICT DO NOTHING; RETURN NEW; END; $$;
REVOKE ALL ON FUNCTION public.create_community_profile() FROM PUBLIC;
CREATE TRIGGER khithoon_community_profile AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_community_profile();

CREATE TABLE public.community_posts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 body text NOT NULL CHECK (char_length(trim(body)) BETWEEN 1 AND 280),
 sentiment text NOT NULL CHECK (sentiment IN ('bullish','bearish')),
 image_path text CHECK (image_path IS NULL OR image_path LIKE user_id::text || '/%'),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.community_posts TO anon, authenticated;
GRANT INSERT, DELETE ON public.community_posts TO authenticated;
GRANT ALL ON public.community_posts TO service_role;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read public community posts" ON public.community_posts FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Publish own posts" ON public.community_posts FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Remove own posts" ON public.community_posts FOR DELETE TO authenticated USING (user_id = auth.uid());
CREATE INDEX community_posts_latest ON public.community_posts(created_at DESC);

CREATE TABLE public.user_follows (
 follower_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 following_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(follower_id, following_id), CHECK (follower_id <> following_id)
);
GRANT SELECT ON public.user_follows TO anon, authenticated;
GRANT INSERT, DELETE ON public.user_follows TO authenticated;
GRANT ALL ON public.user_follows TO service_role;
ALTER TABLE public.user_follows ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read follow relationships" ON public.user_follows FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Follow as self" ON public.user_follows FOR INSERT TO authenticated WITH CHECK (follower_id = auth.uid());
CREATE POLICY "Unfollow as self" ON public.user_follows FOR DELETE TO authenticated USING (follower_id = auth.uid());
CREATE INDEX follows_reverse ON public.user_follows(following_id);

CREATE TABLE public.post_reactions (
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 post_id uuid NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
 kind text NOT NULL CHECK (kind IN ('bullish','bearish','insightful','like')),
 PRIMARY KEY(user_id, post_id, kind)
);
GRANT SELECT ON public.post_reactions TO anon, authenticated;
GRANT INSERT, DELETE ON public.post_reactions TO authenticated;
GRANT ALL ON public.post_reactions TO service_role;
ALTER TABLE public.post_reactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read public reaction counts" ON public.post_reactions FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "React as self" ON public.post_reactions FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Remove own reaction" ON public.post_reactions FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.macro_votes (
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 poll_day date NOT NULL,
 choice text NOT NULL CHECK (choice IN ('bullish','bearish','neutral')),
 PRIMARY KEY(user_id, poll_day)
);
GRANT SELECT, INSERT ON public.macro_votes TO authenticated;
GRANT ALL ON public.macro_votes TO service_role;
ALTER TABLE public.macro_votes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own macro vote" ON public.macro_votes FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Vote once today" ON public.macro_votes FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND poll_day = (now() AT TIME ZONE 'Asia/Bangkok')::date);
CREATE FUNCTION public.macro_poll_results(day date) RETURNS TABLE(choice text, votes bigint) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT choice, count(*) FROM public.macro_votes WHERE poll_day = day GROUP BY choice; $$;
REVOKE ALL ON FUNCTION public.macro_poll_results(date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.macro_poll_results(date) TO anon, authenticated, service_role;

CREATE FUNCTION public.are_mutual_friends(a uuid, b uuid) RETURNS boolean LANGUAGE sql STABLE SET search_path = public AS $$ SELECT EXISTS(SELECT 1 FROM public.user_follows WHERE follower_id=a AND following_id=b) AND EXISTS(SELECT 1 FROM public.user_follows WHERE follower_id=b AND following_id=a); $$;
REVOKE ALL ON FUNCTION public.are_mutual_friends(uuid,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.are_mutual_friends(uuid,uuid) TO authenticated, service_role;
CREATE TABLE public.direct_messages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 recipient_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 body text CHECK (body IS NULL OR char_length(trim(body)) BETWEEN 1 AND 1000),
 post_id uuid REFERENCES public.community_posts(id) ON DELETE CASCADE,
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (sender_id <> recipient_id),
 CHECK ((body IS NOT NULL AND post_id IS NULL) OR (body IS NULL AND post_id IS NOT NULL))
);
GRANT SELECT, INSERT ON public.direct_messages TO authenticated;
GRANT ALL ON public.direct_messages TO service_role;
ALTER TABLE public.direct_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Mutual participants read private chat" ON public.direct_messages FOR SELECT TO authenticated USING ((auth.uid() = sender_id OR auth.uid() = recipient_id) AND public.are_mutual_friends(sender_id,recipient_id));
CREATE POLICY "Send only to mutual friends" ON public.direct_messages FOR INSERT TO authenticated WITH CHECK (sender_id = auth.uid() AND public.are_mutual_friends(sender_id,recipient_id));
CREATE INDEX direct_messages_participants ON public.direct_messages(sender_id,recipient_id,created_at);

CREATE POLICY "Upload own community image" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'community-images' AND (storage.foldername(name))[1] = auth.uid()::text AND lower(storage.extension(name)) IN ('jpg','jpeg','png','webp'));
CREATE POLICY "Read published community images" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'community-images' AND (EXISTS(SELECT 1 FROM public.community_posts WHERE image_path = name) OR (storage.foldername(name))[1] = auth.uid()::text));
CREATE POLICY "Delete own community images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'community-images' AND (storage.foldername(name))[1] = auth.uid()::text);