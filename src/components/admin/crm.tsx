"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { requestStatuses, type RequestStatus } from "@/data/mock";
import type { JobRecord } from "@/lib/operations";
import { AdminModal, AdminSearch } from "./shared";

type CustomerRequest = {
  id: string;
  reference: string;
  name: string;
  phone: string;
  email: string;
  type: string;
  date: string;
  alternative: string;
  guests: number;
  status: RequestStatus;
  note: string;
  source: "offer-form" | "contact-form";
  concept: string;
  decoration: string;
  music: string;
  extras: string[];
  consentAt: string;
  createdAt: string;
};

function useRequests() {
  const [items, setItems] = useState<CustomerRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/requests", { cache: "no-store" });
      if (!response.ok) throw new Error();
      setItems(await response.json());
    } catch {
      toast.error("Teklif talepleri yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  const changeStatus = async (id: string, status: RequestStatus) => {
    const response = await fetch("/api/requests", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (!response.ok) {
      toast.error("Talep durumu güncellenemedi.");
      return;
    }
    const updated = (await response.json()) as CustomerRequest;
    setItems((current) =>
      current.map((item) => (item.id === id ? updated : item)),
    );
    toast.success("Talep durumu güncellendi.");
  };
  return { items, loading, changeStatus };
}

export function RequestsTable() {
  const { items, loading, changeStatus } = useRequests();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Tümü");
  const [selected, setSelected] = useState<CustomerRequest | null>(null);
  const filtered = items.filter(
    (item) =>
      `${item.name} ${item.phone} ${item.reference}`
        .toLocaleLowerCase("tr")
        .includes(search.toLocaleLowerCase("tr")) &&
      (status === "Tümü" || item.status === status),
  );
  return (
    <>
      <div className="admin-toolbar">
        <AdminSearch value={search} onChange={setSearch} />
        <select
          className="admin-input max-w-44"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Talep durum filtresi"
        >
          <option>Tümü</option>
          {requestStatuses.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </div>
      {loading ? (
        <div className="empty-state">Talepler yükleniyor…</div>
      ) : (
        <div className="table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>MÜŞTERİ</th>
                <th>ORGANİZASYON</th>
                <th>TARİH</th>
                <th>DAVETLİ</th>
                <th>DURUM</th>
                <th>İŞLEM</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <p className="font-medium">{item.name}</p>
                    <span className="text-[9px] text-muted-foreground">
                      {item.reference} ·{" "}
                      {item.source === "offer-form" ? "Teklif" : "İletişim"}
                    </span>
                  </td>
                  <td>{item.type}</td>
                  <td>
                    {new Date(`${item.date}T12:00:00`).toLocaleDateString(
                      "tr-TR",
                    )}
                  </td>
                  <td>{item.guests}</td>
                  <td>
                    <select
                      className="status-select"
                      value={item.status}
                      onChange={(event) =>
                        void changeStatus(
                          item.id,
                          event.target.value as RequestStatus,
                        )
                      }
                    >
                      {requestStatuses.map((value) => (
                        <option key={value}>{value}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setSelected(item)}
                      aria-label={`${item.name} talep detayları`}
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
      {!loading && filtered.length === 0 && (
        <div className="empty-state">Aramanıza uygun talep bulunamadı.</div>
      )}
      <AdminModal
        open={selected !== null}
        onClose={() => setSelected(null)}
        title="Teklif Talebi Detayı"
      >
        {selected && (
          <>
            <h3 className="text-3xl mb-6">{selected.name}</h3>
            <div className="grid sm:grid-cols-2 gap-6 text-xs">
              <div>
                <p className="text-muted-foreground">Talep Numarası</p>
                {selected.reference}
              </div>
              <div>
                <p className="text-muted-foreground">Başvuru Kaynağı</p>
                {selected.source === "offer-form"
                  ? "Detaylı teklif formu"
                  : "İletişim formu"}
              </div>
              <div>
                <p className="text-muted-foreground">Telefon</p>
                {selected.phone}
              </div>
              <div>
                <p className="text-muted-foreground">E-posta</p>
                {selected.email}
              </div>
              <div>
                <p className="text-muted-foreground">Organizasyon</p>
                {selected.type}
              </div>
              <div>
                <p className="text-muted-foreground">Tarih</p>
                {new Date(`${selected.date}T12:00:00`).toLocaleDateString(
                  "tr-TR",
                )}
              </div>
              {selected.alternative && (
                <div>
                  <p className="text-muted-foreground">Alternatif Tarih</p>
                  {new Date(
                    `${selected.alternative}T12:00:00`,
                  ).toLocaleDateString("tr-TR")}
                </div>
              )}
              <div>
                <p className="text-muted-foreground">Davetli</p>
                {selected.guests}
              </div>
              <div>
                <p className="text-muted-foreground">Durum</p>
                {selected.status}
              </div>
              {selected.concept && (
                <div>
                  <p className="text-muted-foreground">Konsept</p>
                  {selected.concept}
                </div>
              )}
              {selected.decoration && (
                <div>
                  <p className="text-muted-foreground">Dekorasyon Tercihi</p>
                  {selected.decoration}
                </div>
              )}
              {selected.music && (
                <div>
                  <p className="text-muted-foreground">Müzik / Eğlence</p>
                  {selected.music}
                </div>
              )}
              <div>
                <p className="text-muted-foreground">Talep Tarihi</p>
                {new Date(selected.createdAt).toLocaleString("tr-TR")}
              </div>
              <div>
                <p className="text-muted-foreground">KVKK Onayı</p>
                {selected.consentAt
                  ? new Date(selected.consentAt).toLocaleString("tr-TR")
                  : "Kayıt bulunamadı"}
              </div>
            </div>
            {selected.extras.length > 0 && (
              <div className="mt-7">
                <p className="text-xs text-muted-foreground mb-3">
                  Ek Hizmet Talepleri
                </p>
                <div className="flex flex-wrap gap-2">
                  {selected.extras.map((extra) => (
                    <span className="status-pill" key={extra}>
                      {extra}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {selected.note && (
              <div className="mt-7">
                <p className="text-xs text-muted-foreground mb-2">
                  Müşteri Notu
                </p>
                <p className="text-sm whitespace-pre-wrap">{selected.note}</p>
              </div>
            )}
          </>
        )}
      </AdminModal>
    </>
  );
}

export function AdminCalendar() {
  const { items, loading } = useRequests();
  const [jobs, setJobs] = useState<JobRecord[]>([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selected, setSelected] = useState(() =>
    new Intl.DateTimeFormat("en-CA").format(new Date()),
  );
  useEffect(() => {
    void (async () => {
      setJobsLoading(true);
      try {
        const response = await fetch("/api/admin/jobs", { cache: "no-store" });
        if (!response.ok) throw new Error();
        setJobs(await response.json());
      } catch {
        toast.error("İş kayıtları takvime yüklenemedi.");
      } finally {
        setJobsLoading(false);
      }
    })();
  }, []);
  const first = (month.getDay() + 6) % 7,
    count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const dateKey = (day: number) =>
    `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const requestEvents = useMemo(
    () => items.filter((item) => item.date === selected),
    [items, selected],
  );
  const jobEvents = useMemo(
    () => jobs.filter((job) => job.eventDate === selected),
    [jobs, selected],
  );
  const today = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const isUpcoming = (job: JobRecord) =>
    job.eventDate >= today && !["Tamamlandı", "İptal"].includes(job.status);
  const change = (diff: number) =>
    setMonth(new Date(month.getFullYear(), month.getMonth() + diff, 1));
  if (loading || jobsLoading)
    return <div className="empty-state">Takvim yükleniyor…</div>;
  const weekdays = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
  return (
    <>
      <div className="admin-toolbar">
        <div className="flex gap-4 items-center">
          <CalendarDays className="size-5 text-forest" />
          <h2 className="text-lg font-sans font-medium">
            {month.toLocaleDateString("tr-TR", {
              month: "long",
              year: "numeric",
            })}
          </h2>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => change(-1)}
            aria-label="Önceki ay"
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => change(1)}
            aria-label="Sonraki ay"
          >
            <ChevronRight />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-7 mb-2 text-[10px] text-center text-muted-foreground">
        {weekdays.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className="calendar-grid">
        {Array.from({ length: first }, (_, index) => (
          <div className="calendar-day bg-muted" key={`empty-${index}`} />
        ))}
        {Array.from({ length: count }, (_, index) => {
          const day = index + 1,
            key = dateKey(day),
            dayRequests = items.filter((item) => item.date === key),
            dayJobs = jobs.filter((job) => job.eventDate === key),
            hasUpcomingJob = dayJobs.some(isUpcoming);
          return (
            <Button
              key={key}
              variant="ghost"
              className={`calendar-day ${selected === key ? "selected" : ""} ${hasUpcomingJob ? "has-upcoming-job" : ""}`}
              onClick={() => setSelected(key)}
            >
              <span>{day}</span>
              {dayJobs.slice(0, 2).map((job) => (
                <span
                  className={`event job-event ${isUpcoming(job) ? "job-upcoming" : "job-finished"}`}
                  key={`job-${job.id}`}
                >
                  {job.eventType} · {job.status}
                </span>
              ))}
              {dayRequests
                .slice(0, Math.max(0, 2 - dayJobs.length))
                .map((event) => (
                  <span
                    className="event request-event"
                    key={`request-${event.id}`}
                  >
                    Talep: {event.type} · {event.status}
                  </span>
                ))}
              {dayJobs.length + dayRequests.length > 2 && (
                <span className="calendar-more">
                  +{dayJobs.length + dayRequests.length - 2} kayıt
                </span>
              )}
            </Button>
          );
        })}
      </div>
      <div className="admin-panel">
        <h2>{selected} · Gün Detayı</h2>
        {jobEvents.length > 0 && (
          <div className="mt-4">
            <p className="text-[10px] font-semibold tracking-wide text-muted-foreground">
              İŞLER / ORGANİZASYONLAR
            </p>
            {jobEvents.map((job) => (
              <div
                key={job.id}
                className={`calendar-detail-item ${isUpcoming(job) ? "upcoming" : ""}`}
              >
                <p className="font-medium">
                  {job.customerName} · {job.eventType}
                </p>
                <p className="text-muted-foreground mt-2">
                  {job.startTime}–{job.endTime} · {job.guests} davetli ·{" "}
                  {job.status}
                </p>
              </div>
            ))}
          </div>
        )}
        {requestEvents.length > 0 && (
          <div className="mt-6">
            <p className="text-[10px] font-semibold tracking-wide text-muted-foreground">
              TEKLİF TALEPLERİ
            </p>
            {requestEvents.map((event) => (
              <div key={event.id} className="calendar-detail-item">
                <p className="font-medium">
                  {event.name} · {event.type}
                </p>
                <p className="text-muted-foreground mt-2">
                  {event.guests} davetli · {event.status}
                </p>
              </div>
            ))}
          </div>
        )}
        {jobEvents.length === 0 && requestEvents.length === 0 && (
          <p className="text-xs text-muted-foreground mt-5">
            Bu tarihte iş veya teklif talebi bulunmuyor.
          </p>
        )}
      </div>
    </>
  );
}
