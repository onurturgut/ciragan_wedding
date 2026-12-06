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

Site içeriği editörleri oturumluk demo verisi kullanır. İşletme operasyonları ise aşağıdaki güvenli ve kalıcı modülde ayrı tutulur.

## İşletme operasyonları

`/admin` içindeki İşler alanı gerçek MongoDB verisi kullanır. İş kayıtları, tarih-saat çakışma kontrolü, hizmet kalemleri, tahsilat hareketleri, özel R2 belge yüklemeleri ve sürümlü sözleşme PDF üretimi yönetici oturumuyla korunur. Site içerik editörleri ayrı olarak oturumluk demo davranışını sürdürür.

Yönetici erişimi için `.env.local` dosyasına `ADMIN_PASSWORD` ve en az 32 karakterlik rastgele `ADMIN_SESSION_SECRET` değerleri eklenmelidir. Yönetici parolası için zorunlu bir minimum uzunluk yoktur. Gerçek değerleri kaynak koduna veya repoya eklemeyin.
