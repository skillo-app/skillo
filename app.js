import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getFirestore,collection,doc,getDoc,getDocs,setDoc,addDoc,updateDoc,query,where,serverTimestamp,increment,writeBatch} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,signOut} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {FIREBASE,G,SEED,COURSES,REVIEWS,T} from "./data.js";
const fb=initializeApp(FIREBASE),db=getFirestore(fb),auth=getAuth(fb);
const authReady=new Promise(r=>{const un=onAuthStateChanged(auth,u=>{un();r(u)})});
const $=s=>document.querySelector(s);
const page=document.body.dataset.page;
const qs=new URLSearchParams(location.search);
let lang=qs.get("lang")||localStorage.getItem("lang")||"en";
const t=()=>T[lang];
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const me=()=>JSON.parse(localStorage.getItem("user")||"null");
const setMe=u=>u?localStorage.setItem("user",JSON.stringify(u)):localStorage.removeItem("user");
const emailOk=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const L=o=>o?.[lang]??o?.en??"";
const fmt=d=>d?.toDate?d.toDate().toLocaleDateString(lang==="ar"?"ar-EG":"en-GB"):"";
const stBadge=s=>`<span class="badge ${s==="approved"||s==="transferred"?"g":s==="rejected"||s==="suspended"?"r":""}">${t()[s]||s}</span>`;
async function refresh(){const u=me();if(!u)return null;const s=await getDoc(doc(db,"users",u.id));if(s.exists()){const n={id:u.id,...s.data()};delete n.pass;setMe(n);return n}return u}
function header(){
 const n=t().nav,u=me();
 const links=u?[["services",n.services],["courses",n.courses],["top10",n.top]]:[];
 if(u)links.push(["requests",n.requests],["offer",n.offer],["topup",n.topup],["earnings",n.earn],["profile",n.profile]);
 if(u?.role==="admin")links.push(["admin",n.admin]);
 const cur=page==="service"?"services":page;
 $("#hd").innerHTML=`<a class="logo" href="index.html">skill<b>o</b></a><nav>${links.map(([p,l])=>`<a href="${p}.html" class="${cur===p?"on":""}">${l}</a>`).join("")}</nav><div class="sp"></div>${u?`<span class="bal">${t().bal}: ${u.balance??0} ${t().pts}</span><button class="lang" id="lo">${n.logout}</button>`:`<a class="lang" href="login.html">${n.login}</a><a class="lang" href="signup.html">${n.signup}</a>`}<button class="lang" id="lb">${t().lb}</button>`;
 $("#lb").onclick=()=>{lang=lang==="ar"?"en":"ar";localStorage.setItem("lang",lang);render()};
 if(u)$("#lo").onclick=async()=>{await signOut(auth);setMe(null);location.href="login.html"};
}
function chrome(){document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";header()}
const need=()=>{if(!me()){location.href="login.html";return false}return true};
const catLabel=c=>t()[c]||c;
const card=s=>`<a class="card" href="service.html?id=${esc(s.id)}"><div class="cv" style="background:${G[s.g%6]}">${esc(s.label)}<span class="cat">${esc(catLabel(s.cat)).toUpperCase()}</span></div><div class="bd"><div class="t">${esc(L(s.title))}</div><div class="s"><span class="av"></span>${esc(L(s.seller))}</div><div class="r"><span><span class="st">★</span> ${s.rating} (${s.count})</span><span class="pr">${s.price} ${t().pts}</span></div></div></a>`;
async function services(){const s=await getDocs(query(collection(db,"services"),where("status","==","approved")));return s.docs.map(d=>({id:d.id,...d.data()}))}
function field(id,label,type="text",ph=""){return `<label for="${id}">${label}</label><input id="${id}" type="${type}" placeholder="${esc(ph)}"><div class="err" id="e_${id}"></div>`}
function setErr(id,msg){const i=$("#"+id),e=$("#e_"+id);if(i)i.classList.toggle("bad",!!msg);if(e)e.textContent=msg||"";return !msg}
const P={};
P.index=async()=>{
 const all=await services();const top=all.sort((a,b)=>b.count-a.count).slice(0,3);
 $("#app").innerHTML=`<div class="hero"><h1>${t().hero1}</h1><p>${t().hero2}</p><a class="btn" href="services.html">${t().browse}</a><div class="stats"><div><b>120+</b>${t().stu}</div><div><b>340</b>${t().done}</div><div><b>3</b>${t().cats}</div></div></div><h2>${t().pop} <a style="float:inline-end;font-size:14px;color:#1d6fe0" href="services.html">${t().seeall} →</a></h2><div class="grid">${top.map(card).join("")}</div><div class="note">${t().demo}</div>`};
P.services=async()=>{
 const all=await services();let cat="all",q="";
 const draw=()=>{const k=all.filter(s=>(cat==="all"||s.cat===cat)&&(L(s.title)+L(s.seller)+s.label+catLabel(s.cat)).toLowerCase().includes(q.toLowerCase()));$("#g").innerHTML=k.length?k.map(card).join(""):`<p>${t().nores}</p>`;document.querySelectorAll(".chip").forEach(c=>c.classList.toggle("on",c.dataset.c===cat))};
 $("#app").innerHTML=`<h1>${t().browse}</h1><div class="bar"><input id="q" placeholder="${esc(t().search)}">${["all","lessons","design","printing"].map(c=>`<button class="chip" data-c="${c}">${t()[c]}</button>`).join("")}</div><div class="grid" id="g"></div><div class="note">${t().demo}</div>`;
 $("#q").oninput=e=>{q=e.target.value;draw()};document.querySelectorAll(".chip").forEach(c=>c.onclick=()=>{cat=c.dataset.c;draw()});draw()};
P.service=async()=>{
 const id=qs.get("id");const d=id&&await getDoc(doc(db,"services",id));
 if(!d||!d.exists()){$("#app").innerHTML=`<p>${t().nf}</p>`;return}
 const s={id:d.id,...d.data()};const st=n=>"★".repeat(n)+"☆".repeat(5-n);
 $("#app").innerHTML=`<p><a href="services.html" style="color:#1d6fe0">← ${t().back}</a></p><div class="panel" style="padding:0;overflow:hidden"><div class="cv" style="background:${G[s.g%6]};height:170px;font-size:56px">${esc(s.label)}</div><div class="two" style="padding:24px"><div><h1>${esc(L(s.title))}</h1><p style="line-height:1.7">${esc(L(s.desc))}</p><h2>${t().reviews}</h2>${REVIEWS.map(r=>`<div class="s"><span class="av"></span><div><b>${esc(L(r.n))}</b> <span class="st">${st(r.s)}</span><br>${esc(L(r.c))}</div></div>`).join("")}</div><div class="panel" style="text-align:center;background:#f3f7f9"><span class="av big"></span><h3>${esc(L(s.seller))}</h3><div><span class="st">★</span> ${s.rating} · ${s.count}</div><p class="pr" style="font-size:24px">${s.price} ${t().pts}</p><a class="pbtn" style="display:block" href="request.html?id=${esc(s.id)}">${t().reqsvc}</a><div class="ok" style="margin-top:12px">${t().verified}</div></div></div></div>`};
P.request=async()=>{
 const id=qs.get("id");const d=id&&await getDoc(doc(db,"services",id));
 if(!d||!d.exists()){$("#app").innerHTML=`<p>${t().nf}</p>`;return}
 const s={id:d.id,...d.data()},u=me();
 $("#app").innerHTML=`<div class="panel form"><h1>${t().rq}: ${esc(L(s.title))}</h1><p>${t().rqsub} ${esc(L(s.seller))}.</p>${field("name",t().name)}${field("email",t().email,"email","you@university.edu")}<label for="det">${t().details}</label><textarea id="det" rows="4"></textarea><div class="err" id="e_det"></div><button class="pbtn" id="go">${t().send}</button> <a class="pbtn sec" href="service.html?id=${esc(s.id)}" style="display:inline-block">${t().back}</a><div id="res"></div></div>`;
 if(u){$("#name").value=u.name;$("#email").value=u.email}
 $("#go").onclick=async()=>{
  const n=$("#name").value.trim(),e=$("#email").value.trim(),x=$("#det").value.trim();
  const a=setErr("name",n.length>=2?"":t().e_name),b=setErr("email",emailOk(e)?"":t().e_email),c=setErr("det",x.length>=20?"":t().e_det);
  if(!(a&&b&&c))return;
  await addDoc(collection(db,"requests"),{uid:u.id,serviceId:s.id,service:s.title,seller:s.seller,price:s.price,name:n,email:e.toLowerCase(),details:x,status:"pending",created:serverTimestamp()});
  $("#res").innerHTML=`<div class="ok">${t().rok}</div>`;$("#go").disabled=true}};
const authPage=mode=>async()=>{
 const su=mode==="signup";
 $("#app").innerHTML=`<div class="panel form"><h1>${su?t().su:t().wback}</h1><p>${t().wtxt}</p>${su?field("name",t().name,"text","e.g. Omar Ahmed"):""}${field("email",t().email,"email","you@university.edu")}${field("pass",t().pass,"password","≥ 6")}${su?field("pass2",t().pass2,"password"):""}<button class="pbtn" id="go" style="width:100%">${su?t().createacc:t().li}</button><p>${su?t().have+` <a href="login.html" style="color:#1d6fe0"><b>${t().li}</b></a>`:t().newto+` <a href="signup.html" style="color:#1d6fe0"><b>${t().su}</b></a>`}</p><div id="res"></div></div>`;
 $("#go").onclick=async()=>{
  const e=$("#email").value.trim().toLowerCase(),p=$("#pass").value;
  let ok=setErr("email",emailOk(e)?"":t().e_email)&setErr("pass",p.length>=6?"":t().e_pass);
  if(su){const n=$("#name").value.trim();ok&=setErr("name",n.length>=2?"":t().e_name);ok&=setErr("pass2",$("#pass2").value===p?"":t().e_pass2)}
  if(!ok)return;
  $("#go").disabled=true;
  try{
   if(su){
    const n=$("#name").value.trim();
    let c;try{c=await createUserWithEmailAndPassword(auth,e,p)}catch(x){$("#go").disabled=false;return x.code==="auth/email-already-in-use"?setErr("email",t().e_exists)&&0:setErr("pass",x.code==="auth/weak-password"?t().e_pass:t().e_bad)&&0}
    const u={name:n,email:e,role:"student",balance:0,earned:0,status:"active"};
    await setDoc(doc(db,"users",c.user.uid),{...u,created:serverTimestamp()});setMe({id:c.user.uid,...u});location.href="services.html";return}
   let c;try{c=await signInWithEmailAndPassword(auth,e,p)}catch(x){$("#go").disabled=false;return setErr("pass",t().e_bad)&&0}
   const s=await getDoc(doc(db,"users",c.user.uid));
   if(!s.exists()){await signOut(auth);$("#go").disabled=false;return setErr("pass",t().e_bad)&&0}
   if(s.data().status==="suspended"){await signOut(auth);$("#go").disabled=false;return setErr("pass",t().e_susp)&&0}
   const u={id:c.user.uid,...s.data()};delete u.created;setMe(u);location.href=u.role==="admin"?"admin.html":"services.html"
  }catch(x){console.error(x);$("#go").disabled=false;$("#res").innerHTML=`<div class="err">${esc(x.code||x.message)}</div>`}
 }};
P.login=authPage("login");P.signup=authPage("signup");
P.requests=async()=>{
 if(!need())return;const u=me();
 const s=await getDocs(query(collection(db,"requests"),where("uid","==",u.id)));const r=s.docs.map(d=>d.data());
 $("#app").innerHTML=`<h1>${t().myreq}</h1><div class="panel tbl">${r.length?`<table><tr><th>${t().service}</th><th>${t().amount}</th><th>${t().status}</th><th>${t().date}</th></tr>${r.map(x=>`<tr><td>${esc(L(x.service))}</td><td>${x.price} ${t().pts}</td><td>${stBadge(x.status)}</td><td>${fmt(x.created)}</td></tr>`).join("")}</table>`:t().none}</div>`};
P.top10=async()=>{
 const all=(await services()).sort((a,b)=>b.rating*Math.log(b.count+1)-a.rating*Math.log(a.count+1)).slice(0,10);
 $("#app").innerHTML=`<h1>${t().top10}</h1><div class="panel tbl"><table><tr><th>${t().rank}</th><th>${t().service}</th><th>${t().seller}</th><th>${t().rating}</th><th>${t().pts}</th></tr>${all.map((s,i)=>`<tr><td>${i+1}</td><td><a href="service.html?id=${esc(s.id)}" style="color:#1d6fe0">${esc(L(s.title))}</a></td><td>${esc(L(s.seller))}</td><td><span class="st">★</span> ${s.rating}</td><td>${s.price}</td></tr>`).join("")}</table></div>`};
P.topup=async()=>{
 if(!need())return;let pts=200,m="Vodafone Cash";
 $("#app").innerHTML=`<h1>${t().topupT}</h1><div class="panel"><p>${t().choose}</p><div class="opts">${[50,100,200,500].map(x=>`<button class="opt" data-p="${x}">${x} ${t().pts}</button>`).join("")}</div></div><div class="panel form" style="max-width:none"><p>${t().method}</p><div class="opts" style="grid-template-columns:1fr 1fr"><button class="opt" data-m="Vodafone Cash">Vodafone Cash</button><button class="opt" data-m="InstaPay">InstaPay</button></div><p>${t().transfer} <b>0100 000 0000</b></p>${field("rc",t().receipt)}<button class="pbtn" id="go">${t().submitTop}</button><div id="res"></div></div><div class="note">${t().demo}</div>`;
 const mark=()=>{document.querySelectorAll("[data-p]").forEach(b=>b.classList.toggle("on",+b.dataset.p===pts));document.querySelectorAll("[data-m]").forEach(b=>b.classList.toggle("on",b.dataset.m===m))};
 document.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{pts=+b.dataset.p;mark()});document.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{m=b.dataset.m;mark()});mark();
 $("#go").onclick=async()=>{const r=$("#rc").value.trim();if(!setErr("rc",r.length>=3?"":t().e_rec))return;const u=me();
  await addDoc(collection(db,"topups"),{uid:u.id,name:u.name,points:pts,method:m,receipt:r,status:"pending",created:serverTimestamp()});$("#res").innerHTML=`<div class="ok">${t().topok}</div>`}};
