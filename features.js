const store = {
  get: (k, d) => {
    try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; }
    catch { return d; }
  },
  set: (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); }
    catch {}
  }
};

let lang = store.get("lang", "en");
let user = store.get("user", null);
let theme = store.get("theme", "light");
let mode = "in";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const t = (en, ms) => lang === "en" ? en : lang === "bm" ? ms : en === ms ? en : `${en} / ${ms}`;
const tr = (item) => {
  if (typeof item === "string") return item;
  if (item && typeof item === "object") return t(item.en || "", item.bm || item.en || "");
  return "";
};

const users = () => store.get("users", {});
if (user && !users()[user.u]) user = null;
const roleName = (r) => r === "Teacher" ? t("Teacher", "Guru") : t("Student", "Pelajar");

async function hashPass(s) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

function answerQuestion(q) {
  const s = q.toLowerCase();
  const found = HORMONES.filter((h) => [h.id, h.name, h.bm].some((n) => s.includes(n.toLowerCase())));
  const low = /low|rendah|kurang|defic/.test(s);
  const high = /high|tinggi|lebih|excess/.test(s);

  const buildForLang = (isBm) => {
    if (!found.length) {
      if (/homeostas/.test(s)) {
        return isBm
          ? "Homeostasis ialah pengawalaturan persekitaran dalam supaya sentiasa stabil, terutamanya melalui maklum balas negatif."
          : "Homeostasis keeps the internal environment stable, mainly through negative feedback.";
      }
      return isBm
        ? "Sila tanya tentang homeostasis atau salah satu daripada lapan hormon KSSM."
        : "Ask me about homeostasis or one of the eight KSSM hormones.";
    }
    return found.map((h) => {
      const idx = low ? 1 : high ? 2 : 0;
      const body = isBm
        ? BM_EFFECTS[h.id][idx]
        : (low ? h.low : high ? h.high : `${h.baseline} ${h.feedback} ${h.notes}`);
      const label = isBm ? h.bm : h.name;
      const srcLine = idx === 0
        ? ` (${isBm ? "Sumber" : "Source"}: ${h.source.map((o) => ORGANS[o][isBm ? 1 : 0]).join(", ")})`
        : "";
      return `${label}: ${body}${srcLine}`;
    }).join("\n");
  };

  if (lang === "dual") return `${buildForLang(false)}\n\n${buildForLang(true)}`;
  return buildForLang(lang === "bm");
}

function renderShell() {
  document.documentElement.dataset.theme = theme;
  document.documentElement.lang = lang === "bm" ? "ms" : "en";

  const navItems = user
    ? [
        ["home", "Home", "Utama"],
        ["simulator", "Simulator", "Simulator"],
        ["collab", "Collab Hub", "Kolaborasi"],
        ["guide", "Guide", "Panduan"],
        ["profile", "My profile", "Profil saya"]
      ]
    : [];
  const here = location.hash.slice(1) || "home";

  $("siteHeader").innerHTML = `
    <div class="header-inner">
      <a href="#home" class="brand">
        <span class="brand-mark" aria-hidden="true">K</span>
        <span>${t("KSSM Hormone Lab", "Makmal Hormon KSSM")}</span>
      </a>
      ${navItems.length ? `
        <nav class="nav" aria-label="Primary">
          ${navItems.map(([h, e, m]) => `<a href="#${h}" ${h === here ? 'aria-current="page"' : ""}>${t(e, m)}</a>`).join("")}
        </nav>
      ` : ""}
      <div class="controls">
        <select id="lang" aria-label="Language">
          <option value="en">English</option>
          <option value="bm">Bahasa Melayu</option>
          <option value="dual">EN + BM</option>
        </select>
        <button id="themeToggle" class="btn" type="button">
          ${theme === "dark" ? "☀ " + t("Light", "Cerah") : "☾ " + t("Dark", "Gelap")}
        </button>
        ${user ? `<button id="signOut" class="btn btn-ghost" type="button">${t("Sign out", "Log keluar")}</button>` : ""}
      </div>
    </div>
  `;

  $("lang").value = lang;
  $("lang").onchange = (e) => { lang = e.target.value; store.set("lang", lang); route(); };
  $("themeToggle").onclick = () => { theme = theme === "dark" ? "light" : "dark"; store.set("theme", theme); renderShell(); };
  if ($("signOut")) {
    $("signOut").onclick = () => { user = null; store.set("user", null); location.hash = ""; route(); };
  }

  $("aiOpen").hidden = !user;
  if (!user) $("ai").hidden = true;
  $("aiOpen").textContent = "✦ " + t("AI Assistant", "Pembantu AI");
  $("aiOpen").onclick = () => {
    $("ai").hidden = false;
    $("aiOpen").setAttribute("aria-expanded", "true");
    renderChat();
  };
  if (!$("ai").hidden) renderChat();
}

