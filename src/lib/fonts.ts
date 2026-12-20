import localFont from "next/font/local";

export const inter = localFont({
  src: [
    { path: "../fonts/inter-latin.woff2", weight: "100 900", style: "normal" },
    { path: "../fonts/inter-latin-ext.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});

export const plexArabic = localFont({
  src: [
    { path: "../fonts/plex-arabic-400.woff2", weight: "400" },
    { path: "../fonts/plex-arabic-500.woff2", weight: "500" },
    { path: "../fonts/plex-arabic-600.woff2", weight: "600" },
    { path: "../fonts/plex-arabic-700.woff2", weight: "700" },
  ],
  variable: "--font-plex",
  display: "swap",
});

export const signatureLatin = localFont({ src: "../fonts/signature-latin.woff2", variable: "--font-sig-latin", display: "swap" });
export const signatureArabic = localFont({ src: "../fonts/signature-arabic.woff2", weight: "700", variable: "--font-sig-arabic", display: "swap" });
