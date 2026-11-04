import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useKhit } from "./provider";
import { PageHeading } from "./shared";
import { toast } from "sonner";
export function Auth({ reset = false }: { reset?: boolean }) {
  const { t, user, reload, signOut, signingOut } = useKhit();
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    let error;
    if (reset) {
      ({ error } = await supabase.auth.updateUser({ password }));
      if (!error) setMessage(t("Password updated. You can now sign in.","อัปเดตรหัสผ่านแล้ว เข้าสู่ระบบได้เลย"));
    } else if (mode === "signin") {
      ({ error } = await supabase.auth.signInWithPassword({ email, password }));
      if (!error) {
        await reload();
        setMessage(t("Signed in successfully.","เข้าสู่ระบบสำเร็จ"));
      }
    } else if (mode === "signup") {
      const r = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin + "/auth" },
      });
      error = r.error;
      if (!error) setMessage(t("Check your email to confirm your account.","ตรวจอีเมลเพื่อยืนยันบัญชี"));
    } else {
      ({ error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + "/reset-password",
      }));
      if (!error) setMessage(t("Check your email for a reset link.","ตรวจอีเมลเพื่อรับลิงก์รีเซ็ต"));
    }
    if (error) setMessage(error.message);
    setBusy(false);
  }
  return (
    <div className="page-content auth-page">
      <PageHeading
        eyebrow="KhitHoon account"
        title={
          reset
            ? t("Reset password", "เริ่มต้นใหม่")
            : user
              ? t("Your account", "บัญชีลงทุนของคุณ")
              : t("Sign in to KhitHoon", "เข้าสู่ระบบ KhitHoon")
        }
        description={t("Watchlist and account access", "รายการเฝ้าดูและบัญชีของคุณ")}
      />
      {user && !reset ? (
        <div className="auth-form">
          <h2>{t("You’re signed in.", "เข้าสู่ระบบแล้ว")}</h2>
          <p>{user.email}</p>
          <Button asChild>
            <Link to="/screener">{t("Explore stocks", "สำรวจหุ้น")}</Link>
          </Button>
          <Button
            variant="outline"
            disabled={signingOut}
            onClick={() => void signOut()}
          >
            {t("Sign out", "ออกจากระบบ")}
          </Button>
        </div>
      ) : (
        <form className="auth-form" onSubmit={submit}>
          {!reset && (
            <div className="segment">
              <Button
                type="button"
                variant={mode === "signin" ? "default" : "ghost"}
                onClick={() => setMode("signin")}
              >
                {t("Sign in", "เข้าสู่ระบบ")}
              </Button>
              <Button
                type="button"
                variant={mode === "signup" ? "default" : "ghost"}
                onClick={() => setMode("signup")}
              >
                {t("Create account", "สร้างบัญชี")}
              </Button>
            </div>
          )}
          {!reset && (
            <label className="form-label">
              {t("Email", "อีเมล")}
              <input
                type="email"
                required
                value={email}
                autoComplete="email"
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
          )}
          {(reset || mode !== "forgot") && (
            <label className="form-label">
              {t("Password", "รหัสผ่าน")}
              <input
                type="password"
                required
                minLength={8}
                autoComplete={mode === "signup" || reset ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
          )}
          <Button disabled={busy} type="submit">
            {busy
              ? t("Please wait…", "กรุณารอสักครู่")
              : reset
                ? t("Set new password", "ตั้งรหัสผ่านใหม่")
                : mode === "signup"
                  ? t("Create account", "สร้างบัญชี")
                  : mode === "forgot"
                    ? t("Send reset link", "ส่งลิงก์รีเซ็ต")
                    : t("Sign in", "เข้าสู่ระบบ")}
          </Button>
          {message && (
            <p role="status" className="auth-message">
              {message}
            </p>
          )}
          {!reset && (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={async () => {
                  const r = await lovable.auth.signInWithOAuth("google", {
                    redirect_uri: window.location.origin + "/auth",
                  });
                  if (r.error) toast.error(r.error.message);
                  else if (!r.redirected) await reload();
                }}
              >
                G · {t("Continue with Google", "ดำเนินการต่อด้วย Google")}
              </Button>
              <Button type="button" variant="link" onClick={() => setMode("forgot")}>
                {t("Forgot password?", "ลืมรหัสผ่าน?")}
              </Button>
            </>
          )}
        </form>
      )}
    </div>
  );
}
