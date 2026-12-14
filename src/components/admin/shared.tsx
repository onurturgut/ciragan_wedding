"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useState, type ReactNode } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
export function AdminModal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="admin-modal-overlay" />
        <Dialog.Content className="admin-modal">
          <div className="flex justify-between items-center gap-4 mb-6">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close asChild>
              <Button size="icon" variant="ghost" aria-label="Pencereyi kapat">
                <X />
              </Button>
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">
            Yönetim paneli düzenleme penceresi.
          </Dialog.Description>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function AdminSearch({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="admin-search">
      <Search />
      <input
        aria-label="Ara"
        className="admin-input"
        placeholder="İsim veya içerik ara…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
export function DemoBadge() {
  return <span className="demo-badge">DEMO VERİ</span>;
}
export function AdminField({
  label,
  value,
  onChange,
  area = false,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  area?: boolean;
  type?: string;
}) {
  return (
    <label className="field">
      <span className="text-xs">{label}</span>
      {area ? (
        <textarea
          className="admin-input"
          rows={4}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          className="admin-input"
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </label>
  );
}
export function LocalImage({ onChange }: { onChange: (url: string) => void }) {
  const [uploading, setUploading] = useState(false);
  return (
    <label className="field">
      <span className="text-xs">
        Görsel seç {uploading ? "· Yükleniyor…" : "· R2 medyaya yüklenir"}
      </span>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="admin-input"
        disabled={uploading}
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          setUploading(true);
          try {
            const init = await fetch("/api/uploads/presign", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                fileName: file.name,
                contentType: file.type,
                size: file.size,
              }),
            });
            const payload = await init.json().catch(() => null);
            if (!init.ok)
              throw new Error(
                payload?.error || "Görsel yükleme başlatılamadı.",
              );
            const sent = await fetch(payload.uploadUrl, {
              method: "PUT",
              headers: { "content-type": file.type },
              body: file,
            });
            if (!sent.ok) throw new Error("Görsel R2 alanına yüklenemedi.");
            onChange(payload.publicUrl);
            toast.success("Görsel medyaya yüklendi.");
          } catch (error) {
            toast.error(
              error instanceof Error ? error.message : "Görsel yüklenemedi.",
            );
          } finally {
            setUploading(false);
            e.target.value = "";
          }
        }}
      />
    </label>
  );
}
