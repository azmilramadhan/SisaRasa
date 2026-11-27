# SPEC.md — SisaRasa (Techcomfest 2027 Web Application)

> **Instruksi untuk AI Coding Agent (Cursor / Google Antigravity):**
> Baca seluruh dokumen spesifikasi ini sebelum menghasilkan atau mengubah kode. Jaga agar logika bisnis matematis tetap terpisah di dalam folder `src/lib/engine/` sehingga setiap angka rekomendasi bersifat deterministik, transparan, dan mudah dipertanggungjawabkan saat sesi verifikasi kode juri. Dilarang menggunakan *template* UI pihak ketiga yang kaku; bangun seluruh komponen antarmuka secara modular menggunakan Tailwind CSS dan Lucide Icons.

---

## 1. Ringkasan Proyek & Kepatuhan Lomba

* **Nama Aplikasi:** SisaRasa — *AI-Assisted Daily Food Production Planner & Margin-Rescue Platform*
* **Kompetisi:** Web Application Competition — Techcomfest 2027
* **Sub-Tema:** Sub-Tema 2 — *Economy & Digital Empowerment (UMKM/Ekonomi Kreatif)* (SDG 8: *Decent Work and Economic Growth*)
* **Masalah Inti:** Pelaku UMKM kuliner mikro sering merugi akibat salah memprediksi porsi produksi harian (bahan baku terbuang saat sepi atau kehilangan pembeli saat kehabisan stok) serta belum memiliki strategi cepat untuk menyelamatkan sisa stok sebelum kedaluwarsa.
* **Arsitektur Solusi (4 Pilar Utama):**
  1. **01 — PREDICT:** Perencanaan produksi esok hari berbasis *Weighted Moving Average* (WMA) dengan kalibrasi 3 hari awal (*Cold-Start*) dan panel transparansi *"Bedah Hitungan"*.
  2. **02 — PREVENT:** Deteksi dini risiko sisa stok berbasis masa ketahanan produk (*shelf-life*) dan pemantauan progres titik impas (*Break-Even Point* / BEP) harian.
  3. **03 — RESCUE:** Mesin pembuat paket *bundling* anti-rugi (harga terkunci di atas total HPP) yang terhubung ke generator poster PNG instan (`html-to-image`) dan teks *broadcast* WhatsApp siap salin.
  4. **04 — PROVE:** Dasbor bukti dampak finansial (total rupiah terselamatkan, porsi/kg limbah dicegah, dan tingkat keberhasilan kampanye *rescue*).

---

## 2. Tech Stack & Sistem Desain

### 2.1 Tech Stack
* **Framework Utama:** Next.js 15+ (App Router, Fullstack TypeScript)
* **Styling & UI:** Tailwind CSS + `lucide-react`
* **Visualisasi Grafik:** `recharts`
* **Generator Poster Instan:** `html-to-image` (render komponen React menjadi file `.png` langsung di browser tanpa beban server)
* **Database & Auth:** Supabase (PostgreSQL + Row Level Security)
* **Hybrid AI Engine:** Google Gemini API (`gemini-2.5-flash` Free Tier) + *Local Smart Template Engine* (fallback otomatis jika API timeout $>3\text{ detik}$ atau kuota habis)
* **Deployment:** Vercel (Single Repository / Monorepo-ready)

### 2.2 Token Sistem Desain (Wajib Konsisten)
* **Palet Warna:**
  * Latar Utama (*Warm Off-White*): `#FAF9F6`
  * Permukaan Kartu (*Crisp White*): `#FFFFFF` dengan garis tepi `1px solid #E5E7EB`
  * Aksen Utama (*Deep Forest Emerald* — Profit, Aman, Aksi Utama): `#0F5132` (Hover: `#0B3D26`)
  * Aksen Sekunder (*Warm Terracotta* — Urgensi, Risiko Kritis, Pemicu Rescue): `#D95D39` (Hover: `#B84A29`)
  * Status Waspada (*Warm Amber*): `#D97706`
  * Teks Utama: `#111827` | Teks Sekunder: `#6B7280`
