// Configure collaborator apps, roadmap items, and AI provider settings for KSSM Hormone Lab.
// url can be "https://..." or "#simulator".
const COLLAB_APPS = [
  {
    title: { en: "Partner App 1", bm: "Aplikasi Rakan 1" },
    description: { en: "Cell biology quiz", bm: "Kuiz biologi sel" },
    badge: { en: "Planned", bm: "Dirancang" },
    url: "",
    newTab: true
  },
  {
    title: { en: "Partner App 2", bm: "Aplikasi Rakan 2" },
    description: { en: "Homeostasis game", bm: "Permainan homeostasis" },
    badge: { en: "Planned", bm: "Dirancang" },
    url: "",
    newTab: true
  },
  {
    title: { en: "Quick Guide", bm: "Panduan Ringkas" },
    description: { en: "How to use this lab", bm: "Cara menggunakan makmal ini" },
    badge: { en: "Ready", bm: "Sedia" },
    url: "#guide",
    newTab: false
  }
];

const ROADMAP = [
  { en: "v1: body diagram and 8 hormones", bm: "v1: rajah badan dan 8 hormon" },
  { en: "Next: quiz mode", bm: "Seterusnya: mod kuiz" },
  { en: "Later: negative feedback animations", bm: "Akan datang: animasi maklum balas negatif" }
];

// Optional: set a serverless proxy URL (e.g. Cloudflare Worker / Vercel) so users don't need a browser key.
// Leave empty to use Direct Gemini API (user key) or Offline KSSM fallback.
const AI_CONFIG = {
  proxyUrl: "",
  geminiModel: "gemini-2.5-flash",
  systemPrompt:
    "You are a helpful KSSM Form 4 & 5 Biology tutor for KSSM Hormone Lab. " +
    "Explain hormones, glands, target organs, and negative feedback clearly. " +
    "Match the user's language (English, Bahasa Melayu, or concise bilingual EN/BM when helpful)."
};
