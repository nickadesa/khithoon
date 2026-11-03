import { describe, expect, it } from "vitest";
import { postSchema, messageSchema, validPostImage, mutualFriends, cashtags, pollDay, pollPercent } from "@/lib/khithoon/community";
import { validTopTen } from "@/lib/khithoon/ranking-rules";
describe("Community rules", () => {
  it("limits micro-posts to 280 characters", () => { expect(postSchema.safeParse({ body: "a".repeat(280), sentiment: "bullish" }).success).toBe(true); expect(postSchema.safeParse({ body: "a".repeat(281), sentiment: "bullish" }).success).toBe(false); });
  it("requires bullish or bearish sentiment", () => { expect(postSchema.safeParse({ body: "NVDA", sentiment: "neutral" }).success).toBe(false); expect(postSchema.safeParse({ body: "NVDA", sentiment: "bearish" }).success).toBe(true); });
  it("allows only one image", () => { const image = { type: "image/png", size: 100 }; expect(validPostImage([image])).toBe(true); expect(validPostImage([image, image])).toBe(false); });
  it("rejects unsafe file types and oversized images", () => { expect(validPostImage([{ type: "text/html", size: 1 }])).toBe(false); expect(validPostImage([{ type: "image/png", size: 5 * 1024 * 1024 + 1 }])).toBe(false); });
  it("requires mutual follows for friends", () => { const f = [{ follower_id: "a", following_id: "b" }, { follower_id: "b", following_id: "a" }, { follower_id: "a", following_id: "c" }]; expect(mutualFriends("a", f)).toEqual(["b"]); });
  it("extracts NVDA and TSLA cashtags", () => { expect(cashtags("$NVDA and $TSLA $NVDA")).toEqual(["NVDA", "TSLA"]); });
  it("limits short messages to 1000 characters", () => { expect(messageSchema.safeParse("a".repeat(1000)).success).toBe(true); expect(messageSchema.safeParse("a".repeat(1001)).success).toBe(false); });
  it("uses Bangkok daily poll rollover", () => { expect(pollDay(new Date("2026-11-03T18:00:00Z"))).toBe("2026-11-04"); });
  it("shows concrete percentage results", () => { expect(pollPercent(3, 4)).toBe(75); expect(pollPercent(0, 0)).toBe(0); });
  it("publishes exactly ten distinct ranking picks", () => { const picks = Array.from({ length: 10 }, (_, i) => ({ symbol: `S${i}` })); expect(validTopTen(picks)).toBe(true); expect(validTopTen(picks.slice(0, 9))).toBe(false); expect(validTopTen([...picks, { symbol: "S10" }])).toBe(false); expect(validTopTen([...picks.slice(0, 9), picks[0] ?? { symbol: "S0" }])).toBe(false); });
});