import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getFirestore,collection,doc,getDoc,getDocs,setDoc,addDoc,updateDoc,query,where,serverTimestamp,increment,writeBatch} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,signOut,sendEmailVerification,sendPasswordResetEmail,updatePassword,reauthenticateWithCredential,EmailAuthProvider} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {FIREBASE,G,SEED,COURSES,REVIEWS,T} from "./data.js";
const fb=initializeApp(FIREBASE),db=getFirestore(fb),auth=getAuth(fb);
const authReady=new Promise(r=>{const un=onAuthStateChanged(auth,u=>{un();r(u)})});
const $=s=>document.querySelector(s);
const page=document.body.dataset.page;
const qs=new URLSearchParams(location.search);
let lang=qs.get("lang")||localStorage.getItem("lang")||"en";
const NT={en:{nav:{mycourses:"My courses"},
 incoming:"Requests to me",mine:"My requests",accepted:"Accepted",delivered:"Delivered",completed:"Completed",declined:"Declined",cancelled:"Cancelled",
 accept:"Accept",decline:"Decline",markdel:"Mark delivered",confirmpay:"Confirm and pay",cancelreq:"Cancel (refund)",rate:"Rate",rated:"Your rating",stars:"Stars",comment:"Comment (optional)",submitrev:"Send review",
 noreviews:"No reviews yet.",held:"points are held until you confirm the work.",selfown:"This is your own listing.",unavail:"This listing has no seller yet.",buyer:"Buyer",fromtxt:"From",
 lessons:"Lessons",addlesson:"Add lesson",lessontitle:"Lesson title",lessonkind:"Type",kvideo:"Video link",ktext:"Text",klink:"Link",lcontent:"Content or link",
 buycourse:"Buy this course",owned:"You own this course",open:"Open",coursesby:"By",nocourses:"No approved courses yet.",
 bought:"Bought courses",created:"Courses I created",nomine:"Nothing here yet.",lessonscount:"lessons",pendingc:"Pending course approvals",
 offertype:"What do you want to offer?",tservice:"A service",tcourse:"A course",ctitle:"Course title",cdesc:"What students will learn",cprice:"Price (points)",addl:"Add another lesson",
 cok:"Submitted. The admin will review your course.",needl:"Add at least one lesson with content.",
 photo:"Profile photo (optional)",choosephoto:"Choose photo",save:"Save changes",saved:"Saved.",verify:"Email verification",verified:"Verified",notverified:"Not verified",sendverify:"Send verification email",verifysent:"Verification email sent.",
 chpass:"Change password",curpass:"Current password",newpass:"New password",passok:"Password changed.",passbad:"Current password is wrong.",
 forgot:"Forgot password?",resetsent:"If this email has an account, a reset link was sent.",needemail:"Type your email above first.",
 salesh:"Sales and refunds",kind_course:"Course sale",kind_sale:"Service sale",kind_refund:"Refund",collectnote:"Earnings from sales are added here automatically.",
 reqnote:"Points are held now and paid to the seller only after you confirm the work. You can cancel while it is pending.",reqsent:"Request sent. Points are held until you confirm.",
 revdone:"Thanks for your review.",reviews2:"Reviews",none2:"None yet.",
 pa:"Pending course approvals"},
ar:{nav:{mycourses:"كورساتي"},
 incoming:"طلبات جاتلي",mine:"طلباتي",accepted:"اتقبل",delivered:"اتسلّم",completed:"اكتمل",declined:"اترفض",cancelled:"اتلغى",
 accept:"اقبل",decline:"ارفض",markdel:"تم التسليم",confirmpay:"أكّد وادفع",cancelreq:"الغي (استرجاع)",rate:"قيّم",rated:"تقييمك",stars:"النجوم",comment:"تعليق (اختياري)",submitrev:"ابعت التقييم",
 noreviews:"مفيش تقييمات لسه.",held:"نقطة محجوزة لحد ما تأكد الشغل.",selfown:"ده عرضك انت.",unavail:"العرض ده مالوش بائع لسه.",buyer:"المشتري",fromtxt:"من",
 lessons:"الدروس",addlesson:"أضف درس",lessontitle:"عنوان الدرس",lessonkind:"النوع",kvideo:"رابط فيديو",ktext:"نص",klink:"رابط",lcontent:"المحتوى أو الرابط",
 buycourse:"اشتري الكورس",owned:"الكورس ده بتاعك",open:"افتح",coursesby:"من",nocourses:"مفيش كورسات معتمدة لسه.",
 bought:"الكورسات اللي اشتريتها",created:"الكورسات اللي عملتها",nomine:"مفيش حاجة هنا لسه.",lessonscount:"درس",pendingc:"كورسات مستنية الموافقة",
 offertype:"عايز تعرض إيه؟",tservice:"خدمة",tcourse:"كورس",ctitle:"اسم الكورس",cdesc:"إيه اللي الطالب هيتعلمه",cprice:"السعر (نقاط)",addl:"أضف درس تاني",
 cok:"تم الإرسال. الأدمن هيراجع الكورس.",needl:"أضف درس واحد على الأقل بمحتوى.",
 photo:"صورة البروفايل (اختياري)",choosephoto:"اختار صورة",save:"احفظ التعديلات",saved:"تم الحفظ.",verify:"تأكيد الإيميل",verified:"متأكد",notverified:"مش متأكد",sendverify:"ابعت إيميل التأكيد",verifysent:"اتبعت إيميل التأكيد.",
 chpass:"تغيير كلمة المرور",curpass:"كلمة المرور الحالية",newpass:"كلمة المرور الجديدة",passok:"اتغيرت كلمة المرور.",passbad:"كلمة المرور الحالية غلط.",
 forgot:"نسيت كلمة المرور؟",resetsent:"لو الإيميل ده ليه حساب، اتبعتله لينك إعادة التعيين.",needemail:"اكتب إيميلك فوق الأول.",
 salesh:"المبيعات والاسترجاع",kind_course:"بيع كورس",kind_sale:"بيع خدمة",kind_refund:"استرجاع",collectnote:"أرباح المبيعات بتتضاف هنا تلقائي.",
 reqnote:"النقاط بتتحجز دلوقتي وبتتدفع للبائع بعد ما تأكد الشغل. تقدر تلغي وهو لسه قيد الانتظار.",reqsent:"الطلب اتبعت. النقاط محجوزة لحد ما تأكد.",
 revdone:"شكرا على تقييمك.",reviews2:"التقييمات",none2:"مفيش لسه.",
 pa:"كورسات مستنية الموافقة"}};
