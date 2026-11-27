import { Store, Menu, DailyBatch, RescueCampaign, ImpactLog } from "../types";

export const mockStore: Store = {
  id: "store-senja-01",
  store_name: "Kedai Kopi & Roti Senja",
  owner_name: "Budi Santoso",
  operational_close_hour: 21,
  is_demo: true,
  created_at: new Date(Date.now() - 30 * 86400000).toISOString(),
};

export const mockMenus: Menu[] = [
  {
    id: "menu-01",
    store_id: "store-senja-01",
    name: "Risoles Ragout Mayo",
    category: "Kudapan",
    hpp: 3500,
    selling_price: 8000,
    shelf_life_hours: 8,
    weather_sensitivity: "none",
    weekend_boost_pct: 15,
    initial_target_qty: 35,
    weight_grams: 90,
    is_active: true,
    created_at: new Date(Date.now() - 20 * 86400000).toISOString(),
  },
  {
    id: "menu-02",
    store_id: "store-senja-01",
    name: "Roti Canai Kari Ayam",
    category: "Makanan Berat",
    hpp: 12000,
    selling_price: 24000,
    shelf_life_hours: 10,
    weather_sensitivity: "rainy",
    weekend_boost_pct: 20,
    initial_target_qty: 25,
    weight_grams: 220,
    is_active: true,
    created_at: new Date(Date.now() - 20 * 86400000).toISOString(),
  },
  {
    id: "menu-03",
    store_id: "store-senja-01",
    name: "Nasi Bakar Cakalang",
    category: "Makanan Berat",
    hpp: 14000,
    selling_price: 28000,
    shelf_life_hours: 12,
    weather_sensitivity: "rainy",
    weekend_boost_pct: 25,
    initial_target_qty: 20,
    weight_grams: 300,
    is_active: true,
    created_at: new Date(Date.now() - 20 * 86400000).toISOString(),
  },
  {
    id: "menu-04",
    store_id: "store-senja-01",
    name: "Roti Sisir Butter Keju",
    category: "Kudapan",
    hpp: 6000,
    selling_price: 14000,
    shelf_life_hours: 36,
    weather_sensitivity: "none",
    weekend_boost_pct: 15,
    initial_target_qty: 30,
    weight_grams: 120,
    is_active: true,
    created_at: new Date(Date.now() - 20 * 86400000).toISOString(),
  },
  {
    id: "menu-05",
    store_id: "store-senja-01",
    name: "Es Kopi Susu Senja",
    category: "Minuman",
    hpp: 5000,
    selling_price: 18000,
    shelf_life_hours: 24,
    weather_sensitivity: "hot",
    weekend_boost_pct: 20,
    initial_target_qty: 50,
    weight_grams: 250,
    is_active: true,
    created_at: new Date(Date.now() - 20 * 86400000).toISOString(),
  },
  {
    id: "menu-06",
    store_id: "store-senja-01",
    name: "Earl Grey Milk Tea",
    category: "Minuman",
    hpp: 6500,
    selling_price: 20000,
    shelf_life_hours: 18,
    weather_sensitivity: "none",
    weekend_boost_pct: 10,
    initial_target_qty: 30,
    weight_grams: 250,
    is_active: true,
    created_at: new Date(Date.now() - 20 * 86400000).toISOString(),
  },
];

// Helper untuk format YYYY-MM-DD
function getIsoDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split("T")[0];
}

