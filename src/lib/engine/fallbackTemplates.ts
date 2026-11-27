import { BundleItem } from "../types";
import { formatRupiah } from "../utils/formatters";

export interface FallbackTemplateInput {
  storeName: string;
  bundleTitle: string;
  bundleItems: BundleItem[];
  normalPrice: number;
  rescuePrice: number;
  targetBundles: number;
  hoursLeft?: number;
  closeHour?: number;
}

export interface FallbackTemplateResult {
  bundleTitle: string;
  urgencyTagline: string;
  whatsappCopy: string;
  theme: "flash_urgent" | "promo_hemat" | "sahabat_mahasiswa" | "berkah_berbagi" | "anti_mubazir";
  themeLabel: string;
}

export function generateLocalFallback(
  input: FallbackTemplateInput,
  themeIndex: number = 0
): FallbackTemplateResult {
  const variations = getAllFallbackVariations(input);
  const safeIndex = Math.abs(themeIndex) % variations.length;
  return variations[safeIndex];
}

export function getAllFallbackVariations(
  input: FallbackTemplateInput
): FallbackTemplateResult[] {
  const {
    storeName,
    bundleTitle,
    bundleItems,
    normalPrice,
    rescuePrice,
    targetBundles,
    hoursLeft = 2,
    closeHour = 21,
  } = input;

  const itemsListStr = bundleItems
    .map((item) => `• ${item.qty}x ${item.name}`)
    .join("\n");

  const discountPercent =
    normalPrice > 0
      ? Math.round(((normalPrice - rescuePrice) / normalPrice) * 100)
      : 30;

  const timeFormatted = `${String(closeHour).padStart(2, "0")}:00`;

  return [
    // 1. Flash Rescue Senja (Urgent)
    {
      theme: "flash_urgent",
      themeLabel: "⚡ Flash Senja (Urgent)",
      bundleTitle: bundleTitle || `Paket Flash Rescue Senja`,
      urgencyTagline: `⚡ HANYA TERSISA ${hoursLeft} JAM SAMPAI PUKUL ${timeFormatted}!`,
      whatsappCopy: `*🚨 FLASH RESCUE SENJA DI ${storeName.toUpperCase()}! 🚨*

Halo Sahabat Rasa!
Sebelum dapur tutup pukul ${timeFormatted}, kami buka kesempatan tebus murah paket spesial fresh produksi hari ini:

🍱 *${bundleTitle}*
Isi Paket:
${itemsListStr}

💵 Harga Normal: ~${formatRupiah(normalPrice)}~
🔥 *Harga Rescue: HANYA ${formatRupiah(rescuePrice)}* (Hemat ${discountPercent}%)

⚠️ *Hanya tersedia ${targetBundles} paket saja!*
Siapa cepat dia dapat. Dijamin 100% higienis & fresh hari ini.

👉 *Pesan & Amankan Porsi Anda:*
Ketik *"TEBUS SENJA"* dan kirim ke pesan ini sekarang juga!

📍 Ambil langsung di ${storeName}`,
    },

    // 2. Promo Hemat Manis (Friendly & Santai)
    {
      theme: "promo_hemat",
      themeLabel: "🍯 Promo Manis (Ramah & Santai)",
      bundleTitle: bundleTitle || `Paket Hemat Sore Senja`,
      urgencyTagline: `🏷️ HEMAT ${discountPercent}% UNTUK MAKAN MALAM KAMU`,
      whatsappCopy: `*Sore-sore gini enaknya ngemil enak tanpa boros! ✨*

Kabar baik dari *${storeName}*! Malam ini kami punya penawaran hemat spesial penutup hari:

✨ *${bundleTitle}*
${itemsListStr}

Harga Spesial:
❌ Bukan ${formatRupiah(normalPrice)}
✅ *Cuma ${formatRupiah(rescuePrice)} aja!*

Stoknya terbatas cuma ada *${targetBundles} paket* ya kak. Cocok banget buat nemenin santai malam atau makan bareng keluarga.

Ketik *"MAU PAKET HEMAT"* untuk langsung reservasi sebelum kehabisan yaa! 🛵 Terima kasih banyak sudah mendukung UMKM lokal!`,
    },

    // 3. Sahabat Mahasiswa & Pekerja (Ekonomis & Kenyang)
    {
      theme: "sahabat_mahasiswa",
      themeLabel: "🎓 Sahabat Mahasiswa (Ekonomis)",
      bundleTitle: bundleTitle || `Paket Kenyang Akhir Bulan`,
      urgencyTagline: `🎓 MENU MEWAH HARGA KOSAN - KUOTA ${targetBundles} PAKET`,
      whatsappCopy: `*Solusi Lapar Akhir Bulan Tetap Bergizi & Mantap! 🍱🔥*

Halo pejuang tugas & kerjaan! Malam ini *${storeName}* bagi-bagi porsi hemat anti-boncos:

📦 *${bundleTitle}*
Menu Mantap:
${itemsListStr}

💸 Harga Asli: ~${formatRupiah(normalPrice)}~
🏷️ *Tebus Murah Cuma: ${formatRupiah(rescuePrice)}!*

Cuma ada *${targetBundles} paket* malam ini sampai pukul ${timeFormatted}.
Cocok buat makan rame-rame bareng temen kos atau tim lembur!

Balas pesan ini: *"AMANKAN SATU KAK"* biar langsung kami siapkan. Yuk gercep sebelum ludes! 🙌`,
    },

    // 4. Berkah Berbagi (Hangat & Syukur)
    {
      theme: "berkah_berbagi",
      themeLabel: "🤲 Berkah Berbagi (Hangat)",
      bundleTitle: bundleTitle || `Paket Berkah Senja`,
      urgencyTagline: `🤲 BERKAH MAKAN MALAM BERKUALITAS`,
      whatsappCopy: `*Bismillah, Berkah Sore Menjelang Malam 🌙*

Dari dapur *${storeName}*, seluruh hidangan fresh hari ini telah dimasak sepenuh hati. Untuk menutup hari dengan penuh berkah dan rasa syukur, kami persembahkan paket tebus hemat:

🍱 *${bundleTitle}*
${itemsListStr}

✨ Nilai Normal: ~${formatRupiah(normalPrice)}~
✨ *Infaq / Tebus Hemat: ${formatRupiah(rescuePrice)}*

Tersedia *${targetBundles} paket* untuk tetangga dan sahabat tercinta hingga pukul ${timeFormatted}.
Semoga hidangan ini membawa kebaikan dan kehangatan di meja makan Anda.

Silakan balas pesan ini untuk memesan atau mengambil di kedai. Jazakumullah khairan! 🙏`,
    },

    // 5. Anti-Mubazir / Pangan Lestari (Zero Food Waste)
    {
      theme: "anti_mubazir",
      themeLabel: "🌱 Penyelamat Pangan (Zero Waste)",
      bundleTitle: bundleTitle || `Paket Zero-Waste Rescue`,
      urgencyTagline: `🌱 SELAMATKAN PANGAN BERKUALITAS HARI INI`,
      whatsappCopy: `*🌱 Gerakan Makan Baik: Zero Food Waste bersama ${storeName}!*

Tahukah Anda? Setiap porsi makanan yang tersisa di kedai lokal berharga untuk diselamatkan. Dukung konsumsi bijak & berkelanjutan dengan menikmati:

💚 *${bundleTitle}*
Kombinasi Fresh Hari Ini:
${itemsListStr}

Normal: ~${formatRupiah(normalPrice)}~
🌱 *Rescue Price: ${formatRupiah(rescuePrice)} (-${discountPercent}%)*

Dibuat fresh hari ini, standar mutu tinggi, tanpa limbah! Hanya ada *${targetBundles} paket* tersisa.

Balas *"SAYA MAU JADI RESCUER"* untuk mengamankan paket Anda dan menjadi bagian dari gerakan peduli pangan lokal! 🌍❤️`,
    },
  ];
}
