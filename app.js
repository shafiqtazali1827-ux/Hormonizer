const app = $("app");
let current = HORMONES[0];
let level = 50;
let links = store.get("links", COLLAB_APPS);

const safeUrl = (u) => /^(https?:\/\/|#)/i.test(u);
const organName = (id) => t(...ORGANS[id]);
const hormoneName = (h) => t(h.name, h.bm);

const SHAPES = [
  ["muscles", '<path d="M64 152c-12 24-22 62-28 112l20 4c8-40 16-72 26-96zm172 0l-18 20c10 24 18 56 26 96l20-4c-6-50-16-88-28-112zM110 388l-8 116h28l10-116zm80 0l10 116h28l-8-116z"/>'],
  ["hypothalamus", '<circle cx="143" cy="46" r="8.5"/>'],
  ["pituitary", '<circle cx="159" cy="60" r="6.5"/>'],
  ["thyroid", '<path d="M132 102c8 9 28 9 36 0 5 10 2 22-8 22l-10-6-10 6c-10 0-13-12-8-22z"/>'],
  ["heart", '<path d="M161 184c-26-18-32-44-14-54 11-6 18 3 21 9 3-6 10-15 21-9 18 10 12 36-14 54z"/>'],
  ["liver", '<path d="M96 202c22-16 54-14 74 4-10 24-38 34-68 24-8-4-11-16-6-28z"/>'],
  ["adrenals", '<path d="M107 240l12-13 10 13zm63 0l10-13 12 13z"/>'],
  ["kidneys", '<rect x="104" y="246" width="24" height="36" rx="12"/><rect x="172" y="246" width="24" height="36" rx="12"/>'],
  ["pancreas", '<path d="M126 234c24-10 48-8 66 4-18 12-44 12-66-4z"/>'],
  ["ovaries", '<circle cx="122" cy="318" r="9"/><circle cx="178" cy="318" r="9"/>'],
  ["uterus", '<path d="M134 312h32l-10 34h-12z"/>'],
  ["testes", '<ellipse cx="140" cy="380" rx="8" ry="10"/><ellipse cx="160" cy="380" rx="8" ry="10"/>']
];

let bodyViewMode = "both"; // "both" | "inside" | "outside" | "xray"

function renderBodySvg() {
  const hasRealistic = humanModelStyle === "realistic";
  return `
    <div class="anatomy-wrap">
      <div class="model-select-row" role="group" aria-label="${esc(t("Choose body model", "Pilih model badan"))}">
        <button type="button" class="model-choice-btn" data-model="realistic" aria-pressed="${hasRealistic}">${t("Real Human Model", "Model Manusia Realistik")}</button>
        <button type="button" class="model-choice-btn" data-model="cartoon" aria-pressed="${!hasRealistic}">${t("Cartoon Anatomy", "Anatomi Kartun")}</button>
      </div>

      <div class="view-toolbar" role="group" aria-label="${esc(t("Body view mode", "Mod paparan badan"))}">
        <button type="button" class="view-btn" data-vm="both" aria-pressed="${bodyViewMode === "both"}">${t("Inside + Outside", "Dalam + Luar")}</button>
        <button type="button" class="view-btn" data-vm="inside" aria-pressed="${bodyViewMode === "inside"}">${t("Inside", "Dalam")}</button>
        <button type="button" class="view-btn" data-vm="outside" aria-pressed="${bodyViewMode === "outside"}">${t("Outside", "Luar")}</button>
        <button type="button" class="view-btn" data-vm="xray" aria-pressed="${bodyViewMode === "xray"}">X-Ray</button>
      </div>

      <div class="body-stage model-${humanModelStyle} mode-${bodyViewMode} state-normal" id="bodyStage"><div class="model-badge-banner" id="modelBadge">${hasRealistic ? t("REAL HUMAN MODEL", "MODEL MANUSIA REALISTIK") : t("CARTOON ANATOMY", "ANATOMI KARTUN")}</div>
        <div class="body-callout inside-callout" id="insideCallout" aria-live="polite">
          <small>${t("Inside", "Dalam")}</small>
          <span id="insideCalloutText"></span>
        </div>
        <div class="body-callout outside-callout" id="outsideCallout" aria-live="polite">
          <small>${t("Outside", "Luar")}</small>
          <span id="outsideCalloutText"></span>
        </div>
        <img src="assets/human-body.png" alt="${esc(t("Human body reference", "Rujukan badan manusia"))}" id="humanPhotoLayer" class="human-photo-layer" style="display:${hasRealistic ? "block" : "none"}" onerror="this.style.display='none'; document.getElementById('bodySvg')?.classList.remove('has-photo');">
        <svg class="body-svg mode-${bodyViewMode} ${hasRealistic ? "has-photo" : ""}" id="bodySvg" viewBox="0 0 300 520" role="group" aria-label="${esc(t("Human endocrine map", "Peta endokrin manusia"))}">
          <defs>
            <linearGradient id="skinGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#f1d5c2"/>
              <stop offset="100%" stop-color="#d8b29b"/>
            </linearGradient>
          </defs>
          <path class="skin skin-shell" fill="url(#skinGrad)" d="M150 10c31 0 44 23 41 51-2 16-11 26-20 32v17l52 16c18 6 26 22 31 50l21 98-21 6-28-88-8 106 8 92-11 125h-36l-8-120h-10l-8 120H106L95 390l8-92-8-106-28 88-21-6 21-98c5-28 13-44 31-50l52-16V93c-9-6-18-16-20-32-3-28 10-51 41-51z"/>
          <g class="organ-layer">
            ${SHAPES.map(([id, path]) => `
              <g class="organ" data-o="${id}" tabindex="0" role="button" aria-label="${esc(organName(id))}">${path}</g>
            `).join("")}
          </g>
        </svg>
      </div>

      <div class="signal-flow" id="signalFlow" aria-live="polite"></div>
      <div class="external-badges" id="externalBadges" aria-live="polite"></div>

      <div class="legend">
        <span class="legend-item"><i class="swatch src"></i>${t("Source", "Sumber")}</span>
        <span class="legend-item"><i class="swatch tgt"></i>${t("Target", "Sasaran")}</span>
      </div>
      <p id="organName" class="muted small" style="margin-top:6px" aria-live="polite"></p>
    </div>
  `;
}

function updateSim() {
  const idx = level < 36 ? 1 : level > 64 ? 2 : 0;
  const state = ["normal", "low", "high"][idx];
  const effectEn = idx ? current[state] : current.baseline;
  const insideText = t(effectEn, idx ? BM_EFFECTS[current.id][idx] : `Keadaan normal. ${BM_EFFECTS[current.id][0]}`);
  const outMap = lang === "bm" ? BM_OUTSIDE[current.id] : OUTSIDE_EFFECTS[current.id];
  const outsideText = (outMap && (outMap[state] || outMap.normal)) || "";

  $("simGrid").dataset.state = state;
  const stage = $("bodyStage");
  if (stage) {
    stage.classList.remove("state-normal", "state-low", "state-high");
    stage.classList.add(`state-${state}`);
  }

  const badge = $("badge");
  badge.className = `state-pill state-${state}`;
  badge.textContent = [t("● Normal", "● Normal"), t("▼ Low", "▼ Rendah"), t("▲ High", "▲ Tinggi")][idx];

  $("effect").textContent = insideText;
  $("val").textContent = `${level}%`;
  $("slider").value = level;

  const insideCard = $("insideIoCard");
  const outsideCard = $("outsideIoCard");
  if (insideCard) {
    insideCard.className = `io-card is-${state}`;
    $("insideIoText").textContent = insideText;
  }
  if (outsideCard) {
    outsideCard.className = `io-card is-${state}`;
    $("outsideIoText").textContent = outsideText;
  }
  if ($("insideCalloutText")) $("insideCalloutText").textContent = insideText.split(".")[0];
  if ($("outsideCalloutText")) $("outsideCalloutText").textContent = outsideText.split(".")[0];

  const srcLabels = current.source.map(organName).join(", ");
  const tgtLabels = current.targets.map(organName).join(", ");
  if ($("signalFlow")) {
    $("signalFlow").textContent = `${srcLabels} → ${tgtLabels} (${level}%)`;
  }

  if ($("externalBadges")) {
    const chips = outsideText.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 3);
    $("externalBadges").innerHTML = chips.map((c) => `<span class="ext-tag">${esc(c)}</span>`).join("");
  }

  app.querySelectorAll(".organ").forEach((g) => {
    const o = g.dataset.o;
    const isSrc = current.source.includes(o);
    const isTgt = current.targets.includes(o);
    g.classList.toggle("src", isSrc);
    g.classList.toggle("tgt", isTgt);
    const scale = 0.88 + (level / 100) * 0.34;
    g.style.setProperty("--k", scale.toFixed(2));
  });

  const photo = $("humanPhotoLayer");
  if (photo && humanModelStyle === "realistic") {
    const baseOp = bodyViewMode === "outside" ? 0.92 : bodyViewMode === "inside" ? 0.2 : 0.48;
    const mod = 0.72 + (level / 100) * 0.32;
    photo.style.opacity = String(Math.min(1, +(baseOp * mod).toFixed(2)));
    photo.style.filter = state === "high"
      ? "saturate(1.35) contrast(1.06)"
      : state === "low"
        ? "brightness(0.86) saturate(0.75)"
        : "none";
  }
}