* **Tipografi:** `Plus Jakarta Sans` (Google Fonts) dengan kelas `tabular-nums` pada seluruh nominal Rupiah (`Rp`) dan penghitung porsi.
* **Prinsip UX:**
  * **1-Click Demo Access:** Halaman utama wajib menyediakan tombol **"Coba Mode Demo UMKM (Kedai Kopi & Roti Senja)"** yang langsung memuat data realistis tanpa terhalang form pendaftaran, sehingga juri dapat langsung menguji seluruh fitur dalam hitungan detik.
  * **Tutup Buku 30 Detik:** Input produksi dan sisa stok menggunakan tombol sentuh besar (`-1`, `+1`, `+5`, dan `Laku Semua (0)`), bukan *input text* kecil.

---

## 3. Struktur Folder Proyek

```text
sisarasa/
├── src/
│   ├── app/
│   │   ├── layout.tsx                  # Root layout, font Plus Jakarta Sans, Navbar
│   │   ├── page.tsx                    # Layar 1: Command Center (Predict & Prevent)
│   │   ├── impact/
│   │   │   └── page.tsx                # Layar 3: Impact Dashboard (Prove)
│   │   └── api/
│   │       └── rescue/
│   │           └── generate/
│   │               └── route.ts        # Endpoint Hybrid AI (Gemini + Fallback Lokal)
│   ├── components/
│   │   ├── Navbar.tsx                  # Navigasi atas, pemilih toko, tombol Tutup Buku
│   │   ├── BepSummaryCards.tsx         # 3 kartu KPI (BEP Harian, Risiko Kritis, Margin Diselamatkan)
│   │   ├── MenuRiskCard.tsx            # Kartu status menu (Aman/Waspada/Kritis) + tombol Rescue
│   │   ├── ExplainabilityDrawer.tsx    # Panel "Bedah Hitungan" rekomendasi produksi esok
│   │   ├── QuickTapModal.tsx           # Layar 2A: Input Kilat Tutup Buku 30 Detik
│   │   ├── RescueModal.tsx             # Layar 2B: Generator Bundle + Live Poster + Salin WA
│   │   ├── RescuePosterCanvas.tsx      # Kanvas poster 1:1 (dirender ke PNG via html-to-image)
│   │   └── ImpactChart.tsx             # Grafik perbandingan Potensi Rugi vs Margin Diselamatkan
│   ├── lib/
│   │   ├── engine/
│   │   │   ├── wmaPredictor.ts         # Rumus WMA + Cold-Start Hari 1-3 + Opt-In Cuaca/Weekend
│   │   │   ├── bepAndRisk.ts           # Perhitungan BEP Harian & Skor Risiko Sisa (Shelf-life)
│   │   │   └── rescueBundler.ts        # Algoritma pemasangan bundle & kunci batas bawah HPP
│   │   ├── ai/
│   │   │   ├── geminiRescue.ts         # Integrasi Google Gemini API dengan batas waktu 3 detik
│   │   │   └── fallbackTemplates.ts    # Template copywriting WA lokal (anti-gagal saat offline)
│   │   ├── supabase/
│   │   │   ├── client.ts               # Browser Supabase client
│   │   │   ├── server.ts               # Server Supabase client
│   │   │   └── mockDemoData.ts         # Data simulasi UMKM riil (fallback jika env belum diisi)
│   │   └── utils/
│   │       └── formatters.ts           # Format mata uang Rp, tanggal Indonesia, ekspor PNG
├── supabase/
│   ├── schema.sql                      # DDL 5 tabel utama + indeks + kebijakan RLS
│   └── seed.sql                        # Data awal 6 menu UMKM & riwayat 7 hari terakhir
├── SPEC.md                             # Dokumen spesifikasi teknis ini
└── package.json
```

---

## 4. Skema 5 Tabel Database Supabase (`supabase/schema.sql`)

Gunakan skema 5 tabel relasional berikut di PostgreSQL Supabase:

