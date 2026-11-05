export const languages = [
  { code: "en", label: "English", locale: "en-US" },
  { code: "th", label: "ไทย", locale: "th-TH" },
  { code: "ko", label: "한국어", locale: "ko-KR" },
  { code: "zh", label: "中文", locale: "zh-CN" },
  { code: "ja", label: "日本語", locale: "ja-JP" },
] as const;
export type Language = (typeof languages)[number]["code"];
export const preferenceKey = "khithoon.preferences.v1";
export type ThemeMode = 'light'|'dark'|'system';
export type GlassPreset = 'subtle'|'balanced'|'clear';
export type DisplayPreferences = { lang: Language; glass: boolean; theme: ThemeMode; glassPreset: GlassPreset; motion: boolean };
export const defaultPreferences: DisplayPreferences = {lang:'en',glass:false,theme:'system',glassPreset:'subtle',motion:true};
export function parsePreferences(raw: string | null): DisplayPreferences {
  try {
    const value: unknown = JSON.parse(raw ?? "null");
    if (typeof value !== "object" || value === null) return {...defaultPreferences};
    const p = value as Record<string, unknown>;
    return { lang: languages.some(l => l.code === p['lang']) ? p['lang'] as Language : "en", glass: p['glass'] === true,
      theme:p['theme']==='light'||p['theme']==='dark'?p['theme']:'system',
      glassPreset:p['glassPreset']==='balanced'||p['glassPreset']==='clear'?p['glassPreset']:'subtle',motion:p['motion']!==false };
  } catch { return {...defaultPreferences}; }
}