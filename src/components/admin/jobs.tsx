"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import {
  BriefcaseBusiness,
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  Eye,
  Plus,
  ReceiptText,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/data/demo-context";
import type { CatalogService } from "@/lib/service-catalog";
import { AdminModal } from "./shared";
import {
  defaultServices,
  getOrganizationFormProfile,
  jobStatuses,
  paymentKinds,
  paymentMethods,
  type JobInput,
  type JobRecord,
} from "@/lib/operations";

const emptyJob: JobInput = {
  customerName: "",
  phone: "",
  email: "",
  address: "",
  eventType: "",
  eventDate: "",
  startTime: "18:00",
  endTime: "23:00",
  guests: 100,
  coupleNames: "",
  region: "",
  notes: "",
  status: "Taslak",
  menuName: "Menü 1",
  services: defaultServices.map((name) => ({
    name,
    quantity: 1,
    unitPrice: 0,
    included: false,
  })),
  totalAmount: 0,
  overagePerPerson: 0,
};
const money = (value: number) =>
  new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(
    value,
  );

function parseMoneyInput(value: string) {
  const clean = value.replace(/\s|\u20ba|TL/gi, "");
  if (!clean) return Number.NaN;
  const normalized = clean.includes(",")
    ? clean.replace(/\./g, "").replace(",", ".")
    : /^\d{1,3}(\.\d{3})+$/.test(clean)
      ? clean.replace(/\./g, "")
      : clean;
  const amount = Number(normalized);
  return Number.isFinite(amount)
    ? Math.round((amount + Number.EPSILON) * 100) / 100
    : Number.NaN;
}

const moneyInput = (value: number) =>
  new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

