import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { languages, parsePreferences, preferenceKey, type Language, type ThemeMode, type GlassPreset } from "@/lib/khithoon/preferences";
import { translate } from "@/lib/khithoon/i18n";
type Context = {
  lang: Language;
  setLang: (l: Language) => void;
  locale: string;
  glass: boolean;
  setGlass: (value: boolean) => void;
  theme: ThemeMode; setTheme: (value: ThemeMode) => void;
  glassPreset: GlassPreset; setGlassPreset: (value: GlassPreset) => void;
  motion: boolean; setMotion: (value: boolean) => void;
  t: (en: string, th: string) => string;
  user: User | null;
  signOut: () => Promise<void>;
  signingOut: boolean;
  watchlist: string[];
  toggleWatch: (symbol: string) => Promise<void>;
  reload: () => Promise<void>;
};
const AppContext = createContext<Context | null>(null);
export function KhitProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  const [lang, setLang] = useState<Language>("en");
  const [glass, setGlass] = useState(false);
  const [theme,setTheme]=useState<ThemeMode>('system');
  const [glassPreset,setGlassPreset]=useState<GlassPreset>('subtle');
  const [motion,setMotion]=useState(true);
  const [preferencesReady, setPreferencesReady] = useState(false);
  useEffect(() => {
    try { const saved = parsePreferences(localStorage.getItem(preferenceKey)); setLang(saved.lang); setGlass(saved.glass); setTheme(saved.theme);setGlassPreset(saved.glassPreset);setMotion(saved.motion); } catch { /* Storage is optional in private browsing. */ }
    setPreferencesReady(true);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset['glass'] = glass ? 'on' : 'off';
    document.documentElement.dataset['glassPreset']=glassPreset;
    document.documentElement.dataset['motion']=motion?'on':'off';
    if (preferencesReady) { try { localStorage.setItem(preferenceKey, JSON.stringify({lang, glass,theme,glassPreset,motion})); } catch { /* Keep preferences for this session. */ } }
  }, [lang, glass, theme,glassPreset,motion,preferencesReady]);
  useEffect(()=>{
    const media=window.matchMedia('(prefers-color-scheme: dark)');
    const apply=()=>document.documentElement.classList.toggle('dark',theme==='dark'||(theme==='system'&&media.matches));
    apply();media.addEventListener('change',apply);return()=>media.removeEventListener('change',apply);
  },[theme]);
  const [user, setUser] = useState<User | null>(null);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  async function reload() {
    const {
      data: { user: u },
    } = await supabase.auth.getUser();
    setUser(u);
    if (!u) {
      setWatchlist([]);
      return;
    }
    const w = await supabase.from("watchlist").select("symbol").eq("user_id", u.id);
    if (w.error) {
      toast.error("Could not load your watchlist.");
      return;
    }
    setWatchlist((w.data || []).map((x) => x.symbol));
  }
  useEffect(() => {
    void reload();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED")
        setTimeout(() => void reload(), 0);
    });
    return () => subscription.unsubscribe();
  }, []);
  async function toggleWatch(symbol: string) {
    if (!user) {
      toast("Sign in to save your watchlist.");
      return;
    }
    const exists = watchlist.includes(symbol);
    const { error } = exists
      ? await supabase.from("watchlist").delete().eq("user_id", user.id).eq("symbol", symbol)
      : await supabase.from("watchlist").insert({ user_id: user.id, symbol });
    if (error) {
      toast.error(error.message);
      return;
    }
    setWatchlist((prev) => (exists ? prev.filter((s) => s !== symbol) : [...prev, symbol]));
    toast.success(exists ? "Removed from watchlist" : "Added to watchlist");
  }
  async function signOut() {
    setSigningOut(true);
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await supabase.auth.signOut();
    if (error) { toast.error(error.message); setSigningOut(false); return; }
    setUser(null); setWatchlist([]); setSigningOut(false);
    await navigate({ to: "/auth", replace: true });
  }
  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        locale: languages.find(l => l.code === lang)?.locale ?? "en-US",
        glass,
        setGlass,
        theme,setTheme,glassPreset,setGlassPreset,motion,setMotion,
        t: (en, th) => translate(lang, en, th),
        user,
        signOut,
        signingOut,
        watchlist,
        toggleWatch,
        reload,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
export function useKhit() {
  const c = useContext(AppContext);
  if (!c) throw new Error("KhitProvider missing");
  return c;
}
