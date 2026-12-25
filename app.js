const app = $("app");
let current = HORMONES[0];
let level = 50;
let links = store.get("links", COLLAB_APPS);

const safeUrl = (u) => /^(https?:\/\/|#)/i.test(u);
const organName = (id) => t(...ORGANS[id]);
const hormoneName = (h) => t(h.name, h.bm);

const SHAPES = [
  ["muscles", '<path d="M66 150L38 270h20l28-100zM234 150l28 120h-20l-28-100zM112 390l-6 110h26l10-110zM188 390l6 110h-26l-10-110z"/>'],
  ["hypothalamus", '<circle cx="142" cy="48" r="9"/>'],
  ["pituitary", '<circle cx="160" cy="62" r="7"/>'],
  ["thyroid", '<path d="M134 100q16 14 32 0 8 20-8 20l-8-6-8 6q-16 0-8-20z"/>'],
  ["heart", '<path d="M162 180c-36-22-20-52 0-32 20-20 36 10 0 32z"/>'],
  ["liver", '<path d="M98 200q45-18 70 4-20 34-66 26z"/>'],
  ["adrenals", '<path d="M108 238l12-14 10 14zM170 238l10-14 12 14z"/>'],
  ["kidneys", '<ellipse cx="118" cy="256" rx="13" ry="18"/><ellipse cx="182" cy="256" rx="13" ry="18"/>'],
  ["pancreas", '<path d="M128 234q30-12 62 2-28 18-62-2z"/>'],
  ["ovaries", '<circle cx="122" cy="318" r="9"/><circle cx="178" cy="318" r="9"/>'],
  ["uterus", '<path d="M134 312h32l-12 36h-8z"/>'],
  ["testes", '<circle cx="140" cy="378" r="9"/><circle cx="160" cy="378" r="9"/>']
];

function renderBodySvg() {
  return `
    <div class="anatomy-wrap">
      <svg class="body-svg" viewBox="0 0 300 520" role="group" aria-label="${esc(t("Human endocrine map", "Peta endokrin manusia"))}">
        <path class="skin" d="M150 10c34 0 46 26 42 54-3 18-14 28-22 32v18l52 16q20 8 26 40l26 108-28 8-34-96-8 110 8 90-10 122h-40l-8-120h-8l-8 120h-40L88 390l8-90-8-110-34 96-28-8 26-108q6-32 26-40l52-16V96c-8-4-19-14-22-32-4-28 8-54 42-54z"/>
        ${SHAPES.map(([id, path]) => `
          <g class="organ" data-o="${id}" tabindex="0" role="button" aria-label="${esc(organName(id))}">${path}</g>
        `).join("")}
      </svg>
      <div class="legend">
        <span class="legend-item"><i class="swatch src"></i>${t("Source", "Sumber")}</span>
        <span class="legend-item"><i class="swatch tgt"></i>${t("Target", "Sasaran")}</span>
      </div>
      <p id="organName" class="muted small" style="margin-top:8px" aria-live="polite"></p>
    </div>
  `;
}

function renderCards() {
  return `
    <div class="grid-3">
      ${links.map((l) => `
        <article class="card">
          <span class="badge">${esc(tr(l.badge))}</span>
          <h3>${esc(tr(l.title))}</h3>
          <p class="muted small">${esc(tr(l.description))}</p>
          <div class="card-actions">
            ${safeUrl(l.url || "")
              ? `<a class="btn btn-primary" href="${esc(l.url)}" ${l.newTab ? 'target="_blank" rel="noopener"' : ""}>${t("Open", "Buka")}</a>`
              : `<span class="muted small">${t("Coming soon", "Akan datang")}</span>`
            }
          </div>
        </article>
      `).join("")}
    </div>
  `;
}

function authPage() {
  const up = mode === "up";
  let previewHormone = HORMONES[0];
  let previewLevel = 50;

  app.innerHTML = `
    <div class="auth-layout">
      <section class="hero auth-showcase" style="grid-template-columns:1fr">
        <div>
          <span class="hero-kicker">KSSM Form 4 &amp; 5 Biology</span>
          <h1>${t("Explore how hormones keep the body balanced", "Terokai cara hormon mengekalkan keseimbangan badan")}</h1>
          <p class="muted">${t("Test a live hormone preview before signing in, then track every gland you explore.", "Uji pratonton hormon secara langsung sebelum log masuk, kemudian jejaki setiap kelenjar yang anda terokai.")}</p>
        </div>

        <div class="preview-card">
          <div class="preview-top">
            <div>
              <div class="meta-label">${t("Interactive preview", "Pratonton interaktif")}</div>
              <strong id="pvName">${esc(hormoneName(previewHormone))}</strong>
            </div>
            <span class="badge" id="pvState" style="margin:0">● Normal</span>
          </div>
          <div class="auth-chips" id="pvChips">
            ${HORMONES.slice(0, 4).map((h, i) => `
              <button type="button" class="chip" data-pv="${h.id}" aria-pressed="${i === 0}">${esc(hormoneName(h))}</button>
            `).join("")}
          </div>
          <div class="preview-meter"><i id="pvBar"></i></div>
          <input id="pvSlider" type="range" min="0" max="100" value="50" aria-label="${esc(t("Preview hormone level", "Pratonton aras hormon"))}">
          <p class="muted small" id="pvEffect" style="margin-top:10px"></p>
        </div>
      </section>

      <form class="panel form-stack" id="authForm">
        <div class="pills" style="margin:0">
          <button type="button" class="pill" data-m="in" aria-pressed="${!up}">${t("Sign in", "Log masuk")}</button>
          <button type="button" class="pill" data-m="up" aria-pressed="${up}">${t("Sign up", "Daftar")}</button>
        </div>

        ${up ? `
          <label class="field">${t("Full name", "Nama penuh")}<input id="name" type="text" placeholder="e.g. Nurul Aina"></label>
          <div class="field">
            <span>${t("Role", "Peranan")}</span>
            <div class="role-cards" id="roleCards">
              <button type="button" class="role-card" data-role="Student" aria-pressed="true">
                <strong>${roleName("Student")}</strong>
                <span>${t("Track explored hormones", "Jejak hormon diterokai")}</span>
              </button>
              <button type="button" class="role-card" data-role="Teacher" aria-pressed="false">
                <strong>${roleName("Teacher")}</strong>
                <span>${t("Classroom & lab prep", "Persediaan kelas & makmal")}</span>
              </button>
            </div>
            <input type="hidden" id="role" value="Student">
          </div>
        ` : ""}

        <label class="field">${t("Username or email", "Nama pengguna atau e-mel")}<input id="uid" type="text" autocomplete="username"></label>
        <label class="field">
          ${t("Password", "Kata laluan")}
          <input id="pw" type="password" autocomplete="${up ? "new-password" : "current-password"}">
          <span class="strength-bar" aria-hidden="true"><i id="pwMeter"></i></span>
        </label>
        ${up ? `<label class="field">${t("Confirm password", "Sahkan kata laluan")}<input id="pw2" type="password" autocomplete="new-password"></label>` : ""}
        <label class="check-row"><input type="checkbox" id="showPw"> ${t("Show password", "Tunjuk kata laluan")}</label>
        <p id="err" class="error-text" role="alert"></p>
        <button class="btn btn-primary" type="submit">${up ? t("Create account", "Cipta akaun") : t("Sign in", "Log masuk")}</button>
        <p class="muted small">${t("Accounts are stored locally in this browser.", "Akaun disimpan secara setempat dalam pelayar ini.")}</p>
      </form>
    </div>
  `;

  const syncPreview = () => {
    const idx = previewLevel < 36 ? 1 : previewLevel > 64 ? 2 : 0;
    const state = ["normal", "low", "high"][idx];
    const effectEn = idx ? previewHormone[state] : previewHormone.baseline;
    $("pvName").textContent = hormoneName(previewHormone);
    $("pvState").textContent = [t("● Normal", "● Normal"), t("▼ Low", "▼ Rendah"), t("▲ High", "▲ Tinggi")][idx];
    $("pvBar").style.width = `${previewLevel}%`;
    $("pvEffect").textContent = t(effectEn, idx ? BM_EFFECTS[previewHormone.id][idx] : `Keadaan normal. ${BM_EFFECTS[previewHormone.id][0]}`);
    app.querySelectorAll("[data-pv]").forEach((b) => {
      const active = b.dataset.pv === previewHormone.id;
      b.setAttribute("aria-pressed", String(active));
      b.style.borderColor = active ? "var(--accent)" : "";
    });
  };
  syncPreview();

  app.querySelectorAll("[data-pv]").forEach((b) => {
    b.onclick = () => {
      previewHormone = HORMONES.find((h) => h.id === b.dataset.pv) || HORMONES[0];
      syncPreview();
    };
  });
  $("pvSlider").oninput = (e) => { previewLevel = +e.target.value; syncPreview(); };

  app.querySelectorAll("[data-m]").forEach((b) => { b.onclick = () => { mode = b.dataset.m; authPage(); }; });
  if (up) {
    app.querySelectorAll("[data-role]").forEach((rc) => {
      rc.onclick = () => {
        $("role").value = rc.dataset.role;
        app.querySelectorAll("[data-role]").forEach((x) => x.setAttribute("aria-pressed", String(x === rc)));
      };
    });
  }

  const updateStrength = () => {
    const v = $("pw").value;
    let score = 0;
    if (v.length >= 6) score += 35;
    if (v.length >= 10) score += 25;
    if (/[A-Z]/.test(v) && /[0-9]/.test(v)) score += 25;
    if (/[^A-Za-z0-9]/.test(v)) score += 15;
    const bar = $("pwMeter");
    bar.style.width = `${score}%`;
    bar.style.background = score < 40 ? "var(--danger)" : score < 75 ? "var(--warn)" : "var(--ok)";
  };
  $("pw").oninput = updateStrength;
  $("showPw").onchange = (e) => ["pw", "pw2"].forEach((id) => { if ($(id)) $(id).type = e.target.checked ? "text" : "password"; });

  $("authForm").onsubmit = async (e) => {
    e.preventDefault();
    const u = $("uid").value.trim().toLowerCase();
    const p = $("pw").value;
    const all = users();
    const fail = (en, ms) => { $("err").textContent = t(en, ms); };

    if (!u || !p) return fail("Fill in all fields.", "Isi semua ruangan.");
    const h = await hashPass(`${u}:${p}`);

    if (up) {
      const name = $("name").value.trim();
      if (!name) return fail("Enter your name.", "Masukkan nama anda.");
      if (all[u]) return fail("That account already exists.", "Akaun itu sudah wujud.");
      if (p.length < 6) return fail("Use at least 6 characters.", "Gunakan sekurang-kurangnya 6 aksara.");
      if (p !== $("pw2").value) return fail("Passwords do not match.", "Kata laluan tidak sepadan.");
      all[u] = { name, role: $("role").value, h, school: "", seen: [] };
      store.set("users", all);
    } else if (!all[u] || all[u].h !== h) {
      return fail("Wrong username or password.", "Nama pengguna atau kata laluan salah.");
    }

    user = { u };
    store.set("user", user);
    location.hash = "home";
    route();
  };
}

function homePage() {
  const me = users()[user.u] || { seen: [] };
  app.innerHTML = `
    <section class="hero">
      <div>
        <span class="hero-kicker">${t("Endocrine & Homeostasis Lab", "Makmal Endokrin & Homeostasis")}</span>
        <h1>${t("Explore how hormones keep the body balanced", "Terokai cara hormon mengekalkan keseimbangan badan")}</h1>
        <p class="muted">${t("Inspect glands, drag hormone levels, and compare negative feedback loops across KSSM topics.", "Terokai kelenjar, laraskan aras hormon, dan bandingkan gelung maklum balas negatif mengikut topik KSSM.")}</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#simulator">${t("Start simulator", "Mula simulator")}</a>
          <a class="btn" href="#guide">${t("Quick guide", "Panduan ringkas")}</a>
        </div>
      </div>
      <div class="hero-card">
        <div class="meta-label">${t("Your progress", "Kemajuan anda")}</div>
        <div class="stat-num">${me.seen.length} / ${HORMONES.length}</div>
        <p class="muted small" style="margin-top:6px">${t("Hormones explored in the simulator.", "Hormon yang telah diterokai dalam simulator.")}</p>
      </div>
    </section>

    <section class="grid-3">
      <div class="card"><div class="stat-num">${HORMONES.length}</div><div class="stat-label">${t("Hormones", "Hormon")}</div></div>
      <div class="card"><div class="stat-num">${Object.keys(ORGANS).length}</div><div class="stat-label">${t("Organs & tissues", "Organ & tisu")}</div></div>
      <div class="card"><div class="stat-num">${links.length}</div><div class="stat-label">${t("Modules", "Modul")}</div></div>
    </section>

    <section class="panel">
      <h2>${t("Featured experiment", "Eksperimen pilihan")}</h2>
      <p class="muted">${t("Compare insulin and glucagon. How does each change blood glucose after a meal?", "Bandingkan insulin dan glukagon. Bagaimanakah setiap satu mengubah glukosa darah selepas makan?")}</p>
      <a class="btn btn-primary" href="#simulator">${t("Open simulator", "Buka simulator")}</a>
    </section>

    <section>
      <h2 style="margin-bottom:14px">${t("Modules & collaboration", "Modul & kolaborasi")}</h2>
      ${renderCards()}
    </section>
  `;
}

function updateSim() {
  const idx = level < 36 ? 1 : level > 64 ? 2 : 0;
  const state = ["normal", "low", "high"][idx];
  const effectEn = idx ? current[state] : current.baseline;

  $("simGrid").dataset.state = state;
  const badge = $("badge");
  badge.className = `state-pill state-${state}`;
  badge.textContent = [t("● Normal", "● Normal"), t("▼ Low", "▼ Rendah"), t("▲ High", "▲ Tinggi")][idx];

  $("effect").textContent = t(effectEn, idx ? BM_EFFECTS[current.id][idx] : `Keadaan normal. ${BM_EFFECTS[current.id][0]}`);
  $("val").textContent = `${level}%`;
  $("slider").value = level;

  app.querySelectorAll(".organ").forEach((g) => {
    const o = g.dataset.o;
    g.classList.toggle("src", current.source.includes(o));
    g.classList.toggle("tgt", current.targets.includes(o));
    g.style.setProperty("--k", (0.9 + level / 500).toFixed(2));
  });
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

function route() {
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
}

window.onhashchange = route;
route();
