
/* ---------- בדיקת גרסה אוטומטית ---------- */
const APP_VERSION="V13";
async function checkForAppUpdate(){
  try{
    const r=await fetch("version.json?ts="+Date.now(),{cache:"no-store"});
    if(!r.ok)return;
    const v=await r.json();
    if(v&&v.version&&v.version!==APP_VERSION){
      const u=new URL(location.href);
      u.searchParams.set("v",v.version.replace(/^V/,""));
      location.replace(u.toString());
    }
  }catch(e){}
}
window.addEventListener("pageshow",()=>checkForAppUpdate());
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")checkForAppUpdate()});

// Published with locally stored Schmerling plan previews for PDF reports.
let data=[],assets={};const missing="לא צוין באתר שמרלינג";
const $=s=>document.querySelector(s),arr=v=>!v?[]:Array.isArray(v)?v:[v];
const dimParts=v=>{const p=String(v||"").trim().split(/[xX×]/).map(x=>x.trim());return p.length===3&&p.every(Boolean)?p:null};
const dim=v=>{const p=dimParts(v);return p?`אורך ${p[0]} מטר · רוחב ${p[1]} מטר · גובה ${p[2]} מטר`:missing};
function dimensions(v){const p=dimParts(v);return p?`<div class="dim" aria-label="אורך ${p[0]} מטר, רוחב ${p[1]} מטר, גובה ${p[2]} מטר"><div><span>אורך</span><b>${p[0]} מטר</b></div><div><span>רוחב</span><b>${p[1]} מטר</b></div><div><span>גובה</span><b>${p[2]} מטר</b></div></div>`:`<div class="dim missing-dim"><b>${missing}</b></div>`}
const num=v=>v&&/^\d[\d,.]*$/.test(String(v).trim())?v:missing;
const modelOf=g=>[g.room65?.model,g.canopy65?.model,g.canopy75?.model].find(v=>v&&/^[A-Z0-9-]+S$/i.test(v))||missing;
const planName=(url,i)=>{const u=decodeURIComponent(url),view=u.includes("מבט-על")?"מבט על":u.includes("חתך")?"חתך":u.includes("מבט-צד")?"מבט צד":`תוכנית ${i+1}`,use=u.includes("למגורים")?"למגורים":u.includes("למסחר")?"למסחר / תעשייה":"";return `${view}${use?` · ${use}`:""}`};
const FUEL_CAB={dims:"1.0x0.6x1.0",img:"fuel-end-cabinet.png",pdf:"fuel-end-cabinet.png",title:"ארון סוף תדלוק עם משאבה",
  note:"נדרש כשהגנרטור על הגג ובבניין שגובהו מעל 45 מטר: מילוי הסולר מהמכלית בקומת הקרקע, ומשאבת סניקה דוחפת את הסולר בצינור עולה למיכל היומי בגג. הלוח כולל צופר, נורית מיכל דלק מלא 90% והשתקת צופר.",
  parts:"משאבה עם מנוע על בסיס משותף · 2 ברזים · שסתום אל־חוזר · חיבור OPW למכלית · לוח סוף תדלוק"};
const exhaustNote="אם האגזוז עולה לגג או שקצה האגזוז מרוחק מהגנרטור יותר מ־10 מטר, נדרש להגדיל את קוטר האגזוז.";
const EXH_STD=[4,5,6,8,10,12,14,16,18,20,22,24];
const EXH_OD_MM={4:114.3,5:141.3,6:168.3,8:219.1,10:273,12:323.9,14:355.6,16:406.4,18:457.2,20:508,22:559,24:610};

/*
  נתוני פליטה בעומס חירום (Standby / ESP), 50Hz, 1500 סל״ד – עודכנו 23.12.2026 מדפי הנתונים של יצרני המנועים.
  q = ספיקת גזי פליטה m3/min, t = טמפרטורה °C, bp = לחץ נגדי מרבי kPa.
  שמרלינג אינה מפרסמת איזה מנוע מותקן בכל דגם, ולכן לכל הספק נבחר המקרה המחמיר מבין המנועים שבשוק:
  הספיקה הגבוהה ביותר והלחץ המותר הנמוך ביותר (מ־180 עד 1000 קו״א – 5.9kPa, כמו במנועי Hyundai/Doosan).
  direct:false = אין דף יצרן להספק הזה; הנתון הושלם מההספק השכן לצד המחמיר.
*/
const EXH_ENGINE={
  10:{engine:"אומדן לפי 25 קו״א",q:5.32,t:630,bp:8.0,direct:false},
  25:{engine:"Baudouin 4M06G25/5",q:5.32,t:630,bp:8.0,direct:true},
  35:{engine:"Baudouin 4M06G35/5",q:6.48,t:650,bp:8.0,direct:true},
  45:{engine:"Baudouin 4M06G44/5",q:7.92,t:650,bp:8.0,direct:true},
  70:{engine:"Baudouin 4M10G70/5",q:14.22,t:700,bp:5.0,direct:true},
  88:{engine:"Baudouin 4M10G88/5",q:17.22,t:570,bp:5.0,direct:true},
  100:{engine:"אומדן לפי 110 קו״א",q:21.6,t:550,bp:5.0,direct:false},
  110:{engine:"Baudouin 4M10G110/5",q:21.6,t:550,bp:5.0,direct:true},
  125:{engine:"אומדן לפי 150 קו״א",q:23.65,t:550,bp:5.0,direct:false},
  150:{engine:"Baudouin 6M11G150/5",q:23.65,t:550,bp:6.0,direct:true},
  165:{engine:"Baudouin 6M11G165/5",q:24.0,t:550,bp:6.0,direct:true},
  180:{engine:"אומדן לפי 220 קו״א",q:38.15,t:600,bp:5.9,direct:false},
  220:{engine:"Baudouin 6M16G220/5",q:38.15,t:600,bp:5.9,direct:true},
  250:{engine:"Baudouin 6M16G250/5",q:44.4,t:600,bp:5.9,direct:true},
  275:{engine:"Baudouin 6M16G275/5",q:50.6,t:600,bp:5.9,direct:true},
  300:{engine:"אומדן לפי Baudouin 6M16G300/5",q:53.0,t:600,bp:5.9,direct:false},
  330:{engine:"Baudouin 6M16G350/5",q:58.2,t:550,bp:5.9,direct:true},
  360:{engine:"Hyundai DP126LB / DP126LA",q:58.3,t:590,bp:5.9,direct:true},
  400:{engine:"Baudouin 6M21G400/5 / Hyundai DP126LB",q:65.0,t:580,bp:5.9,direct:true},
  440:{engine:"Baudouin 6M21G440/5",q:69.0,t:580,bp:5.9,direct:true},
  500:{engine:"Baudouin 6M26G500/5 / 6M21G500/5",q:112.3,t:580,bp:5.9,direct:true},
  580:{engine:"Hyundai DP180LA / DP158LD",q:106.0,t:562,bp:5.9,direct:true},
  630:{engine:"Hyundai DP180LA",q:106.0,t:562,bp:5.9,direct:true},
  715:{engine:"Baudouin 6M33G715/5",q:140.7,t:550,bp:5.9,direct:true},
  750:{engine:"Hyundai DP222LB",q:120.0,t:496,bp:5.9,direct:true},
  825:{engine:"Hyundai DP222LC",q:132.0,t:519,bp:5.9,direct:true},
  900:{engine:"Hyundai DP222CB",q:136.0,t:525,bp:5.9,direct:true},
  1000:{engine:"Hyundai DP222CC",q:147.0,t:535,bp:5.9,direct:true},
  1100:{engine:"Perkins 4008TAG2A",q:200.0,t:465,bp:8.0,direct:true},
  1250:{engine:"אומדן לפי Mitsubishi S12R-PTA",q:258.0,t:492,bp:5.88,direct:false},
  1400:{engine:"Mitsubishi S12R-PTA",q:285.0,t:492,bp:5.88,direct:true},
  1540:{engine:"Mitsubishi S12R-PTA2",q:285.0,t:520,bp:5.88,direct:true},
  1650:{engine:"Mitsubishi S12R-PTAA2",q:343.0,t:520,bp:5.88,direct:true},
  1915:{engine:"Mitsubishi S16R-PTA",q:339.0,t:539,bp:5.88,direct:true},
  2100:{engine:"אומדן לפי 2200 קו״א",q:453.0,t:524,bp:5.88,direct:false},
  2200:{engine:"Mitsubishi S16R-PTAA2",q:453.0,t:524,bp:5.88,direct:true},
  2250:{engine:"Mitsubishi S16R-PTAA2",q:453.0,t:524,bp:5.88,direct:true},
  2500:{engine:"Mitsubishi S16R2-PTAW",q:506.0,t:508,bp:5.88,direct:true},
  2800:{engine:"Mitsubishi S16R2-PTAW2-E",q:562.0,t:485,bp:5.88,direct:true}
};
function exhaustBase(g){const v=parseFloat(g?.room65?.exhaust);return Number.isFinite(v)&&v>0?v:4}
function exhaustOutsideMm(d){const od=EXH_OD_MM[d]||d*25.4,add=d<=8?100:d<=16?150:200;return Math.ceil((od+add)/10)*10}
function exhaustProfile(g){
  const kva=Number(g?.kva)||0;
  if(EXH_ENGINE[kva])return EXH_ENGINE[kva];
  if(kva<220)return {engine:"אומדן לפי הספק",q:Math.max(1.8,kva*0.18),t:600,bp:6.0,direct:false};
  const keys=Object.keys(EXH_ENGINE).map(Number).sort((a,b)=>a-b);
  if(kva<=keys[0])return EXH_ENGINE[keys[0]];
  if(kva>=keys.at(-1))return EXH_ENGINE[keys.at(-1)];
  let lo=keys[0],hi=keys.at(-1);
  for(let i=0;i<keys.length-1;i++){
    if(kva>keys[i]&&kva<keys[i+1]){lo=keys[i];hi=keys[i+1];break}
  }
  const a=EXH_ENGINE[lo],b=EXH_ENGINE[hi],r=(kva-lo)/(hi-lo);
  return {engine:"אינטרפולציה בין נתוני מנוע",q:a.q+(b.q-a.q)*r,t:a.t+(b.t-a.t)*r,bp:Math.min(a.bp,b.bp),direct:false};
}
/*
  חישוב מפל לחץ באגזוז לפי הגיליון של אופיר כהן (שמרלינג), מייל מ־23.12.2026.
  הנוסחאות והקבועים הועתקו מהגיליון כמות שהם:
  Q [ק״ג/שנייה] = ספיקה [מ״ק/דקה] / 60 × 0.44
  לחץ בצנרת [מ״מ כספית] = L × Q² × 1187×10⁹ / D^5.33   (D במ״מ, L אורך שווה ערך במטר)
  מפל הלחץ במשתיק נלקח מגרף היצרן ומוזן ידנית.
*/
const MMH2O_PER_KPA=101.97;
function exhaustPantsLength(p){
  if(!p)return 0;
  const a1=p.len*2,a2=p.turbo*0.02544*21;
  return (a1+a2)*0.25*Math.pow(p.merged/p.turbo,5.33);
}
/*
  מפל לחץ במשתיק – חישוב אוטומטי כשהמשתמש לא הזין ערך מגרף היצרן.
  העקומה: משתיק בדרגת בית חולים, Kohler TP-5700 איור 5-7 עקומה A (מהירות [מ׳/ש] ← אינץ׳ מים),
  העקומה המחמירה מבין העקומות שפורסמו, והיא תואמת בסטייה של עד 5% לשתי הדוגמאות של שמרלינג.
  גודל המשתיק: הקוטר התקני הקטן ביותר, לא קטן מהצינור, שבו מהירות הגזים בכניסה אינה עולה על 40 מ׳/ש
  (הנחת המשרד – בשתי הדוגמאות של שמרלינג המהירות במשתיק 33 ו־37.5 מ׳/ש).
*/
const EXH_SIL_CURVE=[[15.24,2.51],[20.32,3.64],[25.4,5.06],[30.48,6.74],[35.56,8.68],[40.64,10.95],[45.72,13.6],[50.8,16.53],[55.88,19.64],[60.96,23.07]];
const EXH_SIL_VMAX=40;
function exhaustSilencerDrop(v){
  const c=EXH_SIL_CURVE,n=c.length;
  if(v<=c[0][0])return c[0][1]*Math.pow(v/c[0][0],2);
  if(v>=c[n-1][0])return c[n-1][1]*Math.pow(v/c[n-1][0],2);
  for(let i=1;i<n;i++)if(v<=c[i][0]){const [v0,p0]=c[i-1],[v1,p1]=c[i];return p0+(p1-p0)*(v-v0)/(v1-v0)}
}
function exhaustSilencer(q,pipeIn){
  const vOf=d=>(q/60)/(Math.PI/4*Math.pow(d*0.0254,2));
  let size=EXH_STD[EXH_STD.length-1];
  for(const d of EXH_STD){if(d<pipeIn)continue;if(vOf(d)<=EXH_SIL_VMAX){size=d;break}}
  const v=vOf(size);
  return {size,v,inH2O:exhaustSilencerDrop(v),manual:false};
}
function exhaustDrop(dIn,inp){
  const Dmm=dIn*25.4,Q=(inp.q/60)*0.44;
  const L1=exhaustPantsLength(inp.pants),L2=inp.length,L3=inp.b90*15*Dmm/1000,L4=inp.b45*6*Dmm/1000,L5=inp.flex*2;
  const L=L1+L2+L3+L4+L5;
  const pipe=L*Q*Q*1187e9/Math.pow(Dmm,5.33)*13.6;
  const sil=inp.silIn>=0?{inH2O:inp.silIn,manual:true}:exhaustSilencer(inp.q,dIn);
  const silencer=sil.inH2O*25.4;
  const total=pipe+silencer;
  return {dia:dIn,L,L1,L2,L3,L4,L5,pipe,silencer,sil,total,allowed:inp.allowed,margin:inp.allowed-total};
}
function exhaustEstimate(g,inp,forced){
  const base=exhaustBase(g);
  let s=null;
  if(forced)s=exhaustDrop(forced,inp);
  else for(const d of EXH_STD){if(d<base)continue;s=exhaustDrop(d,inp);if(s.margin>0)break}
  return {...s,base,ok:s.margin>0,auto:!forced,outside:exhaustOutsideMm(s.dia)};
}