const t=()=>{const b=T[lang],n=NT[lang];return {...b,...n,nav:{...b.nav,...n.nav}}};
const SAFE=u=>u&&u.photo&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(u.photo)&&u.photo.length<60000;
const avatar=(u,big)=>`<span class="av${big?" big":""}${SAFE(u)?" ph":""}"${SAFE(u)?` style="background:url(${u.photo}) center/cover"`:""}></span>`;
const shrink=file=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d");const m=Math.min(i.width,i.height);x.drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,128,128);res(c.toDataURL("image/jpeg",0.8))};i.onerror=rej;i.src=r.result};r.onerror=rej;r.readAsDataURL(file)});
const safeUrl=u=>/^https:\/\/[^\s"'<>]+$/.test(u);
const ytId=u=>{const m=String(u).match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/watch\?(?:[^#]*&)?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/);return m?m[1]:null};
const lessonHtml=l=>{const c=l.content||"";let body;
 if(l.kind==="text")body=`<p style="white-space:pre-wrap;line-height:1.7">${esc(c)}</p>`;
 else if(!safeUrl(c))body=`<p>${esc(c)}</p>`;
 else if(l.kind==="video"&&ytId(c))body=`<iframe style="width:100%;aspect-ratio:16/9;border:0;border-radius:8px" src="https://www.youtube.com/embed/${ytId(c)}" allowfullscreen></iframe>`;
 else body=`<p><a href="${esc(c)}" target="_blank" rel="noopener noreferrer" style="color:#1d6fe0">${esc(c)}</a></p>`;
 return `<div class="panel"><h3>${esc(l.title)}</h3>${body}</div>`};
const stars=n=>"★".repeat(n)+"☆".repeat(5-n);
const money=(x)=>x||0;
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const me=()=>JSON.parse(localStorage.getItem("user")||"null");
const setMe=u=>u?localStorage.setItem("user",JSON.stringify(u)):localStorage.removeItem("user");
const emailOk=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const L=o=>o?.[lang]??o?.en??"";
const fmt=d=>d?.toDate?d.toDate().toLocaleDateString(lang==="ar"?"ar-EG":"en-GB"):"";
const stBadge=s=>`<span class="badge ${["approved","transferred","completed","accepted","delivered"].includes(s)?"g":["rejected","suspended","declined","cancelled"].includes(s)?"r":""}">${t()[s]||s}</span>`;
async function refresh(){const u=me();if(!u)return null;const s=await getDoc(doc(db,"users",u.id));if(s.exists()){const n={id:u.id,...s.data()};delete n.pass;setMe(n);return n}return u}
function header(){
 const n=t().nav,u=me();
 const links=u?[["services",n.services],["courses",n.courses],["top10",n.top]]:[];
 if(u)links.push(["requests",n.requests],["mycourses",n.mycourses],["offer",n.offer],["topup",n.topup],["earnings",n.earn],["profile",n.profile]);
 if(u?.role==="admin")links.push(["admin",n.admin]);
 const cur=page==="service"?"services":page;
 $("#hd").innerHTML=`<a class="logo" href="index.html">skill<b>o</b></a><nav>${links.map(([p,l])=>`<a href="${p}.html" class="${cur===p?"on":""}">${l}</a>`).join("")}</nav><div class="sp"></div>${u?`<span class="bal">${t().bal}: ${u.balance??0} ${t().pts}</span><button class="lang" id="lo">${n.logout}</button>`:`<a class="lang" href="login.html">${n.login}</a><a class="lang" href="signup.html">${n.signup}</a>`}<button class="lang" id="lb">${t().lb}</button>`;
 $("#lb").onclick=()=>{lang=lang==="ar"?"en":"ar";localStorage.setItem("lang",lang);render()};
 if(u)$("#lo").onclick=async()=>{await signOut(auth);setMe(null);location.href="login.html"};
}
function chrome(){if(!document.getElementById("xs")){const s=document.createElement("style");s.id="xs";s.textContent=".av.ph:before,.av.ph:after{display:none}.row2{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.pbtn.sm{padding:7px 12px;font-size:13px}.rev{border-top:1px solid #e3ecef;padding:10px 0}";document.head.appendChild(s)}document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";header()}
const need=()=>{if(!me()){location.href="login.html";return false}return true};
const catLabel=c=>t()[c]||c;
const card=s=>`<a class="card" href="service.html?id=${esc(s.id)}"><div class="cv" style="background:${G[s.g%6]}">${esc(s.label)}<span class="cat">${esc(catLabel(s.cat)).toUpperCase()}</span></div><div class="bd"><div class="t">${esc(L(s.title))}</div><div class="s"><span class="av"></span>${esc(L(s.seller))}</div><div class="r"><span><span class="st">★</span> ${s.rating} (${s.count})</span><span class="pr">${s.price} ${t().pts}</span></div></div></a>`;
async function reviewsAll(){const s=await getDocs(collection(db,"reviews"));return s.docs.map(d=>({id:d.id,...d.data()}))}
async function services(){const [s,rv]=await Promise.all([getDocs(query(collection(db,"services"),where("status","==","approved"))),reviewsAll()]);
 return s.docs.map(d=>{const x={id:d.id,...d.data()};const r=rv.filter(v=>v.kind==="service"&&v.targetId===x.id);if(r.length){const n=x.count+r.length;x.rating=Math.round(((x.rating*x.count+r.reduce((a,v)=>a+v.rating,0))/n)*10)/10;x.count=n}return x})}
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
 const rv=await getDocs(query(collection(db,"reviews"),where("targetId","==",id)));
 const R=rv.docs.map(x=>x.data()).filter(v=>v.kind==="service").sort((a,b)=>(b.created?.seconds||0)-(a.created?.seconds||0));
 const s={id:d.id,...d.data()},u=me();
 const n=s.count+R.length,avg=n?Math.round(((s.rating*s.count+R.reduce((a,v)=>a+v.rating,0))/n)*10)/10:s.rating;
 const act=!s.ownerUid?`<p>${t().unavail}</p>`:s.ownerUid===u.id?`<p>${t().selfown}</p>`:`<a class="pbtn" style="display:block" href="request.html?id=${esc(s.id)}">${t().reqsvc}</a>`;
 $("#app").innerHTML=`<p><a href="services.html" style="color:#1d6fe0">← ${t().back}</a></p><div class="panel" style="padding:0;overflow:hidden"><div class="cv" style="background:${G[s.g%6]};height:170px;font-size:56px">${esc(s.label)}</div><div class="two" style="padding:24px"><div><h1>${esc(L(s.title))}</h1><p style="line-height:1.7">${esc(L(s.desc))}</p><h2>${t().reviews}</h2>${R.length?R.map(r=>`<div class="rev"><b>${esc(r.name)}</b> <span class="st">${stars(r.rating)}</span><br>${esc(r.comment)}</div>`).join(""):`<p>${t().noreviews}</p>`}</div><div class="panel" style="text-align:center;background:#f3f7f9">${avatar(null,true)}<h3>${esc(L(s.seller))}</h3><div><span class="st">★</span> ${avg} · ${n}</div><p class="pr" style="font-size:24px">${s.price} ${t().pts}</p>${act}<div class="ok" style="margin-top:12px">${t().verified}</div></div></div></div>`};

P.request=async()=>{
 const id=qs.get("id");const d=id&&await getDoc(doc(db,"services",id));
 if(!d||!d.exists()){$("#app").innerHTML=`<p>${t().nf}</p>`;return}
 const s={id:d.id,...d.data()},u=await refresh();header();
 if(!s.ownerUid||s.ownerUid===u.id){$("#app").innerHTML=`<p>${s.ownerUid?t().selfown:t().unavail}</p><p><a href="service.html?id=${esc(s.id)}" style="color:#1d6fe0">← ${t().back}</a></p>`;return}
 $("#app").innerHTML=`<div class="panel form"><h1>${t().rq}: ${esc(L(s.title))}</h1><p>${t().rqsub} ${esc(L(s.seller))}.</p><p><b>${s.price} ${t().pts}</b> ${t().held}</p><p style="font-size:13px;color:#4a6670">${t().reqnote}</p>${field("name",t().name)}${field("email",t().email,"email","you@university.edu")}<label for="det">${t().details}</label><textarea id="det" rows="4"></textarea><div class="err" id="e_det"></div><button class="pbtn" id="go">${t().send}</button> <a class="pbtn sec" href="service.html?id=${esc(s.id)}" style="display:inline-block">${t().back}</a><div id="res"></div></div>`;
 $("#name").value=u.name;$("#email").value=u.email;
 $("#go").onclick=async()=>{
  const n=$("#name").value.trim(),e=$("#email").value.trim(),x=$("#det").value.trim();
  const a=setErr("name",n.length>=2?"":t().e_name),b=setErr("email",emailOk(e)?"":t().e_email),c=setErr("det",x.length>=20?"":t().e_det);
  if(!(a&&b&&c))return;
  const f=await refresh();if((f.balance||0)<s.price){setErr("det",t().e_bal);return}
  $("#go").disabled=true;
  try{const bt=writeBatch(db);bt.update(doc(db,"users",u.id),{balance:(f.balance||0)-s.price});
   bt.set(doc(collection(db,"requests")),{uid:u.id,sellerUid:s.ownerUid,serviceId:s.id,service:s.title,seller:s.seller,price:s.price,name:n,email:u.email,details:x,status:"pending",created:serverTimestamp()});
   await bt.commit();await refresh();header();$("#res").innerHTML=`<div class="ok">${t().reqsent}</div>`}
  catch(er){console.error(er);$("#go").disabled=false;$("#res").innerHTML=`<div class="err">${esc(er.code||er.message)}</div>`}}};

const authPage=mode=>async()=>{
 const su=mode==="signup";let photo="";
 $("#app").innerHTML=`<div class="panel form"><h1>${su?t().su:t().wback}</h1><p>${t().wtxt}</p>${su?field("name",t().name,"text","e.g. Omar Ahmed"):""}${field("email",t().email,"email","you@university.edu")}${field("pass",t().pass,"password","≥ 6")}${su?field("pass2",t().pass2,"password")+`<label>${t().photo}</label><div class="row2"><span id="pv">${avatar(null,true)}</span><input id="ph" type="file" accept="image/*"></div><div class="err" id="e_ph"></div>`:`<p><a href="#" id="fg" style="color:#1d6fe0">${t().forgot}</a></p>`}<button class="pbtn" id="go" style="width:100%">${su?t().createacc:t().li}</button><p>${su?t().have+` <a href="login.html" style="color:#1d6fe0"><b>${t().li}</b></a>`:t().newto+` <a href="signup.html" style="color:#1d6fe0"><b>${t().su}</b></a>`}</p><div id="res"></div></div>`;
 if(su)$("#ph").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{photo=await shrink(f);$("#pv").innerHTML=avatar({photo},true);setErr("ph","")}catch(x){photo="";setErr("ph","Invalid image")}};
 if(!su)$("#fg").onclick=async ev=>{ev.preventDefault();const e=$("#email").value.trim();if(!emailOk(e)){setErr("email",t().needemail);return}try{await sendPasswordResetEmail(auth,e)}catch(x){}$("#res").innerHTML=`<div class="ok">${t().resetsent}</div>`};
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
    const u={name:n,email:e,role:"student",balance:0,earned:0,status:"active"};if(photo)u.photo=photo;
    await setDoc(doc(db,"users",c.user.uid),{...u,created:serverTimestamp()});setMe({id:c.user.uid,...u});
    try{await sendEmailVerification(c.user)}catch(x){}
    location.href="services.html";return}
   let c;try{c=await signInWithEmailAndPassword(auth,e,p)}catch(x){$("#go").disabled=false;return setErr("pass",t().e_bad)&&0}
   const s=await getDoc(doc(db,"users",c.user.uid));
   if(!s.exists()){await signOut(auth);$("#go").disabled=false;return setErr("pass",t().e_bad)&&0}
   if(s.data().status==="suspended"){await signOut(auth);$("#go").disabled=false;return setErr("pass",t().e_susp)&&0}
   const u={id:c.user.uid,...s.data()};delete u.created;setMe(u);location.href=u.role==="admin"?"admin.html":"services.html"
  }catch(x){console.error(x);$("#go").disabled=false;$("#res").innerHTML=`<div class="err">${esc(x.code||x.message)}</div>`}
 }};

