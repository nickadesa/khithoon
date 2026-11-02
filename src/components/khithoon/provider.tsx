import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
type Context = {
  lang: "en" | "th";
  setLang: (l: "en" | "th") => void;
  t: (en: string, th: string) => string;
  user: User | null;
  watchlist: string[];
  toggleWatch: (symbol: string) => Promise<void>;
  reload: () => Promise<void>;
};
const AppContext = createContext<Context | null>(null);
export function KhitProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<"en" | "th">("en");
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
  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t: (en, th) => (lang === "en" ? en : th),
        user,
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
