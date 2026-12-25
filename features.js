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

function renderChat() {
  $("aiTitle").textContent = t("AI Assistant", "Pembantu AI");
  $("aiHint").textContent = t("Local study helper — offline KSSM reference.", "Pembantu ulang kaji tempatan — rujukan KSSM luar talian.");
  const prompts = [
    t("What does insulin do?", "Apakah fungsi insulin?"),
    t("What if ADH is low?", "Bagaimana jika ADH rendah?"),
    t("What is homeostasis?", "Apakah homeostasis?")
  ];
  $("aiPrompts").innerHTML = prompts.map((q) => `<button type="button" class="chip">${esc(q)}</button>`).join("");
  $("ask").placeholder = t("Ask about a hormone or feedback...", "Tanya tentang hormon atau maklum balas...");
  $("send").textContent = t("Send", "Hantar");

  const appendMsg = (q) => {
    const clean = q.trim();
    if (!clean) return;
    $("log").insertAdjacentHTML("beforeend", `
      <div class="msg msg-user">${esc(clean)}</div>
      <div class="msg msg-bot">${esc(answerQuestion(clean))}</div>
    `);
    $("log").scrollTop = $("log").scrollHeight;
    $("ask").value = "";
  };

  $("aiPrompts").querySelectorAll(".chip").forEach((b) => { b.onclick = () => appendMsg(b.textContent); });
  $("aiForm").onsubmit = (e) => { e.preventDefault(); appendMsg($("ask").value); };
  $("aiClose").onclick = () => { $("ai").hidden = true; $("aiOpen").setAttribute("aria-expanded", "false"); };
}
