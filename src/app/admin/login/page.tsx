"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/components/app-link";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const response = await fetch("/api/admin/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setLoading(false);
    if (!response.ok) {
      setError("Girdiğiniz parola doğru değil. Lütfen tekrar deneyin.");
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <main className="admin-login">
      <section
        className="admin-login-brand"
        aria-label="Çırağan işletme yönetimi"
      >
        <div className="admin-login-brand-overlay" />
        <div className="admin-login-brand-content">
          <div className="admin-login-logo">
            <span>ÇIRAĞAN</span>
            <small>WEDDING & EVENTS</small>
          </div>
          <div>
            <p className="admin-login-kicker">İŞLETME YÖNETİMİ</p>
            <h1>
              Her organizasyon,
              <br />
              <em>tek bir yerde.</em>
            </h1>
            <p>
              İşlerinizi, tahsilatlarınızı, belgelerinizi ve sözleşmelerinizi
              güvenle yönetin.
            </p>
          </div>
          <p className="admin-login-brand-foot">
            Çırağan Düğün Salonu · Güvenli yönetim alanı
          </p>
        </div>
      </section>
      <section className="admin-login-panel">
        <div className="admin-login-form-wrap">
          <Link to="/" className="admin-login-back">
            <ArrowLeft /> Siteye dön
          </Link>
          <div className="admin-login-heading">
            <span className="admin-login-icon">
              <LockKeyhole />
            </span>
            <div>
              <p className="admin-login-kicker">YÖNETİM PANELİ</p>
              <h2>Tekrar hoş geldiniz</h2>
              <p>Devam etmek için yönetici parolanızı girin.</p>
            </div>
          </div>
          <form className="admin-login-card" onSubmit={submit} noValidate>
            <label className="admin-login-field" htmlFor="admin-password">
              <span>Yönetici parolası</span>
              <div
                className={`admin-password-control ${error ? "has-error" : ""}`}
              >
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (error) setError("");
                  }}
                  required
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "admin-password-error" : undefined}
                  autoFocus
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="password-toggle"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={
                    showPassword ? "Parolayı gizle" : "Parolayı göster"
                  }
                  title={showPassword ? "Parolayı gizle" : "Parolayı göster"}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </Button>
              </div>
            </label>
            {error && (
              <p
                id="admin-password-error"
                className="admin-login-error"
                role="alert"
              >
                {error}
              </p>
            )}
            <Button
              variant="royal"
              size="lg"
              className="admin-login-submit"
              type="submit"
              disabled={loading || !password}
            >
              {loading ? "Giriş yapılıyor…" : "Panele Giriş Yap"}
            </Button>
          </form>
          <div className="admin-login-security">
            <ShieldCheck />
            <p>
              <strong>Güvenli oturum</strong>
              <span>Oturumunuz 12 saat sonra otomatik olarak sona erer.</span>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
