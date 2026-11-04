import { describe, expect, it } from "vitest";
import { languages, parsePreferences } from "@/lib/khithoon/preferences";
describe("Display preferences", () => {
  it("defaults to English and solid white", () => { expect(parsePreferences(null)).toEqual({lang:"en",glass:false}); });
  it("restores the user's liquid glass choice", () => { expect(parsePreferences('{"glass":true,"lang":"en"}').glass).toBe(true); expect(parsePreferences('{"glass":false}').glass).toBe(false); });
  it("supports English, Thai, Korean, Chinese and Japanese", () => { expect(languages.map(l => l.code)).toEqual(["en","th","ko","zh","ja"]); for (const l of languages) expect(parsePreferences(JSON.stringify({lang:l.code})).lang).toBe(l.code); });
  it("rejects malformed preferences", () => { expect(parsePreferences('{"lang":"xx","glass":"yes"}')).toEqual({lang:"en",glass:false}); expect(parsePreferences('broken').lang).toBe("en"); });
});