P.login=authPage("login");P.signup=authPage("signup");
P.requests=async()=>{
 if(!need())return;const u=await refresh();header();
 const [a,b]=await Promise.all([getDocs(query(collection(db,"requests"),where("uid","==",u.id))),getDocs(query(collection(db,"requests"),where("sellerUid","==",u.id)))]);
 const mk=d=>({id:d.id,...d.data()}),srt=(x,y)=>(y.created?.seconds||0)-(x.created?.seconds||0);
 const mine=a.docs.map(mk).sort(srt),inc=b.docs.map(mk).sort(srt);
 const rev={};await Promise.all(mine.filter(r=>r.status==="completed").map(async r=>{const g=await getDoc(doc(db,"reviews","rq_"+r.id));if(g.exists())rev[r.id]=g.data()}));
 const bb=(x,id,l,c="")=>`<button class="pbtn sm ${c}" data-a="${x}" data-id="${id}">${l}</button>`;
 const mineRows=mine.map(r=>`<tr><td>${esc(L(r.service))}<br><small>${t().fromtxt} ${esc(L(r.seller))}</small></td><td>${r.price} ${t().pts}</td><td>${stBadge(r.status)}</td><td>${fmt(r.created)}</td><td>${r.status==="pending"?bb("cancel",r.id,t().cancelreq,"red"):r.status==="delivered"?bb("confirm",r.id,t().confirmpay):r.status==="completed"?(rev[r.id]?`${t().rated}: <span class="st">${stars(rev[r.id].rating)}</span>`:`<span class="row2"><select id="rt_${r.id}" style="width:auto">${[5,4,3,2,1].map(n=>`<option value="${n}">${stars(n)}</option>`).join("")}</select><input id="rc_${r.id}" placeholder="${esc(t().comment)}" maxlength="500" style="width:auto">${bb("rate",r.id,t().submitrev)}</span>`):""}</td></tr>`).join("");
 const incRows=inc.map(r=>`<tr><td>${esc(L(r.service))}<br><small>${esc(r.details)}</small></td><td>${t().buyer}: ${esc(r.name)}<br><small>${esc(r.email)}</small></td><td>${r.price} ${t().pts}</td><td>${stBadge(r.status)}</td><td>${r.status==="pending"?bb("accept",r.id,t().accept)+bb("decline",r.id,t().decline,"red"):r.status==="accepted"?bb("deliver",r.id,t().markdel):""}</td></tr>`).join("");
 $("#app").innerHTML=`<h1>${t().mine}</h1><div class="panel tbl">${mine.length?`<table><tr><th>${t().service}</th><th>${t().amount}</th><th>${t().status}</th><th>${t().date}</th><th></th></tr>${mineRows}</table>`:t().none}</div><h1>${t().incoming}</h1><div class="panel tbl">${inc.length?`<table><tr><th>${t().service}</th><th>${t().buyer}</th><th>${t().amount}</th><th>${t().status}</th><th></th></tr>${incRows}</table>`:t().none}</div>`;
 document.querySelectorAll("[data-a]").forEach(b=>b.onclick=async()=>{
  b.disabled=true;const x=b.dataset.a,id=b.dataset.id,r=[...mine,...inc].find(z=>z.id===id),bt=writeBatch(db),rr=doc(db,"requests",id);
  const cr=(cid,kind,to,field)=>bt.set(doc(db,"credits",cid),{kind,toUid:to,fromUid:u.id,amount:r.price,field,ref:id,collected:false,created:serverTimestamp()});
  try{
   if(x==="cancel"){bt.update(rr,{status:"cancelled"});cr("r_"+id,"refund",r.uid,"balance")}
   if(x==="confirm"){bt.update(rr,{status:"completed"});cr("s_"+id,"sale",r.sellerUid,"earned")}
   if(x==="accept")bt.update(rr,{status:"accepted"});
   if(x==="deliver")bt.update(rr,{status:"delivered"});
   if(x==="decline"){bt.update(rr,{status:"declined"});cr("r_"+id,"refund",r.uid,"balance")}
   if(x==="rate")bt.set(doc(db,"reviews","rq_"+id),{uid:u.id,name:u.name,kind:"service",targetId:r.serviceId,ref:id,rating:+$("#rt_"+id).value,comment:$("#rc_"+id).value.trim().slice(0,500),created:serverTimestamp()});
   await bt.commit();await collectAll();render()}catch(e){console.error(e);b.disabled=false;alert(e.code||e.message)}})};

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
 const [ws,cs]=await Promise.all([getDocs(query(collection(db,"withdrawals"),where("uid","==",u.id))),getDocs(query(collection(db,"credits"),where("toUid","==",u.id)))]);
 const w=ws.docs.map(d=>d.data()),C=cs.docs.map(d=>d.data()).filter(c=>c.field==="earned").sort((x,y)=>(y.created?.seconds||0)-(x.created?.seconds||0));
 $("#app").innerHTML=`<h1>${t().earnT}</h1><div class="two" style="grid-template-columns:1fr 1.4fr"><div class="panel"><p>${t().earned}</p><h1 style="font-size:40px;color:#0b3a45">${u.earned||0} ${t().pts}</h1><p style="font-size:13px;color:#4a6670">${t().collectnote}</p></div><div class="panel form" style="max-width:none"><h2>${t().wd}</h2>${field("wp",t().wdp,"number","100")}<label>${t().recv}</label><select id="wm"><option>Vodafone Cash</option><option>InstaPay</option></select><button class="pbtn" id="go">${t().reqwd}</button><p style="font-size:13px;color:#4a6670">${t().wdmin}</p><div id="res"></div></div></div><div class="panel tbl"><h2>${t().salesh}</h2>${C.length?`<table><tr><th></th><th>${t().amount}</th><th>${t().date}</th></tr>${C.map(c=>`<tr><td>${t()["kind_"+c.kind]||c.kind}</td><td>+${c.amount}</td><td>${fmt(c.created)}</td></tr>`).join("")}</table>`:t().none}</div><div class="panel tbl"><h2>${t().hist}</h2>${w.length?`<table><tr><th>${t().amount}</th><th>${t().status}</th><th>${t().date}</th></tr>${w.map(x=>`<tr><td>-${x.points}</td><td>${stBadge(x.status)}</td><td>${fmt(x.created)}</td></tr>`).join("")}</table>`:t().none}</div><div class="note">${t().demo}</div>`;
 $("#go").onclick=async()=>{const p=Math.floor(+$("#wp").value);if(!setErr("wp",p>=100&&p<=(u.earned||0)?"":t().e_wd))return;
  const bt=writeBatch(db);bt.update(doc(db,"users",u.id),{earned:(u.earned||0)-p});bt.set(doc(collection(db,"withdrawals")),{uid:u.id,name:u.name,points:p,method:$("#wm").value,status:"pending",created:serverTimestamp()});await bt.commit();
  $("#res").innerHTML=`<div class="ok">${t().wdok}</div>`;await refresh();setTimeout(render,1200)}};

