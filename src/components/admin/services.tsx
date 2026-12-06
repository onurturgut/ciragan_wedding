"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Plus, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AdminModal } from "./shared";
import type { CatalogService } from "@/lib/service-catalog";

export function ServicesManager() {
  const [items, setItems] = useState<CatalogService[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const load = useCallback(async () => {
    setLoading(true);
    const response = await fetch("/api/admin/services", { cache: "no-store" });
    const text = await response.text();
    const data = text ? JSON.parse(text) : [];
    if (!response.ok) {
      toast.error(data.error || "Hizmetler yüklenemedi.");
      setLoading(false);
      return;
    }
    setItems(data);
    setLoading(false);
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  async function update(id: string, changes: Partial<CatalogService>) {
    const response = await fetch(`/api/admin/services/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(changes),
    });
    const text = await response.text();
    const data = text ? JSON.parse(text) : {};
    if (!response.ok) {
      toast.error(data.error || "Hizmet güncellenemedi.");
      return;
    }
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...data } : item)),
    );
    toast.success("Hizmet güncellendi.");
  }
  return (
    <>
      <div className="admin-toolbar">
        <div>
          <h2 className="text-lg">Menü ve Hizmetler</h2>
          <p className="text-xs text-muted-foreground mt-1">
            İş oluşturma ve sözleşmede kullanılacak standart hizmet kataloğu.
          </p>
        </div>
        <Button variant="royal" onClick={() => setAdding(true)}>
          <Plus />
          Yeni Hizmet
        </Button>
      </div>
      {loading ? (
        <div className="empty-state">Hizmetler yükleniyor…</div>
      ) : (
        <div className="service-admin-list">
          <div className="service-admin-head">
            <span>Ürün / Hizmet Adı</span>
            <span>Ekleneceği Menü</span>
          </div>
          {items.map((item) => (
            <div key={item.id}>
              <div>
                <UtensilsCrossed />
                <strong>{item.name}</strong>
              </div>
              <MenuSelectionGroup
                menu1={item.menu1}
                menu2={item.menu2}
                ariaLabel={`${item.name} menü seçimi`}
                onChange={(menu, checked) =>
                  void update(item.id, { [menu]: checked })
                }
              />
            </div>
          ))}
        </div>
      )}
      <AddService
        open={adding}
        onClose={() => setAdding(false)}
        onCreated={(item) => {
          setItems((current) => [...current, item]);
          setAdding(false);
        }}
      />
    </>
  );
}
function MenuSelectionGroup({
  menu1,
  menu2,
  ariaLabel,
  onChange,
}: {
  menu1: boolean;
  menu2: boolean;
  ariaLabel: string;
  onChange: (menu: "menu1" | "menu2", checked: boolean) => void;
}) {
  return (
    <fieldset className="service-menu-radio" aria-label={ariaLabel}>
      {(["menu1", "menu2"] as const).map((option) => {
        const checked = option === "menu1" ? menu1 : menu2;
        const otherChecked = option === "menu1" ? menu2 : menu1;
        return (
          <label key={option}>
            <input
              type="checkbox"
              checked={checked}
              disabled={checked && !otherChecked}
              onChange={(event) => onChange(option, event.target.checked)}
            />
            <span className="service-radio-dot" aria-hidden="true" />
            <span>{option === "menu1" ? "Menü 1" : "Menü 2"}</span>
          </label>
        );
      })}
    </fieldset>
  );
}
function AddService({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (item: CatalogService) => void;
}) {
  const [name, setName] = useState("");
  const [menu1, setMenu1] = useState(true);
  const [menu2, setMenu2] = useState(false);
  const [saving, setSaving] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    const response = await fetch("/api/admin/services", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name,
        unitPrice: 0,
        menu1,
        menu2,
        active: true,
      }),
    });
    const text = await response.text();
    const data = text ? JSON.parse(text) : {};
    setSaving(false);
    if (!response.ok) {
      toast.error(data.error || "Hizmet eklenemedi.");
      return;
    }
    toast.success("Yeni hizmet eklendi.");
    onCreated(data);
  }
  return (
    <AdminModal open={open} onClose={onClose} title="Yeni Hizmet Ekle">
      <form className="job-form" onSubmit={submit}>
        <label className="field">
          <span>Hizmet Adı</span>
          <input
            className="admin-input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </label>
        <fieldset className="service-menu-choices">
          <legend>Ekleneceği Menü</legend>
          <MenuSelectionGroup
            menu1={menu1}
            menu2={menu2}
            ariaLabel="Yeni hizmetin ekleneceği menü"
            onChange={(menu, checked) =>
              menu === "menu1" ? setMenu1(checked) : setMenu2(checked)
            }
          />
          <p className="field-help mt-2">
            Hizmeti iki menüye birden ekleyebilirsiniz.
          </p>
        </fieldset>
        <Button
          variant="royal"
          type="submit"
          disabled={saving || name.trim().length < 2 || (!menu1 && !menu2)}
        >
          {saving ? "Ekleniyor…" : "Hizmeti Ekle"}
        </Button>
      </form>
    </AdminModal>
  );
}