```sql
-- Ekstensi UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Tabel Profil Toko UMKM
CREATE TABLE stores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  store_name TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  operational_close_hour INT NOT NULL DEFAULT 21, -- Jam tutup toko (format 24 jam, misal 21 = 21:00)
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel Daftar Menu & Parameter Ekonomi
CREATE TABLE menus (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL, -- 'Makanan Berat' | 'Kudapan' | 'Minuman'
  hpp INT NOT NULL CHECK (hpp > 0), -- Modal bahan baku per porsi (Rp)
  selling_price INT NOT NULL CHECK (selling_price > hpp), -- Harga jual normal (Rp)
  shelf_life_hours INT NOT NULL DEFAULT 8, -- Ketahanan produk dalam jam
  weather_sensitivity TEXT NOT NULL DEFAULT 'none' CHECK (weather_sensitivity IN ('none', 'hot', 'rainy')),
  weekend_boost_pct INT NOT NULL DEFAULT 15, -- Persentase kenaikan akhir pekan (opt-in)
  initial_target_qty INT NOT NULL DEFAULT 20, -- Basis target hari 1-3 (Cold-Start)
  weight_grams INT NOT NULL DEFAULT 150, -- Estimasi berat per porsi untuk hitung kg limbah dicegah
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabel Catatan Produksi & Penjualan Harian (Batch)
CREATE TABLE daily_batches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  menu_id UUID NOT NULL REFERENCES menus(id) ON DELETE CASCADE,
  batch_date DATE NOT NULL DEFAULT CURRENT_DATE,
  produced_qty INT NOT NULL CHECK (produced_qty >= 0),
  sold_qty INT NOT NULL DEFAULT 0 CHECK (sold_qty >= 0),
  remaining_qty INT NOT NULL DEFAULT 0 CHECK (remaining_qty >= 0),
  produced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  closed_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed')),
  UNIQUE (menu_id, batch_date)
);

-- 4. Tabel Kampanye Penyelamatan Stok (Rescue Mode)
CREATE TABLE rescue_campaigns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  bundle_title TEXT NOT NULL,
  items_json JSONB NOT NULL, -- Array [{ menu_id, name, qty, hpp, normal_price }]
  total_hpp INT NOT NULL,
  normal_price INT NOT NULL,
  rescue_price INT NOT NULL CHECK (rescue_price >= total_hpp), -- Kunci harga tidak pernah di bawah HPP
  target_bundles INT NOT NULL CHECK (target_bundles > 0),
  sold_bundles INT NOT NULL DEFAULT 0 CHECK (sold_bundles >= 0),
  promo_copy_wa TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Tabel Log Dampak Penyelamatan Margin & Pangan
CREATE TABLE impact_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES rescue_campaigns(id) ON DELETE SET NULL,
  log_date DATE NOT NULL DEFAULT CURRENT_DATE,
  portions_saved INT NOT NULL DEFAULT 0,
  food_weight_kg NUMERIC(6, 2) NOT NULL DEFAULT 0,
  money_saved_rp INT NOT NULL DEFAULT 0, -- Selisih HPP yang berhasil diselamatkan dari kerugian total
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Aktifkan RLS & Kebijakan Akses Publik untuk Data Demo
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE rescue_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE impact_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Akses penuh data demo dan pemilik" ON stores FOR ALL USING (is_demo = TRUE OR auth.uid() = user_id);
CREATE POLICY "Akses menu toko" ON menus FOR ALL USING (TRUE);
CREATE POLICY "Akses batch harian" ON daily_batches FOR ALL USING (TRUE);
CREATE POLICY "Akses kampanye rescue" ON rescue_campaigns FOR ALL USING (TRUE);
CREATE POLICY "Akses log dampak" ON impact_logs FOR ALL USING (TRUE);
```

---

## 5. Spesifikasi Logika & Rumus Matematis (`src/lib/engine/`)

Seluruh fungsi berikut wajib ditulis menggunakan TypeScript murni tanpa *black-box* agar hasil perhitungannya dapat diaudit langsung di layar.

