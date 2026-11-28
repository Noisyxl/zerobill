/* nopay app: hash router and renderers. Content lives in data.js. */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const store = {
  get(k,d){ try{ const v=localStorage.getItem("zb-"+k); return v===null?d:JSON.parse(v);}catch(e){return d;} },
  set(k,v){ try{ localStorage.setItem("zb-"+k,JSON.stringify(v)); }catch(e){} }
};
DIRS.forEach(d=>d.items.forEach(i=>i.dir=d));
const ALL = DIRS.flatMap(d=>d.items);
const key = i => i.dir.id+"/"+i.n;
let saved = new Set(store.get("saved",[]));
let done = new Set(store.get("done",[]));
let filt = {kind:"All",tag:null}, openId = null;
const TOOLS = [
  {id:"tool-vram", t:"VRAM calculator", d:"Enter a model size and see how much memory it needs and which cards it fits."},
  {id:"tool-cost", t:"Subscription or API", d:"Compare a flat monthly plan against paying per token for your real usage."},
  {id:"tool-stack", t:"Stack builder", d:"Answer three questions and get an agent, a model route and a runner."},
  {id:"tool-post", t:"Post writer", d:"Short post variants for any page on this site, ready to copy."}
];
const NAV = [["claude-code","Claude Code"],["openai","OpenAI"],["opus","Opus"],["chatgpt","ChatGPT"],["midjourney","Midjourney"],["college","College"],["all","All free"],["guides","Guides"],["tools","Tools"]];
const ALIASES = {directory:"all","learn-paths":"paths",university:"college",learn:"courses",image:"midjourney"};

function toast(m){ const t=$("#toast"); t.textContent=m; t.classList.add("on"); clearTimeout(toast.h); toast.h=setTimeout(()=>t.classList.remove("on"),1500); }
async function copy(text,msg){ try{ await navigator.clipboard.writeText(text); toast(msg||"Copied"); }catch(e){ toast("Copy blocked. Select the text and copy it."); } }
const ext = u => u.startsWith("#") ? "" : ' target="_blank" rel="noopener"';

/* ---------- look ---------- */
const PRESETS=["#d9622b","#1f5fe0","#16876a","#7c4ddb","#d43c6f","#17130e"];
function setAccent(hex){
  const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);
  const lum=(0.299*r+0.587*g+0.114*b)/255, st=document.documentElement.style;
  const dark=document.documentElement.dataset.theme==="dark";
  const shown=(dark&&lum<0.22)?"#f5efe6":hex;           // keep a near-black accent visible on dark
  st.setProperty("--accent",shown);
  st.setProperty("--on-accent",(shown===hex?lum:1)>0.62?"#17130e":"#ffffff");
  $("#accent-pick").value=hex; store.set("accent",hex);
  document.querySelectorAll(".sw").forEach(s=>s.setAttribute("aria-pressed",s.dataset.c===hex));
}
function setMode(m){
  document.documentElement.dataset.theme=m; store.set("mode",m);
  document.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.mode===m));
  setAccent(store.get("accent","#d9622b"));
}
$("#swatches").innerHTML=PRESETS.map(c=>`<button class="sw" type="button" data-c="${c}" style="background:${c}" aria-label="Accent ${c}" aria-pressed="false"></button>`).join("");
$("#look").addEventListener("click",e=>{ const s=e.target.closest(".sw"); if(s) setAccent(s.dataset.c); const m=e.target.closest("[data-mode]"); if(m) setMode(m.dataset.mode); });
$("#accent-pick").addEventListener("input",e=>setAccent(e.target.value));
$("#look-btn").addEventListener("click",()=>{ const on=$("#look").classList.toggle("on"); $("#look-btn").setAttribute("aria-expanded",on); });
document.addEventListener("click",e=>{ if(!e.target.closest(".pop")){ $("#look").classList.remove("on"); $("#look-btn").setAttribute("aria-expanded","false"); } });
setMode(store.get("mode","light"));


