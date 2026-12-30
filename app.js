(function(){"use strict";
const cfg=window.APP_CONFIG;if(!cfg)throw new Error("APP_CONFIG missing");
const $=id=>document.getElementById(id),SVGNS="http://www.w3.org/2000/svg",QKEY="ssgis_inq_queue";
const okUrl=u=>{try{const p=new URL(String(u).trim());return p.protocol==="https:"||p.protocol==="http:"}catch(_){return false}};
const driveId=u=>{const s=String(u||"").trim();for(const r of[/\/folders\/([a-zA-Z0-9_-]{10,})/,/\/file\/d\/([a-zA-Z0-9_-]{10,})/,/[?&]id=([a-zA-Z0-9_-]{10,})/,/\/d\/([a-zA-Z0-9_-]{10,})/]){const m=s.match(r);if(m)return m[1]}return null};
const embedUrl=u=>{
  if(!okUrl(u))return null;const l=u.toLowerCase();if(l.includes("your_")||l.includes("file_id")||l.includes("folder_id"))return null;
  const id=driveId(u);
  if(id&&l.includes("drive.google.com")){
    if(l.includes("/folders/"))return"https://drive.google.com/embeddedfolderview?id="+encodeURIComponent(id)+"#grid";
    return"https://drive.google.com/file/d/"+encodeURIComponent(id)+"/preview";
  }
  return"https://docs.google.com/gview?embedded=true&url="+encodeURIComponent(u.replace(/export=download/gi,"export=view").trim());
};
const ytEmbed=u=>{const m=String(u||"").match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);return m?"https://www.youtube-nocookie.com/embed/"+m[1]+"?autoplay=1&mute=1&loop=1&playlist="+m[1]+"&rel=0":null};
const waUrl=m=>"https://wa.me/"+String(cfg.whatsappNumber||"").replace(/\D/g,"")+"?text="+encodeURIComponent(m);
const clean=(v,n)=>String(v||"").replace(/[<>]/g,"").trim().slice(0,n||120);
const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e};
const icon=(id,c)=>{const s=document.createElementNS(SVGNS,"svg");s.setAttribute("class",c||"ic");const u=document.createElementNS(SVGNS,"use");u.setAttribute("href","#"+id);s.append(u);return s};

