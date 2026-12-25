const app=$("app");
let current=HORMONES[0], level=50;
const safe=u=>/^(https?:\/\/|#)/i.test(u);
let links=store.get("links",COLLAB_APPS);
const organ=id=>t(...ORGANS[id]), hname=h=>t(h.name,h.bm);
const cards=()=>`<div class="grid">${links.map(l=>`<article class="card"><small>${esc(l.badge)}</small><h3>${esc(l.title)}</h3><p>${esc(l.description)}</p>${safe(l.url)?`<a class="btn" href="${esc(l.url)}" ${l.newTab?'target="_blank" rel="noopener"':""}>${t("Open","Buka")}</a>`:`<span class="hint">${t("Coming soon","Akan datang")}</span>`}</article>`).join("")}</div>`;
const SHAPES=[
["muscles",'<path d="M66 150L38 270h20l28-100zM234 150l28 120h-20l-28-100zM112 390l-6 110h26l10-110zM188 390l6 110h-26l-10-110z"/>'],
["hypothalamus",'<circle cx="142" cy="48" r="9"/>'],["pituitary",'<circle cx="160" cy="62" r="7"/>'],
["thyroid",'<path d="M134 100q16 14 32 0 8 20-8 20l-8-6-8 6q-16 0-8-20z"/>'],
["heart",'<path d="M162 180c-36-22-20-52 0-32 20-20 36 10 0 32z"/>'],
["liver",'<path d="M98 200q45-18 70 4-20 34-66 26z"/>'],
["adrenals",'<path d="M108 238l12-14 10 14zM170 238l10-14 12 14z"/>'],
["kidneys",'<ellipse cx="118" cy="256" rx="13" ry="18"/><ellipse cx="182" cy="256" rx="13" ry="18"/>'],
["pancreas",'<path d="M128 234q30-12 62 2-28 18-62-2z"/>'],
["ovaries",'<circle cx="122" cy="318" r="9"/><circle cx="178" cy="318" r="9"/>'],
["uterus",'<path d="M134 312h32l-12 36h-8z"/>'],
["testes",'<circle cx="140" cy="378" r="9"/><circle cx="160" cy="378" r="9"/>']];
const body=()=>`<svg viewBox="0 0 300 520" role="group" aria-label="Human body"><path class="skin" d="M150 10c34 0 46 26 42 54-3 18-14 28-22 32v18l52 16q20 8 26 40l26 108-28 8-34-96-8 110 8 90-10 122h-40l-8-120h-8l-8 120h-40L88 390l8-90-8-110-34 96-28-8 26-108q6-32 26-40l52-16V96c-8-4-19-14-22-32-4-28 8-54 42-54z"/>${SHAPES.map(([id,s])=>`<g class="organ" data-o="${id}" tabindex="0" role="button" aria-label="${organ(id)}">${s}</g>`).join("")}</svg><p id="organName" aria-live="polite"></p>`;
function update(){
 const i=level<36?1:level>64?2:0, s=["normal","low","high"][i];
 const en=i?current[s]:current.baseline;
 $("sim").dataset.state=s;
 $("badge").textContent=[t("● Normal","● Normal"),t("▼ Low","▼ Rendah"),t("▲ High","▲ Tinggi")][i];
 $("effect").textContent=t(en,i?BM[current.id][i]:"Keadaan normal. "+BM[current.id][0]);
 $("val").textContent=level;$("slider").value=level;
 document.querySelectorAll(".organ").forEach(g=>{
  g.classList.toggle("src",current.source.includes(g.dataset.o));
  g.classList.toggle("tgt",current.targets.includes(g.dataset.o));
  g.style.setProperty("--k",(0.9+level/500).toFixed(2));
 });
}
function simulator(){
 app.innerHTML=`<h1>${t("Hormone Simulator","Simulator Hormon")}</h1><div class="pills">${HORMONES.map(h=>`<button data-h="${h.id}" aria-pressed="${h===current}">${hname(h)}</button>`).join("")}</div>
 <div id="sim"><div class="panel">${body()}<p><span class="key s"></span>${t("Source","Sumber")} <span class="key t"></span>${t("Target","Sasaran")}</p></div>
 <div class="panel"><h2>${hname(current)}</h2><p><b>${t("Source","Sumber")}:</b> ${current.source.map(organ).join(", ")}<br><b>${t("Target","Sasaran")}:</b> ${current.targets.map(organ).join(", ")}</p>
 <label for="slider">${t("Relative level","Aras relatif")}: <span id="val"></span></label><input id="slider" type="range" min="0" max="100">
 <p id="badge" role="status"></p><p id="effect" aria-live="polite"></p><button class="btn" id="reset">${t("Reset to Homeostasis","Set semula")}</button>
 ${lang==="bm"?"":`<h3>Feedback</h3><p>${current.feedback}</p><p>${current.notes}</p>`}</div></div>`;
 $("slider").oninput=e=>{level=+e.target.value;update()};
 $("reset").onclick=()=>{level=50;update()};
 app.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{current=HORMONES.find(h=>h.id===b.dataset.h);level=50;simulator()});
 app.querySelectorAll(".organ").forEach(g=>{const show=()=>$("organName").textContent=organ(g.dataset.o);g.onclick=show;g.onkeydown=e=>{if(e.key==="Enter")show()}});
 update();
}
function home(){
 app.innerHTML=`<section class="hero"><h1>${t("Explore how hormones keep the body balanced","Terokai cara hormon mengekalkan keseimbangan badan")}</h1><a class="btn" href="#simulator">${t("Start simulator","Mula simulator")}</a></section>
 <section class="grid">${[[HORMONES.length,t("Hormones","Hormon")],[Object.keys(ORGANS).length,t("Organs and tissues","Organ dan tisu")],[links.length,t("Modules","Modul")]].map(([n,l])=>`<div class="card"><b class="num">${n}</b><br>${l}</div>`).join("")}</section>
 <section class="panel"><h2>${t("Featured experiment","Eksperimen pilihan")}</h2><p>${t("Compare insulin and glucagon. How does each change blood glucose?","Bandingkan insulin dan glukagon. Bagaimanakah setiap satu mengubah glukosa darah?")}</p><a class="btn" href="#simulator">${t("Try it","Cuba")}</a></section>
 <section><h2>${t("Modules and collaboration","Modul dan kolaborasi")}</h2>${cards()}</section>`;
}
function collab(){
 app.innerHTML=`<h1>${t("Collab Hub","Kolaborasi")}</h1>${cards()}<section class="panel"><h2>${t("Roadmap","Pelan")}</h2><ul>${ROADMAP.map(r=>`<li>${esc(r)}</li>`).join("")}</ul></section>
 <details><summary>${t("Link manager","Pengurus pautan")}</summary><p>${t("Saved in this browser only.","Disimpan dalam pelayar ini sahaja.")}</p>
 ${links.map((l,i)=>`<label>${esc(l.title)}<input data-i="${i}" value="${esc(l.url)}" placeholder="https://..."></label>`).join("")}<button class="btn" id="save">${t("Save links","Simpan pautan")}</button></details>`;
 $("save").onclick=()=>{links=links.map((l,i)=>{const v=app.querySelector(`[data-i="${i}"]`).value.trim();return !v||safe(v)?{...l,url:v}:l});store.set("links",links);collab()};
}
function guide(){
 const steps=[t("Choose a hormone.","Pilih satu hormon."),t("Predict the effect.","Ramalkan kesannya."),t("Move the slider and check.","Gerakkan gelangsar dan semak."),t("Explain the feedback loop.","Terangkan gelung maklum balas.")];
 app.innerHTML=`<h1>${t("Quick Guide","Panduan Ringkas")}</h1><section class="panel"><ol>${steps.map(s=>`<li>${s}</li>`).join("")}</ol></section>`;
}
function route(){({"#simulator":simulator,"#collab":collab,"#guide":guide}[location.hash]||home)()}
window.onhashchange=route;shell();route();