/* ---------- 3D stage ---------- */
const by=i=>BY[i.n]||i.u.replace(/^https?:\/\/(www\.)?/,"").split("/")[0];
const bw=i=>36+hsh(i.n)%22;
let STG={key:"",items:[],art:"book",i:0};
function stageHTML(items,art,k,flush){
  const book=art==="book";
  if(STG.key!==k) STG={key:k,items,art,i:Math.min(items.length-1,book?Math.floor(items.length/3):3)}; else {STG.items=items;STG.art=art;}
  const cells=items.map((i,n)=>{ if(book) return bookHTML(i,n,by(i)); const a=artFor(i);
    return `<button class="cd" type="button" data-st="${n}" style="--cbg:${a.bg};--cfg:${a.fg}" aria-label="${esc(i.n)}">${a.html}<div class="pl"><small>${esc(i.k)}</small><b>${esc(i.n)}</b><p>${esc(i.d)}</p></div></button>`;}).join("");
  return `<section class="stage ${flush?"flush":""}" id="stage" aria-label="Featured rows"><div class="vp ${book?"shelf":"deck"}"><div class="scene" id="scene">${book?'<div class="plank"></div>':""}<div class="track" id="track">${cells}</div></div></div><div class="cap" id="cap"></div></section>`;
}
function setStage(n){
  const tr=$("#track"); if(!tr) return;
  const its=STG.items; STG.i=n=Math.max(0,Math.min(its.length-1,n));
  const els=[...tr.children];
  els.forEach((el,j)=>el.classList.toggle("on",j===n));
  if(STG.art==="book"){ let cx=44+(bw(its[n])+178)/2; for(let j=0;j<n;j++) cx+=bw(its[j])+7; tr.style.transform=`translateX(${-cx}px)`; }
  else els.forEach((el,j)=>{ const k=j-n,a=Math.abs(k),sg=Math.sign(k);
    el.style.transform=k===0?"translateZ(110px) rotateX(var(--px,0deg)) rotateY(var(--py,0deg))":`translateX(${sg*(188+(a-1)*92)}px) translateZ(${-a*52}px) rotateY(${-sg*48}deg)`;
    el.style.opacity=a>6?0:1; el.style.pointerEvents=a>6?"none":""; el.tabIndex=a>6?-1:0; });
  const i=its[n], id=key(i);
  $("#cap").innerHTML=`<span class="k">${esc(i.k)} in /${i.dir.id}</span><b>${esc(i.n)}</b><p>${esc(i.d)}</p>
    <div class="acts"><button class="rnd" type="button" data-nav="-1" aria-label="Previous">&#8592;</button><span class="pos">${n+1} of ${its.length}</span><button class="rnd" type="button" data-nav="1" aria-label="Next">&#8594;</button>
    <a class="btn go" href="${esc(i.u)}" target="_blank" rel="noopener">Open</a><button class="btn" type="button" data-detail="${esc(id)}">Details</button></div>`;
}
document.addEventListener("keydown",e=>{ if(!$("#track")) return; const t=document.activeElement;
  if((e.key==="Enter"||e.key===" ")&&t.classList.contains("b3")){ e.preventDefault(); return setStage(+t.dataset.st); }
  if(/INPUT|SELECT|TEXTAREA/.test(t.tagName)) return; if(e.key==="ArrowRight") setStage(STG.i+1); if(e.key==="ArrowLeft") setStage(STG.i-1); });
const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
document.addEventListener("pointermove",e=>{ const st=e.target.closest&&e.target.closest("#stage"), sc=$("#scene"); if(!sc||calm) return;
  if(!st){ sc.style.transform=""; return; }
  const b=st.getBoundingClientRect(), nx=((e.clientX-b.left)/b.width-.5)*2, ny=((e.clientY-b.top)/b.height-.5)*2;
  sc.style.transform=`rotateY(${(nx*4).toFixed(2)}deg) rotateX(${(-ny*2.5).toFixed(2)}deg)`;
  const on=sc.querySelector(".on"); if(on){ const s=on.style; s.setProperty("--py",(nx*(STG.art==="book"?9:12)).toFixed(2)+"deg"); s.setProperty("--px",(-ny*7).toFixed(2)+"deg"); s.setProperty("--gx",(50+nx*42).toFixed(0)+"%"); s.setProperty("--gy",(38+ny*42).toFixed(0)+"%"); } });
const GART={"zero-dollar-agent":"term","claude-code-cheatsheet":"editor","local-model-vram":"chip","free-api-fallback":"route","mcp-basics":"json","project-file":"spec","prompting":"chat","study-with-ai":"notebook","tool-vram":"gpu","tool-cost":"notebook","tool-stack":"stack","tool-post":"chat"};
function gcard(href,id,title,meta,sum){ const a=artFor({n:{"local-model-vram":"GB","tool-vram":"VRAM","mcp-basics":"mcp","tool-stack":"stack"}[id]||title,k:"",t:["free"],u:"https://"+SITE,d:"",dir:null},GART[id]);
  return `<a class="gc" href="${href}" style="--gbg:${a.bg}">${a.html}<span class="tx2">${meta?`<span class="meta">${esc(meta)}</span>`:""}<h3>${esc(title)}</h3><p>${esc(sum)}</p></span></a>`; }

/* ---------- shared pieces ---------- */
function rowHTML(i,showDir){
  const id=key(i), on=openId===id;
  let h=`<div class="row" ${on?"data-on":""}><button type="button" data-open="${esc(id)}" aria-expanded="${on}">
    <span class="mk" style="--c:${cloth(i)[0]};--t:${cloth(i)[1]}">${esc(i.n[0].toUpperCase())}</span>
    <span class="nm">${esc(i.n)}<small>${esc(i.k)}${showDir?" in /"+i.dir.id:""}</small></span>
    <span class="ds">${esc(i.d)}</span>
    <span class="tags">${i.t.map(t=>`<span class="tag ${t}">${TAGS[t]}</span>`).join("")}</span></button>`;
  if(on){ const p=i.dir.prompt(i);
    h+=`<div class="detail"><dl class="facts">
      <div><dt>Stands in for</dt><dd>${esc(i.r)}</dd></div>
      <div><dt>Know this</dt><dd>${esc(i.w)}</dd></div>
      <div><dt>Link</dt><dd class="mono" style="font-size:13.5px;overflow-wrap:anywhere">${esc(i.u.replace("https://",""))}</dd></div></dl>
      <div class="prompt"><div class="lab">Paste this into your AI assistant</div><p>${esc(p)}</p></div>
      <div class="acts"><a class="btn go" href="${esc(i.u)}" target="_blank" rel="noopener">Open ${esc(i.n)}</a>
        <button class="btn" type="button" data-copy="${esc(p)}" data-msg="Prompt copied">Copy prompt</button>
        <button class="btn" type="button" data-copy="${esc(i.u)}" data-msg="Link copied">Copy link</button>
        <button class="btn" type="button" data-save="${esc(id)}">${saved.has(id)?"Remove from saved":"Save"}</button></div></div>`; }
  return h+"</div>";
}
const listHTML=(items,showDir)=>items.length?`<div class="rows">${items.map(i=>rowHTML(i,showDir)).join("")}</div>`:`<p class="empty">Nothing matches. Clear the search or pick another filter.</p>`;
const dirLinks=ids=>`<div class="dl">${ids.map(id=>{const d=DIRS.find(x=>x.id===id);return `<a href="#${d.id}"><span class="slug">/${d.id}</span><span><span class="t">${esc(d.title)}</span><span class="d">${esc(d.blurb)}</span></span><span class="c">${d.items.length}</span></a>`;}).join("")}</div>`;
const postFor=d=>`${d.post}\n\n${SITE}/${d.id}\n\nsave rn`;

