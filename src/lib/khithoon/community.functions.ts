import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { CommunityData } from "./community";
import { pollDay } from "./community";

export const getCommunity = createServerFn({ method: "GET" }).handler(async (): Promise<CommunityData> => {
  const url = process.env["SUPABASE_URL"], key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Community connection unavailable");
  const db = createClient<Database>(url, key, { auth: { persistSession: false }, global: { fetch: (input, init) => {
    const headers = new Headers(init?.headers);
    if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
    headers.set("apikey", key); return fetch(input, { ...init, headers });
  } } });
  const [posts, profiles, follows, reactions] = await Promise.all([
    db.from("community_posts").select("id,user_id,body,sentiment,image_path,created_at").order("created_at", { ascending: false }).limit(100),
    db.from("profiles").select("id,display_name,bio"),
    db.from("user_follows").select("follower_id,following_id"),
    db.from("post_reactions").select("user_id,post_id,kind"),
  ]);
  if (posts.error || profiles.error || follows.error || reactions.error) throw new Error("Could not load community");
  // Published images only; anonymous storage read policy does not expose unpublished uploads.
  const paths = (posts.data ?? []).flatMap((p) => p.image_path ? [p.image_path] : []);
  const signed = paths.length ? await db.storage.from("community-images").createSignedUrls(paths, 3600) : null;
  const urls = new Map((signed?.data ?? []).map((i) => [i.path, i.signedUrl]));
  return { posts: (posts.data ?? []).map((p) => ({ ...p, image_url: p.image_path ? urls.get(p.image_path) ?? null : null })), profiles: profiles.data ?? [], follows: follows.data ?? [], reactions: reactions.data ?? [] };
});

export const getMacroPoll = createServerFn({ method: "GET" }).handler(async () => {
  const url = process.env["SUPABASE_URL"], key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Poll connection unavailable");
  const db = createClient<Database>(url, key, { auth: { persistSession: false }, global: { fetch: (input, init) => {
    const headers = new Headers(init?.headers);
    if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
    headers.set("apikey", key); return fetch(input, { ...init, headers });
  } } });
  const day = pollDay();
  const { data, error } = await db.rpc("macro_poll_results", { day });
  if (error) throw new Error("Could not load poll results");
  return { day, results: data ?? [] };
});