const aiHistory = [];

async function askLiveAI(question) {
  const savedKey = store.get("gemini_api_key", "").trim();
  const savedProxy = store.get("ai_proxy_url", "").trim();
  const configProxy = (typeof AI_CONFIG !== "undefined" && AI_CONFIG.proxyUrl) ? AI_CONFIG.proxyUrl.trim() : "";
  const proxyUrl = savedProxy || configProxy;
  const model = (typeof AI_CONFIG !== "undefined" && AI_CONFIG.geminiModel) ? AI_CONFIG.geminiModel : "gemini-2.5-flash";
  const sys = (typeof AI_CONFIG !== "undefined" && AI_CONFIG.systemPrompt)
    ? AI_CONFIG.systemPrompt
    : "You are a helpful KSSM Biology tutor.";

  const contextHormone = typeof current !== "undefined" && current
    ? `Active simulator hormone: ${current.name} (${current.bm}), source: ${current.source.join(", ")}, targets: ${current.targets.join(", ")}, level: ${typeof level !== "undefined" ? level : 50}%. Language mode: ${lang}.`
    : `Language mode: ${lang}.`;

  aiHistory.push({ role: "user", text: question });
  const contents = aiHistory.slice(-8).map((m) => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: m.text }]
  }));

  if (proxyUrl) {
    const res = await fetch(proxyUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, lang, context: contextHormone, history: aiHistory.slice(-8) })
    });
    if (!res.ok) throw new Error(`Proxy HTTP ${res.status}`);
    const data = await res.json();
    const reply = data.reply || data.text || "";
    if (!reply) throw new Error("Empty proxy response");
    aiHistory.push({ role: "model", text: reply });
    return reply;
  }

  if (!savedKey) {
    throw new Error("No AI proxy URL or Gemini API key configured yet.");
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(savedKey)}`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: `${sys} ${contextHormone}` }] },
      contents
    })
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Gemini API ${res.status}: ${errText.slice(0, 140)}`);
  }
  const data = await res.json();
  const reply = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("").trim();
  if (!reply) throw new Error("No text returned by Gemini");
  aiHistory.push({ role: "model", text: reply });
  return reply;
}

