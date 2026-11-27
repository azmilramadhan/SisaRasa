"use client";

import React, { useState } from "react";
import { DailyBatch, Menu } from "@/lib/types";
import { formatRupiah, formatNumber } from "@/lib/utils/formatters";
import {
  X,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  TrendingUp,
  DollarSign,
  Package,
} from "lucide-react";

interface QuickTapModalProps {
  menus: Menu[];
  batches: DailyBatch[];
  onClose: () => void;
  onSaveBatches: (updatedBatches: DailyBatch[]) => void;
}

export default function QuickTapModal({
  menus,
  batches,
  onClose,
  onSaveBatches,
}: QuickTapModalProps) {
  // Salin state lokal untuk pencatatan cepat
  const [localBatches, setLocalBatches] = useState<DailyBatch[]>(() =>
    batches.map((b) => ({ ...b }))
  );
  const [isSaved, setIsSaved] = useState<boolean>(false);

  // Stepper helper
  const handleUpdateRemaining = (menuId: string, delta: number) => {
    setLocalBatches((prev) =>
      prev.map((b) => {
        if (b.menu_id !== menuId) return b;
        const newRemaining = Math.max(0, Math.min(b.produced_qty, b.remaining_qty + delta));
        const newSold = b.produced_qty - newRemaining;
        return {
          ...b,
          remaining_qty: newRemaining,
          sold_qty: newSold,
        };
      })
    );
  };

  // Shortcut "Laku Semua" (0 sisa)
  const handleAllSold = (menuId: string) => {
    setLocalBatches((prev) =>
      prev.map((b) => {
        if (b.menu_id !== menuId) return b;
        return {
          ...b,
          remaining_qty: 0,
          sold_qty: b.produced_qty,
        };
      })
    );
  };

  // Hitung metrik agregat real-time
  const totalProduced = localBatches.reduce((sum, b) => sum + b.produced_qty, 0);
  const totalSold = localBatches.reduce((sum, b) => sum + b.sold_qty, 0);
  const totalRemaining = localBatches.reduce((sum, b) => sum + b.remaining_qty, 0);

  const totalHppModal = localBatches.reduce((sum, b) => {
    const menu = menus.find((m) => m.id === b.menu_id);
    return sum + b.produced_qty * (menu ? menu.hpp : 0);
  }, 0);

  const totalRevenue = localBatches.reduce((sum, b) => {
    const menu = menus.find((m) => m.id === b.menu_id);
    return sum + b.sold_qty * (menu ? menu.selling_price : 0);
  }, 0);

  const totalWasteHpp = localBatches.reduce((sum, b) => {
    const menu = menus.find((m) => m.id === b.menu_id);
    return sum + b.remaining_qty * (menu ? menu.hpp : 0);
  }, 0);

  const netMargin = totalRevenue - totalHppModal;
  const isBepAchieved = totalRevenue >= totalHppModal;

  const handleSave = () => {
    const nowIso = new Date().toISOString();
    const finalBatches = localBatches.map((b) => ({
      ...b,
      status: "closed" as const,
      closed_at: nowIso,
    }));
    onSaveBatches(finalBatches);
    setIsSaved(true);
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-surface rounded-2xl border border-border max-w-3xl w-full shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-gradient-to-r from-forest/10 via-surface to-forest/5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-forest text-surface font-black">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-foreground">
                  Tutup Buku 30 Detik
                </h2>
                <span className="text-[10px] font-bold bg-forest-light text-forest px-2 py-0.5 rounded-full border border-forest/20">
                  Quick-Tap Stepper
                </span>
              </div>
              <p className="text-xs text-muted">
                Catat sisa porsi malam ini dengan cepat untuk melatih akurasi WMA esok hari.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted hover:text-foreground hover:bg-background transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body: List Menu dengan Quick-Tap Stepper */}
        <div className="p-5 max-h-[62vh] overflow-y-auto space-y-3">
          {localBatches.map((batch) => {
            const menu = menus.find((m) => m.id === batch.menu_id);
            if (!menu) return null;

            const wasteHppItem = batch.remaining_qty * menu.hpp;
            const soldRatio =
              batch.produced_qty > 0
                ? Math.round((batch.sold_qty / batch.produced_qty) * 100)
                : 0;

            return (
              <div
                key={batch.id}
                className="p-3.5 rounded-xl border border-border bg-surface hover:border-forest/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
              >
                {/* Menu Info & Produksi */}
                <div className="min-w-[180px] sm:max-w-[240px]">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-xs font-semibold text-muted">
                      {menu.category}
                    </span>
                    <span className="text-[10px] text-muted">• HPP: {formatRupiah(menu.hpp)}</span>
                  </div>
                  <h4 className="font-bold text-sm text-foreground truncate">
                    {menu.name}
                  </h4>
                  <div className="text-xs text-muted mt-0.5">
                    Produksi: <strong className="text-foreground">{batch.produced_qty}</strong> porsi | Terjual:{" "}
                    <strong className="text-forest">{batch.sold_qty}</strong> ({soldRatio}%)
                  </div>
                </div>

                {/* Stepper Buttons (-5, -1, [ANGKA SISA], +1, +5, Laku Semua) */}
                <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-center">
                  <div className="text-xs text-muted font-medium mr-1 hidden md:block">
                    Sisa:
                  </div>

                  <button
                    onClick={() => handleUpdateRemaining(menu.id, -5)}
                    className="px-2 py-1 rounded-lg border border-border bg-background hover:bg-surface text-xs font-bold text-foreground active:scale-95 transition-all"
                    title="Kurangi 5 sisa"
                  >
                    -5
                  </button>
                  <button
                    onClick={() => handleUpdateRemaining(menu.id, -1)}
                    className="w-7 h-7 rounded-lg border border-border bg-background hover:bg-surface text-xs font-black text-foreground active:scale-95 transition-all"
                    title="Kurangi 1 sisa"
                  >
                    -1
                  </button>

                  {/* Input Angka Sisa Terbuka */}
                  <div className="w-12 h-8 rounded-lg bg-background border-2 border-forest/40 flex items-center justify-center font-black text-sm text-foreground tabular-nums shadow-inner">
                    {batch.remaining_qty}
                  </div>

                  <button
                    onClick={() => handleUpdateRemaining(menu.id, 1)}
                    className="w-7 h-7 rounded-lg border border-border bg-background hover:bg-surface text-xs font-black text-foreground active:scale-95 transition-all"
                    title="Tambah 1 sisa"
                  >
                    +1
                  </button>
                  <button
                    onClick={() => handleUpdateRemaining(menu.id, 5)}
                    className="px-2 py-1 rounded-lg border border-border bg-background hover:bg-surface text-xs font-bold text-foreground active:scale-95 transition-all"
                    title="Tambah 5 sisa"
                  >
                    +5
                  </button>

                  {/* Shortcut Laku Semua */}
                  <button
                    onClick={() => handleAllSold(menu.id)}
                    className="ml-1 px-2.5 py-1 rounded-lg bg-forest/10 hover:bg-forest/20 text-forest border border-forest/30 text-xs font-bold transition-all active:scale-95"
                    title="Nolkan sisa (Laku Semua)"
                  >
                    Laku Semua (0)
                  </button>
                </div>

                {/* Estimasi Nilai Limbah Makanan */}
                <div className="sm:text-right text-xs">
                  <div className="text-muted text-[10px]">Nilai Sisa HPP:</div>
                  <div
                    className={`font-bold tabular-nums ${
                      wasteHppItem > 0 ? "text-terracotta" : "text-forest"
                    }`}
                  >
                    {wasteHppItem > 0
                      ? formatRupiah(wasteHppItem)
                      : "Rp 0 (Nihil 🎉)"}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Executive Summary Bar */}
        <div className="bg-background/80 border-t border-border p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <div className="text-muted flex items-center gap-1 text-[11px]">
              <Package className="w-3.5 h-3.5 text-muted" /> Terjual / Target:
            </div>
            <div className="font-black text-foreground text-sm tabular-nums mt-0.5">
              {formatNumber(totalSold)} / {formatNumber(totalProduced)}{" "}
              <span className="text-[11px] font-semibold text-muted">
                (Sisa {totalRemaining})
              </span>
            </div>
          </div>

          <div>
            <div className="text-muted flex items-center gap-1 text-[11px]">
              <DollarSign className="w-3.5 h-3.5 text-forest" /> Pendapatan Riil:
            </div>
            <div className="font-black text-forest text-sm tabular-nums mt-0.5">
              {formatRupiah(totalRevenue)}
            </div>
          </div>

          <div>
            <div className="text-muted flex items-center gap-1 text-[11px]">
              <TrendingUp className="w-3.5 h-3.5 text-terracotta" /> Margin Bersih:
            </div>
            <div
              className={`font-black text-sm tabular-nums mt-0.5 ${
                netMargin >= 0 ? "text-forest" : "text-red-600"
              }`}
            >
              {netMargin >= 0 ? `+${formatRupiah(netMargin)}` : formatRupiah(netMargin)}
            </div>
          </div>

          <div>
            <div className="text-muted flex items-center gap-1 text-[11px]">
              <AlertTriangle className="w-3.5 h-3.5 text-warning" /> Potensi Limbah:
            </div>
            <div className="font-black text-terracotta text-sm tabular-nums mt-0.5">
              {formatRupiah(totalWasteHpp)}
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 border-t border-border bg-surface flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs flex items-center gap-1.5 text-muted">
            <CheckCircle2
              className={`w-4 h-4 ${isBepAchieved ? "text-forest" : "text-amber-500"}`}
            />
            <span>
              {isBepAchieved
                ? "BEP Hari Ini Telah Terpenuhi!"
                : "Pendapatan belum menutup total modal."}
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="w-1/2 sm:w-auto px-4 py-2 rounded-xl border border-border text-xs font-semibold text-muted hover:text-foreground hover:bg-background transition-colors"
            >
              Batal
            </button>
            <button
              onClick={handleSave}
              disabled={isSaved}
              className="w-1/2 sm:w-auto px-5 py-2 rounded-xl bg-forest hover:bg-forest-hover text-surface text-xs font-bold shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5 disabled:opacity-75"
            >
              {isSaved ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>Menyimpan Pembukuan...</span>
                </>
              ) : (
                <>
                  <BookOpen className="w-4 h-4" />
                  <span>Simpan & Tutup Buku (30s)</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