// 7 Hari histori penjualan (H-7 hingga H-1) yang sudah closed + Hari ini (H-0) active
export const mockBatches: DailyBatch[] = [
  // H-7
  { id: "batch-01-d7", store_id: "store-senja-01", menu_id: "menu-01", batch_date: getIsoDate(7), produced_qty: 35, sold_qty: 32, remaining_qty: 3, produced_at: `${getIsoDate(7)}T06:00:00Z`, closed_at: `${getIsoDate(7)}T21:00:00Z`, status: "closed" },
  { id: "batch-02-d7", store_id: "store-senja-01", menu_id: "menu-02", batch_date: getIsoDate(7), produced_qty: 25, sold_qty: 24, remaining_qty: 1, produced_at: `${getIsoDate(7)}T06:00:00Z`, closed_at: `${getIsoDate(7)}T21:00:00Z`, status: "closed" },
  { id: "batch-03-d7", store_id: "store-senja-01", menu_id: "menu-03", batch_date: getIsoDate(7), produced_qty: 20, sold_qty: 20, remaining_qty: 0, produced_at: `${getIsoDate(7)}T06:00:00Z`, closed_at: `${getIsoDate(7)}T21:00:00Z`, status: "closed" },
  { id: "batch-04-d7", store_id: "store-senja-01", menu_id: "menu-04", batch_date: getIsoDate(7), produced_qty: 30, sold_qty: 28, remaining_qty: 2, produced_at: `${getIsoDate(7)}T06:00:00Z`, closed_at: `${getIsoDate(7)}T21:00:00Z`, status: "closed" },
  { id: "batch-05-d7", store_id: "store-senja-01", menu_id: "menu-05", batch_date: getIsoDate(7), produced_qty: 50, sold_qty: 48, remaining_qty: 2, produced_at: `${getIsoDate(7)}T06:00:00Z`, closed_at: `${getIsoDate(7)}T21:00:00Z`, status: "closed" },
  { id: "batch-06-d7", store_id: "store-senja-01", menu_id: "menu-06", batch_date: getIsoDate(7), produced_qty: 30, sold_qty: 27, remaining_qty: 3, produced_at: `${getIsoDate(7)}T06:00:00Z`, closed_at: `${getIsoDate(7)}T21:00:00Z`, status: "closed" },

  // H-6
  { id: "batch-01-d6", store_id: "store-senja-01", menu_id: "menu-01", batch_date: getIsoDate(6), produced_qty: 35, sold_qty: 30, remaining_qty: 5, produced_at: `${getIsoDate(6)}T06:00:00Z`, closed_at: `${getIsoDate(6)}T21:00:00Z`, status: "closed" },
  { id: "batch-02-d6", store_id: "store-senja-01", menu_id: "menu-02", batch_date: getIsoDate(6), produced_qty: 25, sold_qty: 22, remaining_qty: 3, produced_at: `${getIsoDate(6)}T06:00:00Z`, closed_at: `${getIsoDate(6)}T21:00:00Z`, status: "closed" },
  { id: "batch-03-d6", store_id: "store-senja-01", menu_id: "menu-03", batch_date: getIsoDate(6), produced_qty: 20, sold_qty: 19, remaining_qty: 1, produced_at: `${getIsoDate(6)}T06:00:00Z`, closed_at: `${getIsoDate(6)}T21:00:00Z`, status: "closed" },
  { id: "batch-04-d6", store_id: "store-senja-01", menu_id: "menu-04", batch_date: getIsoDate(6), produced_qty: 30, sold_qty: 26, remaining_qty: 4, produced_at: `${getIsoDate(6)}T06:00:00Z`, closed_at: `${getIsoDate(6)}T21:00:00Z`, status: "closed" },
  { id: "batch-05-d6", store_id: "store-senja-01", menu_id: "menu-05", batch_date: getIsoDate(6), produced_qty: 50, sold_qty: 45, remaining_qty: 5, produced_at: `${getIsoDate(6)}T06:00:00Z`, closed_at: `${getIsoDate(6)}T21:00:00Z`, status: "closed" },
  { id: "batch-06-d6", store_id: "store-senja-01", menu_id: "menu-06", batch_date: getIsoDate(6), produced_qty: 30, sold_qty: 29, remaining_qty: 1, produced_at: `${getIsoDate(6)}T06:00:00Z`, closed_at: `${getIsoDate(6)}T21:00:00Z`, status: "closed" },

  // H-5
  { id: "batch-01-d5", store_id: "store-senja-01", menu_id: "menu-01", batch_date: getIsoDate(5), produced_qty: 35, sold_qty: 34, remaining_qty: 1, produced_at: `${getIsoDate(5)}T06:00:00Z`, closed_at: `${getIsoDate(5)}T21:00:00Z`, status: "closed" },
  { id: "batch-02-d5", store_id: "store-senja-01", menu_id: "menu-02", batch_date: getIsoDate(5), produced_qty: 25, sold_qty: 25, remaining_qty: 0, produced_at: `${getIsoDate(5)}T06:00:00Z`, closed_at: `${getIsoDate(5)}T21:00:00Z`, status: "closed" },
  { id: "batch-03-d5", store_id: "store-senja-01", menu_id: "menu-03", batch_date: getIsoDate(5), produced_qty: 22, sold_qty: 22, remaining_qty: 0, produced_at: `${getIsoDate(5)}T06:00:00Z`, closed_at: `${getIsoDate(5)}T21:00:00Z`, status: "closed" },
  { id: "batch-04-d5", store_id: "store-senja-01", menu_id: "menu-04", batch_date: getIsoDate(5), produced_qty: 30, sold_qty: 29, remaining_qty: 1, produced_at: `${getIsoDate(5)}T06:00:00Z`, closed_at: `${getIsoDate(5)}T21:00:00Z`, status: "closed" },
  { id: "batch-05-d5", store_id: "store-senja-01", menu_id: "menu-05", batch_date: getIsoDate(5), produced_qty: 55, sold_qty: 52, remaining_qty: 3, produced_at: `${getIsoDate(5)}T06:00:00Z`, closed_at: `${getIsoDate(5)}T21:00:00Z`, status: "closed" },
  { id: "batch-06-d5", store_id: "store-senja-01", menu_id: "menu-06", batch_date: getIsoDate(5), produced_qty: 30, sold_qty: 28, remaining_qty: 2, produced_at: `${getIsoDate(5)}T06:00:00Z`, closed_at: `${getIsoDate(5)}T21:00:00Z`, status: "closed" },

  // H-4
  { id: "batch-01-d4", store_id: "store-senja-01", menu_id: "menu-01", batch_date: getIsoDate(4), produced_qty: 35, sold_qty: 33, remaining_qty: 2, produced_at: `${getIsoDate(4)}T06:00:00Z`, closed_at: `${getIsoDate(4)}T21:00:00Z`, status: "closed" },
  { id: "batch-02-d4", store_id: "store-senja-01", menu_id: "menu-02", batch_date: getIsoDate(4), produced_qty: 25, sold_qty: 23, remaining_qty: 2, produced_at: `${getIsoDate(4)}T06:00:00Z`, closed_at: `${getIsoDate(4)}T21:00:00Z`, status: "closed" },
  { id: "batch-03-d4", store_id: "store-senja-01", menu_id: "menu-03", batch_date: getIsoDate(4), produced_qty: 20, sold_qty: 18, remaining_qty: 2, produced_at: `${getIsoDate(4)}T06:00:00Z`, closed_at: `${getIsoDate(4)}T21:00:00Z`, status: "closed" },
  { id: "batch-04-d4", store_id: "store-senja-01", menu_id: "menu-04", batch_date: getIsoDate(4), produced_qty: 30, sold_qty: 27, remaining_qty: 3, produced_at: `${getIsoDate(4)}T06:00:00Z`, closed_at: `${getIsoDate(4)}T21:00:00Z`, status: "closed" },
  { id: "batch-05-d4", store_id: "store-senja-01", menu_id: "menu-05", batch_date: getIsoDate(4), produced_qty: 50, sold_qty: 49, remaining_qty: 1, produced_at: `${getIsoDate(4)}T06:00:00Z`, closed_at: `${getIsoDate(4)}T21:00:00Z`, status: "closed" },
  { id: "batch-06-d4", store_id: "store-senja-01", menu_id: "menu-06", batch_date: getIsoDate(4), produced_qty: 30, sold_qty: 26, remaining_qty: 4, produced_at: `${getIsoDate(4)}T06:00:00Z`, closed_at: `${getIsoDate(4)}T21:00:00Z`, status: "closed" },

  // H-3 (D_-3 untuk WMA)
  { id: "batch-01-d3", store_id: "store-senja-01", menu_id: "menu-01", batch_date: getIsoDate(3), produced_qty: 36, sold_qty: 30, remaining_qty: 6, produced_at: `${getIsoDate(3)}T06:00:00Z`, closed_at: `${getIsoDate(3)}T21:00:00Z`, status: "closed" },
  { id: "batch-02-d3", store_id: "store-senja-01", menu_id: "menu-02", batch_date: getIsoDate(3), produced_qty: 24, sold_qty: 22, remaining_qty: 2, produced_at: `${getIsoDate(3)}T06:00:00Z`, closed_at: `${getIsoDate(3)}T21:00:00Z`, status: "closed" },
  { id: "batch-03-d3", store_id: "store-senja-01", menu_id: "menu-03", batch_date: getIsoDate(3), produced_qty: 22, sold_qty: 20, remaining_qty: 2, produced_at: `${getIsoDate(3)}T06:00:00Z`, closed_at: `${getIsoDate(3)}T21:00:00Z`, status: "closed" },
  { id: "batch-04-d3", store_id: "store-senja-01", menu_id: "menu-04", batch_date: getIsoDate(3), produced_qty: 30, sold_qty: 28, remaining_qty: 2, produced_at: `${getIsoDate(3)}T06:00:00Z`, closed_at: `${getIsoDate(3)}T21:00:00Z`, status: "closed" },
  { id: "batch-05-d3", store_id: "store-senja-01", menu_id: "menu-05", batch_date: getIsoDate(3), produced_qty: 55, sold_qty: 51, remaining_qty: 4, produced_at: `${getIsoDate(3)}T06:00:00Z`, closed_at: `${getIsoDate(3)}T21:00:00Z`, status: "closed" },
  { id: "batch-06-d3", store_id: "store-senja-01", menu_id: "menu-06", batch_date: getIsoDate(3), produced_qty: 32, sold_qty: 30, remaining_qty: 2, produced_at: `${getIsoDate(3)}T06:00:00Z`, closed_at: `${getIsoDate(3)}T21:00:00Z`, status: "closed" },

  // H-2 (D_-2 untuk WMA)
  { id: "batch-01-d2", store_id: "store-senja-01", menu_id: "menu-01", batch_date: getIsoDate(2), produced_qty: 36, sold_qty: 32, remaining_qty: 4, produced_at: `${getIsoDate(2)}T06:00:00Z`, closed_at: `${getIsoDate(2)}T21:00:00Z`, status: "closed" },
  { id: "batch-02-d2", store_id: "store-senja-01", menu_id: "menu-02", batch_date: getIsoDate(2), produced_qty: 26, sold_qty: 24, remaining_qty: 2, produced_at: `${getIsoDate(2)}T06:00:00Z`, closed_at: `${getIsoDate(2)}T21:00:00Z`, status: "closed" },
  { id: "batch-03-d2", store_id: "store-senja-01", menu_id: "menu-03", batch_date: getIsoDate(2), produced_qty: 24, sold_qty: 23, remaining_qty: 1, produced_at: `${getIsoDate(2)}T06:00:00Z`, closed_at: `${getIsoDate(2)}T21:00:00Z`, status: "closed" },
  { id: "batch-04-d2", store_id: "store-senja-01", menu_id: "menu-04", batch_date: getIsoDate(2), produced_qty: 32, sold_qty: 30, remaining_qty: 2, produced_at: `${getIsoDate(2)}T06:00:00Z`, closed_at: `${getIsoDate(2)}T21:00:00Z`, status: "closed" },
  { id: "batch-05-d2", store_id: "store-senja-01", menu_id: "menu-05", batch_date: getIsoDate(2), produced_qty: 58, sold_qty: 54, remaining_qty: 4, produced_at: `${getIsoDate(2)}T06:00:00Z`, closed_at: `${getIsoDate(2)}T21:00:00Z`, status: "closed" },
  { id: "batch-06-d2", store_id: "store-senja-01", menu_id: "menu-06", batch_date: getIsoDate(2), produced_qty: 32, sold_qty: 28, remaining_qty: 4, produced_at: `${getIsoDate(2)}T06:00:00Z`, closed_at: `${getIsoDate(2)}T21:00:00Z`, status: "closed" },

  // H-1 (D_-1 untuk WMA)
  { id: "batch-01-d1", store_id: "store-senja-01", menu_id: "menu-01", batch_date: getIsoDate(1), produced_qty: 38, sold_qty: 35, remaining_qty: 3, produced_at: `${getIsoDate(1)}T06:00:00Z`, closed_at: `${getIsoDate(1)}T21:00:00Z`, status: "closed" },
  { id: "batch-02-d1", store_id: "store-senja-01", menu_id: "menu-02", batch_date: getIsoDate(1), produced_qty: 26, sold_qty: 25, remaining_qty: 1, produced_at: `${getIsoDate(1)}T06:00:00Z`, closed_at: `${getIsoDate(1)}T21:00:00Z`, status: "closed" },
  { id: "batch-03-d1", store_id: "store-senja-01", menu_id: "menu-03", batch_date: getIsoDate(1), produced_qty: 24, sold_qty: 24, remaining_qty: 0, produced_at: `${getIsoDate(1)}T06:00:00Z`, closed_at: `${getIsoDate(1)}T21:00:00Z`, status: "closed" },
  { id: "batch-04-d1", store_id: "store-senja-01", menu_id: "menu-04", batch_date: getIsoDate(1), produced_qty: 32, sold_qty: 31, remaining_qty: 1, produced_at: `${getIsoDate(1)}T06:00:00Z`, closed_at: `${getIsoDate(1)}T21:00:00Z`, status: "closed" },
  { id: "batch-05-d1", store_id: "store-senja-01", menu_id: "menu-05", batch_date: getIsoDate(1), produced_qty: 60, sold_qty: 58, remaining_qty: 2, produced_at: `${getIsoDate(1)}T06:00:00Z`, closed_at: `${getIsoDate(1)}T21:00:00Z`, status: "closed" },
  { id: "batch-06-d1", store_id: "store-senja-01", menu_id: "menu-06", batch_date: getIsoDate(1), produced_qty: 34, sold_qty: 32, remaining_qty: 2, produced_at: `${getIsoDate(1)}T06:00:00Z`, closed_at: `${getIsoDate(1)}T21:00:00Z`, status: "closed" },

  // H-0 (Hari ini - Aktif berjalan, jam operasional sudah sore/malam ~ 19:30, sisa 1.5 jam menuju tutup 21:00)
  // Risoles Ragout Mayo: produced 36, sold 20, remaining 16 (remainingRatio = 16/36 = 0.44 > 0.35, shelf_life 8h <= 12h -> Kritis!)
  { id: "batch-01-d0", store_id: "store-senja-01", menu_id: "menu-01", batch_date: getIsoDate(0), produced_qty: 36, sold_qty: 20, remaining_qty: 16, produced_at: `${getIsoDate(0)}T06:00:00Z`, status: "active" },
  // Roti Canai Kari Ayam: produced 25, sold 16, remaining 9 (remainingRatio = 9/25 = 0.36, shelf_life 10h -> Kritis jika hoursUntilClose <= 3)
  { id: "batch-02-d0", store_id: "store-senja-01", menu_id: "menu-02", batch_date: getIsoDate(0), produced_qty: 25, sold_qty: 16, remaining_qty: 9, produced_at: `${getIsoDate(0)}T06:00:00Z`, status: "active" },
  // Nasi Bakar Cakalang: produced 22, sold 21, remaining 1 (remainingRatio 1/22 = 0.045 -> Aman/Safe)
  { id: "batch-03-d0", store_id: "store-senja-01", menu_id: "menu-03", batch_date: getIsoDate(0), produced_qty: 22, sold_qty: 21, remaining_qty: 1, produced_at: `${getIsoDate(0)}T06:00:00Z`, status: "active" },
  // Roti Sisir Butter Keju: produced 30, sold 24, remaining 6 (shelf_life 36h >= 24h -> Aman untuk simpan, mengurangi produksi esok)
  { id: "batch-04-d0", store_id: "store-senja-01", menu_id: "menu-04", batch_date: getIsoDate(0), produced_qty: 30, sold_qty: 24, remaining_qty: 6, produced_at: `${getIsoDate(0)}T06:00:00Z`, status: "active" },
  // Es Kopi Susu Senja: produced 60, sold 48, remaining 12 (Margin tinggi, stok ready untuk smart pairing)
  { id: "batch-05-d0", store_id: "store-senja-01", menu_id: "menu-05", batch_date: getIsoDate(0), produced_qty: 60, sold_qty: 48, remaining_qty: 12, produced_at: `${getIsoDate(0)}T06:00:00Z`, status: "active" },
  // Earl Grey Milk Tea: produced 30, sold 25, remaining 5
  { id: "batch-06-d0", store_id: "store-senja-01", menu_id: "menu-06", batch_date: getIsoDate(0), produced_qty: 30, sold_qty: 25, remaining_qty: 5, produced_at: `${getIsoDate(0)}T06:00:00Z`, status: "active" },
];