/* הדמיה סכמתית של תוואי האגזוז: חדר גנרטור, חניון, פיר וגג */
// תוספת לכל צד של הצינור המבודד בציפוי עמיד אש לשעתיים (לוחות ושלד), לפי קטלוג המחיצות של קנאוף אורבונד 2025 (בדיקות קיר לפי ת״י 931):
// גבס ורוד – 2 לוחות 12.5 מ״מ מכל צד של ניצב 50 מ״מ (שעתיים); פיירבורד – 2 לוחות 25 מ״מ על ניצב 70 מ״מ (שעתיים וחצי).
// אין בדיקת יצרן לתיבה סביב צינור אגזוז חם – נדרש אישור יועץ בטיחות וספק הלוחות.
const EXH_FIRE={pink:{label:"גבס ורוד",mm:100,spec:"2 לוחות 12.5 מ״מ מכל צד של ניצב 50 מ״מ"},fb:{label:"פיירבורד",mm:120,spec:"2 לוחות 25 מ״מ על ניצב 70 מ״מ"}};
const EXH_SHAFT_CLEAR=50; // מרווח מהבידוד לכל צד ולחזית [מ״מ]; לקיר הגב שאליו מחובר הצינור – בלי מרווח (הנחיית יובל 1.1.2027)
const EXH_SHAFT_WALL=200; // עובי קירות הפיר [מ״מ] – הנחיית יובל 1.1.2027
const EXH_DEFS=`<defs>
  <pattern id="xh" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#d5d2ce"/><path d="M0 0V7" stroke="#a9a5a0" stroke-width="2"/></pattern>
  <pattern id="xf" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="6" height="6" fill="#f6d5d8"/><path d="M0 0V6" stroke="#d98a92" stroke-width="1.5"/></pattern>
  <linearGradient id="xsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3eef7"/><stop offset="1" stop-color="#f6fafc"/></linearGradient>
  <linearGradient id="xsil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3c8ce"/><stop offset="1" stop-color="#7f868e"/></linearGradient>
  <marker id="xa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1L9 5L0 9z" fill="#1e2226"/></marker>
</defs>`;
const exhText=(x,y,t,o={})=>`<text x="${x}" y="${y}" text-anchor="${o.a||"middle"}" font-size="${o.s||14}" font-weight="${o.w||400}" fill="${o.f||"#1e2226"}" ${o.r?`transform="rotate(-90 ${x} ${y})"`:""} direction="rtl" style="unicode-bidi:plaintext">${t}</text>`;
function exhaustSketch({kva,seg,inp,r,fireOut,fm,shaftW,shaftD,od}){
  const T=exhText,m=v=>v>0?`${v} מ׳`:"לא הוזן";
  const ins=d=>`<path d="${d}" fill="none" stroke="#b98b1a" stroke-width="19" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#f3d98b" stroke-width="15" stroke-linejoin="round"/>`;
  const steel=d=>`<path d="${d}" fill="none" stroke="#2c3036" stroke-width="7" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#9aa1a9" stroke-width="2" stroke-linejoin="round"/>`;
  const all="M205 482V446H810V78H902";
  const dimH=(x1,x2,y,t)=>`<path d="M${x1} ${y-7}v14M${x2} ${y-7}v14" stroke="#1e2226" stroke-width="1.2"/><path d="M${x1+2} ${y}H${x2-2}" stroke="#1e2226" stroke-width="1.2" marker-start="url(#xa)" marker-end="url(#xa)"/><rect x="${(x1+x2)/2-58}" y="${y-11}" width="116" height="22" rx="4" fill="#fff"/>${T((x1+x2)/2,y+5,t,{w:700})}`;
  const dimV=(x,y1,y2,t)=>`<path d="M${x-7} ${y1}h14M${x-7} ${y2}h14" stroke="#1e2226" stroke-width="1.2"/><path d="M${x} ${y1+2}V${y2-2}" stroke="#1e2226" stroke-width="1.2" marker-start="url(#xa)" marker-end="url(#xa)"/><rect x="${x-11}" y="${(y1+y2)/2-62}" width="22" height="124" rx="4" fill="#fff"/>${T(x+5,(y1+y2)/2,t,{w:700,r:1})}`;
  const tag=(x,y,n)=>`<circle cx="${x}" cy="${y}" r="13" fill="#b8232f"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">${n}</text>`;
  const floors=[176,232,288,344];
  const windows=floors.concat(400).map(y=>[380,470,560,650].map(x=>`<rect x="${x}" y="${y-40}" width="46" height="24" rx="2" fill="#dbe9f3" stroke="#9db4c5"/>`).join("")).join("");
  const clamps=floors.map(y=>`<rect x="778" y="${y-3}" width="24" height="6" fill="#2f6f9f"/><rect x="799" y="${y-5}" width="22" height="10" rx="2" fill="none" stroke="#2f6f9f" stroke-width="3"/>`).join("");
  const hangers=[380,470,560,650,740].map(x=>`<path d="M${x} 414V424" stroke="#3b4047" stroke-width="2.5"/>`).join("");
  return `<svg class="exhaust-svg" viewBox="0 0 1010 620" role="img" aria-label="הדמיית תוואי האגזוז">${EXH_DEFS}
  <rect width="1010" height="400" fill="url(#xsky)"/><rect y="400" width="1010" height="220" fill="#ebe4d9"/>
  <rect x="36" y="394" width="294" height="8" fill="#b9d3a8"/>
  <rect x="330" y="120" width="620" height="280" fill="#fdfcfb" stroke="#5f656d" stroke-width="2"/>
  ${floors.map(y=>`<rect x="330" y="${y-4}" width="620" height="5" fill="#d5d2ce"/>`).join("")}${windows}
  <rect x="318" y="108" width="644" height="12" fill="url(#xh)" stroke="#5f656d" stroke-width="1.5"/>
  <rect x="318" y="96" width="8" height="14" fill="#a9a5a0"/><rect x="954" y="96" width="8" height="14" fill="#a9a5a0"/>
  <rect x="50" y="414" width="900" height="146" fill="#f7f6f4"/>
  <rect x="36" y="400" width="928" height="14" fill="url(#xh)" stroke="#5f656d" stroke-width="1.5"/>
  <rect x="36" y="560" width="928" height="14" fill="url(#xh)" stroke="#5f656d" stroke-width="1.5"/>
  <rect x="36" y="414" width="14" height="146" fill="url(#xh)" stroke="#5f656d" stroke-width="1.5"/><rect x="950" y="414" width="14" height="146" fill="url(#xh)" stroke="#5f656d" stroke-width="1.5"/>
  <rect x="324" y="414" width="12" height="146" fill="url(#xh)" stroke="#5f656d" stroke-width="1.5"/>
  <rect x="770" y="120" width="80" height="440" fill="#fff"/>
  <rect x="762" y="120" width="8" height="440" fill="url(#xh)" stroke="#5f656d"/><rect x="850" y="120" width="8" height="440" fill="url(#xh)" stroke="#5f656d"/>
  ${T(130,436,"חדר גנרטור",{w:700,s:15,f:"#5f656d"})}${T(620,512,"חניון",{w:700,s:22,f:"#c2bdb7"})}${T(810,520,"פיר",{w:700,s:17,f:"#8b9097"})}${T(560,268,"קומות הבניין",{s:17,f:"#c2bdb7",w:700})}${T(400,100,"גג",{w:700,s:15,f:"#5f656d"})}
  <rect x="88" y="544" width="186" height="10" rx="2" fill="#3b4047"/><rect x="100" y="554" width="14" height="6" fill="#3b4047"/><rect x="246" y="554" width="14" height="6" fill="#3b4047"/>
  <rect x="94" y="486" width="32" height="58" rx="3" fill="#8794a0" stroke="#3b4047" stroke-width="1.5"/><path d="M100 492V538M106 492V538M112 492V538M118 492V538" stroke="#5f6b76" stroke-width="1.5"/>
  <rect x="128" y="490" width="100" height="54" rx="4" fill="#4d7391" stroke="#2c3036" stroke-width="1.5"/><rect x="134" y="484" width="88" height="8" rx="2" fill="#3f627d"/>
  <rect x="230" y="500" width="40" height="44" rx="10" fill="#9fb2c0" stroke="#2c3036" stroke-width="1.5"/>
  <text x="178" y="523" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">${kva.toLocaleString()} KVA</text>
  <rect x="336" y="425" width="428" height="42" fill="url(#xf)" stroke="#b8232f" stroke-width="2.5"/>${hangers}
  <path d="M260 414V432M286 414V432" stroke="#3b4047" stroke-width="2.5"/>
  ${ins(all)}${steel(all)}
  <rect x="240" y="431" width="66" height="30" rx="14" fill="url(#xsil)" stroke="#2c3036" stroke-width="2"/>
  <path d="M196 458h18M196 463h18M196 468h18M196 473h18" stroke="#2c3036" stroke-width="2.5"/>
  <rect x="320" y="434" width="20" height="24" rx="3" fill="none" stroke="#2c3036" stroke-width="2.5"/><rect x="758" y="434" width="16" height="24" rx="3" fill="none" stroke="#2c3036" stroke-width="2.5"/>
  ${clamps}
  <path d="M790 108L810 92L830 108z" fill="#8b9097" stroke="#2c3036" stroke-width="1.5"/>
  <path d="M902 64V92M902 64L916 78L902 92" fill="#c3c8ce" stroke="#2c3036" stroke-width="2.5"/>
  ${T(273,480,"משתיק",{s:12})}${T(166,472,"גמיש",{s:12})}
  ${dimH(50,330,596,m(seg.room))}${dimH(330,770,596,m(seg.park))}${dimV(984,120,446,m(seg.shaft))}${dimH(810,902,46,m(seg.roof))}
  ${tag(300,490,1)}${tag(470,490,2)}${tag(735,260,3)}${tag(862,26,4)}
  </svg>
  <div class="exhaust-zones">
    <div><i>1</i><b>חדר הגנרטור · ${m(seg.room)}</b><span>גמיש ומשתיק, צינור עם בידוד בלבד</span><em>קוטר חיצוני מינימלי כ־${r.outside} מ״מ</em></div>
    <div><i>2</i><b>חניון · ${m(seg.park)}</b><span>בידוד וציפוי ${fm.label} עמיד אש לשעתיים</span><em>מידת תיבה מינימלית כ־${fireOut} × ${fireOut} מ״מ</em></div>
    <div><i>3</i><b>פיר · ${m(seg.shaft)}</b><span>בידוד בלבד, ללא ציפוי נוסף, חבקים לקיר הפיר. קירות הפיר בעובי ${EXH_SHAFT_WALL/10} ס״מ; בכל קומה דופן אחת נשארת פתוחה לביצוע ונסגרת אחריו</span><em>מידת פיר פנימית מינימלית: רוחב ${shaftW} מ״מ, עומק ${shaftD} מ״מ</em></div>
    <div><i>4</i><b>גג · ${m(seg.roof)}</b><span>יציאה מעל הגג עם קצה מוגן מגשם</span><em>צינור ${r.dia} אינץ׳, קוטר חיצוני ${od} מ״מ</em></div>
  </div>
  <p class="exhaust-sum">גנרטור ${kva.toLocaleString()} KVA · צינור ${r.dia} אינץ׳ · ${inp.b90} זוויות של 90 מעלות · ${inp.b45} זוויות של 45 מעלות · אורך כולל ${Math.round(inp.length*10)/10} מ׳</p>`;
}
function exhaustShaftDetail({r,od,clear,shaftW,shaftD}){
  // חתך אופקי בפרופורציה למידות: הבידוד צמוד לקיר הגב שאליו מחובר הצינור, מרווח מהצדדים ומהחזית
  const T=exhText,WL=EXH_SHAFT_WALL,cx=190,k=Math.min(300/(shaftW+2*WL),290/(shaftD+2*WL));
  const hw=shaftW/2*k,w=WL*k,yO=92,yT=yO+w,yB=yT+shaftD*k,rIns=r.outside/2*k,rPipe=od/2*k,cy=yT+rIns,ax=rPipe+5;
  const side=Math.round((shaftW-r.outside)/2),front=Math.round(shaftD-r.outside);
  const dimH=(x1,x2,y,t,c="#1e2226")=>`<path d="M${x1} ${y-6}v12M${x2} ${y-6}v12" stroke="${c}" stroke-width="1.1"/><path d="M${x1+2} ${y}H${x2-2}" stroke="${c}" stroke-width="1.2" marker-start="url(#xa)" marker-end="url(#xa)"/>${T((x1+x2)/2,y-7,t,{s:12,w:700,f:c})}`;
  return `<div class="exhaust-shaft"><svg class="exhaust-svg" viewBox="0 0 400 ${Math.round(yB+w+60)}" role="img" aria-label="פרט הפיר בהגדלה">${EXH_DEFS}
  <rect width="400" height="${Math.round(yB+w+60)}" fill="#fbfaf9"/>
  <rect x="${cx-hw-w}" y="${yO}" width="${2*hw+2*w}" height="${yB-yT+2*w}" fill="url(#xh)" stroke="#3b4047" stroke-width="2"/>
  <rect x="${cx-hw}" y="${yT}" width="${2*hw}" height="${yB-yT}" fill="#fff" stroke="#3b4047" stroke-width="2"/>
  <rect x="${cx-hw}" y="${yB}" width="${2*hw}" height="${w}" fill="#fde9c8" stroke="#c26a00" stroke-width="2" stroke-dasharray="7 5"/>
  ${T(cx,yB+w/2+4,"דופן פתוחה לביצוע",{s:11,f:"#8a4b00",w:700})}
  <path d="M${cx-hw-w+2} ${cy}H${cx-hw-2}" stroke="#1e2226" stroke-width="1.2" marker-start="url(#xa)" marker-end="url(#xa)"/>${T(cx-hw-w/2,cy-7,`${WL}`,{s:12,w:700})}
  <path d="M${cx-rIns} ${cy}V${yO-22}M${cx+rIns} ${cy}V${yO-22}M${cx-rPipe} ${cy}V${yO-52}M${cx+rPipe} ${cy}V${yO-52}" stroke="#8b9097" stroke-width=".8" stroke-dasharray="3 3"/>
  ${dimH(cx-rIns,cx+rIns,yO-18,`בידוד ${r.outside} מ״מ`,"#8a6500")}
  ${dimH(cx-rPipe,cx+rPipe,yO-48,`צינור ${od} מ״מ`)}
  <path d="M${cx-ax} ${yT+4}V${cy-4}M${cx+ax} ${yT+4}V${cy-4}" stroke="#2f6f9f" stroke-width="6"/>
  <rect x="${cx-ax-13}" y="${yT}" width="26" height="7" fill="#2f6f9f"/><rect x="${cx+ax-13}" y="${yT}" width="26" height="7" fill="#2f6f9f"/>
  <path d="M${cx-ax-8} ${yT-8}v15M${cx-ax+8} ${yT-8}v15M${cx+ax-8} ${yT-8}v15M${cx+ax+8} ${yT-8}v15" stroke="#1e2226" stroke-width="2"/>
  <circle cx="${cx}" cy="${cy}" r="${rIns}" fill="#f3d98b" fill-opacity=".85" stroke="#b98b1a" stroke-width="2"/>
  <circle cx="${cx}" cy="${cy}" r="${rPipe+4}" fill="none" stroke="#2f6f9f" stroke-width="5"/>
  <circle cx="${cx}" cy="${cy}" r="${rPipe}" fill="#fff" stroke="#2c3036" stroke-width="4"/>
  ${side>0?`<path d="M${cx+rIns} ${cy}H${cx+hw}" stroke="#b8232f" stroke-width="2"/>${T(cx+hw+w/2,cy+4,`${side}`,{s:12,f:"#b8232f",w:700})}`:""}
  ${front>0?`<path d="M${cx} ${cy+rIns}V${yB}" stroke="#b8232f" stroke-width="2"/>${T(cx+18,yB-Math.max(3,(yB-cy-rIns)/2-4),`${front}`,{s:12,f:"#b8232f",w:700})}`:""}
  ${dimH(cx-hw,cx+hw,yB+w+26,`רוחב ${shaftW} מ״מ`).replace(`y="${yB+w+19}"`,`y="${yB+w+46}"`)}
  <path d="M${cx+hw+w+9} ${yT}h16M${cx+hw+w+9} ${yB}h16" stroke="#1e2226" stroke-width="1.2"/><path d="M${cx+hw+w+17} ${yT+2}V${yB-2}" stroke="#1e2226" stroke-width="1.2" marker-start="url(#xa)" marker-end="url(#xa)"/>
  ${T(cx+hw+w+36,(yT+yB)/2,`עומק ${shaftD} מ״מ`,{w:700,r:1})}
  </svg>
  <ul>
    <li><i style="background:#d5d2ce"></i>קירות הפיר: עובי ${WL/10} ס״מ</li>
    <li><i style="background:#fde9c8"></i>בכל קומה דופן אחת מתוך הארבע נשארת פתוחה לצורך הביצוע, ונסגרת אחרי הביצוע</li>
    <li><i style="background:#fff"></i>צינור האגזוז: ${r.dia} אינץ׳, קוטר חיצוני ${od} מ״מ</li>
    <li><i style="background:#f3d98b"></i>בידוד בלבד, ללא ציפוי נוסף: קוטר חיצוני כ־${r.outside} מ״מ</li>
    <li><i style="background:#2f6f9f"></i>חבק פלדה סביב הצינור, מתחת לבידוד, מעוגן לקיר הגב של הפיר; הבידוד צמוד לקיר הזה בלי מרווח</li>
    <li><i style="background:#b8232f"></i>מרווח מהבידוד: ${side} מ״מ לכל צד, ${front} מ״מ לדופן החזית שנסגרת אחרי הביצוע</li>
    <li class="exhaust-min">מידת פיר פנימית מינימלית: רוחב ${shaftW} מ״מ, עומק ${shaftD} מ״מ · חיצונית ${shaftW+2*WL} × ${shaftD+2*WL} מ״מ</li>
    <li class="exhaust-hint">הפרט משורטט בפרופורציה למידות. פרט החיבור הוא הצעה לבדיקה.</li>
  </ul></div>`;
}

