-- ==============================================================================
-- SisaRasa — Supabase PostgreSQL Schema (Techcomfest 2027)
-- 5 Tabel Relasional Inti: Stores, Menus, Daily Batches, Rescue Campaigns, Impact Logs
-- ==============================================================================

-- 0. Ekstensi UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Tabel Profil Toko UMKM
CREATE TABLE IF NOT EXISTS stores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  store_name TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  operational_close_hour INT NOT NULL DEFAULT 21, -- Jam tutup toko (format 24 jam, misal 21 = 21:00)
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel Daftar Menu & Parameter Ekonomi
CREATE TABLE IF NOT EXISTS menus (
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
CREATE TABLE IF NOT EXISTS daily_batches (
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
CREATE TABLE IF NOT EXISTS rescue_campaigns (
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
CREATE TABLE IF NOT EXISTS impact_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  campaign_id UUID REFERENCES rescue_campaigns(id) ON DELETE SET NULL,
  log_date DATE NOT NULL DEFAULT CURRENT_DATE,
  portions_saved INT NOT NULL DEFAULT 0,
  food_weight_kg NUMERIC(6, 2) NOT NULL DEFAULT 0,
  money_saved_rp INT NOT NULL DEFAULT 0, -- Selisih HPP yang berhasil diselamatkan dari kerugian total
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indeks Performa Query
CREATE INDEX IF NOT EXISTS idx_menus_store ON menus(store_id);
CREATE INDEX IF NOT EXISTS idx_daily_batches_store_date ON daily_batches(store_id, batch_date);
CREATE INDEX IF NOT EXISTS idx_rescue_campaigns_store ON rescue_campaigns(store_id);
CREATE INDEX IF NOT EXISTS idx_impact_logs_store_date ON impact_logs(store_id, log_date);

-- Aktifkan RLS & Kebijakan Akses Publik untuk Data Demo
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE rescue_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE impact_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Akses penuh data demo dan pemilik" ON stores;
CREATE POLICY "Akses penuh data demo dan pemilik" ON stores FOR ALL USING (is_demo = TRUE OR auth.uid() = user_id);

DROP POLICY IF EXISTS "Akses menu toko" ON menus;
CREATE POLICY "Akses menu toko" ON menus FOR ALL USING (TRUE);

DROP POLICY IF EXISTS "Akses batch harian" ON daily_batches;
CREATE POLICY "Akses batch harian" ON daily_batches FOR ALL USING (TRUE);

DROP POLICY IF EXISTS "Akses kampanye rescue" ON rescue_campaigns;
CREATE POLICY "Akses kampanye rescue" ON rescue_campaigns FOR ALL USING (TRUE);

DROP POLICY IF EXISTS "Akses log dampak" ON impact_logs;
CREATE POLICY "Akses log dampak" ON impact_logs FOR ALL USING (TRUE);
