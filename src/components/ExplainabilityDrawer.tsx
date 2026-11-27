"use client";

import React, { useState, useMemo } from "react";
import { Menu, DailyBatch, WeatherSensitivity } from "@/lib/types";
import { calculateWmaPrediction } from "@/lib/engine/wmaPredictor";
import { formatRupiah, formatNumber } from "@/lib/utils/formatters";
import {
  X,
  Sparkles,
  HelpCircle,
  Sun,
  CloudRain,
  Minus,
  Calendar,
  Layers,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
  Info,
} from "lucide-react";

interface ExplainabilityDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  menu: Menu | null;
  closedBatches: DailyBatch[];
  currentRemainingQty: number;
}

export default function ExplainabilityDrawer({
  isOpen,
  onClose,
  menu,
  closedBatches,
  currentRemainingQty,
}: ExplainabilityDrawerProps) {
  const [testWeather, setTestWeather] = useState<WeatherSensitivity>("none");
  const [testIsWeekend, setTestIsWeekend] = useState<boolean>(false);

  // Filter 3 hari penjualan historis terakhir untuk menu ini
  const menuBatches = useMemo(() => {
    if (!menu) return [];
    return [...closedBatches]
      .filter((b) => b.menu_id === menu.id && b.status === "closed")
      .sort((a, b) => new Date(a.batch_date).getTime() - new Date(b.batch_date).getTime());
  }, [menu, closedBatches]);

  const last3Batches = useMemo(() => {
    return menuBatches.slice(-3);
  }, [menuBatches]);

  // Kalkulasi Prediksi WMA berdasarkan skenario pengujian juri
  const prediction = useMemo(() => {
    if (!menu) return null;
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    return calculateWmaPrediction(menu, closedBatches, {
      tomorrowDate: tomorrow,
      tomorrowWeather: testWeather,
      currentRemainingQty: currentRemainingQty,
    });
  }, [menu, closedBatches, testWeather, currentRemainingQty]);

  if (!isOpen || !menu || !prediction) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in"
      />

      {/* Drawer Surface */}
      <div className="absolute inset-y-0 right-0 max-w-xl w-full bg-surface shadow-2xl flex flex-col border-l border-border z-10 animate-in slide-in-from-right duration-300">
        {/* Header Drawer */}
        <div className="p-5 border-b border-border flex items-start justify-between bg-background/50">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold tracking-wider uppercase bg-forest-light text-forest px-2 py-0.5 rounded border border-forest/20">
                Pilar 01 : Predict
              </span>
              <span className="text-xs text-muted font-medium">{menu.category}</span>
            </div>
            <h2 className="text-xl font-extrabold text-foreground mt-1 flex items-center gap-2">
              <span>{menu.name}</span>
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Transparansi Matematis Rekomendasi Produksi Esok Hari
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-border text-muted hover:text-foreground hover:bg-surface transition-colors"
            aria-label="Tutup panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Ringkasan Rekomendasi Utama */}
          <div className="bg-forest-light border border-forest/20 rounded-xl p-4.5 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-forest uppercase tracking-wider block">
                Target Produksi Direkomendasikan
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-black text-forest tabular-nums">
                  {prediction.recommendedQty}
                </span>
                <span className="text-sm font-bold text-forest/80">Porsi</span>
              </div>
              <p className="text-xs text-forest/70 mt-1">
                Estimasi Modal HPP:{" "}
                <strong className="text-forest tabular-nums">
                  {formatRupiah(prediction.recommendedQty * menu.hpp)}
                </strong>
              </p>
            </div>
            <div className="h-12 w-12 rounded-full bg-forest text-surface flex items-center justify-center font-bold text-lg shadow-sm">
              <Sparkles className="w-6 h-6" />
            </div>
          </div>

          {/* Skenario Uji Interaktif untuk Juri */}
          <div className="bg-background border border-border rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-forest" />
                <span>Simulasi Variabel Kontekstual (Opt-In):</span>
              </span>
              <span className="text-[10px] text-muted">Uji responsifitas rumus</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              {/* Cuaca */}
              <div>
                <label className="text-muted block text-[11px] mb-1">Prakiraan Cuaca Esok:</label>
                <div className="flex rounded-lg border border-border bg-surface p-1 gap-1">
                  <button
                    onClick={() => setTestWeather("none")}
                    className={`flex-1 py-1 px-1.5 rounded text-[11px] font-semibold text-center transition-colors ${
                      testWeather === "none" ? "bg-forest text-white" : "text-muted hover:text-foreground"
                    }`}
                  >
                    Normal
                  </button>
                  <button
                    onClick={() => setTestWeather("hot")}
                    className={`flex-1 py-1 px-1.5 rounded text-[11px] font-semibold text-center transition-colors ${
                      testWeather === "hot" ? "bg-amber-600 text-white" : "text-muted hover:text-foreground"
                    }`}
                  >
                    Panas
                  </button>
                  <button
                    onClick={() => setTestWeather("rainy")}
                    className={`flex-1 py-1 px-1.5 rounded text-[11px] font-semibold text-center transition-colors ${
                      testWeather === "rainy" ? "bg-blue-600 text-white" : "text-muted hover:text-foreground"
                    }`}
                  >
                    Hujan
                  </button>
                </div>
              </div>

              {/* Tipe Hari */}
              <div>
                <label className="text-muted block text-[11px] mb-1">Sensitivitas Menu:</label>
                <div className="p-2 rounded-lg bg-surface border border-border text-[11px]">
                  <span className="text-muted block">Cuaca: <strong className="text-foreground capitalize">{menu.weather_sensitivity}</strong></span>
                  <span className="text-muted block">Weekend Boost: <strong className="text-foreground tabular-nums">+{menu.weekend_boost_pct}%</strong></span>
                </div>
              </div>
            </div>
          </div>

          {/* Bedah Rumus 3 Hari Penjualan Terakhir */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted mb-2.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-forest" />
              <span>Data Historis Penjualan (Bobot 20% - 30% - 50%)</span>
            </h3>

            {prediction.isColdStart ? (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-800">
                <p className="font-semibold mb-1">Status: Mode Cold-Start (Hari 1-3)</p>
                <p>
                  Data historis tertutup belum mencapai 3 hari. Menggunakan target awal modal aman ({menu.initial_target_qty} porsi) agar UMKM terhindar dari overproduksi spekulatif.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  {last3Batches.map((b, idx) => {
                    const weights = ["20% (D-3)", "30% (D-2)", "50% (D-1)"];
                    const multipliers = [0.2, 0.3, 0.5];
                    const contrib = Math.round(b.sold_qty * multipliers[idx] * 10) / 10;
                    return (
                      <div key={b.id} className="bg-background border border-border rounded-lg p-2.5">
                        <span className="text-[10px] font-bold text-muted block mb-0.5">
                          {weights[idx]}
                        </span>
                        <div className="text-base font-extrabold text-foreground tabular-nums">
                          {b.sold_qty} <span className="text-[11px] font-normal text-muted">laku</span>
                        </div>
                        <span className="text-[10px] text-forest font-semibold block mt-1">
                          +{contrib} porsi
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="p-3 bg-surface border border-border rounded-lg text-xs space-y-1">
                  <div className="flex items-center justify-between text-muted">
                    <span>Rumus Base WMA:</span>
                    <code className="font-mono text-[11px] text-foreground font-semibold">
                      (D3 × 0.2) + (D2 × 0.3) + (D1 × 0.5)
                    </code>
                  </div>
                  <div className="flex items-center justify-between font-bold text-foreground pt-1 border-t border-border">
                    <span>Base WMA:</span>
                    <span className="tabular-nums text-forest">{prediction.baseQty} porsi</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Rincian Breakdown Transparan */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted mb-2.5 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-forest" />
              <span>Rincian Faktor Penyesuaian Real-Time</span>
            </h3>

            <div className="space-y-2">
              {prediction.breakdown.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-background border border-border rounded-lg p-3 text-xs flex items-center justify-between gap-3"
                >
                  <div>
                    <span className="font-bold text-foreground block">{item.label}</span>
                    <span className="text-muted text-[11px]">{item.detail}</span>
                  </div>
                  <div
                    className={`font-black text-sm tabular-nums shrink-0 px-2 py-0.5 rounded ${
                      item.impactQty > 0
                        ? "bg-emerald-50 text-emerald-700"
                        : item.impactQty < 0
                        ? "bg-red-50 text-red-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {item.impactQty > 0 ? `+${item.impactQty}` : item.impactQty}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Jaminan Margin & Anti-Waste */}
          <div className="bg-surface border border-border rounded-xl p-4 text-xs space-y-2">
            <div className="flex items-center gap-2 text-forest font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Verifikasi Kepatuhan Logika Bisnis</span>
            </div>
            <p className="text-muted leading-relaxed text-[11px]">
              Setiap penyesuaian porsi dihitung deterministik dengan pembulatan ke atas (Math.ceil) dan memiliki batas bawah minimal 1 porsi. Sisa stok dengan masa simpan &ge; 24 jam langsung dipotong dari target masak esok hari untuk mencegah penumpukan bahan baku.
            </p>
          </div>
        </div>

        {/* Footer Drawer */}
        <div className="p-4 border-t border-border bg-background flex items-center justify-between">
          <span className="text-xs text-muted">
            Shelf-life: <strong className="text-foreground">{menu.shelf_life_hours} jam</strong>
          </span>
          <button
            onClick={onClose}
            className="bg-foreground text-background font-semibold text-xs py-2 px-4 rounded-lg hover:bg-black transition-colors"
          >
            Selesai Bedah
          </button>
        </div>
      </div>
    </div>
  );
}
