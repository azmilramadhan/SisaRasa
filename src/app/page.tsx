"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Flame,
  AlertTriangle,
  ShieldCheck,
  Zap,
  RotateCcw,
  Sparkles,
  Store as StoreIcon,
  ChevronRight,
  Clock,
  Calendar,
  Filter,
  LayoutGrid,
  List,
  ArrowRight,
  TrendingUp,
  PackageCheck,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import BepSummaryCards from "@/components/BepSummaryCards";
import MenuRiskCard from "@/components/MenuRiskCard";
import ExplainabilityDrawer from "@/components/ExplainabilityDrawer";
import QuickTapModal from "@/components/QuickTapModal";
import RescueModal from "@/components/RescueModal";
import { mockStore, mockMenus, mockBatches } from "@/lib/supabase/mockDemoData";
import { calculateDailyBepAndRisk } from "@/lib/engine/bepAndRisk";
import { generateRescueBundle, BundleProposal } from "@/lib/engine/rescueBundler";
import { formatRupiah, formatNumber, formatDateIndo } from "@/lib/utils/formatters";
import { RiskLevel, MenuCategory, DailyBatch } from "@/lib/types";

export default function HomePage() {
  const [batches, setBatches] = useState<DailyBatch[]>(mockBatches);
  const [simulatedHour, setSimulatedHour] = useState<number>(19); // 19:00 WIB (menjelang tutup)
  const [selectedDrawerMenuId, setSelectedDrawerMenuId] = useState<string | null>(null);
  const [riskFilter, setRiskFilter] = useState<"all" | RiskLevel>("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | MenuCategory>("all");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [activeBundle, setActiveBundle] = useState<BundleProposal | null>(null);
  const [isQuickTapOpen, setIsQuickTapOpen] = useState<boolean>(false);
  const [isRescueModalOpen, setIsRescueModalOpen] = useState<boolean>(false);

  // Pisahkan batch aktif hari ini vs batch closed historis
  const todayBatches = useMemo(
    () => batches.filter((b) => b.status === "active"),
    [batches]
  );
  const closedBatches = useMemo(
    () => batches.filter((b) => b.status === "closed"),
    [batches]
  );

  // Evaluasi BEP & Risiko Real-time
  const bepSummary = useMemo(() => {
    return calculateDailyBepAndRisk(mockMenus, todayBatches, {
      currentHour: simulatedHour,
      operationalCloseHour: mockStore.operational_close_hour,
    });
  }, [todayBatches, simulatedHour]);

  // Menu yang sedang dibuka di ExplainabilityDrawer
  const drawerMenu = useMemo(
    () => mockMenus.find((m) => m.id === selectedDrawerMenuId) ?? null,
    [selectedDrawerMenuId]
  );

  const drawerBatch = useMemo(
    () => (drawerMenu ? todayBatches.find((b) => b.menu_id === drawerMenu.id) : null),
    [drawerMenu, todayBatches]
  );

  // Filter Menu Berdasarkan Risiko & Kategori
  const filteredItems = useMemo(() => {
    return bepSummary.items.filter((item) => {
      const matchRisk = riskFilter === "all" || item.riskLevel === riskFilter;
      const matchCategory =
        categoryFilter === "all" || item.category === categoryFilter;
      return matchRisk && matchCategory;
    });
  }, [bepSummary.items, riskFilter, categoryFilter]);

  // Handler Pemicu Bundling Rescue
  const handleTriggerRescue = (menuId: string) => {
    const assessment = bepSummary.items.find((i) => i.menuId === menuId);
    const targetMenu = mockMenus.find((m) => m.id === menuId);
    if (!assessment || !targetMenu) return;

    const bundle = generateRescueBundle(
      assessment,
      targetMenu,
      mockMenus,
      todayBatches
    );
    setActiveBundle(bundle);
    setIsRescueModalOpen(true);
  };

  // Handler Simpan Tutup Buku
  const handleSaveBatches = (updatedBatches: DailyBatch[]) => {
    setBatches(updatedBatches);
  };

  // Reset data demo ke kondisi awal
  const handleResetDemo = () => {
    setBatches(mockBatches);
    setSimulatedHour(19);
    setActiveBundle(null);
    setSelectedDrawerMenuId(null);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* 1. Header & Navigasi Utama */}
      <Navbar
        store={mockStore}
        simulatedHour={simulatedHour}
        onHourChange={setSimulatedHour}
        onResetDemo={handleResetDemo}
        onOpenQuickTap={() => setIsQuickTapOpen(true)}
        activeTab="planner"
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-7">
        {/* Banner 1-Click Demo Access untuk Juri */}
        <section
          aria-label="Mode Demo Juri"
          className="bg-surface border border-forest/20 rounded-xl p-4 sm:p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-linear-to-r from-surface via-forest-light/20 to-surface"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-forest animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-forest">
                1-Click Demo UMKM Aktif
              </span>
              <span className="text-border">•</span>
              <span className="text-xs text-muted font-medium">
                Kedai Kopi & Roti Senja
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold text-foreground tracking-tight">
              Command Center: Perencanaan Produksi & Mitigasi Limbah
            </h1>
            <p className="text-xs text-muted max-w-2xl leading-relaxed">
              Kalkulasi matematis deterministik (WMA 3-Hari & BEP Harian) mendeteksi stok berisiko sebelum kedaluwarsa dan mengunci harga paket penyelamatan di atas modal HPP.
            </p>
          </div>

          <div className="flex items-center gap-2 self-stretch sm:self-auto shrink-0">
            <button
              onClick={() => setSelectedDrawerMenuId("menu-01")}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-forest-light hover:bg-forest/10 text-forest font-bold text-xs py-2 px-3.5 rounded-lg border border-forest/30 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Bedah WMA (Risoles)</span>
            </button>
            <button
              onClick={() => {
                handleTriggerRescue("menu-01");
                setIsRescueModalOpen(true);
              }}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-terracotta hover:bg-terracotta-hover text-white font-bold text-xs py-2 px-3.5 rounded-lg shadow-xs transition-colors"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Coba Rescue</span>
            </button>
          </div>
        </section>

        {/* 2. Pilar 02 — BepSummaryCards (Titik Impas & Risiko Finansial) */}
        <section aria-labelledby="heading-bep-summary" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 id="heading-bep-summary" className="text-base font-bold text-foreground">
                Ringkasan Finansial & Titik Impas (BEP)
              </h2>
              <p className="text-xs text-muted">
                Pemantauan modal bahan baku (HPP) vs pendapatan berjalan hari ini
              </p>
            </div>
            <div className="text-xs text-muted flex items-center gap-1.5 bg-surface border border-border px-2.5 py-1 rounded-lg">
              <Calendar className="w-3.5 h-3.5 text-muted" />
              <span>{formatDateIndo(new Date().toISOString())}</span>
            </div>
          </div>

          <BepSummaryCards
            summary={bepSummary}
            operationalCloseHour={mockStore.operational_close_hour}
            currentHour={simulatedHour}
          />
        </section>

        {/* 3. Status Menu & Kontrol Filter */}
        <section aria-labelledby="heading-menu-risk" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-3">
            <div>
              <h2 id="heading-menu-risk" className="text-base font-bold text-foreground">
                Status 6 Menu & Deteksi Dini Risiko Sisa
              </h2>
              <p className="text-xs text-muted">
                Status otomatis dihitung dari rasio sisa, masa simpan produk, dan jam operasional
              </p>
            </div>

            {/* Filter Pill Tab & View Mode */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Filter Tingkat Risiko */}
              <div className="flex items-center bg-surface border border-border rounded-lg p-0.5 text-xs">
                <button
                  onClick={() => setRiskFilter("all")}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    riskFilter === "all"
                      ? "bg-foreground text-background font-bold"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  Semua ({bepSummary.items.length})
                </button>
                <button
                  onClick={() => setRiskFilter("critical")}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    riskFilter === "critical"
                      ? "bg-red-600 text-white font-bold"
                      : "text-red-700 hover:bg-red-50"
                  }`}
                >
                  Kritis ({bepSummary.criticalMenusCount})
                </button>
                <button
                  onClick={() => setRiskFilter("warning")}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    riskFilter === "warning"
                      ? "bg-amber-600 text-white font-bold"
                      : "text-amber-800 hover:bg-amber-50"
                  }`}
                >
                  Waspada ({bepSummary.warningMenusCount})
                </button>
                <button
                  onClick={() => setRiskFilter("safe")}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    riskFilter === "safe"
                      ? "bg-emerald-600 text-white font-bold"
                      : "text-emerald-800 hover:bg-emerald-50"
                  }`}
                >
                  Aman ({bepSummary.safeMenusCount})
                </button>
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center bg-surface border border-border rounded-lg p-0.5 text-xs">
                <button
                  onClick={() => setViewMode("grid")}
                  title="Tampilan Grid Card"
                  className={`p-1.5 rounded-md transition-colors ${
                    viewMode === "grid"
                      ? "bg-background text-foreground font-bold shadow-xs"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setViewMode("table")}
                  title="Tampilan Tabel Rinci"
                  className={`p-1.5 rounded-md transition-colors ${
                    viewMode === "table"
                      ? "bg-background text-foreground font-bold shadow-xs"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Grid Tampilan Menu Risk Cards */}
          {viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredItems.map((assessment) => {
                const targetMenu = mockMenus.find((m) => m.id === assessment.menuId);
                const targetBatch = todayBatches.find((b) => b.menu_id === assessment.menuId);
                if (!targetMenu || !targetBatch) return null;

                return (
                  <MenuRiskCard
                    key={assessment.menuId}
                    menu={targetMenu}
                    batch={targetBatch}
                    assessment={assessment}
                    onOpenExplainability={(id) => setSelectedDrawerMenuId(id)}
                    onTriggerRescue={handleTriggerRescue}
                    isSelected={selectedDrawerMenuId === assessment.menuId}
                  />
                );
              })}
            </div>
          ) : (
            /* Tampilan Tabel Alternatif */
            <div className="bg-surface border border-border rounded-xl overflow-x-auto shadow-xs">
              <table className="w-full text-left text-sm">
                <thead className="bg-background border-b border-border text-[11px] uppercase text-muted tracking-wider font-semibold">
                  <tr>
                    <th scope="col" className="py-3 px-4">Menu</th>
                    <th scope="col" className="py-3 px-3">Kategori</th>
                    <th scope="col" className="py-3 px-3">HPP / Jual</th>
                    <th scope="col" className="py-3 px-3">Ketahanan</th>
                    <th scope="col" className="py-3 px-3">Produksi / Terjual</th>
                    <th scope="col" className="py-3 px-3">Sisa Stok</th>
                    <th scope="col" className="py-3 px-3">Status Risiko</th>
                    <th scope="col" className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredItems.map((item) => {
                    const isCritical = item.riskLevel === "critical";
                    const isWarning = item.riskLevel === "warning";

                    return (
                      <tr
                        key={item.menuId}
                        className={`hover:bg-background/60 transition-colors ${
                          selectedDrawerMenuId === item.menuId ? "bg-forest-light/40" : ""
                        }`}
                      >
                        <td className="py-3 px-4 font-bold text-foreground">
                          {item.menuName}
                        </td>
                        <td className="py-3 px-3 text-xs text-muted">{item.category}</td>
                        <td className="py-3 px-3 text-xs tabular-nums text-muted">
                          <span className="text-foreground font-medium">{formatRupiah(item.hpp)}</span> /{" "}
                          <span className="text-forest font-semibold">{formatRupiah(item.sellingPrice)}</span>
                        </td>
                        <td className="py-3 px-3 text-xs text-muted tabular-nums">
                          {item.shelfLifeHours} Jam
                        </td>
                        <td className="py-3 px-3 text-xs tabular-nums">
                          <span className="font-bold text-foreground">{item.producedQty}</span> /{" "}
                          <span className="text-forest font-semibold">{item.soldQty}</span>
                        </td>
                        <td className="py-3 px-3 text-xs tabular-nums font-bold">
                          <span className={item.remainingQty > 0 ? "text-terracotta" : "text-muted"}>
                            {item.remainingQty} porsi
                          </span>
                        </td>
                        <td className="py-3 px-3 text-xs">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                              isCritical
                                ? "bg-red-50 text-red-700 border border-red-200"
                                : isWarning
                                ? "bg-amber-50 text-amber-800 border border-amber-200"
                                : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            }`}
                          >
                            {isCritical ? "Kritis" : isWarning ? "Waspada" : "Aman"}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedDrawerMenuId(item.menuId)}
                              className="px-2.5 py-1 text-xs border border-border rounded-lg hover:bg-background font-semibold text-foreground transition-colors"
                            >
                              Bedah WMA
                            </button>
                            {item.remainingQty > 0 && isCritical && (
                              <button
                                onClick={() => handleTriggerRescue(item.menuId)}
                                className="px-2.5 py-1 text-xs bg-terracotta hover:bg-terracotta-hover text-white rounded-lg font-bold flex items-center gap-1 shadow-xs transition-colors"
                              >
                                <Flame className="w-3 h-3" />
                                <span>Rescue</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* 4. Pilar 03 — Mesin Bundling Anti-Rugi (Rescue Preview) */}
        <section
          id="rescue-preview-section"
          aria-labelledby="heading-rescue-preview"
          className="bg-surface border border-border rounded-xl p-5 sm:p-6 space-y-4 shadow-xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-terracotta-light text-terracotta px-2 py-0.5 rounded border border-terracotta/20">
                  Pilar 03 : RESCUE
                </span>
                <span className="text-xs text-muted">Margin-Safe Lock</span>
              </div>
              <h2 id="heading-rescue-preview" className="text-base font-bold text-foreground mt-1">
                Mesin Bundling Anti-Rugi Terkunci di Atas HPP
              </h2>
            </div>
            <p className="text-xs text-muted">
              Harga paket tidak pernah dijual di bawah total modal bahan baku
            </p>
          </div>

          {activeBundle ? (
            <div className="bg-terracotta-light/40 border border-terracotta/30 rounded-xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-terracotta uppercase tracking-wider block">
                    Paket Rekomendasi Terbentuk
                  </span>
                  <h3 className="text-lg font-extrabold text-foreground">
                    {activeBundle.bundleTitle}
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-xs text-muted block">Potensi Margin Selamat:</span>
                  <span className="text-xl font-black text-forest tabular-nums">
                    +{formatRupiah(activeBundle.marginSurplusPerBundle)} / paket
                  </span>
                </div>
              </div>

              {/* Rincian Item dalam Bundle */}
              <div className="bg-surface border border-border rounded-lg p-3 space-y-2 text-xs">
                <span className="text-[11px] font-bold text-muted uppercase tracking-wider block">
                  Komposisi Paket:
                </span>
                {activeBundle.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between py-1 border-b border-border last:border-none">
                    <span className="font-semibold text-foreground">
                      {item.qty}× {item.name}
                    </span>
                    <span className="text-muted tabular-nums">
                      Modal HPP: <strong className="text-foreground">{formatRupiah(item.hpp * item.qty)}</strong> | Normal:{" "}
                      <span className="line-through">{formatRupiah(item.normal_price * item.qty)}</span>
                    </span>
                  </div>
                ))}
              </div>

              {/* Tiga Pilar Harga Matematis */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center text-xs">
                <div className="bg-surface border border-border rounded-lg p-3">
                  <span className="text-muted block text-[11px] mb-1">Total Modal HPP</span>
                  <span className="text-lg font-black tabular-nums text-foreground">
                    {formatRupiah(activeBundle.totalHpp)}
                  </span>
                </div>
                <div className="bg-surface border border-forest/30 rounded-lg p-3">
                  <span className="text-forest block text-[11px] font-bold mb-1">
                    Batas Bawah Aman (+15%)
                  </span>
                  <span className="text-lg font-black tabular-nums text-forest">
                    {formatRupiah(activeBundle.minSafePrice)}
                  </span>
                </div>
                <div className="bg-surface border border-terracotta/30 rounded-lg p-3">
                  <span className="text-terracotta block text-[11px] font-bold mb-1">
                    Harga Rescue ({activeBundle.discountPercentage}% Diskon)
                  </span>
                  <span className="text-xl font-black tabular-nums text-terracotta">
                    {formatRupiah(activeBundle.recommendedRescuePrice)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs">
                <div className="text-muted">
                  Kapasitas Rescue: <strong className="text-foreground tabular-nums">{activeBundle.targetBundles} Paket</strong> (Modal terlindungi: <strong className="text-forest tabular-nums">{formatRupiah(activeBundle.totalHppRescued)}</strong>)
                </div>
                <button
                  onClick={() => setIsRescueModalOpen(true)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 bg-forest hover:bg-forest-hover text-white font-bold text-xs py-2.5 px-4 rounded-lg shadow-sm transition-all active:scale-95"
                >
                  <PackageCheck className="w-4 h-4" />
                  <span>Buka Rescue Poster & Broadcast WA</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center border border-dashed border-border rounded-xl space-y-3 bg-background/50">
              <Zap className="w-8 h-8 text-terracotta mx-auto opacity-70" />
              <div className="text-sm font-bold text-foreground">
                Belum Ada Paket Penyelamatan Aktif
              </div>
              <p className="text-xs text-muted max-w-md mx-auto leading-relaxed">
                Pilih menu berstatus <strong>Kritis</strong> pada daftar di atas dan klik tombol{" "}
                <strong>&quot;Rescue Now&quot;</strong> untuk menghitung paket bundling anti-rugi secara matematis.
              </p>
              <button
                type="button"
                onClick={() => {
                  handleTriggerRescue("menu-01");
                  setIsRescueModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-terracotta hover:bg-terracotta-hover text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
              >
                <Flame className="w-3.5 h-3.5 text-amber-200" />
                <span>Simulasikan Rescue Risoles Mayo</span>
              </button>
            </div>
          )}
        </section>
      </main>

      {/* 5. Explainability Drawer: Bedah Hitungan WMA (Pilar 01) */}
      <ExplainabilityDrawer
        isOpen={Boolean(selectedDrawerMenuId)}
        onClose={() => setSelectedDrawerMenuId(null)}
        menu={drawerMenu}
        closedBatches={closedBatches}
        currentRemainingQty={drawerBatch?.remaining_qty ?? 0}
      />

      {/* 6. QuickTapModal: Tutup Buku 30 Detik (Fase 4) */}
      {isQuickTapOpen && (
        <QuickTapModal
          menus={mockMenus}
          batches={todayBatches}
          onClose={() => setIsQuickTapOpen(false)}
          onSaveBatches={handleSaveBatches}
        />
      )}

      {/* 7. RescueModal: Generator Bundling & Poster PNG 1:1 (Fase 4) */}
      {isRescueModalOpen && activeBundle && (
        <RescueModal
          proposal={activeBundle}
          store={mockStore}
          onClose={() => setIsRescueModalOpen(false)}
        />
      )}
    </div>
  );
}
