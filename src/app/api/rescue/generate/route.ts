import { NextRequest, NextResponse } from "next/server";
import {
  FallbackTemplateInput,
  generateLocalFallback,
} from "@/lib/engine/fallbackTemplates";

export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const {
    storeName = "Kedai Kopi & Roti Senja",
    bundleTitle = "Paket Tebus Senja",
    bundleItems = [],
    normalPrice = 50000,
    rescuePrice = 35000,
    targetBundles = 4,
    hoursLeft = 2,
    closeHour = 21,
    templateIndex = 0,
  } = body;

  const fallbackInput: FallbackTemplateInput = {
    storeName,
    bundleTitle,
    bundleItems,
    normalPrice,
    rescuePrice,
    targetBundles,
    hoursLeft,
    closeHour,
  };

  const apiKey = process.env.GEMINI_API_KEY;

  // Jika tidak ada API key, langsung kirim variasi template lokal (deterministik, 0ms latency)
  if (!apiKey) {
    const fallback = generateLocalFallback(fallbackInput, templateIndex);
    return NextResponse.json({
      success: true,
      data: {
        bundleTitle: fallback.bundleTitle,
        urgencyTagline: fallback.urgencyTagline,
        whatsappCopy: fallback.whatsappCopy,
        themeLabel: fallback.themeLabel,
        isAiGenerated: false,
        source: "local-deterministic-template",
      },
    });
  }

  // Coba panggil Gemini dengan hard limit timeout 3 detik
  try {
    const itemsText = bundleItems
      .map((i: any) => `${i.qty}x ${i.name}`)
      .join(", ");

    const prompt = `Anda adalah copywriter profesional untuk UMKM kuliner di Indonesia yang sedang menyelamatkan stok makanan fresh sore hari (Rescue Mode/Zero Food Waste).
Buat copywriting promosi WhatsApp yang sangat ramah, membujuk, ringkas, dan menggerakkan pembeli dalam bahasa Indonesia.

Data Paket:
- Nama UMKM: ${storeName}
- Judul Paket: ${bundleTitle}
- Isi Paket: ${itemsText}
- Harga Normal: Rp ${normalPrice.toLocaleString("id-ID")}
- Harga Rescue: Rp ${rescuePrice.toLocaleString("id-ID")} (Diskon Anti-Rugi)
- Sisa Waktu: ${hoursLeft} jam sampai tutup pukul ${closeHour}:00
- Kuota Tersedia: Hanya ${targetBundles} paket

Balas HANYA dengan objek JSON murni tanpa markdown triple backticks (jangan gunakan \`\`\`json):
{
  "bundleTitle": "judul paket singkat dan menggugah selera",
  "urgencyTagline": "satu kalimat penegasan urgensi waktu/kuota",
  "whatsappCopy": "teks pesan lengkap WhatsApp siap broadcast dengan formatting tebal bintang (*)"
}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(3000), // Hard timeout 3 detik sesuai spesifikasi
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500,
          },
        }),
      }
    );

    if (!res.ok) {
      throw new Error(`Gemini responded with status ${res.status}`);
    }

    const json = await res.json();
    const candidateText =
      json.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";

    const cleanedJsonStr = candidateText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    const parsed = JSON.parse(cleanedJsonStr);

    if (parsed.whatsappCopy && parsed.bundleTitle) {
      return NextResponse.json({
        success: true,
        data: {
          bundleTitle: parsed.bundleTitle,
          urgencyTagline:
            parsed.urgencyTagline || `⚡ KUOTA HANYA ${targetBundles} PAKET TERSISA!`,
          whatsappCopy: parsed.whatsappCopy,
          themeLabel: "🤖 Gemini AI (Real-time)",
          isAiGenerated: true,
          source: "gemini-api",
        },
      });
    }

    throw new Error("Invalid structure from Gemini");
  } catch {
    // Fallback otomatis jika timeout 3s, kuota habis, atau error parsing
    const fallback = generateLocalFallback(fallbackInput, templateIndex);
    return NextResponse.json({
      success: true,
      data: {
        bundleTitle: fallback.bundleTitle,
        urgencyTagline: fallback.urgencyTagline,
        whatsappCopy: fallback.whatsappCopy,
        themeLabel: fallback.themeLabel,
        isAiGenerated: false,
        source: "fallback-after-error",
      },
    });
  }
}