const courseList=async()=>{const [s,rv]=await Promise.all([getDocs(query(collection(db,"courses"),where("status","==","approved"))),reviewsAll()]);
 return s.docs.map(d=>{const x={id:d.id,...d.data()};const r=rv.filter(v=>v.kind==="course"&&v.targetId===x.id);x.n=r.length;x.avg=r.length?Math.round(r.reduce((a,v)=>a+v.rating,0)/r.length*10)/10:0;x.revs=r;return x})};
const lessonsOf=async cid=>(await getDocs(collection(db,"courses",cid,"lessons"))).docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.order-b.order);
P.courses=async()=>{
 const id=qs.get("id"),u=me(),all=await courseList();
 if(id){
  const c=all.find(x=>x.id===id);
  if(!c){$("#app").innerHTML=`<p>${t().nf}</p><p><a href="courses.html" style="color:#1d6fe0">← ${t().back}</a></p>`;return}
  const pg=await getDoc(doc(db,"purchases",u.id+"_"+id)),owned=pg.exists()||c.ownerUid===u.id;
  let ls=[];if(owned)ls=await lessonsOf(id);
  const myrev=c.revs.find(r=>r.uid===u.id);
  $("#app").innerHTML=`<p><a href="courses.html" style="color:#1d6fe0">← ${t().back}</a></p><div class="panel"><h1>${esc(c.title)}</h1><p>${t().coursesby} ${esc(c.ownerName)} · <span class="st">★</span> ${c.n?c.avg+" ("+c.n+")":"-"} · ${c.lessonCount||0} ${t().lessonscount}</p><p style="white-space:pre-wrap;line-height:1.7">${esc(c.desc)}</p><p class="pr">${c.price} ${t().pts}</p>${owned?`<div class="ok">${c.ownerUid===u.id?t().selfown:t().owned}</div>`:`<button class="pbtn" id="buy">${t().buycourse}</button><div class="err" id="e_buy"></div>`}</div>${owned?`<h2>${t().lessons}</h2>${ls.map(lessonHtml).join("")||`<p>${t().none2}</p>`}`:""}<h2>${t().reviews2}</h2><div class="panel">${c.revs.length?c.revs.map(r=>`<div class="rev"><b>${esc(r.name)}</b> <span class="st">${stars(r.rating)}</span><br>${esc(r.comment)}</div>`).join(""):t().noreviews}${pg.exists()&&!myrev?`<div class="row2" style="margin-top:12px"><select id="rt" style="width:auto">${[5,4,3,2,1].map(n=>`<option value="${n}">${stars(n)}</option>`).join("")}</select><input id="rc" placeholder="${esc(t().comment)}" maxlength="500" style="width:auto"><button class="pbtn sm" id="rv">${t().submitrev}</button></div>`:""}</div>`;
  if($("#buy"))$("#buy").onclick=async()=>{const f=await refresh();if((f.balance||0)<c.price){$("#e_buy").textContent=t().e_bal;return}
   $("#buy").disabled=true;const pid=u.id+"_"+id,bt=writeBatch(db);
   bt.update(doc(db,"users",u.id),{balance:(f.balance||0)-c.price});
   bt.set(doc(db,"purchases",pid),{uid:u.id,courseId:id,course:c.title,price:c.price,created:serverTimestamp()});
   bt.set(doc(db,"credits","p_"+pid),{kind:"course",toUid:c.ownerUid,fromUid:u.id,amount:c.price,field:"earned",ref:pid,collected:false,created:serverTimestamp()});
   try{await bt.commit();await refresh();render()}catch(e){console.error(e);$("#buy").disabled=false;$("#e_buy").textContent=e.code||e.message}};
  if($("#rv"))$("#rv").onclick=async()=>{$("#rv").disabled=true;const pid=u.id+"_"+id;try{await setDoc(doc(db,"reviews","cp_"+pid),{uid:u.id,name:u.name,kind:"course",targetId:id,ref:pid,rating:+$("#rt").value,comment:$("#rc").value.trim().slice(0,500),created:serverTimestamp()});render()}catch(e){console.error(e);$("#rv").disabled=false;alert(e.code||e.message)}};
  return}
 $("#app").innerHTML=`<h1>${t().coursesT}</h1><div class="grid">${all.map(c=>`<a class="card" href="courses.html?id=${esc(c.id)}"><div class="cv" style="background:${G[5]};height:90px;font-size:22px;padding:0 10px;text-align:center">${esc(c.title)}</div><div class="bd"><div class="s">${avatar(null)}${esc(c.ownerName)}</div><div class="r"><span><span class="st">★</span> ${c.n?c.avg+" ("+c.n+")":"-"}</span><span>${c.lessonCount||0} ${t().lessonscount}</span></div><p class="pr">${c.price} ${t().pts}</p></div></a>`).join("")||`<p>${t().nocourses}</p>`}</div><div class="note">${t().demo}</div>`};