function simulatorPage() {
  app.innerHTML = `
    <h1>${t("Hormone Simulator", "Simulator Hormon")}</h1>
    <div class="pills" role="group" aria-label="${esc(t("Select hormone", "Pilih hormon"))}">
      ${HORMONES.map((h) => `<button type="button" class="pill" data-h="${h.id}" aria-pressed="${h === current}">${esc(hormoneName(h))}</button>`).join("")}
    </div>

    <div class="sim-grid" id="simGrid" data-state="normal">
      <section class="panel">${renderBodySvg()}</section>
      <section class="panel">
        <h2>${esc(hormoneName(current))}</h2>
        <div class="meta-row">
          <div class="meta-box">
            <div class="meta-label">${t("Source gland(s)", "Kelenjar sumber")}</div>
            <div>${esc(current.source.map(organName).join(", "))}</div>
          </div>
          <div class="meta-box">
            <div class="meta-label">${t("Target organ(s)", "Organ sasaran")}</div>
            <div>${esc(current.targets.map(organName).join(", "))}</div>
          </div>
        </div>

        <div class="slider-box">
          <div class="slider-head">
            <label for="slider"><strong>${t("Relative hormone level", "Aras hormon relatif")}</strong></label>
            <strong id="val">${level}%</strong>
          </div>
          <input id="slider" type="range" min="0" max="100" value="${level}">
          <div class="status-row">
            <span id="badge" class="state-pill state-normal" role="status">● Normal</span>
            <button type="button" class="btn" id="resetBtn">${t("Reset to homeostasis", "Set semula ke homeostasis")}</button>
          </div>
          <p id="effect" style="margin-top:12px" aria-live="polite"></p>
          <div class="live-io-grid">
            <div class="io-card is-normal" id="insideIoCard">
              <strong>${t("Inside the body", "Dalam badan")}</strong>
              <span id="insideIoText"></span>
            </div>
            <div class="io-card is-normal" id="outsideIoCard">
              <strong>${t("Outside the body", "Luar badan")}</strong>
              <span id="outsideIoText"></span>
            </div>
          </div>
        </div>

        <div class="detail-grid">
          <div class="meta-box">
            <div class="meta-label">${t("Feedback mechanism", "Mekanisme maklum balas")}</div>
            <p>${esc(t(current.feedback, BM_FEEDBACK[current.id][0]))}</p>
          </div>
          <div class="meta-box">
            <div class="meta-label">${t("Exam note", "Nota peperiksaan")}</div>
            <p>${esc(t(current.notes, BM_FEEDBACK[current.id][1]))}</p>
          </div>
        </div>
      </section>
    </div>
  `;

  app.querySelectorAll("[data-vm]").forEach((btn) => {
    btn.onclick = () => { bodyViewMode = btn.dataset.vm; simulatorPage(); };
  });
  $("slider").oninput = (e) => { level = +e.target.value; updateSim(); };
  $("resetBtn").onclick = () => { level = 50; updateSim(); };
  app.querySelectorAll("[data-h]").forEach((b) => {
    b.onclick = () => { current = HORMONES.find((h) => h.id === b.dataset.h); level = 50; simulatorPage(); };
  });
  app.querySelectorAll(".organ").forEach((g) => {
    const show = () => { $("organName").textContent = organName(g.dataset.o); };
    g.onclick = show;
    g.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(); } };
  });
  updateSim();
}

