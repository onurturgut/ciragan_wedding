"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/data/demo-context";
import {
  galleryCategories,
  images,
  type GalleryItem,
  type ContentItem,
} from "@/data/mock";
import {
  AdminModal,
  AdminSearch,
  AdminField,
  LocalImage,
  DemoBadge,
} from "./shared";
const saved = () =>
  toast.success(
    "Değişiklikler bu demo oturumunda güncellendi. Kalıcı kayıt yapılmadı.",
  );
export function GalleryManager() {
  const { galleryItems, setGalleryItems } = useDemo();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Tümü");
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [remove, setRemove] = useState<string | null>(null);
  const [error, setError] = useState("");
  const patch = (value: Partial<GalleryItem>) => {
    if (editing) setEditing({ ...editing, ...value });
  };
  const save = () => {
    if (!editing) return;
    if (!editing.title.trim() || !editing.image) {
      setError("Başlık ve görsel gereklidir.");
      return;
    }
    setGalleryItems(
      galleryItems.some((x) => x.id === editing.id)
        ? galleryItems.map((x) => (x.id === editing.id ? editing : x))
        : [...galleryItems, editing],
    );
    setEditing(null);
    saved();
  };
  const move = (id: string, direction: number) => {
    const index = galleryItems.findIndex((x) => x.id === id);
    const next = index + direction;
    if (next < 0 || next >= galleryItems.length) return;
    const copy = [...galleryItems];
    const a = copy[index],
      b = copy[next];
    if (a && b) {
      copy[index] = b;
      copy[next] = a;
      setGalleryItems(copy);
    }
  };
  return (
    <>
      <div className="admin-toolbar">
        <AdminSearch value={search} onChange={setSearch} />
        <div className="flex gap-3">
          <select
            className="admin-input max-w-36"
            aria-label="Galeri kategori filtresi"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {galleryCategories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <Button
            onClick={() => {
              setError("");
              setEditing({
                id: crypto.randomUUID(),
                title: "",
                image: "",
                category: "Salon",
                published: true,
              });
            }}
          >
            <Plus />
            Fotoğraf Ekle
          </Button>
        </div>
      </div>
      <div className="admin-thumbnails">
        {galleryItems
          .filter(
            (x) =>
              x.title
                .toLocaleLowerCase("tr")
                .includes(search.toLocaleLowerCase("tr")) &&
              (category === "Tümü" || x.category === category),
          )
          .map((item) => (
            <article className="admin-thumb" key={item.id}>
              <img src={item.image} alt={item.alt?.trim() || item.title} />
              <div className="admin-thumb-content">
                <h3>{item.title}</h3>
                <p className="text-[10px] text-muted-foreground mt-2">
                  {item.category} · {item.published ? "Yayında" : "Taslak"}
                </p>
                <div className="flex gap-1 mt-3">
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Düzenle"
                    aria-label={`${item.title} düzenle`}
                    onClick={() => {
                      setError("");
                      setEditing(item);
                    }}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Sil"
                    aria-label={`${item.title} sil`}
                    onClick={() => setRemove(item.id)}
                  >
                    <Trash2 />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Yukarı taşı"
                    aria-label={`${item.title} yukarı taşı`}
                    onClick={() => move(item.id, -1)}
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Aşağı taşı"
                    aria-label={`${item.title} aşağı taşı`}
                    onClick={() => move(item.id, 1)}
                  >
                    <ArrowDown />
                  </Button>
                </div>
              </div>
            </article>
          ))}
      </div>
      {!galleryItems.some(
        (x) =>
          x.title
            .toLocaleLowerCase("tr")
            .includes(search.toLocaleLowerCase("tr")) &&
          (category === "Tümü" || x.category === category),
      ) && <div className="empty-state">Bu arama için görsel bulunamadı.</div>}
      <AdminModal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title="Galeri İçeriği"
      >
        {editing && (
          <div className="flex flex-col gap-5">
            <AdminField
              label="Başlık"
              value={editing.title}
              onChange={(title) => patch({ title })}
            />
            <AdminField
              label="Alternatif Metin"
              value={editing.alt ?? ""}
              onChange={(alt) => patch({ alt })}
              area
            />
            <label className="field">
              <span className="text-xs">Kategori</span>
              <select
                className="admin-input"
                value={editing.category}
                onChange={(e) => patch({ category: e.target.value })}
              >
                {galleryCategories.slice(1).map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <LocalImage onChange={(image) => patch({ image })} />
            {editing.image && (
              <img
                className="max-h-60 w-full object-cover"
                src={editing.image}
                alt="Seçilen görsel önizlemesi"
              />
            )}
            <label className="consent">
              <input
                type="checkbox"
                checked={editing.published}
                onChange={(e) => patch({ published: e.target.checked })}
              />
              Yayında
            </label>
            {error && <p className="field-error">{error}</p>}
            <Button onClick={save}>
              <Save />
              Demo Değişiklikleri Uygula
            </Button>
          </div>
        )}
      </AdminModal>
      <AdminModal
        open={remove !== null}
        onClose={() => setRemove(null)}
        title="Fotoğrafı silmek istiyor musunuz?"
      >
        <p className="text-sm text-muted-foreground">
          Yalnızca bu demo oturumundaki listeden kaldırılır.
        </p>
        <div className="flex justify-end gap-3 mt-7">
          <Button variant="outline" onClick={() => setRemove(null)}>
            Vazgeç
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              setGalleryItems(galleryItems.filter((x) => x.id !== remove));
              setRemove(null);
              saved();
            }}
          >
            Sil
          </Button>
        </div>
      </AdminModal>
    </>
  );
}
export function ContentManager({ kind }: { kind: "org" | "blog" }) {
  const { orgItems, setOrgItems, blogItems, setBlogItems } = useDemo();
  const items = kind === "org" ? orgItems : blogItems;
  const setItems = kind === "org" ? setOrgItems : setBlogItems;
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Tümü");
  const [editing, setEditing] = useState<ContentItem | null>(null);
  const [remove, setRemove] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);
  const [seo, setSeo] = useState({ title: "", description: "" });
  const [error, setError] = useState("");
  const update = (patch: Partial<ContentItem>) => {
    if (editing) setEditing({ ...editing, ...patch });
  };
  const save = () => {
    if (!editing) return;
    if (
      !editing.title.trim() ||
      !editing.slug.trim() ||
      !editing.description.trim()
    ) {
      setError("Başlık, slug ve açıklama gereklidir.");
      return;
    }
    if (items.some((x) => x.slug === editing.slug && x.id !== editing.id)) {
      setError("Bu slug başka bir içerikte kullanılıyor.");
      return;
    }
    setItems(
      items.some((x) => x.id === editing.id)
        ? items.map((x) => (x.id === editing.id ? editing : x))
        : [...items, editing],
    );
    setEditing(null);
    saved();
  };
  const filtered = items.filter(
    (x) =>
      x.title
        .toLocaleLowerCase("tr")
        .includes(search.toLocaleLowerCase("tr")) &&
      (status === "Tümü" || x.published === (status === "Yayında")),
  );
  return (
    <>
      <div className="admin-toolbar">
        <AdminSearch value={search} onChange={setSearch} />
        <div className="flex gap-3">
          <select
            className="admin-input max-w-32"
            aria-label="Yayın durumu filtresi"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option>Tümü</option>
            <option>Yayında</option>
            <option>Taslak</option>
          </select>
          <Button
            onClick={() => {
              setError("");
              setPreview(false);
              setEditing({
                id: crypto.randomUUID(),
                title: "",
                slug: "",
                description: "",
                image: images.ceremony,
                category: kind === "org" ? "Organizasyon" : "İlham",
                published: false,
                content: "",
                services: [],
                date: "19 Kasım 2026",
              });
            }}
          >
            <Plus />
            {kind === "org" ? "Organizasyon Ekle" : "Yazı Ekle"}
          </Button>
        </div>
      </div>
      <div className="admin-thumbnails">
        {filtered.map((item) => (
          <article key={item.id} className="admin-thumb">
            <img src={item.image} alt={item.title} />
            <div className="admin-thumb-content">
              <h3>{item.title}</h3>
              <p className="text-[10px] text-muted-foreground mt-2">
                {item.category} · {item.published ? "Yayında" : "Taslak"}
              </p>
              <div className="flex gap-2 mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditing(item);
                    setPreview(false);
                    setError("");
                    setSeo({
                      title: item.title,
                      description: item.description,
                    });
                  }}
                >
                  <Pencil />
                  Düzenle
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`${item.title} sil`}
                  title="Sil"
                  onClick={() => setRemove(item.id)}
                >
                  <Trash2 />
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {filtered.length === 0 && (
        <div className="empty-state">Bu aramaya uygun içerik bulunamadı.</div>
      )}
      <AdminModal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={kind === "org" ? "Organizasyon Düzenle" : "Blog Editörü"}
      >
        {editing && (
          <>
            {preview ? (
              <>
                <DemoBadge />
                <img
                  src={editing.image}
                  className="w-full h-60 object-cover mt-5"
                  alt={editing.title}
                />
                <h3 className="text-4xl my-6">{editing.title}</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {editing.content || editing.description}
                </p>
                <Button
                  className="mt-7"
                  variant="outline"
                  onClick={() => setPreview(false)}
                >
                  Editöre Dön
                </Button>
              </>
            ) : (
              <div className="form-fields">
                <AdminField
                  label="Başlık"
                  value={editing.title}
                  onChange={(title) => update({ title })}
                />
                <AdminField
                  label="Slug"
                  value={editing.slug}
                  onChange={(slug) =>
                    update({
                      slug: slug.toLocaleLowerCase("tr").replace(/\s+/g, "-"),
                    })
                  }
                />
                <AdminField
                  label="Kategori"
                  value={editing.category}
                  onChange={(category) => update({ category })}
                />
                <label className="field">
                  <span className="text-xs">Yayın Durumu</span>
                  <select
                    className="admin-input"
                    value={editing.published ? "Yayında" : "Taslak"}
                    onChange={(e) =>
                      update({ published: e.target.value === "Yayında" })
                    }
                  >
                    <option>Yayında</option>
                    <option>Taslak</option>
                  </select>
                </label>
                <div className="field-wide">
                  <LocalImage onChange={(image) => update({ image })} />
                </div>
                <div className="field-wide">
                  <AdminField
                    label="Kısa Açıklama / Özet"
                    value={editing.description}
                    onChange={(description) => update({ description })}
                    area
                  />
                </div>
                <div className="field-wide">
                  <AdminField
                    label="İçerik"
                    value={editing.content}
                    onChange={(content) => update({ content })}
                    area
                  />
                </div>
                {kind === "org" ? (
                  <div className="field-wide">
                    <AdminField
                      label="Hizmetler (her satıra bir hizmet)"
                      value={editing.services.join("\n")}
                      onChange={(services) =>
                        update({ services: services.split("\n") })
                      }
                      area
                    />
                    <p className="photo-note mt-3">
                      Galeri bölümünde yayınlanan örnek görseller bu
                      organizasyonda önizlenir.
                    </p>
                  </div>
                ) : (
                  <>
                    <AdminField
                      label="SEO Başlığı"
                      value={seo.title}
                      onChange={(title) => setSeo({ ...seo, title })}
                    />
                    <AdminField
                      label="Meta Açıklaması"
                      value={seo.description}
                      onChange={(description) =>
                        setSeo({ ...seo, description })
                      }
                    />
                  </>
                )}
                {error && <p className="field-error field-wide">{error}</p>}
                <div className="field-wide flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setPreview(true)}>
                    <Eye />
                    Önizleme
                  </Button>
                  <Button onClick={save}>
                    <Save />
                    Demo Uygula
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </AdminModal>
      <AdminModal
        open={remove !== null}
        onClose={() => setRemove(null)}
        title="İçeriği kaldır"
      >
        <p className="text-sm text-muted-foreground">
          İçerik yalnızca demo oturumundan kaldırılacak.
        </p>
        <div className="flex justify-end gap-3 mt-7">
          <Button variant="outline" onClick={() => setRemove(null)}>
            Vazgeç
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              setItems(items.filter((x) => x.id !== remove));
              setRemove(null);
              saved();
            }}
          >
            Sil
          </Button>
        </div>
      </AdminModal>
    </>
  );
}
export function HomeManager() {
  const {
    home,
    setHome,
    featureItems,
    setFeatureItems,
    galleryItems,
    setGalleryItems,
  } = useDemo();
  const [draft, setDraft] = useState(home);
  const [features, setFeatures] = useState(featureItems.join("\n"));
  const [preview, setPreview] = useState(false);
  const fields: [keyof typeof home, string][] = [
    ["title", "Ana Başlık"],
    ["subtitle", "İkinci Satır"],
    ["description", "Hero Açıklaması"],
    ["cta", "İlk Buton Metni"],
    ["secondCta", "İkinci Buton Metni"],
    ["aboutTitle", "Hakkımızda Başlığı"],
    ["about", "Hakkımızda Önizleme Metni"],
    ["ctaTitle", "Teklif Alanı Başlığı"],
  ];
  return (
    <>
      <div className="admin-panel">
        <div className="form-fields">
          {fields.map(([key, label]) => (
            <AdminField
              key={key}
              label={label}
              value={draft[key]}
              area={key === "description" || key === "about"}
              onChange={(value) => setDraft({ ...draft, [key]: value })}
            />
          ))}
          <div className="field-wide">
            <LocalImage onChange={(image) => setDraft({ ...draft, image })} />
          </div>
          <div className="field-wide">
            <AdminField
              label="Salon Özellikleri (her satıra bir özellik)"
              value={features}
              onChange={setFeatures}
              area
            />
          </div>
          <div className="field-wide">
            <p className="text-xs mb-3">Ana sayfa galeri seçimi</p>
            <div className="flex gap-3 flex-wrap">
              {galleryItems.slice(0, 6).map((item) => (
                <label className="consent" key={item.id}>
                  <input
                    type="checkbox"
                    checked={item.published}
                    onChange={(e) =>
                      setGalleryItems(
                        galleryItems.map((x) =>
                          x.id === item.id
                            ? { ...x, published: e.target.checked }
                            : x,
                        ),
                      )
                    }
                  />
                  {item.title}
                </label>
              ))}
            </div>
          </div>
          <div className="field-wide flex justify-end gap-3">
            <Button variant="outline" onClick={() => setPreview(true)}>
              <Eye />
              Önizleme
            </Button>
            <Button
              onClick={() => {
                setHome(draft);
                setFeatureItems(features.split("\n").filter(Boolean));
                saved();
              }}
            >
              <Save />
              Demo Değişiklikleri Uygula
            </Button>
          </div>
        </div>
      </div>
      <AdminModal
        open={preview}
        onClose={() => setPreview(false)}
        title="Ana Sayfa Önizlemesi"
      >
        <img
          src={draft.image}
          className="w-full h-64 object-cover"
          alt="Ana sayfa örnek görseli"
        />
        <h3 className="text-4xl mt-6">
          {draft.title} <em>{draft.subtitle}</em>
        </h3>
        <p className="text-sm text-muted-foreground mt-5">
          {draft.description}
        </p>
        <p className="mt-5 text-xs text-accent">
          {draft.cta} · {draft.secondCta}
        </p>
      </AdminModal>
    </>
  );
}
export function SettingsManager() {
  const { settings, setSettings } = useDemo();
  const [draft, setDraft] = useState(settings);
  const [savingSettings, setSavingSettings] = useState(false);
  useEffect(() => setDraft(settings), [settings]);
  const saveSettings = async () => {
    setSavingSettings(true);
    try {
      const response = await fetch("/api/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok)
        throw new Error(payload?.error || "Ayarlar kaydedilemedi.");
      setSettings(payload);
      toast.success("Site ayarları kalıcı olarak kaydedildi.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Ayarlar kaydedilemedi.",
      );
    } finally {
      setSavingSettings(false);
    }
  };
  const labels: Record<keyof typeof settings, string> = {
    siteName: "Site Adı",
    logo: "Logo Metni",
    phone: "Telefon",
    whatsapp: "WhatsApp",
    email: "E-posta",
    address: "Adres",
    hours: "Çalışma Saatleri",
    instagram: "Instagram Bağlantısı",
    facebook: "Facebook Bağlantısı",
    seoTitle: "SEO Varsayılan Başlığı",
    seoDescription: "SEO Açıklaması",
    footer: "Footer Tanıtımı",
  };
  return (
    <div className="admin-panel">
      <div className="form-notice mb-6">
        İletişim bilgilerini işletme tarafından doğrulandıktan sonra doldurun.
        E-posta alanını boş bırakabilirsiniz; doldurulana kadar sitede
        gösterilmez.
      </div>
      <div className="form-fields">
        {(Object.keys(labels) as (keyof typeof settings)[]).map((key) => (
          <AdminField
            key={key}
            label={labels[key]}
            value={draft[key]}
            area={
              key === "footer" || key === "seoDescription" || key === "address"
            }
            onChange={(value) => setDraft({ ...draft, [key]: value })}
          />
        ))}
        <div className="field-wide flex justify-end">
          <Button onClick={() => void saveSettings()} disabled={savingSettings}>
            <Save />
            {savingSettings ? "Kaydediliyor…" : "Ayarları Kaydet"}
          </Button>
        </div>
      </div>
    </div>
  );
}