P.mycourses=async()=>{
 if(!need())return;const u=await refresh();header();
 const [ps,cs]=await Promise.all([getDocs(query(collection(db,"purchases"),where("uid","==",u.id))),getDocs(query(collection(db,"courses"),where("ownerUid","==",u.id)))]);
 const bought=(await Promise.all(ps.docs.map(async d=>{const g=await getDoc(doc(db,"courses",d.data().courseId));return g.exists()?{id:g.id,...g.data()}:null}))).filter(Boolean);
 const mine=cs.docs.map(d=>({id:d.id,...d.data()}));
 $("#app").innerHTML=`<h1>${t().bought}</h1><div class="panel tbl">${bought.length?`<table>${bought.map(c=>`<tr><td>${esc(c.title)}</td><td>${esc(c.ownerName)}</td><td><a class="pbtn sm" style="display:inline-block" href="courses.html?id=${esc(c.id)}">${t().open}</a></td></tr>`).join("")}</table>`:t().nomine}</div><h1>${t().created}</h1><div class="panel tbl">${mine.length?`<table>${mine.map(c=>`<tr><td>${esc(c.title)}</td><td>${stBadge(c.status)}</td><td>${c.lessonCount||0} ${t().lessonscount}</td><td><a class="pbtn sm" style="display:inline-block" href="courses.html?id=${esc(c.id)}">${t().open}</a> <button class="pbtn sm sec" data-add="${esc(c.id)}">${t().addlesson}</button><div id="f_${esc(c.id)}"></div></td></tr>`).join("")}</table>`:t().nomine}</div>`;
 document.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{const cid=b.dataset.add,c=mine.find(x=>x.id===cid),box=$("#f_"+cid);
  box.innerHTML=`<div class="panel form" style="max-width:none"><input id="lt" placeholder="${esc(t().lessontitle)}" maxlength="100"><select id="lk"><option value="text">${t().ktext}</option><option value="video">${t().kvideo}</option><option value="link">${t().klink}</option></select><textarea id="lc" rows="3" placeholder="${esc(t().lcontent)}"></textarea><button class="pbtn sm" id="ls">${t().addlesson}</button><div class="err" id="le"></div></div>`;
  $("#ls").onclick=async()=>{const ti=$("#lt").value.trim(),co=$("#lc").value.trim(),k=$("#lk").value;if(!ti||!co){$("#le").textContent=t().needl;return}
   if(k!=="text"&&!safeUrl(co)){$("#le").textContent="https://...";return}
   $("#ls").disabled=true;try{const bt=writeBatch(db);bt.set(doc(collection(db,"courses",cid,"lessons")),{title:ti,kind:k,content:co,order:(c.lessonCount||0)+1});bt.update(doc(db,"courses",cid),{lessonCount:(c.lessonCount||0)+1});await bt.commit()}catch(e){$("#ls").disabled=false;$("#le").textContent=e.code||e.message;return}
   render()}})};