P.earnings=async()=>{
 if(!need())return;const u=await refresh();header();
 const s=await getDocs(query(collection(db,"withdrawals"),where("uid","==",u.id)));const w=s.docs.map(d=>d.data());
 $("#app").innerHTML=`<h1>${t().earnT}</h1><div class="two" style="grid-template-columns:1fr 1.4fr"><div class="panel"><p>${t().earned}</p><h1 style="font-size:40px;color:#0b3a45">${u.earned||0} ${t().pts}</h1></div><div class="panel form" style="max-width:none"><h2>${t().wd}</h2>${field("wp",t().wdp,"number","100")}<label>${t().recv}</label><select id="wm"><option>Vodafone Cash</option><option>InstaPay</option></select><button class="pbtn" id="go">${t().reqwd}</button><p style="font-size:13px;color:#4a6670">${t().wdmin}</p><div id="res"></div></div></div><div class="panel tbl"><h2>${t().hist}</h2>${w.length?`<table><tr><th>${t().amount}</th><th>${t().status}</th><th>${t().date}</th></tr>${w.map(x=>`<tr><td>-${x.points}</td><td>${stBadge(x.status)}</td><td>${fmt(x.created)}</td></tr>`).join("")}</table>`:t().none}</div><div class="note">${t().demo}</div>`;
 $("#go").onclick=async()=>{const p=Math.floor(+$("#wp").value);if(!setErr("wp",p>=100&&p<=(u.earned||0)?"":t().e_wd))return;
  const bt=writeBatch(db);bt.update(doc(db,"users",u.id),{earned:(u.earned||0)-p});bt.set(doc(collection(db,"withdrawals")),{uid:u.id,name:u.name,points:p,method:$("#wm").value,status:"pending",created:serverTimestamp()});await bt.commit();
  $("#res").innerHTML=`<div class="ok">${t().wdok}</div>`;await refresh();setTimeout(render,1200)}};
