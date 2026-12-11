import * as Phaser from "https://cdn.jsdelivr.net/npm/phaser@3.90.0/+esm";

(() => {
"use strict";
const $=id=>document.getElementById(id);
const world={people:[],titans:[],resources:[],buildings:[],groups:[],spawnTimes:[],width:52000,height:40000,day:1,minutes:480,paused:false,speed:1,selected:null,selectedGroup:null};
const first=["Ари","Мика","Леон","Эли","Рен","Нора","Кай","Сена","Тео","Лина","Юн","Эмма","Итан","Мира","Ася","Даниэль","Рэй","Ирис","Марк","Лея","Том","Софи"];
const last=["Вальд","Рейн","Келлер","Моро","Харт","Фогель","Линд","Бауэр","Кроу","Берн"];
const jobs=["собиратель","охотник","ремесленник","земледелец","строитель","торговец","исследователь","без занятия"];
const traits=["любознательный","осторожный","общительный","упрямый","спокойный","смелый","заботливый","замкнутый"];
const goals=["найти безопасное место","создать семью","построить дом","стать известным","исследовать мир","найти друзей","выжить"];
const cfg={type:Phaser.AUTO,parent:"game",backgroundColor:"#173f68",pixelArt:false,roundPixels:true,scale:{mode:Phaser.Scale.RESIZE,width:window.innerWidth,height:window.innerHeight},render:{antialias:true,pixelArt:false,powerPreference:"low-power"},fps:{target:30,forceSetTimeOut:true},scene:{create,update}};
const game=new Phaser.Game(cfg);let camera,peopleLayer,resourcesLayer,buildingsLayer,night,weatherOverlay,weatherFx,sceneRef,lastTick=0,islandPolygon=[],landPolygons=[],grassPolygons=[],minMapZoom=.006,maxMapZoom=4,weatherMode=0,zoomHold=0,zoomFrame=0,groupEditId=null;
function create(){
 sceneRef=this;camera=this.cameras.main;const root=this.add.container(0,0);camera.setBounds(0,0,world.width,world.height);
 const fit=Math.min(this.scale.width/(world.width*.94),this.scale.height/(world.height*.94));camera.setZoom(Math.max(.035,fit*2.4));camera.centerOn(26000,20000);minMapZoom=Math.max(.006,fit*.62);maxMapZoom=4;
 this.add.rectangle(26000,20000,52000,40000,0x17466b).setDepth(-10000);
 landPolygons=[];grassPolygons=[];
 const islands=[{x:13000,y:10000,rx:7800,ry:5900},{x:39000,y:10000,rx:7800,ry:5900},{x:13000,y:30000,rx:7800,ry:5900},{x:39000,y:30000,rx:7800,ry:5900}];
 islands.forEach((island,index)=>{
  const w=1600,h=1200,outer=[],inner=[];
  for(let i=0;i<96;i++){const a=i/96*Math.PI*2,q=1+Math.sin(a*5+index)*.045+Math.cos(a*9)*.03+(Math.random()-.5)*.025;outer.push({x:island.x+Math.cos(a)*island.rx*q,y:island.y+Math.sin(a)*island.ry*q});}
  outer.forEach(p=>inner.push({x:island.x+(p.x-island.x)*.94,y:island.y+(p.y-island.y)*.94}));landPolygons.push(outer);grassPolygons.push(inner);
  const tx=this.textures.createCanvas("land-"+index,w,h),c=tx.getContext(),px=x=>(x-island.x+island.rx)/(2*island.rx)*w,py=y=>(y-island.y+island.ry)/(2*island.ry)*h;
  const path=poly=>{c.beginPath();poly.forEach((p,i)=>i?c.lineTo(px(p.x),py(p.y)):c.moveTo(px(p.x),py(p.y)));c.closePath();};
  path(outer);c.fillStyle="#c7b58b";c.fill();path(inner);c.save();c.clip();
  const colors=[["#71865d","#87966b","#667d54"],["#75875d","#a29a70","#647a55"],["#6b805a","#8b9669","#6a7852"],["#7a895f","#a39a73","#687c57"]][index];c.fillStyle=colors[0];c.fillRect(0,0,w,h);
  for(let k=0;k<150;k++){const x=Math.random()*w,y=Math.random()*h,r=12+Math.random()*65;c.globalAlpha=.2;c.fillStyle=colors[k%3];c.beginPath();c.ellipse(x,y,r*1.7,r,Math.random(),0,Math.PI*2);c.fill();}
  for(let k=0;k<3;k++){const p=randomPolyPoint(inner),x=px(p.x),y=py(p.y),r=28+Math.random()*38;c.globalAlpha=1;c.fillStyle="#b6a77e";c.beginPath();c.ellipse(x,y,r+6,r*.65+6,.2,0,Math.PI*2);c.fill();c.fillStyle="#218bb3";c.beginPath();c.ellipse(x,y,r,r*.65,.2,0,Math.PI*2);c.fill();}
  for(let k=0;k<480;k++){const p=randomPolyPoint(inner),x=px(p.x),y=py(p.y),r=4+Math.random()*9;c.globalAlpha=1;c.fillStyle=k%4?"#315537":"#24462f";c.beginPath();c.arc(x+2,y+3,r*1.2,0,Math.PI*2);c.fill();c.fillStyle=k%3?"#65864d":"#7b9258";c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
  for(let k=0;k<90;k++){const p=randomPolyPoint(inner),x=px(p.x),y=py(p.y),r=7+Math.random()*20;c.fillStyle="#5d6859";c.beginPath();c.moveTo(x-r,y+r);c.lineTo(x,y-r);c.lineTo(x+r,y+r);c.closePath();c.fill();c.fillStyle="#b9b9a4";c.beginPath();c.moveTo(x-r*.15,y-r*.3);c.lineTo(x,y-r);c.lineTo(x+r*.25,y-r*.25);c.closePath();c.fill();}
  c.restore();path(outer);c.strokeStyle="#e3d0a4";c.lineWidth=4;c.stroke();tx.refresh();this.add.image(island.x,island.y,"land-"+index).setDisplaySize(island.rx*2.12,island.ry*2.12).setDepth(-9000+index);
 });
 createNodeTextures(this);resourcesLayer=this.add.container(0,0);root.add(resourcesLayer);buildingsLayer=this.add.container(0,0);root.add(buildingsLayer);peopleLayer=this.add.container(0,0);root.add(peopleLayer);createResources();
 night=this.add.rectangle(0,0,this.scale.width,this.scale.height,0x10152b,0).setOrigin(0).setScrollFactor(0).setDepth(2000);weatherOverlay=this.add.rectangle(0,0,this.scale.width,this.scale.height,0xb8c7c2,0).setOrigin(0).setScrollFactor(0).setDepth(2001);weatherFx=this.add.graphics().setScrollFactor(0).setDepth(2002);this.scale.on("resize",s=>{night.setSize(s.width,s.height);weatherOverlay.setSize(s.width,s.height);});
 installTouchCamera(this);$("spawn").onclick=()=>spawnPerson();$("pause").onclick=togglePause;$("speed").onclick=cycleSpeed;$("close").onclick=()=>{$("inspect").classList.remove("show");if(world.selected?.ring)world.selected.ring.setVisible(false);world.selected=null;};bindZoomHold($("zoomIn"),1);bindZoomHold($("zoomOut"),-1);$("weather").onclick=cycleWeather;$("bless").onclick=()=>{world.people.filter(p=>p.alive).forEach(p=>{p.health=100;p.hunger=10;p.energy=100;});if(world.selected)$("personData").innerHTML=personDetails(world.selected);};
 $("god-menu-button").onclick=()=> $("god-panel").classList.toggle("open");$("god-panel-close").onclick=()=> $("god-panel").classList.remove("open");$("createGroup").onclick=()=>openGroupEditor();$("editGroup").onclick=()=>{const g=world.groups.find(q=>q.id===world.selectedGroup);if(g)openGroupEditor(g);};$("addToGroup").onclick=assignSelectedToGroup;$("saveGroup").onclick=saveGroup;$("cancelGroup").onclick=closeGroupEditor;
 updateHud();updateGroupsUI();lastTick=this.time.now;
}
function randomPolyPoint(poly){let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;for(const p of poly){minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y);}for(let i=0;i<120;i++){const x=Phaser.Math.Between(minX,maxX),y=Phaser.Math.Between(minY,maxY);if(pointInPoly(x,y,poly))return{x,y};}return poly[0];}
function createNodeTextures(scene){
 const make=(key,w,h,fn)=>{const t=scene.textures.createCanvas(key,w,h),c=t.getContext();fn(c);t.refresh();};
 make("node-tree",80,110,c=>{c.fillStyle="#493222";c.fillRect(34,54,12,52);[[40,30,30],[21,48,22],[59,48,22]].forEach(a=>{c.fillStyle="#315536";c.beginPath();c.arc(a[0],a[1],a[2],0,Math.PI*2);c.fill();});c.fillStyle="#759354";c.beginPath();c.arc(40,28,21,0,Math.PI*2);c.fill();});
 make("node-food",60,60,c=>{c.fillStyle="#37633e";c.beginPath();c.arc(30,30,26,0,Math.PI*2);c.fill();c.fillStyle="#bf4050";[[18,24],[39,23],[29,42]].forEach(p=>{c.beginPath();c.arc(p[0],p[1],7,0,Math.PI*2);c.fill();});});
 make("node-stone",60,55,c=>{c.fillStyle="#878d87";c.beginPath();c.moveTo(4,50);c.lineTo(18,8);c.lineTo(42,4);c.lineTo(57,50);c.closePath();c.fill();});
}
function installTouchCamera(scene){
 const canvas=scene.game.canvas;
 canvas.style.touchAction="none";
 let points=new Map(),lastMid=null,lastDistance=0;
 const local=t=>{const r=canvas.getBoundingClientRect();return{x:(t.clientX-r.left)*scene.scale.width/r.width,y:(t.clientY-r.top)*scene.scale.height/r.height};};
 const getTouches=e=>Array.from(e.touches).map(t=>({id:t.identifier,...local(t)}));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const midpoint=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
 const start=e=>{
  const ts=getTouches(e);points=new Map(ts.map(p=>[p.id,p]));
  if(ts.length===1){lastMid={x:ts[0].x,y:ts[0].y};lastDistance=0;}
  else if(ts.length>=2){lastMid=midpoint(ts[0],ts[1]);lastDistance=dist(ts[0],ts[1]);}
 };
 const move=e=>{
  if(!e.touches.length)return;
  e.preventDefault();
  const ts=getTouches(e);
  if(ts.length===1){
   const p=ts[0];
   if(lastMid){camera.scrollX-=(p.x-lastMid.x)/camera.zoom;camera.scrollY-=(p.y-lastMid.y)/camera.zoom;}
   lastMid={x:p.x,y:p.y};lastDistance=0;
  }else{const a=ts[0],b=ts[1],mid=midpoint(a,b);lastMid=mid;lastDistance=dist(a,b);}
 };
 const end=e=>{
  const ts=getTouches(e);
  if(ts.length===1){lastMid={x:ts[0].x,y:ts[0].y};lastDistance=0;}
  else if(ts.length>=2){lastMid=midpoint(ts[0],ts[1]);lastDistance=dist(ts[0],ts[1]);}
  else{lastMid=null;lastDistance=0;points.clear();}
 };
 canvas.addEventListener("touchstart",start,{passive:false});
 canvas.addEventListener("touchmove",move,{passive:false});
 canvas.addEventListener("touchend",end,{passive:false});
 canvas.addEventListener("touchcancel",end,{passive:false});
}
function pointInPoly(x,y,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(((a.y>y)!==(b.y>y))&&(x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x))inside=!inside;}return inside;}
function isOnIsland(x,y){return landPolygons.some(poly=>pointInPoly(x,y,poly));}
function isOnGrass(x,y){return grassPolygons.some(poly=>pointInPoly(x,y,poly));}
function findSpawnPoint(){for(let i=0;i<500;i++){const x=Phaser.Math.Between(500,51500),y=Phaser.Math.Between(500,39500);if(isOnGrass(x,y))return{x,y};}return{x:world.width/2,y:world.height/2};}
function spawnPerson(){const now=Date.now();world.spawnTimes=world.spawnTimes.filter(t=>now-t<480000);if(world.spawnTimes.length>=2){const left=Math.ceil((480000-(now-world.spawnTimes[0]))/60000);$("hint").textContent="Можно создать только двух жителей за 8 минут. Подожди ещё "+left+" мин.";updateSpawnButton();return;}if(world.people.length>=200){$("hint").textContent="Достигнут предел прототипа: 500 жителей.";return;}
 world.spawnTimes.push(now);const pos=findSpawnPoint();const p={id:world.people.length+1,name:Phaser.Utils.Array.GetRandom(first)+" "+Phaser.Utils.Array.GetRandom(last),age:Phaser.Math.Between(16,58),sex:Phaser.Utils.Array.GetRandom(["Мужчина","Женщина"]),job:Phaser.Utils.Array.GetRandom(jobs),trait:Phaser.Utils.Array.GetRandom(traits),goal:Phaser.Utils.Array.GetRandom(goals),x:pos.x,y:pos.y,hunger:Phaser.Math.Between(8,35),energy:Phaser.Math.Between(55,100),social:Phaser.Math.Between(15,75),friends:0,activity:"осматривается",alive:true,move:null,health:100,relationships:[],history:["Появился в этом мире."],inventory:{wood:0,stone:0,food:0},home:null,subjectsOfYmir:Math.random()<.18,hasTitanPower:false,portrait:makePortrait()};
 const body=sceneRef.add.graphics();body.fillStyle(0x25251f,1).fillRoundedRect(-11,12,22,34,7);body.fillStyle(Phaser.Utils.Array.GetRandom([0xe2c49a,0xc58c68,0x9b694e,0xf0d7b2]),1).fillCircle(0,-2,12);body.fillStyle(0x29251f,1).fillEllipse(0,-12,23,12);body.fillStyle(0x171717,1).fillCircle(-4,-3,1.8).fillCircle(4,-3,1.8);body.lineStyle(2,0x101810,1).strokeRoundedRect(-11,12,22,34,7);
 const label=sceneRef.add.text(0,49,p.name,{fontFamily:"Arial",fontSize:"190px",fontStyle:"bold",color:"#fff7df",stroke:"#263020",strokeThickness:22}).setOrigin(.5,0);label.setVisible(camera.zoom>=.28);
 const ring=sceneRef.add.graphics();ring.lineStyle(12,0xf0d58a,1).strokeEllipse(0,18,130,154);ring.setVisible(false);
 const sprite=sceneRef.add.container(p.x,p.y,[ring,body,label]).setSize(40,65).setDepth(p.y);sprite.setScale(1);sprite.setVisible(camera.zoom>=.012);sprite.setInteractive(new Phaser.Geom.Rectangle(-140,-140,280,300),Phaser.Geom.Rectangle.Contains);
 sprite.on("pointerdown",()=>selectPerson(p));
 p.sprite=sprite;world.people.push(p);startWander(p);camera.pan(p.x,p.y,550,"Sine.easeOut");updateSpawnButton();$("hint").textContent=p.name+" появился на одном из островов.";updateHud();}
function startWander(p){
 if(world.paused||!p.alive||!p.sprite||p.move?.isPlaying())return;
 if(p.energy<24){p.activity="отдыхает";p.energy=Math.min(100,p.energy+8);p.restTimer=sceneRef.time.delayedCall(2600,()=>{p.move=null;startWander(p);});return;}
 if(p.hunger>48){const food=nearestResource(p,"food",2800);if(food){moveToResource(p,food);return;}p.activity="ищет пищу";}
 if(p.inventory.wood>=8&&p.inventory.stone>=4&&!p.home)buildHome(p);
 if(!p.home&&p.inventory.wood<8&&Math.random()<.55){const n=nearestResource(p,"wood",2800);if(n){moveToResource(p,n);return;}}
 if(p.inventory.stone<4&&Math.random()<.3){const n=nearestResource(p,"stone",2500);if(n){moveToResource(p,n);return;}}
 if(p.social>70){const other=world.people.find(q=>q!==p&&q.alive&&Phaser.Math.Distance.Between(p.x,p.y,q.x,q.y)<700);if(other){p.activity="общается с "+other.name;p.social=Math.max(0,p.social-12);other.social=Math.max(0,other.social-12);if(!p.relationships.includes(other.id)){p.relationships.push(other.id);other.relationships.push(p.id);p.friends++;other.friends++;p.history.push("Познакомился с "+other.name+".");other.history.push("Познакомился с "+p.name+".");}}}
 const target=findNearestGrass(p.x+Phaser.Math.Between(-850,850),p.y+Phaser.Math.Between(-650,650));p.activity=p.home?"исследует окрестности":"ищет место для поселения";movePerson(p,target.x,target.y,Phaser.Math.Between(5500,11000));
}
function movePerson(p,x,y,duration,done){p.move=sceneRef.tweens.add({targets:p.sprite,x,y,duration,ease:"Sine.easeInOut",onUpdate:()=>{p.x=p.sprite.x;p.y=p.sprite.y;p.sprite.setDepth(p.y);},onComplete:()=>{p.x=x;p.y=y;p.move=null;if(done)done();else if(!world.paused)startWander(p);}});}
function nearestResource(p,type,maxDist){let best=null,bd=maxDist;for(const n of world.resources){if(n.type!==type||n.amount<=0)continue;const d=Phaser.Math.Distance.Between(p.x,p.y,n.x,n.y);if(d<bd){best=n;bd=d;}}return best;}
function moveToResource(p,n){p.activity=n.type==="food"?"собирает ягоды":n.type==="wood"?"добывает древесину":"добывает камень";const d=Phaser.Math.Distance.Between(p.x,p.y,n.x,n.y);movePerson(p,n.x,n.y,Math.max(1200,d*5),()=>{if(!p.alive)return;if(n.amount>0){n.amount--;if(n.type==="food"){p.hunger=Math.max(0,p.hunger-42);p.inventory.food++;p.history.push("Нашёл пищу и утолил голод.");}if(n.type==="wood"){p.inventory.wood+=2;p.history.push("Добыл древесину.");}if(n.type==="stone"){p.inventory.stone+=2;p.history.push("Добыл камень.");}if(n.amount===0){n.sprite?.destroy();world.resources=world.resources.filter(r=>r!==n);p.history.push(n.type==="wood"?"Срубил дерево — оно исчезло с карты.":"Ресурс полностью собран.");}}if(!world.paused)startWander(p);});}
function findNearestGrass(x,y){if(isOnGrass(x,y))return{x,y};for(let r=150;r<5000;r+=150)for(let a=0;a<16;a++){const ang=a/16*Math.PI*2,tx=x+Math.cos(ang)*r,ty=y+Math.sin(ang)*r;if(isOnGrass(tx,ty))return{x:tx,y:ty};}return findSpawnPoint();}
function buildHome(p){p.inventory.wood-=8;p.inventory.stone-=4;p.home=true;p.activity="построил жилище";const g=sceneRef.add.graphics();g.fillStyle(0x5b3824,1).fillRect(-75,-48,150,96);g.fillStyle(0x8a4b32,1).fillTriangle(-95,-45,0,-125,95,-45);g.fillStyle(0x2a211b,1).fillRect(-17,8,34,40);g.lineStyle(7,0x2d2118,1).strokeRect(-75,-48,150,96);const h=sceneRef.add.container(p.x+Phaser.Math.Between(-180,180),p.y+Phaser.Math.Between(-180,180),[g]).setDepth(p.y-1);buildingsLayer.add(h);world.buildings.push({x:h.x,y:h.y,owner:p.id});p.history.push("Построил первое жилище.");}
function createResources(){for(const type of ["food","wood","stone"]){const count=type==="food"?48:type==="wood"?160:32;for(let i=0;i<count;i++){const pos=findSpawnPoint(),key=type==="wood"?"node-tree":type==="food"?"node-food":"node-stone",sprite=sceneRef.add.image(pos.x,pos.y,key).setDepth(pos.y-2);sprite.setDisplaySize(type==="wood"?92:type==="food"?54:52,type==="wood"?124:type==="food"?54:48);resourcesLayer.add(sprite);world.resources.push({type,x:pos.x,y:pos.y,amount:type==="food"?3:type==="wood"?1:8,sprite});}}}
function makePortrait(){const skins=["#f1c9a5","#d9a27e","#a96f50","#f0d8bf","#bd8464"],hairs=["#2a211d","#4a3026","#b68b45","#17191e","#7b4930"],shirts=["#344b5a","#6b443d","#455b42","#4b4263","#b5a58a"],skin=Phaser.Utils.Array.GetRandom(skins),hair=Phaser.Utils.Array.GetRandom(hairs),shirt=Phaser.Utils.Array.GetRandom(shirts),bg=Phaser.Utils.Array.GetRandom(["#344a50","#4a4a3d","#39465c","#625047"]);const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 380"><defs><linearGradient id="bg" x2="0" y2="1"><stop stop-color="${bg}"/><stop offset="1" stop-color="#151a1c"/></linearGradient><radialGradient id="skin"><stop stop-color="${skin}"/><stop offset="1" stop-color="#9b644d"/></radialGradient><linearGradient id="cloth" x2="0" y2="1"><stop stop-color="${shirt}"/><stop offset="1" stop-color="#171b20"/></linearGradient></defs><rect width="320" height="380" fill="url(#bg)"/><path d="M0 280 Q160 210 320 280 V380 H0" fill="#111719" opacity=".55"/><path d="M45 380 Q50 275 125 265 L195 265 Q270 275 275 380" fill="url(#cloth)"/><path d="M126 260 L160 310 L194 260" fill="#d5d0c2" opacity=".8"/><rect x="132" y="220" width="56" height="70" rx="22" fill="${skin}"/><ellipse cx="160" cy="160" rx="91" ry="116" fill="url(#skin)"/><path d="M68 157 Q48 37 154 28 Q270 22 253 155 L240 108 Q215 69 170 75 Q119 69 84 111Z" fill="${hair}"/><path d="M75 140 Q58 185 82 236 Q52 218 54 161Z M245 135 Q264 190 238 238 Q272 218 266 157Z" fill="${hair}"/><path d="M105 150 Q127 136 145 150 M176 150 Q197 136 216 150" stroke="#493329" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="126" cy="166" rx="12" ry="9" fill="#f3eee5"/><ellipse cx="194" cy="166" rx="12" ry="9" fill="#f3eee5"/><circle cx="128" cy="166" r="5" fill="#4d6b70"/><circle cx="192" cy="166" r="5" fill="#4d6b70"/><circle cx="129" cy="166" r="2.5" fill="#15191a"/><circle cx="193" cy="166" r="2.5" fill="#15191a"/><path d="M160 170 Q147 202 160 205 Q173 204 160 170" fill="#a96f59" opacity=".7"/><path d="M137 226 Q160 240 183 226" stroke="#713f3b" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M91 116 Q120 55 164 62 Q218 58 232 116 Q194 84 157 91 Q118 86 91 116" fill="${hair}"/><rect x="8" y="8" width="304" height="364" rx="12" fill="none" stroke="#ffffff" stroke-opacity=".2" stroke-width="2"/></svg>`;return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);}
function personDetails(p){const bar=(name,value)=>`<div class="stat-row"><div><span>${name}</span><b>${Math.round(value)}%</b></div><i><em style="width:${Math.max(0,Math.min(100,value))}%"></em></i></div>`;return `<img class="portrait" src="${p.portrait}" alt="Портрет ${p.name}"><div class="person-meta">Возраст: ${p.age} лет · ${p.sex}<br>Занятие: ${p.job}<br>Характер: ${p.trait}<br>Цель: ${p.goal}</div><hr><b>СОСТОЯНИЕ</b><br>${p.activity}${bar("Здоровье",p.health)}${bar("Энергия",p.energy)}${bar("Сытость",100-p.hunger)}${bar("Общение",100-p.social)}<hr><b>РЕСУРСЫ</b><br>Древесина: ${p.inventory.wood} · Камень: ${p.inventory.stone}<br>Жилище: ${p.home?"Есть":"Нет"}<br>Команда: ${p.groupId?(world.groups.find(g=>g.id===p.groupId)?.name||"—"):"Нет"}<br>Друзья: ${p.friends}<br>Происхождение: ${p.subjectsOfYmir?"Подданный Имир":"Иная линия"}<br>Сила титана: Нет<hr><b>ПОСЛЕДНИЕ СОБЫТИЯ</b><br>${p.history.slice(-4).join("<br>")}`;}
function simulateNeeds(minutes){
 const night=world.minutes>=1260||world.minutes<360;
 for(const p of world.people){if(!p.alive)continue;
  p.hunger=Math.min(100,p.hunger+minutes*.008);
  p.social=Math.min(100,p.social+minutes*.025);
  if(night){p.energy=Math.min(100,p.energy+minutes*.13);if(p.energy<90)p.activity="спит";}
  else p.energy=Math.max(0,p.energy-minutes*(p.activity==="отдыхает"?.006:.014));
  if(p.hunger>85){p.health=Math.max(0,p.health-minutes*.018);p.activity="сильно голоден";}
  if(p.hunger<30&&p.health<100)p.health=Math.min(100,p.health+minutes*.008);
  if(p.energy<8&&p.health>0)p.health=Math.max(0,p.health-minutes*.02);
  if(p.health<=0){p.alive=false;p.activity="умер";p.history.push("Умер в день "+world.day+".");p.sprite.setAlpha(.35);}
 }
 const living=world.people.filter(p=>p.alive),cellSize=120,grid=new Map();
 for(const p of living){const gx=Math.floor(p.x/cellSize),gy=Math.floor(p.y/cellSize),key=gx+":"+gy;let bucket=grid.get(key);if(!bucket)grid.set(key,bucket=[]);bucket.push(p);}
 for(const a of living){const gx=Math.floor(a.x/cellSize),gy=Math.floor(a.y/cellSize);for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){const bucket=grid.get((gx+ox)+":"+(gy+oy));if(!bucket)continue;for(const b of bucket){if(b.id<=a.id)continue;if(Phaser.Math.Distance.Between(a.x,a.y,b.x,b.y)<40&&Math.random()<.025){if(!a.relationships.includes(b.id)){a.relationships.push(b.id);b.relationships.push(a.id);a.friends++;b.friends++;a.history.push("Познакомился с "+b.name+".");b.history.push("Познакомился с "+a.name+".");}a.social=Math.max(0,a.social-5);b.social=Math.max(0,b.social-5);}}}}
}
function selectPerson(p){if(world.selected?.ring)world.selected.ring.setVisible(false);world.selected=p;p.ring?.setVisible(true);$("personName").textContent=p.name;$("personData").innerHTML=personDetails(p);$("inspect").classList.add("show");camera.pan(p.x,p.y,650,"Sine.easeOut");}
function togglePause(){world.paused=!world.paused;if(world.paused){sceneRef.tweens.pauseAll();$("pause").textContent="▶ ПРОДОЛЖИТЬ";}else{sceneRef.tweens.resumeAll();$("pause").textContent="Ⅱ ПАУЗА";world.people.forEach(p=>{if(!p.move||!p.move.isPlaying())startWander(p);});}updateHud();}
function cycleSpeed(){world.speed=world.speed===1?2:1;$("speed").textContent="×"+world.speed;sceneRef.tweens.timeScale=world.speed;}
function cycleWeather(){weatherMode=(weatherMode+1)%3;const names=["Ясно","Дождь","Туман"];$("weather").textContent="ПОГОДА: "+names[weatherMode];weatherOverlay.setFillStyle(weatherMode===2?0xb8c7c2:0x6f9db5,1);weatherOverlay.setAlpha(weatherMode===1?.07:weatherMode===2?.17:0);weatherFx.setVisible(weatherMode===1);$("hint").textContent="Бог изменил погоду: "+names[weatherMode]+".";}
function updateAtmosphere(){const h=world.minutes/60;const nightLevel=h>=20||h<5?.34:h>=18?.16:h<7?.12:0;night.setAlpha(nightLevel);}
function drawWeather(t){if(weatherMode!==1||!weatherFx)return;weatherFx.clear();weatherFx.lineStyle(2,0xd5e8ef,.5);for(let i=0;i<72;i++){const x=(i*113+t*.28)%sceneRef.scale.width,y=(i*179+t*.72)%sceneRef.scale.height;weatherFx.lineBetween(x,y,x-9,y+22);}}
function zoom(f){camera.setZoom(Phaser.Math.Clamp(camera.zoom*f,minMapZoom,maxMapZoom));updateHud();}
function bindZoomHold(button,direction){const stop=()=>{zoomHold=0;if(zoomFrame)cancelAnimationFrame(zoomFrame);zoomFrame=0;};const run=()=>{if(!zoomHold)return;const now=performance.now(),dt=Math.min(40,now-(run.last||now));run.last=now;camera.setZoom(Phaser.Math.Clamp(camera.zoom*Math.exp(direction*dt*.00105),minMapZoom,maxMapZoom));updateHud();zoomFrame=requestAnimationFrame(run);};button.addEventListener("pointerdown",e=>{e.preventDefault();stop();zoomHold=direction;run.last=performance.now();zoomFrame=requestAnimationFrame(run);});["pointerup","pointercancel","pointerleave","lostpointercapture"].forEach(ev=>button.addEventListener(ev,stop));button.addEventListener("contextmenu",e=>e.preventDefault());}
function update(t){if(!world.paused&&t-lastTick>1000){const steps=Math.floor((t-lastTick)/1000);lastTick=t;world.minutes+=steps*10*world.speed;while(world.minutes>=1440){world.minutes-=1440;world.day++;}if(world.selected){$("personData").innerHTML=personDetails(world.selected);}simulateNeeds(steps*10*world.speed);updateHud();}updateAtmosphere();drawWeather(t);}
function updateSpawnButton(){const now=Date.now();world.spawnTimes=world.spawnTimes.filter(t=>now-t<480000);const left=Math.max(0,2-world.spawnTimes.length);$("spawn").textContent=left?"＋ СОТВОРИТЬ ЖИТЕЛЯ · "+left:"ЛИМИТ · "+Math.ceil((480000-(now-world.spawnTimes[0]))/60000)+" МИН";$("spawn").disabled=left===0;}
function openGroupEditor(g=null){groupEditId=g?g.id:null;$("groupName").value=g?g.name:"";$("groupFlag").value=g?g.flag:"⚑";$("groupDescription").value=g?g.description:"";$("group-modal").classList.add("show");}
function closeGroupEditor(){$("group-modal").classList.remove("show");groupEditId=null;}
function saveGroup(){const name=$("groupName").value.trim(),flag=$("groupFlag").value.trim()||"⚑",description=$("groupDescription").value.trim();if(!name){$("groupName").focus();return;}let g=world.groups.find(q=>q.id===groupEditId);if(!g){g={id:Date.now(),name,flag,description,members:[],created:world.day};world.groups.push(g);world.selectedGroup=g.id;}else{g.name=name;g.flag=flag;g.description=description;}closeGroupEditor();updateGroupsUI();$("hint").textContent="Команда «"+name+"» готова принять жителей.";}
function assignSelectedToGroup(){const g=world.groups.find(q=>q.id===world.selectedGroup);if(!g||!world.selected){$("hint").textContent="Выбери команду и жителя на карте.";return;}if(g.members.includes(world.selected.id))return;world.groups.forEach(q=>q.members=q.members.filter(id=>id!==world.selected.id));g.members.push(world.selected.id);world.selected.groupId=g.id;world.selected.history.push("Вступил в команду «"+g.name+"».");updateGroupsUI();$("personData").innerHTML=personDetails(world.selected);}
function updateGroupsUI(){const el=$("groupList");if(!el)return;el.innerHTML=world.groups.length?world.groups.map(g=>'<button class="group-chip '+(g.id===world.selectedGroup?'selected':'')+'" data-id="'+g.id+'">'+escapeHtml(g.flag)+" "+escapeHtml(g.name)+" · "+g.members.length+"</button>").join(""):'<div class="muted">Команд пока нет.</div>';el.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>{world.selectedGroup=Number(b.dataset.id);updateGroupsUI();});const g=world.groups.find(q=>q.id===world.selectedGroup);$("groupSummary").textContent=g?g.flag+" "+g.name+" · "+g.members.length+" участников":"Команда не выбрана";}
function escapeHtml(t){return String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function updateHud(){const z=camera?.zoom||1;if(world.people.length)for(const p of world.people){if(p.sprite){p.sprite.setScale(1);const label=p.sprite.list[2];if(label)label.setVisible(z>=.28);p.sprite.setVisible(z>=.012);}}const h=String(Math.floor(world.minutes/60)).padStart(2,"0"),m=String(world.minutes%60).padStart(2,"0");$("clock").innerHTML="ДЕНЬ "+world.day+" · "+h+":"+m+"<br>"+(world.paused?"СИМУЛЯЦИЯ ПРИОСТАНОВЛЕНА":"МИР АКТИВЕН");$("stats").innerHTML="Жителей: "+world.people.filter(p=>p.alive).length+"<br>Поселений: "+world.buildings.length+"<br>Команд: "+world.groups.length+"<br>Масштаб: "+Math.round((camera?.zoom||1)*100)+"%";updateSpawnButton();if(world.groups.length)updateGroupsUI();}
})();
