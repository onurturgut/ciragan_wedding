"use client";

import { Link } from "@/components/app-link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Menu,
  X,
  Instagram,
  Facebook,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/data/demo-context";
import { navigation } from "@/data/mock";
import { toast } from "sonner";
const mapsUrl =
  "https://www.google.com/maps/search/?api=1&query=%C3%87%C4%B1ra%C4%9Fan%20D%C3%BC%C4%9F%C3%BCn%20Salonu%2C%20R%C4%B1zaiye%20Hac%C4%B1%20Hulusi%20Efendi%20Sokak%2C%20Elaz%C4%B1%C4%9F";
export function Logo() {
  const { settings } = useDemo();
  return (
    <Link to="/" className="logo" aria-label="Çırağan ana sayfa">
      <span className="logo-name">{settings.logo}</span>
      <span className="logo-subtitle">WEDDING &amp; EVENTS</span>
    </Link>
  );
}
export function SiteLayout({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const { settings } = useDemo();
  useEffect(() => {
    const change = () => setScrolled(window.scrollY > 45);
    change();
    window.addEventListener("scroll", change, { passive: true });
    return () => window.removeEventListener("scroll", change);
  }, []);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const prior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = prior;
      window.removeEventListener("keydown", key);
    };
  }, [open]);
  const plain =
    ["/teklif-al", "/iletisim"].includes(pathname) ||
    pathname.startsWith("/blog/");
  const social = (value: string) => {
    if (!value) {
      toast.info("İşletmenin iletişim bilgisi henüz eklenmedi.");
      return;
    }
    try {
      const url = new URL(value);
      if (["https:", "http:"].includes(url.protocol))
        window.open(url.href, "_blank", "noopener,noreferrer");
      else toast.info("Geçerli bir bağlantı eklenmeli.");
    } catch {
      toast.info("Geçerli bir bağlantı eklenmeli.");
    }
  };
  return (
    <>
      <header
        className={`site-header ${scrolled || open || plain ? "solid" : ""}`}
      >
        <div className="container-site flex items-center justify-between gap-5">
          <Logo />
          <nav className="desktop-nav" aria-label="Ana menü">
            {navigation.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeProps={{ className: "active" }}
                activeOptions={{ exact: item.to === "/" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Button asChild variant="royal" className="hidden sm:inline-flex">
              <Link to="/teklif-al">
                TEKLİF AL <ArrowUpRight />
              </Link>
            </Button>
            <Button
              variant={scrolled || open || plain ? "ghost" : "imageIcon"}
              size="icon"
              className="mobile-nav-toggle min-[901px]:hidden"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
            >
              {open ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.nav
              initial={{ opacity: 0, y: reduce ? 0 : -15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mobile-menu"
              aria-label="Mobil menü"
            >
              {navigation.map((item) => (
                <Link to={item.to} key={item.to}>
                  {item.label}
                </Link>
              ))}
              <Button
                asChild
                variant="royal"
                className="mt-3 self-start bg-ink text-on-image border-ink hover:bg-forest hover:border-forest"
              >
                <Link to="/teklif-al">
                  Teklif Al <ArrowUpRight />
                </Link>
              </Button>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
      <main>{children}</main>
      <footer className="footer">
        <div className="container-site">
          <div className="footer-grid">
            <div>
              <div className="inline-block">
                <Logo />
              </div>
              <p className="mt-6 max-w-64">{settings.footer}</p>
              <div className="mt-6 flex gap-2">
                {[
                  {
                    Icon: Instagram,
                    value: settings.instagram,
                    label: "Instagram",
                  },
                  {
                    Icon: Facebook,
                    value: settings.facebook,
                    label: "Facebook",
                  },
                  {
                    Icon: MessageCircle,
                    value: settings.whatsapp
                      ? `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`
                      : "",
                    label: "WhatsApp",
                  },
                  { Icon: MapPin, value: mapsUrl, label: "Konum" },
                ].map(({ Icon, value, label }) => (
                  <Button
                    key={label}
                    variant="imageIcon"
                    size="icon"
                    title={label}
                    aria-label={label}
                    onClick={() => social(value)}
                  >
                    <Icon className="size-4" />
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <h4>KEŞFEDİN</h4>
              <div className="flex flex-col gap-3">
                {navigation.slice(1).map((item) => (
                  <Link to={item.to} key={item.to}>
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <h4>ÖZEL ANLARINIZ</h4>
              <div className="flex flex-col gap-3">
                <Link to="/organizasyonlar/$slug" params={{ slug: "dugun" }}>
                  Düğün Organizasyonları
                </Link>
                <Link to="/organizasyonlar/$slug" params={{ slug: "nisan" }}>
                  Nişan Törenleri
                </Link>
                <Link to="/organizasyonlar/$slug" params={{ slug: "kina" }}>
                  Kına Geceleri
                </Link>
                <Link
                  to="/organizasyonlar/$slug"
                  params={{ slug: "ozel-davet" }}
                >
                  Söz ve Özel Davetler
                </Link>
              </div>
            </div>
            <div>
              <h4>BİZE ULAŞIN</h4>
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
                {settings.address ||
                  "Rızaiye, Hacı Hulusi Efendi Sk., 23200 Elazığ Merkez/Elazığ"}
              </a>
              <p className="mt-4">
                <a href={`tel:${(settings.phone || "05345524181").replace(/\D/g, "")}`}>
                  {settings.phone || "0534 552 41 81"}
                </a>
              </p>
              <p className="mt-2">Yetkili: İsmail Gül</p>
              {settings.email && <p className="mt-2">{settings.email}</p>}
              <Button variant="editorial" asChild className="mt-6 text-gold">
                <Link to="/teklif-al">
                  BİRLİKTE PLANLAYALIM <ArrowUpRight />
                </Link>
              </Button>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 Çırağan Wedding & Events. Tüm hakları saklıdır.</span>
            <span>
              Bu site{" "}
              <a
                href="https://www.onurturgut.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Aisurix.web
              </a>{" "}
              tarafından tasarlanmıştır.
            </span>
          </div>
        </div>
      </footer>
      <Link className="mobile-contact" to="/teklif-al">
        <MessageCircle className="size-4" />
        Özel gününüzü birlikte planlayalım <ArrowUpRight className="size-4" />
      </Link>
    </>
  );
}
