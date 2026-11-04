import { Droplets, Globe, Check, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { languages } from "@/lib/khithoon/preferences";
import { useKhit } from "./provider";

export function LanguagePicker({ compact = false }: { compact?: boolean }) {
  const { lang, setLang, t } = useKhit();
  return <Popover><PopoverTrigger asChild><Button variant="ghost" className={compact ? "language-button" : "language-picker"} aria-label={t("Choose language", "เลือกภาษา")}><Globe size={17}/><span>{compact ? lang.toUpperCase() : languages.find(l => l.code === lang)?.label}</span>{!compact && <ChevronDown size={15}/>}</Button></PopoverTrigger><PopoverContent align="end" className="language-popover"><div className="preference-section-label">{t("Language", "ภาษา")}</div>{languages.map(l => <Button key={l.code} variant="ghost" className="language-option" aria-pressed={lang === l.code} onClick={() => setLang(l.code)} lang={l.code}><span>{l.label}</span>{lang === l.code && <Check size={16}/>}</Button>)}</PopoverContent></Popover>;
}

export function GlassQuickToggle() {
  const { glass, setGlass, t } = useKhit();
  return <Button variant="outline" className="glass-quick-toggle" aria-label={t("Liquid Glass", "กระจก Liquid Glass")} title={t("Liquid Glass", "กระจก Liquid Glass")} aria-pressed={glass} onClick={() => setGlass(!glass)}><Droplets size={17}/><span>{glass ? t("On", "เปิด") : t("Off", "ปิด")}</span></Button>;
}

export function PreferenceGroups() {
  const { glass, setGlass, t } = useKhit();
  return <div className="preference-groups"><section><h2 className="preference-section-label">{t("Appearance", "รูปแบบหน้าจอ")}</h2><div className="ios-group"><div className="ios-row preference-row"><span className="preference-icon"><Droplets size={19}/></span><label htmlFor="liquid-glass-mode">{t("Liquid Glass", "กระจก Liquid Glass")}</label><Switch id="liquid-glass-mode" checked={glass} onCheckedChange={setGlass} aria-label={t("Liquid Glass", "กระจก Liquid Glass")}/></div><div className="ios-row preference-row"><span className="text-muted-foreground">{glass ? t("Liquid Glass", "กระจก Liquid Glass") : t("Solid white", "สีขาวทึบ")}</span><span className="preference-status"><i/>{glass ? t("On", "เปิด") : t("Off", "ปิด")}</span></div></div></section><section><h2 className="preference-section-label">{t("Language", "ภาษา")}</h2><div className="ios-group"><div className="ios-row preference-row"><span className="preference-icon"><Globe size={19}/></span><span>{t("Language", "ภาษา")}</span><LanguagePicker/></div></div></section></div>;
}