P.courses=async()=>{
 $("#app").innerHTML=`<h1>${t().coursesT}</h1><div class="grid">${COURSES.map(c=>`<div class="card"><div class="cv" style="background:${G[5]};height:90px;font-size:22px">${esc(L(c.title))}</div><div class="bd"><div class="s"><span class="av"></span>${esc(L(c.seller))}</div><div class="r">${t().lp}</div><p class="pr">${c.price} ${t().pts}</p><button class="pbtn" style="margin:0" data-c="${c.id}">${t().buy}</button><div class="err" id="e_${c.id}"></div></div></div>`).join("")}</div><div class="note">${t().demo}</div>`;
 document.querySelectorAll("[data-c]").forEach(b=>b.onclick=async()=>{if(!need())return;const u=await refresh(),c=COURSES.find(x=>x.id===b.dataset.c);
  if((u.balance||0)<c.price){$("#e_"+c.id).textContent=t().e_bal;return}
  const bt=writeBatch(db);bt.update(doc(db,"users",u.id),{balance:(u.balance||0)-c.price});bt.set(doc(collection(db,"purchases")),{uid:u.id,courseId:c.id,course:c.title,price:c.price,created:serverTimestamp()});await bt.commit();
  $("#e_"+c.id).style.color="#14663a";$("#e_"+c.id).textContent=t().bought;await refresh();header()})};
