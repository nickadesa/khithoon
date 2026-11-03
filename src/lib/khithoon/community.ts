import { z } from "zod";

export const postSchema = z.object({
  body: z.string().trim().refine((s) => [...s].length >= 1 && [...s].length <= 280, "Posts must contain 1–280 characters"),
  sentiment: z.enum(["bullish", "bearish"]),
});
export const messageSchema = z.string().trim().refine((s) => [...s].length >= 1 && [...s].length <= 1000, "Messages must contain 1–1000 characters");
export const imageTypes = ["image/jpeg", "image/png", "image/webp"];
export function validPostImage(files: { type: string; size: number }[]) {
  return files.length <= 1 && files.every((f) => imageTypes.includes(f.type) && f.size <= 5 * 1024 * 1024);
}
export function mutualFriends(userId: string, follows: { follower_id: string; following_id: string }[]) {
  const following = new Set(follows.filter((f) => f.follower_id === userId).map((f) => f.following_id));
  return follows.filter((f) => f.following_id === userId && following.has(f.follower_id)).map((f) => f.follower_id);
}
export function cashtags(body: string) {
  return [...new Set(body.match(/\$[A-Za-z][A-Za-z0-9.\-]{0,14}\b/g) ?? [])].map((s) => s.slice(1).toUpperCase());
}
export function pollDay(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}
export function pollPercent(votes: number, total: number) { return total ? Math.round(votes / total * 100) : 0; }
export type PublicProfile = { id: string; display_name: string; bio: string };
export type CommunityPost = { id: string; user_id: string; body: string; sentiment: string; image_path: string | null; image_url: string | null; created_at: string };
export type CommunityData = {
  profiles: PublicProfile[];
  posts: CommunityPost[];
  follows: { follower_id: string; following_id: string }[];
  reactions: { user_id: string; post_id: string; kind: string }[];
};