export function JobsManager({
  createRequested = false,
  onCreateRequestHandled,
}: {
  createRequested?: boolean;
  onCreateRequestHandled?: () => void;
}) {
  const router = useRouter();
  const [items, setItems] = useState<JobRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<JobRecord | null>(null);
  useEffect(() => {
    if (!createRequested) return;
    setCreating(true);
    onCreateRequestHandled?.();
  }, [createRequested, onCreateRequestHandled]);
  const load = useCallback(async () => {
    setLoading(true);
    const response = await fetch("/api/admin/jobs", { cache: "no-store" });
    if (response.status === 401) {
      router.replace("/admin/login");
      router.refresh();
      return;
    }
    if (!response.ok) {
      toast.error("İş kayıtları yüklenemedi.");
      setLoading(false);
      return;
    }
    setItems(await response.json());
    setLoading(false);
  }, [router]);
  useEffect(() => {
    void load();
  }, [load]);
  const stats = useMemo(
    () => ({
      total: items.length,
      upcoming: items.filter(
        (x) =>
          x.eventDate >= new Date().toISOString().slice(0, 10) &&
          x.status !== "İptal",
      ).length,
      receivable: items.reduce((sum, x) => sum + Math.max(0, x.balance), 0),
    }),
    [items],
  );
  return (
    <>
      <div className="job-stat-grid">
        <div>
          <span>Toplam iş</span>
          <strong>{stats.total}</strong>
        </div>
        <div>
          <span>Yaklaşan</span>
          <strong>{stats.upcoming}</strong>
        </div>
        <div>
          <span>Bekleyen alacak</span>
          <strong>{money(stats.receivable)}</strong>
        </div>
      </div>
      <div className="admin-toolbar">
        <div>
          <h2 className="text-lg">İşler ve Organizasyonlar</h2>
          <p className="text-xs text-muted-foreground mt-1">
            Organizasyon, ödeme, belge ve sözleşmeleri tek kayıtta takip edin.
          </p>
        </div>
        <Button variant="royal" onClick={() => setCreating(true)}>
          <Plus />
          Yeni İş Oluştur
        </Button>
      </div>
      {loading ? (
        <div className="empty-state">İş kayıtları yükleniyor…</div>
      ) : (
        <div className="table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>İŞ / MÜŞTERİ</th>
                <th>ORGANİZASYON</th>
                <th>TARİH</th>
                <th>DURUM</th>
                <th>TOPLAM</th>
                <th>KALAN</th>
                <th>İŞLEM</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <p className="font-medium">{item.customerName}</p>
                    <span className="text-[9px] text-muted-foreground">
                      {item.jobNumber}
                    </span>
                  </td>
                  <td>
                    {item.eventType}
                    <br />
                    <span className="text-[9px] text-muted-foreground">
                      {item.guests} davetli
                    </span>
                  </td>
                  <td>
                    {new Date(`${item.eventDate}T12:00:00`).toLocaleDateString(
                      "tr-TR",
                    )}
                    <br />
                    <span className="text-[9px] text-muted-foreground">
                      {item.startTime}-{item.endTime}
                    </span>
                  </td>
                  <td>
                    <span className="status-pill">{item.status}</span>
                  </td>
                  <td>{money(item.totalAmount)}</td>
                  <td
                    className={
                      item.balance > 0
                        ? "text-destructive font-medium"
                        : "text-forest"
                    }
                  >
                    {money(item.balance)}
                  </td>
                  <td>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="İş detayları"
                      onClick={() => setSelected(item)}
                    >
                      <Eye />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!loading && !items.length && (
        <div className="empty-state">
          <BriefcaseBusiness className="mx-auto mb-3" />
          Henüz iş oluşturulmadı.
        </div>
      )}
      <JobForm
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={(job) => {
          setItems((current) => [...current, job]);
          setCreating(false);
          setSelected(job);
        }}
      />
      <JobDetail
        job={selected}
        onClose={() => setSelected(null)}
        onUpdate={(job) => {
          setSelected(job);
          setItems((current) =>
            current.map((x) => (x.id === job.id ? job : x)),
          );
        }}
      />
    </>
  );
}

function JobForm({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (job: JobRecord) => void;
}) {
  const { orgItems } = useDemo();
  const organizations = orgItems.filter((item) => item.published);
  const [form, setForm] = useState<JobInput>(emptyJob);
  const [catalog, setCatalog] = useState<CatalogService[]>([]);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const organizationProfile = useMemo(
    () => getOrganizationFormProfile(form.eventType),
    [form.eventType],
  );
  const [deposit, setDeposit] = useState({
    amount: 0,
    paidAt: new Date().toISOString().slice(0, 16),
    method: "Nakit" as (typeof paymentMethods)[number],
  });
  const steps = [
    "Organizasyon Türü",
    "Müşteri",
    "Organizasyon Detayları",
    "Menü ve Hizmetler",
    "Ücret ve Kapora",
    "Kontrol",
  ];
  useEffect(() => {
    if (!open) return;
    void (async () => {
      const response = await fetch("/api/admin/services", {
        cache: "no-store",
      });
      const text = await response.text();
      if (!response.ok) {
        toast.error("Menü ve hizmetler yüklenemedi.");
        return;
      }
      const services = (text ? JSON.parse(text) : []) as CatalogService[];
      setCatalog(services);
      setForm((current) => ({
        ...current,
        services: services
          .filter((item) => item.active)
          .map((item) => ({
            name: item.name,
            quantity: 1,
            unitPrice: item.unitPrice,
            included: current.menuName === "Menü 2" ? item.menu2 : item.menu1,
          })),
      }));
    })();
  }, [open]);
  const selectMenu = (menuName: string) => {
    patch("menuName", menuName);
    patch(
      "services",
      catalog
        .filter((item) => item.active)
        .map((item) => ({
          name: item.name,
          quantity: 1,
          unitPrice: item.unitPrice,
          included:
            menuName === "Menü 1"
              ? item.menu1
              : menuName === "Menü 2"
                ? item.menu2
                : false,
        })),
    );
  };
  const patch = <K extends keyof JobInput>(key: K, value: JobInput[K]) =>
    setForm((current) => ({ ...current, [key]: value }));
  const canContinue =
    step === 0
      ? Boolean(form.eventType)
      : step === 1
        ? form.customerName.trim().length >= 2 &&
          form.phone.trim().length >= 7 &&
          form.coupleNames.trim().length >= 2
        : step === 2
          ? Boolean(
              form.eventDate &&
              form.startTime &&
              form.endTime &&
              form.guests > 0,
            )
          : step === 3
            ? form.services.some((item) => item.included)
            : step === 4
              ? form.totalAmount >= 0 && deposit.amount <= form.totalAmount
              : true;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (step < steps.length - 1) {
      if (!canContinue) {
        toast.error("Devam etmek için zorunlu alanları tamamlayın.");
        return;
      }
      setStep((current) => current + 1);
      return;
    }
    setSaving(true);
    let response: Response;
    try {
      response = await fetch("/api/admin/jobs", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
    } catch {
      setSaving(false);
      toast.error(
        "Sunucuya ulaşılamadı. İnternet veya sunucu bağlantısını kontrol edin.",
      );
      return;
    }
    const responseText = await response.text();
    let created: JobRecord | { error?: string };
    try {
      created = responseText ? JSON.parse(responseText) : {};
    } catch {
      created = {};
    }
    if (!response.ok || !("id" in created)) {
      setSaving(false);
      const errorMessage = "error" in created ? created.error : undefined;
      const fallback =
        response.status === 401
          ? "Oturumunuz sona erdi. Yeniden giriş yapın."
          : `İş oluşturulamadı (HTTP ${response.status}).`;
      toast.error(errorMessage || fallback);
      return;
    }
    let completed = created;
    if (deposit.amount > 0) {
      const payment = await fetch(`/api/admin/jobs/${created.id}/payments`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind: "Kapora",
          amount: deposit.amount,
          paidAt: new Date(deposit.paidAt).toISOString(),
          method: deposit.method,
          note: "İş oluşturma sırasında kaydedilen kapora",
          documentKey: "",
          documentName: "",
        }),
      });
      if (payment.ok) {
        const paymentText = await payment.text();
        if (paymentText) {
          try {
            completed = JSON.parse(paymentText) as JobRecord;
          } catch {
            toast.warning("Kapora kaydedildi ancak güncel bakiye okunamadı.");
          }
        }
      } else toast.warning("İş oluşturuldu ancak kapora kaydedilemedi.");
    }
    const contractResponse = await fetch(
      `/api/admin/jobs/${completed.id}/contract`,
      { method: "POST" },
    );
    if (contractResponse.ok) {
      const blob = await contractResponse.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${completed.jobNumber}-sozlesme.pdf`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success(
        `${completed.jobNumber} oluşturuldu ve sözleşme PDF'si indirildi.`,
      );
    } else toast.warning("İş oluşturuldu ancak sözleşme PDF'si indirilemedi.");
    setSaving(false);
    onCreated(completed);
    setForm(emptyJob);
    setStep(0);
  }

  return (
    <AdminModal open={open} onClose={onClose} title="Yeni İş Oluştur">
      <form onSubmit={submit} className="job-form job-onboarding">
        <div className="job-stepper" aria-label="İş oluşturma aşamaları">
          {steps.map((label, index) => (
            <div
              key={label}
              className={
                index === step ? "active" : index < step ? "complete" : ""
              }
            >
              <span>{index < step ? <Check /> : index + 1}</span>
              <small>{label}</small>
            </div>
          ))}
        </div>
        <div className="job-step-heading">
          <div>
            <span>
              {step + 1} / {steps.length}
            </span>
            <h3>{steps[step]}</h3>
          </div>
          <p>
            {
              [
                "Yönetim panelindeki organizasyonlardan birini seçin.",
                "Müşterinin temel iletişim bilgilerini girin.",
                "Tarih, saat ve davetli bilgilerini belirleyin.",
                "Sözleşmede yer alacak hizmetleri seçin.",
                "Toplam tutarı, kaporayı ve aşım ücretini girin.",
                "Kaydetmeden önce sözleşmeye aktarılacak bilgileri kontrol edin.",
              ][step]
            }
          </p>
        </div>

        {step === 0 && (
          <div
            className="organization-type-grid"
            role="radiogroup"
            aria-label="Organizasyon türü"
          >
            {organizations.map((item) => (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={form.eventType === item.title}
                className={form.eventType === item.title ? "selected" : ""}
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    eventType: item.title,
                    coupleNames:
                      current.eventType === item.title
                        ? current.coupleNames
                        : "",
                  }))
                }
              >
                <span>{form.eventType === item.title ? <Check /> : null}</span>
                <strong>{item.title}</strong>
                <small>{item.description}</small>
              </button>
            ))}
            {!organizations.length && (
              <div className="empty-state field-wide">
                Aktif organizasyon bulunamadı. Önce yönetim panelindeki
                Organizasyonlar alanından bir kayıt yayımlayın.
              </div>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="job-form-grid">
            <Field
              label="Müşteri Adı *"
              value={form.customerName}
              onChange={(v) => patch("customerName", v)}
              required
            />
            <Field
              label="Telefon *"
              value={form.phone}
              onChange={(v) => patch("phone", v)}
              required
            />
            <Field
              label="E-posta"
              type="email"
              value={form.email}
              onChange={(v) => patch("email", v)}
            />
            <Field
              label={organizationProfile.participantLabel}
              value={form.coupleNames}
              onChange={(v) => patch("coupleNames", v)}
              placeholder={organizationProfile.participantPlaceholder}
              help={organizationProfile.participantHelp}
              required
            />
            <label className="field field-wide">
              <span>Adres</span>
              <textarea
                className="admin-input"
                rows={3}
                value={form.address}
                onChange={(e) => patch("address", e.target.value)}
              />
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="job-form-grid">
            <div className="selected-organization field-wide">
              <span>Seçilen organizasyon</span>
              <strong>{form.eventType}</strong>
              <Button type="button" variant="ghost" onClick={() => setStep(0)}>
                Değiştir
              </Button>
            </div>
            <Field
              label="Tarih *"
              type="date"
              value={form.eventDate}
              onChange={(v) => patch("eventDate", v)}
              required
            />
            <Field
              label="Davetli Sayısı *"
              type="number"
              value={String(form.guests)}
              onChange={(v) => patch("guests", Number(v))}
              required
            />
            <Field
              label="Başlangıç *"
              type="time"
              value={form.startTime}
              onChange={(v) => patch("startTime", v)}
              required
            />
            <Field
              label="Bitiş *"
              type="time"
              value={form.endTime}
              onChange={(v) => patch("endTime", v)}
              required
            />
            <Field
              label="Yöre"
              value={form.region}
              onChange={(v) => patch("region", v)}
            />
            <label className="field">
              <span>Notlar</span>
              <textarea
                className="admin-input"
                rows={2}
                value={form.notes}
                onChange={(e) => patch("notes", e.target.value)}
              />
            </label>
          </div>
        )}

        {step === 3 && (
          <>
            <label className="field">
              <span>Menü / Paket</span>
              <select
                className="admin-input"
                value={form.menuName}
                onChange={(event) => selectMenu(event.target.value)}
              >
                <option>Menü 1</option>
                <option>Menü 2</option>
                <option>Özel Menü</option>
              </select>
            </label>
            <div className="service-picker">
              {form.services.map((service, index) => (
                <div
                  key={service.name}
                  className={service.included ? "selected" : ""}
                >
                  <label>
                    <input
                      type="checkbox"
                      checked={service.included}
                      onChange={(e) =>
                        patch(
                          "services",
                          form.services.map((item, i) =>
                            i === index
                              ? { ...item, included: e.target.checked }
                              : item,
                          ),
                        )
                      }
                    />
                    <span>{service.name}</span>
                  </label>
                </div>
              ))}
            </div>
          </>
        )}

        {step === 4 && (
          <div className="job-form-grid">
            <Field
              label="Sözleşme Toplamı *"
              type="number"
              value={String(form.totalAmount)}
              onChange={(v) => patch("totalAmount", Number(v))}
              required
            />
            <Field
              label="Kişi Başı Aşım Ücreti"
              type="number"
              value={String(form.overagePerPerson)}
              onChange={(v) => patch("overagePerPerson", Number(v))}
            />
            <Field
              label="Alınan Kapora"
              type="number"
              value={String(deposit.amount)}
              onChange={(v) =>
                setDeposit((current) => ({ ...current, amount: Number(v) }))
              }
            />
            <Field
              label="Kapora Tarihi"
              type="datetime-local"
              value={deposit.paidAt}
              onChange={(v) =>
                setDeposit((current) => ({ ...current, paidAt: v }))
              }
            />
            <label className="field">
              <span>Ödeme Yöntemi</span>
              <select
                className="admin-input"
                value={deposit.method}
                onChange={(e) =>
                  setDeposit((current) => ({
                    ...current,
                    method: e.target.value as typeof current.method,
                  }))
                }
              >
                {paymentMethods.map((method) => (
                  <option key={method}>{method}</option>
                ))}
              </select>
            </label>
            <div className="onboarding-balance">
              <span>Kalan tutar</span>
              <strong>
                {money(Math.max(0, form.totalAmount - deposit.amount))}
              </strong>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="job-review">
            <Review
              title="Müşteri"
              rows={[
                ["Ad Soyad", form.customerName],
                ["Telefon", form.phone],
                ["Adres", form.address || "-"],
              ]}
            />
            <Review
              title="Organizasyon"
              rows={[
                ["Tür", form.eventType],
                [
                  "Tarih",
                  new Date(`${form.eventDate}T12:00:00`).toLocaleDateString(
                    "tr-TR",
                  ),
                ],
                ["Saat", `${form.startTime}-${form.endTime}`],
                ["Davetli", String(form.guests)],
                [organizationProfile.contractLabel, form.coupleNames],
              ]}
            />
            <Review
              title="Menü ve Hizmetler"
              rows={[
                ["Menü", form.menuName || "Özel seçim"],
                [
                  "Seçili hizmet",
                  String(form.services.filter((item) => item.included).length),
                ],
              ]}
            />
            <Review
              title="Ödeme"
              rows={[
                ["Sözleşme toplamı", money(form.totalAmount)],
                ["Kapora", money(deposit.amount)],
                [
                  "Kalan",
                  money(Math.max(0, form.totalAmount - deposit.amount)),
                ],
              ]}
            />
            <p className="form-notice">
              İş kaydedildikten sonra detay ekranındaki “Sözleşme PDF” butonu bu
              bilgileri otomatik olarak tek sayfalık sözleşmeye aktarır ve
              indirir.
            </p>
          </div>
        )}

        <div className="job-onboarding-actions">
          <Button
            type="button"
            variant="ghost"
            onClick={
              step === 0 ? onClose : () => setStep((current) => current - 1)
            }
          >
            {step === 0 ? (
              "Vazgeç"
            ) : (
              <>
                <ArrowLeft />
                Geri
              </>
            )}
          </Button>
          <Button
            type="submit"
            variant="royal"
            disabled={saving || !canContinue}
          >
            {saving ? (
              "Kaydediliyor…"
            ) : step === steps.length - 1 ? (
              <>
                <Check />
                İşi Oluştur
              </>
            ) : (
              <>
                Devam Et
                <ArrowRight />
              </>
            )}
          </Button>
        </div>
      </form>
    </AdminModal>
  );
}

