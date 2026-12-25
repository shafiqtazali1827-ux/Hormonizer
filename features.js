const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let lang=store.get("lang","en"), user=store.get("user",null), theme=store.get("theme","light");
const t=(en,ms)=>lang==="en"?en:lang==="bm"?ms:en===ms?en:en+" / "+ms;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");

// Demo accounts only. Anyone can read these, so this is not real security.
const ACCOUNTS=[
 {u:"student",e:"student@demo.com",p:"student123",name:"Demo Student",role:"Student"},
 {u:"teacher",e:"teacher@demo.com",p:"teacher123",name:"Demo Teacher",role:"Teacher"}];

// Bahasa Melayu: [function, low, high]
const BM={
insulin:["Menurunkan aras glukosa darah.","Aras glukosa darah meningkat; dikaitkan dengan diabetes melitus.","Aras glukosa darah boleh menjadi terlalu rendah."],
glucagon:["Menaikkan aras glukosa darah.","Aras glukosa darah mungkin menurun.","Hati menukar lebih banyak glikogen kepada glukosa."],
adh:["Mengawal penyerapan semula air di ginjal.","Banyak air kencing yang cair dihasilkan.","Sedikit air kencing yang pekat dihasilkan."],
thyroxine:["Mengawal kadar metabolisme dan pertumbuhan.","Kadar metabolisme rendah, letih dan berat badan naik.","Kadar metabolisme tinggi, berat badan turun dan degupan jantung laju."],
adrenaline:["Menyediakan badan untuk bertindak dalam kecemasan.","Gerak balas lawan atau lari menjadi lemah.","Kadar denyutan jantung, tekanan darah dan glukosa darah meningkat."],
estrogen:["Membaiki dan menebalkan endometrium.","Endometrium kurang menebal.","Endometrium boleh menebal secara berlebihan."],
fsh:["Merangsang perkembangan folikel dan spermatogenesis.","Folikel kurang berkembang.","Lebih banyak folikel mungkin dirangsang."],
lh:["Merangsang ovulasi dan pembentukan korpus luteum.","Ovulasi mungkin tidak berlaku.","Lonjakan pertengahan kitaran adalah normal; aras tinggi berterusan boleh mengganggu kitaran."]};

function answer(q){
 const s=q.toLowerCase();
 const found=HORMONES.filter(h=>[h.id,h.name,h.bm].some(n=>s.includes(n.toLowerCase())));
 const low=/low|rendah|kurang|defic/.test(s), high=/high|tinggi|lebih|excess/.test(s);
 const one=l=>{
  if(!found.length) return /homeostas/.test(s)?(l?"Homeostasis ialah pengawalaturan persekitaran dalam supaya sentiasa stabil, terutamanya melalui maklum balas negatif.":"Homeostasis keeps the internal environment stable, mainly through negative feedback."):(l?"Sila tanya tentang homeostasis atau salah satu daripada lapan hormon.":"Ask me about homeostasis or one of the eight hormones.");
  return found.map(h=>{const i=low?1:high?2:0;
   const text=l?BM[h.id][i]:low?h.low:high?h.high:h.baseline+" "+h.feedback+" "+h.notes;
   return (l?h.bm:h.name)+": "+text+(i?"":" "+(l?"Sumber: ":"Source: ")+h.source.map(o=>ORGANS[o][l]).join(", ")+".")}).join("\n");
 };
 return lang==="dual"?one(0)+"\n\n"+one(1):one(lang==="bm"?1:0);
}

