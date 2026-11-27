"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { BundleProposal } from "@/lib/engine/rescueBundler";
import { Store } from "@/lib/types";
import { formatRupiah } from "@/lib/utils/formatters";
import { RescuePosterCanvas } from "./RescuePosterCanvas";
import { toPng } from "html-to-image";
import {
  X,
  Sparkles,
  Download,
  Copy,
  Check,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Bot,
  RefreshCw,
  Package,
  Layers,
} from "lucide-react";
import {
  getAllFallbackVariations,
  FallbackTemplateResult,
} from "@/lib/engine/fallbackTemplates";

interface RescueModalProps {
  proposal: BundleProposal;
  store: Store;
  onClose: () => void;
  onSaveCampaign?: (proposal: BundleProposal, copyWa: string) => void;
}

export default function RescueModal({
  proposal,
  store,
  onClose,
  onSaveCampaign,
}: RescueModalProps) {
  const posterRef = useRef<HTMLDivElement>(null);

  // State parameter bundling yang dapat diatur UMKM
  const [targetBundles, setTargetBundles] = useState<number>(proposal.targetBundles);
  const [customPrice, setCustomPrice] = useState<number>(proposal.recommendedRescuePrice);
  const [selectedThemeIndex, setSelectedThemeIndex] = useState<number>(0);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  // Variasi template lokal
  const fallbackVariations = getAllFallbackVariations({
    storeName: store.store_name,
    bundleTitle: proposal.bundleTitle,
    bundleItems: proposal.items,
    normalPrice: proposal.normalPrice,
    rescuePrice: customPrice,
    targetBundles,
    closeHour: store.operational_close_hour,
  });

  const [currentCopy, setCurrentCopy] = useState<FallbackTemplateResult>(
    fallbackVariations[0]
  );
  const [isAiGenerated, setIsAiGenerated] = useState<boolean>(false);

  // Sinkronisasi copywriting ketika harga atau kuota berubah
  useEffect(() => {
    if (!isAiGenerated) {
      const vars = getAllFallbackVariations({
        storeName: store.store_name,
        bundleTitle: proposal.bundleTitle,
        bundleItems: proposal.items,
        normalPrice: proposal.normalPrice,
        rescuePrice: customPrice,
        targetBundles,
        closeHour: store.operational_close_hour,
      });
      setCurrentCopy(vars[selectedThemeIndex] || vars[0]);
    }
  }, [customPrice, targetBundles, selectedThemeIndex, isAiGenerated, proposal, store]);

  // Validasi Kunci Batas Bawah HPP (Margin-Safe Lock)
  const isBelowHpp = customPrice < proposal.totalHpp;
  const isBelowMinSafe = customPrice < proposal.minSafePrice;
  const discountPercent =
    proposal.normalPrice > 0
      ? Math.round(((proposal.normalPrice - customPrice) / proposal.normalPrice) * 100)
      : 0;

  // Handler ganti tema lokal
  const handleSelectTheme = (idx: number) => {
    setSelectedThemeIndex(idx);
    setIsAiGenerated(false);
    const vars = getAllFallbackVariations({
      storeName: store.store_name,
      bundleTitle: proposal.bundleTitle,
      bundleItems: proposal.items,
      normalPrice: proposal.normalPrice,
      rescuePrice: customPrice,
      targetBundles,
      closeHour: store.operational_close_hour,
    });
    setCurrentCopy(vars[idx]);
  };

  // Handler Generate via API Gemini (dengan fallback otomatis)
  const handleGenerateAi = async () => {
    setIsAiLoading(true);
    try {
      const res = await fetch("/api/rescue/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeName: store.store_name,
          bundleTitle: proposal.bundleTitle,
          bundleItems: proposal.items,
          normalPrice: proposal.normalPrice,
          rescuePrice: customPrice,
          targetBundles,
          hoursLeft: Math.max(1, store.operational_close_hour - 19),
          closeHour: store.operational_close_hour,
          templateIndex: selectedThemeIndex,
        }),
      });

      const json = await res.json();
      if (json.success && json.data) {
        setCurrentCopy({
          bundleTitle: json.data.bundleTitle,
          urgencyTagline: json.data.urgencyTagline,
          whatsappCopy: json.data.whatsappCopy,
          theme: "flash_urgent",
          themeLabel: json.data.themeLabel || "🤖 Gemini AI",
        });
        setIsAiGenerated(Boolean(json.data.isAiGenerated));
      }
    } catch {
      // API route sudah menjamin fallback, ini safety net tambahan
      setIsAiGenerated(false);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Handler Salin Teks WhatsApp
  const handleCopyWa = useCallback(() => {
    if (!currentCopy.whatsappCopy) return;
    navigator.clipboard.writeText(currentCopy.whatsappCopy);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  }, [currentCopy]);

  // Handler Buka Langsung di WhatsApp Web/App
  const handleShareWa = () => {
    if (!currentCopy.whatsappCopy) return;
    const url = `https://wa.me/?text=${encodeURIComponent(currentCopy.whatsappCopy)}`;
    window.open(url, "_blank");
  };

  // Handler Unduh Poster PNG Instan
  const handleDownloadPng = async () => {
    if (!posterRef.current) return;
    setIsDownloading(true);
    try {
      const dataUrl = await toPng(posterRef.current, {
        cacheBust: true,
        pixelRatio: 2, // Ekspor resolusi tinggi 2x (960x960 px) untuk poster jernih
      });
      const link = document.createElement("a");
      const filename = `rescue-${proposal.criticalMenuName
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "-")}.png`;
      link.download = filename;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Gagal mengekspor poster:", err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-surface rounded-2xl border border-border max-w-5xl w-full shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-gradient-to-r from-forest/10 via-surface to-terracotta/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-forest text-surface font-black">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-foreground">
                Rescue Generator & Poster Kreatif
              </h2>
              <p className="text-xs text-muted">
                Pilar 03 SisaRasa: Bundling anti-rugi & kampanye penjualan kilat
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

        {/* Modal Body: 2 Kolom (Kiri: Parameter & Teks, Kanan: Live Poster Preview) */}
        <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 max-h-[82vh] overflow-y-auto">
          {/* Kolom Kiri: Konfigurasi Harga Aman & Copywriting WA (7 Cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* 1. Pengaturan Harga & Kunci Batas Bawah HPP */}
            <div className="p-4 rounded-xl border border-border bg-background/50 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-forest" />
                  Kunci Batas Aman Margin (HPP Lock)
                </span>
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    isBelowHpp
                      ? "bg-red-100 text-red-700 border border-red-300"
                      : isBelowMinSafe
                      ? "bg-amber-100 text-amber-800 border border-amber-300"
                      : "bg-forest-light text-forest border border-forest/20"
                  }`}
                >
                  {isBelowHpp
                    ? "BAHAYA: Di Bawah Modal!"
                    : `Diskon ${discountPercent}%`}
                </span>
              </div>

              {/* Slider & Angka Harga Rescue */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-muted">Harga Jual Rescue Paket:</span>
                  <span className="text-sm font-black text-foreground tabular-nums">
                    {formatRupiah(customPrice)}
                  </span>
                </div>
                <input
                  type="range"
                  min={proposal.totalHpp}
                  max={proposal.normalPrice}
                  step={500}
                  value={customPrice}
                  onChange={(e) => setCustomPrice(Number(e.target.value))}
                  className="w-full accent-forest cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-muted font-medium mt-1">
                  <span className="text-red-600 font-bold">
                    Floor HPP: {formatRupiah(proposal.totalHpp)}
                  </span>
                  <span className="text-forest font-bold">
                    Rekomendasi: {formatRupiah(proposal.recommendedRescuePrice)}
                  </span>
                  <span>Normal: {formatRupiah(proposal.normalPrice)}</span>
                </div>
              </div>

              {/* Warning jika mendekati atau di bawah HPP */}
              {isBelowHpp ? (
                <div className="flex items-start gap-2 p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
                  <span>
                    Harga tidak boleh di bawah HPP ({formatRupiah(proposal.totalHpp)}).
                    SisaRasa mengunci sistem agar UMKM tidak mengalami kerugian bahan!
                  </span>
                </div>
              ) : (
                <div className="flex items-center justify-between text-xs p-2 rounded-lg bg-forest/5 border border-forest/15 text-forest">
                  <span className="font-semibold">
                    Surplus Margin Bersih: +{formatRupiah(customPrice - proposal.totalHpp)} / paket
                  </span>
                  <span className="font-bold tabular-nums">
                    Total Aman: +{formatRupiah((customPrice - proposal.totalHpp) * targetBundles)}
                  </span>
                </div>
              )}

              {/* Target Jumlah Paket */}
              <div className="flex items-center justify-between pt-1 text-xs">
                <span className="text-muted flex items-center gap-1.5 font-medium">
                  <Package className="w-3.5 h-3.5 text-muted" /> Target Kuota Paket:
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setTargetBundles((prev) => Math.max(1, prev - 1))}
                    className="w-6 h-6 rounded bg-surface border border-border font-bold hover:bg-background"
                  >
                    -
                  </button>
                  <span className="font-bold text-foreground w-6 text-center tabular-nums">
                    {targetBundles}
                  </span>
                  <button
                    onClick={() => setTargetBundles((prev) => prev + 1)}
                    className="w-6 h-6 rounded bg-surface border border-border font-bold hover:bg-background"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* 2. Pilihan Variasi Copywriting (5 Template Lokal + AI Real-time) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-forest" />
                  Gaya Copywriting WhatsApp:
                </label>
                <button
                  onClick={handleGenerateAi}
                  disabled={isAiLoading}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-terracotta bg-terracotta/10 hover:bg-terracotta/20 px-2 py-0.5 rounded border border-terracotta/30 transition-colors disabled:opacity-50"
                >
                  {isAiLoading ? (
                    <RefreshCw className="w-3 h-3 animate-spin" />
                  ) : (
                    <Bot className="w-3 h-3" />
                  )}
                  <span>Generate via Gemini</span>
                </button>
              </div>

              {/* Tabs 5 Variasi Template */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-xs">
                {fallbackVariations.map((v, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectTheme(idx)}
                    className={`px-2 py-1.5 rounded-lg border text-left font-semibold truncate transition-all ${
                      selectedThemeIndex === idx && !isAiGenerated
                        ? "bg-forest text-surface border-forest shadow-xs"
                        : "bg-surface border-border text-muted hover:text-foreground hover:bg-background"
                    }`}
                  >
                    {v.themeLabel}
                  </button>
                ))}
              </div>

              {/* Preview Box Teks WhatsApp */}
              <div className="relative mt-2">
                <textarea
                  readOnly
                  rows={7}
                  value={currentCopy.whatsappCopy}
                  className="w-full text-xs font-mono bg-background p-3 rounded-xl border border-border text-foreground focus:outline-none resize-none leading-relaxed"
                />
                <div className="absolute top-2 right-2 flex items-center gap-1">
                  <button
                    onClick={handleCopyWa}
                    className="flex items-center gap-1 bg-surface border border-border shadow-xs hover:bg-background text-foreground text-[11px] font-semibold px-2 py-1 rounded-md transition-all active:scale-95"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-forest" />
                        <span className="text-forest font-bold">Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-muted" />
                        <span>Salin Teks</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleShareWa}
                    title="Kirim Langsung ke WhatsApp"
                    className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold px-2 py-1 rounded-md shadow-xs transition-all active:scale-95"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Kirim WA</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Live Poster Preview & Download (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col items-center justify-between space-y-4">
            <div className="w-full flex items-center justify-between text-xs font-bold text-foreground">
              <span>Live Poster 1:1 (Siap Sosmed):</span>
              <span className="text-[10px] text-muted font-normal">
                Format Instagram / WA Status
              </span>
            </div>

            {/* Container Poster dengan Skalasi Responsif */}
            <div className="w-full flex justify-center items-center overflow-hidden rounded-2xl bg-neutral-100 p-2 border border-border shadow-inner">
              <div className="origin-top scale-[0.68] sm:scale-[0.74] md:scale-[0.78] my-[-65px] sm:my-[-50px]">
                <RescuePosterCanvas
                  ref={posterRef}
                  storeName={store.store_name}
                  bundleTitle={currentCopy.bundleTitle}
                  items={proposal.items}
                  normalPrice={proposal.normalPrice}
                  rescuePrice={customPrice}
                  totalHpp={proposal.totalHpp}
                  targetBundles={targetBundles}
                  urgencyTagline={currentCopy.urgencyTagline}
                  closeHour={store.operational_close_hour}
                />
              </div>
            </div>

            {/* Action Buttons: Unduh Poster PNG & Simpan Kampanye */}
            <div className="w-full space-y-2 pt-2">
              <button
                onClick={handleDownloadPng}
                disabled={isDownloading}
                className="w-full flex items-center justify-center gap-2 bg-terracotta hover:bg-terracotta-hover text-surface text-sm font-bold py-2.5 px-4 rounded-xl shadow-md transition-all active:scale-98 disabled:opacity-50"
              >
                {isDownloading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>{isDownloading ? "Memproses PNG..." : "Unduh Poster PNG Instan"}</span>
              </button>

              {onSaveCampaign && (
                <button
                  onClick={() => {
                    const finalProposal: BundleProposal = {
                      ...proposal,
                      recommendedRescuePrice: customPrice,
                      targetBundles,
                      bundleTitle: currentCopy.bundleTitle,
                    };
                    onSaveCampaign(finalProposal, currentCopy.whatsappCopy);
                    onClose();
                  }}
                  className="w-full py-2 px-3 text-xs font-bold text-forest hover:bg-forest-light border border-forest/30 rounded-xl transition-colors text-center"
                >
                  Simpan ke Daftar Kampanye Aktif
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
