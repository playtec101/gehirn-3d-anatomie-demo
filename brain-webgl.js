import * as THREE from './vendor/three@0.187.0/index.js';
import {OrbitControls} from './vendor/three@0.187.0/addons/controls/OrbitControls.js/index.js';
import {EffectComposer} from './vendor/three@0.187.0/examples/jsm/postprocessing/EffectComposer.js/index.js';
import {RenderPass} from './vendor/three@0.187.0/examples/jsm/postprocessing/RenderPass.js/index.js';
import {UnrealBloomPass} from './vendor/three@0.187.0/examples/jsm/postprocessing/UnrealBloomPass.js/index.js';

function boot(){
 const A=window.demoBrain;
 if(!A){window.addEventListener('DOMContentLoaded',boot,{once:true});return;}
 const container=document.getElementById('webgl-renderer'),labelLayer=document.getElementById('webgl-labels'),fallback=document.getElementById('brain');
 let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});}catch(e){return;}
 // Model-local synthetic graph; no requests or real data.
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0x05060a);
 const scene=new THREE.Scene();scene.background=new THREE.Color('#05060a');scene.fog=new THREE.FogExp2('#05060a',.046);
 const camera=new THREE.PerspectiveCamera(42,1,.05,60);
 const initial=new THREE.Vector3(.08,-.13,6.6);camera.position.copy(initial);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.075;controls.autoRotate=true;controls.autoRotateSpeed=.55;controls.enablePan=false;controls.minDistance=4.4;controls.maxDistance=9.6;controls.target.set(0,0,0);controls.update();
 const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));const bloom=new UnrealBloomPass(new THREE.Vector2(1,1),.85,.45,.025);composer.addPass(bloom);
 const v=p=>new THREE.Vector3(p[0],-p[1],p[2]);
 const color=x=>new THREE.Color(x);
 const root=new THREE.Group();scene.add(root);
 // Translucent folded left and right hemispheres generated mathematically.
 const shells=[];
 for(const side of [-1,1]){
  const g=new THREE.SphereGeometry(1,72,48);
  const a=g.attributes.position;for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i),u=Math.atan2(z,x),t=Math.acos(Math.max(-1,Math.min(1,y))),q=1+.065*Math.sin(13*u+4*Math.sin(t*5))+.035*Math.cos(21*t-5*u);a.setXYZ(i,side*(.83+x*.81*q),-y*1.33*q,z*.92*q)}a.needsUpdate=true;g.computeVertexNormals();
  const mat=new THREE.MeshBasicMaterial({color:'#34436d',transparent:true,opacity:.11,depthWrite:false,side:THREE.DoubleSide});
  const shell=new THREE.Mesh(g,mat);root.add(shell);shells.push(shell);
 }
 const foldMat=new THREE.LineBasicMaterial({color:'#566ea1',transparent:true,opacity:.105,depthWrite:false,blending:THREE.AdditiveBlending});
 for(const path of A.folds){root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(path.map(v)),foldMat))}
 const groupByZone=[],nodes=[],raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
 for(let i=0;i<A.zones.length;i++){
  const z=A.zones[i],g=new THREE.Group();root.add(g);groupByZone.push(g);
  const q=A.points.filter(p=>p.z===i),buf=new THREE.BufferGeometry().setFromPoints(q.map(p=>v(p.p)));
  // Soft point glows in an additive layer and bright point cores.
  const pm=new THREE.PointsMaterial({color:z.color,size:.033,transparent:true,opacity:.86,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true});
  const pts=new THREE.Points(buf,pm);g.add(pts);
  const halo=new THREE.Points(buf,new THREE.PointsMaterial({color:z.color,size:.065,transparent:true,opacity:.16,depthWrite:false,blending:THREE.AdditiveBlending}));g.add(halo);
  const linepos=[];for(const e of A.edges.filter(e=>e.z===i)){let a=v(e.a),b=v(e.b),mid=a.clone().add(b).multiplyScalar(.5);mid.y+=e.bridge?.22:.025;mid.z+=.08;let curve=new THREE.QuadraticBezierCurve3(a,mid,b);let p=curve.getPoints(e.bridge?14:7);for(let n=0;n<p.length-1;n++)linepos.push(...p[n].toArray(),...p[n+1].toArray())}
  const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(linepos,3));
  const lm=new THREE.LineBasicMaterial({color:z.color,opacity:.24,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
  g.add(new THREE.LineSegments(geom,lm));
  const hub=new THREE.Mesh(new THREE.SphereGeometry(.052,20,16),new THREE.MeshBasicMaterial({color:z.color}));hub.position.copy(v(z.pos));hub.userData.zone=i;nodes.push(hub);g.add(hub);
  const aura=new THREE.Mesh(new THREE.SphereGeometry(.1,16,12),new THREE.MeshBasicMaterial({color:z.color,transparent:true,opacity:.12,depthWrite:false,blending:THREE.AdditiveBlending}));aura.position.copy(hub.position);g.add(aura);
  g.userData={pm,lm,halo,aura};
 }
 const goldMat=new THREE.LineBasicMaterial({color:'#ffd166',opacity:.72,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
 for(let i=0;i<9;i++){let h=(i-4)*.06;root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.84,h,.15),new THREE.Vector3(0,h+.23,.44),new THREE.Vector3(.84,h,.15)).getPoints(28)),goldMat))}
 const hubCore=new THREE.Mesh(new THREE.SphereGeometry(.065,24,18),new THREE.MeshBasicMaterial({color:'#ffd166'}));hubCore.position.copy(v(A.center.pos));hubCore.userData.zone=-1;nodes.push(hubCore);root.add(hubCore);
 const coreGlow=new THREE.Mesh(new THREE.SphereGeometry(.16,24,16),new THREE.MeshBasicMaterial({color:'#ffd166',transparent:true,opacity:.17,depthWrite:false,blending:THREE.AdditiveBlending}));coreGlow.position.copy(hubCore.position);root.add(coreGlow);
 const starPos=[],seed=()=>{let x=73801;return()=>{x=(1664525*x+1013904223)>>>0;return x/4294967296}};let random=seed();for(let i=0;i<1000;i++)starPos.push((random()-.5)*24,(random()-.5)*18,(random()-.5)*19);
 let st=new THREE.BufferGeometry();st.setAttribute('position',new THREE.Float32BufferAttribute(starPos,3));scene.add(new THREE.Points(st,new THREE.PointsMaterial({color:'#8fa7da',size:.013,transparent:true,opacity:.32,depthWrite:false})));
 const labels=[...A.zones.map((z,i)=>({z,i,pos:v(z.pos)})),{z:A.center,i:-1,pos:v(A.center.pos)}].map(it=>{let b=document.createElement('button');b.type='button';b.className='zone-label';b.textContent=it.z.name;b.style.setProperty('--label-border',it.z.color);b.addEventListener('click',()=>A.choose(it.i));labelLayer.append(b);return {...it,b}});
 fallback.hidden=true;container.hidden=false;labelLayer.hidden=false;container.append(renderer.domElement);window.__threeActive=true;document.documentElement.dataset.renderer='threejs';
 function resize(){const w=Math.max(container.clientWidth,1),h=Math.max(container.clientHeight,1);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();composer.setSize(w,h)}
 new ResizeObserver(resize).observe(container);resize();
 let press=null;renderer.domElement.addEventListener('pointerdown',e=>press=[e.clientX,e.clientY]);renderer.domElement.addEventListener('pointerup',e=>{if(!press||Math.hypot(e.clientX-press[0],e.clientY-press[1])>5){press=null;return}press=null;let rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);raycaster.setFromCamera(pointer,camera);let hits=raycaster.intersectObjects(nodes,false).filter(h=>h.object.userData.zone===-1||A.visible(h.object.userData.zone));if(hits.length)A.choose(hits[0].object.userData.zone)});
 let lastScale=1,guard=false;
 controls.addEventListener('change',()=>{if(guard)return;const s=Math.max(.7,Math.min(1.45,initial.length()/camera.position.length()));if(Math.abs(s-lastScale)>.015){lastScale=s;A.setZoom(s)}});
 A.resetCamera=()=>{guard=true;camera.position.copy(initial);controls.target.set(0,0,0);controls.update();guard=false;lastScale=1;};
 let stopped=false; function fallbackMode(){if(stopped)return;stopped=true;window.__threeActive=false;container.hidden=true;labelLayer.hidden=true;fallback.hidden=false;document.documentElement.dataset.renderer='canvas-fallback';A.startCanvas()}
 function frame(){if(stopped)return;try{const state=A.state();controls.autoRotate=!state.paused;
  if(Math.abs(state.scale-lastScale)>.01){guard=true;camera.position.setLength(initial.length()/state.scale);lastScale=state.scale;guard=false}
  controls.update();bloom.strength=.6*state.glow;bloom.radius=.4;goldMat.opacity=Math.min(.98,.65*state.glow);
  for(let i=0;i<groupByZone.length;i++){let g=groupByZone[i];g.visible=A.visible(i);let k=(state.selected===-1||state.selected===i?1:.5)*state.glow;g.userData.pm.opacity=Math.min(1,.84*k);g.userData.lm.opacity=Math.min(1,.24*k);g.userData.halo.material.opacity=.16*Math.min(k,2)}
  composer.render();
  for(let item of labels){let visible=item.i===-1||A.visible(item.i);item.b.hidden=!visible;if(!visible)continue;let p=item.pos.clone().project(camera);item.b.style.left=((p.x*.5+.5)*container.clientWidth)+'px';item.b.style.top=((-p.y*.5+.5)*container.clientHeight-12)+'px';item.b.classList.toggle('active',state.selected===item.i)}
  requestAnimationFrame(frame)
 }catch(err){console.warn('WebGL-Fallback:',err);fallbackMode()}}
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fallbackMode()});
 requestAnimationFrame(frame);
}
try{boot()}catch(err){console.warn('WebGL-Demo nicht verfügbar, Canvas-Ansicht bleibt aktiv.',err)}