function roomAirMetrics(r){
  return metric("כניסת אוויר · 65dB",num(r?.silencedAirIn),"מ״ר")+
         metric("יציאת אוויר · 65dB",num(r?.silencedAirOut),"מ״ר");
}
window.openExhaust=k=>{
  window.closeExhaust();
  const g=data.find(x=>x.kva===k);if(!g)return;
  const profile=exhaustProfile(g),base=exhaustBase(g),pantsOn=k>=1100;
  const r1=v=>Math.round(v*10)/10;
  document.body.classList.add("modal-open");
  const box=document.createElement("div");box.className="exhaust-overlay";
  box.innerHTML=`<div class="exhaust-dialog" role="dialog" aria-modal="true" aria-labelledby="exhaust-title">
    <button class="share-close" onclick="closeExhaust()" aria-label="סגירה">×</button>
    <h3 id="exhaust-title">בדיקת קוטר אגזוז · ${k.toLocaleString()} KVA</h3>
    <p>חישוב מפל הלחץ במערכת הפליטה לפי שיטת שמרלינג: מפל הלחץ בצנרת ועוד מפל הלחץ במשתיק, מול הלחץ המותר במנוע.</p>
    <div class="exhaust-fields">
      <label><span>אורך בתוך חדר הגנרטור [מ׳]</span><input id="exh-room" type="number" min="0" step="0.5" value=""></label>
      <label><span>אורך אופקי בחניון עד הפיר [מ׳]</span><input id="exh-h" type="number" min="0" step="0.5" value=""></label>
      <label><span>גובה הפיר עד הגג [מ׳]</span><input id="exh-v" type="number" min="0" step="0.5" value=""></label>
      <label><span>אורך על הגג עד קצה האגזוז [מ׳]</span><input id="exh-roof" type="number" min="0" step="0.5" value=""></label>
      <label><span>מספר זוויות 90°</span><input id="exh-b" type="number" min="0" step="1" value="4"></label>
      <label><span>מספר זוויות 45°</span><input id="exh-b45" type="number" min="0" step="1" value="0"></label>
      <label><span>ציפוי אש לשעתיים בחניון</span><select id="exh-fm">${Object.entries(EXH_FIRE).map(([key,f])=>`<option value="${key}">${f.label}</option>`).join("")}</select></label>
    </div>
    <details class="exhaust-adv"><summary>נתוני מנוע והגדרות מתקדמות</summary>
    <div class="exhaust-fields">
      <label><span>ספיקת גזי פליטה [מ״ק/דקה]</span><input id="exh-q" type="number" min="0" step="0.1" value="${r1(profile.q)}"></label>
      <label><span>לחץ מרבי מותר בפליטה [מ״מ מים]</span><input id="exh-p" type="number" min="0" step="1" value="${Math.round(profile.bp*MMH2O_PER_KPA)}"></label>
      <label><span>אורך הגמיש, כולל מעברים גמישים [מ׳]</span><input id="exh-flex" type="number" min="0" step="0.1" value="0.5"></label>
      <label><span>תוספת ציפוי האש לכל צד [מ״מ]</span><input id="exh-fire" type="number" min="0" step="5" value="${Object.values(EXH_FIRE)[0].mm}"></label>
      <label><span>מרווח בפיר לכל צד ולחזית [מ״מ]</span><input id="exh-clear" type="number" min="0" step="10" value="${EXH_SHAFT_CLEAR}"></label>
      <label><span>מפל לחץ במשתיק לפי גרף היצרן [אינץ׳ מים]</span><input id="exh-sil" type="number" min="0" step="0.5" value="" placeholder="ריק = חישוב אוטומטי"></label>
      <label><span>קוטר לבדיקה</span><select id="exh-d"><option value="">אוטומטי – הקטן שעובר</option>${EXH_STD.filter(d=>d>=base).map(d=>`<option value="${d}">${d}″</option>`).join("")}</select></label>
    </div>
    <div class="exhaust-pants">
      <label class="exhaust-pants-on"><input id="exh-pants" type="checkbox" ${pantsOn?"checked":""}><span>למנוע יש מכנסיים (שתי יציאות טורבו שמתאחדות לצינור אחד)</span></label>
      <div class="exhaust-fields exhaust-pants-fields">
        <label><span>אורך מהטורבו עד המכנסיים [מ׳]</span><input id="exh-pl" type="number" min="0" step="0.1" value="0.5"></label>
        <label><span>קוטר הכניסה מצד הטורבו [אינץ׳]</span><input id="exh-pt" type="number" min="1" step="1" value="10"></label>
        <label><span>קוטר המכנסיים המאוחדים [אינץ׳]</span><input id="exh-pm" type="number" min="1" step="1" value="16"></label>
      </div>
    </div>
    </details>
    <button class="exhaust-calc" type="button">חשב קוטר</button>
    <div class="exhaust-result"></div>
    <small>${profile.direct?"הספיקה והלחץ המותר הוצעו לפי נתוני המנוע":"הספיקה והלחץ המותר הם אומדן בלבד"} ואפשר לשנות אותם. שיטת החישוב: אופיר כהן, שמרלינג. יש לאמת קוטר סופי מול ספק הגנרטור.</small>
  </div>`;
  const result=box.querySelector(".exhaust-result"),q=s=>box.querySelector(s);
  const val=s=>{const v=q(s).value.trim();return v===""?NaN:Number(v)};
  const syncPants=()=>{q(".exhaust-pants-fields").hidden=!q("#exh-pants").checked};
  const mm=v=>Math.round(v).toLocaleString();
  const calc=()=>{
    const seg={room:val("#exh-room")||0,park:val("#exh-h")||0,shaft:val("#exh-v")||0,roof:val("#exh-roof")||0};
    const inp={q:val("#exh-q"),allowed:val("#exh-p"),length:seg.room+seg.park+seg.shaft+seg.roof,b90:val("#exh-b"),b45:val("#exh-b45"),flex:val("#exh-flex"),silIn:val("#exh-sil"),
      pants:q("#exh-pants").checked?{len:val("#exh-pl"),turbo:val("#exh-pt"),merged:val("#exh-pm")}:null};
    const lacking=[];
    if(!(inp.q>0))lacking.push("ספיקת גזי פליטה");
    if(!(inp.allowed>0))lacking.push("לחץ מרבי מותר");
    if(!(inp.length>0))lacking.push("אורך הצנרת");
    if(!(inp.b90>=0))lacking.push("מספר זוויות 90°");
    if(!(inp.b45>=0))lacking.push("מספר זוויות 45°");
    if(!(inp.flex>=0))lacking.push("אורך הגמיש");
    const fire=val("#exh-fire");
    if(!(fire>=0))lacking.push("עובי ציפוי אש");
    if(inp.pants&&!(inp.pants.len>=0&&inp.pants.turbo>0&&inp.pants.merged>0))lacking.push("נתוני המכנסיים");
    if(lacking.length){result.innerHTML=`<div class="exhaust-stale">חסרים נתונים: ${lacking.join(" · ")}.</div>`;return}
    const r=exhaustEstimate(g,inp,Number(q("#exh-d").value)||0);
    const status=r.ok?`<div class="exhaust-ok">הקוטר עומד בדרישה – נשאר לחץ עודף של ${mm(r.margin)} מ״מ מים.</div>`
      :`<div class="exhaust-bad">${r.auto?"גם הקוטר הגדול ביותר אינו עומד בדרישה":"הקוטר אינו עומד בדרישה"} – חריגה של ${mm(-r.margin)} מ״מ מים מהלחץ המותר.</div>`;
    const fm=EXH_FIRE[q("#exh-fm").value],clear=val("#exh-clear")>=0?val("#exh-clear"):EXH_SHAFT_CLEAR;
    const od=Math.round(EXH_OD_MM[r.dia]||r.dia*25.4);
    const fireOut=Math.ceil((r.outside+2*fire)/10)*10;
    const shaftW=Math.ceil((r.outside+2*clear)/10)*10,shaftD=Math.ceil((r.outside+clear)/10)*10;
    result.innerHTML=`<div><span>קוטר הצינור · בלי בידוד</span><b>${r.dia}″</b><small>קוטר חיצוני ${od} מ״מ · מוצא הגנרטור המקורי ${r.base}″</small></div>
      <div><span>עם בידוד · בחדר הגנרטור ובפיר</span><b>כ־${r.outside} מ״מ</b><small>בידוד בלבד, ללא ציפוי נוסף</small></div>
      <div><span>עם ציפוי אש לשעתיים · בחניון</span><b>כ־${fireOut} × ${fireOut} מ״מ</b><small>${fm.label} · ${fm.spec}</small></div>${status}
      <button type="button" class="exhaust-more">הצגת פירוט החישוב</button>
      <table class="exhaust-break" hidden><tbody>
      <tr><td>אורך שווה ערך של הצנרת</td><td>${r.L.toFixed(1)} מ׳</td></tr>
      <tr><td>מפל לחץ בצנרת</td><td>${mm(r.pipe)} מ״מ מים</td></tr>
      <tr><td>מפל לחץ במשתיק</td><td>${mm(r.silencer)} מ״מ מים · ${r.sil.manual?"ערך שהוזן":`חישוב אוטומטי: משתיק ${r.sil.size} אינץ׳, מהירות ${Math.round(r.sil.v)} מ׳/ש`}</td></tr>
      <tr><td>סה״כ לחץ במערכת הפליטה</td><td>${mm(r.total)} מ״מ מים</td></tr>
      <tr><td>לחץ מרבי מותר</td><td>${mm(r.allowed)} מ״מ מים</td></tr>
      <tr><td><b>לחץ עודף</b></td><td><b>${mm(r.margin)} מ״מ מים</b></td></tr>
      </tbody></table>
      <div class="exhaust-draw"><b>הדמיית תוואי האגזוז · לא בקנה מידה</b>${exhaustSketch({kva:k,seg,inp,r,fireOut,fm,shaftW,shaftD,od})}</div>
      <div class="exhaust-draw"><b>פרט הפיר בהגדלה · חתך אופקי</b>${exhaustShaftDetail({r,od,clear,shaftW,shaftD})}</div>`;
    const more=result.querySelector(".exhaust-more"),tbl=result.querySelector(".exhaust-break");
    more.addEventListener("click",()=>{tbl.hidden=!tbl.hidden;more.textContent=tbl.hidden?"הצגת פירוט החישוב":"הסתרת פירוט החישוב"});
  };
  const invalidate=()=>{
    result.innerHTML='<div class="exhaust-stale">הנתונים השתנו. בסיום הכנסת הערכים יש ללחוץ על „חשב קוטר” כדי לקבל תוצאה מעודכנת.</div>';
  };
  box.querySelector(".exhaust-calc").addEventListener("click",calc);
  box.querySelectorAll("input,select").forEach(el=>el.addEventListener(el.matches("select,[type=checkbox]")?"change":"input",invalidate));
  q("#exh-pants").addEventListener("change",syncPants);
  q("#exh-fm").addEventListener("change",()=>{q("#exh-fire").value=EXH_FIRE[q("#exh-fm").value].mm});
  box.addEventListener("click",e=>{if(e.target===box)window.closeExhaust()});
  document.body.append(box);
  enhanceAllInputs(box);
  syncPants();
  box.querySelectorAll("#exh-room, #exh-h, #exh-v, #exh-roof").forEach(input=>{
    input.addEventListener("click",()=>{
      if(input.value==="")return;
      input.dataset.replaceOnType="1";
      try{input.select()}catch(e){}
    });
    input.addEventListener("keydown",e=>{
      if(input.dataset.replaceOnType!=="1"||e.ctrlKey||e.metaKey||e.altKey||!/^\d$/.test(e.key))return;
      input.value="";
      delete input.dataset.replaceOnType;
    });
  });
  result.innerHTML='<div class="exhaust-stale">הזן את אורכי התוואי ואת מפל הלחץ במשתיק, ובסיום לחץ על „חשב קוטר”.</div>';
};
window.closeExhaust=()=>{document.querySelector(".exhaust-overlay")?.remove();if(!document.querySelector(".share-overlay")&&!document.querySelector(".plan-overlay"))document.body.classList.remove("modal-open")};

