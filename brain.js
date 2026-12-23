'use strict';
/* Original self-contained 3D perspective Canvas renderer. No network, records, images, libraries, or telemetry. */
const ZONES=[
 {name:'Beispielprojekte',color:'#22d3ee',side:-1,pos:[-.85,-.56,.64],notes:['Projekt: Musterplanung','Projekt: Beispielentwurf','Checkliste: Demo']},
 {name:'Wissen',color:'#a78bfa',side:-1,pos:[-1.10,.47,.12],notes:['Beispielnotiz A','Beispielnotiz B','Grundlagen: Musterwissen']},
 {name:'Smart Home',color:'#f87171',side:1,pos:[1.03,-.53,.61],notes:['Raum: Fiktive Beleuchtung','Beispielszene','Testentität']},
 {name:'Dokumente',color:'#34d399',side:1,pos:[1.12,.46,.10],notes:['Vorlage A','Musterdatei B','Dokumentation: Demo']},
 {name:'Automationen',color:'#fb923c',side:-1,pos:[-.85,.30,-.76],notes:['Beispielablauf 1','Testauslöser','Musteraktion']},
 {name:'Technik',color:'#818cf8',side:1,pos:[.88,.35,-.78],notes:['Beispieldienst','Musterkonfiguration','Technische Übersicht']}
];
const el=id=>document.getElementById(id), canvas=el('brain'), ctx=canvas.getContext('2d');
const center={name:'START_HIER',color:'#ffd166',pos:[0,0,.1],notes:['Beispielwissen erkunden','Ein Projekt organisieren','Dokumente verknüpfen']};
let yaw=-.32,pitch=.18,scale=1,glow=1,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,selected=-1,W=1,H=1,dpr=1,mouse=null,query='',active=ZONES.map(()=>true),last=performance.now(),labels=[],points=[],edges=[],folds=[],stars=[];
const rnd=(()=>{let s=14265;return()=>{s=(1664525*s+1013904223)>>>0;return s/4294967296}})(), rand=(a,b)=>a+(b-a)*rnd();
const vdist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
function surface(side,u,v,r=1){const q=1+.07*Math.sin(13*u+4*Math.sin(v*5))+.035*Math.cos(21*v-5*u);return[side*(.83+Math.cos(u)*Math.sin(v)*.81*r*q),Math.cos(v)*1.33*r*q,Math.sin(u)*Math.sin(v)*.92*r*q]}
function zone(p,side){let best=-1,n=Infinity;for(let i=0;i<ZONES.length;i++){if(ZONES[i].side!==side)continue;let d=vdist(p,ZONES[i].pos); if(d<n){n=d;best=i}}return best}
for(let side of [-1,1]){for(let i=0;i<520;i++){let u=rand(0,Math.PI*2),v=Math.acos(rand(-1,1)),r=rand(.77,1.015),p=surface(side,u,v,r);points.push({p,z:zone(p,side),s:rand(.8,2.4),phase:rand(0,7)})}
 for(let i=0;i<28;i++){let path=[];for(let k=0;k<=55;k++){let u=k/55*Math.PI*2,v=(i+1)/29*Math.PI+.035*Math.sin(u*8+i);path.push(surface(side,u,v,1.004))}folds.push(path)}
 for(let i=0;i<22;i++){let path=[];for(let k=0;k<=45;k++){let u=(i+1)/23*Math.PI*2+.055*Math.sin(k*.42);path.push(surface(side,u,k/45*Math.PI,1.002))}folds.push(path)}
}
for(let i=0;i<points.length;i++){let a=points[i],neighbors=[];for(let j=i+1;j<points.length;j++){let b=points[j];if(a.z===b.z&&vdist(a.p,b.p)<.39)neighbors.push(j)}neighbors.sort((j,k)=>vdist(a.p,points[j].p)-vdist(a.p,points[k].p));for(let j of neighbors.slice(0,2)){edges.push({a:a.p,b:points[j].p,z:a.z})}}
for(let i=0;i<6;i++)for(let j=0;j<4;j++){let p=ZONES[i].pos;edges.push({a:p,b:[0,rand(-.45,.45),rand(-.45,.45)],z:i,bridge:true})}
for(let i=0;i<260;i++)stars.push([rnd(),rnd(),rand(.2,1.5),rand(.12,.55)]);
function hex(c,a){let n=parseInt(c.slice(1),16);return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+Math.max(0,Math.min(1,a))+')'}
function project(p){let c=Math.cos(yaw),s=Math.sin(yaw),x=p[0]*c+p[2]*s,z=-p[0]*s+p[2]*c,cp=Math.cos(pitch),sp=Math.sin(pitch),y=p[1]*cp-z*sp;z=p[1]*sp+z*cp;let f=(5.4/(5.4-z))*Math.min(W*.25,H*.30)*scale;return{x:W*.51+x*f,y:H*.49+y*f,z,f}}
function path3(points,color,width=1){if(points.length<2)return;ctx.beginPath();for(let i=0;i<points.length;i++){let p=project(points[i]);i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)}ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
function curve(a,b,color,bridge){let pa=project(a),pb=project(b);ctx.beginPath();ctx.moveTo(pa.x,pa.y);let mid=project([(a[0]+b[0])*.5,(a[1]+b[1])*.5-(bridge?.30:.025),(a[2]+b[2])*.5+.09]);ctx.quadraticCurveTo(mid.x,mid.y,pb.x,pb.y);ctx.strokeStyle=color;ctx.lineWidth=bridge?1.35:.65;ctx.stroke()}
function aura(x,y,r,color,strength){let g=ctx.createRadialGradient(x,y,0,x,y,Math.max(1,r));g.addColorStop(0,hex(color,strength));g.addColorStop(.24,hex(color,strength*.5));g.addColorStop(1,hex(color,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function visible(z){return active[z]&&(!query||ZONES[z].name.toLowerCase().includes(query)||ZONES[z].notes.some(x=>x.toLowerCase().includes(query)))}
function textLabel(p,name,color,z){const selectedZone=z===selected;ctx.font=(selectedZone?'bold ':'normal ')+Math.round(Math.max(11,W/90))+'px system-ui';let width=ctx.measureText(name).width+18,xx=p.x-width/2,yy=p.y-30;xx=Math.max(7,Math.min(W-width-7,xx));yy=Math.max(105,Math.min(H-92,yy));ctx.fillStyle='rgba(6,10,19,.89)';ctx.strokeStyle=hex(color,selectedZone?.95:.63);ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(xx,yy,width,25,7);ctx.fill();ctx.stroke();ctx.fillStyle=color;ctx.textAlign='center';ctx.fillText(name,xx+width/2,yy+17);ctx.strokeStyle=hex(color,.55);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(xx+width/2,yy+25);ctx.stroke();labels.push({x:xx,y:yy,w:width,h:25,z,cx:p.x,cy:p.y})}
function draw(now){if(window.__threeActive)return;let dt=Math.min(.05,(now-last)/1000);last=now;if(!paused&&!mouse)yaw+=dt*.10;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);let haze=ctx.createRadialGradient(W*.5,H*.48,0,W*.5,H*.48,Math.min(W,H)*.55);haze.addColorStop(0,'#1b183c');haze.addColorStop(.6,'#090d1b');haze.addColorStop(1,'#05060a');ctx.fillStyle=haze;ctx.fillRect(0,0,W,H);
 for(let [x,y,r,a] of stars){ctx.fillStyle=hex('#9bb4e1',a*.7);ctx.fillRect(x*W,y*H,r,r)}
 ctx.globalCompositeOperation='lighter';
 for(let i=0;i<ZONES.length;i++){if(!visible(i))continue;let p=project(ZONES[i].pos);aura(p.x,p.y,Math.min(W,H)*.17*scale,ZONES[i].color,.15*glow*(selected===i?1.4:1))}
 for(let path of folds)path3(path,'rgba(95,128,203,.045)',.75);
 for(let e of edges){if(!visible(e.z))continue;let a=(selected<0||selected===e.z?1:.45)*glow;curve(e.a,e.b,hex(ZONES[e.z].color,(e.bridge?.22:.18)*a),e.bridge)}
 for(let i=0;i<7;i++){let h=(i-3)*.07;curve([-.79,h,.15],[.79,h,.15],hex('#ffd166',.54*glow),true)}
 let ordered=points.filter(p=>visible(p.z)).map(p=>({...p,q:project(p.p)})).sort((a,b)=>a.q.z-b.q.z);
 for(let item of ordered){let {q,z,s,phase}=item,rr=s*(.75+q.z*.19)*scale,bright=(selected<0||selected===z?1:.55)*glow,tw=.76+.24*Math.sin(now*.0018+phase);ctx.fillStyle=hex(ZONES[z].color,.55*bright*tw);ctx.beginPath();ctx.arc(q.x,q.y,Math.max(.5,rr),0,Math.PI*2);ctx.fill();if(s>2.12)aura(q.x,q.y,rr*3.1,ZONES[z].color,.27*bright)}
 let root=project(center.pos);aura(root.x,root.y,43*scale,'#ffd166',.95*glow);ctx.fillStyle='#ffedb3';ctx.beginPath();ctx.arc(root.x,root.y,5.5*scale,0,Math.PI*2);ctx.fill();
 for(let i=0;i<ZONES.length;i++)if(visible(i)){let p=project(ZONES[i].pos);aura(p.x,p.y,20*scale,ZONES[i].color,.65*glow);ctx.fillStyle=ZONES[i].color;ctx.beginPath();ctx.arc(p.x,p.y,4*scale,0,Math.PI*2);ctx.fill()}
 ctx.globalCompositeOperation='source-over';labels=[];for(let i=0;i<ZONES.length;i++)if(visible(i))textLabel(project(ZONES[i].pos),ZONES[i].name,ZONES[i].color,i);textLabel(root,center.name,center.color,-1);
 requestAnimationFrame(draw)
}
function resize(){let r=canvas.getBoundingClientRect();W=Math.max(r.width,1);H=Math.max(r.height,1);dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)}
function mkButton(text,fn,c,pressed){let btn=document.createElement('button');if(c){let dot=document.createElement('span');dot.className='dot';dot.style.setProperty('--c',c);btn.append(dot)}btn.append(document.createTextNode(text));if(pressed!==undefined)btn.setAttribute('aria-pressed',String(pressed));btn.addEventListener('click',fn);return btn}
function update(){const z=selected<0?center:ZONES[selected];el('selected').textContent=z.name;el('subtitle').textContent=selected<0?'Zentrales Wissensarchiv':'Fiktiver Themenbereich';el('crumb').textContent='START_HIER → '+(selected<0?'Übersicht':z.name);el('selection-icon').style.color=z.color;el('description').textContent=selected<0?'Alle Knoten und Verbindungen sind synthetische Beispiele. Wähle eine farbige Region, um ihre fiktiven Themen anzuzeigen.':z.name+' enthält ausschließlich fiktive Beispielnotizen. Farbige Verbindungen veranschaulichen Beziehungen zu anderen Themen.';el('notes').replaceChildren(...z.notes.map(x=>{let e=document.createElement('li');e.textContent=x;return e}));el('neighbors').replaceChildren(...ZONES.map((z,i)=>({z,i})).filter(x=>x.i!==selected).map(({z,i})=>mkButton(z.name,()=>choose(i),z.color)));el('counts').textContent=ZONES.filter((_,i)=>visible(i)).length+' Themen · '+points.filter(p=>visible(p.z)).length+' Beispielknoten'}
function choose(i){selected=i;update()}
function filterLegend(){el('legend').replaceChildren(...ZONES.map((z,i)=>mkButton(z.name,()=>{active[i]=!active[i];if(!active[i]&&selected===i)selected=-1;filterLegend();update()},z.color,active[i])))}
function sync(){el('pause').textContent=paused?'▶ Drehen starten':'Ⅱ Drehen pausieren';el('pause').setAttribute('aria-pressed',String(paused));el('brightness').value=Math.round(glow*100);el('brightness-value').value=Math.round(glow*100)+'%';el('zoom').value=Math.round(scale*100);el('zoom-value').value=Math.round(scale*100)+'%'}
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);mouse={x:e.clientX,y:e.clientY,moved:false}});
canvas.addEventListener('pointermove',e=>{if(!mouse)return;let dx=e.clientX-mouse.x,dy=e.clientY-mouse.y;if(Math.abs(dx)+Math.abs(dy)>2)mouse.moved=true;yaw+=dx*.008;pitch=Math.max(-1.1,Math.min(1.1,pitch+dy*.008));mouse.x=e.clientX;mouse.y=e.clientY});
canvas.addEventListener('pointerup',e=>{if(!mouse)return;if(!mouse.moved){let r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let hit=labels.slice().reverse().find(a=>(x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h)||Math.hypot(x-a.cx,y-a.cy)<14);if(hit)choose(hit.z)}mouse=null});
canvas.addEventListener('pointercancel',()=>mouse=null);
canvas.addEventListener('wheel',e=>{e.preventDefault();scale=Math.max(.7,Math.min(1.45,scale-e.deltaY*.001));sync()},{passive:false});
el('search').addEventListener('input',e=>{query=e.target.value.trim().toLowerCase();if(selected>=0&&!visible(selected))selected=-1;update()});
el('brightness').addEventListener('input',e=>{glow=Number(e.target.value)/100;sync()});
el('zoom').addEventListener('input',e=>{scale=Number(e.target.value)/100;sync()});
el('pause').addEventListener('click',()=>{paused=!paused;sync()});
el('reset').addEventListener('click',()=>{yaw=-.32;pitch=.18;scale=1;glow=1;query='';el('search').value='';active=ZONES.map(()=>true);selected=-1;filterLegend();update();sync()});
el('clear').addEventListener('click',()=>choose(-1));
new ResizeObserver(resize).observe(canvas);resize();filterLegend();update();sync();requestAnimationFrame(draw);

window.demoBrain={zones:ZONES,center,points,edges,folds,visible,choose,state:()=>({glow,scale,paused,selected}),setZoom:s=>{scale=Math.max(.7,Math.min(1.45,s));sync()},resetCamera:null,startCanvas:()=>{resize();requestAnimationFrame(draw)}};
el('reset').addEventListener('click',()=>window.demoBrain.resetCamera?.());