P.offer=async()=>{
 if(!need())return;
 let kind="service",nl=1;
 const draw=()=>{$("#app").innerHTML=`<div class="panel form"><h1>${t().offerT}</h1><label>${t().offertype}</label><select id="ty"><option value="service"${kind==="service"?" selected":""}>${t().tservice}</option><option value="course"${kind==="course"?" selected":""}>${t().tcourse}</option></select>`+(kind==="service"?`${field("ti",t().otitle)}<label>${t().ocat}</label><select id="ca"><option value="lessons">${catLabel("lessons")}</option><option value="design">${t().design}</option><option value="printing">${t().printing}</option></select>${field("pr",t().oprice,"number")}<label for="de">${t().odesc}</label><textarea id="de" rows="4"></textarea><div class="err" id="e_de"></div>`:`${field("ti",t().ctitle)}${field("pr",t().cprice,"number")}<label for="de">${t().cdesc}</label><textarea id="de" rows="3"></textarea><div class="err" id="e_de"></div><h2>${t().lessons}</h2><div id="ls"></div><button class="pbtn sm sec" id="al" type="button">${t().addl}</button><div class="err" id="e_ls"></div>`)+`<button class="pbtn" id="go">${t().osend}</button><div id="res"></div></div>`;
  $("#ty").onchange=e=>{kind=e.target.value;draw()};
  if(kind==="course"){const add=()=>{const i=$("#ls").children.length;const d=document.createElement("div");d.className="panel";d.innerHTML=`<input class="lt" placeholder="${esc(t().lessontitle)}" maxlength="100"><select class="lk"><option value="text">${t().ktext}</option><option value="video">${t().kvideo}</option><option value="link">${t().klink}</option></select><textarea class="lc" rows="2" placeholder="${esc(t().lcontent)}"></textarea>`;$("#ls").appendChild(d)};add();$("#al").onclick=()=>{if($("#ls").children.length<20)add()}}
  $("#go").onclick=async()=>{const ti=$("#ti").value.trim(),pr=Math.floor(+$("#pr").value),de=$("#de").value.trim(),u=me();
   const ok=setErr("ti",ti.length>=5?"":t().e_title)&setErr("pr",pr>=1?"":t().e_price)&setErr("de",de.length>=20?"":t().e_desc);if(!ok)return;
   $("#go").disabled=true;
   try{
    if(kind==="service"){await addDoc(collection(db,"services"),{kind:"service",label:ti.split(" ")[0].slice(0,8),g:Math.floor(Math.random()*6),cat:$("#ca").value,title:{en:ti,ar:ti},seller:{en:u.name,ar:u.name},price:pr,rating:5,count:0,desc:{en:de,ar:de},ownerUid:u.id,status:"pending",created:serverTimestamp()});$("#res").innerHTML=`<div class="ok">${t().ook}</div>`;return}
    const rows=[...$("#ls").children].map(d=>({title:d.querySelector(".lt").value.trim(),kind:d.querySelector(".lk").value,content:d.querySelector(".lc").value.trim()})).filter(x=>x.title||x.content);
    const bad=!rows.length||rows.some(x=>!x.title||!x.content||(x.kind!=="text"&&!safeUrl(x.content)));
    if(bad){$("#e_ls").textContent=t().needl+" (https://...)";$("#go").disabled=false;return}
    const cr=doc(collection(db,"courses")),bt=writeBatch(db);
    bt.set(cr,{title:ti,desc:de,price:pr,ownerUid:u.id,ownerName:u.name,status:"pending",created:serverTimestamp(),lessonCount:rows.length});
    rows.forEach((x,i)=>bt.set(doc(collection(db,"courses",cr.id,"lessons")),{...x,order:i+1}));
    await bt.commit();$("#res").innerHTML=`<div class="ok">${t().cok}</div>`
   }catch(e){console.error(e);$("#go").disabled=false;$("#res").innerHTML=`<div class="err">${esc(e.code||e.message)}</div>`}}};
 draw()};

