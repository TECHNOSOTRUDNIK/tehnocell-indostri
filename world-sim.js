import * as Phaser from "https://cdn.jsdelivr.net/npm/phaser@3.90.0/+esm";

(() => {
"use strict";
const $=id=>document.getElementById(id);
const world={people:[],titans:[],width:14000,height:10000,day:1,minutes:480,paused:false,speed:1,selected:null};
const first=["Ари","Мика","Леон","Эли","Рен","Нора","Кай","Сена","Тео","Лина","Юн","Эмма","Итан","Мира","Ася","Даниэль","Рэй","Ирис","Марк","Лея","Том","Софи"];
const last=["Вальд","Рейн","Келлер","Моро","Харт","Фогель","Линд","Бауэр","Кроу","Берн"];
const jobs=["собиратель","охотник","ремесленник","земледелец","строитель","торговец","исследователь","без занятия"];
const traits=["любознательный","осторожный","общительный","упрямый","спокойный","смелый","заботливый","замкнутый"];
const goals=["найти безопасное место","создать семью","построить дом","стать известным","исследовать мир","найти друзей","выжить"];
const cfg={type:Phaser.AUTO,parent:"game",backgroundColor:"#173f68",pixelArt:false,roundPixels:true,scale:{mode:Phaser.Scale.RESIZE,width:window.innerWidth,height:window.innerHeight},render:{antialias:true,pixelArt:false,powerPreference:"low-power"},fps:{target:30,forceSetTimeOut:true},scene:{create,update}};
const game=new Phaser.Game(cfg);let camera,peopleLayer,night,sceneRef,drag=null,lastTick=0,islandPolygon=[],landPolygons=[],grassPolygons=[],minMapZoom=.025,maxMapZoom=2.2,weatherMode=0;
function create(){sceneRef=this;camera=this.cameras.main;const worldRoot=this.add.container(0,0);camera.setBounds(0,0,world.width,world.height);camera.centerOn(world.width/2,world.height/2);const fitZoom=Math.min(this.scale.width/(world.width*.94),this.scale.height/(world.height*.94));camera.setZoom(Phaser.Math.Clamp(fitZoom,.025,.12));minMapZoom=Math.max(.018,camera.zoom*.72);maxMapZoom=Math.min(2.2,camera.zoom*8);
 const g=this.add.graphics();worldRoot.add(g);
 // Большой остров с береговой линией, морем и внутренними биомами.
 g.fillStyle(0x174b75,1).fillRect(0,0,world.width,world.height);
 for(let i=0;i<150;i++){const x=Phaser.Math.Between(0,world.width),y=Phaser.Math.Between(0,world.height);g.fillStyle(Phaser.Utils.Array.GetRandom([0x205c85,0x286b91,0x123d68]),.28).fillCircle(x,y,Phaser.Math.Between(35,130));}
 const cx=world.width/2,cy=world.height/2;
 islandPolygon=[];landPolygons=[islandPolygon];grassPolygons=[];
 for(let i=0;i<96;i++){const a=i/96*Math.PI*2,rough=1+Math.sin(a*5)*.055+Math.cos(a*9)*.035+Phaser.Math.FloatBetween(-.045,.045);islandPolygon.push({x:cx+Math.cos(a)*6100*rough,y:cy+Math.sin(a)*4300*rough});}
 const drawPoly=(pts,color,alpha=1)=>{g.fillStyle(color,alpha);g.beginPath();g.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)g.lineTo(pts[i].x,pts[i].y);g.closePath();g.fillPath();};
 drawPoly(islandPolygon,0xc4b58a,1);
 const inner=islandPolygon.map(p=>({x:cx+(p.x-cx)*.972,y:cy+(p.y-cy)*.972}));grassPolygons.push(inner);
 drawPoly(inner,0x71845e,1);
 // Небольшие острова с собственными пляжами и зелёной внутренней частью.
 const islets=[{x:1800,y:1700,rx:760,ry:510},{x:11200,y:1700,rx:900,ry:570},{x:12500,y:4700,rx:620,ry:460},{x:2200,y:7900,rx:850,ry:560},{x:8200,y:8800,rx:700,ry:420},{x:6500,y:900,rx:480,ry:320}];
 for(const island of islets){const pts=[];for(let k=0;k<64;k++){const a=k/64*Math.PI*2,rough=1+Math.sin(a*5+island.x)*.08+Math.cos(a*7+island.y)*.045;pts.push({x:island.x+Math.cos(a)*island.rx*rough,y:island.y+Math.sin(a)*island.ry*rough});}landPolygons.push(pts);drawPoly(pts,0xc4b58a,1);const innerPts=pts.map(p=>({x:island.x+(p.x-island.x)*.86,y:island.y+(p.y-island.y)*.86}));grassPolygons.push(innerPts);drawPoly(innerPts,0x71845e,1);for(let t=0;t<9;t++){const tx=island.x+Phaser.Math.Between(-island.rx*.5,island.rx*.5),ty=island.y+Phaser.Math.Between(-island.ry*.5,island.ry*.5);if(pointInPoly(tx,ty,innerPts)){const rr=Phaser.Math.Between(12,25);g.fillStyle(0x354d36,.9).fillCircle(tx,ty,rr);g.fillStyle(0x71885b,1).fillCircle(tx-rr*.25,ty-rr*.35,rr*.65);}}}
 for(let i=0;i<300;i++){const x=Phaser.Math.Between(700,13300),y=Phaser.Math.Between(500,9500);if(!isOnIsland(x,y))continue;const r=Phaser.Math.Between(45,190);g.fillStyle(Phaser.Utils.Array.GetRandom([0x687e56,0x7d9065,0x77875b,0x84936a,0x8b936b]),.23);g.fillEllipse(x,y,r*1.5,r);}
 // Горные гряды на севере и востоке.
 for(let i=0;i<58;i++){const x=Phaser.Math.Between(4300,10300),y=Phaser.Math.Between(900,3600);if(!isOnGrass(x,y))continue;const r=Phaser.Math.Between(35,105);g.fillStyle(0x596653,.7).fillTriangle(x-r,y+r*.7,x,y-r,x+r,y+r*.7);g.fillStyle(0xb7b6a0,.65).fillTriangle(x-r*.35,y-r*.1,x,y-r,x+r*.25,y-r*.05);}
 // Леса отдельными рощами.
 for(let grove=0;grove<22;grove++){const gx=Phaser.Math.Between(900,13100),gy=Phaser.Math.Between(600,9400);if(!isOnGrass(gx,gy))continue;for(let j=0;j<Phaser.Math.Between(12,26);j++){const x=gx+Phaser.Math.Between(-260,260),y=gy+Phaser.Math.Between(-190,190);if(!isOnGrass(x,y))continue;const r=Phaser.Math.Between(10,23);g.fillStyle(0x354d36,.92).fillCircle(x,y,r);g.fillStyle(0x71885b,1).fillCircle(x-r*.25,y-r*.35,r*.65);}}
 // Озёра. Река к морю удалена.
 for(const lake of [{x:4100,y:5400,rx:390,ry:245},{x:9700,y:6000,rx:320,ry:205},{x:6900,y:2450,rx:245,ry:155},{x:7800,y:7700,rx:210,ry:135}]){g.fillStyle(0x8cc8d0,.9).fillEllipse(lake.x,lake.y,lake.rx*2+34,lake.ry*2+34);g.fillStyle(0x168fc4,1).fillEllipse(lake.x,lake.y,lake.rx*2,lake.ry*2);g.fillStyle(0x62b8d7,.55).fillEllipse(lake.x-lake.rx*.22,lake.y-lake.ry*.25,lake.rx*.75,lake.ry*.34);}
 for(let i=0;i<96;i++){const p=islandPolygon[i];g.fillStyle(0xd9c99a,.48).fillCircle(p.x,p.y,Phaser.Math.Between(32,78));}
 peopleLayer=this.add.container(0,0);worldRoot.add(peopleLayer);night=this.add.rectangle(0,0,this.scale.width,this.scale.height,0x10152b,0).setOrigin(0).setScrollFactor(0).setDepth(2000);
 this.scale.on("resize",s=>night.setSize(s.width,s.height));
 installTouchCamera(this);
 // Масштаб меняется только кнопками + и −.
 $("spawn").onclick=()=>spawnPerson();$("pause").onclick=togglePause;$("speed").onclick=cycleSpeed;$("close").onclick=()=>{$("inspect").classList.remove("show");world.selected=null;};$("zoomIn").onclick=()=>zoom(1.2);$("zoomOut").onclick=()=>zoom(1/1.2);$("weather").onclick=cycleWeather;$("daynight").onclick=()=>{world.minutes=world.minutes<720?1200:480;updateHud();};$("bless").onclick=()=>{world.people.filter(p=>p.alive).forEach(p=>{p.health=100;p.hunger=10;p.energy=100;});if(world.selected)$("personData").innerHTML=personDetails(world.selected);$("hint").textContent="Божественное благословение восстановило жителей.";};
 updateHud();lastTick=this.time.now;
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
function findSpawnPoint(){for(let i=0;i<150;i++){const x=Phaser.Math.Between(400,13600),y=Phaser.Math.Between(300,9700);if(isOnGrass(x,y))return{x,y};}return{x:world.width/2,y:world.height/2};}
function spawnPerson(){if(world.people.length>=500){$("hint").textContent="Достигнут предел прототипа: 500 жителей.";return;}
 const pos=findSpawnPoint();const p={id:world.people.length+1,name:Phaser.Utils.Array.GetRandom(first)+" "+Phaser.Utils.Array.GetRandom(last),age:Phaser.Math.Between(16,58),sex:Phaser.Utils.Array.GetRandom(["Мужчина","Женщина"]),job:Phaser.Utils.Array.GetRandom(jobs),trait:Phaser.Utils.Array.GetRandom(traits),goal:Phaser.Utils.Array.GetRandom(goals),x:pos.x,y:pos.y,hunger:Phaser.Math.Between(8,35),energy:Phaser.Math.Between(55,100),social:Phaser.Math.Between(15,75),friends:0,activity:"осматривается",alive:true,move:null,health:100,relationships:[],history:["Появился в этом мире."],subjectsOfYmir:Math.random()<.18,hasTitanPower:false};
 const body=sceneRef.add.graphics();body.fillStyle(0x25251f,1).fillRoundedRect(-9,1,18,17,5);body.fillStyle(Phaser.Utils.Array.GetRandom([0xe2c49a,0xc58c68,0x9b694e,0xf0d7b2]),1).fillCircle(0,-7,8);body.fillStyle(0x29251f,1).fillEllipse(0,-13,16,8);body.lineStyle(2,0x101810,1).strokeRoundedRect(-9,1,18,17,5);
 const label=sceneRef.add.text(0,19,p.name,{fontFamily:"Arial",fontSize:"14px",fontStyle:"bold",color:"#fff7df",stroke:"#263020",strokeThickness:4}).setOrigin(.5,0);label.setVisible(camera.zoom>=.18);
 const sprite=sceneRef.add.container(p.x,p.y,[body,label]).setSize(24,34).setDepth(p.y);sprite.setScale(1);sprite.setVisible(camera.zoom>=.085);sprite.setInteractive(new Phaser.Geom.Rectangle(-9,-9,18,27),Phaser.Geom.Rectangle.Contains);
 sprite.on("pointerdown",pointer=>{if(drag&&Math.abs(pointer.downX-pointer.x)+Math.abs(pointer.downY-pointer.y)>8)return;selectPerson(p);});
 p.sprite=sprite;world.people.push(p);startWander(p);$("hint").textContent=p.name+" появился в этом мире.";updateHud();}
function startWander(p){
 if(world.paused||!p.alive||!p.sprite)return;
 let dx=Phaser.Math.Between(-220,220),dy=Phaser.Math.Between(-180,180);
 if(p.energy<22){dx=Phaser.Math.Between(-45,45);dy=Phaser.Math.Between(-45,45);p.activity="ищет место для отдыха";}
 else if(p.hunger>72){dx=Phaser.Math.Between(-90,90);dy=Phaser.Math.Between(-90,90);p.activity="ищет пищу";}
 else if(p.social>78){const other=world.people.find(q=>q!==p&&q.alive&&Phaser.Math.Distance.Between(p.x,p.y,q.x,q.y)<500);if(other){dx=other.x-p.x;dy=other.y-p.y;p.activity="ищет общения";}else p.activity="исследует окрестности";}
 else p.activity="исследует окрестности";
 const x=Phaser.Math.Clamp(p.x+dx,100,world.width-100),y=Phaser.Math.Clamp(p.y+dy,100,world.height-100);
 const duration=Phaser.Math.Between(3500,7500);
 p.move=sceneRef.tweens.add({targets:p.sprite,x,y,duration,ease:"Sine.easeInOut",onUpdate:()=>{p.x=p.sprite.x;p.y=p.sprite.y;p.sprite.setDepth(p.y);},onComplete:()=>{p.x=x;p.y=y;if(!world.paused)startWander(p);}});
}
function personDetails(p){const bar=(name,value)=>`<div class="stat-row"><div><span>${name}</span><b>${Math.round(value)}%</b></div><i><em style="width:${Math.max(0,Math.min(100,value))}%"></em></i></div>`;return `<div class="person-meta">Возраст: ${p.age} лет · ${p.sex}<br>Занятие: ${p.job}<br>Характер: ${p.trait}<br>Цель: ${p.goal}</div><hr><b>СОСТОЯНИЕ</b><br>${p.activity}${bar("Здоровье",p.health)}${bar("Энергия",p.energy)}${bar("Сытость",100-p.hunger)}${bar("Общение",100-p.social)}<hr>Друзья: ${p.friends}<br>Происхождение: ${p.subjectsOfYmir?"Подданный Имир":"Иная линия"}<br>Сила титана: Нет<hr><b>ПОСЛЕДНИЕ СОБЫТИЯ</b><br>${p.history.slice(-3).join("<br>")}`;}
function simulateNeeds(minutes){
 const night=world.minutes>=1260||world.minutes<360;
 for(const p of world.people){if(!p.alive)continue;
  p.hunger=Math.min(100,p.hunger+minutes*.055);
  p.social=Math.min(100,p.social+minutes*.025);
  if(night){p.energy=Math.min(100,p.energy+minutes*.13);if(p.energy<90)p.activity="спит";}
  else p.energy=Math.max(0,p.energy-minutes*(p.activity==="отдыхает"?.018:.045));
  if(p.hunger>85){p.health=Math.max(0,p.health-minutes*.018);p.activity="сильно голоден";}
  if(p.hunger<30&&p.health<100)p.health=Math.min(100,p.health+minutes*.008);
  if(p.energy<8&&p.health>0)p.health=Math.max(0,p.health-minutes*.02);
  if(p.health<=0){p.alive=false;p.activity="умер";p.history.push("Умер в день "+world.day+".");p.sprite.setAlpha(.35);}
 }
 const living=world.people.filter(p=>p.alive),cellSize=120,grid=new Map();
 for(const p of living){const gx=Math.floor(p.x/cellSize),gy=Math.floor(p.y/cellSize),key=gx+":"+gy;let bucket=grid.get(key);if(!bucket)grid.set(key,bucket=[]);bucket.push(p);}
 for(const a of living){const gx=Math.floor(a.x/cellSize),gy=Math.floor(a.y/cellSize);for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){const bucket=grid.get((gx+ox)+":"+(gy+oy));if(!bucket)continue;for(const b of bucket){if(b.id<=a.id)continue;if(Phaser.Math.Distance.Between(a.x,a.y,b.x,b.y)<40&&Math.random()<.025){if(!a.relationships.includes(b.id)){a.relationships.push(b.id);b.relationships.push(a.id);a.friends++;b.friends++;a.history.push("Познакомился с "+b.name+".");b.history.push("Познакомился с "+a.name+".");}a.social=Math.max(0,a.social-5);b.social=Math.max(0,b.social-5);}}}}
}
function selectPerson(p){world.selected=p;$("personName").textContent=p.name;$("personData").innerHTML=personDetails(p);$("inspect").classList.add("show");camera.pan(p.x,p.y,450,"Sine.easeOut");}
function togglePause(){world.paused=!world.paused;if(world.paused){sceneRef.tweens.pauseAll();$("pause").textContent="▶ ПРОДОЛЖИТЬ";}else{sceneRef.tweens.resumeAll();$("pause").textContent="Ⅱ ПАУЗА";world.people.forEach(p=>{if(!p.move||!p.move.isPlaying())startWander(p);});}updateHud();}
function cycleSpeed(){world.speed=world.speed===1?2:1;$("speed").textContent="×"+world.speed;sceneRef.tweens.timeScale=world.speed;}
function cycleWeather(){weatherMode=(weatherMode+1)%3;const names=["Ясно","Дождь","Туман"];$("weather").textContent="ПОГОДА: "+names[weatherMode];night.setAlpha(weatherMode===1?.10:weatherMode===2?.18:0);$("hint").textContent="Бог изменил погоду: "+names[weatherMode]+".";}
function zoom(f){camera.setZoom(Phaser.Math.Clamp(camera.zoom*f,minMapZoom,maxMapZoom));updateHud();}
function update(t){if(world.paused)return;if(t-lastTick>1000){const steps=Math.floor((t-lastTick)/1000);lastTick=t;world.minutes+=steps*10*world.speed;while(world.minutes>=1440){world.minutes-=1440;world.day++;}if(world.selected){$("personData").innerHTML=personDetails(world.selected);}simulateNeeds(steps*10*world.speed);updateHud();}}
function updateHud(){const z=camera?.zoom||1;if(world.people.length)for(const p of world.people){if(p.sprite){p.sprite.setScale(1);const label=p.sprite.list[1];if(label)label.setVisible(z>=.18);p.sprite.setVisible(z>=.085);}}const h=String(Math.floor(world.minutes/60)).padStart(2,"0"),m=String(world.minutes%60).padStart(2,"0");$("clock").innerHTML="ДЕНЬ "+world.day+" · "+h+":"+m+"<br>"+(world.paused?"СИМУЛЯЦИЯ ПРИОСТАНОВЛЕНА":"МИР АКТИВЕН");$("stats").innerHTML="Жителей: "+world.people.filter(p=>p.alive).length+"<br>Титаны: "+world.titans.length+"<br>Масштаб: "+Math.round((camera?.zoom||1)*100)+"%";}
})();