function init(){
  document.title=cfg.schoolName+" | Admissions 2027-28";
  $("school-name").textContent=$("footer-school").textContent=$("led-school").textContent=cfg.schoolName;
  $("school-tagline").textContent=cfg.tagline;if($("event-badge"))$("event-badge").textContent=cfg.eventBadge;$("footer-address").textContent=cfg.address;
  const tel="tel:"+String(cfg.phoneNumber||"").replace(/[^\d+]/g,"");
  $("hero-call-btn").href=$("call-btn").href=tel;$("phone-display").textContent=cfg.phoneDisplay;
  if(okUrl(cfg.officialWebsite)){$("website-btn").href=$("website-strip-link").href=cfg.officialWebsite;$("website-display").textContent=cfg.officialWebsite.replace(/^https?:\/\//i,"").replace(/\/$/,"");$("website-strip-text").textContent=cfg.officialWebsite}
  if(okUrl(cfg.googleMapsUrl))$("maps-btn").href=cfg.googleMapsUrl;
  const msg="Namaste! I visited the Surat Shakotsav stall of "+cfg.schoolName+". Please share Admission 2027-28 details.";
  $("whatsapp-btn").href=$("ph-wa-btn").href=waUrl(msg);
  const sr=$("social-row");sr.textContent="";
  (cfg.socialLinks||[]).forEach(x=>{if(!okUrl(x.url))return;const a=el("a","social-btn");a.href=x.url;a.target="_blank";a.rel="noopener noreferrer";const n=x.name.toLowerCase();a.append(icon(n.includes("insta")?"i-ig":n.includes("face")?"i-fb":n.includes("you")?"i-yt":(n==="x"||n.includes("twit"))?"i-xl":"i-globe"),el("strong","",x.name));if(x.handle)a.append(el("span","",x.handle));sr.append(a)});
  const tl=$("timing-list");if(tl){tl.textContent="";(cfg.schoolTimings||[]).forEach(t=>{const r=el("div","timing-row"),l=el("div");l.append(el("span","timing-group",t.group));if(t.note)l.append(el("span","timing-note",t.note));r.append(l,el("span","timing-time",t.time));tl.append(r)})}
  const fl=$("facilities-list");if(fl){fl.textContent="";(cfg.facilitiesSummary||[]).forEach(f=>{const c=el("div","facility-item");c.append(el("h4","",f.title),el("p","",f.desc));fl.append(c)})}
}

const pdfModal=$("pdf-modal"),pdfFrame=$("pdf-frame"),pdfLoader=$("pdf-loader"),pdfPh=$("pdf-placeholder"),contentStage=$("content-stage");
let contentLoaded=false,frameTimer=null,lastViewerArgs=null;
function loadContent(cb){
  if(contentLoaded&&window.SCHOOL_CONTENT)return cb();
  const s=el("script");s.src="content.js?v="+encodeURIComponent(cfg.appVersion||"1.3.0");
  s.onload=()=>{contentLoaded=true;cb()};s.onerror=()=>{$("pdf-loader").textContent="Unable to load content."};
  document.head.append(s);
}
function renderBuiltIn(kind,rawPdfUrl){
  const C=window.SCHOOL_CONTENT;contentStage.textContent="";
  const wrap=el("div","doc-wrap");
  const pdfSrc=embedUrl(rawPdfUrl);
  if(pdfSrc&&kind!=="photos"){
    const pb=el("button","doc-pdf-btn","View Original PDF Sheet (View Only)");
    pb.type="button";
    pb.onclick=()=>openDriveFrame($("pdf-modal-title").textContent,pdfSrc,false,kind,rawPdfUrl);
    wrap.append(pb);
  }
  if(kind==="intro"){
    const d=C.intro,h=el("div","doc-head");h.append(el("small","",d.badge),el("h4","",d.title));wrap.append(h);
    const stg=el("div","doc-stats");d.stats.forEach(s=>{const b=el("div","doc-stat");b.append(el("b","",s.value),el("span","",s.label));stg.append(b)});wrap.append(stg);
    const pc=el("div","doc-card");d.paragraphs.forEach(t=>pc.append(el("p","",t)));wrap.append(pc);
    const ac=el("div","doc-card");ac.append(el("h5","","Admissions Open (2027-28)"));const ul=el("ul","doc-list");d.admissions.forEach(t=>ul.append(el("li","",t)));ac.append(ul);wrap.append(ac);
    wrap.append(el("div","doc-office",d.office));
  }else if(kind==="facilities"){
    const d=C.facilities,h=el("div","doc-head");h.append(el("small","",d.badge),el("h4","",d.title));wrap.append(h);
    const mkList=(t,arr)=>{const c=el("div","doc-card");c.append(el("h5","",t));const u=el("ul","doc-list");arr.forEach(i=>u.append(el("li","",i)));c.append(u);return c};
    const mkChips=(t,arr)=>{const c=el("div","doc-card");c.append(el("h5","",t));const w=el("div","chip-wrap");arr.forEach(i=>w.append(el("span","doc-chip",i)));c.append(w);return c};
    wrap.append(mkList("Admission & Meals Summary",d.admissionNote),mkList("Academic & Campus Facilities",d.academic),mkChips("21st Century Skill Coaching",d.skills),mkChips("Advanced Sports Ground & Wellness",d.sports),el("div","doc-office",C.intro.office));
  }else if(kind==="timetable"){
    const d=C.timetable,h=el("div","doc-head");h.append(el("small","","Daily Schedule"),el("h4","",d.title));wrap.append(h);
    const tabs=el("div","doc-tabs"),b1=el("button","doc-tab active","Day Scholar (8:05–3:40)"),b2=el("button","doc-tab","Residential / Hostel (5:45–10:00)");
    b1.type=b2.type="button";tabs.append(b1,b2);wrap.append(tabs);
    const body=el("div","doc-card");
    const draw=rows=>{body.textContent="";rows.forEach(([tm,ac])=>{const r=el("div","tt-row");r.append(el("span","tt-time",tm),el("span","tt-act",ac));body.append(r)})};
    b1.onclick=()=>{b1.classList.add("active");b2.classList.remove("active");draw(d.dayScholar)};
    b2.onclick=()=>{b2.classList.add("active");b1.classList.remove("active");draw(d.residential)};
    draw(d.dayScholar);wrap.append(body,el("div","doc-office",C.intro.office));
  }else if(kind==="menu"){
    const d=C.menu,h=el("div","doc-head");h.append(el("small","","Satvik Nutrition"),el("h4","","Prasad Menu (Weekly)"));wrap.append(h);
    const tabs=el("div","doc-tabs"),body=el("div");
    const drawDay=idx=>{
      body.textContent="";
      d.sections.forEach(sec=>{
        const c=el("div","doc-card");c.append(el("h5","",sec.name));
        sec.rows.forEach(([lbl,vals])=>{
          const v=vals[idx];if(!v||v==="—")return;
          const r=el("div","menu-day-row");r.append(el("span","menu-lbl",lbl),el("span","menu-val",v));c.append(r);
        });
        body.append(c);
      });
    };
    const today=(new Date().getDay()+6)%7;
    d.days.forEach((dn,idx)=>{
      const b=el("button","doc-tab"+(idx===today?" active":""),dn.slice(0,3));b.type="button";b.style.minWidth="44px";
      b.onclick=()=>{tabs.querySelectorAll(".doc-tab").forEach(x=>x.classList.remove("active"));b.classList.add("active");drawDay(idx)};
      tabs.append(b);
    });
    drawDay(today);wrap.append(tabs,body);
  }else if(kind==="photos"){
    const list=C.photos||[],h=el("div","doc-head");
    h.append(el("small","","Activity Photo Gallery • View Only"),el("h4","","Campus, Hostel, Labs & Sports ("+list.length+")"));
    wrap.append(h);
    const grid=el("div","photo-grid");
    list.forEach(([id,cat,cap])=>{
      const card=el("figure","gal-card"),img=el("img");
      img.src="https://lh3.googleusercontent.com/d/"+encodeURIComponent(id)+"=w720";
      img.alt=cap;img.loading="lazy";img.draggable=false;img.referrerPolicy="no-referrer";
      const meta=el("figcaption","gal-meta");
      meta.append(el("span","gal-cat",cat),el("b","gal-cap",cap));
      card.append(img,meta);grid.append(card);
    });
    wrap.append(grid);
  }
  contentStage.append(wrap);
  contentStage.hidden=false;pdfLoader.style.display="none";pdfFrame.classList.remove("ready");pdfPh.hidden=true;
}
function showViewerMsg(title,desc,showRetry,builtIn,rawUrl){
  pdfLoader.style.display="none";
  $("ph-title").textContent=title;
  $("ph-desc").textContent=desc;
  $("ph-retry-btn").hidden=!showRetry;
  const openBtn=$("ph-open-btn");
  if(rawUrl&&okUrl(rawUrl)){openBtn.href=rawUrl;openBtn.hidden=false}else openBtn.hidden=true;
  const offBtn=$("ph-offline-btn");
  offBtn.hidden=!builtIn;
  offBtn.onclick=()=>{if(builtIn)loadContent(()=>renderBuiltIn(builtIn,rawUrl))};
  pdfPh.hidden=false;
}
function openDriveFrame(title,src,isFolder,builtIn,rawUrl){
  if(frameTimer){clearTimeout(frameTimer);frameTimer=null}
  pdfPh.hidden=true;contentStage.hidden=true;pdfLoader.style.display="flex";pdfLoader.textContent="Loading PDF…";
  pdfFrame.classList.remove("ready");pdfFrame.onload=null;
  const dl=$("pdf-direct-link");if(rawUrl&&okUrl(rawUrl)){dl.href=rawUrl;dl.hidden=false}else dl.hidden=true;
  let done=false;
  frameTimer=setTimeout(()=>{
    if(!done)showViewerMsg(title+" is loading slowly","Your mobile browser or network delayed the embedded viewer. Tap 'Open PDF Directly' (still View Only, no download) or 'View Quick Summary'.",true,builtIn,rawUrl);
  },15000);
  pdfFrame.onload=()=>{
    done=true;if(frameTimer){clearTimeout(frameTimer);frameTimer=null}
    pdfLoader.style.display="none";pdfPh.hidden=true;pdfFrame.classList.add("ready");
  };
  pdfFrame.src=src;
}
function openViewer(title,rawUrl,sub,isFolder,builtIn,preferInstant){
  lastViewerArgs=[title,rawUrl,sub,isFolder,builtIn,false];
  if(frameTimer){clearTimeout(frameTimer);frameTimer=null}
  $("pdf-modal-title").textContent=title||"Preview";
  const dl=$("pdf-direct-link");dl.hidden=true;
  pdfPh.hidden=true;contentStage.hidden=true;pdfLoader.style.display="flex";pdfLoader.textContent="Loading…";
  pdfFrame.classList.remove("ready");pdfFrame.onload=null;
  const src=embedUrl(rawUrl);
  if(builtIn&&(preferInstant||!src)){
    pdfFrame.removeAttribute("src");
    loadContent(()=>renderBuiltIn(builtIn,rawUrl));
  }else if(!src){
    pdfFrame.removeAttribute("src");
    showViewerMsg((title||"Document")+" — Link Pending",(sub?sub+". ":"")+(isFolder?"Paste the Google Drive folder link in config.js.":"Paste the Google Drive share link in config.js."),false,builtIn,rawUrl);
  }else{
    openDriveFrame(title,src,isFolder,builtIn,rawUrl);
  }
  pdfModal.hidden=false;document.body.style.overflow="hidden";$("close-pdf-btn").focus();
}
const closePdf=()=>{if(frameTimer){clearTimeout(frameTimer);frameTimer=null}$("pdf-direct-link").hidden=true;pdfModal.hidden=true;pdfFrame.classList.remove("ready");pdfFrame.removeAttribute("src");contentStage.hidden=true;document.body.style.overflow=""};
$("ph-retry-btn").onclick=()=>{if(lastViewerArgs)openViewer.apply(null,lastViewerArgs)};
pdfModal.addEventListener("contextmenu",e=>e.preventDefault());

// Offline Queue for weak 20,000-crowd networks
const getQ=()=>{try{return JSON.parse(localStorage.getItem(QKEY)||"[]")}catch(_){return[]}};
const setQ=a=>{try{localStorage.setItem(QKEY,JSON.stringify(a))}catch(_){}};
function syncNetUI(){
  $("offline-banner").hidden=navigator.onLine;
  const q=getQ(),qn=$("queue-notice");
  if(q.length){qn.textContent=q.length+" inquiry saved offline on this phone — will auto-send when internet returns.";qn.hidden=false}
  else qn.hidden=true;
}
function flushQueue(){
  const hook=String(cfg.googleSheetWebhookUrl||"").trim();
  if(!navigator.onLine||!okUrl(hook)||hook.includes("YOUR_SCRIPT_ID_HERE"))return;
  const q=getQ();if(!q.length)return;
  Promise.all(q.map(d=>fetch(hook,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(d)})))
    .then(()=>{setQ([]);syncNetUI()}).catch(()=>{});
}
window.addEventListener("online",()=>{syncNetUI();flushQueue()});
window.addEventListener("offline",syncNetUI);

const form=$("inquiry-form"),subBtn=$("submit-btn"),st=$("form-status"),okCard=$("inquiry-success");let busy=false;
const showOk=(d,note)=>{form.hidden=true;$("success-message").textContent=note;$("success-wa-btn").href=waUrl("Namaste! Admission Inquiry (2027-28) — Surat Shakotsav\nSchool: "+cfg.schoolName+"\nParent: "+d.parentName+"\nStudent: "+d.studentName+"\nGrade: "+d.grade+"\nPreference: "+d.schoolingType+"\nMobile: "+d.mobile+"\nCity: "+d.city);okCard.hidden=false;okCard.scrollIntoView({behavior:"smooth",block:"center"})};
$("mobile").addEventListener("input",e=>e.target.value=e.target.value.replace(/\D/g,"").slice(0,10));
form.addEventListener("submit",e=>{
  e.preventDefault();if(busy||$("website-hp").value.trim())return;
  const fIds=["parentName","studentName","grade","mobile","schoolingType","city"];
  fIds.forEach(k=>$("err-"+k).textContent="");st.hidden=true;
  const d={parentName:clean($("parentName").value,80),studentName:clean($("studentName").value,80),grade:clean($("grade").value,40),mobile:$("mobile").value.replace(/\D/g,"").slice(0,10),schoolingType:clean($("schoolingType").value,50),city:clean($("city").value,80),source:"Surat Shakotsav Exhibition",submittedAt:new Date().toISOString()};
  let ok=true;
  if(d.parentName.length<2){$("err-parentName").textContent="Enter parent's full name.";ok=false}
  if(d.studentName.length<2){$("err-studentName").textContent="Enter student's full name.";ok=false}
  if(!d.grade){$("err-grade").textContent="Select a grade/class.";ok=false}
  if(!/^[6-9]\d{9}$/.test(d.mobile)){$("err-mobile").textContent="Enter valid 10-digit Indian mobile number.";ok=false}
  if(!d.schoolingType){$("err-schoolingType").textContent="Select Day School or Hostel.";ok=false}
  if(d.city.length<2){$("err-city").textContent="Enter city or area.";ok=false}
  if(!ok){st.textContent="Please correct the highlighted fields.";st.hidden=false;return}
  try{if(Date.now()-Number(sessionStorage.getItem("ssgis_ts")||0)<8000){st.textContent="Please wait a few seconds before submitting again.";st.hidden=false;return}}catch(_){}
  const hook=String(cfg.googleSheetWebhookUrl||"").trim(),ready=okUrl(hook)&&!hook.includes("YOUR_SCRIPT_ID_HERE");
  if(!ready)return showOk(d,"Details captured! Tap 'Send via WhatsApp' below to message our admission counselor immediately.");
  if(!navigator.onLine){const q=getQ();q.push(d);setQ(q);syncNetUI();return showOk(d,"Network is offline — your inquiry is saved safely on this phone and will auto-send when online. You can also send via WhatsApp now!")}
  busy=true;subBtn.disabled=true;subBtn.textContent="Submitting…";
  fetch(hook,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(d)})
    .then(()=>{try{sessionStorage.setItem("ssgis_ts",String(Date.now()))}catch(_){}showOk(d,"Thank you, "+d.parentName+"! Inquiry for "+d.studentName+" ("+d.grade+") submitted. You may also send a copy on WhatsApp below.")})
    .catch(()=>{const q=getQ();q.push(d);setQ(q);syncNetUI();showOk(d,"Network is slow/busy — saved safely on your phone and will auto-retry. Tap 'Send via WhatsApp' below for instant contact!")})
    .finally(()=>{busy=false;subBtn.disabled=false;subBtn.textContent="Submit Admission Inquiry"});
});
$("new-inquiry-btn").onclick=()=>{form.reset();["parentName","studentName","grade","mobile","schoolingType","city"].forEach(k=>$("err-"+k).textContent="");st.hidden=true;okCard.hidden=true;form.hidden=false};