P.offer=async()=>{
 if(!need())return;
 $("#app").innerHTML=`<div class="panel form"><h1>${t().offerT}</h1>${field("ti",t().otitle)}<label>${t().ocat}</label><select id="ca"><option value="lessons">${t().lessons}</option><option value="design">${t().design}</option><option value="printing">${t().printing}</option></select>${field("pr",t().oprice,"number")}<label for="de">${t().odesc}</label><textarea id="de" rows="4"></textarea><div class="err" id="e_de"></div><button class="pbtn" id="go">${t().osend}</button><div id="res"></div></div>`;
 $("#go").onclick=async()=>{const ti=$("#ti").value.trim(),pr=Math.floor(+$("#pr").value),de=$("#de").value.trim(),u=me();
  const ok=setErr("ti",ti.length>=5?"":t().e_title)&setErr("pr",pr>=1?"":t().e_price)&setErr("de",de.length>=20?"":t().e_desc);if(!ok)return;
  await addDoc(collection(db,"services"),{kind:"service",label:ti.split(" ")[0].slice(0,8),g:Math.floor(Math.random()*6),cat:$("#ca").value,title:{en:ti,ar:ti},seller:{en:u.name,ar:u.name},price:pr,rating:5,count:0,desc:{en:de,ar:de},ownerUid:u.id,status:"pending",created:serverTimestamp()});
  $("#res").innerHTML=`<div class="ok">${t().ook}</div>`}};
