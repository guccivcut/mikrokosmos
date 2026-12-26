const origins = new Set(["https://guccivcut.github.io", "https://mikrokosmos.guccivcut.workers.dev"]);
const colors = new Set(["#e4c8ff","#cfb3ff","#bea0ed","#a9a0f8","#d598ef","#bd87cc","#b892ed","#a57aef","#8e83eb","#9f68c9","#8d55dd","#cf75ee","#ae65b8","#9860a8","#7864d4","#764cbd","#e9dfff","#dea5eb"]);
const fields = "seq,id,x,y,color,name,created_at";
const capacity = 250000;

const campaignDate = "2027-01-01";
const globalStart = Date.parse(campaignDate+"T00:00:00Z");
const globalEnd = globalStart+36*3600000;
// Cloudflare's geographic timezone and server clock control opening.
function launchAt(request) {
  let tz=request.cf?.timezone||"UTC",fmt;
  try {fmt=new Intl.DateTimeFormat("en-GB",{timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});}
  catch {fmt=new Intl.DateTimeFormat("en-GB",{timeZone:"UTC",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});}
  let at=globalStart;
  for(let i=0;i<4;i++){
    const p=Object.fromEntries(fmt.formatToParts(new Date(at)).filter(x=>x.type!=="literal").map(x=>[x.type,Number(x.value)]));
    const delta=globalStart-Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second);
    if(!delta)break;
    at+=delta;
  }
  return at;
}
function Tomorrow(request, now=Date.now()) {
  return now>=globalEnd?"closed":now<launchAt(request)?"before":"open";
}
const countdownHTML="<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"theme-color\" content=\"#100b19\"><title>Mikrokosmos | New Year's with BTS · 2027</title>\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\"><link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin><link href=\"https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@400;500&family=Cormorant+Garamond:wght@400;500;600&family=DM+Sans:wght@400;500;600&family=Montserrat:wght@500&display=swap\" rel=\"stylesheet\">\n<style>\n*{box-sizing:border-box}html,body{margin:0;min-height:100%;background:#100b19;color:#f3edf0}body{font-family:'DM Sans',Arial,sans-serif}\n.universe{width:100%;min-height:100vh;min-height:100svh;position:relative;isolation:isolate;overflow:hidden;display:flex;align-items:center;justify-content:center;text-align:center;background:radial-gradient(ellipse at 50% 42%,#2b193b 0%,#1a1029 35%,#100b19 78%);padding:54px 12px 48px}\n.sky{position:absolute;inset:0;pointer-events:none;z-index:-2;contain:paint}\n.gridlines{position:absolute;inset:0;z-index:-3;background-image:linear-gradient(#cfa4d807 1px,transparent 1px),linear-gradient(90deg,#cfa4d807 1px,transparent 1px);background-size:55px 55px;mask-image:radial-gradient(ellipse,#000,transparent 75%)}\n.dust{position:absolute;clip-path:polygon(50% 0%,58% 39%,100% 50%,58% 61%,50% 100%,42% 61%,0% 50%,42% 39%);animation:dust var(--period) ease-in-out infinite;opacity:.4}\n@keyframes dust{0%,100%{opacity:.12}50%{opacity:.85}}\n.hero{position:relative;width:min(100%,435px);aspect-ratio:460/450;margin:-9px auto -7px;--hero-unit:.94565px}\n.heart{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}\n.lineart{z-index:0}.members{z-index:1}.member-labels{position:absolute;inset:0;z-index:2;pointer-events:none}\n.thread{fill:none;stroke:url(#silver);stroke-width:1.05;stroke-linecap:round;opacity:.76;filter:drop-shadow(0 0 2px #d7b3ff66)}\n.heart-shimmer,.heart-glitter{fill:none;stroke-linecap:round;pointer-events:none;filter:drop-shadow(0 0 2px #f4cdff) drop-shadow(0 0 5px #bd86ed)}\n.heart-shimmer{stroke:#fff0fb;stroke-width:1.45;stroke-dasharray:.28 7.72 .65 10.35 .95 16.05 .42 13.58;opacity:.8;animation:heart-sweep var(--sweep,60s) linear infinite;animation-delay:var(--delay,0s)}\n.heart-glitter{stroke:#f2d8ff;stroke-width:1.05;stroke-dasharray:.12 6.88 .35 10.65 .2 13.8 .48 17.52;opacity:.75;animation:heart-sweep var(--drift,85s) linear infinite,heart-twinkle 3.8s ease-in-out infinite;animation-delay:var(--delay,0s)}\n@keyframes heart-sweep{from{stroke-dashoffset:0}to{stroke-dashoffset:-100}}\n@keyframes heart-twinkle{0%,100%{opacity:.38}50%{opacity:1}}\n.glint{pointer-events:none}\n.member-name{position:absolute;top:0;left:0;font-family:'DM Sans',Arial,sans-serif;font-size:calc(8.5 * var(--hero-unit));letter-spacing:calc(.65 * var(--hero-unit));line-height:1;white-space:nowrap;color:#f6d9ff;text-shadow:0 0 2px #1b102c,1px 0 #1b102c,-1px 0 #1b102c,0 1px #1b102c,0 -1px #1b102c;user-select:none;pointer-events:auto;cursor:pointer}\n.content,.brand,.project,.foot{z-index:3;pointer-events:none}\n.member{pointer-events:all;cursor:pointer;outline:none}.member-name.keyboard-focus{outline:1px solid #8457a6;outline-offset:2px}.hit{fill:transparent}\n.paused .glint,.paused .dust,.paused .heart-shimmer,.paused .heart-glitter{animation-play-state:paused}\n.brand{position:absolute;top:19px;left:22px;color:#eadce9;font:500 16px Montserrat,Arial,sans-serif;letter-spacing:-.045em;white-space:nowrap}\n.moonchild-orbit{position:relative;display:inline-block}\n.moonchild-orbit svg{position:absolute;width:182%;height:auto;left:50%;top:57%;transform:translate(-50%,-50%);overflow:visible;pointer-events:none;color:#e7b2bc}\n.project{position:absolute;right:22px;top:24px;font-size:9px;letter-spacing:1.6px;text-transform:uppercase;color:#d5bfd9}\n.content{width:100%;position:relative;padding:0 9px;text-shadow:0 0 8px #160d22,0 0 24px #160d22;z-index:3}\n.eyebrow{font-size:10px;letter-spacing:3px;text-transform:uppercase;color:#e7b2bc;margin-bottom:0}\n.hero-title{position:absolute;z-index:3;left:53.695652%;top:44.5%;transform:translate(-50%,-50%);font-family:'Montserrat',Arial,sans-serif;font-size:calc(28 * var(--hero-unit));font-weight:500;letter-spacing:-.045em;line-height:1.08;color:#f3edf0;white-space:nowrap;margin:0;text-shadow:none;pointer-events:none}\n.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;margin:0;padding:0;border:0}\n.subtitle{font-family:'DM Sans',Arial,sans-serif;font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#d1badc;margin:0 0 12px}\n.clock{display:flex;justify-content:center;gap:12px;align-items:flex-start}.unit{width:65px}\n.number{font-family:'Bodoni Moda','Cormorant Garamond',Georgia,serif;font-weight:400;font-size:48px;font-variant-numeric:lining-nums tabular-nums;line-height:1.2}\n.label{font-size:8px;text-transform:uppercase;letter-spacing:1.6px;color:#d1badc;display:block;margin-top:10px}\n.colon{font-family:'Bodoni Moda',Georgia,serif;font-size:28px;color:#ba9ace;margin-top:9px}\n.goal{font-size:12px;line-height:1.8;color:#e7d9eb;margin:25px auto 0;max-width:92%}\n.hash{font-size:11px;letter-spacing:2.4px;color:#e7b2bc;margin-top:13px}\n.foot{position:absolute;bottom:16px;font-size:9px;color:#af9db7;max-width:95%}\n@media(max-width:480px){.brand{left:14px;font-size:14px}.project{right:14px;font-size:8px}.hero{max-width:350px;margin:-6px auto -4px}.clock{gap:5px}.unit{width:47px}.number{font-size:37px}.label{font-size:7px;letter-spacing:1px}.member-name{font-size:calc(10 * var(--hero-unit))}.eyebrow{font-size:9px;letter-spacing:2.3px}}\n@media(prefers-reduced-motion:reduce){.glint,.dust,.heart-shimmer,.heart-glitter{animation:none}.heart-shimmer{opacity:.35}.heart-glitter{opacity:.65}}\n</style></head><body>\n<div class=\"universe\" id=\"universe\">\n<div class=\"gridlines\"></div><div class=\"sky\" id=\"sky\"></div>\n<div class=\"brand\">Mikr<span class=\"moonchild-orbit\">o<svg aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 48 38\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\"><g transform=\"rotate(-31 24 19)\"><path stroke-width=\"2.2\" d=\"M3 19A21 6 0 0 1 9.5 14.66M38.5 14.66A21 6 0 0 1 45 19M3 19A21 6 0 0 0 45 19\"/><path stroke-width=\"1.45\" d=\"M6.5 19A17.5 3.5 0 0 1 10.5 16.77M37.5 16.77A17.5 3.5 0 0 1 41.5 19M6.5 19A17.5 3.5 0 0 0 41.5 19\"/></g></svg></span>k<span class=\"moonchild-orbit\">o<svg aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 48 38\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\"><g transform=\"rotate(-31 24 19)\"><path stroke-width=\"2.2\" d=\"M3 19A21 6 0 0 1 9.5 14.66M38.5 14.66A21 6 0 0 1 45 19M3 19A21 6 0 0 0 45 19\"/><path stroke-width=\"1.45\" d=\"M6.5 19A17.5 3.5 0 0 1 10.5 16.77M37.5 16.77A17.5 3.5 0 0 1 41.5 19M6.5 19A17.5 3.5 0 0 0 41.5 19\"/></g></svg></span>sm<span class=\"moonchild-orbit\">o<svg aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 0 48 38\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\"><g transform=\"rotate(-31 24 19)\"><path stroke-width=\"2.2\" d=\"M3 19A21 6 0 0 1 9.5 14.66M38.5 14.66A21 6 0 0 1 45 19M3 19A21 6 0 0 0 45 19\"/><path stroke-width=\"1.45\" d=\"M6.5 19A17.5 3.5 0 0 1 10.5 16.77M37.5 16.77A17.5 3.5 0 0 1 41.5 19M6.5 19A17.5 3.5 0 0 0 41.5 19\"/></g></svg></span>s</div><div class=\"project\">An ARMY project</div>\n<main class=\"content\"><div class=\"eyebrow\">New Year's with BTS · 2027</div><div class=\"hero\" id=\"hero\">\n<svg class=\"heart lineart\" viewBox=\"25 60 460 450\" aria-hidden=\"true\">\n<defs><linearGradient id=\"silver\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#bda3d5\"/><stop offset=\"35%\" stop-color=\"#f5d8e5\"/><stop offset=\"65%\" stop-color=\"#c8b2e9\"/><stop offset=\"100%\" stop-color=\"#dba7c9\"/></linearGradient></defs>\n<path class=\"thread\" id=\"thread1\" d=\"M216 236 C255 182 214 115 155 126 C106 134 85 181 94 224 C112 310 230 374 277 431 C296 454 305 474 305 495\"/>\n<path class=\"thread\" id=\"thread2\" d=\"M202 186 C205 122 251 81 303 85 C379 90 433 166 395 233\"/>\n<path class=\"thread\" id=\"thread3\" d=\"M145 237 C190 303 335 382 337 461\"/>\n<path class=\"thread\" id=\"thread4\" d=\"M423 165 C448 275 330 343 248 391 C196 421 162 443 154 469\"/>\n<path class=\"heart-glitter\" d=\"M216 236 C255 182 214 115 155 126 C106 134 85 181 94 224 C112 310 230 374 277 431 C296 454 305 474 305 495\" pathLength=\"100\" style=\"--drift:76s;--delay:-9s\"/>\n<path class=\"heart-shimmer\" d=\"M216 236 C255 182 214 115 155 126 C106 134 85 181 94 224 C112 310 230 374 277 431 C296 454 305 474 305 495\" pathLength=\"100\" style=\"--sweep:54s;--delay:-5s\"/>\n<path class=\"heart-glitter\" d=\"M202 186 C205 122 251 81 303 85 C379 90 433 166 395 233\" pathLength=\"100\" style=\"--drift:86s;--delay:-26s\"/>\n<path class=\"heart-shimmer\" d=\"M202 186 C205 122 251 81 303 85 C379 90 433 166 395 233\" pathLength=\"100\" style=\"--sweep:62s;--delay:-18s\"/>\n<path class=\"heart-glitter\" d=\"M145 237 C190 303 335 382 337 461\" pathLength=\"100\" style=\"--drift:96s;--delay:-43s\"/>\n<path class=\"heart-shimmer\" d=\"M145 237 C190 303 335 382 337 461\" pathLength=\"100\" style=\"--sweep:70s;--delay:-31s\"/>\n<path class=\"heart-glitter\" d=\"M423 165 C448 275 330 343 248 391 C196 421 162 443 154 469\" pathLength=\"100\" style=\"--drift:106s;--delay:-60s\"/>\n<path class=\"heart-shimmer\" d=\"M423 165 C448 275 330 343 248 391 C196 421 162 443 154 469\" pathLength=\"100\" style=\"--sweep:78s;--delay:-44s\"/>\n</svg>\n<svg class=\"heart members\" viewBox=\"25 60 460 450\">\n<defs><radialGradient id=\"member-glow\"><stop offset=\"0%\" stop-color=\"#fff5ff\"/><stop offset=\"35%\" stop-color=\"#efb7ff\"/><stop offset=\"100%\" stop-color=\"#c36af7\"/></radialGradient><radialGradient id=\"member-halo\"><stop offset=\"0%\" stop-color=\"#f1a7ff\" stop-opacity=\".4\"/><stop offset=\"40%\" stop-color=\"#c35df8\" stop-opacity=\".22\"/><stop offset=\"100%\" stop-color=\"#c35df8\" stop-opacity=\"0\"/></radialGradient></defs><g id=\"moving\"></g>\n</svg>\n<div class=\"member-labels\" id=\"member-labels\" aria-hidden=\"true\"></div><h1 class=\"hero-title\">Mikrokosmos</h1></div><div class=\"subtitle\">Opens in</div>\n<div class=\"clock\" role=\"timer\" aria-label=\"Time until January 1\">\n<div class=\"unit\"><div class=\"number\" id=\"d\">--</div><span class=\"label\">Days</span></div><div class=\"colon\">:</div>\n<div class=\"unit\"><div class=\"number\" id=\"h\">--</div><span class=\"label\">Hours</span></div><div class=\"colon\">:</div>\n<div class=\"unit\"><div class=\"number\" id=\"m\">--</div><span class=\"label\">Minutes</span></div><div class=\"colon\">:</div>\n<div class=\"unit\"><div class=\"number\" id=\"s\">--</div><span class=\"label\">Seconds</span></div>\n</div><div class=\"goal\">Mikrokosmos by BTS to #1 on iTunes worldwide.</div><div class=\"hash\">#LetItShine</div></main>\n<footer class=\"foot\">Independent ARMY fan project. Not affiliated with BTS</footer></div>\n<script>\nconst launchAt=__LAUNCH_AT__,serverNow=__SERVER_NOW__,started=Date.now();\nconst universe=document.getElementById('universe'),sky=document.getElementById('sky');\nconst colors=['#9680d5','#7463b6','#afa6e7','#8b73be','#7777bb','#c1ace6'];\nfor(let i=0;i<145;i++){\n const p=document.createElement('span');p.className='dust';\n const size=i>=100?1.2+(i%3)*.55:i%11===0?6:i%5===0?3.6:1.5+(i%3)*.65;\n p.style.cssText='left:'+((i*73.137+13)%100)+'%;top:'+((i*43.713+8)%100)+'%;width:'+size+'px;height:'+size+'px;background:'+colors[i%6]+';--period:'+(2.5+i%7*.43)+'s;animation-delay:-'+(i*.31%4)+'s';\n sky.append(p);\n}\nconst names=['Kim Namjoon','Kim Seokjin','Min Yoongi','Jung Hoseok','Park Jimin','Kim Taehyung','Jeon Jungkook'];\nconst initials=['KNJ','KSJ','MYG','JHS','PJM','KTH','JJK'];\nconst ns='http://www.w3.org/2000/svg',group=document.getElementById('moving'),hero=document.getElementById('hero'),labelLayer=document.getElementById('member-labels');let selected=-1;\nlet heroUnit=hero.clientWidth/460;\nfunction sizeHero(){heroUnit=hero.clientWidth/460;hero.style.setProperty('--hero-unit',heroUnit+'px')}\nsizeHero();\nconst stars=names.map((name,i)=>{\n const g=document.createElementNS(ns,'g');\n g.setAttribute('class','member');g.setAttribute('role','button');g.setAttribute('tabindex','0');g.setAttribute('aria-label',name);g.setAttribute('aria-pressed','false');\n const hit=document.createElementNS(ns,'circle');hit.setAttribute('r','23');hit.setAttribute('class','hit');g.append(hit);\n const pulse=document.createElementNS(ns,'g');pulse.setAttribute('class','glint');\n const halo=document.createElementNS(ns,'circle');halo.setAttribute('r','19');halo.setAttribute('fill','url(#member-halo)');pulse.append(halo);\n const p=document.createElementNS(ns,'polygon'),r=8.7;\n p.setAttribute('points',Array.from({length:14},(_,j)=>{const a=j*Math.PI/7-Math.PI/2,q=j%2?r*.21:r;return q*Math.cos(a)+','+q*Math.sin(a)}).join(' '));\n p.setAttribute('fill','url(#member-glow)');pulse.append(p);g.append(pulse);\n const label=document.createElement('span');label.className='member-name';label.textContent=initials[i];labelLayer.append(label);group.append(g);\n label.addEventListener('click',e=>{e.stopPropagation();select(selected===i?-1:i)});\n g.addEventListener('focus',()=>label.classList.add('keyboard-focus'));g.addEventListener('blur',()=>label.classList.remove('keyboard-focus'));\n g.addEventListener('click',e=>{e.stopPropagation();select(selected===i?-1:i)});\n g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(selected===i?-1:i)}});\n return {g,label,r,pulse};\n});\nfunction select(i){selected=i;stars.forEach(({g,label},j)=>{label.textContent=i===j?names[j]:initials[j];g.setAttribute('aria-pressed',String(i===j))});if(i>=0)group.append(stars[i].g)}\nuniverse.addEventListener('click',()=>select(-1));universe.addEventListener('keydown',e=>{if(e.key==='Escape')select(-1)});\nconst tracks=[1,1,2,2,3,4,4].map(i=>document.getElementById('thread'+i)),offsets=[.18,.76,.2,.72,.48,.16,.79];\n const samples=new Map();for(const path of new Set(tracks)){const length=path.getTotalLength();samples.set(path,Array.from({length:513},(_,i)=>path.getPointAtLength(length*i/512)))}\nlet elapsed=0,previous=performance.now(),raf=0;\nconst reduced=matchMedia('(prefers-reduced-motion: reduce)');\nconst companionRoutes=[[.51,.98,.45,0,.51],[.45,0,.51,.98,.45]];\nfunction memberProgress(i,elapsed){\n const jiminPhase=elapsed/43000+offsets[4];\n if(i===0||i===1){\n  const cycle=jiminPhase%4,leg=Math.floor(cycle),fraction=cycle-leg,route=companionRoutes[i];\n  return route[leg]+(route[leg+1]-route[leg])*fraction;\n }\n const phase=i===5?(jiminPhase+.65)%2:i===6?(jiminPhase+1.4)%2:(elapsed/(37000+i%3*8000)+offsets[i])%2;\n return phase<=1?phase:2-phase;\n}\nfunction draw(now){\n const dt=Math.min(80,now-previous);previous=now;if(!reduced.matches)elapsed+=dt;\n stars.forEach((star,i)=>{\n  const {g,label,r,pulse}=star;\n  const t=memberProgress(i,elapsed)*512,idx=Math.min(511,Math.floor(t)),fraction=t-idx;\n  const points=samples.get(tracks[i]),a=points[idx],b=points[idx+1],p={x:a.x+(b.x-a.x)*fraction,y:a.y+(b.y-a.y)*fraction};\n  g.setAttribute('transform','translate('+p.x.toFixed(3)+' '+p.y.toFixed(3)+')');\n  const wave=reduced.matches?0.5:(1-Math.cos(2*Math.PI*(elapsed+i*530)/(2700+(i%3)*600)))/2;\n  pulse.setAttribute('transform','scale('+(0.83+0.37*wave).toFixed(4)+')');\n  pulse.setAttribute('opacity',(0.7+0.3*wave).toFixed(4));\n  const side=p.x<108||p.x>402?'above':p.x<255?'left':'right';\n  const x=(p.x-25+(side==='above'?0:side==='left'?-r-5:r+5))*heroUnit,y=(p.y-60+(side==='above'?-r-5:0))*heroUnit;\n  const anchor=side==='above'?'-50%':side==='left'?'-100%':'0%';\n  label.style.transform='translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px) translate('+anchor+','+(side==='above'?'-80%':'-50%')+')';\n });\n}\nfunction animate(now){draw(now);raf=requestAnimationFrame(animate)}\nfunction motion(){cancelAnimationFrame(raf);universe.classList.toggle('paused',document.hidden||reduced.matches);previous=performance.now();if(!document.hidden&&!reduced.matches)raf=requestAnimationFrame(animate);else draw(previous)}\ndraw(previous);motion();reduced.addEventListener('change',motion);\nconst heroResize=()=>{sizeHero();if(document.hidden||reduced.matches)draw(previous)};\nif(typeof ResizeObserver!=='undefined')new ResizeObserver(heroResize).observe(hero);else window.addEventListener('resize',heroResize,{passive:true});\nlet reloading=false;\nfunction tick(){\n const remaining=launchAt-(serverNow+Math.max(0,Date.now()-started)),s=Math.max(0,Math.ceil(remaining/1000));\n const vals=[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60];\n ['d','h','m','s'].forEach((id,i)=>{const el=document.getElementById(id),value=String(vals[i]).padStart(2,'0');if(el.textContent!==value)el.textContent=value});\n if(remaining<=0&&!reloading){reloading=true;location.replace('/')}\n}\ntick();setInterval(tick,1000);document.addEventListener('visibilitychange',()=>{motion();if(!document.hidden)tick()});\n</script></body></html>";
function countdown(request){
  const body=countdownHTML.replace("__LAUNCH_AT__",String(launchAt(request))).replace("__SERVER_NOW__",String(Date.now()));
  return new Response(body,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Robots-Tag":"noindex"}});
}
async function ownerGate(request,env,review=false){
  const secret=review?env.MIKROKOSMOS_REVIEW_PASSWORD:env.MIKROKOSMOS_PREVIEW_PASSWORD;
  if(!secret)return new Response(review?"Reviewer access is not configured.":"Owner preview is not configured.",{status:404,headers:{"Cache-Control":"no-store"}});
  let supplied="";
  try {const auth=request.headers.get("Authorization")||"";if(auth.startsWith("Basic "))supplied=atob(auth.slice(6));} catch {}
  const expected=(review?"review:":"preview:")+secret;
  const encoder=new TextEncoder();
  const [a,b]=await Promise.all([crypto.subtle.digest("SHA-256",encoder.encode(supplied)),crypto.subtle.digest("SHA-256",encoder.encode(expected))]);
  const x=new Uint8Array(a),y=new Uint8Array(b);let diff=0;for(let i=0;i<x.length;i++)diff|=x[i]^y[i];
  if(diff!==0)return new Response("Authentication required.",{status:401,headers:{"WWW-Authenticate":'Basic realm="Mikrokosmos '+(review?'review':'owner preview')+'", charset="UTF-8"',"Cache-Control":"no-store","X-Robots-Tag":"noindex"}});
  return null;
}
async function ownerPreview(request,env){
  const denied=await ownerGate(request,env);
  return denied||sitePage(request,env,true);
}
async function sitePage(request,env,preview=false,review=false){
  const asset=await env.ASSETS.fetch(new Request(new URL("/",request.url),{method:"GET"}));
  if(!asset.ok)return asset;
  const headers=new Headers(asset.headers);headers.set("Cache-Control","no-store");headers.delete("Content-Length");headers.delete("Content-Encoding");headers.delete("ETag");if(preview||review)headers.set("X-Robots-Tag","noindex");
  const body=(await asset.text()).replace("</head>","<script>window.mikrokosmosLaunchAt="+launchAt(request)+";window.mikrokosmosOwnerPreview="+preview+";window.mikrokosmosReviewerPreview="+review+";window.mikrokosmosOT7Enabled="+(env.MIKROKOSMOS_OT7_ENABLED==="true")+";</script></head>");
  return new Response(body,{status:asset.status,headers});
}
function reply(request, data, status=200) {
  const headers = {"Cache-Control":"no-store","Vary":"Origin"};
  const origin = request.headers.get("Origin");
  if (origins.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return Response.json(data,{status,headers});
}
// test the database connection
async function Awake(env) {
  await env.purpleOceanDatabase.prepare("SELECT seq FROM mikrokosmos_stars ORDER BY seq DESC LIMIT 1").first();
}
async function smallJSON(request) {
  if (!request.body) throw Error("Empty body");
  const reader=request.body.getReader();
  const decoder=new TextDecoder();
  let bytes=0,body="";
  try {
    while (true) {
      const {value,done}=await reader.read();
      if (done) break;
      bytes+=value.byteLength;
      if (bytes>2048) {await reader.cancel();throw Error("Body too large");}
      body+=decoder.decode(value,{stream:true});
    }
    return JSON.parse(body+decoder.decode());
  } finally {reader.releaseLock();}
}
// read up to 500 stars at a time
async function YouNeverWalkAlone(request, env, url, owner=false, review=false) {
  const phase=review?"review":owner?"owner":Tomorrow(request);
  const table=review?"mikrokosmos_review_stars":"mikrokosmos_stars";
  const after=url.searchParams.get("after")||"0";
  if (!/^\d{1,12}$/.test(after)||!Number.isSafeInteger(Number(after))) return reply(request,{message:"Invalid star cursor."},400);
  if (phase==="before") return reply(request,{phase,stars:[]});
  const {results}=await env.purpleOceanDatabase.prepare("SELECT "+fields+" FROM "+table+" WHERE seq>? ORDER BY seq LIMIT 500").bind(Number(after)).all();
  return (owner||review)?Response.json({phase,stars:results},{headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex"}}):reply(request,{phase,stars:results});
}
// save once even if they retry
async function Stay(request, env, url, review=false) {
  if (!origins.has(request.headers.get("Origin"))) return reply(request,{message:"Origin not allowed."},403);
  const phase=review?"review":Tomorrow(request),mode=url.searchParams.get("mode");
  if (!review&&!(phase==="open"&&mode==="campaign")) return reply(request,{message:"Shared submissions are not open for this version of the sky."},403);
  if (!(request.headers.get("Content-Type")||"").toLowerCase().startsWith("application/json")) return reply(request,{message:"Expected JSON."},415);
  let p;
  try {p=await smallJSON(request);} catch {return reply(request,{message:"Invalid submission."},400);}
  if (!p||typeof p.id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(p.id)||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.x>100||p.y<0||p.y>100||!colors.has(p.color)||typeof p.name!=="string"||p.name.length>40) return reply(request,{message:"Invalid star."},400);
  const id=p.id.toLowerCase(),name=p.name.replace(/[\u0000-\u001f\u007f]/g,"").trim();
  if (!review&&Tomorrow(request)!==phase) return reply(request,{message:"The sky has changed. Refresh the page."},403);
  const db=env.purpleOceanDatabase;
  const limit=review?5000:capacity,table=review?"mikrokosmos_review_stars":"mikrokosmos_stars";
  const [,read]=await db.batch([
    db.prepare("INSERT INTO "+table+"(id,x,y,color,name) SELECT ?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM "+table+" WHERE id=?) AND COALESCE((SELECT MAX(seq) FROM "+table+"),0) < ? ON CONFLICT(id) DO NOTHING").bind(id,p.x,p.y,p.color,name,id,limit),
    db.prepare("SELECT "+fields+" FROM "+table+" WHERE id=?").bind(id)
  ]);
  const row=read.results[0];
  return row?reply(request,row):reply(request,{message:"Campaign submission capacity reached."},409);
}
async function reviewPage(request,env,url){
  const denied=await ownerGate(request,env,true);if(denied)return denied;
  const headers={"Cache-Control":"no-store","X-Robots-Tag":"noindex"};
  if(url.searchParams.get("api")!=="stars")return request.method==="GET"?sitePage(request,env,false,true):new Response("Method not allowed",{status:405,headers});
  if(!["GET","POST"].includes(request.method))return new Response("Method not allowed",{status:405,headers});
  if(request.method==="POST"&&(request.headers.get("Origin")!==url.origin||request.headers.get("X-Mikrokosmos-Review")!=="1"))return Response.json({message:"Origin not allowed."},{status:403,headers});
  try{
    await env.purpleOceanDatabase.prepare("CREATE TABLE IF NOT EXISTS mikrokosmos_review_stars (seq INTEGER PRIMARY KEY AUTOINCREMENT,id TEXT NOT NULL UNIQUE,x REAL NOT NULL,y REAL NOT NULL,color TEXT NOT NULL,name TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
    return request.method==="GET"?await YouNeverWalkAlone(request,env,url,false,true):await Stay(request,env,url,true);
  }catch{return Response.json({message:"Review sky temporarily unavailable."},{status:503,headers})}
}
export default {
  async fetch(request, env) {
    const url=new URL(request.url);
    if(url.pathname==="/review/")return new Response(null,{status:302,headers:{"Location":"/review"+url.search,"Cache-Control":"no-store"}});
    if(url.pathname==="/review")return reviewPage(request,env,url);
    if(url.pathname==="/preview/")return new Response(null,{status:302,headers:{"Location":"/preview","Cache-Control":"no-store"}});
    if (url.pathname==="/preview") {
      if(request.method!=="GET")return new Response("Method not allowed",{status:405});
      return ownerPreview(request,env);
    }
    if(url.pathname==="/"||url.pathname==="/index.html"||url.pathname==="/index"){
      if(request.method!=="GET"&&request.method!=="HEAD")return new Response("Method not allowed",{status:405});
      return Tomorrow(request)==="before"?countdown(request):sitePage(request,env);
    }
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    if(url.pathname==="/api/owner/stars"){
      if(!["GET","DELETE"].includes(request.method))return new Response("Method not allowed",{status:405,headers:{"Cache-Control":"no-store"}});
      const denied=await ownerGate(request,env);if(denied)return denied;
      try{
        if(request.method==="GET")return await YouNeverWalkAlone(request,env,url,true);
        const headers={"Cache-Control":"no-store","X-Robots-Tag":"noindex"};
        if(request.headers.get("Origin")!==url.origin||request.headers.get("X-Mikrokosmos-Owner")!=="1")return Response.json({message:"Origin not allowed."},{status:403,headers});
        const id=url.searchParams.get("id");
        if(!id||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))return Response.json({message:"Invalid star ID."},{status:400,headers});
        const result=await env.purpleOceanDatabase.prepare("DELETE FROM mikrokosmos_stars WHERE id=?").bind(id.toLowerCase()).run();
        return Response.json({deleted:Number(result.meta?.changes)===1},{headers});
      }catch{return Response.json({message:"The shared sky is temporarily unavailable."},{status:503,headers:{"Cache-Control":"no-store"}})}
    }
    if (request.method==="OPTIONS") {
      const origin=request.headers.get("Origin");
      if (!origins.has(origin)) return new Response(null,{status:403});
      return new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Access-Control-Max-Age":"600","Vary":"Origin"}});
    }
    try {
      if (url.pathname==="/api/health"&&request.method==="GET") {
        await Awake(env);
        return reply(request,{connected:true,table:"mikrokosmos_stars"});
      }
      if (url.pathname==="/api/stars"&&request.method==="GET") return await YouNeverWalkAlone(request,env,url);
      if (url.pathname==="/api/stars"&&request.method==="POST") return await Stay(request,env,url);
      return reply(request,{message:"Not found."},404);
    } catch {
      return reply(request,url.pathname==="/api/health"?{connected:false}:{message:"The shared sky is temporarily unavailable. Please retry."},503);
    }
  }
};
