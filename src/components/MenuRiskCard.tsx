"use client";

import React from "react";
import { Menu, DailyBatch } from "@/lib/types";
import { MenuRiskAssessment } from "@/lib/engine/bepAndRisk";
import { formatRupiah, formatNumber } from "@/lib/utils/formatters";
import {
  Flame,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ChevronRight,
  Clock,
  ArrowUpRight,
  Package,
} from "lucide-react";

interface MenuRiskCardProps {
  menu: Menu;
  batch: DailyBatch;
  assessment: MenuRiskAssessment;
  onOpenExplainability: (menuId: string) => void;
  onTriggerRescue?: (menuId: string) => void;
  isSelected?: boolean;
}

export default function MenuRiskCard({
  menu,
  batch,
  assessment,
  onOpenExplainability,
  onTriggerRescue,
  isSelected = false,
}: MenuRiskCardProps) {
  const soldPercent =
    batch.produced_qty > 0
      ? Math.min(100, Math.round((batch.sold_qty / batch.produced_qty) * 100))
      : 0;

  // Visual Styling per Risk Level
  const riskBadgeConfig = {
    critical: {
      label: "KRITIS",
      icon: Flame,
      bg: "bg-red-50 text-red-700 border-red-200",
      accent: "border-l-4 border-l-red-600",
      pill: "bg-red-600 text-white",
      barColor: "bg-red-500",
    },
    warning: {
      label: "WASPADA",
      icon: AlertTriangle,
      bg: "bg-amber-50 text-amber-800 border-amber-200",
      accent: "border-l-4 border-l-amber-500",
      pill: "bg-amber-600 text-white",
      barColor: "bg-amber-500",
    },
    safe: {
      label: "AMAN",
      icon: CheckCircle2,
      bg: "bg-emerald-50 text-emerald-800 border-emerald-200",
      accent: "border-l-4 border-l-emerald-600",
      pill: "bg-emerald-600 text-white",
      barColor: "bg-emerald-600",
    },
  }[assessment.riskLevel];

  const RiskIcon = riskBadgeConfig.icon;

  return (
    <div
      className={`bg-surface border rounded-xl overflow-hidden shadow-xs transition-all hover:shadow-md ${
        riskBadgeConfig.accent
      } ${
        isSelected
          ? "border-forest ring-2 ring-forest/20"
          : "border-border hover:border-gray-300"
      }`}
    >
      <div className="p-4 sm:p-5 flex flex-col justify-between h-full space-y-4">
        {/* Header: Nama Menu, Kategori & Badge Risiko */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-muted uppercase tracking-wider">
                {menu.category}
              </span>
              <span className="text-border">•</span>
              <span className="text-[11px] text-muted flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>Tahan {menu.shelf_life_hours}j</span>
              </span>
            </div>
            <h3 className="font-extrabold text-base text-foreground mt-0.5 line-clamp-1">
              {menu.name}
            </h3>
            <div className="flex items-center gap-2 text-xs text-muted mt-1">
              <span>HPP: <strong className="text-foreground tabular-nums">{formatRupiah(menu.hpp)}</strong></span>
              <span>•</span>
              <span>Jual: <strong className="text-forest tabular-nums">{formatRupiah(menu.selling_price)}</strong></span>
            </div>
          </div>

          <div
            className={`flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full border shadow-xs ${riskBadgeConfig.bg}`}
          >
            <RiskIcon className="w-3.5 h-3.5" />
            <span>{riskBadgeConfig.label}</span>
          </div>
        </div>

        {/* Progress Produksi vs Penjualan */}
        <div>
          <div className="flex items-center justify-between text-xs text-muted mb-1.5">
            <span>
              Terjual: <strong className="text-foreground tabular-nums">{batch.sold_qty}</strong> / {batch.produced_qty} porsi
            </span>
            <span className="font-bold tabular-nums text-foreground">{soldPercent}%</span>
          </div>
          <div className="w-full bg-border rounded-full h-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${riskBadgeConfig.barColor}`}
              style={{ width: `${soldPercent}%` }}
            />
          </div>
        </div>

        {/* Status Sisa Stok & Potensi Rugi */}
        <div className="bg-background rounded-lg p-2.5 border border-border flex items-center justify-between text-xs">
          <div>
            <span className="text-muted block text-[11px]">Sisa di Etalase:</span>
            <span className="font-extrabold text-foreground text-sm tabular-nums">
              {batch.remaining_qty} porsi
            </span>
          </div>
          <div className="text-right">
            <span className="text-muted block text-[11px]">Potensi Modal Hilang:</span>
            <span
              className={`font-extrabold text-sm tabular-nums ${
                batch.remaining_qty > 0 ? "text-terracotta" : "text-muted"
              }`}
            >
              {formatRupiah(assessment.potentialLossRp)}
            </span>
          </div>
        </div>

        {/* Penjelasan Singkat Risiko */}
        <p className="text-[11px] text-muted line-clamp-2 leading-relaxed italic">
          "{assessment.riskReason}"
        </p>

        {/* Action Buttons */}
        <div className="pt-1 flex items-center gap-2">
          {/* Tombol Bedah Hitungan WMA */}
          <button
            onClick={() => onOpenExplainability(menu.id)}
            className="flex-1 flex items-center justify-center gap-1.5 bg-surface hover:bg-background border border-border text-foreground font-semibold text-xs py-2 px-3 rounded-lg transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-forest" />
            <span>Bedah WMA</span>
          </button>

          {/* Tombol Rescue (khusus jika ada sisa dan berisiko) */}
          {batch.remaining_qty > 0 && assessment.riskLevel !== "safe" && onTriggerRescue && (
            <button
              onClick={() => onTriggerRescue(menu.id)}
              className="flex-1 flex items-center justify-center gap-1.5 bg-terracotta hover:bg-terracotta-hover text-white font-bold text-xs py-2 px-3 rounded-lg shadow-sm transition-all active:scale-95 animate-pulse"
            >
              <Flame className="w-3.5 h-3.5 text-amber-200" />
              <span>Rescue Now</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
