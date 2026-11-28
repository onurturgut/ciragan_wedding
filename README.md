# Çırağan Wedding & Events

Next.js App Router, TypeScript ve Tailwind CSS ile hazırlanmış Çırağan web uygulaması. Sunucu katmanı MongoDB içerik API'si ve Cloudflare R2 için imzalı görsel yükleme API'si içerir.

## Kurulum

```bash
npm install
copy .env.example .env.local
npm run dev
```

`.env.local` içindeki MongoDB ve R2 değerlerini gerçek servis bilgilerinizle doldurun. Gizli anahtarları `NEXT_PUBLIC_` değişkenlerine koymayın.

## Komutlar

```bash
npm run dev
npm run typecheck
npm run lint
npm run build
npm start
```

## Backend uçları

- `GET /api/health` — servis sağlık kontrolü
- `GET /api/content` — yayınlanmış MongoDB içerikleri
- `POST /api/content` — doğrulanmış içerik oluşturma temeli
- `POST /api/uploads/presign` — R2'ye doğrudan yükleme için 5 dakikalık imzalı URL

Yönetim ekranı mevcut proje kuralı gereği hâlâ oturumluk demo verisi kullanır. API uçları gerçek MongoDB/R2 bağlantısı için hazırdır; kimlik doğrulama eklenmeden yönetim ekranına bağlanmamalıdır.
