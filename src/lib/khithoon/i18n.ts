import { languages, type Language } from "./preferences";
import extraCatalog from "./translations-extra.json";
const extra: Record<string, readonly string[]> = extraCatalog;
export const translations: Record<string, readonly [string, string, string]> = {
  "Settings": ["설정", "设置", "設定"],
  "Language": ["언어", "语言", "言語"],
  "Appearance": ["화면", "外观", "外観"],
  "Liquid Glass": ["리퀴드 글라스", "液态玻璃", "リキッドグラス"],
  "Solid white": ["깔끔한 화이트", "纯白模式", "ソリッドホワイト"],
  "On": ["켜짐", "开启", "オン"],
  "Off": ["꺼짐", "关闭", "オフ"],
  "Preferences": ["환경설정", "偏好设置", "環境設定"],
  "Markets": ["시장", "市场", "マーケット"],
  "AI Top 10": ["AI 상위 10", "AI 前十", "AI トップ10"],
  "Community": ["커뮤니티", "社区", "コミュニティ"],
  "Search": ["검색", "搜索", "検索"],
  "My profile": ["내 프로필", "我的个人资料", "マイプロフィール"],
  "Sign in": ["로그인", "登录", "ログイン"],
  "Sign out": ["로그아웃", "退出登录", "ログアウト"],
  "Profile menu": ["프로필 메뉴", "个人资料菜单", "プロフィールメニュー"],
  "Choose language": ["언어 선택", "选择语言", "言語を選択"],
  "Account": ["계정", "账户", "アカウント"],
  "Research content": ["리서치 콘텐츠", "研究内容", "リサーチコンテンツ"],
  "Original analysis language": ["분석 원문 언어", "分析原文语言", "分析の原文言語"],
};
export function translate(lang: Language, en: string, th = en): string {
  if (lang === "en") return en;
  if (lang === "th") return th === en ? extra[en]?.[0] ?? th : th;
  const locale = languages.find(l => l.code === lang)?.locale ?? "en-US";
  if (en === "en-US" || en === "en-GB") return locale;
  const index = lang === "ko" ? 0 : lang === "zh" ? 1 : 2;
  return translations[en]?.[index] ?? extra[en]?.[index + 1] ?? en;
}