### 5.1 Prediksi Produksi Esok Hari (`wmaPredictor.ts`)

1. **Mode Cold-Start (Data Historis $< 3\text{ hari}$):**
   Jika jumlah catatan `daily_batches` berstatus `'closed'` untuk menu tersebut kurang dari 3 hari, sistem menggunakan `initial_target_qty` sebagai basis awal agar pemilik usaha baru tetap mendapat panduan batas aman modal.
2. **Mode Weighted Moving Average (Data Historis $\ge 3\text{ hari}$):**
   Ambil 3 hari penjualan terakhir yang telah ditutup: $D_{-3}$ (3 hari lalu), $D_{-2}$ (2 hari lalu), dan $D_{-1}$ (kemarin/terbaru).
   $$\text{Base WMA} = (D_{-3} \times 0{,}20) + (D_{-2} \times 0{,}30) + (D_{-1} \times 0{,}50)$$
3. **Penyesuaian Konteks (Opt-In) & Sisa Layak Simpan:**
   * **Faktor Akhir Pekan:** Jika esok adalah Jumat/Sabtu/Minggu, tambahkan $+\text{weekend\_boost\_pct}\%$ dari $\text{Base WMA}$.
   * **Faktor Cuaca (Opt-In):** Jika `weather_sensitivity !== 'none'` dan cocok dengan kondisi cuaca esok hari (`'hot'` atau `'rainy'`), tambahkan $+10\%$. Jika bertolak belakang, kurangi $-10\%$. Jika `'none'`, faktor cuaca $= 0\%$.
   * **Pengurangan Sisa Layak Simpan:** Jika hari ini masih ada `remaining_qty > 0` dan `shelf_life_hours >= 24`, kurangkan sisa tersebut dari target produksi esok hari.
4. **Output Wajib (Untuk `ExplainabilityDrawer.tsx`):**
   Fungsi harus mengembalikan objek terstruktur berisi `recommendedQty` dan array `breakdown` (label faktor + nilai +/- porsi).

### 5.2 BEP Harian & Deteksi Risiko Sisa (`bepAndRisk.ts`)

1. **Perhitungan Titik Impas (*Break-Even Point* / BEP) Harian:**
   $$\text{Total Modal Hari Ini} = \sum_{i=1}^{n} (\text{produced\_qty}_i \times \text{hpp}_i)$$
   $$\text{Pendapatan Berjalan} = \sum_{i=1}^{n} (\text{sold\_qty}_i \times \text{selling\_price}_i)$$
   $$\text{Persentase BEP} = \min\left(100, \left\lfloor \frac{\text{Pendapatan Berjalan}}{\text{Total Modal Hari Ini}} \times 100 \right\rfloor\right)$$
2. **Klasifikasi Risiko Limbah (*Waste-Risk Indicator*):**
   Hitung `remainingRatio = remaining_qty / produced_qty` dan `hoursUntilClose = operational_close_hour - currentHour`:
   * **Kritis (`'critical'`):** `remaining_qty > 0` DAN (`hoursUntilClose <= 3` ATAU (`shelf_life_hours <= 12` DAN `remainingRatio > 0.35`)).
   * **Waspada (`'warning'`):** `remaining_qty > 0` DAN (`hoursUntilClose <= 6` ATAU `remainingRatio > 0.50`).
   * **Aman (`'safe'`):** Kondisi lainnya (termasuk jika `remaining_qty === 0`).

### 5.3 Algoritma Bundling Anti-Rugi (`rescueBundler.ts`)

Ketika pengguna menekan tombol **"Aktifkan Rescue"** pada menu berstatus `Kritis`:
1. **Pemasangan Paket (*Smart Pairing*):**
   * Ambil **2 hingga 3 porsi** dari menu berstatus `Kritis` (sebagai item utama yang harus diselamatkan).
   * Pasangkan dengan **1 porsi** menu pendamping yang memiliki selisih margin tertinggi ($\text{selling\_price} - \text{hpp}$) dan stoknya masih tersedia (misal minuman atau pendamping populer).