function collabPage() {
  app.innerHTML = `
    <h1 style="margin-bottom:16px">${t("Collab Hub", "Hab Kolaborasi")}</h1>
    <section>${renderCards()}</section>
    <section class="panel">
      <h2 style="margin-bottom:10px">${t("Roadmap", "Pelan Pembangunan")}</h2>
      <ul>${ROADMAP.map((r) => `<li>${esc(tr(r))}</li>`).join("")}</ul>
    </section>
    <details class="panel">
      <summary>${t("Link manager (saved in this browser)", "Pengurus pautan (disimpan dalam pelayar ini)")}</summary>
      <div class="details-body">
        ${links.map((l, i) => `
          <label class="field">${esc(tr(l.title))}
            <input type="url" data-i="${i}" value="${esc(l.url || "")}" placeholder="https://...">
          </label>
        `).join("")}
        <div><button type="button" class="btn btn-primary" id="saveLinks">${t("Save links", "Simpan pautan")}</button></div>
      </div>
    </details>
  `;
  $("saveLinks").onclick = () => {
    links = links.map((l, i) => {
      const v = app.querySelector(`[data-i="${i}"]`).value.trim();
      return !v || safeUrl(v) ? { ...l, url: v } : l;
    });
    store.set("links", links);
    collabPage();
  };
}