// LED Standee & Live QR Mode
const qrModal=$("qr-modal"),ledVid=$("led-video"),ledYt=$("led-yt"),ledBg=$("led-bg-art");
let qrLoaded=false,qrUrl="",localVidUrl="";
function loadQr(cb){if(qrLoaded&&window.MiniQR)return cb();const s=el("script");s.src="qr.js?v="+encodeURIComponent(cfg.appVersion||"1.1.0");s.onload=()=>{qrLoaded=true;cb()};s.onerror=()=>{$("qr-code-container").textContent="QR load failed"};document.head.append(s)}
function renderQr(u){qrUrl=u;$("qr-url-display").textContent=$("qr-custom-url").value=u;const box=$("qr-code-container");box.textContent="…";loadQr(()=>{try{const svg=window.MiniQR.createSVG(u,{size:320,margin:3,fg:"#2A060B",bg:"#FFFFFF"});box.textContent="";box.append(svg)}catch(_){box.textContent="URL too long"}})}
function setLedMode(mode){
  ["mode-center","mode-split","mode-br","mode-bl"].forEach(m=>qrModal.classList.remove(m));
  qrModal.classList.add(mode);
  document.querySelectorAll("[data-led-mode]").forEach(b=>b.classList.toggle("active",b.dataset.ledMode===mode));
}
function setupConfigVideo(){
  const v=String(cfg.standeeVideoUrl||"").trim();if(!v||localVidUrl)return;
  const yt=ytEmbed(v);
  if(yt){ledYt.src=yt;ledYt.hidden=false;ledBg.hidden=true;ledVid.hidden=true}
  else if(okUrl(v)){ledVid.src=v;ledVid.hidden=false;ledBg.hidden=true;ledYt.hidden=true}
}
$("led-video-input").addEventListener("change",e=>{
  const f=e.target.files&&e.target.files[0];if(!f)return;
  if(localVidUrl)URL.revokeObjectURL(localVidUrl);
  localVidUrl=URL.createObjectURL(f);ledYt.hidden=true;ledYt.removeAttribute("src");ledBg.hidden=true;
  ledVid.src=localVidUrl;ledVid.hidden=false;ledVid.play().catch(()=>{});
  if(qrModal.classList.contains("mode-center"))setLedMode("mode-split");
});
function toggleCtrls(hide){
  $("led-controls").hidden=hide;$("led-url-bar").hidden=hide;$("led-restore-btn").hidden=!hide;
  qrModal.classList.toggle("controls-hidden",hide);
}
function closeQr(){qrModal.hidden=true;document.body.style.overflow="";if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});ledYt.removeAttribute("src");ledYt.hidden=true;ledVid.pause()}
function downloadQr(){
  if(!window.MiniQR||!qrUrl)return;
  const c=el("canvas");c.width=800;c.height=1060;const x=c.getContext("2d");
  const drawFinish=()=>{
    x.fillStyle="#6B0F1A";x.font="bold 36px Arial,sans-serif";x.fillText("Scan for Admission Info 2027-28",400,938);
    x.fillStyle="#5C4B4D";x.font="20px Arial,sans-serif";x.fillText(qrUrl.slice(0,62),400,982);
    const a=el("a");a.download="SSGIS-Bharuch-LED-QR.png";a.href=c.toDataURL("image/png");a.click();
  };
  x.fillStyle="#FFFFFF";x.fillRect(0,0,800,1060);
  x.strokeStyle="#6B0F1A";x.lineWidth=18;x.strokeRect(18,18,764,1024);
  x.strokeStyle="#C89B3C";x.lineWidth=6;x.strokeRect(38,38,724,984);
  x.textAlign="center";x.fillStyle="#4A0710";x.font="bold 30px Arial,sans-serif";
  x.fillText("Shree Swaminarayan Gurukul",400,188);x.fillText("International School, Bharuch",400,226);
  const q=window.MiniQR.createCanvas(qrUrl,{size:620,margin:3,fg:"#2A060B",bg:"#FFFFFF"});
  x.drawImage(q,90,256,620,620);
  const em=new Image();em.onload=()=>{x.drawImage(em,350,58,100,100);drawFinish()};em.onerror=drawFinish;em.src="gurukul-emblem.jpg";
}