P.profile=async()=>{
 if(!need())return;const u=await refresh();header();
 $("#app").innerHTML=`<h1>${t().prof}</h1><div class="panel" style="text-align:center;max-width:480px"><span class="av big"></span><h2>${esc(u.name)}</h2><p>${esc(u.email)}</p><p>${t().role}: <b>${u.role==="admin"?t().adm:t().student}</b></p><p>${t().bal}: <b>${u.balance||0} ${t().pts}</b> · ${t().earned}: <b>${u.earned||0}</b></p></div>`};
P.admin=async()=>{
 const u=me();if(!u||u.role!=="admin"){location.href="login.html";return}
 const [us,sv,rq,wd,tp]=await Promise.all(["users","services","requests","withdrawals","topups"].map(c=>getDocs(collection(db,c))));
 const U=us.docs.map(d=>({id:d.id,...d.data()})),S=sv.docs.map(d=>({id:d.id,...d.data()})),W=wd.docs.map(d=>({id:d.id,...d.data()})),TP=tp.docs.map(d=>({id:d.id,...d.data()}));
 const circ=U.reduce((a,x)=>a+(x.balance||0),0);
 const sec=(h,rows,cols)=>`<div class="panel tbl"><h2>${h}</h2>${rows.length?`<table>${rows}</table>`:t().none}</div>`;
 const pS=S.filter(s=>s.status==="pending"),pW=W.filter(w=>w.status==="pending"),pT=TP.filter(x=>x.status==="pending");
 const btn=(a,id,l,c="")=>`<button class="pbtn sm ${c}" data-a="${a}" data-id="${id}">${l}</button>`;
 $("#app").innerHTML=`<h1>${t().adminT}</h1><div class="stat4"><div class="panel"><b>${U.length}</b>${t().users}</div><div class="panel"><b>${S.filter(s=>s.status==="approved").length}</b>${t().active}</div><div class="panel"><b>${rq.size}</b>${t().today}</div><div class="panel"><b>${circ}</b>${t().circ}</div></div>
 ${sec(t().pendS,pS.map(s=>`<tr><td>${esc(L(s.title))}</td><td>${esc(L(s.seller))}</td><td>${s.price} ${t().pts}</td><td>${btn("sv_ok",s.id,t().approve)}${btn("sv_no",s.id,t().reject,"red")}</td></tr>`).join(""))}
 ${sec(t().topreq,pT.map(x=>`<tr><td>${esc(x.name)}</td><td>${x.points} ${t().pts}</td><td>${esc(x.method)} · ${esc(x.receipt)}</td><td>${btn("tp_ok",x.id,t().approve)}${btn("tp_no",x.id,t().reject,"red")}</td></tr>`).join(""))}
 ${sec(t().wreq,pW.map(x=>`<tr><td>${esc(x.name)}</td><td>${x.points} ${t().pts}</td><td>${esc(x.method)}</td><td>${btn("wd_ok",x.id,t().transfer_b)}${btn("wd_no",x.id,t().reject,"red")}</td></tr>`).join(""))}
 ${sec(t().usersT,U.map(x=>`<tr><td>${esc(x.name)}</td><td>${esc(x.email)}</td><td>${x.role==="admin"?t().adm:t().student}</td><td>${x.balance||0}</td><td>${stBadge(x.status==="suspended"?"suspended":"approved").replace(t().approved,x.status==="suspended"?t().suspended:t().active)}</td><td>${x.role==="admin"?"":btn("us",x.id,x.status==="suspended"?t().activate:t().suspend,x.status==="suspended"?"":"red")}</td></tr>`).join(""))}`;
 document.querySelectorAll("[data-a]").forEach(b=>b.onclick=async()=>{
  const a=b.dataset.a,id=b.dataset.id;b.disabled=true;
  if(a==="sv_ok")await updateDoc(doc(db,"services",id),{status:"approved"});
  if(a==="sv_no")await updateDoc(doc(db,"services",id),{status:"rejected"});
  if(a==="tp_ok"){const x=TP.find(z=>z.id===id),ux=U.find(z=>z.id===x.uid),bt=writeBatch(db);bt.update(doc(db,"topups",id),{status:"approved"});bt.update(doc(db,"users",x.uid),{balance:(ux.balance||0)+x.points});await bt.commit()}
  if(a==="tp_no")await updateDoc(doc(db,"topups",id),{status:"rejected"});
  if(a==="wd_ok")await updateDoc(doc(db,"withdrawals",id),{status:"transferred"});
  if(a==="wd_no"){const x=W.find(z=>z.id===id),ux=U.find(z=>z.id===x.uid),bt=writeBatch(db);bt.update(doc(db,"withdrawals",id),{status:"rejected"});bt.update(doc(db,"users",x.uid),{earned:(ux.earned||0)+x.points});await bt.commit()}
  if(a==="us"){const x=U.find(z=>z.id===id);await updateDoc(doc(db,"users",id),{status:x.status==="suspended"?"active":"suspended"})}
  render()})};
async function ready(){
 const au=await authReady;
 if(!au){setMe(null);return}
 const m=me();if(m&&m.id===au.uid)return;
 try{const s=await getDoc(doc(db,"users",au.uid));if(s.exists()&&s.data().status!=="suspended"){const u={id:au.uid,...s.data()};delete u.created;setMe(u)}else{await signOut(auth);setMe(null)}}catch(e){await signOut(auth);setMe(null)}
}
function guard(){const u=me(),pub=page==="login"||page==="signup";
 if(!u&&!pub){location.replace("login.html");return false}
 if(u&&(pub||page==="index")){location.replace(u.role==="admin"?"admin.html":"services.html");return false}
 return true}
if(!guard())document.documentElement.style.visibility="hidden";
async function render(){await ready();if(!guard())return;chrome();try{await P[page]()}catch(e){console.error(e);$("#app").innerHTML=`<div class="note">Could not reach the database: ${esc(e.code||e.message)}</div>`}}
render();
