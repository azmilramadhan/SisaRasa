"use client";

import React from "react";
import { DailyBepAndRiskSummary } from "@/lib/engine/bepAndRisk";
import { formatRupiah, formatNumber } from "@/lib/utils/formatters";
import { ShieldCheck, AlertTriangle, AlertCircle, Clock, TrendingUp } from "lucide-react";

interface BepSummaryCardsProps {
  summary: DailyBepAndRiskSummary;
  operationalCloseHour: number;
  currentHour: number;
}

export default function BepSummaryCards({
  summary,
  operationalCloseHour,
  currentHour,
}: BepSummaryCardsProps) {
  const hoursLeft = Math.max(0, operationalCloseHour - currentHour);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Kartu 1: Progress BEP Modal Bahan Baku */}
      <div className="bg-surface border border-border rounded-xl p-4.5 shadow-xs hover:border-forest/40 transition-colors">
        <div className="flex items-center justify-between text-xs text-muted mb-1.5">
          <span className="font-medium">Titik Impas (BEP) Harian</span>
          <span className="font-bold tabular-nums text-forest text-sm bg-forest-light px-2 py-0.5 rounded">
            {summary.bepPercentage}%
          </span>
        </div>
        <div className="text-2xl font-extrabold tabular-nums text-foreground tracking-tight mb-2">
          {formatRupiah(summary.currentRevenue)}
        </div>
        <div className="w-full bg-border rounded-full h-2.5 overflow-hidden mb-2">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              summary.isBepAchieved ? "bg-forest" : "bg-warning"
            }`}
            style={{ width: `${summary.bepPercentage}%` }}
          />
        </div>
        <p className="text-xs text-muted flex items-center justify-between">
          <span>Modal HPP Hari Ini:</span>
          <span className="font-bold tabular-nums text-foreground">
            {formatRupiah(summary.totalCapitalToday)}
          </span>
        </p>
      </div>

      {/* Kartu 2: Margin Bersih / Defisit */}
      <div className="bg-surface border border-border rounded-xl p-4.5 shadow-xs transition-colors">
        <div className="text-xs text-muted font-medium mb-1.5">Saldo Margin Berjalan</div>
        <div
          className={`text-2xl font-extrabold tabular-nums tracking-tight mb-2 ${
            summary.isBepAchieved ? "text-forest" : "text-terracotta"
          }`}
        >
          {summary.profitOrDeficit >= 0 ? "+" : ""}
          {formatRupiah(summary.profitOrDeficit)}
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          {summary.isBepAchieved ? (
            <>
              <ShieldCheck className="w-4 h-4 text-forest shrink-0" />
              <span className="text-forest font-semibold">Modal HPP Terlampaui (Profit)</span>
            </>
          ) : (
            <>
              <AlertTriangle className="w-4 h-4 text-terracotta shrink-0" />
              <span className="text-terracotta font-semibold">Kurang {formatRupiah(Math.abs(summary.profitOrDeficit))} ke BEP</span>
            </>
          )}
        </div>
        <p className="text-[11px] text-muted mt-2">
          {summary.totalPortionsSold} dari {summary.totalPortionsProduced} porsi terjual
        </p>
      </div>

      {/* Kartu 3: Potensi Nilai Limbah (Sisa HPP) */}
      <div className="bg-surface border border-border rounded-xl p-4.5 shadow-xs transition-colors">
        <div className="text-xs text-muted font-medium mb-1.5">Potensi Rugi Bahan Baku</div>
        <div className="text-2xl font-extrabold tabular-nums text-terracotta tracking-tight mb-2">
          {formatRupiah(summary.totalPotentialLossRp)}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted">
          <AlertCircle className="w-4 h-4 text-terracotta shrink-0" />
          <span>
            <strong className="text-foreground tabular-nums">{formatNumber(summary.totalPortionsRemaining)} porsi</strong> sisa di etalase
          </span>
        </div>
        <p className="text-[11px] text-muted mt-2">
          Nilai modal berisiko hangus jika toko tutup tanpa aksi
        </p>
      </div>

      {/* Kartu 4: Peta Risiko Menu & Jam Toko */}
      <div className="bg-surface border border-border rounded-xl p-4.5 shadow-xs transition-colors">
        <div className="flex items-center justify-between text-xs text-muted font-medium mb-1.5">
          <span>Peta Risiko Menu</span>
          <span className="flex items-center gap-1 text-[11px] text-foreground font-semibold">
            <Clock className="w-3 h-3 text-terracotta" />
            <span>Sisa {hoursLeft} jam</span>
          </span>
        </div>
        <div className="flex items-center gap-2 my-2.5">
          <div className="flex-1 bg-red-50 border border-red-200 rounded-lg p-2 text-center">
            <div className="text-lg font-black text-red-700 tabular-nums leading-none">
              {summary.criticalMenusCount}
            </div>
            <div className="text-[10px] font-bold text-red-600 mt-0.5">Kritis</div>
          </div>
          <div className="flex-1 bg-amber-50 border border-amber-200 rounded-lg p-2 text-center">
            <div className="text-lg font-black text-amber-700 tabular-nums leading-none">
              {summary.warningMenusCount}
            </div>
            <div className="text-[10px] font-bold text-amber-600 mt-0.5">Waspada</div>
          </div>
          <div className="flex-1 bg-emerald-50 border border-emerald-200 rounded-lg p-2 text-center">
            <div className="text-lg font-black text-emerald-700 tabular-nums leading-none">
              {summary.safeMenusCount}
            </div>
            <div className="text-[10px] font-bold text-emerald-600 mt-0.5">Aman</div>
          </div>
        </div>
        <p className="text-[11px] text-muted text-center">
          {summary.criticalMenusCount > 0 ? "Segera aktifkan bundling rescue" : "Produksi dan penjualan optimal"}
        </p>
      </div>
    </div>
  );
}
