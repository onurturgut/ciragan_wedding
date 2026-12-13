"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/data/demo-context";
import { SiteLayout } from "./layout";
import {
  organizationSchema,
  preferencesSchema,
  contactSchema,
} from "@/lib/form-validation";
const contactFullSchema = contactSchema.merge(organizationSchema);
type ContactInput = z.input<typeof contactFullSchema>;
type ContactData = z.output<typeof contactFullSchema>;
const kinds = [
  "Düğün",
  "Nişan",
  "Kına",
  "Söz ve Özel Davet",
  "Sünnet",
  "Kurumsal Etkinlik",
];
export function Privacy() {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button
          type="button"
          variant="link"
          className="h-auto px-0 text-[11px]"
        >
          KVKK aydınlatma metni
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="admin-modal-overlay" />
        <Dialog.Content className="admin-modal">
          <Dialog.Title>Kişisel Verilerin Korunması</Dialog.Title>
          <Dialog.Description className="mt-4 text-sm text-muted-foreground">
            Formda paylaştığınız iletişim ve organizasyon bilgileri, teklif
            talebinizin değerlendirilmesi ve sizinle iletişim kurulması amacıyla
            Çırağan Düğün Salonu tarafından kaydedilir ve işlenir.
          </Dialog.Description>
          <Dialog.Close asChild>
            <Button className="mt-6">Kapat</Button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function ContactPage() {
  const { settings } = useDemo();
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [reference, setReference] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactInput, unknown, ContactData>({
    resolver: zodResolver(contactFullSchema),
    defaultValues: {
      type: "",
      name: "",
      phone: "",
      email: "",
      date: "",
      note: "",
    },
  });
  const submit = async (data: ContactData) => {
    setSaving(true);
    setSubmitError("");
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, source: "contact-form" }),
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        reference?: string;
      } | null;
      if (!response.ok)
        throw new Error(payload?.error || "Talebiniz kaydedilemedi.");
      setReference(payload?.reference || "");
      setDone(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Talebiniz kaydedilemedi.",
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <SiteLayout>
      <section className="form-page">
        <div className="container-site form-layout">
          <div>
            <div className="eyebrow mb-5">İLK ADIMI BİRLİKTE ATALIM</div>
            <h1>
              Güzel Bir Hikâyeye
              <br />
              <em>Merhaba.</em>
            </h1>
            <p className="section-copy mt-6 mb-8">
              Özel gününüzle ilgili hayallerinizi paylaşın. Çırağan’ın dünyasını
              birlikte keşfedelim.
            </p>
            {[
              { Icon: Phone, title: "Telefon", value: settings.phone },
              {
                Icon: MessageCircle,
                title: "WhatsApp",
                value: settings.whatsapp,
              },
              { Icon: Mail, title: "E-posta", value: settings.email },
              { Icon: MapPin, title: "Adres", value: settings.address },
              { Icon: Clock, title: "Çalışma saatleri", value: settings.hours },
            ]
              .filter((item) => item.value)
              .map(({ Icon, title, value }) => (
                <div className="contact-detail" key={title}>
                  <Icon />
                  <div>
                    <p className="text-xs">{title}</p>
                    <span>{value}</span>
                  </div>
                </div>
              ))}
            <div className="map-placeholder">
              <MapPin className="size-7 text-accent" />
              <p className="text-xs">Çırağan Düğün Salonu</p>
              <p className="photo-note">Doğrulanmış konum bilgisi eklenecek.</p>
            </div>
          </div>
          <div>
            {done ? (
              <div className="success-box">
                <CheckCircle2 className="size-10 text-forest mx-auto mb-6" />
                <h2>Teşekkür ederiz.</h2>
                <p className="section-copy mt-5 mx-auto">
                  Talebiniz işletmeye iletildi.
                  {reference && ` Talep No: ${reference}`}
                </p>
                <Button
                  className="mt-7"
                  variant="outline"
                  onClick={() => setDone(false)}
                >
                  Forma Dön
                </Button>
              </div>
            ) : (
              <>
                <h2 className="text-[35px] mb-6">Sizi Dinliyoruz</h2>
                <div className="form-notice mb-7">
                  Formu gönderdiğinizde talebiniz yönetim paneline kaydedilir.
                  Bu işlem kesin rezervasyon oluşturmaz.
                </div>
                <form
                  className="form-fields"
                  onSubmit={handleSubmit(submit)}
                  noValidate
                >
                  <div className="field">
                    <label htmlFor="contact-name">Ad Soyad</label>
                    <input
                      id="contact-name"
                      {...register("name")}
                      placeholder="Adınız ve soyadınız"
                    />
                    {errors.name && (
                      <span className="field-error">{errors.name.message}</span>
                    )}
                  </div>
                  <div className="field">
                    <label htmlFor="contact-phone">Telefon</label>
                    <input
                      id="contact-phone"
                      type="tel"
                      {...register("phone")}
                      placeholder="05xx xxx xx xx"
                    />
                    {errors.phone && (
                      <span className="field-error">
                        {errors.phone.message}
                      </span>
                    )}
                  </div>
                  <div className="field field-wide">
                    <label htmlFor="contact-email">E-posta</label>
                    <input
                      id="contact-email"
                      type="email"
                      {...register("email")}
                      placeholder="E-posta adresiniz"
                    />
                    {errors.email && (
                      <span className="field-error">
                        {errors.email.message}
                      </span>
                    )}
                  </div>
                  <div className="field">
                    <label htmlFor="contact-type">Organizasyon Türü</label>
                    <select id="contact-type" {...register("type")}>
                      <option value="">Seçiniz</option>
                      {kinds.map((k) => (
                        <option key={k}>{k}</option>
                      ))}
                    </select>
                    {errors.type && (
                      <span className="field-error">{errors.type.message}</span>
                    )}
                  </div>
                  <div className="field">
                    <label htmlFor="contact-date">Organizasyon Tarihi</label>
                    <input
                      id="contact-date"
                      type="date"
                      {...register("date")}
                    />
                    {errors.date && (
                      <span className="field-error">{errors.date.message}</span>
                    )}
                  </div>
                  <div className="field field-wide">
                    <label htmlFor="contact-guests">Davetli Sayısı</label>
                    <input
                      id="contact-guests"
                      type="number"
                      min="1"
                      {...register("guests")}
                      placeholder="Planladığınız kişi sayısı"
                    />
                    {errors.guests && (
                      <span className="field-error">
                        {errors.guests.message}
                      </span>
                    )}
                  </div>
                  <div className="field field-wide">
                    <label htmlFor="contact-note">Mesajınız</label>
                    <textarea
                      id="contact-note"
                      rows={4}
                      {...register("note")}
                      placeholder="Hayalinizdeki organizasyonu anlatın…"
                    />
                  </div>
                  <div className="field-wide">
                    <label className="consent">
                      <input type="checkbox" {...register("consent")} />
                      <span>KVKK bilgilendirmesini okudum ve onaylıyorum.</span>
                    </label>
                    <Privacy />
                    {errors["consent"] && (
                      <p className="field-error">{errors["consent"].message}</p>
                    )}
                  </div>
                  {submitError && (
                    <p className="field-error field-wide" role="alert">
                      {submitError}
                    </p>
                  )}
                  <Button
                    variant="royal"
                    type="submit"
                    className="field-wide"
                    disabled={saving}
                  >
                    {saving ? "GÖNDERİLİYOR…" : "TALEBİ GÖNDER"}{" "}
                    <ArrowUpRight />
                  </Button>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
type OfferData = {
  type: string;
  date: string;
  alternative: string;
  guests: string;
  concept: string;
  decoration: string;
  music: string;
  extras: string[];
  name: string;
  phone: string;
  email: string;
  note: string;
  consent: boolean;
};
const initial: OfferData = {
  type: "",
  date: "",
  alternative: "",
  guests: "",
  concept: "",
  decoration: "",
  music: "",
  extras: [],
  name: "",
  phone: "",
  email: "",
  note: "",
  consent: false,
};
export function OfferPage() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [reference, setReference] = useState("");
  const patch = (key: keyof OfferData, value: string | boolean | string[]) =>
    setData({ ...data, [key]: value });
  const submit = async () => {
    const schema =
      step === 0
        ? organizationSchema
        : step === 1
          ? preferencesSchema
          : contactSchema;
    const result = schema.safeParse(data);
    if (!result.success) {
      setErrors(
        Object.fromEntries(
          result.error.issues.map((e) => [String(e.path[0]), e.message]),
        ),
      );
      return;
    }
    setErrors({});
    setSubmitError("");
    if (step !== 2) {
      setStep(step + 1);
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, source: "offer-form" }),
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        reference?: string;
      } | null;
      if (!response.ok)
        throw new Error(payload?.error || "Talebiniz kaydedilemedi.");
      setReference(payload?.reference || "");
      setDone(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Talebiniz kaydedilemedi. Lütfen tekrar deneyin.",
      );
    } finally {
      setSaving(false);
    }
  };
  const field = (
    key: keyof OfferData,
    label: string,
    type = "text",
    options?: string[],
  ) => (
    <div className={`field ${key === "note" ? "field-wide" : ""}`} key={key}>
      <label htmlFor={`offer-${key}`}>{label}</label>
      {options ? (
        <select
          id={`offer-${key}`}
          value={String(data[key])}
          onChange={(e) => patch(key, e.target.value)}
        >
          <option value="">Seçiniz</option>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : key === "note" ? (
        <textarea
          id={`offer-${key}`}
          rows={3}
          value={data.note}
          onChange={(e) => patch(key, e.target.value)}
        />
      ) : (
        <input
          id={`offer-${key}`}
          type={type}
          min={type === "number" ? "1" : undefined}
          value={String(data[key])}
          onChange={(e) => patch(key, e.target.value)}
        />
      )}{" "}
      {errors[key] && <p className="field-error">{errors[key]}</p>}
    </div>
  );
  return (
    <SiteLayout>
      <section className="form-page">
        <div className="container-site form-layout">
          <div>
            <div className="eyebrow mb-5">SİZE ÖZEL BİR KUTLAMA</div>
            <h1>
              Her Güzel Hikâye,
              <br />
              <em>Bir Hayalle Başlar.</em>
            </h1>
            <p className="section-copy mt-6">
              Aklınızdaki günü, sevdiğiniz detayları ve beklentilerinizi
              paylaşın. Hayalinizdeki organizasyonu adım adım şekillendirelim.
            </p>
            <div className="mt-10 border-t border-border pt-7 flex flex-col gap-5">
              {[
                "Size ait bir konsept",
                "İncelikle düşünülen ayrıntılar",
                "Birlikte planlanan özel anlar",
              ].map((t) => (
                <div
                  key={t}
                  className="flex items-center gap-3 text-xs text-muted-foreground"
                >
                  <Check className="size-4 text-accent" />
                  {t}
                </div>
              ))}
            </div>
            <p className="form-notice mt-10">
              Formu tamamladığınızda teklif talebiniz işletmeye iletilir. Bu
              işlem kesin rezervasyon oluşturmaz.
            </p>
          </div>
          <div>
            {done ? (
              <div className="success-box">
                <CheckCircle2 className="mx-auto mb-6 size-12 text-forest" />
                <div className="eyebrow justify-center mb-5">
                  TALEBİNİZ ALINDI
                </div>
                <h2>Hayallerinizi Paylaştınız.</h2>
                <p className="mt-6 text-sm text-muted-foreground">
                  Teklif talebiniz başarıyla kaydedildi. Ekibimiz sizinle
                  paylaştığınız iletişim bilgileri üzerinden iletişime
                  geçecektir.
                </p>
                <div className="mt-6 text-xs text-muted-foreground">
                  {data.type} · {data.date} · {data.guests} davetli
                  {reference && ` · Talep No: ${reference}`}
                </div>
                <Button
                  variant="outline"
                  className="mt-8"
                  onClick={() => {
                    setDone(false);
                    setStep(0);
                    setData(initial);
                    setReference("");
                  }}
                >
                  Yeni Talep Oluştur
                </Button>
              </div>
            ) : (
              <>
                <h2 className="text-[35px]">Organizasyonunuzu Planlayalım</h2>
                <div className="form-progress">
                  {["Organizasyon", "Tercihler", "İletişim"].map((s, i) => (
                    <div
                      key={s}
                      className={`form-step ${i <= step ? "active" : ""}`}
                    >
                      <span className="block mb-1">0{i + 1}</span>
                      {s}
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void submit();
                  }}
                  noValidate
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <h3 className="text-2xl mb-6">
                        {
                          [
                            "Özel gününüzü tanıyalım",
                            "Hayalinizdeki atmosfer",
                            "Sizi tanıyalım",
                          ][step]
                        }
                      </h3>
                      <div className="form-fields">
                        {step === 0 && (
                          <>
                            {field("type", "Organizasyon Türü", "text", kinds)}
                            {field("date", "Organizasyon Tarihi", "date")}
                            {field(
                              "alternative",
                              "Alternatif Tarih (isteğe bağlı)",
                              "date",
                            )}
                            {field("guests", "Davetli Sayısı", "number")}
                          </>
                        )}
                        {step === 1 && (
                          <>
                            {field("concept", "Organizasyon Konsepti", "text", [
                              "Klasik ve zarif",
                              "Modern ve sade",
                              "Romantik",
                              "Birlikte belirleyelim",
                            ])}
                            {field("decoration", "Dekorasyon Tercihi", "text", [
                              "Beyaz çiçekler",
                              "Doğal ve yeşil",
                              "Kırmızı ve altın",
                              "Birlikte belirleyelim",
                            ])}
                            {field("music", "Müzik / Eğlence", "text", [
                              "Canlı müzik",
                              "DJ",
                              "Geleneksel müzik",
                              "Henüz karar vermedim",
                            ])}
                            <div className="field field-wide">
                              <label>Ek Hizmet Talepleri (isteğe bağlı)</label>
                              <div className="flex flex-wrap gap-5">
                                {[
                                  "Fotoğraf & video",
                                  "Özel karşılama",
                                  "Konsept danışmanlığı",
                                ].map((extra) => (
                                  <label className="consent" key={extra}>
                                    <input
                                      type="checkbox"
                                      checked={data.extras.includes(extra)}
                                      onChange={(e) =>
                                        patch(
                                          "extras",
                                          e.target.checked
                                            ? [...data.extras, extra]
                                            : data.extras.filter(
                                                (x) => x !== extra,
                                              ),
                                        )
                                      }
                                    />
                                    {extra}
                                  </label>
                                ))}
                              </div>
                            </div>
                          </>
                        )}
                        {step === 2 && (
                          <>
                            {field("name", "Ad Soyad")}
                            {field("phone", "Telefon", "tel")}
                            {field("email", "E-posta", "email")}
                            {field("note", "Ek Not (isteğe bağlı)")}
                            <div className="field-wide">
                              <label className="consent">
                                <input
                                  type="checkbox"
                                  checked={data.consent}
                                  onChange={(e) =>
                                    patch("consent", e.target.checked)
                                  }
                                />
                                KVKK bilgilendirmesini okudum ve onaylıyorum.
                              </label>
                              <Privacy />
                              {errors["consent"] && (
                                <p className="field-error">
                                  {errors["consent"]}
                                </p>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                  {submitError && (
                    <p className="field-error mt-5" role="alert">
                      {submitError}
                    </p>
                  )}
                  <div className="flex justify-between mt-9 border-t border-border pt-6">
                    <Button
                      variant="ghost"
                      type="button"
                      disabled={step === 0 || saving}
                      onClick={() => {
                        setStep(step - 1);
                        setErrors({});
                      }}
                    >
                      <ArrowLeft />
                      Geri
                    </Button>
                    <Button variant="royal" type="submit" disabled={saving}>
                      {step === 2
                        ? saving
                          ? "KAYDEDİLİYOR…"
                          : "TALEBİ GÖNDER"
                        : "DEVAM ET"}{" "}
                      <ArrowUpRight />
                    </Button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
