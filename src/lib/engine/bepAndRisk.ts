import { DailyBatch, Menu, RiskLevel } from "../types";

export interface MenuRiskAssessment {
  menuId: string;
  menuName: string;
  category: string;
  producedQty: number;
  soldQty: number;
  remainingQty: number;
  remainingRatio: number; // 0.0 - 1.0
  hpp: number;
  sellingPrice: number;
  shelfLifeHours: number;
  hoursUntilClose: number;
  riskLevel: RiskLevel;
  riskReason: string;
  potentialLossRp: number; // remainingQty * hpp
  currentRevenueRp: number; // soldQty * sellingPrice
}

export interface DailyBepAndRiskSummary {
  totalCapitalToday: number; // Sum of (produced_qty * hpp)
  currentRevenue: number; // Sum of (sold_qty * selling_price)
  bepPercentage: number; // min(100, floor(currentRevenue / totalCapital * 100))
  isBepAchieved: boolean;
  profitOrDeficit: number; // currentRevenue - totalCapital
  totalPortionsProduced: number;
  totalPortionsSold: number;
  totalPortionsRemaining: number;
  totalPotentialLossRp: number;
  criticalMenusCount: number;
  warningMenusCount: number;
  safeMenusCount: number;
  items: MenuRiskAssessment[];
}

export interface RiskEvaluationOptions {
  currentHour?: number; // 0 - 23
  operationalCloseHour?: number; // default 21
}

/**
 * Menghitung tingkat risiko limbah untuk satu menu berdasarkan
 * rasio sisa, masa simpan, dan sisa jam operasional menuju toko tutup.
 */
export function evaluateMenuRisk(
  menu: Menu,
  batch: DailyBatch,
  options: RiskEvaluationOptions = {}
): MenuRiskAssessment {
  const currentHour = options.currentHour ?? new Date().getHours();
  const operationalCloseHour = options.operationalCloseHour ?? 21;
  const hoursUntilClose = Math.max(0, operationalCloseHour - currentHour);

  const producedQty = batch.produced_qty;
  const soldQty = batch.sold_qty;
  const remainingQty = Math.max(0, batch.remaining_qty);
  const remainingRatio = producedQty > 0 ? remainingQty / producedQty : 0;
  const potentialLossRp = remainingQty * menu.hpp;
  const currentRevenueRp = soldQty * menu.selling_price;

  let riskLevel: RiskLevel = "safe";
  let riskReason = "Stok dalam batas aman konsumsi.";

  if (remainingQty === 0) {
    riskLevel = "safe";
    riskReason = "Stok hari ini habis terjual sempurna.";
  } else if (
    hoursUntilClose <= 3 ||
    (menu.shelf_life_hours <= 12 && remainingRatio > 0.35)
  ) {
    riskLevel = "critical";
    if (hoursUntilClose <= 3) {
      riskReason = `Toko tutup ${hoursUntilClose} jam lagi & masih ada ${remainingQty} porsi tersisa.`;
    } else {
      riskReason = `Masa simpan singkat (${menu.shelf_life_hours}j) dengan sisa porsi tinggi (${Math.round(remainingRatio * 100)}%).`;
    }
  } else if (hoursUntilClose <= 6 || remainingRatio > 0.5) {
    riskLevel = "warning";
    if (hoursUntilClose <= 6) {
      riskReason = `Waktu operasional tinggal ${hoursUntilClose} jam. Pantau laju penjualan.`;
    } else {
      riskReason = `Sisa porsi di atas 50% (${Math.round(remainingRatio * 100)}%). Butuh akselerasi penjualan.`;
    }
  }

  return {
    menuId: menu.id,
    menuName: menu.name,
    category: menu.category,
    producedQty,
    soldQty,
    remainingQty,
    remainingRatio,
    hpp: menu.hpp,
    sellingPrice: menu.selling_price,
    shelfLifeHours: menu.shelf_life_hours,
    hoursUntilClose,
    riskLevel,
    riskReason,
    potentialLossRp,
    currentRevenueRp,
  };
}

/**
 * Menghitung rekapitulasi BEP harian UMKM dan memetakan seluruh risiko menu.
 */
export function calculateDailyBepAndRisk(
  menus: Menu[],
  todayBatches: DailyBatch[],
  options: RiskEvaluationOptions = {}
): DailyBepAndRiskSummary {
  let totalCapitalToday = 0;
  let currentRevenue = 0;
  let totalPortionsProduced = 0;
  let totalPortionsSold = 0;
  let totalPortionsRemaining = 0;
  let totalPotentialLossRp = 0;

  let criticalMenusCount = 0;
  let warningMenusCount = 0;
  let safeMenusCount = 0;

  const items: MenuRiskAssessment[] = [];

  for (const menu of menus) {
    const batch = todayBatches.find((b) => b.menu_id === menu.id) ?? {
      id: `virtual-batch-${menu.id}`,
      store_id: menu.store_id,
      menu_id: menu.id,
      batch_date: new Date().toISOString().split("T")[0],
      produced_qty: 0,
      sold_qty: 0,
      remaining_qty: 0,
      produced_at: new Date().toISOString(),
      status: "active" as const,
    };

    const assessment = evaluateMenuRisk(menu, batch, options);
    items.push(assessment);

    totalCapitalToday += assessment.producedQty * menu.hpp;
    currentRevenue += assessment.soldQty * menu.selling_price;
    totalPortionsProduced += assessment.producedQty;
    totalPortionsSold += assessment.soldQty;
    totalPortionsRemaining += assessment.remainingQty;
    totalPotentialLossRp += assessment.potentialLossRp;

    if (assessment.riskLevel === "critical") criticalMenusCount++;
    else if (assessment.riskLevel === "warning") warningMenusCount++;
    else safeMenusCount++;
  }

  const bepPercentage =
    totalCapitalToday > 0
      ? Math.min(100, Math.floor((currentRevenue / totalCapitalToday) * 100))
      : 100;

  const isBepAchieved = currentRevenue >= totalCapitalToday;
  const profitOrDeficit = currentRevenue - totalCapitalToday;

  return {
    totalCapitalToday,
    currentRevenue,
    bepPercentage,
    isBepAchieved,
    profitOrDeficit,
    totalPortionsProduced,
    totalPortionsSold,
    totalPortionsRemaining,
    totalPotentialLossRp,
    criticalMenusCount,
    warningMenusCount,
    safeMenusCount,
    items,
  };
}
