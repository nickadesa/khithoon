export const languages = [
  { code: "en", label: "English", locale: "en-US" },
  { code: "th", label: "ไทย", locale: "th-TH" },
  { code: "ko", label: "한국어", locale: "ko-KR" },
  { code: "zh", label: "中文", locale: "zh-CN" },
  { code: "ja", label: "日本語", locale: "ja-JP" },
] as const;
export type Language = (typeof languages)[number]["code"];
export const preferenceKey = "khithoon.preferences.v1";
export function parsePreferences(raw: string | null): { lang: Language; glass: boolean } {
  try {
    const value: unknown = JSON.parse(raw ?? "null");
    if (typeof value !== "object" || value === null) return { lang: "en", glass: false };
    const p = value as Record<string, unknown>;
    return { lang: languages.some(l => l.code === p['lang']) ? p['lang'] as Language : "en", glass: p['glass'] === true };
  } catch { return { lang: "en", glass: false }; }
}