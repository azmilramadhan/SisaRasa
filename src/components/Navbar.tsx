"use client";

import React from "react";
import Link from "next/link";
import { Store as StoreIcon, Clock, Sparkles, BookOpen, BarChart3, RotateCcw } from "lucide-react";
import { Store } from "@/lib/types";

interface NavbarProps {
  store: Store;
  simulatedHour: number;
  onHourChange: (hour: number) => void;
  onOpenQuickTap?: () => void;
  onResetDemo?: () => void;
  activeTab?: "planner" | "impact";
}

export default function Navbar({
  store,
  simulatedHour,
  onHourChange,
  onOpenQuickTap,
  onResetDemo,
  activeTab = "planner",
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Logo & Identitas UMKM */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="h-9 w-9 rounded-lg bg-forest text-surface flex items-center justify-center font-bold text-lg shadow-sm group-hover:bg-forest-hover transition-colors">
              SR
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base tracking-tight text-foreground">SisaRasa</span>
                <span className="text-[10px] font-semibold bg-forest-light text-forest px-1.5 py-0.5 rounded border border-forest/20">
                  Techcomfest 2027
                </span>
              </div>
              <p className="text-xs text-muted flex items-center gap-1">
                <StoreIcon className="w-3 h-3 text-muted" />
                <span>{store.store_name}</span>
                <span className="text-border">•</span>
                <span className="text-[11px]">Tutup {store.operational_close_hour}:00 WIB</span>
              </p>
            </div>
          </Link>
        </div>

        {/* Tab Navigasi & Kontrol Operasional */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Navigation links */}
          <nav className="flex items-center bg-background border border-border rounded-lg p-0.5 text-xs font-medium">
            <Link
              href="/"
              className={`px-3 py-1.5 rounded-md transition-all ${
                activeTab === "planner"
                  ? "bg-surface text-forest font-semibold shadow-xs"
                  : "text-muted hover:text-foreground"
              }`}
            >
              Command Center
            </Link>
            <Link
              href="/impact"
              className={`px-3 py-1.5 rounded-md flex items-center gap-1 transition-all ${
                activeTab === "impact"
                  ? "bg-surface text-forest font-semibold shadow-xs"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Dampak Finansial</span>
            </Link>
          </nav>

          {/* Pengatur Jam Simulasi Operasional */}
          <div className="flex items-center gap-1.5 bg-background border border-border px-2.5 py-1 rounded-lg text-xs">
            <Clock className="w-3.5 h-3.5 text-terracotta" />
            <span className="text-muted hidden sm:inline">Simulasi:</span>
            <select
              aria-label="Pilih jam simulasi operasional"
              value={simulatedHour}
              onChange={(e) => onHourChange(Number(e.target.value))}
              className="bg-transparent font-semibold text-foreground text-xs focus:outline-none cursor-pointer"
            >
              <option value={14}>14:00 (Siang / Normal)</option>
              <option value={18}>18:00 (Sore / Waspada)</option>
              <option value={19}>19:00 (Malam / Kritis)</option>
              <option value={20}>20:00 (H-1 Jam Tutup)</option>
            </select>
          </div>

          {/* Reset Demo Data Button */}
          {onResetDemo && (
            <button
              onClick={onResetDemo}
              title="Reset data demo ke awal"
              className="p-1.5 rounded-lg border border-border bg-surface text-muted hover:text-foreground hover:bg-background transition-colors text-xs flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Reset Demo</span>
            </button>
          )}

          {/* Tombol Tutup Buku 30 Detik (Fase 4 trigger) */}
          <button
            onClick={onOpenQuickTap}
            className="flex items-center gap-1.5 bg-forest hover:bg-forest-hover text-surface text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm transition-all active:scale-95"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Tutup Buku 30s</span>
          </button>
        </div>
      </div>
    </header>
  );
}