export const mockImpactLogs: ImpactLog[] = [
  {
    id: "impact-01",
    store_id: "store-senja-01",
    log_date: getIsoDate(3),
    portions_saved: 12,
    food_weight_kg: 1.8,
    money_saved_rp: 84000,
    created_at: `${getIsoDate(3)}T21:30:00Z`,
  },
  {
    id: "impact-02",
    store_id: "store-senja-01",
    log_date: getIsoDate(2),
    portions_saved: 8,
    food_weight_kg: 1.2,
    money_saved_rp: 56000,
    created_at: `${getIsoDate(2)}T21:30:00Z`,
  },
  {
    id: "impact-03",
    store_id: "store-senja-01",
    log_date: getIsoDate(1),
    portions_saved: 15,
    food_weight_kg: 2.4,
    money_saved_rp: 112000,
    created_at: `${getIsoDate(1)}T21:30:00Z`,
  },
];

export const mockRescueCampaigns: RescueCampaign[] = [
  {
    id: "campaign-senja-01",
    store_id: "store-senja-01",
    bundle_title: "Paket Senja Hemat: 3 Risoles + 1 Es Kopi Susu",
    items_json: [
      { menu_id: "menu-01", name: "Risoles Ragout Mayo", qty: 3, hpp: 3500, normal_price: 8000 },
      { menu_id: "menu-05", name: "Es Kopi Susu Senja", qty: 1, hpp: 5000, normal_price: 18000 },
    ],
    total_hpp: 15500, // (3 * 3500) + (1 * 5000)
    normal_price: 42000, // (3 * 8000) + (1 * 18000)
    rescue_price: 29000, // Batas bawah: ceil(15500 * 1.15) = 17825; normal * 0.7 = 29400 -> 29000
    target_bundles: 5,
    sold_bundles: 4,
    promo_copy_wa: "*⚡ FLASH RESCUE SENJA: HEMAT 30%!* \nAmankan 3 Risoles Mayo Renyah + 1 Es Kopi Susu Senja dingin hanya *Rp 29.000* (Normal Rp 42.000). Sisa 1 paket terakhir sebelum tutup kedai!",
    status: "active",
    created_at: `${getIsoDate(0)}T18:00:00Z`,
  },
];
