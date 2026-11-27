"use client";

import React, { useState, useEffect } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { formatRupiah } from "@/lib/utils/formatters";

export interface ImpactDailyData {
  date: string;
  displayDate: string;
  moneySavedRp: number; // Rupiah margin HPP yang diselamatkan
  potentialLossRp: number; // Potensi rugi total jika dibuang
  portionsSaved: number; // Jumlah porsi diselamatkan
  foodWeightKg: number; // Estimasi bobot (kg) limbah dicegah
}

interface ImpactChartProps {
  data: ImpactDailyData[];
}

export default function ImpactChart({ data }: ImpactChartProps) {
  const [mounted, setMounted] = useState(false);
  const [metricMode, setMetricMode] = useState<"financial" | "waste">("financial");

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-72 sm:h-80 bg-background rounded-xl border border-border flex items-center justify-center text-xs text-muted">
        Memuat visualisasi data dampak...
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Tombol Alih Metrik */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="text-xs text-muted">
          Visualisasi 7 hari terakhir:
          {metricMode === "financial"
            ? " Margin HPP Terselamatkan vs Nilai Potensi Rugi Ditekan (Rp)"
            : " Volume Porsi & Bobot Limbah Pangan Dicegah (Kg)"}
        </div>
        <div className="flex items-center bg-background border border-border rounded-lg p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMetricMode("financial")}
            className={`px-2.5 py-1 rounded-md transition-colors ${
              metricMode === "financial"
                ? "bg-surface text-forest font-bold shadow-xs"
                : "text-muted hover:text-foreground"
            }`}
          >
            Nilai Rupiah (Rp)
          </button>
          <button
            type="button"
            onClick={() => setMetricMode("waste")}
            className={`px-2.5 py-1 rounded-md transition-colors ${
              metricMode === "waste"
                ? "bg-surface text-forest font-bold shadow-xs"
                : "text-muted hover:text-foreground"
            }`}
          >
            Volume Pangan (Kg & Porsi)
          </button>
        </div>
      </div>

      {/* Kontainer Grafik Recharts */}
      <div className="w-full h-72 sm:h-84 bg-surface rounded-xl border border-border p-3 sm:p-4">
        <ResponsiveContainer width="100%" height="100%">
          {metricMode === "financial" ? (
            <ComposedChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSaved" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0F5132" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#0F5132" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorLoss" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#D95D39" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#D95D39" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F0EE" vertical={false} />
              <XAxis
                dataKey="displayDate"
                stroke="#9CA3AF"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: "#E5E7EB" }}
              />
              <YAxis
                stroke="#9CA3AF"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `Rp ${val / 1000}k`}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const item = payload[0].payload as ImpactDailyData;
                    return (
                      <div className="bg-surface border border-border rounded-lg shadow-lg p-3 text-xs space-y-1.5 min-w-[200px]">
                        <p className="font-bold text-foreground border-b border-border pb-1">
                          {label} ({item.date})
                        </p>
                        <div className="flex items-center justify-between text-forest font-semibold">
                          <span>Margin Terselamatkan:</span>
                          <span className="tabular-nums">{formatRupiah(item.moneySavedRp)}</span>
                        </div>
                        <div className="flex items-center justify-between text-terracotta font-medium">
                          <span>Potensi Rugi Ditekan:</span>
                          <span className="tabular-nums">{formatRupiah(item.potentialLossRp)}</span>
                        </div>
                        <div className="flex items-center justify-between text-muted pt-1 border-t border-border">
                          <span>Porsi Diselamatkan:</span>
                          <span className="font-semibold text-foreground tabular-nums">
                            {item.portionsSaved} porsi
                          </span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend
                verticalAlign="top"
                align="right"
                wrapperStyle={{ paddingBottom: 10, fontSize: 12 }}
                formatter={(value) => {
                  if (value === "moneySavedRp") return "Margin Terselamatkan (HPP)";
                  if (value === "potentialLossRp") return "Potensi Rugi Ditekan";
                  return value;
                }}
              />
              <Bar
                dataKey="potentialLossRp"
                name="potentialLossRp"
                fill="#D95D39"
                radius={[4, 4, 0, 0]}
                barSize={20}
                opacity={0.85}
              />
              <Area
                type="monotone"
                dataKey="moneySavedRp"
                name="moneySavedRp"
                stroke="#0F5132"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorSaved)"
              />
            </ComposedChart>
          ) : (
            <ComposedChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="colorKg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0F5132" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#0F5132" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F0EE" vertical={false} />
              <XAxis
                dataKey="displayDate"
                stroke="#9CA3AF"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: "#E5E7EB" }}
              />
              <YAxis
                yAxisId="left"
                stroke="#9CA3AF"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `${val} porsi`}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#9CA3AF"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `${val} kg`}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const item = payload[0].payload as ImpactDailyData;
                    return (
                      <div className="bg-surface border border-border rounded-lg shadow-lg p-3 text-xs space-y-1.5 min-w-[200px]">
                        <p className="font-bold text-foreground border-b border-border pb-1">
                          {label} ({item.date})
                        </p>
                        <div className="flex items-center justify-between text-forest font-semibold">
                          <span>Porsi Diselamatkan:</span>
                          <span className="tabular-nums">{item.portionsSaved} porsi</span>
                        </div>
                        <div className="flex items-center justify-between text-amber-700 font-semibold">
                          <span>Bobot Pangan:</span>
                          <span className="tabular-nums">{item.foodWeightKg.toFixed(2)} kg</span>
                        </div>
                        <div className="flex items-center justify-between text-muted pt-1 border-t border-border">
                          <span>Rupiah Margin:</span>
                          <span className="font-semibold text-foreground tabular-nums">
                            {formatRupiah(item.moneySavedRp)}
                          </span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend
                verticalAlign="top"
                align="right"
                wrapperStyle={{ paddingBottom: 10, fontSize: 12 }}
                formatter={(value) => {
                  if (value === "portionsSaved") return "Porsi Makanan Dicegah";
                  if (value === "foodWeightKg") return "Bobot Sampah Organik (Kg)";
                  return value;
                }}
              />
              <Bar
                yAxisId="left"
                dataKey="portionsSaved"
                name="portionsSaved"
                fill="#0F5132"
                radius={[4, 4, 0, 0]}
                barSize={20}
              />
              <Area
                yAxisId="right"
                type="monotone"
                dataKey="foodWeightKg"
                name="foodWeightKg"
                stroke="#D97706"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorKg)"
              />
            </ComposedChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