function metric(n,v,u="",note=""){return `<div class="metric"><span>${n}</span><b>${v}${v!==missing&&u?` ${u}`:""}</b>${note?`<small>${note}</small>`:""}</div>`}
function planPreview(url){const a=assets[url]||{};return a.preview||a.image||null}
function plans(v,label){if(!v)return `<p>תצורה זו אינה זמינה באתר שמרלינג.</p>`;const p=arr(v.plans).filter(x=>!decodeURIComponent(x).includes("ללא-השתקה"));let html=p.length?p.map((url,i)=>{const preview=planPreview(url);return preview?`<button type="button" class="plan-view" data-plan-src="${preview}" data-plan-title="${planName(url,i)}" onclick="openPlan(this.dataset.planSrc,this.dataset.planTitle)">הצגת ${planName(url,i)}</button>`:""}).join(""):`<span>לא צורפה תוכנית מתאימה באתר שמרלינג</span>`;html+=`<a class="source" href="${v.url}" target="_blank" rel="noopener">מקור רשמי</a><small class="dxf-note">לקבלת קובצי DXF יש לעבור לאתר שמרלינג באמצעות כפתור „מקור רשמי”.</small>`;return `<div class="plans">${html}</div>`}
function drawingLinks(v){if(!v)return[];const seen=new Set;return arr(v.plans).filter(x=>!decodeURIComponent(x).includes("ללא-השתקה")).flatMap((url,i)=>{const path=planPreview(url);return path?[{label:planName(url,i),url:new URL(path,location.href).href}]:[]}).filter(x=>!seen.has(x.url)&&seen.add(x.url))}
window.openPlan=(src,title)=>{window.closePlan();document.body.classList.add("modal-open");const overlay=document.createElement("div");overlay.className="plan-overlay";overlay.innerHTML=`<div class="plan-dialog" role="dialog" aria-modal="true" aria-label="${title}"><div class="plan-toolbar"><h3>${title}</h3><div><button type="button" class="plan-back" onclick="closePlan()">← חזור</button><button type="button" class="plan-close" onclick="closePlan()" aria-label="סגירה">×</button></div></div><div class="plan-stage"><img src="${new URL(src,location.href).href}" alt="${title}"></div></div>`;overlay.addEventListener("click",e=>{if(e.target===overlay)window.closePlan()});document.body.append(overlay)};
window.closePlan=()=>{document.querySelector(".plan-overlay")?.remove();if(!document.querySelector(".share-overlay"))document.body.classList.remove("modal-open")};
document.addEventListener("keydown",e=>{if(e.key==="Escape")window.closePlan()});
function sectionText(g,key){const r=g.room65,a=g.canopy65,b=g.canopy75;const linkText=v=>{const links=drawingLinks(v);return links.length?`\nשרטוטים:\n${links.map(x=>`- ${x.label}: ${x.url}`).join("\n")}`:"\nלא צורפו שרטוטים מתאימים באתר שמרלינג."};if(key==="generator")return `מידות הגנרטור\n${dim(r?.generatorDimensions)}\nמשקל: ${num(r?.generatorWeight)} ק״ג\nקוטר אגזוז: ${num(r?.exhaust)} אינץ׳\nהערה: ${exhaustNote}`;if(key==="room")return `חדר מושתק למגורים\n${dim(r?.roomDimensions)}\nכניסת אוויר: ${num(r?.silencedAirIn)} מ״ר\nיציאת אוויר: ${num(r?.silencedAirOut)} מ״ר${linkText(r)}`;if(key==="canopy65")return `חופה למגורים · 65dB ב־7 מטר\n${dim(a?.dimensions)}\nמשקל כולל: ${num(a?.weight)} ק״ג${linkText(a)}`;if(key==="fuel")return `${FUEL_CAB.title}\nמידות ארון: אורך 1.0 מטר · עומק 0.6 מטר · גובה 1.0 מטר\n${FUEL_CAB.note}\nפרט: ${new URL(FUEL_CAB.pdf,location.href).href}`;return `חופה למסחר / תעשייה · 75dB ב־7 מטר\n${dim(b?.dimensions)}\nמשקל כולל: ${num(b?.weight)} ק״ג${linkText(b)}`}
function summary(g,keys=["generator","room","canopy65","canopy75"]){return `משרד טיקטין חשמל\n${g.kva} KVA\nדגם: ${modelOf(g)}\n\n${keys.map(k=>sectionText(g,k)).join("\n\n")}\n\nמבוסס על נתוני שמרלינג. יש לאמת לפני ביצוע.\nפותח ע״י יובל טיקטין בסיוע AI.`}
const shareChoices=[{key:"generator",label:"פרטי הגנרטור · תמיד נכללים",locked:true},{key:"room",label:"חדר מושתק למגורים"},{key:"canopy65",label:"חופה למגורים · 65dB"},{key:"canopy75",label:"חופה למסחר / תעשייה · 75dB"},{key:"fuel",label:"ארון סוף תדלוק עם משאבה",cond:true}];
function selectedShareKeys(){return [...document.querySelectorAll('.share-options input:checked')].map(x=>x.value)}
function fuelAllowed(){const r=document.querySelector('#cond-roof'),h=document.querySelector('#cond-high');return !!(r&&h&&r.checked&&h.checked)}
function updateFuelOption(){const box=document.querySelector('.share-options input[value="fuel"]');if(!box)return;const ok=fuelAllowed(),lab=box.closest('label');const was=!box.disabled;box.disabled=!ok;if(!ok)box.checked=false;else if(!was)box.checked=true;lab.classList.toggle('cond-off',!ok);const st=lab.querySelector('.cond-state');if(st)st.textContent=ok?"":"זמין רק כשהגנרטור על הגג וגובה הבניין מעל 45 מטר";updateShareButtons()}
window.updateFuelOption=updateFuelOption;
function updateShareButtons(){const disabled=!selectedShareKeys().length;document.querySelectorAll('.share-submit').forEach(b=>b.disabled=disabled);const hint=document.querySelector('.share-hint');if(hint)hint.textContent=disabled?"יש לבחור לפחות אפשרות אחת.":"ב־PDF יופיעו רק הנתונים והשרטוטים שסומנו."}
window.openShare=k=>{document.querySelector('.share-overlay')?.remove();document.body.classList.add('modal-open');const box=document.createElement('div');box.className='share-overlay';box.innerHTML=`<div class="share-dialog" role="dialog" aria-modal="true" aria-labelledby="share-title"><button class="share-close" onclick="closeShare()" aria-label="סגירה">×</button><h3 id="share-title">מה תרצו להוסיף ל־PDF?</h3><p>פרטי הגנרטור תמיד נכללים. אפשר לבחור אפשרות נוספת אחת או יותר.</p><div class="share-conds"><b>מיקום הגנרטור והבניין</b><label><input type="checkbox" id="cond-roof" onchange="updateFuelOption()"><span>הגנרטור על הגג</span></label><label><input type="checkbox" id="cond-high" onchange="updateFuelOption()"><span>גובה הבניין מעל 45 מטר</span></label></div><div class="share-options">${shareChoices.map(x=>x.cond?`<label class="cond cond-off"><input type="checkbox" value="${x.key}" disabled onchange="updateShareButtons()"><span>${x.label}<small class="cond-state">זמין רק כשהגנרטור על הגג וגובה הבניין מעל 45 מטר</small></span></label>`:`<label class="${x.locked?"locked":""}"><input type="checkbox" value="${x.key}" checked ${x.locked?"disabled":""} onchange="updateShareButtons()"><span>${x.label}</span></label>`).join("")}</div><details class="share-more"><summary>מה זה ארון סוף תדלוק?</summary><p>${FUEL_CAB.note}</p><a href="${FUEL_CAB.pdf}" target="_blank" rel="noopener">הצגת הפרט</a></details><p class="share-hint">ב־PDF יופיעו רק הנתונים והשרטוטים שסומנו.</p><div class="share-steps"><b>לאחר פתיחת הדוח תוכלו לשמור אותו או לשלוח את קובץ ה־PDF במייל.</b></div><div class="share-actions"><button class="share-submit" onclick="pdfSelected(${k})">פתיחת PDF / שליחה במייל</button><button class="cancel" onclick="closeShare()">ביטול</button></div><small>במכשירים תומכים ה־PDF יצורף ישירות דרך חלון השיתוף. במכשיר שאינו תומך תוצג חלופה ברורה.</small></div>`;box.addEventListener('click',e=>{if(e.target===box)closeShare()});document.body.append(box);box.querySelector('input:not(:disabled)')?.focus()}
window.closeShare=()=>{document.querySelector('.share-overlay')?.remove();document.body.classList.remove('modal-open')};
window.updateShareButtons=updateShareButtons;
window.emailSelected=k=>pdfSelected(k);
function reportDim(v){const p=dimParts(v);return p?`<div class="report-dim"><div><span>אורך</span><b>${p[0]} מטר</b></div><div><span>רוחב</span><b>${p[1]} מטר</b></div><div><span>גובה</span><b>${p[2]} מטר</b></div></div>`:`<div class="report-dim missing-report">${missing}</div>`}
function reportMetric(name,value,unit,note=""){return `<div class="report-metric"><span>${name}</span><b>${value}${value!==missing?` ${unit}`:""}</b>${note?`<small style="display:block;margin-top:4px;color:#8a5a16;font-size:9px;line-height:1.35">${note}</small>`:""}</div>`}
function reportCards(g,keys){const r=g.room65,a=g.canopy65,b=g.canopy75;let html="";if(keys.includes("generator"))html+=`<section class="report-card"><h2>01 · הגנרטור</h2>${reportDim(r?.generatorDimensions)}<div class="report-metrics">${reportMetric("משקל",num(r?.generatorWeight),"ק״ג")}${reportMetric("קוטר אגזוז",num(r?.exhaust),"אינץ׳",exhaustNote)}</div></section>`;if(keys.includes("room"))html+=`<section class="report-card"><h2>02 · חדר מושתק למגורים</h2>${reportDim(r?.roomDimensions)}<div class="report-metrics">${reportMetric("כניסת אוויר",num(r?.silencedAirIn),"מ״ר")}${reportMetric("יציאת אוויר",num(r?.silencedAirOut),"מ״ר")}</div></section>`;const canopies=[];if(keys.includes("canopy65"))canopies.push(`<div class="report-canopy"><h3>למגורים · 65dB ב־7 מטר</h3>${reportDim(a?.dimensions)}${reportMetric("משקל כולל",num(a?.weight),"ק״ג")}</div>`);if(keys.includes("canopy75"))canopies.push(`<div class="report-canopy"><h3>מסחר / תעשייה · 75dB ב־7 מטר</h3>${reportDim(b?.dimensions)}${reportMetric("משקל כולל",num(b?.weight),"ק״ג")}</div>`);if(canopies.length)html+=`<section class="report-card report-wide"><h2>03 · חופות אקוסטיות</h2><div class="report-canopies">${canopies.join("")}</div></section>`;if(keys.includes("fuel"))html+=`<section class="report-card report-wide"><h2>04 · ${FUEL_CAB.title}</h2><div class="report-dim"><div><span>אורך</span><b>1.0 מטר</b></div><div><span>עומק</span><b>0.6 מטר</b></div><div><span>גובה</span><b>1.0 מטר</b></div></div><p style="margin:0 0 3mm;font-size:13px;line-height:1.5">${FUEL_CAB.note}</p><p style="margin:0;font-size:12px;color:#607572">${FUEL_CAB.parts}</p></section>`;return html}
function reportPlanImages(v,group){if(!v)return[];return arr(v.plans).filter(x=>!decodeURIComponent(x).includes("ללא-השתקה")).flatMap((url,i)=>{const a=assets[url]||{},path=a.preview||a.image;return path?[{group,label:planName(url,i),src:new URL(path,location.href).href}]:[]})}
function selectedPlanImages(g,keys){const result=[];if(keys.includes("room"))result.push(...reportPlanImages(g.room65,"חדר מושתק למגורים"));if(keys.includes("canopy65"))result.push(...reportPlanImages(g.canopy65,"חופה למגורים · 65dB"));if(keys.includes("canopy75"))result.push(...reportPlanImages(g.canopy75,"חופה למסחר / תעשייה · 75dB"));if(keys.includes("fuel"))result.push({group:FUEL_CAB.title,label:"פרט ארגז לוח סוף תדלוק · מבט חזית וחתך",src:new URL(FUEL_CAB.img,location.href).href});return result}
window.pdfSelected=k=>{const g=data.find(x=>x.kva===k),keys=selectedShareKeys();if(!keys.length)return;const drawings=selectedPlanImages(g,keys),date=new Intl.DateTimeFormat("he-IL",{year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date()),tiktin=new URL("tiktin-logo.png",location.href).href,shmerling=new URL("shmerling-logo.png",location.href).href,planPages=drawings.map(x=>`<section class="plan-page"><div class="plan-heading"><b>${x.group}</b><span>${x.label}</span></div><img src="${x.src}" alt="${x.label}"></section>`).join("");const reportHtml=`<!doctype html><html dir="rtl" lang="he"><head><meta charset="utf-8"><title>פרטי גנרטור ${k} KVA</title><style>@page{size:A4 landscape;margin:10mm}*{box-sizing:border-box}body{margin:0;background:#f2f7f6;color:#173b39;font-family:Arial,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}.print-bar{position:sticky;top:0;z-index:5;display:flex;justify-content:center;flex-wrap:wrap;gap:12px;padding:10px;background:#103534}.print-bar button{border:0;border-radius:9px;padding:11px 20px;background:#ef6a25;color:white;font:700 16px Arial;cursor:pointer}.print-bar button.secondary{background:#2f6f65}.print-bar button.back{background:white;color:#103534;border:1px solid #c8dad7}.print-bar button:disabled{opacity:.65;cursor:wait}.report-page{min-height:185mm;padding:8mm;background:#f2f7f6}.report-header{display:grid;grid-template-columns:180px 1fr 150px;align-items:center;gap:16px;margin-bottom:7mm}.report-header img{width:100%;height:58px;object-fit:contain;background:white;border-radius:9px;padding:4px}.report-title{text-align:center}.report-title h1{font-size:29px;margin:0 0 5px}.report-title p{margin:3px 0;font-size:14px}.report-title small{color:#607572}.report-grid{display:grid;grid-template-columns:1fr 1fr;gap:5mm}.report-card{background:white;border-radius:16px;padding:6mm;box-shadow:0 5px 20px #173b3910}.report-card h2{margin:0 0 5mm;font-size:20px}.report-wide{grid-column:1/-1}.report-dim{display:grid;grid-template-columns:repeat(3,1fr);background:#eef7f5;border-radius:12px;padding:4mm;margin-bottom:4mm}.report-dim>div{padding:0 4mm;border-left:1px solid #d6e5e2}.report-dim>div:last-child{border-left:0}.report-dim span,.report-metric span{display:block;color:#607572;font-size:12px}.report-dim b{display:block;margin-top:3px;font-size:18px}.report-metrics{display:grid;grid-template-columns:1fr 1fr;gap:3mm}.report-metric{border:1px solid #dce9e7;border-radius:10px;padding:3mm}.report-metric b{display:block;margin-top:3px;font-size:16px}.report-canopies{display:grid;grid-template-columns:repeat(${Math.max(1,keys.filter(x=>x.startsWith("canopy")).length)},1fr);gap:4mm}.report-canopy{border:1px solid #dce9e7;border-radius:13px;padding:4mm}.report-canopy h3{margin:0 0 3mm;font-size:16px}.report-footer{margin-top:5mm;text-align:center;color:#607572;font-size:11px}.plan-page{page-break-before:always;min-height:185mm;background:white;padding:5mm;display:flex;flex-direction:column}.plan-heading{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #ef6a25;padding-bottom:3mm;margin-bottom:4mm;font-size:16px}.plan-heading span{color:#607572}.plan-page img{width:100%;height:165mm;object-fit:contain}.missing-report{display:block;color:#7a5555}.no-plans{page-break-before:always;padding:20mm;text-align:center}@media print{.print-bar{display:none}.report-page{padding:0}.plan-page{padding:0}}</style></head><body><div class="print-bar"><button class="back" onclick="goBackToApp()">← חזור לאפליקציה</button><button onclick="print()">הדפסה</button><button class="secondary" id="save-pdf" onclick="saveReportPdf()">שמירה כ־PDF</button><button class="secondary" id="share-pdf" onclick="shareReportPdf()">שליחת PDF במייל</button></div><div id="report-document"><section class="report-page"><header class="report-header"><img src="${tiktin}" alt="טיקטין"><div class="report-title"><h1>פרטי גנרטור ${k.toLocaleString()} KVA</h1><p>מבוסס על סרגל נתונים של חברת שמרלינג</p><small>תאריך הפקה: ${date} · דגם: ${modelOf(g)}</small></div><img src="${shmerling}" alt="שמרלינג"></header><main class="report-grid">${reportCards(g,keys)}</main><footer class="report-footer">הנתונים מבוססים על אתר שמרלינג ונדרש לאמתם לפני תכנון או ביצוע.</footer></section>${planPages||`<section class="no-plans"><h2>לא צורפו שרטוטים מתאימים לבחירה זו באתר שמרלינג.</h2></section>`}</div><script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script><script>
function goBackToApp(){
  if(window.opener&&!window.opener.closed)window.opener.focus();
  window.close();
  setTimeout(function(){history.back()},80);
}
async function waitForReportImages(){
  await Promise.all(Array.from(document.images).map(function(img){
    if(img.decode)return img.decode().catch(function(){});
    return img.complete?Promise.resolve():new Promise(function(resolve){
      img.addEventListener("load",resolve,{once:true});
      img.addEventListener("error",resolve,{once:true});
    });
  }));
}
async function createReportPdf(){
  if(typeof html2pdf==="undefined")throw new Error("pdf-library");
  await waitForReportImages();
  var filename="פרטי-גנרטור-${k}-KVA.pdf";
  var subject="פרטי גנרטור ${k.toLocaleString()} KVA";
  var body="מצורף קובץ PDF שהופק באפליקציית בחירת הגנרטורים של משרד טיקטין חשמל.";
  var blob=await html2pdf().set({
    margin:0,
    filename:filename,
    image:{type:"jpeg",quality:.97},
    html2canvas:{scale:1.5,useCORS:true,backgroundColor:"#f2f7f6"},
    jsPDF:{unit:"mm",format:"a4",orientation:"landscape"},
    pagebreak:{mode:["css","legacy"]}
  }).from(document.getElementById("report-document")).outputPdf("blob");
  return {blob:blob,file:new File([blob],filename,{type:"application/pdf"}),filename:filename,subject:subject,body:body};
}
function setBusy(button,label){
  button.dataset.original=button.textContent;
  button.disabled=true;
  button.textContent=label;
}
function clearBusy(button){
  button.disabled=false;
  button.textContent=button.dataset.original||button.textContent;
}
function downloadPdf(blob,filename){
  var url=URL.createObjectURL(blob);
  var link=document.createElement("a");
  link.href=url;
  link.download=filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(function(){URL.revokeObjectURL(url)},60000);
}
async function saveReportPdf(){
  var button=document.getElementById("save-pdf");
  setBusy(button,"מכין PDF…");
  try{
    var pdf=await createReportPdf();
    downloadPdf(pdf.blob,pdf.filename);
  }catch(error){
    alert("לא ניתן לשמור PDF בדפדפן זה. אפשר להשתמש בכפתור הדפסה.");
  }finally{
    clearBusy(button);
  }
}
async function shareReportPdf(){
  var button=document.getElementById("share-pdf");
  setBusy(button,"מכין PDF…");
  try{
    var pdf=await createReportPdf();
    if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[pdf.file]}))){
      await navigator.share({files:[pdf.file],title:pdf.subject,text:pdf.body});
      return;
    }
    downloadPdf(pdf.blob,pdf.filename);
    alert("הדפדפן אינו מאפשר לצרף קובץ ישירות. ה-PDF נשמר; כעת ייפתח יישום הדואר ויש לצרף אליו את הקובץ.");
    location.href="mailto:?subject="+encodeURIComponent(pdf.subject)+"&body="+encodeURIComponent(pdf.body+"\\n\\nיש לצרף את קובץ ה-PDF שנשמר במכשיר.");
  }catch(error){
    if(error&&error.name==="AbortError")return;
    alert("לא ניתן להכין את קובץ ה-PDF לשליחה בדפדפן זה. אפשר להשתמש בכפתור שמירה כ-PDF.");
  }finally{
    clearBusy(button);
  }
}
</script></body></html>`;sessionStorage.setItem("tiktin-generator-report",reportHtml);location.href="report.html"}
function show(g,msg=""){const r=g.room65,a=g.canopy65,b=g.canopy75;$("#notice").innerHTML=msg?`<div class="notice">${msg}</div>`:"";$("#result").className="";$("#result").innerHTML=`<button class="back" onclick="back()">← חזור לבחירת גנרטור</button><div class="top"><div><small>הגנרטור המתאים</small><h2>${modelOf(g)}</h2><b>${g.kva.toLocaleString()} KVA Standby</b></div><div class="actions"><button onclick="openExhaust(${g.kva})">בדיקת קוטר אגזוז</button><button onclick="copyData(${g.kva})">העתקת נתונים</button><button onclick="openShare(${g.kva})">שליחה במייל / PDF</button><button onclick="back()">חזור</button></div></div><div class="grid"><section class="card"><h3>01 · הגנרטור</h3>${dimensions(r?.generatorDimensions)}<div class="metrics">${metric("משקל",num(r?.generatorWeight),"ק״ג")}${metric("קוטר אגזוז",num(r?.exhaust),"אינץ׳",exhaustNote)}</div></section><section class="card"><h3>02 · חדר מושתק למגורים</h3>${dimensions(r?.roomDimensions)}<div class="metrics">${roomAirMetrics(r)}</div>${r?.note?`<div class="notice">${r.note}</div>`:""}${plans(r,"חדר")}</section><section class="card wide"><h3>03 · חופות אקוסטיות</h3><div class="canopies"><div class="canopy"><b>למגורים · 65dB ב־7 מטר</b>${dimensions(a?.dimensions)}${metric("משקל כולל",num(a?.weight),"ק״ג")}${plans(a,"65")}</div><div class="canopy"><b>מסחר / תעשייה · 75dB ב־7 מטר</b>${dimensions(b?.dimensions)}${metric("משקל כולל",num(b?.weight),"ק״ג")}${plans(b,"75")}</div></div></section></div>`;scrollTo({top:0,behavior:"smooth"})}
function choose(n){if(!n)return;const exact=data.find(x=>x.kva===n),g=exact||data.find(x=>x.kva>=n);if(!g){$("#notice").innerHTML=`<div class="notice">מעל ${data.at(-1).kva} KVA נדרש תכנון מיוחד</div>`;return}show(g,exact?"":`מוצג ההספק הקרוב כלפי מעלה: ${g.kva} KVA`)}
window.back=()=>{$("#notice").innerHTML="";$("#result").className="empty";$("#result").textContent="בחרו הספק כדי להתחיל";$("#kva").value="";$("#models").value=""};
window.copyData=k=>navigator.clipboard.writeText(summary(data.find(x=>x.kva===k)));
Promise.all([fetch("data.json").then(r=>r.json()),fetch("plan-assets.json").then(r=>r.json()).catch(()=>({}))]).then(([d,a])=>{data=d;assets=a;$("#models").innerHTML+=data.map(x=>`<option value="${x.kva}">${x.kva.toLocaleString()} KVA · ${modelOf(x)}</option>`).join("")});
$("#selector").addEventListener("submit",e=>{e.preventDefault();choose(Number($("#kva").value))});$("#models").addEventListener("change",e=>choose(Number(e.target.value)));



/* ---------- שדות קלט: ניקוי מהיר + החלפה בהקלדה ---------- */
function isClearableInput(el){
  return el instanceof HTMLInputElement &&
    !el.disabled && !el.readOnly &&
    !["button","submit","reset","checkbox","radio","file","hidden","range","color"].includes((el.type||"text").toLowerCase());
}
function enhanceClearableInput(input){
  if(!isClearableInput(input)||input.dataset.clearEnhanced==="1")return;
  input.dataset.clearEnhanced="1";
  const parent=input.parentElement, cs=getComputedStyle(input);
  const wrap=document.createElement("span");
  wrap.className="clearable-field";
  if(parent&&["flex","inline-flex"].includes(getComputedStyle(parent).display)) wrap.style.flex=cs.flex;
  wrap.style.gridColumn=cs.gridColumn;
  wrap.style.gridRow=cs.gridRow;
  parent.insertBefore(wrap,input);
  wrap.appendChild(input);
  const clear=document.createElement("button");
  clear.type="button";
  clear.className="field-clear-btn";
  clear.setAttribute("aria-label","נקה שדה");
  clear.title="נקה שדה";
  clear.textContent="×";
  clear.tabIndex=-1;
  wrap.appendChild(clear);
  const sync=()=>{clear.hidden=!input.value};
  clear.addEventListener("pointerdown",e=>e.preventDefault());
  clear.addEventListener("click",()=>{
    input.value="";
    delete input.dataset.replaceOnType;
    input.dispatchEvent(new Event("input",{bubbles:true}));
    input.dispatchEvent(new Event("change",{bubbles:true}));
    input.focus();
    sync();
  });
  input.addEventListener("focus",()=>{
    if(input.value==="")return;
    input.dataset.replaceOnType="1";
    setTimeout(()=>{try{input.select()}catch(e){}},0);
  });
  input.addEventListener("beforeinput",e=>{
    if(input.dataset.replaceOnType!=="1")return;
    const t=String(e.inputType||"");
    if(!["insertText","insertCompositionText","insertReplacementText"].includes(t))return;
    if(e.data==null)return;
    e.preventDefault();
    input.value=String(e.data);
    delete input.dataset.replaceOnType;
    input.dispatchEvent(new Event("input",{bubbles:true}));
    sync();
  });
  input.addEventListener("keydown",e=>{
    if(input.dataset.replaceOnType!=="1")return;
    if(e.ctrlKey||e.metaKey||e.altKey||["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End","Tab","Escape"].includes(e.key)){
      delete input.dataset.replaceOnType;
    }
  });
  input.addEventListener("input",()=>{delete input.dataset.replaceOnType;sync()});
  input.addEventListener("change",sync);
  input.addEventListener("blur",()=>delete input.dataset.replaceOnType);
  sync();
}
function enhanceAllInputs(root=document){
  root.querySelectorAll("input").forEach(enhanceClearableInput);
}
enhanceAllInputs();
new MutationObserver(muts=>{
  muts.forEach(m=>m.addedNodes.forEach(n=>{
    if(n.nodeType!==1)return;
    if(n.matches?.("input"))enhanceClearableInput(n);
    enhanceAllInputs(n);
  }));
}).observe(document.body,{childList:true,subtree:true});
