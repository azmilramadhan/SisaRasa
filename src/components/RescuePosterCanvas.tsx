"use client";

import React, { forwardRef } from "react";
import { BundleItem } from "@/lib/types";
import { formatRupiah } from "@/lib/utils/formatters";
import { Sparkles, ShieldCheck, Clock, PackageCheck } from "lucide-react";

export interface RescuePosterCanvasProps {
  storeName: string;
  bundleTitle: string;
  items: BundleItem[];
  normalPrice: number;
  rescuePrice: number;
  totalHpp: number;
  targetBundles: number;
  urgencyTagline?: string;
  closeHour?: number;
}

export const RescuePosterCanvas = forwardRef<HTMLDivElement, RescuePosterCanvasProps>(
  (
    {
      storeName,
      bundleTitle,
      items,
      normalPrice,
      rescuePrice,
      totalHpp,
      targetBundles,
      urgencyTagline = "⚡ FLASH RESCUE MALAM INI",
      closeHour = 21,
    },
    ref
  ) => {
    const discountPct =
      normalPrice > 0
        ? Math.round(((normalPrice - rescuePrice) / normalPrice) * 100)
        : 30;

    const timeFormatted = `${String(closeHour).padStart(2, "0")}:00`;

    return (
      <div
        ref={ref}
        id="rescue-poster-canvas"
        className="w-[480px] h-[480px] bg-[#FAF9F6] text-[#2D312E] p-6 rounded-2xl border-4 border-[#0F5132] shadow-2xl flex flex-col justify-between relative overflow-hidden select-none font-sans"
        style={{
          boxSizing: "border-box",
        }}
      >
        {/* Background Decorative Rings */}
        <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#0F5132]/5 pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-[#D95D39]/5 pointer-events-none" />

        {/* Top Header Bar */}
        <div className="relative z-10 flex items-center justify-between border-b-2 border-[#0F5132]/20 pb-3">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-[#0F5132] text-white flex items-center justify-center font-black text-sm shadow">
              SR
            </div>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#0F5132]">
                SisaRasa Rescue
              </div>
              <div className="text-sm font-bold text-[#1F2421] truncate max-w-[220px]">
                {storeName}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-[#D95D39] text-white text-xs font-black px-2.5 py-1 rounded-full shadow-sm animate-pulse">
            <Sparkles className="w-3.5 h-3.5" />
            <span>HEMAT {discountPct}%</span>
          </div>
        </div>

        {/* Urgency Pill */}
        <div className="relative z-10 my-2">
          <div className="bg-[#D97706]/15 border border-[#D97706]/40 text-[#92400E] px-3 py-1 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 text-center shadow-xs">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{urgencyTagline.toUpperCase()}</span>
          </div>
        </div>

        {/* Main Bundle Info & Menu List */}
        <div className="relative z-10 flex-1 flex flex-col justify-center my-1 bg-white/90 rounded-xl p-3.5 border border-[#E5E7EB] shadow-xs">
          <h2 className="text-base font-black text-[#0F5132] leading-tight line-clamp-2 mb-2 text-center">
            {bundleTitle}
          </h2>

          <div className="space-y-1.5">
            {items.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between text-xs bg-[#FAF9F6] px-2.5 py-1.5 rounded-lg border border-gray-100"
              >
                <div className="flex items-center gap-1.5 font-bold text-gray-800">
                  <span className="h-4 w-4 rounded-full bg-[#0F5132] text-white text-[10px] flex items-center justify-center font-black">
                    {item.qty}
                  </span>
                  <span className="truncate max-w-[240px]">{item.name}</span>
                </div>
                <span className="text-[11px] text-gray-500 font-medium tabular-nums">
                  ~{formatRupiah(item.normal_price * item.qty)}~
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Price & Guarantee Box */}
        <div className="relative z-10 bg-gradient-to-r from-[#0F5132] to-[#166534] text-white rounded-xl p-3.5 shadow-md flex items-center justify-between">
          <div>
            <div className="text-[10px] text-emerald-200 font-semibold uppercase tracking-wider">
              Harga Coret: <span className="line-through text-gray-300 font-normal">{formatRupiah(normalPrice)}</span>
            </div>
            <div className="text-2xl font-black tracking-tight text-white tabular-nums drop-shadow-sm">
              {formatRupiah(rescuePrice)}
            </div>
          </div>

          <div className="text-right">
            <div className="inline-flex items-center gap-1 bg-white/15 px-2 py-0.5 rounded text-[10px] font-bold text-emerald-100 mb-0.5">
              <PackageCheck className="w-3 h-3 text-emerald-300" />
              <span>Sisa {targetBundles} Paket</span>
            </div>
            <div className="text-[9px] text-emerald-200/90 flex items-center justify-end gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-300" />
              <span>Terkunci di atas HPP ({formatRupiah(totalHpp)})</span>
            </div>
          </div>
        </div>

        {/* Footer Call To Action */}
        <div className="relative z-10 pt-2 flex items-center justify-between text-[10px] text-gray-600 font-medium border-t border-[#0F5132]/15">
          <div className="flex items-center gap-1 text-[#0F5132] font-bold">
            <span>● 100% Higienis & Fresh Hari Ini</span>
          </div>
          <div>
            Tutup pukul <strong className="text-gray-900">{timeFormatted}</strong> • Pesan via WhatsApp
          </div>
        </div>
      </div>
    );
  }
);

RescuePosterCanvas.displayName = "RescuePosterCanvas";
