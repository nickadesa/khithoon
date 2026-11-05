import { Droplets, Globe, Check, ChevronDown, Sun, Moon, Monitor, Waves } from "lucide-react";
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
  const { glass, setGlass, t,theme,setTheme,glassPreset,setGlassPreset,motion,setMotion } = useKhit();
  const themes=[{id:'light' as const,en:'Light',th:'สว่าง',Icon:Sun},{id:'dark' as const,en:'Dark',th:'มืด',Icon:Moon},{id:'system' as const,en:'System',th:'ตามระบบ',Icon:Monitor}];
  const presets=[{id:'subtle' as const,en:'Subtle',th:'บางเบา',desc:'Soft blur, minimal refraction.',thai:'เบลอนุ่ม หักเหเล็กน้อย'},{id:'balanced' as const,en:'Balanced',th:'สมดุล',desc:'More depth with a gentle lens.',thai:'เพิ่มมิติและเลนส์นุ่มนวล'},{id:'clear' as const,en:'Clear',th:'ใส',desc:'Sharper lens with less blur.',thai:'เลนส์ชัดขึ้น ลดความเบลอ'}];
  return <div className="preference-groups"><section><h2 className="preference-section-label">{t('Theme','ธีม')}</h2><div className="theme-options">{themes.map(o=><Button key={o.id} variant="outline" className={`theme-choice theme-preview-${o.id}`} aria-pressed={theme===o.id} onClick={()=>setTheme(o.id)}><span className="theme-miniature"><i/><i/><i/></span><span><o.Icon size={17}/>{t(o.en,o.th)}{theme===o.id&&<Check size={15}/>}</span></Button>)}</div></section><section><h2 className="preference-section-label">{t("Appearance", "รูปแบบหน้าจอ")}</h2><div className="ios-group"><div className="ios-row preference-row"><span className="preference-icon"><Droplets size={19}/></span><label htmlFor="liquid-glass-mode">{t("Liquid Glass", "กระจก Liquid Glass")}</label><Switch id="liquid-glass-mode" checked={glass} onCheckedChange={setGlass} aria-label={t("Liquid Glass", "กระจก Liquid Glass")}/></div></div><div className="glass-presets">{presets.map(p=><Button key={p.id} variant="outline" aria-pressed={glassPreset===p.id} disabled={!glass} onClick={()=>setGlassPreset(p.id)}><Droplets size={18}/><strong>{t(p.en,p.th)}</strong><span>{t(p.desc,p.thai)}</span></Button>)}</div><div className="ios-group"><div className="ios-row preference-row"><span className="preference-icon"><Waves size={19}/></span><label htmlFor="fluid-motion">{t('Fluid motion','การเคลื่อนไหวนุ่มนวล')}</label><Switch id="fluid-motion" checked={motion} onCheckedChange={setMotion}/></div></div></section><section><h2 className="preference-section-label">{t("Language", "ภาษา")}</h2><div className="ios-group"><div className="ios-row preference-row"><span className="preference-icon"><Globe size={19}/></span><span>{t("Language", "ภาษา")}</span><LanguagePicker/></div></div></section></div>;
}