P.profile=async()=>{
 if(!need())return;const u=await refresh();header();const au=auth.currentUser;let photo=u.photo||"";
 $("#app").innerHTML=`<h1>${t().prof}</h1><div class="panel form"><div style="text-align:center"><span id="pv">${avatar(u,true)}</span></div><p style="text-align:center">${esc(u.email)} · ${u.role==="admin"?t().adm:t().student}</p><p style="text-align:center">${t().bal}: <b>${u.balance||0} ${t().pts}</b> · ${t().earned}: <b>${u.earned||0}</b></p>${field("name",t().name)}<label>${t().photo}</label><input id="ph" type="file" accept="image/*"><div class="err" id="e_ph"></div><button class="pbtn" id="sv">${t().save}</button><div id="r1"></div></div>
 <div class="panel form"><h2>${t().verify}</h2><p>${au&&au.emailVerified?`<span class="ok">${t().verified}</span>`:`<span class="badge">${t().notverified}</span>`}</p>${au&&!au.emailVerified?`<button class="pbtn sm" id="vf">${t().sendverify}</button>`:""}<div id="r2"></div></div>
 <div class="panel form"><h2>${t().chpass}</h2>${field("cp",t().curpass,"password")}${field("np",t().newpass,"password")}<button class="pbtn" id="pc">${t().chpass}</button><div id="r3"></div></div>`;
 $("#name").value=u.name;
 $("#ph").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{photo=await shrink(f);$("#pv").innerHTML=avatar({photo},true);setErr("ph","")}catch(x){setErr("ph","Invalid image")}};
 $("#sv").onclick=async()=>{const n=$("#name").value.trim();if(!setErr("name",n.length>=2?"":t().e_name))return;
  try{const d={name:n};if(photo&&photo!==u.photo)d.photo=photo;await updateDoc(doc(db,"users",u.id),d);await refresh();header();$("#r1").innerHTML=`<div class="ok">${t().saved}</div>`}catch(e){$("#r1").innerHTML=`<div class="err">${esc(e.code||e.message)}</div>`}};
 if($("#vf"))$("#vf").onclick=async()=>{try{await sendEmailVerification(au);$("#r2").innerHTML=`<div class="ok">${t().verifysent}</div>`}catch(e){$("#r2").innerHTML=`<div class="err">${esc(e.code||e.message)}</div>`}};
 $("#pc").onclick=async()=>{const c=$("#cp").value,n=$("#np").value;if(!setErr("np",n.length>=6?"":t().e_pass))return;
  try{await reauthenticateWithCredential(au,EmailAuthProvider.credential(u.email,c))}catch(e){$("#r3").innerHTML=`<div class="err">${t().passbad}</div>`;return}
  try{await updatePassword(au,n);$("#r3").innerHTML=`<div class="ok">${t().passok}</div>`}catch(e){$("#r3").innerHTML=`<div class="err">${esc(e.code||e.message)}</div>`}};
};

