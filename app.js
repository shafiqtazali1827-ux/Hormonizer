const app=document.getElementById("app");
let current=HORMONES[0], level=50, bm=false;
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const safe=u=>/^(https?:\/\/|#)/i.test(u);
const load=()=>{try{return JSON.parse(localStorage.getItem("links"))||COLLAB_APPS}catch(e){return COLLAB_APPS}};
let links=load();
const save=()=>{try{localStorage.setItem("links",JSON.stringify(links))}catch(e){}};
const organ=id=>ORGANS[id][0]+(bm?" ("+ORGANS[id][1]+")":"");
const hname=h=>h.name+(bm&&h.bm!==h.name?" ("+h.bm+")":"");

const cards=()=>`<div class="grid">${links.map(l=>`<article class="card"><small>${esc(l.badge)}</small><h3>${esc(l.title)}</h3><p>${esc(l.description)}</p>${safe(l.url)?`<a class="btn" href="${esc(l.url)}" ${l.newTab?'target="_blank" rel="noopener"':""}>Open</a>`:`<span class="btn off">Coming soon</span>`}</article>`).join("")}</div>`;

// Each shape: [organ id, svg]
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
const body=()=>`<svg viewBox="0 0 300 520" role="group" aria-label="Human body diagram"><path class="skin" d="M150 10c34 0 46 26 42 54-3 18-14 28-22 32v18l52 16q20 8 26 40l26 108-28 8-34-96-8 110 8 90-10 122h-40l-8-120h-8l-8 120h-40L88 390l8-90-8-110-34 96-28-8 26-108q6-32 26-40l52-16V96c-8-4-19-14-22-32-4-28 8-54 42-54z"/>${SHAPES.map(([id,s])=>`<g class="organ" data-o="${id}" tabindex="0" role="button" aria-label="${ORGANS[id][0]}">${s}</g>`).join("")}</svg><p class="hint">Diagram shows female and male reproductive organs for comparison. Select an organ to name it.</p><p id="organName" aria-live="polite"></p>`;

function update(){
 const s=level<36?"low":level>64?"high":"normal";
 const text=s==="normal"?current.baseline:current[s];
 const label={low:"▼ Low",normal:"● Normal / Homeostasis",high:"▲ High"}[s];
 document.getElementById("sim").dataset.state=s;
 document.getElementById("badge").textContent=label;
 document.getElementById("effect").textContent=text;
 document.getElementById("val").textContent=level+" (relative)";
 document.getElementById("slider").value=level;
 document.querySelectorAll(".organ").forEach(g=>{
  const id=g.dataset.o, src=current.source.includes(id), tgt=current.targets.includes(id);
  g.classList.toggle("src",src);g.classList.toggle("tgt",tgt);
  g.style.setProperty("--k",(0.9+level/500).toFixed(2));
 });
}
function simulator(){
 app.innerHTML=`<h1>Hormone Simulator</h1><div class="pills">${HORMONES.map(h=>`<button data-h="${h.id}" aria-pressed="${h===current}">${esc(hname(h))}</button>`).join("")}</div>
 <div id="sim"><div class="panel">${body()}<p><span class="key s"></span>Source <span class="key t"></span>Target</p></div>
 <div class="panel"><h2>${esc(hname(current))}</h2>
 <p><b>Source:</b> ${current.source.map(organ).join(", ")}<br><b>Targets:</b> ${current.targets.map(organ).join(", ")}</p>
 <label for="slider">Hormone level: <span id="val"></span></label><input id="slider" type="range" min="0" max="100">
 <div class="ends"><span>Low</span><span>Normal</span><span>High</span></div>
 <p id="badge" role="status"></p><p id="effect" aria-live="polite"></p>
 <button class="btn" id="reset">Reset to Homeostasis</button>
 <h3>Feedback${bm?" (Maklum balas)":""}</h3><p>${current.feedback}</p><h3>Note</h3><p>${current.notes}</p></div></div>`;
 document.getElementById("slider").oninput=e=>{level=+e.target.value;update()};
 document.getElementById("reset").onclick=()=>{level=50;update()};
 app.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{current=HORMONES.find(h=>h.id===b.dataset.h);level=50;simulator()});
 app.querySelectorAll(".organ").forEach(g=>{const show=()=>document.getElementById("organName").textContent=organ(g.dataset.o);g.onclick=show;g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();show()}}});
 update();
}
function collab(){
 app.innerHTML=`<h1>Collab Hub</h1>${cards()}<h2>Roadmap</h2><ul>${ROADMAP.map(r=>`<li>${r}</li>`).join("")}</ul>
 <details><summary>Planning mode: link manager</summary><p>Changes save in this browser only. Edit config.js to change links for everyone.</p>
 ${links.map((l,i)=>`<label>${esc(l.title)}<input data-i="${i}" value="${esc(l.url)}" placeholder="https://..."></label>`).join("")}
 <button class="btn" id="save">Save links</button> <button class="btn" id="restore">Restore defaults</button></details>`;
 document.getElementById("save").onclick=()=>{const bad=[];app.querySelectorAll("[data-i]").forEach(x=>{const v=x.value.trim();if(v&&!safe(v))bad.push(v);else links[x.dataset.i]={...links[x.dataset.i],url:v}});save();if(bad.length)alert("Links must start with https:// or #");collab()};
 document.getElementById("restore").onclick=()=>{try{localStorage.removeItem("links")}catch(e){}links=COLLAB_APPS;collab()};
}
function home(){
 app.innerHTML=`<h1>Explore how hormones keep the body balanced</h1><p>Move a hormone level up or down and see which organs are involved.</p><a class="btn" href="#simulator">Start simulator</a><h2>Partner apps</h2>${cards()}`;
}
function guide(){
 app.innerHTML=`<h1>Quick Guide</h1><h2>Students</h2><ol><li>Choose a hormone.</li><li>Predict what happens when the level is low or high.</li><li>Move the slider and check your prediction.</li><li>Reset and explain the feedback loop.</li></ol><h2>Teachers</h2><p>Try comparing insulin with glucagon, then ask students to draw the negative feedback loop. Levels are a teaching model, not clinical values.</p><a class="btn" href="#simulator">Open simulator</a>`;
}
function route(){({"#simulator":simulator,"#collab":collab,"#guide":guide}[location.hash]||home)()}
document.getElementById("lang").onclick=e=>{bm=!bm;e.target.setAttribute("aria-pressed",bm);route()};
window.onhashchange=route;route();