2. **Penguncian Batas Harga Aman (*Margin-Safe Lock*):**
   $$\text{Total HPP Paket} = \sum (\text{qty}_k \times \text{hpp}_k)$$
   $$\text{Harga Normal Paket} = \sum (\text{qty}_k \times \text{selling\_price}_k)$$
   $$\text{Batas Bawah Aman} = \lceil \text{Total HPP Paket} \times 1{,}15 \rceil$$
   $$\text{Harga Rescue Rekomendasi} = \max\left(\text{Batas Bawah Aman},\ \lfloor \text{Harga Normal Paket} \times 0{,}70 \rfloor\right)$$
   *Jaminan Logika:* Harga paket *Rescue* selalu lebih murah dari harga normal untuk menarik pembeli, namun **tidak pernah berada di bawah total modal bahan baku (HPP)**.

---

## 6. Spesifikasi Hybrid AI Rescue Engine (`src/app/api/rescue/generate/route.ts`)

1. **Alur Eksekusi API:**
   * Menerima payload JSON: `{ storeName, bundleItems, normalPrice, rescuePrice, targetBundles, hoursLeft }`.
   * Memanggil Google Gemini API (`gemini-2.5-flash`) dengan batasan waktu keras **`AbortSignal.timeout(3000)`** (3 detik) untuk menghasilkan JSON terstruktur:
     ```json
     {
       "bundleTitle": "Paket Tebus Senja: 3 Risoles Mayo + 1 Es Kopi Susu",
       "urgencyTagline": "FLASH RESCUE 2 JAM TERAKHIR",
       "whatsappCopy": "Teks promosi ramah, persuasif, siap broadcast ke grup WA..."
     }
     ```
2. **Fallback Lokal Otomatis (`fallbackTemplates.ts`):**
   * Jika `GEMINI_API_KEY` belum diatur, kuota habis, atau respons melebihi 3 detik, blok `catch` langsung mengembalikan teks promosi dari 5 variasi template lokal berbahasa Indonesia yang mengisi nama menu, harga normal, harga rescue, dan sisa kuota paket secara dinamis. Aplikasi **tidak boleh menampilkan error** kepada pengguna.

---

## 7. Urutan Eksekusi Bertahap (Instruksi Prompt ke AI Agent)

Jalankan pembangunan aplikasi secara bertahap dengan memerintahkan AI Agent mengeksekusi fase berikut satu per satu:

1. **Fase 1 (Pondasi & Data Demo):** Inisialisasi proyek Next.js + Tailwind CSS + Lucide Icons, terapkan palet warna `#FAF9F6`, `#0F5132`, `#D95D39`, serta buat `mockDemoData.ts` berisi data realistis UMKM *"Kedai Kopi & Roti Senja"* (6 menu lengkap dengan HPP, harga jual, masa simpan, dan riwayat 7 hari).
2. **Fase 2 (Mesin Matematis):** Implementasikan `wmaPredictor.ts`, `bepAndRisk.ts`, dan `rescueBundler.ts` sesuai rumus pada Bagian 5.
3. **Fase 3 (Command Center & Explainability):** Bangun halaman utama `src/app/page.tsx` yang menampilkan `Navbar`, `BepSummaryCards`, `MenuRiskCard`, dan `ExplainabilityDrawer` (*Bedah Hitungan*).
4. **Fase 4 (Tutup Buku 30 Detik & Rescue Poster):** Bangun `QuickTapModal.tsx` (tombol `-1`, `+1`, `+5`, `Laku Semua`), `RescueModal.tsx`, `RescuePosterCanvas.tsx` (unduh PNG instan via `html-to-image`), dan endpoint `/api/rescue/generate`.
5. **Fase 5 (Impact Dashboard & Integrasi Supabase):** Bangun halaman `src/app/impact/page.tsx` dengan grafik `Recharts`, sambungkan klien Supabase (`schema.sql`), dan lakukan uji coba responsivitas layar desktop maupun mobile.