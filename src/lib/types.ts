export type MenuCategory = "Makanan Berat" | "Kudapan" | "Minuman";
export type WeatherSensitivity = "none" | "hot" | "rainy";
export type BatchStatus = "active" | "closed";
export type RiskLevel = "safe" | "warning" | "critical";
export type CampaignStatus = "active" | "completed" | "expired";

export interface Store {
  id: string;
  user_id?: string;
  store_name: string;
  owner_name: string;
  operational_close_hour: number; // 24-hour format, e.g. 21
  is_demo: boolean;
  created_at: string;
}

export interface Menu {
  id: string;
  store_id: string;
  name: string;
  category: MenuCategory;
  hpp: number; // Modal bahan baku per porsi (Rp)
  selling_price: number; // Harga jual normal (Rp)
  shelf_life_hours: number; // Ketahanan produk dalam jam
  weather_sensitivity: WeatherSensitivity;
  weekend_boost_pct: number; // Persentase kenaikan akhir pekan (default 15)
  initial_target_qty: number; // Target porsi cold start hari 1-3
  weight_grams: number; // Estimasi berat per porsi (gram)
  image_url?: string;
  is_active: boolean;
  created_at: string;
}

export interface DailyBatch {
  id: string;
  store_id: string;
  menu_id: string;
  batch_date: string; // YYYY-MM-DD
  produced_qty: number;
  sold_qty: number;
  remaining_qty: number;
  produced_at: string;
  closed_at?: string;
  status: BatchStatus;
}

export interface BundleItem {
  menu_id: string;
  name: string;
  qty: number;
  hpp: number;
  normal_price: number;
}

export interface RescueCampaign {
  id: string;
  store_id: string;
  bundle_title: string;
  items_json: BundleItem[];
  total_hpp: number;
  normal_price: number;
  rescue_price: number;
  target_bundles: number;
  sold_bundles: number;
  promo_copy_wa: string;
  status: CampaignStatus;
  created_at: string;
}

export interface ImpactLog {
  id: string;
  store_id: string;
  campaign_id?: string;
  log_date: string;
  portions_saved: number;
  food_weight_kg: number;
  money_saved_rp: number;
  created_at: string;
}
