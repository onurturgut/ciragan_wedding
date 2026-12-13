"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Link } from "@/components/app-link";
import {
  LayoutDashboard,
  House,
  Images,
  Flower2,
  FileText,
  MessagesSquare,
  CalendarDays,
  Settings,
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  LogOut,
  UtensilsCrossed,
  WalletCards,
  PackageCheck,
  Plus,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/data/demo-context";
import type { JobRecord } from "@/lib/operations";
import type { CatalogService } from "@/lib/service-catalog";
import { AdminModal, DemoBadge } from "./shared";
import { RequestsTable, AdminCalendar } from "./crm";
import {
  GalleryManager,
  ContentManager,
  HomeManager,
  SettingsManager,
} from "./content";
import { JobsManager } from "./jobs";
import { ServicesManager } from "./services";
const tabs = [
  { key: "dashboard", label: "Genel Bakış", Icon: LayoutDashboard },
  { key: "jobs", label: "İşler", Icon: BriefcaseBusiness },
  { key: "services", label: "Menü ve Hizmetler", Icon: UtensilsCrossed },
  { key: "crm", label: "Teklif Talepleri", Icon: MessagesSquare },
  { key: "calendar", label: "Takvim", Icon: CalendarDays },
  { key: "home", label: "Ana Sayfa", Icon: House },
  { key: "gallery", label: "Galeri", Icon: Images },
  { key: "org", label: "Organizasyonlar", Icon: Flower2 },
  { key: "blog", label: "Blog Yazıları", Icon: FileText },
  { key: "settings", label: "Site Ayarları", Icon: Settings },
] as const;
type Tab = (typeof tabs)[number]["key"];
export function Admin() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("dashboard");
  const [createJobRequested, setCreateJobRequested] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const current = tabs.find((x) => x.key === tab);
  const { settings } = useDemo();
  const [newRequestCount, setNewRequestCount] = useState(0);
  useEffect(() => {
    void fetch("/api/requests", { cache: "no-store" })
      .then(async (response) => (response.ok ? response.json() : []))
      .then((items: Array<{ status: string }>) =>
        setNewRequestCount(
          items.filter((item) => item.status === "Yeni").length,
        ),
      )
      .catch(() => undefined);
  }, [tab]);
  const logout = async () => {
    await fetch("/api/admin/session", { method: "DELETE" });
    router.replace("/admin/login");
    router.refresh();
  };
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/" className="logo">
          <span className="logo-name">{settings.logo}</span>
          <span className="logo-subtitle">YÖNETİM PANELİ</span>
        </Link>
        <div className="text-[9px] text-muted-foreground tracking-[0.15em] px-3 max-[900px]:hidden">
          ÇALIŞMA ALANI
        </div>
        <nav aria-label="Yönetim menüsü">
          {tabs.map(({ key, label, Icon }) => (
            <Button
              key={key}
              className="admin-nav-button"
              variant={tab === key ? "secondary" : "ghost"}
              aria-pressed={tab === key}
              onClick={() => setTab(key)}
            >
              <Icon />
              {label}
              {key === "crm" && (
                <span className="ml-auto text-[9px] text-accent">
                  {newRequestCount}
                </span>
              )}
            </Button>
          ))}
        </nav>
        <div className="admin-sidebar-bottom mt-auto">
          <div className="form-notice text-[10px]">
            İşler, tahsilatlar ve sözleşmeler kalıcı ve güvenli olarak
            kaydedilir.
          </div>
          <Button asChild variant="ghost" className="mt-5 w-full">
            <Link to="/">
              Siteyi Görüntüle <ArrowUpRight />
            </Link>
          </Button>
          <Button variant="ghost" className="mt-2 w-full" onClick={logout}>
            <LogOut />
            Güvenli Çıkış
          </Button>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="admin-topbar">
          <p className="text-xs text-muted-foreground">
            Çırağan <span className="mx-3">/</span>
            <span className="text-foreground">{current?.label}</span>
          </p>
          <div className="flex items-center gap-4">
            {(["home", "gallery", "org", "blog"] as Tab[]).includes(tab) && (
              <DemoBadge />
            )}
            <Button
              variant="ghost"
              size="icon"
              title="Bildirimler"
              aria-label="Bildirimler"
              onClick={() => setNotifications(true)}
            >
              <Bell />
            </Button>
            <span className="size-8 rounded-full bg-forest text-on-image grid place-items-center text-xs">
              Ç
            </span>
          </div>
        </header>
        <main className="admin-content">
          <div className="flex justify-between items-end gap-5 flex-wrap">
            <div>
              <h1 className="admin-title">
                {tab === "dashboard"
                  ? "Hoş geldiniz, Çırağan."
                  : current?.label}
              </h1>
              <p className="admin-subtitle">
                {tab === "jobs"
                  ? "Gerçek organizasyon, tahsilat, belge ve sözleşme yönetimi."
                  : tab === "dashboard"
                    ? "İşlerinizi, tahsilatlarınızı ve hizmet kataloğunuzu tek ekrandan takip edin."
                    : (["home", "gallery", "org", "blog"] as Tab[]).includes(
                          tab,
                        )
                      ? "Bu içerik alanındaki değişiklikler yalnızca demo oturumunda geçerlidir."
                      : "Gerçek işletme verilerini güvenli ve kalıcı olarak yönetin."}
              </p>
            </div>
          </div>
          {tab === "dashboard" && (
            <Dashboard
              onNavigate={setTab}
              onCreateJob={() => {
                setCreateJobRequested(true);
                setTab("jobs");
              }}
            />
          )}
          {tab === "jobs" && (
            <div className="admin-panel">
              <JobsManager
                createRequested={createJobRequested}
                onCreateRequestHandled={() => setCreateJobRequested(false)}
              />
            </div>
          )}
          {tab === "services" && (
            <div className="admin-panel">
              <ServicesManager />
            </div>
          )}
          {tab === "home" && <HomeManager />}
          {tab === "gallery" && <GalleryManager />}
          {tab === "org" && <ContentManager kind="org" />}
          {tab === "blog" && <ContentManager kind="blog" />}
          {tab === "crm" && (
            <div className="admin-panel">
              <RequestsTable />
            </div>
          )}
          {tab === "calendar" && (
            <div className="admin-panel">
              <AdminCalendar />
            </div>
          )}
          {tab === "settings" && <SettingsManager />}
          {(["home", "gallery", "org", "blog"] as Tab[]).includes(tab) && (
            <p className="mt-8 text-[10px] text-muted-foreground">
              DEMO İÇERİK MODU · Site içerik verileri yalnızca bu oturumda
              değişir.
            </p>
          )}
        </main>
      </div>
      <AdminModal
        open={notifications}
        onClose={() => setNotifications(false)}
        title="Bildirimler"
      >
        <p className="text-sm text-muted-foreground">
          {newRequestCount} yeni teklif talebi bulunuyor.
        </p>
        <Button
          className="mt-6"
          onClick={() => {
            setTab("crm");
            setNotifications(false);
          }}
        >
          Teklif Taleplerini Gör
        </Button>
      </AdminModal>
    </div>
  );
}
function Dashboard({
  onNavigate,
  onCreateJob,
}: {
  onNavigate: (tab: Tab) => void;
  onCreateJob: () => void;
}) {
  const [jobs, setJobs] = useState<JobRecord[]>([]);
  const [services, setServices] = useState<CatalogService[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      try {
        const [jobsResponse, servicesResponse] = await Promise.all([
          fetch("/api/admin/jobs", { cache: "no-store" }),
          fetch("/api/admin/services", { cache: "no-store" }),
        ]);
        const [jobsText, servicesText] = await Promise.all([
          jobsResponse.text(),
          servicesResponse.text(),
        ]);
        if (!jobsResponse.ok || !servicesResponse.ok)
          throw new Error("Dashboard verileri yüklenemedi.");
        setJobs(jobsText ? (JSON.parse(jobsText) as JobRecord[]) : []);
        setServices(
          servicesText ? (JSON.parse(servicesText) as CatalogService[]) : [],
        );
      } catch {
        setJobs([]);
        setServices([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const dashboard = useMemo(() => {
    const today = new Intl.DateTimeFormat("en-CA", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    const activeServices = services.filter((service) => service.active);
    return {
      upcoming: jobs.filter(
        (job) =>
          job.eventDate >= today &&
          !["İptal", "Tamamlandı"].includes(job.status),
      ).length,
      receivable: jobs.reduce((sum, job) => sum + job.balance, 0),
      activeServices: activeServices.length,
      menu1: activeServices.filter((service) => service.menu1).length,
      menu2: activeServices.filter((service) => service.menu2).length,
      bothMenus: activeServices.filter(
        (service) => service.menu1 && service.menu2,
      ).length,
    };
  }, [jobs, services]);

  const money = (value: number) =>
    `${new Intl.NumberFormat("tr-TR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)} TL`;
  const monthlyData = useMemo(() => {
    const current = new Date();
    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        current.getFullYear(),
        current.getMonth() - (5 - index),
        1,
      );
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const monthJobs = jobs.filter((job) => job.eventDate.startsWith(key));
      return {
        key,
        name: date.toLocaleDateString("tr-TR", { month: "short" }),
        jobs: monthJobs.length,
        total: monthJobs.reduce((sum, job) => sum + job.totalAmount, 0),
        paid: monthJobs.reduce((sum, job) => sum + job.paidAmount, 0),
      };
    });
  }, [jobs]);
  const stats = [
    {
      label: "Toplam İş",
      value: String(jobs.length),
      description: "Oluşturulan tüm işler",
      Icon: BriefcaseBusiness,
    },
    {
      label: "Yaklaşan Organizasyon",
      value: String(dashboard.upcoming),
      description: "Tamamlanmamış gelecek işler",
      Icon: CalendarDays,
    },
    {
      label: "Tahsil Edilecek",
      value: money(dashboard.receivable),
      description: "Tüm işlerin kalan bakiyesi",
      Icon: WalletCards,
    },
    {
      label: "Aktif Ürün / Hizmet",
      value: String(dashboard.activeServices),
      description: "Katalogdaki kullanılabilir kayıtlar",
      Icon: PackageCheck,
    },
  ];
  return (
    <>
      <section className="dashboard-actions" aria-label="Hızlı işlemler">
        <div>
          <span className="text-[9px] text-accent font-semibold tracking-[0.12em]">
            HIZLI İŞLEMLER
          </span>
          <h2 className="mt-1">Bugünün operasyonlarını yönetin</h2>
        </div>
        <div className="flex gap-3 flex-wrap">
          <Button variant="royal" onClick={onCreateJob}>
            <Plus /> İş Oluştur
          </Button>
          <Button variant="outline" onClick={() => onNavigate("services")}>
            <UtensilsCrossed /> Menü ve Hizmetleri Yönet
          </Button>
        </div>
      </section>
      <div className="stat-grid">
        {stats.map(({ label, value, description, Icon }) => (
          <section className="stat-card" key={label}>
            <div className="flex justify-between items-center gap-3">
              <span>{label}</span>
              <Icon className="size-4 text-forest" />
            </div>
            <strong>{loading ? "—" : value}</strong>
            <span>{description}</span>
          </section>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-5 chart-colors dashboard-charts">
        <section className="admin-panel min-w-0">
          <div className="mb-6">
            <h2>Aylık Organizasyonlar</h2>
            <p className="text-[10px] text-muted-foreground mt-1">
              İş kayıtlarındaki organizasyon tarihlerine göre son altı ay
            </p>
          </div>
          <div className="h-60 w-full" aria-label="Aylık organizasyon grafiği">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyData}
                margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
              >
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                />
                <Tooltip />
                <Bar
                  dataKey="jobs"
                  name="Organizasyon"
                  fill="var(--forest)"
                  radius={[3, 3, 0, 0]}
                  maxBarSize={34}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="admin-panel min-w-0">
          <div className="mb-6">
            <h2>Finansal Durum</h2>
            <p className="text-[10px] text-muted-foreground mt-1">
              Sözleşme toplamı ve tahsilatların aylık karşılaştırması
            </p>
          </div>
          <div
            className="h-60 w-full"
            aria-label="Aylık finansal durum grafiği"
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={monthlyData}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={54}
                  tickFormatter={(value) =>
                    new Intl.NumberFormat("tr-TR", {
                      notation: "compact",
                    }).format(Number(value))
                  }
                  tick={{ fontSize: 9, fill: "var(--muted-foreground)" }}
                />
                <Tooltip formatter={(value) => money(Number(value ?? 0))} />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Sözleşme Toplamı"
                  stroke="var(--gold)"
                  fill="var(--secondary)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="paid"
                  name="Tahsil Edilen"
                  stroke="var(--forest)"
                  fill="transparent"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
      <div className="grid lg:grid-cols-[1.45fr_1fr] gap-5">
        <section className="admin-panel min-w-0">
          <div className="flex justify-between items-center mb-6 gap-4">
            <div>
              <h2>Son Oluşturulan İşler</h2>
              <p className="text-[10px] text-muted-foreground mt-1">
                En son kaydedilen beş organizasyon
              </p>
            </div>
            <Button variant="ghost" onClick={() => onNavigate("jobs")}>
              Tüm İşler <ArrowUpRight />
            </Button>
          </div>
          {loading ? (
            <div className="empty-state">İş kayıtları yükleniyor…</div>
          ) : jobs.length ? (
            <div className="table-scroll">
              <table className="admin-table dashboard-jobs-table">
                <thead>
                  <tr>
                    <th>İŞ</th>
                    <th>TARİH</th>
                    <th>DURUM</th>
                    <th>KALAN</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.slice(0, 5).map((job) => (
                    <tr key={job.id}>
                      <td>
                        <strong>{job.customerName}</strong>
                        <span>{job.eventType}</span>
                      </td>
                      <td>
                        {new Date(
                          `${job.eventDate}T12:00:00`,
                        ).toLocaleDateString("tr-TR")}
                      </td>
                      <td>
                        <span className="status-pill">{job.status}</span>
                      </td>
                      <td>{money(job.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">Henüz iş oluşturulmadı.</div>
          )}
        </section>
        <section className="admin-panel service-summary">
          <div className="flex justify-between items-center mb-6 gap-4">
            <div>
              <h2>Menü ve Hizmet Özeti</h2>
              <p className="text-[10px] text-muted-foreground mt-1">
                Aktif katalog dağılımı
              </p>
            </div>
            <UtensilsCrossed className="size-5 text-forest" />
          </div>
          {[
            ["Menü 1", dashboard.menu1],
            ["Menü 2", dashboard.menu2],
            ["Her iki menüde", dashboard.bothMenus],
          ].map(([label, value]) => (
            <div key={label}>
              <span>{label}</span>
              <strong>{loading ? "—" : value}</strong>
            </div>
          ))}
          <Button
            variant="outline"
            className="w-full mt-6"
            onClick={() => onNavigate("services")}
          >
            Kataloğu Görüntüle <ArrowUpRight />
          </Button>
        </section>
      </div>
    </>
  );
}
