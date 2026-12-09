import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const root=document.querySelector('#game');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x89958b);scene.fog=new THREE.FogExp2(0x89958b,.022);
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.1,180);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xb9c9c4,0x263126,1.35));
const sun=new THREE.DirectionalLight(0xe4ddc4,2);sun.position.set(-25,40,15);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const mats={ground:new THREE.MeshStandardMaterial({color:0x26392b,roughness:1}),bark:new THREE.MeshStandardMaterial({color:0x49382a}),leaf:new THREE.MeshStandardMaterial({color:0x173b2a,roughness:1}),leaf2:new THREE.MeshStandardMaterial({color:0x244832}),rock:new THREE.MeshStandardMaterial({color:0x777e76,roughness:1}),berry:new THREE.MeshStandardMaterial({color:0x9b344b}),water:new THREE.MeshStandardMaterial({color:0x367f91,metalness:.1,roughness:.25}),wood:new THREE.MeshStandardMaterial({color:0x765238}),fire:new THREE.MeshStandardMaterial({color:0xff9a32,emissive:0xff5b0a,emissiveIntensity:2})};
const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220),mats.ground);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const grid=new THREE.GridHelper(220,55,0x52654d,0x344735);grid.position.y=.015;grid.material.opacity=.13;grid.material.transparent=true;scene.add(grid);
const player={x:0,z:0,yaw:0,hp:100,food:85,water:80,warm:75,wood:0,stone:0,berries:2,clean:0,herbs:0,axe:false,fire:false,shelter:false,day:1,hour:8,dead:false};
const objects=[];
function addTree(x,z,scale=1){const group=new THREE.Group();group.position.set(x,0,z);const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22*scale,.35*scale,2.4*scale,7),mats.bark);trunk.position.y=1.2*scale;trunk.castShadow=true;group.add(trunk);for(let i=0;i<3;i++){const cone=new THREE.Mesh(new THREE.ConeGeometry((1.45-i*.25)*scale,2.5*scale,7),i===1?mats.leaf2:mats.leaf);cone.position.y=(2.7+i*.95)*scale;cone.castShadow=true;group.add(cone);}scene.add(group);objects.push({kind:'tree',x,z,group,alive:true});}
function addRock(x,z){const mesh=new THREE.Mesh(new THREE.DodecahedronGeometry(.65+Math.random()*.35,0),mats.rock);mesh.position.set(x,.45,z);mesh.scale.set(1.2,.8,1);mesh.rotation.set(Math.random(),Math.random(),Math.random());mesh.castShadow=true;scene.add(mesh);objects.push({kind:'rock',x,z,mesh,alive:true});}
function addBerry(x,z){const g=new THREE.Group();g.position.set(x,0,z);const bush=new THREE.Mesh(new THREE.IcosahedronGeometry(.55,1),mats.leaf2);bush.position.y=.45;g.add(bush);for(let i=0;i<5;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.11,8,8),mats.berry);b.position.set(Math.sin(i*2)*.38,.55+(i%2)*.2,Math.cos(i*2)*.38);g.add(b)}scene.add(g);objects.push({kind:'berry',x,z,group:g,alive:true});}
function addWater(x,z){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(1.8,2.2,.12,16),mats.water);mesh.position.set(x,.06,z);scene.add(mesh);objects.push({kind:'water',x,z,mesh,alive:true});}
for(let i=0;i<105;i++){let x=(Math.random()-.5)*95,z=(Math.random()-.5)*95;if(Math.hypot(x,z)<7)continue;addTree(x,z,.75+Math.random()*.75);}
for(let i=0;i<43;i++){let x=(Math.random()-.5)*90,z=(Math.random()-.5)*90;if(Math.hypot(x,z)<5)continue;addRock(x,z);}
for(let i=0;i<19;i++){let x=(Math.random()-.5)*75,z=(Math.random()-.5)*75;if(Math.hypot(x,z)<4)continue;addBerry(x,z);}
addWater(12,-15);addWater(-28,18);
const fireLight=new THREE.PointLight(0xff8a35,0,13);fireLight.position.set(0,1.4,0);scene.add(fireLight);
let fireMesh=null,house=null;
const el=id=>document.getElementById(id);
function msg(t){el('message').textContent=t;}
function ui(){for(const k of ['hp','food','water','warm'])el(k).style.width=Math.max(0,player[k])+'%';for(const k of ['wood','stone','berries','clean','herbs'])el(k).textContent=player[k];el('axe').textContent=player.axe?'Áno':'Nie';el('clock').textContent=`DEŇ ${player.day} · ${String(player.hour).padStart(2,'0')}:00`;}
function nearest(){let found=null,d=4.2;for(const o of objects){if(!o.alive)continue;let dist=Math.hypot(o.x-player.x,o.z-player.z);if(dist<d){d=dist;found=o;}}return found;}
function tick(n=1){for(let i=0;i<n&&!player.dead;i++){player.hour++;player.food-=2;player.water-=2;player.warm-=player.fire?0:1.5;if(player.hour>=22){player.hour=6;player.day++;player.hp-=player.shelter?0:9;player.warm=player.fire?Math.min(100,player.warm+20):player.warm-10;msg(player.shelter?'Úkryt ťa ochránil počas noci.':'Prežila si noc, ale zima ťa oslabila.');}if(player.food<=0)player.hp-=3;if(player.water<=0)player.hp-=4;if(player.warm<=0)player.hp-=3;player.hp=Math.min(100,player.hp);}for(const k of ['hp','food','water','warm'])player[k]=Math.max(0,player[k]);if(player.hp<=0){player.dead=true;el('panel').style.display='flex';el('paneltext').textContent=`Prežila si ${player.day} dní. Skús inú stratégiu.`;}ui();}
el('interact').onclick=()=>{if(player.dead)return;const o=nearest();if(!o){msg('Nič v dosahu. Priblíž sa k stromu, skale, bobuľovému kríku alebo vode.');return;}o.alive=false;if(o.kind==='tree'){player.wood+=player.axe?4:2;o.group.visible=false;msg('Nazbierala si drevo.');}if(o.kind==='rock'){player.stone+=2;o.mesh.visible=false;msg('Získala si dva kamene.');}if(o.kind==='berry'){player.berries+=3;o.group.visible=false;msg('Nazbierala si lesné bobule.');}if(o.kind==='water'){player.clean+=3;msg('Nabrala si čistú vodu.');}tick();}
el('eat').onclick=()=>{if(player.berries){player.berries--;player.food=Math.min(100,player.food+20);msg('Zjedla si lesné bobule.');tick();}else msg('Nemáš jedlo.');ui();};
el('drink').onclick=()=>{if(player.clean){player.clean--;player.water=Math.min(100,player.water+30);msg('Napila si sa vody.');tick();}else msg('Nemáš vodu.');ui();};
el('rest').onclick=()=>{player.hp=Math.min(100,player.hp+(player.shelter?20:5));msg('Oddýchla si si.');tick(2);};
function craft(cost,fn){if(Object.entries(cost).some(([k,v])=>player[k]<v)){msg('Nemáš dostatok surovín.');return;}for(const [k,v] of Object.entries(cost))player[k]-=v;fn();ui();}
el('craftaxe').onclick=()=>craft({wood:3,stone:2},()=>{player.axe=true;msg('Vyrobila si sekeru. Drevo teraz zbieraš rýchlejšie.');});
el('craftfire').onclick=()=>{if(player.fire){msg('Oheň už horí.');return;}craft({wood:5,stone:2},()=>{player.fire=true;fireLight.intensity=2.6;fireMesh=new THREE.Mesh(new THREE.ConeGeometry(.45,1.3,7),mats.fire);fireMesh.position.set(player.x,.7,player.z);scene.add(fireMesh);msg('Rozložila si oheň.');});};
el('crafthouse').onclick=()=>{if(player.shelter){msg('Úkryt už máš.');return;}craft({wood:10,stone:5},()=>{player.shelter=true;const g=new THREE.Group();const base=new THREE.Mesh(new THREE.BoxGeometry(4,2.6,3.5),mats.wood);base.position.y=1.3;g.add(base);const roof=new THREE.Mesh(new THREE.ConeGeometry(3.2,2,4),mats.bark);roof.rotation.y=Math.PI/4;roof.position.y=3.3;g.add(roof);g.position.set(player.x+3,0,player.z+3);scene.add(g);house=g;msg('Postavila si drevený úkryt!');});};
const stick=el('stick'),nub=el('nub');let joy={x:0,y:0},active=false,pointer=null;
stick.addEventListener('pointerdown',e=>{active=true;pointer=e.pointerId;stick.setPointerCapture(pointer);updateJoy(e);});
stick.addEventListener('pointermove',e=>{if(active&&e.pointerId===pointer)updateJoy(e);});
function updateJoy(e){const r=stick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.min(44,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);joy.x=Math.cos(a)*len/44;joy.y=Math.sin(a)*len/44;nub.style.transform=`translate(${joy.x*42}px,${joy.y*42}px)`;}
function endJoy(){active=false;joy.x=joy.y=0;nub.style.transform='';}
stick.addEventListener('pointerup',endJoy);stick.addEventListener('pointercancel',endJoy);
let last=performance.now(),moveCount=0;
function animate(now){requestAnimationFrame(animate);const dt=Math.min(.04,(now-last)/1000);last=now;
if(!player.dead){const speed=4.2;player.x+=Math.sin(camera.rotation.y)*joy.y*speed*dt+Math.cos(camera.rotation.y)*joy.x*speed*dt;player.z+=Math.cos(camera.rotation.y)*joy.y*speed*dt-Math.sin(camera.rotation.y)*joy.x*speed*dt;moveCount+=dt;if(moveCount>18){moveCount=0;tick();} }
camera.position.set(player.x,1.7,player.z);camera.rotation.order='YXZ';camera.rotation.y=player.yaw;camera.rotation.x=0;
renderer.render(scene,camera);}
let lookStart=null;renderer.domElement.addEventListener('pointerdown',e=>{if(e.clientX<innerWidth*.45)return;lookStart={x:e.clientX,y:e.clientY,id:e.pointerId};renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener('pointermove',e=>{if(lookStart&&e.pointerId===lookStart.id){player.yaw-=(e.clientX-lookStart.x)*.006;lookStart.x=e.clientX;}});
renderer.domElement.addEventListener('pointerup',()=>lookStart=null);renderer.domElement.addEventListener('pointercancel',()=>lookStart=null);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
el('restart').onclick=()=>location.reload();
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
ui();requestAnimationFrame(animate);