function guidePage() {
  const steps = [
    t("Choose a hormone from the simulator pills.", "Pilih satu hormon daripada butang dalam simulator."),
    t("Predict whether low or high levels help or disrupt balance.", "Ramalkan sama ada aras rendah atau tinggi membantu atau mengganggu keseimbangan."),
    t("Drag the slider and inspect highlighted source and target organs.", "Seret gelangsar dan perhatikan organ sumber serta sasaran yang diserlahkan."),
    t("Review the feedback mechanism and exam note.", "Semak mekanisme maklum balas dan nota peperiksaan.")
  ];
  app.innerHTML = `
    <h1 style="margin-bottom:16px">${t("Quick Guide", "Panduan Ringkas")}</h1>
    <section class="panel">
      <ol style="margin:0;padding-left:20px;display:grid;gap:10px">
        ${steps.map((s) => `<li>${esc(s)}</li>`).join("")}
      </ol>
    </section>
  `;
}

function profilePage() {
  const all = users();
  const me = all[user.u];
  app.innerHTML = `
    <h1 style="margin-bottom:16px">${t("My profile", "Profil saya")}</h1>
    <section class="panel form-stack" style="max-width:540px">
      <div class="muted small">${esc(user.u)} · ${esc(roleName(me.role))}</div>
      <label class="field">${t("Full name", "Nama penuh")}<input id="pname" type="text"></label>
      <label class="field">${t("School or class", "Sekolah atau kelas")}<input id="pschool" type="text"></label>
      <div><button type="button" class="btn btn-primary" id="saveProfile">${t("Save", "Simpan")}</button></div>
      <p id="pok" class="ok-text" role="status"></p>
    </section>
    <section class="panel">
      <h2>${t("Hormones explored", "Hormon diterokai")}: ${me.seen.length} / ${HORMONES.length}</h2>
      <p class="muted" style="margin-top:8px">${esc(HORMONES.filter((h) => me.seen.includes(h.id)).map(hormoneName).join(", ") || t("None yet", "Belum ada"))}</p>
    </section>
  `;
  $("pname").value = me.name;
  $("pschool").value = me.school || "";
  $("saveProfile").onclick = () => {
    me.name = $("pname").value.trim() || me.name;
    me.school = $("pschool").value.trim();
    store.set("users", all);
    $("pok").textContent = t("Saved.", "Disimpan.");
  };
}

function markSeen() {
  if (!user) return;
  const all = users();
  const me = all[user.u];
  if (!me) return;
  if (!me.seen.includes(current.id)) {
    me.seen.push(current.id);
    store.set("users", all);
  }
}


