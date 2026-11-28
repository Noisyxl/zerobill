/* nopay illustrations: every card and book cover is drawn in code and varies per row. */
const CLOTH=[["#8f2d2a","#fff6e8","#e2b659"],["#1f3a5f","#f4f1ea","#8fbbe0"],["#254d3c","#f6f1e4","#cfdc8f"],["#c08a2b","#1b1509","#7c2622"],["#efe6d5","#1b1509","#d9622b"],["#2b2824","#f5efe6","#e07a43"],["#5b3a6b","#fbf1f6","#e8b6cd"],["#1d6b72","#f2fbf8","#f1d58c"],["#b5482a","#fff6e8","#f6dcb4"],["#dcd3c2","#1b1509","#1f3a5f"],["#3d4a2a","#f6f1e4","#e3c46b"],["#7a1f3d","#fff1f1","#f0b8a0"],["#243447","#eef4fa","#ffb86b"],["#e9dcc0","#1b1509","#2f6d5a"]];
const hsh=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h;};
const cloth=i=>CLOTH[hsh(i.n)%CLOTH.length];
const E=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const r=(x,y,w,h,f,rx=2,o=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${o}"/>`;
const tx=(x,y,s,f,t,o=1,w=400,a="start")=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" opacity="${o}" font-weight="${w}" text-anchor="${a}" class="m">${E(t)}</text>`;
const slug=i=>i.n.toLowerCase().replace(/[^a-z0-9.]+/g,"-").replace(/^-|-$/g,"");
const THEMES=[["#1b1815","#f5efe6","#7fd3a0"],["#14213a","#e8f0fb","#8fe0c0"],["#fffdf8","#17130e","#2c7a4d"],["#0f1f17","#c9f2d6","#f1d58c"],["#231a2e","#f3e9fb","#f0b8a0"]];
const RUNS=[["plan   3 steps","read   src/auth.ts","edit   +42 -7","run    pytest -q","18 passed"],["scan   214 files","grep   TODO","patch  api/routes.py","git    commit -m fix","committed a1f3c9"],["ask    which test fails?","read   tests/test_io.py","edit   +9 -3","run    npm test","42 passed"],["map    repo, 31 symbols","diff   src/cache.rs","apply  2 hunks","run    cargo check","build ok"],["tool   mcp:filesystem","read   README.md","write  docs/setup.md","lint   clean","done in 38s"],["spawn  3 sub-agents","merge  results","edit   +120 -64","run    make test","all green"]];

const A={
 term(i,x,p){const T=THEMES[x%THEMES.length],[bg,fg,ok]=T,L=RUNS[(x>>>4)%RUNS.length];
  return {bg,fg,svg:r(0,0,200,22,fg,0,.07)+[0,1,2].map(n=>`<circle cx="${14+n*12}" cy="11" r="3.6" fill="${n===0?p[0]==="#efe6d5"?"#d9622b":p[2]:fg}" opacity="${n?0.28:0.9}"/>`).join("")+tx(100,14.5,8,fg,"~/project",.5,400,"middle")
   +tx(12,42,10,"var(--accent)","$",1,600)+tx(24,42,10,fg,slug(i),1,600)
   +L.slice(0,4).map((l,n)=>tx(12,60+n*15,8.6,fg,l,.58)).join("")+tx(12,122,9,ok,"✓ "+L[4],1,600)+r(12,131,6,11,fg,1,.75)};},
 editor(i,x,p){const dark=x%3!==0,bg=dark?"#1d1f27":"#fffdf8",fg=dark?"#e9ecf5":"#17130e",W=[46,70,34,82,58,40,76,52];
  let s=r(0,0,200,20,fg,0,.07)+r(8,5,54,15,bg,3)+tx(14,15.5,7.5,fg,["app.py","main.ts","lib.rs","index.js"][x%4],.85)+r(66,6,40,12,fg,3,.08)+r(0,20,42,130,fg,0,.045);
  for(let n=0;n<7;n++) s+=r(8+(n%3?6:0),30+n*13,[24,18,22,14,26,16,20][(n+x)%7],4,fg,2,n===(x%7)?0.7:0.22);
  for(let n=0;n<8;n++){const y=30+n*13,w=W[(n+x)%8],add=n===3||n===4,del=n===5;
   if(add) s+=r(46,y-4,154,12,"#2c9a5c",0,.18); if(del) s+=r(46,y-4,154,12,"#d9482b",0,.16);
   s+=tx(50,y+4,6.5,fg,String(n+11),.35)+r(64+(n%4===1?10:0)+(n%4===2?20:0),y,w*.38,4,n%3===0?"var(--accent)":p[2]==="#1f3a5f"?"#5b8fd0":fg,2,n%3===0?0.95:0.55)+r(64+w*.38+6+(n%4===1?10:0)+(n%4===2?20:0),y,w*.6,4,fg,2,.3);}
  return {bg,fg,svg:s};},
 ghost(i,x,p){const bg="#1d1f27",fg="#e9ecf5";let s=r(0,0,200,20,fg,0,.07)+tx(12,14,7.5,fg,"completion.py",.7);
  for(let n=0;n<4;n++) s+=tx(12,40+n*15,6.5,fg,String(n+1),.35)+r(26+(n%2)*12,36+n*15,[70,96,54,80][n],4.5,fg,2,.5);
  s+=tx(12,100,6.5,fg,"5",.35)+r(38,96,44,4.5,"var(--accent)",2)+r(86,96,78,4.5,fg,2,.22)+r(38,109,96,4.5,fg,2,.22)+r(84,91,1.5,14,fg,0)+r(142,118,34,16,fg,4,.14)+tx(159,129.5,8,fg,"tab",.9,600,"middle");
  return {bg,fg,svg:s};},
 chat(i,x,p){const v=x%3,bg="#fffdf8",fg="#17130e",ac=p[0]==="#efe6d5"||p[0]==="#dcd3c2"||p[0]==="#e9dcc0"?p[2]:p[0];
  let s="";if(v===2){s+=r(100,0,.8,150,fg,0,.15)+tx(50,16,7.5,fg,"model A",.55,600,"middle")+tx(150,16,7.5,fg,"model B",.55,600,"middle");
    [0,1].forEach(c=>{const o=c*100;s+=r(o+10,26,64,16,fg,8,.09)+r(o+26,48,64,22,c?ac:fg,8,c?1:.82)+r(o+10,76,72,30,fg,8,.09)+r(o+18,84,48,3.5,fg,2,.3)+r(o+18,92,36,3.5,fg,2,.3);});
    s+=r(60,120,80,18,fg,9,.08)+tx(100,132,7.5,fg,"which is better?",.7,400,"middle");}
  else{const w=[86,112,70,124][x%4];s+=r(12,14,w,20,fg,10,.09)+r(22,21,w-22,4,fg,2,.3)+r(188-w-8,42,w+8,26,ac,12)+r(196-w-4,50,w-20,4,"#fff",2,.85)+r(196-w-4,58,w-46,4,"#fff",2,.6)
    +r(12,76,128,v?40:30,fg,10,.09)+r(22,85,100,4,fg,2,.3)+r(22,94,84,4,fg,2,.3)+(v?r(22,103,60,4,fg,2,.3):"")
    +(v?r(12,122,58,14,ac,7,.16)+tx(41,132,7,fg,"used: search",.75,400,"middle"):`<circle cx="24" cy="120" r="3" fill="${fg}" opacity=".5"/><circle cx="34" cy="120" r="3" fill="${fg}" opacity=".35"/><circle cx="44" cy="120" r="3" fill="${fg}" opacity=".2"/>`)
    +r(12,134-(v?-8:0),176,0,fg);}
  return {bg,fg,svg:s};},
 browser(i,x,p){const bg="#fffdf8",fg="#17130e",ac=p[0].startsWith("#e")||p[0]==="#dcd3c2"?p[2]:p[0],v=x%2;
  let s=r(0,0,200,24,fg,0,.06)+[0,1,2].map(n=>`<circle cx="${13+n*11}" cy="12" r="3.3" fill="${fg}" opacity=".25"/>`).join("")+r(50,5,136,14,"#fff",7)+r(50,5,136,14,fg,7,.06)+tx(60,15.5,7.5,fg,(i.u||"").replace(/^https?:\/\/(www\.)?/,"").split("/")[0].slice(0,22),.6);
  if(v) s+=r(30,44,140,22,fg,11,.07)+`<circle cx="46" cy="55" r="5" fill="none" stroke="${ac}" stroke-width="2"/><line x1="50" y1="59" x2="54" y2="63" stroke="${ac}" stroke-width="2"/>`+r(60,52,70,5,fg,2,.3)+[0,1,2].map(n=>r(30,78+n*20,8,8,ac,2,.9-n*.25)+r(44,78+n*20,[110,84,96][n],4,fg,2,.5)+r(44,86+n*20,[70,100,60][n],3,fg,2,.22)).join("");
  else s+=r(12,34,84,52,ac,6)+r(20,44,44,6,"#fff",2,.9)+r(20,56,60,4,"#fff",2,.6)+r(20,70,30,9,"#fff",4,.95)+r(104,34,84,24,fg,6,.08)+r(104,62,84,24,fg,6,.08)+r(12,94,56,44,fg,6,.08)+r(72,94,56,44,fg,6,.08)+r(132,94,56,44,fg,6,.08)+`<path d="M150 104l14 24-7-2-4 8-4-2 4-8-6-3z" fill="${fg}"/>`;
  return {bg,fg,svg:s};},
 readme(i,x,p){const bg="#fffdf8",fg="#17130e";let s=tx(14,22,8,fg,"README.md",.5)+r(14,32,[92,116,74][x%3],9,fg,2)+[["#2c7a4d",34],["#1f5fe0",44],[p[0].startsWith("#e")||p[0]==="#dcd3c2"?"#d9622b":p[0],38]].reduce((a,b,n)=>{a.s+=r(a.x,50,b[1],11,b[0],3)+r(a.x+5,54,b[1]-10,3,"#fff",1.5,.85);a.x+=b[1]+5;return a;},{s:"",x:14}).s;
  s+=[150,120,138].map((w,n)=>r(14,72+n*9,w-(x>>>n)%24,4,fg,2,.24)).join("")+r(14,102,172,36,fg,5,.07)+tx(22,117,8,"var(--accent)","$",1,600)+tx(32,117,8,fg,["npm install","pip install","cargo add","git clone"][x%4]+" …",.75)+r(22,125,70,3.5,fg,2,.25);
  return {bg,fg,svg:s};},
 skill(i,x,p){const bg="#fbf6ec",fg="#17130e";let s=`<path d="M14 26h60l8 9h104v101H14z" fill="${p[0]}" opacity=".18"/>`+r(22,26,164,112,"#fffdf8",4)+r(22,26,164,112,fg,4,.06)+tx(30,42,8,fg,"SKILL.md",.5)
   +tx(30,58,8,fg,"---",.4)+tx(30,70,8,"var(--accent)","name:",1,600)+tx(62,70,8,fg,slug(i).slice(0,20),.8)+tx(30,82,8,"var(--accent)","description:",1,600)+r(96,77,[70,56,80][x%3],4,fg,2,.3)+tx(30,94,8,fg,"---",.4)
   +[0,1,2].map(n=>`<circle cx="33" cy="${106+n*10}" r="1.8" fill="${fg}" opacity=".6"/>`+r(40,104+n*10,[112,92,126][(n+x)%3],3.6,fg,2,.28)).join("");
  return {bg,fg,svg:s};},
 json(i,x,p){const bg="#1b1815",fg="#f5efe6",k=p[2];const L=[[0,"{",fg],[1,'"mcpServers": {',k],[2,'"'+slug(i).split("-")[0].slice(0,12)+'": {',"var(--accent)"],[3,'"command": "npx",',fg],[3,'"args": ["-y", "…"]',fg],[2,"}",fg],[1,"}",fg],[0,"}",fg]];
  return {bg,fg,svg:r(0,0,200,20,fg,0,.07)+tx(12,14,7.5,fg,"mcp.json",.6)+L.map((l,n)=>tx(6,36+n*13.4,6.5,fg,String(n+1),.3)+tx(22+l[0]*11,36+n*13.4,8.4,l[2],l[1],l[2]===fg?.8:1)).join("")};},
 notebook(i,x,p){const bg="#fffdf8",fg="#17130e",ac=p[0].startsWith("#e")||p[0]==="#dcd3c2"?p[2]:p[0];let s=tx(8,24,7,ac,"In [1]:",1,600)+r(42,12,146,34,fg,4,.07)+r(50,20,[80,60,96][x%3],4,fg,2,.5)+r(50,29,[110,90,70][x%3],4,fg,2,.3)+r(50,38,48,4,"var(--accent)",2,.9)+tx(8,66,7,fg,"Out[1]:",.5,600);
  const H=[0,1,2,3,4,5,6].map(n=>18+((x>>>(n*3))%44));s+=H.map((h,n)=>r(48+n*19,134-h,13,h,n===H.indexOf(Math.max(...H))?"var(--accent)":ac,2,n===H.indexOf(Math.max(...H))?1:.75)).join("")+r(42,134,146,1,fg,0,.35)+r(42,58,1,76,fg,0,.35);
  return {bg,fg,svg:s};},
 graph(i,x,p){const bg="#f6f1e7",fg="#17130e",ac=p[0].startsWith("#e")||p[0]==="#dcd3c2"?p[2]:p[0];const N=[[36,40],[100,24+(x%18)],[164,44],[60,104-(x>>>3)%16],[140,108],[100,70]];const Ed=[[0,5],[1,5],[2,5],[3,5],[4,5],[0,3],[2,4],[0,1]].filter((e,n)=>n<5||((x>>>n)&1));
  return {bg,fg,svg:Ed.map(e=>`<line x1="${N[e[0]][0]}" y1="${N[e[0]][1]}" x2="${N[e[1]][0]}" y2="${N[e[1]][1]}" stroke="${fg}" stroke-width="1.4" opacity=".35" stroke-dasharray="${e[1]===5?"":"3 3"}"/>`).join("")
   +N.map((n,k)=>k===5?`<circle cx="${n[0]}" cy="${n[1]}" r="17" fill="var(--accent)"/><circle cx="${n[0]}" cy="${n[1]}" r="22" fill="none" stroke="var(--accent)" opacity=".35"/>`+tx(n[0],n[1]+3,7.5,"#fff","agent",1,600,"middle"):r(n[0]-21,n[1]-10,42,20,"#fffdf8",6)+r(n[0]-21,n[1]-10,42,20,k%2?ac:fg,6,k%2?.9:.1)+tx(n[0],n[1]+3,7,k%2?"#fff":fg,["tool","memory","search","code","plan"][k],.9,600,"middle")).join("")};},
 flow(i,x,p){const bg="#fffdf8",fg="#17130e",ac=p[0].startsWith("#e")||p[0]==="#dcd3c2"?p[2]:p[0],L=[["spec","plan","build"],["trigger","model","send"],["read","think","act"]][x%3];
  let s=`<defs><pattern id="g${x%997}" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="${fg}" opacity=".18"/></pattern></defs><rect width="200" height="150" fill="url(#g${x%997})"/>`;
  [[14,26],[76,62],[138,98]].forEach((b,n)=>{s+=r(b[0]+2,b[1]+3,50,30,fg,7,.12)+r(b[0],b[1],50,30,n===1?ac:"#fffdf8",7)+`<rect x="${b[0]}" y="${b[1]}" width="50" height="30" rx="7" fill="none" stroke="${fg}" stroke-opacity=".25"/>`+tx(b[0]+25,b[1]+19,8,n===1?"#fff":fg,L[n],1,600,"middle");
   if(n<2) s+=`<path d="M${b[0]+50} ${b[1]+15}h14q8 0 8 8v${n?10:12}" fill="none" stroke="${fg}" stroke-width="1.5" opacity=".5"/><path d="M${b[0]+68} ${b[1]+34}l4 5 4-5z" fill="${fg}" opacity=".6"/>`;});
  return {bg,fg,svg:s};},
 list(i,x,p){const bg="#fffdf8",fg="#17130e";return {bg,fg,svg:tx(14,22,8,fg,"awesome-list.md",.5)+r(14,30,84,8,fg,2)+[0,1,2,3,4,5].map(n=>{const on=(x>>>n)&1||n<2;return `<rect x="14" y="${48+n*15}" width="9" height="9" rx="2.5" fill="${on?"var(--accent)":"none"}" stroke="${on?"var(--accent)":fg}" stroke-opacity="${on?1:.4}"/>`+(on?`<path d="M16 ${52.5+n*15}l2.2 2.4 3.6-4.4" fill="none" stroke="#fff" stroke-width="1.4"/>`:"")+r(30,50+n*15,[88,120,70,104,58,96][(n+x)%6],4.2,fg,2,on?.55:.25)+r(124+((n*x)%40),50+n*15,22,4.2,"#1f5fe0",2,.45);}).join("")};},
 chip(i,x,p){const bg="#f6f1e7",fg="#17130e",D=["#1b1815","#14213a","#2a1f3a","#12281f","#3a1f1c"][x%5],np=6+x%4,sz=74+(x>>>3)%14,o=(200-sz)/2,t=(134-sz)/2;let s=`<defs><pattern id="c${x%997}" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 6h12M6 0v12" stroke="${fg}" stroke-width=".5" opacity=".1"/></pattern></defs><rect width="200" height="150" fill="url(#c${x%997})"/>`;
  s+=`<path d="M0 ${t+20}h${o-16}M200 ${t+sz-20}h-${o-16}M${o+20} 0v${t-16}M${o+sz-20} 150v-${150-t-sz-16}" stroke="var(--accent)" stroke-width="1.5" opacity=".5" fill="none"/>`;
  for(let n=0;n<np;n++){const q=8+n*(sz-16)/(np-1)-2.5;s+=r(o+q,t-12,5,12,"#c9a24a",1)+r(o+q,t+sz,5,12,"#c9a24a",1)+r(o-12,t+q,12,5,"#c9a24a",1)+r(o+sz,t+q,12,5,"#c9a24a",1);}
  s+=r(o+2,t+4,sz,sz,fg,10,.18)+r(o,t,sz,sz,D,10)+r(o+8,t+8,sz-16,sz-16,"#fff",6,.06)+`<circle cx="${o+11}" cy="${t+11}" r="2.5" fill="#c9a24a"/>`+`<text x="100" y="${t+sz/2+9}" font-size="${sz*.36}" fill="#f5efe6" text-anchor="middle" class="s">${E(i.n.replace(/[^A-Za-z0-9]/g,"").slice(0,2))}</text>`+tx(100,t+sz-10,6,"#f5efe6","open weights",.5,400,"middle");
  return {bg,fg,svg:s};},
 rack(i,x,p){const bg="#eef0f2",fg="#17130e";let s=r(24,14,152,122,"#23262d",8)+r(24,14,152,122,"#fff",8,.03);
  [0,1,2].forEach(n=>{const y=24+n*36;s+=r(34,y,132,28,"#33373f",4)+[0,1,2,3,4,5,6,7].map(k=>r(42+k*8,y+7,4,14,"#000",1,.45)).join("")+`<circle cx="118" cy="${y+14}" r="3" fill="${((x>>>n)&1)?"#7fd3a0":"var(--accent)"}"/><circle cx="130" cy="${y+14}" r="3" fill="#7fd3a0" opacity="${.4+((x>>>(n+2))%3)*.3}"/>`+r(142,y+9,18,10,"#000",2,.4)+r(144,y+11,(4+(x>>>(n*2))%11),6,"#7fd3a0",1,.9);});
  return {bg,fg,svg:s+tx(100,146,6.5,fg,"localhost:"+(8000+x%3000),.5,400,"middle")};},
 stack(i,x,p){const bg="#f6f1e7",fg="#17130e",Q=["Q8","Q6","Q5","Q4"],C=[p[0],"#1f3a5f","#254d3c","#b5482a"];let s="";
  Q.forEach((q,n)=>{const w=150-n*26,y=104-n*27,xx=(200-w)/2;s+=`<path d="M${xx} ${y+10}l14-10h${w-14}l-14 10z" fill="${C[n]}" opacity=".7"/>`+r(xx,y+10,w-14,20,C[n],2)+`<path d="M${xx+w-14} ${y+10}l14-10v20l-14 10z" fill="#000" opacity=".28"/>`+`<path d="M${xx+w-14} ${y+10}l14-10v20l-14 10z" fill="${C[n]}" opacity=".6"/>`+tx(xx+8,y+24,8,"#fff",q+" .gguf",.95,600);});
  return {bg,fg,svg:s};},
 key(i,x,p){const dark=!(p[0].startsWith("#e")||p[0]==="#dcd3c2"),fg=dark?"#fff":"#17130e";
  return {bg:p[0],fg,svg:`<defs><linearGradient id="k${x%997}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p[2]}" stop-opacity=".0"/><stop offset="1" stop-color="${p[2]}" stop-opacity=".55"/></linearGradient></defs><rect width="200" height="150" fill="url(#k${x%997})"/>`
   +[0,1,2,3,4].map(n=>`<circle cx="${170-(x%20)}" cy="${20+(x>>>4)%20}" r="${24+n*20}" fill="none" stroke="${fg}" opacity="${.16-n*.025}"/>`).join("")
   +r(16,22,30,23,"#d9b45a",5)+`<path d="M16 30h10v8H16M46 30H36v8h10M31 22v23" stroke="#8a6a1f" stroke-width="1" fill="none"/>`
   +tx(16,74,10.5,fg,"sk-"+"•••• •••• "+(x%65536).toString(16).padStart(4,"0"),.95,600)+tx(16,92,7,fg,"rate limit applies",.6)
   +r(16,108,58,17,fg,8.5,.16)+tx(45,119.5,7.5,fg,i.t&&i.t.includes("free")?"FREE TIER":"CREDITS",1,600,"middle")+tx(184,119.5,7.5,fg,"$0",.9,600,"end")};},
 route(i,x,p){const bg="#fffdf8",fg="#17130e",n=3+x%2,ac=p[0].startsWith("#e")||p[0]==="#dcd3c2"?p[2]:p[0];let s=r(10,62,48,26,fg,7)+tx(34,78.5,7.5,"#fff","your app",1,600,"middle")+`<circle cx="92" cy="75" r="11" fill="var(--accent)"/><path d="M87 75h10M93 71l4 4-4 4" stroke="#fff" stroke-width="1.6" fill="none"/><path d="M58 75h23" stroke="${fg}" stroke-width="1.5" opacity=".5"/>`;
  for(let k=0;k<n;k++){const y=24+k*(102/(n-1)),live=k!==(x>>>2)%n;s+=`<path d="M103 75C124 75 118 ${y} 140 ${y}" fill="none" stroke="${live?ac:fg}" stroke-width="1.5" opacity="${live?.9:.3}" stroke-dasharray="${live?"":"3 3"}"/>`+r(140,y-9,48,18,live?ac:fg,5,live?1:.12)+tx(164,y+3,7,live?"#fff":fg,live?"model "+"ABCD"[k]:"429",.95,600,"middle");}
  return {bg,fg,svg:s};},
 gpu(i,x,p){const bg="#eef0f2",fg="#17130e",B=["#23262d","#2c3440","#3a2f2a"][x%3];let s=r(14,104,10,34,"#9aa1ab",1)+r(20,40,168,72,B,8)+r(20,40,168,72,"#fff",8,.04)+r(28,112,96,10,"#c9a24a",1)+[0,1,2,3,4,5,6,7,8,9,10].map(n=>r(31+n*8,113,3,8,"#8a6a1f",0)).join("");
  [66,142].forEach((cx,m)=>{s+=`<circle cx="${cx}" cy="76" r="28" fill="#111"/><circle cx="${cx}" cy="76" r="28" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".8"/>`+[0,1,2,3,4,5,6].map(k=>`<path d="M${cx} 76q10-16 22-12-4 12-22 12z" fill="#555c68" transform="rotate(${k*51.4+(x%40)+m*20} ${cx} 76)"/>`).join("")+`<circle cx="${cx}" cy="76" r="7" fill="${B}"/><circle cx="${cx}" cy="76" r="2.5" fill="var(--accent)"/>`;});
  return {bg,fg,svg:s+tx(104,34,7,fg,(8+(x%4)*8)+" GB VRAM  /  $"+(x%2?"0":"0.2")+" per hour",.55,400,"middle")};},
 picture(i,x,p){const v=x%4,bg="#fffdf8",fg="#17130e",[c,t,c2]=p;let a=`<clipPath id="p${x%997}"><rect x="12" y="12" width="176" height="126" rx="4"/></clipPath><g clip-path="url(#p${x%997})">`+r(12,12,176,126,c,0);
  if(v===0) a+=`<circle cx="${130+(x>>>3)%30}" cy="46" r="20" fill="${c2}"/><path d="M12 138l40-62 26 34 28-48 40 50 42-34v60z" fill="${t}" opacity=".85"/><path d="M12 138l52-36 34 22 40-30 50 44z" fill="${c2}" opacity=".7"/>`;
  else if(v===1) a+=[5,4,3,2,1].map(n=>`<circle cx="${100+(x%30)-15}" cy="76" r="${n*17}" fill="${n%2?c2:t}" opacity="${n%2?.9:.8}"/>`).join("");
  else if(v===2){for(let n=0;n<28;n++){const q=(x>>>(n%20))+n*7;a+=r(12+(n%7)*25.2,12+Math.floor(n/7)*31.5,25.2,31.5,[c,c2,t,c2][q%4],0,q%3?.95:.6);}}
  else a+=[0,1,2,3,4].map(n=>`<path d="M12 ${44+n*20}q22-${14+(x>>>n)%10} 44 0t44 0 44 0 44 0v100H12z" fill="${n%2?c2:t}" opacity="${.35+n*.14}"/>`).join("");
  return {bg,fg,svg:a+"</g>"+`<rect x="12" y="12" width="176" height="126" rx="4" fill="none" stroke="${fg}" stroke-opacity=".2"/><rect x="5" y="5" width="190" height="140" rx="7" fill="none" stroke="${fg}" stroke-opacity=".12"/>`};},
 spec(i,x,p){const bg="#fffdf8",fg="#17130e";return {bg,fg,svg:`<text x="150" y="112" font-size="120" fill="var(--accent)" opacity=".16" text-anchor="middle" class="s">§</text>`+tx(14,24,8,fg,"AGENTS.md",.5)+r(14,34,70,9,fg,2)+["## Commands","## Layout","## Rules"].map((h,n)=>tx(14,62+n*28,8.5,"var(--accent)",h,1,600)+r(14,68+n*28,[120,98,132][n],4,fg,2,.26)+r(14,76+n*28,[84,110,72][n],4,fg,2,.18)).join("")};}
};
const KIND={"Terminal agent":"term","Editor extension":"editor","Editor":"editor","Completion server":"ghost","Desktop agent":"chat","Autonomous agent":"browser","Router":"route","Inference":"key","List":"list","Model family":"chip","Model files":"stack","Runner":"rack","Chat UI":"chat","Framework":"graph","Builder":"flow","Skills":"skill","Reference":"readme","Cookbook":"notebook","MCP":"json","Workflow":"flow","Standard":"spec","Free notebook":"notebook","Free hosting":"browser","Credits":"key","Free dev box":"editor","Free server":"rack","Cheap rental":"gpu","Chat app":"chat","Playground":"editor","Search":"browser","Compare":"chat"};
function artFor(i,force){const x=hsh(i.n),p=cloth(i),k=force||(i.dir&&i.dir.id==="midjourney"?"picture":KIND[i.k]||"readme");const a=A[k](i,x,p);
  return {...a,html:`<svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${a.svg}</svg>`};}

/* ---------- book covers ---------- */
function coverPattern(v,x,c,t,c2){
  const q=(n,m)=>(x>>>n)%m;
  if(v===0) return `<rect x="10" y="10" width="176" height="260" fill="none" stroke="${c2}" stroke-width="1.5"/><rect x="15" y="15" width="166" height="250" fill="none" stroke="${c2}" stroke-width=".6"/><path d="M98 34l7 9-7 9-7-9z" fill="${c2}"/><path d="M60 43h26M110 43h26" stroke="${c2}"/><path d="M98 232l5 6-5 6-5-6z" fill="${c2}"/>`;
  if(v===1) return `<rect y="${160+q(2,30)}" width="196" height="${46+q(5,20)}" fill="${c2}"/><rect y="${150+q(2,30)}" width="196" height="3" fill="${c2}"/><rect y="${216+q(2,30)+q(5,20)}" width="196" height="3" fill="${c2}"/>`;
  if(v===2) return `<circle cx="${120+q(2,50)}" cy="${78+q(6,30)}" r="${62+q(3,20)}" fill="${c2}"/><circle cx="${56+q(4,30)}" cy="${120+q(7,20)}" r="${26+q(1,12)}" fill="${t}" opacity=".9"/>`;
  if(v===3){let s="";for(let n=-4;n<14;n++) s+=`<path d="M${n*22} 130L${n*22+130} 0h11L${n*22+11} 130z" fill="${c2}" opacity="${n%2?.95:.55}"/>`;return `${s}<rect y="130" width="196" height="2.5" fill="${t}" opacity=".5"/>`;}
  if(v===4) return `<text x="${108+q(2,20)}" y="238" font-size="270" fill="${c2}" opacity=".34" text-anchor="middle" class="s">${E(String.fromCharCode(65+x%26))}</text>`;
  if(v===5){let g="";for(let a=0;a<9;a++)for(let b=0;b<8;b++) g+=`<circle cx="${22+a*19}" cy="${28+b*19}" r="1.3" fill="${t}" opacity=".35"/>`;const k=q(2,3),P=k===0?"M22 150C60 150 70 34 98 34S136 150 174 150":k===1?"M22 140C50 40 70 40 98 96S150 150 174 44":"M22 152L50 120 74 132 98 70 126 92 150 44 174 58";
   return g+`<path d="${P}" fill="none" stroke="${c2}" stroke-width="3" stroke-linecap="round"/><path d="M22 28v134h152" fill="none" stroke="${t}" opacity=".6"/>`+(k===2?[[50,120],[98,70],[150,44]].map(d=>`<circle cx="${d[0]}" cy="${d[1]}" r="4.5" fill="${c}" stroke="${c2}" stroke-width="2.5"/>`).join(""):"");}
  if(v===6) return r(18,22,74+q(2,30),90,c2,0)+r(102+q(2,30),22,58,40+q(5,20),t,0,.9)+r(102+q(2,30),70+q(5,20),58,42,c2,0,.55)+`<circle cx="${60+q(3,40)}" cy="${128}" r="26" fill="${t}" opacity=".9"/>`+r(18,120,160,3,t,0);
  if(v===7) return [6,5,4,3,2,1].map(n=>`<circle cx="${q(2,2)?196:0}" cy="${q(3,2)?0:150}" r="${n*30}" fill="none" stroke="${c2}" stroke-width="${7-n*.6}" opacity="${.35+n*.1}"/>`).join("");
  if(v===8){let s="";for(let n=0;n<7;n++){const N=[[40,40],[98,28],[156,46],[58,100],[138,104],[98,70],[98,140]];const L=[[0,5],[1,5],[2,5],[3,5],[4,5],[3,6],[4,6]][n];s+=`<line x1="${N[L[0]][0]}" y1="${N[L[0]][1]}" x2="${N[L[1]][0]}" y2="${N[L[1]][1]}" stroke="${c2}" stroke-width="1.6"/>`;}
   return s+[[40,40],[98,28],[156,46],[58,100],[138,104],[98,140]].map(d=>`<circle cx="${d[0]}" cy="${d[1]}" r="8" fill="${c}" stroke="${c2}" stroke-width="2.5"/>`).join("")+`<circle cx="98" cy="70" r="14" fill="${c2}"/>`;}
  return `<rect x="0" y="0" width="${50+q(2,20)}" height="280" fill="${c2}"/><rect x="${50+q(2,20)}" y="0" width="4" height="280" fill="${t}" opacity=".5"/>`+[0,1,2,3,4,5,6,7].map(n=>`<rect x="12" y="${24+n*30}" width="${20+q(n,18)}" height="3" fill="${c}"/>`).join("");
}
const TPOS=["mid","top","bot","bot","top","bot","bot","mid","bot","right"];
function bookHTML(i,n,by){
  const x=hsh(i.n),[c,t,c2]=cloth(i),v=(x>>>5)%10,sv=(x>>>9)%4,w=36+x%22,h=262+(x>>>3)%52,len=i.n.length,fs=len>34?17:len>24?20:len>14?23:27;
  const foil=v===0&&t!=="#1b1509";
  return `<div class="b3 sv${sv}" role="button" tabindex="0" data-st="${n}" aria-label="${E(i.n)}" style="--c:${c};--t:${t};--c2:${c2};--w:${w}px;--h:${h}px">
    <div class="f sp"><i class="hb"></i><em>${E(String.fromCharCode(65+x%26))}</em><b style="font-size:${len>30?11:12.5}px">${E(i.n)}</b><small>${E(by)}</small><u>${String(n+1).padStart(2,"0")}</u></div>
    <div class="f bc"></div><div class="f tp"></div><div class="f fe"></div>
    <div class="f fr p-${TPOS[v]} ${foil?"foil":""}"><svg viewBox="0 0 196 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${coverPattern(v,x,c,t,c2)}</svg>
      <small>${E(i.k)}</small><strong style="font-size:${fs}px">${E(i.n)}</strong><span>${E(by)}</span><i class="shine"></i></div></div>`;
}