function Review({ title, rows }: { title: string; rows: string[][] }) {
  return (
    <section>
      <h4>{title}</h4>
      {rows.map(([label, value]) => (
        <div key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}
    </section>
  );
}

function JobDetail({
  job,
  onClose,
  onUpdate,
}: {
  job: JobRecord | null;
  onClose: () => void;
  onUpdate: (job: JobRecord) => void;
}) {
  const [paymentOpen, setPaymentOpen] = useState(false);
  if (!job) return null;
  const currentJob = job;
  async function status(value: string) {
    const response = await fetch(`/api/admin/jobs/${currentJob.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: value }),
    });
    if (response.ok) onUpdate(await response.json());
    else toast.error("Durum güncellenemedi.");
  }
  async function contract() {
    const response = await fetch(`/api/admin/jobs/${currentJob.id}/contract`, {
      method: "POST",
    });
    if (!response.ok) {
      toast.error("Sözleşme oluşturulamadı.");
      return;
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${currentJob.jobNumber}-sozlesme.pdf`;
    link.click();
    URL.revokeObjectURL(url);
    if (response.headers.get("x-contract-archived") === "true") {
      toast.success("Sözleşme oluşturuldu ve arşivlendi.");
    } else {
      toast.warning(
        "Sözleşme indirildi ancak depolama ayarları nedeniyle arşivlenemedi.",
      );
    }
  }
  async function openDocument(key: string) {
    const response = await fetch(
      `/api/admin/documents?key=${encodeURIComponent(key)}`,
    );
    if (!response.ok) {
      toast.error("Belge açılamadı.");
      return;
    }
    const data = await response.json();
    window.open(data.url, "_blank", "noopener,noreferrer");
  }
  return (
    <AdminModal
      open
      onClose={onClose}
      title={`${job.jobNumber} · ${job.customerName}`}
    >
      <div className="job-detail-actions">
        <select
          className="admin-input"
          value={job.status}
          onChange={(e) => void status(e.target.value)}
        >
          {jobStatuses.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
        <Button variant="outline" onClick={() => setPaymentOpen(true)}>
          <ReceiptText />
          Ödeme Ekle
        </Button>
        <Button variant="royal" onClick={() => void contract()}>
          <Download />
          Sözleşme PDF
        </Button>
      </div>
      <div className="job-finance">
        <div>
          <span>Toplam</span>
          <strong>{money(job.totalAmount)}</strong>
        </div>
        <div>
          <span>Tahsil Edilen</span>
          <strong>{money(job.paidAmount)}</strong>
        </div>
        <div>
          <span>Kalan</span>
          <strong>{money(job.balance)}</strong>
        </div>
      </div>
      <div className="job-info-grid">
        <Info label="Organizasyon" value={job.eventType} />
        <Info
          label={getOrganizationFormProfile(job.eventType).contractLabel}
          value={job.coupleNames || "-"}
        />
        <Info
          label="Tarih"
          value={`${new Date(`${job.eventDate}T12:00:00`).toLocaleDateString("tr-TR")} · ${job.startTime}-${job.endTime}`}
        />
        <Info label="Telefon" value={job.phone} />
        <Info label="Davetli" value={String(job.guests)} />
        <Info label="Menü" value={job.menuName || "-"} />
        <Info label="Adres" value={job.address || "-"} />
      </div>
      <h3 className="text-sm font-medium mt-8 mb-3">Tahsilat Geçmişi</h3>
      {job.payments.length ? (
        <div className="payment-list">
          {job.payments.map((payment) => (
            <div key={payment.id}>
              <div>
                <strong>{payment.kind}</strong>
                <span>
                  {new Date(payment.paidAt).toLocaleString("tr-TR")} ·{" "}
                  {payment.method}
                </span>
                {payment.documentName && payment.documentKey && (
                  <Button
                    variant="ghost"
                    className="h-auto justify-start p-0 text-[9px]"
                    onClick={() => void openDocument(payment.documentKey)}
                  >
                    <Upload className="size-3" /> {payment.documentName}
                  </Button>
                )}
              </div>
              <strong>
                {payment.kind === "İade" ? "-" : ""}
                {money(payment.amount)}
              </strong>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">Henüz ödeme kaydı yok.</div>
      )}
      <p className="form-notice mt-6">
        Sözleşme metni imzalanmadan önce işletme ve hukuk danışmanı tarafından
        kontrol edilmelidir.
      </p>
      <PaymentForm
        open={paymentOpen}
        job={job}
        onClose={() => setPaymentOpen(false)}
        onSaved={(updated) => {
          onUpdate(updated);
          setPaymentOpen(false);
        }}
      />
    </AdminModal>
  );
}

function PaymentForm({
  open,
  job,
  onClose,
  onSaved,
}: {
  open: boolean;
  job: JobRecord;
  onClose: () => void;
  onSaved: (job: JobRecord) => void;
}) {
  const [kind, setKind] = useState<(typeof paymentKinds)[number]>("Kapora");
  const [amount, setAmount] = useState("");
  const [paidAt, setPaidAt] = useState(new Date().toISOString().slice(0, 16));
  const [method, setMethod] =
    useState<(typeof paymentMethods)[number]>("Nakit");
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!open) return;
    setKind("Kapora");
    setAmount("");
    setPaidAt(new Date().toISOString().slice(0, 16));
    setMethod("Nakit");
    setNote("");
    setFile(null);
  }, [open]);
  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsedAmount = parseMoneyInput(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      toast.error("Geçerli bir tutar girin. Örnek: 79.760,24");
      return;
    }
    setSaving(true);
    let documentKey = "",
      documentName = "";
    if (file) {
      const init = await fetch("/api/admin/uploads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type,
          size: file.size,
        }),
      });
      if (!init.ok) {
        toast.error("Belge yükleme başlatılamadı.");
        setSaving(false);
        return;
      }
      const upload = await init.json();
      const sent = await fetch(upload.uploadUrl, {
        method: "PUT",
        headers: { "content-type": file.type },
        body: file,
      });
      if (!sent.ok) {
        toast.error("Belge yüklenemedi.");
        setSaving(false);
        return;
      }
      documentKey = upload.key;
      documentName = file.name;
    }
    const response = await fetch(`/api/admin/jobs/${job.id}/payments`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        kind,
        amount: parsedAmount,
        paidAt: new Date(paidAt).toISOString(),
        method,
        note,
        documentKey,
        documentName,
      }),
    });
    setSaving(false);
    if (!response.ok) {
      const result = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      toast.error(result?.error || "Ödeme kaydedilemedi.");
      return;
    }
    toast.success("Ödeme kaydedildi.");
    onSaved(await response.json());
  }
  return (
    <AdminModal open={open} onClose={onClose} title="Tahsilat Ekle">
      <form className="job-form" onSubmit={submit}>
        <label className="field">
          <span>Ödeme Türü</span>
          <select
            className="admin-input"
            value={kind}
            onChange={(e) => {
              const next = e.target.value as typeof kind;
              setKind(next);
              if (next === "Kalan Ödeme") setAmount(moneyInput(job.balance));
            }}
          >
            {paymentKinds.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Tutar</span>
          <input
            className="admin-input"
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            onBlur={() => {
              const parsed = parseMoneyInput(amount);
              if (Number.isFinite(parsed)) setAmount(moneyInput(parsed));
            }}
            placeholder="0,00"
            required
          />
          <small className="text-muted-foreground">
            Türkçe para biçimi kullanın. Örnek: 79.760,24
          </small>
        </label>
        {Number.isFinite(parseMoneyInput(amount)) && (
          <div className="form-notice">
            Bu işlem sonrası kalan:{" "}
            {money(
              kind === "İade"
                ? job.balance + parseMoneyInput(amount)
                : Math.max(0, job.balance - parseMoneyInput(amount)),
            )}
          </div>
        )}
        <Field
          label="Ödeme Tarihi"
          type="datetime-local"
          value={paidAt}
          onChange={setPaidAt}
          required
        />
        <label className="field">
          <span>Ödeme Yöntemi</span>
          <select
            className="admin-input"
            value={method}
            onChange={(e) => setMethod(e.target.value as typeof method)}
          >
            {paymentMethods.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
        <Field label="Açıklama" value={note} onChange={setNote} />
        <label className="field">
          <span>Dekont / Belge (PDF, JPG, PNG)</span>
          <input
            className="admin-input"
            type="file"
            accept="application/pdf,image/jpeg,image/png"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </label>
        <Button variant="royal" type="submit" disabled={saving}>
          {saving ? "Kaydediliyor…" : "Ödemeyi Kaydet"}
        </Button>
      </form>
    </AdminModal>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder,
  help,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
  help?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        className="admin-input"
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
      />
      {help && <small className="field-help">{help}</small>}
    </label>
  );
}
function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
