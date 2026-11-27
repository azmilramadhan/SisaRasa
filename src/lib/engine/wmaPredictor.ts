import { DailyBatch, Menu, WeatherSensitivity } from "../types";

export interface PredictionBreakdownItem {
  label: string;
  detail: string;
  impactQty: number;
}

export interface WmaPredictionResult {
  menuId: string;
  menuName: string;
  recommendedQty: number;
  baseQty: number;
  isColdStart: boolean;
  breakdown: PredictionBreakdownItem[];
  context: {
    isWeekendTomorrow: boolean;
    weatherForecast: WeatherSensitivity;
    remainingUsableStock: number;
  };
}

export interface PredictorOptions {
  tomorrowDate?: Date;
  tomorrowWeather?: WeatherSensitivity;
  currentRemainingQty?: number;
}

/**
 * Menghitung rekomendasi porsi produksi esok hari menggunakan
 * Weighted Moving Average (WMA) 3-hari atau Cold-Start (Hari 1-3).
 */
export function calculateWmaPrediction(
  menu: Menu,
  closedBatches: DailyBatch[],
  options: PredictorOptions = {}
): WmaPredictionResult {
  // Sort batch closed terurut dari terlama ke terbaru berdasarkan batch_date
  const sortedBatches = [...closedBatches]
    .filter((b) => b.menu_id === menu.id && b.status === "closed")
    .sort((a, b) => new Date(a.batch_date).getTime() - new Date(b.batch_date).getTime());

  const isColdStart = sortedBatches.length < 3;
  const breakdown: PredictionBreakdownItem[] = [];

  let baseQty = 0;

  if (isColdStart) {
    baseQty = menu.initial_target_qty;
    breakdown.push({
      label: "Basis Cold-Start",
      detail: `Data historis < 3 hari (${sortedBatches.length} hari). Menggunakan target awal modal aman.`,
      impactQty: baseQty,
    });
  } else {
    // Ambil 3 hari terakhir: D_-3 (bobot 0.20), D_-2 (bobot 0.30), D_-1 (bobot 0.50)
    const last3 = sortedBatches.slice(-3);
    const d3 = last3[0].sold_qty;
    const d2 = last3[1].sold_qty;
    const d1 = last3[2].sold_qty;

    const rawWma = d3 * 0.2 + d2 * 0.3 + d1 * 0.5;
    baseQty = Math.round(rawWma);

    breakdown.push({
      label: "WMA 3 Hari Terakhir",
      detail: `(H-3: ${d3} × 20%) + (H-2: ${d2} × 30%) + (H-1: ${d1} × 50%) = ${rawWma.toFixed(1)}`,
      impactQty: baseQty,
    });
  }

  // Cek esok hari apakah akhir pekan (Jumat=5, Sabtu=6, Minggu=0)
  const tomorrow = options.tomorrowDate ?? new Date(Date.now() + 86400000);
  const dayOfWeek = tomorrow.getDay();
  const isWeekendTomorrow = dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6;

  let netQty = baseQty;

  // 1. Penyesuaian Akhir Pekan
  if (isWeekendTomorrow && menu.weekend_boost_pct > 0) {
    const boostQty = Math.round(baseQty * (menu.weekend_boost_pct / 100));
    netQty += boostQty;
    breakdown.push({
      label: "Lonjakan Akhir Pekan",
      detail: `Opt-in kenaikan +${menu.weekend_boost_pct}% pada ${["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"][dayOfWeek]}`,
      impactQty: boostQty,
    });
  }

  // 2. Penyesuaian Cuaca
  const forecastWeather = options.tomorrowWeather ?? "none";
  if (menu.weather_sensitivity !== "none" && forecastWeather !== "none") {
    if (menu.weather_sensitivity === forecastWeather) {
      const weatherBoost = Math.round(baseQty * 0.1);
      netQty += weatherBoost;
      breakdown.push({
        label: "Dukungan Cuaca",
        detail: `Sensitivitas cuaca cocok (${forecastWeather}) +10%`,
        impactQty: weatherBoost,
      });
    } else {
      const weatherDrop = Math.round(baseQty * -0.1);
      netQty += weatherDrop;
      breakdown.push({
        label: "Peredam Cuaca",
        detail: `Sensitivitas cuaca berlawanan (Menu: ${menu.weather_sensitivity}, Ramalan: ${forecastWeather}) -10%`,
        impactQty: weatherDrop,
      });
    }
  }

  // 3. Pengurangan Sisa Layak Simpan (shelf_life >= 24 jam)
  const remainingStock = options.currentRemainingQty ?? 0;
  let remainingDeduction = 0;
  if (remainingStock > 0 && menu.shelf_life_hours >= 24) {
    remainingDeduction = Math.min(netQty, remainingStock);
    netQty -= remainingDeduction;
    breakdown.push({
      label: "Sisa Layak Simpan",
      detail: `Masa simpan ${menu.shelf_life_hours} jam (≥24 jam). Mengurangi produksi baru sebesar sisa stok.`,
      impactQty: -remainingDeduction,
    });
  }

  const recommendedQty = Math.max(0, netQty);

  return {
    menuId: menu.id,
    menuName: menu.name,
    recommendedQty,
    baseQty,
    isColdStart,
    breakdown,
    context: {
      isWeekendTomorrow,
      weatherForecast: forecastWeather,
      remainingUsableStock: remainingDeduction,
    },
  };
}
