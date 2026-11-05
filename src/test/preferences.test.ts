import { describe, expect, it } from "vitest";
import { languages, parsePreferences, defaultPreferences } from "@/lib/khithoon/preferences";
describe("Display preferences", () => {
  it("defaults to English and solid surfaces with system theme", () => { expect(parsePreferences(null)).toEqual(defaultPreferences); });
  it("restores the user's liquid glass choice", () => { expect(parsePreferences('{"glass":true,"lang":"en"}').glass).toBe(true); expect(parsePreferences('{"glass":false}').glass).toBe(false); });
  it("supports English, Thai, Korean, Chinese and Japanese", () => { expect(languages.map(l => l.code)).toEqual(["en","th","ko","zh","ja"]); for (const l of languages) expect(parsePreferences(JSON.stringify({lang:l.code})).lang).toBe(l.code); });
  it("rejects malformed preferences", () => { expect(parsePreferences('{"lang":"xx","glass":"yes"}')).toEqual(defaultPreferences); expect(parsePreferences('broken').lang).toBe("en"); });
  it('restores Light Dark and System modes',()=>{for(const theme of ['light','dark','system'])expect(parsePreferences(JSON.stringify({theme})).theme).toBe(theme);expect(parsePreferences('{"theme":"neon"}').theme).toBe('system');});
  it('restores glass presets and disabled motion',()=>{expect(parsePreferences('{"glassPreset":"clear","motion":false}')).toMatchObject({glassPreset:'clear',motion:false});});
});