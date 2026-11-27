import assert from "node:assert";
import { calculateWmaPrediction } from "../wmaPredictor";
import { calculateDailyBepAndRisk, evaluateMenuRisk } from "../bepAndRisk";
import { generateRescueBundle } from "../rescueBundler";
import { mockMenus, mockBatches } from "../../supabase/mockDemoData";

console.log(">> Menjalankan Verifikasi Matematis Engine SisaRasa...");

// 1. Uji WMA Predictor
const menu01 = mockMenus.find((m) => m.id === "menu-01")!;
// D_-3 = 30, D_-2 = 32, D_-1 = 35
// Base WMA = (30 * 0.20) + (32 * 0.30) + (35 * 0.50) = 6.0 + 9.6 + 17.5 = 33.1 -> round: 33
const closedBatches = mockBatches.filter((b) => b.status === "closed");
const prediction = calculateWmaPrediction(menu01, closedBatches, {
  tomorrowDate: new Date("2026-11-25"), // Rabu (Bukan akhir pekan)
  tomorrowWeather: "none",
  currentRemainingQty: 0,
});

assert.strictEqual(prediction.isColdStart, false, "WMA harus mode reguler (data >= 3)");
assert.strictEqual(prediction.baseQty, 33, `Base WMA harus 33, didapat: ${prediction.baseQty}`);
assert.strictEqual(prediction.recommendedQty, 33, `Rekomendasi non-weekend harus 33, didapat: ${prediction.recommendedQty}`);
console.log("✓ WMA Regular Predictor Pass:", prediction.recommendedQty);

// Uji Cold-Start
const coldStartPrediction = calculateWmaPrediction(menu01, [], {
  tomorrowDate: new Date("2026-11-25"),
});
assert.strictEqual(coldStartPrediction.isColdStart, true, "Harus mode cold start");
assert.strictEqual(coldStartPrediction.recommendedQty, menu01.initial_target_qty, "Harus memakai initial_target_qty");
console.log("✓ WMA Cold-Start Pass:", coldStartPrediction.recommendedQty);

// Uji Pengurangan Sisa Layak Simpan (Roti Sisir, shelf_life 36h >= 24h)
const menu04 = mockMenus.find((m) => m.id === "menu-04")!;
const predictionWithRemaining = calculateWmaPrediction(menu04, closedBatches, {
  tomorrowDate: new Date("2026-11-25"),
  currentRemainingQty: 5,
});
// Base WMA menu-04: D-3: 28, D-2: 30, D-1: 31 -> (28*0.2)+(30*0.3)+(31*0.5) = 5.6 + 9.0 + 15.5 = 30.1 -> 30
// net = 30 - 5 = 25
assert.strictEqual(predictionWithRemaining.recommendedQty, 25, `Rekomendasi setelah dipotong sisa simpan harus 25, didapat: ${predictionWithRemaining.recommendedQty}`);
console.log("✓ WMA Usable Carry-Over Deduction Pass:", predictionWithRemaining.recommendedQty);

// 2. Uji BEP & Deteksi Risiko
const todayBatches = mockBatches.filter((b) => b.status === "active");
const dailySummary = calculateDailyBepAndRisk(mockMenus, todayBatches, {
  currentHour: 19, // Jam 19:00 malam (2 jam sebelum tutup 21:00)
  operationalCloseHour: 21,
});

assert(dailySummary.totalCapitalToday > 0, "Total modal harus > 0");
assert(dailySummary.currentRevenue > 0, "Pendapatan berjalan harus > 0");
assert(dailySummary.bepPercentage <= 100, "Persentase BEP max 100%");
console.log(`✓ BEP Summary Pass: Modal Rp ${dailySummary.totalCapitalToday.toLocaleString("id-ID")}, Pendapatan Rp ${dailySummary.currentRevenue.toLocaleString("id-ID")} (${dailySummary.bepPercentage}%)`);

// Uji Risoles Mayo di jam 19:00 (hoursUntilClose = 2 <= 3) -> harus 'critical'
const risolesAssessment = dailySummary.items.find((i) => i.menuId === "menu-01")!;
assert.strictEqual(risolesAssessment.riskLevel, "critical", "Risoles mayo harus berstatus critical menjelang jam tutup");
console.log("✓ Risk Evaluation Pass: Risoles Mayo berstatus", risolesAssessment.riskLevel);

// 3. Uji Smart Pairing & Margin-Safe Lock Bundler
const bundle = generateRescueBundle(risolesAssessment, menu01, mockMenus, todayBatches);
assert(bundle.recommendedRescuePrice >= bundle.totalHpp, `Harga bundle (${bundle.recommendedRescuePrice}) tidak boleh di bawah total HPP (${bundle.totalHpp})`);
assert(bundle.recommendedRescuePrice >= bundle.minSafePrice, `Harga bundle harus >= batas aman minimal (${bundle.minSafePrice})`);
assert(bundle.recommendedRescuePrice < bundle.normalPrice, "Harga bundle harus lebih hemat dari harga normal");
console.log(`✓ Rescue Bundler Pass: "${bundle.bundleTitle}" | Normal: Rp ${bundle.normalPrice} -> Rescue: Rp ${bundle.recommendedRescuePrice} (HPP: Rp ${bundle.totalHpp}, Margin Aman: +Rp ${bundle.marginSurplusPerBundle})`);

console.log(">> SEMUA UJI DETERMINISTIK ENGINE 100% SUKSES!");
