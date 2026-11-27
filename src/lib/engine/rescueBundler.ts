import { BundleItem, DailyBatch, Menu } from "../types";
import { MenuRiskAssessment } from "./bepAndRisk";

export interface BundleProposal {
  criticalMenuId: string;
  criticalMenuName: string;
  companionMenuId: string;
  companionMenuName: string;
  bundleTitle: string;
  items: BundleItem[];
  criticalQtyPerBundle: number;
  companionQtyPerBundle: number;
  totalHpp: number; // Sum of (qty * hpp)
  normalPrice: number; // Sum of (qty * selling_price)
  minSafePrice: number; // ceil(totalHpp * 1.15)
  recommendedRescuePrice: number; // max(minSafePrice, floor(normalPrice * 0.70))
  discountPercentage: number;
  marginSurplusPerBundle: number; // recommendedRescuePrice - totalHpp
  targetBundles: number;
  totalHppRescued: number; // totalHpp * targetBundles
}

export interface BundlerOptions {
  criticalPortionsPerBundle?: 2 | 3;
}

/**
 * Mencari menu pendamping dengan margin absolut tertinggi (selling_price - hpp)
 * dan stok masih tersedia untuk dipasangkan dengan menu kritis.
 */
export function findSmartCompanion(
  criticalMenuId: string,
  allMenus: Menu[],
  todayBatches: DailyBatch[]
): { menu: Menu; batch: DailyBatch } | null {
  const eligibleCompanions = allMenus
    .filter((m) => m.id !== criticalMenuId && m.is_active)
    .map((m) => {
      const batch = todayBatches.find((b) => b.menu_id === m.id);
      const remaining = batch ? batch.remaining_qty : 0;
      const margin = m.selling_price - m.hpp;
      return { menu: m, batch: batch!, margin, remaining };
    })
    // Minuman atau pendamping dengan stok sisa > 0 dan margin tertinggi
    .filter((entry) => entry.remaining > 0)
    .sort((a, b) => b.margin - a.margin);

  if (eligibleCompanions.length > 0) {
    return {
      menu: eligibleCompanions[0].menu,
      batch: eligibleCompanions[0].batch,
    };
  }

  // Fallback jika tidak ada sisa stok pendamping: pilih menu minuman/kudapan dengan margin tertinggi
  const fallback = allMenus
    .filter((m) => m.id !== criticalMenuId && m.is_active)
    .sort((a, b) => b.selling_price - b.hpp - (a.selling_price - a.hpp))[0];

  if (!fallback) return null;

  return {
    menu: fallback,
    batch: {
      id: `virtual-fallback-${fallback.id}`,
      store_id: fallback.store_id,
      menu_id: fallback.id,
      batch_date: new Date().toISOString().split("T")[0],
      produced_qty: 10,
      sold_qty: 0,
      remaining_qty: 10,
      produced_at: new Date().toISOString(),
      status: "active",
    },
  };
}

/**
 * Algoritma Bundling Anti-Rugi:
 * Menggabungkan menu kritis dengan menu pendamping margin tinggi,
 * mengunci batas harga aman tidak pernah di bawah HPP (margin-safe lock).
 */
export function generateRescueBundle(
  criticalAssessment: MenuRiskAssessment,
  criticalMenu: Menu,
  allMenus: Menu[],
  todayBatches: DailyBatch[],
  options: BundlerOptions = {}
): BundleProposal {
  const remainingCritical = Math.max(1, criticalAssessment.remainingQty);

  // Ambil 2 hingga 3 porsi item kritis per paket bundle
  let criticalQtyPerBundle: number = options.criticalPortionsPerBundle ?? (remainingCritical >= 6 ? 3 : 2);
  if (remainingCritical < criticalQtyPerBundle) {
    criticalQtyPerBundle = Math.max(1, remainingCritical);
  }

  // Cari pendamping smart pairing
  const companionResult = findSmartCompanion(criticalMenu.id, allMenus, todayBatches);
  const companionMenu = companionResult?.menu ?? criticalMenu;
  const companionQtyPerBundle = 1;

  // Hitung berapa paket yang bisa dibuat
  const maxBundlesFromCritical = Math.max(1, Math.floor(remainingCritical / criticalQtyPerBundle));
  const availableCompanion = companionResult?.batch.remaining_qty ?? maxBundlesFromCritical;
  const targetBundles = Math.min(maxBundlesFromCritical, Math.max(1, availableCompanion));

  // Items JSON
  const items: BundleItem[] = [
    {
      menu_id: criticalMenu.id,
      name: criticalMenu.name,
      qty: criticalQtyPerBundle,
      hpp: criticalMenu.hpp,
      normal_price: criticalMenu.selling_price,
    },
  ];

  if (companionMenu.id !== criticalMenu.id) {
    items.push({
      menu_id: companionMenu.id,
      name: companionMenu.name,
      qty: companionQtyPerBundle,
      hpp: companionMenu.hpp,
      normal_price: companionMenu.selling_price,
    });
  }

  // 1. Total HPP & Harga Normal
  const totalHpp = items.reduce((sum, item) => sum + item.qty * item.hpp, 0);
  const normalPrice = items.reduce((sum, item) => sum + item.qty * item.normal_price, 0);

  // 2. Kunci Batas Bawah Aman: ceil(Total HPP * 1.15)
  const minSafePrice = Math.ceil(totalHpp * 1.15);

  // 3. Harga Rescue Rekomendasi: max(Batas Bawah Aman, floor(Normal * 0.70))
  const targetDiscountPrice = Math.floor(normalPrice * 0.7);
  const recommendedRescuePrice = Math.max(minSafePrice, targetDiscountPrice);

  const discountPercentage =
    normalPrice > 0
      ? Math.round(((normalPrice - recommendedRescuePrice) / normalPrice) * 100)
      : 0;

  const marginSurplusPerBundle = recommendedRescuePrice - totalHpp;
  const totalHppRescued = totalHpp * targetBundles;

  const bundleTitle =
    items.length > 1
      ? `Paket Tebus Senja: ${criticalQtyPerBundle} ${criticalMenu.name} + ${companionQtyPerBundle} ${companionMenu.name}`
      : `Flash Rescue: ${criticalQtyPerBundle} ${criticalMenu.name}`;

  return {
    criticalMenuId: criticalMenu.id,
    criticalMenuName: criticalMenu.name,
    companionMenuId: companionMenu.id,
    companionMenuName: companionMenu.name,
    bundleTitle,
    items,
    criticalQtyPerBundle,
    companionQtyPerBundle,
    totalHpp,
    normalPrice,
    minSafePrice,
    recommendedRescuePrice,
    discountPercentage,
    marginSurplusPerBundle,
    targetBundles,
    totalHppRescued,
  };
}