P.admin=async()=>{
 const u=me();if(!u||u.role!=="admin"){location.href="login.html";return}
 const [us,sv,rq,wd,tp,cv]=await Promise.all(["users","services","requests","withdrawals","topups","courses"].map(c=>getDocs(collection(db,c))));
 const U=us.docs.map(d=>({id:d.id,...d.data()})),S=sv.docs.map(d=>({id:d.id,...d.data()})),W=wd.docs.map(d=>({id:d.id,...d.data()})),TP=tp.docs.map(d=>({id:d.id,...d.data()}));
 const CV=cv.docs.map(d=>({id:d.id,...d.data()})).filter(c=>c.status==="pending");const circ=U.reduce((a,x)=>a+(x.balance||0),0);
 const sec=(h,rows,cols)=>`<div class="panel tbl"><h2>${h}</h2>${rows.length?`<table>${rows}</table>`:t().none}</div>`;
 const pS=S.filter(s=>s.status==="pending"),pW=W.filter(w=>w.status==="pending"),pT=TP.filter(x=>x.status==="pending");
 const btn=(a,id,l,c="")=>`<button class="pbtn sm ${c}" data-a="${a}" data-id="${id}">${l}</button>`;
 $("#app").innerHTML=`<h1>${t().adminT}</h1><div class="stat4"><div class="panel"><b>${U.length}</b>${t().users}</div><div class="panel"><b>${S.filter(s=>s.status==="approved").length}</b>${t().active}</div><div class="panel"><b>${rq.size}</b>${t().today}</div><div class="panel"><b>${circ}</b>${t().circ}</div></div>
 ${sec(t().pendS,pS.map(s=>`<tr><td>${esc(L(s.title))}</td><td>${esc(L(s.seller))}</td><td>${s.price} ${t().pts}</td><td>${btn("sv_ok",s.id,t().approve)}${btn("sv_no",s.id,t().reject,"red")}</td></tr>`).join(""))}
 ${sec(t().pa,CV.map(c=>`<tr><td>${esc(c.title)}</td><td>${esc(c.ownerName)}</td><td>${c.price} ${t().pts} · ${c.lessonCount||0} ${t().lessonscount}</td><td>${btn("cv_ok",c.id,t().approve)}${btn("cv_no",c.id,t().reject,"red")}</td></tr>`).join(""))}
 ${sec(t().topreq,pT.map(x=>`<tr><td>${esc(x.name)}</td><td>${x.points} ${t().pts}</td><td>${esc(x.method)} · ${esc(x.receipt)}</td><td>${btn("tp_ok",x.id,t().approve)}${btn("tp_no",x.id,t().reject,"red")}</td></tr>`).join(""))}
 ${sec(t().wreq,pW.map(x=>`<tr><td>${esc(x.name)}</td><td>${x.points} ${t().pts}</td><td>${esc(x.method)}</td><td>${btn("wd_ok",x.id,t().transfer_b)}${btn("wd_no",x.id,t().reject,"red")}</td></tr>`).join(""))}
 ${sec(t().usersT,U.map(x=>`<tr><td>${esc(x.name)}</td><td>${esc(x.email)}</td><td>${x.role==="admin"?t().adm:t().student}</td><td>${x.balance||0}</td><td>${stBadge(x.status==="suspended"?"suspended":"approved").replace(t().approved,x.status==="suspended"?t().suspended:t().active)}</td><td>${x.role==="admin"?"":btn("us",x.id,x.status==="suspended"?t().activate:t().suspend,x.status==="suspended"?"":"red")}</td></tr>`).join(""))}`;
 document.querySelectorAll("[data-a]").forEach(b=>b.onclick=async()=>{
  const a=b.dataset.a,id=b.dataset.id;b.disabled=true;
  if(a==="sv_ok")await updateDoc(doc(db,"services",id),{status:"approved"});
  if(a==="sv_no")await updateDoc(doc(db,"services",id),{status:"rejected"});
  if(a==="cv_ok")await updateDoc(doc(db,"courses",id),{status:"approved"});
  if(a==="cv_no")await updateDoc(doc(db,"courses",id),{status:"rejected"});
  if(a==="tp_ok"){const x=TP.find(z=>z.id===id),ux=U.find(z=>z.id===x.uid),bt=writeBatch(db);bt.update(doc(db,"topups",id),{status:"approved"});bt.update(doc(db,"users",x.uid),{balance:(ux.balance||0)+x.points});await bt.commit()}
  if(a==="tp_no")await updateDoc(doc(db,"topups",id),{status:"rejected"});
  if(a==="wd_ok")await updateDoc(doc(db,"withdrawals",id),{status:"transferred"});
  if(a==="wd_no"){const x=W.find(z=>z.id===id),ux=U.find(z=>z.id===x.uid),bt=writeBatch(db);bt.update(doc(db,"withdrawals",id),{status:"rejected"});bt.update(doc(db,"users",x.uid),{earned:(ux.earned||0)+x.points});await bt.commit()}
  if(a==="us"){const x=U.find(z=>z.id===id);await updateDoc(doc(db,"users",id),{status:x.status==="suspended"?"active":"suspended"})}
  render()})};
async function collectAll(){const u=me();if(!u)return;
 try{const s=await getDocs(query(collection(db,"credits"),where("toUid","==",u.id),where("collected","==",false)));
  for(const d of s.docs){const c=d.data();const f=await getDoc(doc(db,"users",u.id));const bt=writeBatch(db);
   bt.update(doc(db,"users",u.id),{[c.field]:(f.data()[c.field]||0)+c.amount,lastCollected:d.id});bt.update(d.ref,{collected:true});await bt.commit()}
  if(s.size)await refresh()}catch(e){console.error("collect",e)}}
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
async function render(){await ready();if(!guard())return;if(me())await collectAll();chrome();try{await P[page]()}catch(e){console.error(e);$("#app").innerHTML=`<div class="note">Could not reach the database: ${esc(e.code||e.message)}</div>`}}
render();