function renderChat() {
  const savedProxy = store.get("ai_proxy_url", "").trim();
  const hasProxy = Boolean(savedProxy || (typeof AI_CONFIG !== "undefined" && AI_CONFIG.proxyUrl));
  const savedKey = store.get("gemini_api_key", "");

  $("aiTitle").textContent = t("AI Assistant", "Pembantu AI");
  $("aiHint").innerHTML = hasProxy
    ? `<span class="status-dot">● ${t("Connected via proxy", "Bersambung melalui proksi")}</span>`
    : savedKey
      ? `<span class="status-dot">● ${t("Gemini API connected (browser key)", "Gemini API bersambung (kunci pelayar)")}</span>`
      : t("Live AI not configured yet — add a Worker proxy URL or Gemini API key below.", "AI langsung belum dikonfigurasi — tambah URL proksi Worker atau kunci Gemini API di bawah.");

  const prompts = [
    t("What does insulin do?", "Apakah fungsi insulin?"),
    t("What if ADH is low?", "Bagaimana jika ADH rendah?"),
    t("Explain negative feedback in KSSM", "Terangkan maklum balas negatif dalam KSSM")
  ];
  $("aiPrompts").innerHTML = prompts.map((q) => `<button type="button" class="chip">${esc(q)}</button>`).join("");

  if (!$("aiSettings")) {
    $("aiPrompts").insertAdjacentHTML("afterend", `
      <details class="ai-settings" id="aiSettings" open>
        <summary style="cursor:pointer;font-weight:700;font-size:0.85rem">${t("Live AI settings", "Tetapan AI langsung")}</summary>
        <div class="ai-settings-row">
          <input id="proxyUrlInput" type="url" placeholder="https://your-worker.workers.dev" autocomplete="off">
          <button type="button" class="btn" id="saveProxyBtn">${t("Save URL", "Simpan URL")}</button>
        </div>
        <div class="ai-settings-row">
          <input id="geminiKeyInput" type="password" placeholder="AIza... (Gemini API key)" autocomplete="off">
          <button type="button" class="btn" id="saveKeyBtn">${t("Save Key", "Simpan Kunci")}</button>
          <button type="button" class="btn btn-ghost" id="clearAiBtn">${t("Clear", "Padam")}</button>
        </div>
        <p class="muted small" style="margin:0">${t("Use a Worker proxy URL for zero-key live AI, or paste a Gemini API key for direct browser calls.", "Guna URL proksi Worker untuk AI langsung tanpa kunci, atau tampal kunci Gemini API.")}</p>
      </details>
    `);
  }

  const keyInput = $("geminiKeyInput");
  if (keyInput) keyInput.value = savedKey;
  if ($("saveKeyBtn")) {
    $("saveKeyBtn").onclick = () => {
      store.set("gemini_api_key", keyInput.value.trim());
      renderChat();
    };
  }
  const proxyInput = $("proxyUrlInput");
  if (proxyInput) proxyInput.value = savedProxy;
  if ($("saveProxyBtn")) {
    $("saveProxyBtn").onclick = () => {
      store.set("ai_proxy_url", proxyInput.value.trim());
      renderChat();
    };
  }
  if ($("clearAiBtn")) {
    $("clearAiBtn").onclick = () => {
      store.set("gemini_api_key", "");
      store.set("ai_proxy_url", "");
      renderChat();
    };
  }

  $("ask").placeholder = t("Ask about a hormone or feedback...", "Tanya tentang hormon atau maklum balas...");
  $("send").textContent = t("Send", "Hantar");

  const appendMsg = async (q) => {
    const clean = q.trim();
    if (!clean) return;
    $("log").insertAdjacentHTML("beforeend", `<div class="msg msg-user">${esc(clean)}</div>`);
    const loadingId = "loading_" + Date.now();
    $("log").insertAdjacentHTML("beforeend", `<div class="msg msg-bot" id="${loadingId}">${esc(t("Thinking...", "Sedang berfikir..."))}</div>`);
    $("log").scrollTop = $("log").scrollHeight;
    $("ask").value = "";

    try {
      const reply = await askLiveAI(clean);
      const el = $(loadingId);
      if (el) el.textContent = reply;
    } catch (err) {
      const fallback = answerQuestion(clean);
      const el = $(loadingId);
      if (el) el.textContent = `${t("Live AI error; showing offline KSSM answer:", "Ralat AI langsung; jawapan KSSM luar talian:")}
${fallback}

(${err.message})`;
    }
    $("log").scrollTop = $("log").scrollHeight;
  };

  $("aiPrompts").querySelectorAll(".chip").forEach((b) => { b.onclick = () => appendMsg(b.textContent); });
  $("aiForm").onsubmit = (e) => { e.preventDefault(); appendMsg($("ask").value); };
  $("aiClose").onclick = () => { $("ai").hidden = true; $("aiOpen").setAttribute("aria-expanded", "false"); };
}