/* ---------- views ---------- */
function home(){
  const feat=[...DIRS.find(d=>d.id==="courses").items,...DIRS.find(d=>d.id==="college").items];
  return `<div class="wrap"><div class="hero1">
    <h1>The AI stack you were about to pay for, free.</h1>
    <p class="lede">${ALL.length} open tools, free tiers, courses and books that stand in for paid AI products. Every row is a real link, with the catch written next to it.</p>
    <div class="acts" style="margin-top:30px"><a class="btn go big" href="#all">See everything free</a><a class="btn big" href="#guide-zero-dollar-agent">Run a coding agent for $0</a></div>
  </div></div>
  ${stageHTML(feat,"book","home",true)}
  <div class="wrap">
  <div class="stats"><div><b>${ALL.length}</b><span>rows in the directory</span></div><div><b>${DIRS.length}</b><span>directories</span></div><div><b>${GUIDES.length}</b><span>written guides</span></div><div><b>${PATHS.length}</b><span>learning paths</span></div></div>
  </div>
  <section class="sec"><div class="wrap"><div class="sechead"><div><h2>Stop paying for these</h2><p>Each page answers one question: what can I use instead, for free?</p></div><a class="more" href="#all">All ${DIRS.length} pages</a></div>
    ${dirLinks(["claude-code","openai","opus","chatgpt","college"])}</div></section>
  <section class="sec"><div class="wrap"><div class="sechead"><div><h2>Guides</h2><p>Short, practical and written to be followed with a terminal open.</p></div><a class="more" href="#guides">All guides</a></div>
    <div class="gcards">${GUIDES.slice(0,6).map(g=>gcard("#guide-"+g.id,g.id,g.title,g.group+" / "+g.time,g.sum)).join("")}</div></div></div></section>
  <section class="sec"><div class="wrap"><div class="sechead"><div><h2>Learning paths</h2><p>Ordered checklists built from free material. Your progress stays in this browser.</p></div><a class="more" href="#paths">All paths</a></div>
    <div class="cols">${PATHS.map(p=>{const pc=Math.round(p.steps.filter((s,i)=>done.has(p.id+":"+i)).length/p.steps.length*100);return `<a class="tile ill" href="#path-${p.id}"><span class="ring" style="--p:${pc}"><span>${pc}%</span></span><span><span class="meta">${esc(p.weeks)}</span><h3>${esc(p.title)}</h3><p>${esc(p.who)}</p></span></a>`;}).join("")}</div></div></section>
  <section class="sec"><div class="wrap"><div class="sechead"><div><h2>Tools</h2><p>Small calculators that run in your browser.</p></div><a class="more" href="#tools">All tools</a></div>
    <div class="gcards g4">${TOOLS.map(t=>gcard("#"+t.id,t.id,t.t,"",t.d)).join("")}</div></div></section>`;
}
function directory(){
  return `<div class="wrap"><div class="pagehead"><p class="crumb"><a href="#home">${SITE}</a> / all</p>
    <h1 class="sm">Everything free <span class="num">(${ALL.length})</span></h1><p class="lede">${DIRS.length} pages of free and open stand-ins for paid AI products, courses and study tools.</p></div>
    ${GROUPS.map(g=>`<div class="grp"><h3>${g.name}<span>${g.note}</span></h3>${dirLinks(g.ids)}</div>`).join("")}<div style="height:88px"></div></div>`;
}
function dirView(d){
  const kinds=["All",...new Set(d.items.map(i=>i.k))];
  const tagsHere=Object.keys(TAGS).filter(t=>d.items.some(i=>i.t.includes(t)));
  const items=d.items.filter(i=>(filt.kind==="All"||i.k===filt.kind)&&(!filt.tag||i.t.includes(filt.tag)));
  const post=postFor(d);
  return `<div class="wrap"><div class="pagehead"><p class="crumb"><a href="#all">all</a> / ${d.id}</p>
    <h1 class="sm">${esc(d.title)} <span class="num">(${d.items.length})</span></h1><p class="lede">${esc(d.blurb)}</p>
    ${d.note?`<p style="color:var(--muted);font-size:14.5px;margin:10px 0 0;max-width:70ch">${esc(d.note)}</p>`:""}
    </div></div>
    ${stageHTML(d.items,ART[d.id],d.id)}
    <div class="wrap">
    <div class="kit"><div><div class="lab">Post for this page</div><pre>${esc(post)}</pre></div>
      <div class="acts"><button class="btn" type="button" data-copy="${esc(post)}" data-msg="Post copied">Copy post</button>
      <a class="btn" href="https://x.com/intent/post?text=${encodeURIComponent(post)}" target="_blank" rel="noopener">Open in X</a>
      <a class="btn" href="#tool-post">More variants</a></div></div>
${d.id==="courses"?`<div class="map"><h2>Reading map</h2><p style="color:var(--muted);margin:0 0 14px">Five stages, in the order that works. Tap a title to open it.</p>${READING_MAP.map((s,n)=>`<div class="st2"><span>0${n+1}</span><div><h3>${s[0]}</h3><p style="margin:0;color:var(--muted);font-size:15px">${s[1]}</p><div class="chips">${s[2].map(t=>{const it=d.items.find(i=>i.n===t);return it?`<a href="${esc(it.u)}" target="_blank" rel="noopener">${esc(t)}</a>`:"";}).join("")}</div></div></div>`).join("")}</div>`:""}
    <div class="tools" role="group" aria-label="Filters">
      ${kinds.map(k=>`<button class="chip" type="button" data-kind="${esc(k)}" aria-pressed="${filt.kind===k}">${esc(k)}<small>${k==="All"?d.items.length:d.items.filter(i=>i.k===k).length}</small></button>`).join("")}
      <span class="gap"></span>${tagsHere.map(t=>`<button class="chip" type="button" data-tag="${t}" aria-pressed="${filt.tag===t}">${TAGS[t]}</button>`).join("")}</div>
    <p class="count">${items.length} of ${d.items.length} / checked ${CHECKED}</p>${listHTML(items)}</div>`;
}
function block(b,gi,bi){
  const [t,a,c,e]=b;
  if(t==="p") return `<p>${a}</p>`;
  if(t==="h") return `<h2 id="h-${bi}">${esc(a)}</h2>`;
  if(t==="code") return `<div class="codebox"><pre>${esc(a)}</pre><button class="btn" type="button" data-copy="${esc(a)}" data-msg="Code copied">Copy</button></div>`;
  if(t==="note") return `<div class="note">${a}</div>`;
  if(t==="ol") return `<ol>${a.map(x=>`<li>${x}</li>`).join("")}</ol>`;
  if(t==="link") return `<a class="jump" href="${esc(c)}"${ext(c)}>${esc(a)}</a>`;
  if(t==="table") return `<div class="tw"><table><thead><tr>${a.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${c.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  return "";
}
function sideHTML(cur){
  const groups=[...new Set(GUIDES.map(g=>g.group))];
  return `<aside class="side">${groups.map(gr=>`<h4>${esc(gr)}</h4>${GUIDES.filter(g=>g.group===gr).map(g=>`<a href="#guide-${g.id}" ${cur===g.id?'aria-current="page"':""}>${esc(g.title)}</a>`).join("")}`).join("")}</aside>`;
}
function guidesIndex(){
  return `<div class="wrap"><div class="docs">${sideHTML()}<div class="prose"><p class="crumb"><a href="#home">${SITE}</a> / guides</p>
    <h1>Guides</h1><p class="lede" style="margin-bottom:24px">Written to be followed with a terminal open. Each one links to the rows it mentions.</p>
    <div class="gcards" style="grid-template-columns:repeat(2,minmax(0,1fr))">${GUIDES.map(g=>gcard("#guide-"+g.id,g.id,g.title,g.group+" / "+g.time,g.sum)).join("")}</div></div><div></div></div></div>`;
}
function guideView(g){
  const gi=GUIDES.indexOf(g), prev=GUIDES[gi-1], next=GUIDES[gi+1];
  const heads=g.body.map((b,i)=>b[0]==="h"?[i,b[1]]:null).filter(Boolean);
  return `<div class="wrap"><div class="docs">${sideHTML(g.id)}<article class="prose"><p class="crumb"><a href="#guides">guides</a> / ${g.id}</p>
    <h1>${esc(g.title)}</h1><p class="dmeta">${esc(g.time)} read / checked ${CHECKED}</p>
    ${g.body.map((b,i)=>block(b,gi,i)).join("")}
    <div class="pn">${prev?`<a class="btn" href="#guide-${prev.id}">Previous: ${esc(prev.title)}</a>`:"<span></span>"}${next?`<a class="btn go" href="#guide-${next.id}">Next: ${esc(next.title)}</a>`:""}</div></article>
    <nav class="toc" aria-label="On this page">${heads.length?`<h4>On this page</h4>${heads.map(h=>`<button type="button" data-jump="h-${h[0]}">${esc(h[1])}</button>`).join("")}`:""}</nav></div></div>`;
}
function pathsIndex(){
  return `<div class="wrap"><div class="pagehead"><p class="crumb"><a href="#home">${SITE}</a> / paths</p><h1 class="sm">Learning paths</h1>
    <p class="lede">Ordered checklists built only from free material. Tick steps as you go. Progress is kept in this browser.</p></div>
    <div class="cols" style="margin:32px 0 88px">${PATHS.map(p=>{const n=p.steps.filter((s,i)=>done.has(p.id+":"+i)).length;return `<a class="tile" href="#path-${p.id}"><span class="meta">${esc(p.weeks)} / ${n} of ${p.steps.length} done</span><h3>${esc(p.title)}</h3><p>${esc(p.who)}</p></a>`;}).join("")}</div></div>`;
}
function pathView(p){
  const n=p.steps.filter((s,i)=>done.has(p.id+":"+i)).length;
  return `<div class="wrap"><div class="pagehead"><p class="crumb"><a href="#paths">paths</a> / ${p.id}</p><h1 class="sm">${esc(p.title)}</h1>
    <p class="lede">${esc(p.who)}</p><p class="dmeta" style="margin:14px 0 0">${esc(p.weeks)} / ${n} of ${p.steps.length} steps done</p>
    <div class="meter"><i style="width:${Math.round(n/p.steps.length*100)}%"></i></div></div>
    <div class="steps">${p.steps.map((s,i)=>{const id=p.id+":"+i,on=done.has(id);return `<div class="step ${on?"done":""}">
      <input type="checkbox" id="st-${i}" data-step="${id}" ${on?"checked":""} aria-label="Mark step done">
      <label class="wk" for="st-${i}">${esc(s[0])}</label><div><b>${esc(s[1])}</b><span>${esc(s[2])}</span></div>
      ${s[3]?`<a class="btn" href="${esc(s[3])}"${ext(s[3])}>Open</a>`:"<span></span>"}</div>`;}).join("")}</div></div>`;
}
function toolsIndex(){
  return `<div class="wrap"><div class="pagehead"><p class="crumb"><a href="#home">${SITE}</a> / tools</p><h1 class="sm">Tools</h1><p class="lede">Small calculators that run in your browser. Nothing you type leaves the page.</p></div>
    <div class="gcards g4" style="margin:32px 0 88px">${TOOLS.map(t=>gcard("#"+t.id,t.id,t.t,"",t.d)).join("")}</div></div>`;
}
const toolHead=(id,lede)=>{const t=TOOLS.find(x=>x.id===id);return `<div class="pagehead"><p class="crumb"><a href="#tools">tools</a> / ${id.slice(5)}</p><h1 class="sm">${t.t}</h1><p class="lede">${lede}</p></div>`;};
const fld=(id,label,val,hint,attrs)=>`<div class="f"><label for="${id}">${label}</label><input id="${id}" type="number" value="${val}" ${attrs||'min="0" step="any"'}>${hint?`<small>${hint}</small>`:""}</div>`;
function toolVram(){
  return `<div class="wrap">${toolHead("tool-vram","A rough estimate of the memory a local model needs. Real use varies by runner and model design.")}
  <div class="tool"><div class="form">
    ${fld("v-p","Model size, billions of parameters",27,"The number in the model name, such as 8B or 27B.")}
    <div class="f"><label for="v-q">Quantization</label><select id="v-q"><option value="4.5">Q4, about 4.5 bits (usual choice)</option><option value="5.5">Q5, about 5.5 bits</option><option value="6.5">Q6, about 6.5 bits</option><option value="8.5">Q8, about 8.5 bits</option><option value="16">FP16, 16 bits (unquantized)</option></select></div>
    ${fld("v-c","Context length, thousands of tokens",32,"Coding agents want 32 or more.")}
    <a class="jump" href="#guide-local-model-vram">How this is calculated</a>
  </div><div class="out" id="v-out"></div></div></div>`;
}
function calcVram(){
  const p=+$("#v-p").value||0,q=+$("#v-q").value,c=+$("#v-c").value||0;
  const w=p*q/8, ctx=c*0.05*Math.sqrt(Math.max(p,1)/8), tot=w*1.1+ctx;
  $("#v-out").innerHTML=`<div class="lab">Estimated memory</div><div class="big">${tot.toFixed(1)} <small>GB</small></div>
   <p style="color:var(--muted);margin:10px 0 0;font-size:14.5px">Weights ${w.toFixed(1)} GB, overhead ${(w*0.1).toFixed(1)} GB, context ${ctx.toFixed(1)} GB.</p>
   <div class="fit">${[8,12,16,24,32,48,80].map(g=>{const ok=tot<=g;return `<div class="${ok?"":"no"}"><span>${g} GB</span><span class="tr"><i style="width:${Math.min(100,tot/g*100)}%"></i></span><span>${ok?"fits":"too big"}</span></div>`;}).join("")}</div>`;
}
function toolCost(){
  return `<div class="wrap">${toolHead("tool-cost","Enter your own usage and your provider's current prices. The defaults are example numbers, not quotes.")}
  <div class="tool"><div class="form">
    ${fld("c-sub","Subscription price per month, $",20)}
    <div class="f2">${fld("c-in","Input tokens per day, millions",1)}${fld("c-out","Output tokens per day, millions",0.1)}</div>
    <div class="f2">${fld("c-pin","API price per million input tokens, $",3)}${fld("c-pout","API price per million output tokens, $",15)}</div>
    ${fld("c-days","Days you use it per month",22,"",'min="1" max="31" step="1"')}
    <a class="jump" href="#openai">Or pay nothing: see free APIs</a>
  </div><div class="out" id="c-out"></div></div></div>`;
}
function calcCost(){
  const v=id=>+$("#"+id).value||0;
  const api=(v("c-in")*v("c-pin")+v("c-out")*v("c-pout"))*v("c-days"), sub=v("c-sub"), mx=Math.max(api,sub,0.01);
  const verdict=api<sub*0.9?"Paying per token is cheaper at this usage.":api>sub*1.1?"The flat plan is cheaper at this usage, if its limits cover you.":"About the same. Pick on limits, not price.";
  $("#c-out").innerHTML=`<div class="lab">API cost per month</div><div class="big">$${api.toFixed(0)}</div>
   <p style="margin:10px 0 0;font-weight:600">${verdict}</p>
   <div class="cmp"><div class="a"><div class="lb"><span>Pay per token</span><span>$${api.toFixed(2)}</span></div><div class="tr"><i style="width:${api/mx*100}%"></i></div></div>
   <div><div class="lb"><span>Subscription</span><span>$${sub.toFixed(2)}</span></div><div class="tr"><i style="width:${sub/mx*100}%"></i></div></div></div>
   <p style="color:var(--muted);margin:16px 0 0;font-size:14px">Subscriptions have usage limits that are not counted here. Agent sessions resend context, so real input tokens are often higher than you expect.</p>`;
}
function toolStack(){
  const q=(name,label,opts)=>`<div class="f"><label>${label}</label><div class="opts">${opts.map((o,i)=>`<label><input type="radio" name="${name}" value="${o[0]}" ${i===0?"checked":""}>${o[1]}</label>`).join("")}</div></div>`;
  return `<div class="wrap">${toolHead("tool-stack","Three questions. The answer is a starting point, built only from rows in the directory.")}
  <div class="tool"><div class="form">
    ${q("s-where","Where do you write code?",[["term","In the terminal"],["editor","In VS Code or JetBrains"]])}
    ${q("s-hw","What hardware do you have?",[["none","A laptop with no real GPU"],["mid","A GPU or Mac with 8 to 16 GB"],["big","A GPU or Mac with 24 GB or more"]])}
    ${q("s-priv","Can your code leave your machine?",[["yes","Yes, hosted models are fine"],["no","No, it must stay local"]])}
  </div><div class="out" id="s-out"></div></div></div>`;
}
function calcStack(){
  const g=n=>document.querySelector(`input[name="${n}"]:checked`).value, w=g("s-where"),h=g("s-hw"),p=g("s-priv");
  const agent=w==="term"?["OpenCode","https://opencode.ai","Aider is the alternative if you want every change committed to git."]:["Cline","https://cline.bot","Add Continue for autocomplete."];
  let model,runner;
  if(p==="no"&&h==="none"){ model=["A small open model on CPU","#opus","It will be slow and weak. For private code without a GPU, the realistic options are buying hardware or renting a GPU you control."]; runner=["Ollama","https://ollama.com","The simplest way to try."]; }
  else if(h==="none"){ model=["A free hosted API","#openai","Start with Google AI Studio or OpenRouter's free models, and add a second provider as fallback."]; runner=["No runner needed","#guide-free-api-fallback","Read the fallback guide instead."]; }
  else if(h==="mid"){ model=p==="no"?["A small Qwen or Devstral model at Q4","#opus","Good for autocomplete and single-file edits. Expect it to struggle on long tasks."]:["A small local model plus a free API","#opus","Local for autocomplete and private files, a free hosted model for harder tasks."]; runner=["Ollama","https://ollama.com","Raise the context length before you connect an agent."]; }
  else { model=["A mid-size Qwen model at Q4","#opus","The usual pick for a 24 GB card. Check a current ranking before you download."]; runner=["Ollama or llama.cpp","https://github.com/ggml-org/llama.cpp","llama.cpp gives more control over context and speed."]; }
  const row=(l,x)=>`<div><div class="lab">${l}</div><a href="${x[1]}"${ext(x[1])}>${x[0]}</a><p style="margin:4px 0 0;color:var(--muted);font-size:14.5px">${x[2]}</p></div>`;
  $("#s-out").innerHTML=`<div class="rec">${row("Agent",agent)}${row("Model",model)}${row("Runner",runner)}</div><div style="margin-top:18px"><a class="btn go" href="#guide-zero-dollar-agent">Follow the setup guide</a></div>`;
}
function toolPost(){
  return `<div class="wrap">${toolHead("tool-post","Pick a page and get short post variants. The page has to deliver what the post promises, or the format stops working.")}
  <div class="tool"><div class="form">
    <div class="f"><label for="p-dir">Page</label><select id="p-dir">${DIRS.map(d=>`<option value="${d.id}">/${d.id}: ${esc(d.title)}</option>`).join("")}</select></div>
    <div class="f"><label for="p-enemy">Paid product people know (optional)</label><input id="p-enemy" type="text" placeholder="for example: cursor"><small>Leave empty to use the page default.</small></div>
    <p style="color:var(--muted);font-size:14.5px;margin:0">Do not claim leaks or insider sources. Posts with invented claims get corrected in public.</p>
  </div><div class="out" id="p-out"></div></div></div>`;
}
function calcPost(){
  const d=DIRS.find(x=>x.id===$("#p-dir").value), e=$("#p-enemy").value.trim().toLowerCase(), url=`${SITE}/${d.id}`, n=d.items.length;
  const hook=e?`fu*ck ${e}`:d.post;
  const vs=[`${hook}\n\n${url}\n\nsave rn`,`${url}\n\nthank me later.`,`${hook}\n\n${n} free alternatives. one page.\n\n${url}\n\n$0. save rn`,`${d.title.toLowerCase()}.\n\n${url}\n\nbookmark it.`];
  $("#p-out").innerHTML=`<div class="lab">Variants</div>${vs.map(v=>`<div class="var"><pre>${esc(v)}</pre><button class="btn" type="button" data-copy="${esc(v)}" data-msg="Post copied">Copy</button></div>`).join("")}`;
}
function glossary(){
  return `<div class="wrap"><div class="pagehead"><p class="crumb"><a href="#home">${SITE}</a> / glossary</p><h1 class="sm">Glossary</h1><p class="lede">${GLOSSARY.length} terms you will meet in the directory and the guides, in plain words.</p></div>
    <div class="gl">${[...GLOSSARY].sort((a,b)=>a[0].localeCompare(b[0])).map(g=>`<div><h3>${esc(g[0])}</h3><p>${esc(g[1])}</p></div>`).join("")}</div></div>`;
}
function savedView(){
  const items=ALL.filter(i=>saved.has(key(i)));
  return `<div class="wrap"><div class="pagehead"><p class="crumb"><a href="#home">${SITE}</a> / saved</p><h1 class="sm">Saved <span class="num">(${items.length})</span></h1><p class="lede">Rows you saved in this browser.</p></div>
    <div style="height:24px"></div>${items.length?listHTML(items,true):`<p class="empty">Nothing saved yet. Open any row in the directory and press Save.</p>`}</div>`;
}
function searchView(q){
  const s=q.toLowerCase(), items=ALL.filter(i=>(i.n+" "+i.d+" "+i.k+" "+i.r).toLowerCase().includes(s));
  const gs=GUIDES.filter(g=>(g.title+" "+g.sum).toLowerCase().includes(s)), gl=GLOSSARY.filter(g=>(g[0]+" "+g[1]).toLowerCase().includes(s));
  return `<div class="wrap"><div class="pagehead"><p class="crumb">search</p><h1 class="sm">${items.length+gs.length+gl.length} results</h1><p class="lede">For “${esc(q)}” across the directory, guides and glossary.</p></div>
    ${gs.length?`<div class="grp"><h3>Guides</h3>${gs.map(g=>`<a class="tile" href="#guide-${g.id}" style="border-top:0;border-bottom:1px solid var(--line)"><h3>${esc(g.title)}</h3><p>${esc(g.sum)}</p></a>`).join("")}</div>`:""}
    ${gl.length?`<div class="grp"><h3>Glossary</h3>${gl.map(g=>`<div class="tile" style="border-top:0;border-bottom:1px solid var(--line)"><h3>${esc(g[0])}</h3><p>${esc(g[1])}</p></div>`).join("")}</div>`:""}
    <div class="grp"><h3>Directory</h3></div>${listHTML(items,true)}</div>`;
}
function adView(){
  return `<div class="wrap"><div class="pagehead"><p class="crumb"><a href="#home">${SITE}</a> / advertise</p><h1 class="sm">Three sponsor slots, one brand at a time</h1>
    <p class="lede">Booked by the month. A good fit: developer tools, model hosts, GPU clouds and AI products with a real free tier.</p></div>
    <div class="slots" style="margin:32px 0 20px"><div><h3>Top bar</h3><p>The line above the header on every page. One sentence and a link.</p></div>
    <div><h3>Header button</h3><p>A button next to Saved that stays in view on every visit.</p></div>
    <div><h3>First row</h3><p>A marked sponsor row at the top of every directory page.</p></div></div>
    <p style="color:var(--muted);margin:0 0 88px;max-width:70ch">Sponsored rows are always labelled. Traffic numbers go on this page once the site has real analytics. Until then it quotes none.</p></div>`;
}
function aboutView(){
  return `<div class="wrap"><div class="docs" style="grid-template-columns:minmax(0,1fr)"><article class="prose"><p class="crumb"><a href="#home">${SITE}</a> / about</p><h1>How rows are checked</h1>
    <p>${SITE} is an independent directory. It is not affiliated with any company or project it links to. Product names are used to say what a row stands in for.</p>
    <h2>What gets a row</h2><ol><li>It is free to use, has a real free tier, or is open source.</li><li>It does a job people currently pay for.</li><li>It is legal. No cracked software, no shared accounts, no paid course material reposted without permission.</li></ol>
    <h2>What every row says</h2><p>What it is, what it stands in for, and the catch. If a limit or a license is unclear, the row says to read the project page. The directory does not publish star counts or exact free limits, because both go stale within weeks.</p>
    <h2>What it does not claim</h2><p>A free tool that stands in for a paid one is not always as good. Where there is a gap, the row says so.</p>
    <p class="dmeta">Rows last checked ${CHECKED}.</p></article></div></div>`;
}

/* ---------- router ---------- */
const KNOWN=new Set([...DIRS.map(d=>d.id),...GUIDES.map(g=>"guide-"+g.id),...PATHS.map(p=>"path-"+p.id),...TOOLS.map(t=>t.id),"home","all","guides","paths","tools","glossary","advertise","about","saved"]);
const seg0=location.pathname.replace(/^\/+|\/+$/g,"");
/* Path mode: real URLs such as /tools when the site is served from a domain root. Hash mode is the fallback for file:// and embeds. */
const PATHMODE=/^https?:$/.test(location.protocol)&&(seg0===""||KNOWN.has(seg0)||seg0 in ALIASES);
const cur=()=>PATHMODE?(location.pathname.replace(/^\/+|\/+$/g,"")||"home"):(location.hash||"#home").slice(1);
const urlFor=id=>PATHMODE?(id==="home"?"/":"/"+id):"#"+id;
function nav(){ filt={kind:"All",tag:null}; openId=null; $("#q").value=""; render(); scrollTo(0,0); }
function render(){
  const q=$("#q").value.trim(), h=cur();
  const d=DIRS.find(x=>x.id===h), g=h.startsWith("guide-")&&GUIDES.find(x=>"guide-"+x.id===h), p=h.startsWith("path-")&&PATHS.find(x=>"path-"+x.id===h);
  const V={all:directory,guides:guidesIndex,paths:pathsIndex,tools:toolsIndex,"tool-vram":toolVram,"tool-cost":toolCost,"tool-stack":toolStack,"tool-post":toolPost,glossary,saved:savedView,advertise:adView,about:aboutView};
  $("#view").innerHTML = q?searchView(q):d?dirView(d):g?guideView(g):p?pathView(p):V[h]?V[h]():home();
  if($("#track")) setStage(STG.i);
  if(!q){ ({"tool-vram":calcVram,"tool-cost":calcCost,"tool-stack":calcStack,"tool-post":calcPost}[h]||(()=>{}))(); }
  const sec=d?(NAV.some(n=>n[0]===d.id)?d.id:"all"):g||h==="guides"?"guides":h.startsWith("tool")?"tools":h;
  $("#nav").innerHTML=NAV.map(n=>`<a href="#${n[0]}" ${sec===n[0]&&!q?'aria-current="page"':""}>${n[1]}</a>`).join("");
  $("#saved-link").textContent="Saved "+saved.size;
  if(PATHMODE) document.querySelectorAll('a[href^="#"]').forEach(a=>a.setAttribute("href",urlFor(a.getAttribute("href").slice(1)||"home")));
}
$("#view").addEventListener("click",e=>{
  const b=e.target.closest("[data-open],[data-copy],[data-save],[data-kind],[data-tag],[data-jump],[data-st],[data-nav],[data-detail]"); if(!b) return;
  if(b.dataset.st!==undefined) return setStage(+b.dataset.st);
  if(b.dataset.nav!==undefined) return setStage(STG.i+(+b.dataset.nav));
  if(b.dataset.detail!==undefined){ const id=b.dataset.detail, dir=id.split("/")[0]; openId=id; filt={kind:"All",tag:null};
    if(cur()!==dir){ history.replaceState(null,"",urlFor(dir)); }
    render(); const r=document.querySelector(`[data-open="${CSS.escape(id)}"]`); if(r) r.scrollIntoView({block:"center"}); return; }
  if(b.dataset.copy!==undefined) return copy(b.dataset.copy,b.dataset.msg);
  if(b.dataset.jump!==undefined){ const el=document.getElementById(b.dataset.jump); if(el) el.scrollIntoView(); return; }
  if(b.dataset.open!==undefined) openId=openId===b.dataset.open?null:b.dataset.open;
  else if(b.dataset.save!==undefined){ const id=b.dataset.save; saved.has(id)?saved.delete(id):saved.add(id); store.set("saved",[...saved]); toast(saved.has(id)?"Saved":"Removed"); }
  else if(b.dataset.kind!==undefined) filt.kind=b.dataset.kind;
  else if(b.dataset.tag!==undefined) filt.tag=filt.tag===b.dataset.tag?null:b.dataset.tag;
  const y=scrollY; render(); scrollTo(0,y);
});
$("#view").addEventListener("change",e=>{
  const s=e.target.closest("[data-step]");
  if(s){ s.checked?done.add(s.dataset.step):done.delete(s.dataset.step); store.set("done",[...done]); const y=scrollY; render(); scrollTo(0,y); }
});
$("#view").addEventListener("input",e=>{
  const id=e.target.id||"", n=e.target.name||"";
  if(id.startsWith("v-")) calcVram(); else if(id.startsWith("c-")) calcCost(); else if(n.startsWith("s-")) calcStack(); else if(id.startsWith("p-")) calcPost();
});
$("#q").addEventListener("input",()=>{ openId=null; render(); });
addEventListener("hashchange",()=>{ if(!PATHMODE) nav(); });
addEventListener("popstate",()=>{ if(PATHMODE) nav(); });
document.addEventListener("click",e=>{ if(!PATHMODE||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
  const a=e.target.closest&&e.target.closest("a[href]"); if(!a||a.target||a.origin!==location.origin) return;
  const id=a.pathname.replace(/^\/+|\/+$/g,"")||"home"; if(!KNOWN.has(id)) return;
  e.preventDefault(); if(a.pathname!==location.pathname) history.pushState(null,"",a.pathname); nav(); });

/* renamed pages keep working: /directory opens /all and so on */
(function(){ const c=cur(); if(c in ALIASES){ try{ history.replaceState(null,"",urlFor(ALIASES[c])); }catch(e){ location.hash=ALIASES[c]; } } })();
/* old links such as nopay.dev/#tools move to nopay.dev/tools */
if(PATHMODE&&location.hash.length>1){ const hh=location.hash.slice(1), t=ALIASES[hh]||hh; if(KNOWN.has(t)){ try{ history.replaceState(null,"",urlFor(t)); }catch(e){} } }
const [bn,...bt]=SITE.split(".");
document.querySelectorAll("#brand,#brand2").forEach(b=>b.innerHTML=esc(bn)+(bt.length?`<i>.${esc(bt.join("."))}</i>`:""));
$("#legal").textContent=`${SITE} is an independent directory. It is not affiliated with or endorsed by Anthropic, OpenAI, Google or any project linked here. Product names belong to their owners. Rows checked ${CHECKED}. Free tiers, licenses and model lists change, so read the project page before you rely on a row.`;
render();