[["timing-toggle","timing-panel"],["facilities-toggle","facilities-panel"]].forEach(([t,p])=>{if(!$(t))return;$(t).onclick=()=>{const ex=$(t).getAttribute("aria-expanded")==="true";$(t).setAttribute("aria-expanded",String(!ex));$(p).hidden=ex}});
document.querySelectorAll("[data-pdf-key]").forEach(b=>b.onclick=()=>{const k=b.dataset.pdfKey,e=cfg.pdfs&&cfg.pdfs[k];if(e)openViewer(e.title,e.driveUrl,e.subtitle,false,e.builtIn,k!=="brochure")});
document.querySelectorAll("[data-drive-key]").forEach(b=>b.onclick=()=>{const e=cfg.campusDrives&&cfg.campusDrives[b.dataset.driveKey];if(e)openViewer(e.title,e.driveFolderUrl,e.subtitle,true,e.builtIn,true)});
document.querySelectorAll("[data-led-mode]").forEach(b=>b.onclick=()=>setLedMode(b.dataset.ledMode));
$("close-pdf-btn").onclick=closePdf;
$("open-qr-btn").onclick=()=>{qrModal.hidden=false;document.body.style.overflow="hidden";toggleCtrls(false);setupConfigVideo();renderQr(location.href.split("#")[0])};
$("close-qr-btn").onclick=closeQr;$("print-qr-btn").onclick=()=>window.print();$("download-qr-btn").onclick=downloadQr;
$("led-hide-btn").onclick=()=>toggleCtrls(true);$("led-restore-btn").onclick=()=>toggleCtrls(false);
$("led-fs-btn").onclick=()=>{if(!document.fullscreenElement)qrModal.requestFullscreen&&qrModal.requestFullscreen().catch(()=>{});else document.exitFullscreen().catch(()=>{})};
$("qr-refresh-btn").onclick=()=>{const v=$("qr-custom-url").value.trim();if(okUrl(v))renderQr(v)};
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){if(!pdfModal.hidden)closePdf();else if(!qrModal.hidden)closeQr()}
  if(!qrModal.hidden&&document.activeElement.tagName!=="INPUT"){
    if(e.key==="1")setLedMode("mode-center");
    else if(e.key==="2")setLedMode("mode-split");
    else if(e.key==="3")setLedMode("mode-br");
    else if(e.key==="4")setLedMode("mode-bl");
    else if(e.key.toLowerCase()==="h")toggleCtrls(!$("led-controls").hidden);
    else if(e.key.toLowerCase()==="f")$("led-fs-btn").click();
  }
});

init();syncNetUI();flushQueue();
// Preload tiny 3 KB content.js silently right after paint for 0 ms instant clicks
setTimeout(()=>loadContent(()=>{}),250);
if("serviceWorker"in navigator&&location.protocol.startsWith("http")){navigator.serviceWorker.register("sw.js").catch(()=>{})}
})();