if (typeof COLLAB_APPS === "undefined") {
  window.COLLAB_APPS = [
    { title: { en: "Simulator Notes", bm: "Nota Simulator" }, url: "#simulator" },
    { title: { en: "Study Guide", bm: "Panduan Belajar" }, url: "#guide" }
  ];
}
if (typeof ROADMAP === "undefined") {
  window.ROADMAP = [
    { en: "Explore all 8 KSSM hormones", bm: "Terokai kesemua 8 hormon KSSM" },
    { en: "Compare inside and outside body effects", bm: "Bandingkan kesan dalam dan luar badan" }
  ];
}
if (typeof renderCards === "undefined") {
  function renderCards() {
    return `<div class="grid-3">${links.map((l) => `<div class="card"><h3>${esc(tr(l.title))}</h3><div class="card-actions"><a class="btn" href="${esc(l.url || "#simulator")}">${t("Open", "Buka")}</a></div></div>`).join("")}</div>`;
  }
}
if (typeof homePage === "undefined") {
  function homePage() {
    app.innerHTML = `
      <section class="hero">
        <div>
          <div class="hero-kicker">${t("KSSM Biology · Form 4 & 5", "Biologi KSSM · Tingkatan 4 & 5")}</div>
          <h1>${t("KSSM Hormone Lab", "Makmal Hormon KSSM")}</h1>
          <p class="muted">${t("Interactive endocrine simulator with inside and outside body effects.", "Simulator endokrin interaktif dengan kesan dalam dan luar badan.")}</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="#simulator">${t("Open Simulator", "Buka Simulator")}</a>
            <a class="btn" href="#guide">${t("Quick Guide", "Panduan Ringkas")}</a>
          </div>
        </div>
        <div class="hero-card">
          <div class="stat-num">${HORMONES.length}</div>
          <div class="stat-label">${t("KSSM Hormones Ready", "Hormon KSSM Sedia")}</div>
        </div>
      </section>
    `;
  }
}
if (typeof authPage === "undefined") {
  function authPage() {
    app.innerHTML = `
      <section class="panel form-stack" style="max-width:460px;margin:40px auto">
        <h1>${t("Sign in to KSSM Hormone Lab", "Log masuk ke Makmal Hormon KSSM")}</h1>
        <p class="muted small">${t("Enter a name or student ID to continue locally.", "Masukkan nama atau ID pelajar untuk meneruskan.")}</p>
        <label class="field">${t("Username", "Nama pengguna")}<input id="loginUser" type="text" value="student"></label>
        <label class="field">${t("Role", "Peranan")}
          <select id="loginRole">
            <option value="Student">${t("Student", "Pelajar")}</option>
            <option value="Teacher">${t("Teacher", "Guru")}</option>
          </select>
        </label>
        <button type="button" class="btn btn-primary" id="loginBtn">${t("Continue", "Teruskan")}</button>
      </section>
    `;
    $("loginBtn").onclick = () => {
      const u = ($("loginUser").value || "student").trim();
      const role = $("loginRole").value || "Student";
      const all = users();
      if (!all[u]) all[u] = { name: u, role, school: "", seen: [] };
      store.set("users", all);
      user = { u };
      store.set("user", user);
      location.hash = "#simulator";
      route();
    };
  }
}

function route() {
  try {
    renderShell();
    app.onclick = null;
    if (!user) return authPage();

    const hash = location.hash || "#home";
    if (hash === "#simulator") {
      simulatorPage();
      markSeen();
      app.onclick = markSeen;
    } else if (hash === "#collab") {
      collabPage();
    } else if (hash === "#guide") {
      guidePage();
    } else if (hash === "#profile") {
      profilePage();
    } else {
      homePage();
    }
  } catch (err) {
    app.innerHTML = `<section class="panel"><h2>${t("Display recovery", "Pemulihan paparan")}</h2><p class="error-text">${esc(err.message || err)}</p><button type="button" class="btn btn-primary" onclick="location.hash='#simulator';location.reload();">${t("Reload Simulator", "Muat Semula Simulator")}</button></section>`;
  }
}

window.onhashchange = route;
route();