function shell(){
 document.documentElement.dataset.theme=theme;
 document.documentElement.lang=lang==="bm"?"ms":"en";
 document.querySelector("header").innerHTML=`<a href="#home" class="brand">KSSM Hormone Lab</a>
 <nav><a href="#home">${t("Home","Utama")}</a><a href="#simulator">${t("Simulator","Simulator")}</a><a href="#collab">${t("Collab Hub","Kolaborasi")}</a><a href="#guide">${t("Guide","Panduan")}</a></nav>
 <select id="lang" aria-label="Language"><option value="en">English</option><option value="bm">Bahasa Melayu</option><option value="dual">EN + BM</option></select>
 <button id="theme">${theme==="dark"?t("Light mode","Mod cerah"):t("Dark mode","Mod gelap")}</button>
 ${user?`<span>${esc(user.name)} (${user.role})</span>`:""}<button id="auth">${user?t("Sign out","Log keluar"):t("Log in","Log masuk")}</button>`;
 $("lang").value=lang;
 $("lang").onchange=e=>{lang=e.target.value;store.set("lang",lang);shell();route()};
 $("theme").onclick=()=>{theme=theme==="dark"?"light":"dark";store.set("theme",theme);shell()};
 $("auth").onclick=()=>{if(user){user=null;store.set("user",null);shell()}loginForm()};
 $("aiOpen").textContent=t("AI Assistant","Pembantu AI");
 $("aiOpen").onclick=()=>{$("ai").hidden=false;chat()};
 if(!$("ai").hidden)chat();
}
function loginForm(){
 const d=$("login");
 d.innerHTML=`<h2>${t("Log in","Log masuk")}</h2>
 <label>${t("Role","Peranan")}<select id="role"><option value="Student">${t("Student","Pelajar")}</option><option value="Teacher">${t("Teacher","Guru")}</option></select></label>
 <label>${t("Username or email","Nama pengguna atau e-mel")}<input id="uid" autocomplete="username"></label>
 <label>${t("Password","Kata laluan")}<input id="pw" type="password"></label>
 <label><input id="show" type="checkbox"> ${t("Show password","Tunjuk kata laluan")}</label>
 <p id="err" role="alert"></p><p class="hint">Demo: student / student123, teacher / teacher123</p>
 <button class="btn" id="go">${t("Log in","Log masuk")}</button> <button id="close">${t("Close","Tutup")}</button>`;
 $("show").onchange=e=>$("pw").type=e.target.checked?"text":"password";
 $("close").onclick=()=>d.close();
 $("go").onclick=()=>{
  const id=$("uid").value.trim().toLowerCase(), pw=$("pw").value;
  if(!id||!pw)return $("err").textContent=t("Fill in both fields.","Isi kedua-dua ruangan.");
  const a=ACCOUNTS.find(a=>(a.u===id||a.e===id)&&a.p===pw&&a.role===$("role").value);
  if(!a)return $("err").textContent=t("Check your role, username and password.","Semak peranan, nama pengguna dan kata laluan.");
  user={name:a.name,role:a.role};store.set("user",user);d.close();shell();
 };
 $("pw").onkeydown=e=>{if(e.key==="Enter")$("go").click()};
 if(!d.open)d.showModal();
}
function chat(){
 const qs=[t("What does insulin do?","Apakah fungsi insulin?"),t("What if ADH is low?","Bagaimana jika ADH rendah?"),t("What is homeostasis?","Apakah homeostasis?")];
 $("ai").innerHTML=`<button id="aiClose">${t("Close","Tutup")}</button><h2>${t("AI Assistant","Pembantu AI")}</h2><p class="hint">${t("Built-in answers, not a live AI.","Jawapan terbina dalam, bukan AI langsung.")}</p>
 ${qs.map(q=>`<button class="q">${q}</button>`).join("")}<div id="log" aria-live="polite"></div>
 <input id="ask" aria-label="${t("Your question","Soalan anda")}" placeholder="${t("Your question","Soalan anda")}"><button class="btn" id="send">${t("Send","Hantar")}</button>`;
 const send=q=>{if(!q.trim())return;$("log").insertAdjacentHTML("beforeend",`<p><b>${esc(q)}</b></p><p>${esc(answer(q))}</p>`);$("log").scrollTop=$("log").scrollHeight;$("ask").value=""};
 $("ai").querySelectorAll(".q").forEach(b=>b.onclick=()=>send(b.textContent));
 $("send").onclick=()=>send($("ask").value);
 $("ask").onkeydown=e=>{if(e.key==="Enter")send(e.target.value)};
 $("aiClose").onclick=()=>$("ai").hidden=true;
}
