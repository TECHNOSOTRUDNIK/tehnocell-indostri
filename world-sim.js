import * as Phaser from "https://cdn.jsdelivr.net/npm/phaser@3.90.0/+esm";

(() => {
"use strict";
const $=id=>document.getElementById(id);
const world={people:[],titans:[],width:9000,height:6500,day:1,minutes:480,paused:false,speed:1,selected:null};
const first=["Ари","Мика","Леон","Эли","Рен","Нора","Кай","Сена","Тео","Лина","Юн","Эмма","Итан","Мира","Ася","Даниэль","Рэй","Ирис","Марк","Лея","Том","Софи"];
const last=["Вальд","Рейн","Келлер","Моро","Харт","Фогель","Линд","Бауэр","Кроу","Берн"];
const jobs=["собиратель","охотник","ремесленник","земледелец","строитель","торговец","исследователь","без занятия"];
const traits=["любознательный","осторожный","общительный","упрямый","спокойный","смелый","заботливый","замкнутый"];
const goals=["найти безопасное место","создать семью","построить дом","стать известным","исследовать мир","найти друзей","выжить"];
const cfg={type:Phaser.AUTO,parent:"game",backgroundColor:"#71845e",pixelArt:false,roundPixels:false,scale:{mode:Phaser.Scale.RESIZE,width:window.innerWidth,height:window.innerHeight},render:{antialias:true,pixelArt:false},scene:{create,update}};
const game=new Phaser.Game(cfg);let camera,peopleLayer,night,sceneRef,drag=null,lastTick=0,islandPolygon=[];
function create(){sceneRef=this;camera=this.cameras.main;const perspectiveY=.84;const worldRoot=this.add.container(0,0).setScale(1,perspectiveY);camera.setBounds(0,0,world.width,world.height*perspectiveY);camera.centerOn(world.width/2,world.height*perspectiveY/2);const fitZoom=Math.min(this.scale.width/(world.width*1.06),this.scale.height/(world.height*perspectiveY*1.08));camera.setZoom(Phaser.Math.Clamp(fitZoom,.012,.15));
 const g=this.add.graphics();worldRoot.add(g);
 // Большой остров с береговой линией, морем и внутренними биомами.
 g.fillStyle(0x294d59,1).fillRect(0,0,world.width,world.height);
 for(let i=0;i<700;i++){const x=Phaser.Math.Between(0,world.width),y=Phaser.Math.Between(0,world.height);g.fillStyle(Phaser.Utils.Array.GetRandom([0x315967,0x38636b,0x244653]),.35).fillCircle(x,y,Phaser.Math.Between(18,90));}
 const cx=world.width/2,cy=world.height/2;
 islandPolygon=[];
 for(let i=0;i<96;i++){const a=i/96*Math.PI*2,rough=1+Math.sin(a*5)*.055+Math.cos(a*9)*.035+Phaser.Math.FloatBetween(-.045,.045);islandPolygon.push({x:cx+Math.cos(a)*3900*rough,y:cy+Math.sin(a)*2700*rough});}
 const drawPoly=(pts,color,alpha=1)=>{g.fillStyle(color,alpha);g.beginPath();g.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)g.lineTo(pts[i].x,pts[i].y);g.closePath();g.fillPath();};
 drawPoly(islandPolygon,0xc4b58a,1);
 const inner=islandPolygon.map(p=>({x:cx+(p.x-cx)*.972,y:cy+(p.y-cy)*.972}));
 drawPoly(inner,0x71845e,1);
 for(let i=0;i<520;i++){const x=Phaser.Math.Between(900,8100),y=Phaser.Math.Between(500,6000);if(!isOnIsland(x,y))continue;const r=Phaser.Math.Between(45,190);g.fillStyle(Phaser.Utils.Array.GetRandom([0x687e56,0x7d9065,0x77875b,0x84936a,0x8b936b]),.23);g.fillEllipse(x,y,r*1.5,r);}
 // Горные гряды на севере и востоке.
 for(let i=0;i<95;i++){const x=Phaser.Math.Between(3000,7500),y=Phaser.Math.Between(700,2400);if(!isOnIsland(x,y))continue;const r=Phaser.Math.Between(35,105);g.fillStyle(0x596653,.7).fillTriangle(x-r,y+r*.7,x,y-r,x+r,y+r*.7);g.fillStyle(0xb7b6a0,.65).fillTriangle(x-r*.35,y-r*.1,x,y-r,x+r*.25,y-r*.05);}
 // Леса отдельными рощами.
 for(let grove=0;grove<34;grove++){const gx=Phaser.Math.Between(700,8300),gy=Phaser.Math.Between(500,6000);if(!isOnIsland(gx,gy))continue;for(let j=0;j<Phaser.Math.Between(18,42);j++){const x=gx+Phaser.Math.Between(-260,260),y=gy+Phaser.Math.Between(-190,190);if(!isOnIsland(x,y))continue;const r=Phaser.Math.Between(10,23);g.fillStyle(0x354d36,.92).fillCircle(x,y,r);g.fillStyle(0x71885b,1).fillCircle(x-r*.25,y-r*.35,r*.65);}}
 // Озёра и широкая извилистая река.
 for(const lake of [{x:2700,y:3500,rx:260,ry:160},{x:6500,y:3900,rx:210,ry:130},{x:4700,y:1700,rx:150,ry:95}]){g.fillStyle(0x557e82,.95).fillEllipse(lake.x,lake.y,lake.rx*2,lake.ry*2);g.lineStyle(10,0xb6b58c,.75).strokeEllipse(lake.x,lake.y,lake.rx*2+12,lake.ry*2+12);}
 const river=[{x:900,y:1900},{x:1700,y:2300},{x:2500,y:2150},{x:3300,y:2750},{x:4300,y:3000},{x:5200,y:3650},{x:6300,y:3500},{x:7350,y:4200},{x:8200,y:4350}];
 g.lineStyle(58,0x496f75,.95);g.beginPath();g.moveTo(river[0].x,river[0].y);river.slice(1).forEach(p=>g.lineTo(p.x,p.y));g.strokePath();
 g.lineStyle(27,0x83a5a0,.8);g.beginPath();g.moveTo(river[0].x,river[0].y);river.slice(1).forEach(p=>g.lineTo(p.x,p.y));g.strokePath();
 for(let i=0;i<24;i++){const p=islandPolygon[i*4];g.fillStyle(0xd2c49a,.45).fillCircle(p.x,p.y,Phaser.Math.Between(25,65));}
 peopleLayer=this.add.container(0,0);worldRoot.add(peopleLayer);night=this.add.rectangle(0,0,this.scale.width,this.scale.height,0x10152b,0).setOrigin(0).setScrollFactor(0).setDepth(2000);
 this.scale.on("resize",s=>night.setSize(s.width,s.height));
 installTouchCamera(this);
 this.input.on("wheel",(p,o,dx,dy)=>zoom(dy>0?.88:1.14));
 $("spawn").onclick=()=>spawnPerson();$("pause").onclick=togglePause;$("speed").onclick=cycleSpeed;$("close").onclick=()=>{$("inspect").classList.remove("show");world.selected=null;};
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
  }else{
   const a=ts[0],b=ts[1],mid=midpoint(a,b),d=dist(a,b);
   if(lastDistance>0&&d>0){
    const anchor=camera.getWorldPoint(mid.x,mid.y);
    const next=Phaser.Math.Clamp(camera.zoom*d/lastDistance,.012,2.2);
    camera.setZoom(next);
    camera.scrollX=anchor.x-mid.x/next;
    camera.scrollY=anchor.y-mid.y/next;
   }
   lastMid=mid;lastDistance=d;
   updateHud();
  }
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
function isOnIsland(x,y){return islandPolygon.length>0&&pointInPoly(x,y,islandPolygon);}
function findSpawnPoint(){for(let i=0;i<100;i++){const x=Phaser.Math.Between(900,8100),y=Phaser.Math.Between(500,6000);if(isOnIsland(x,y))return{x,y};}return{x:world.width/2,y:world.height/2};}
function spawnPerson(){if(world.people.length>=500){$("hint").textContent="Достигнут предел прототипа: 500 жителей.";return;}
 const pos=findSpawnPoint();const p={id:world.people.length+1,name:Phaser.Utils.Array.GetRandom(first)+" "+Phaser.Utils.Array.GetRandom(last),age:Phaser.Math.Between(16,58),sex:Phaser.Utils.Array.GetRandom(["Мужчина","Женщина"]),job:Phaser.Utils.Array.GetRandom(jobs),trait:Phaser.Utils.Array.GetRandom(traits),goal:Phaser.Utils.Array.GetRandom(goals),x:pos.x,y:pos.y,hunger:Phaser.Math.Between(8,35),energy:Phaser.Math.Between(55,100),social:Phaser.Math.Between(15,75),friends:0,activity:"осматривается",alive:true,move:null,health:100,relationships:[],history:["Появился в этом мире."],subjectsOfYmir:Math.random()<.18,hasTitanPower:false};
 const body=sceneRef.add.graphics();body.fillStyle(0x22251d,1).fillRect(-5,1,10,8);body.fillStyle(Phaser.Utils.Array.GetRandom([0xe2c49a,0xc58c68,0x9b694e,0xf0d7b2]),1).fillRect(-4,-5,8,7);body.fillStyle(0x29251f,1).fillRect(-4,-7,8,3);body.lineStyle(1,0x1d241b,1).strokeRect(-5,-7,10,16);
 const label=sceneRef.add.text(0,11,p.name,{fontFamily:"monospace",fontSize:"8px",color:"#fff7df",stroke:"#263020",strokeThickness:3}).setOrigin(.5,0);
 const sprite=sceneRef.add.container(p.x,p.y,[body,label]).setSize(18,26).setDepth(p.y);sprite.setInteractive(new Phaser.Geom.Rectangle(-9,-9,18,27),Phaser.Geom.Rectangle.Contains);
 sprite.on("pointerdown",pointer=>{if(drag&&Math.abs(pointer.downX-pointer.x)+Math.abs(pointer.downY-pointer.y)>8)return;selectPerson(p);});
 p.sprite=sprite;world.people.push(p);startWander(p);$("hint").textContent=p.name+" появился в этом мире.";updateHud();}
function startWander(p){
 if(world.paused||!p.alive||!p.sprite)return;
 let dx=Phaser.Math.Between(-220,220),dy=Phaser.Math.Between(-180,180);
 if(p.energy<22){dx=Phaser.Math.Between(-45,45);dy=Phaser.Math.Between(-45,45);p.activity="ищет место для отдыха";}
 else if(p.hunger>72){dx=Phaser.Math.Between(-90,90);dy=Phaser.Math.Between(-90,90);p.activity="ищет пищу";}
 else if(p.social>78){const other=world.people.find(q=>q!==p&&q.alive&&Phaser.Math.Distance.Between(p.x,p.y,q.x,q.y)<500);if(other){dx=other.x-p.x;dy=other.y-p.y;p.activity="ищет общения";}else p.activity="исследует окрестности";}
 else p.activity="исследует окрестности";
 const x=Phaser.Math.Clamp(p.x+dx,40,world.width-40),y=Phaser.Math.Clamp(p.y+dy,40,world.height-40);
 const duration=Phaser.Math.Between(3500,7500);
 p.move=sceneRef.tweens.add({targets:p.sprite,x,y,duration,ease:"Sine.easeInOut",onUpdate:()=>{p.x=p.sprite.x;p.y=p.sprite.y;p.sprite.setDepth(p.y);},onComplete:()=>{p.x=x;p.y=y;if(!world.paused)startWander(p);}});
}
function personDetails(p){return "Возраст: "+p.age+" лет<br>Пол: "+p.sex+"<br>Занятие: "+p.job+"<br>Характер: "+p.trait+"<br>Цель: "+p.goal+"<hr>Состояние: "+p.activity+"<br>Голод: "+Math.round(p.hunger)+"%<br>Энергия: "+Math.round(p.energy)+"%<br>Общение: "+Math.round(100-p.social)+"%<br>Здоровье: "+Math.round(p.health)+"%<br>Происхождение: "+(p.subjectsOfYmir?"Подданный Имир":"Иная линия") + "<br>Сила титана: Нет<br><br>"+p.history.slice(-3).join("<br>");}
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
 const living=world.people.filter(p=>p.alive);
 for(let i=0;i<living.length;i++)for(let j=i+1;j<living.length;j++){
  const a=living[i],b=living[j];
  if(Phaser.Math.Distance.Between(a.x,a.y,b.x,b.y)<34&&Math.random()<.025){
   if(!a.relationships.includes(b.id)){a.relationships.push(b.id);b.relationships.push(a.id);a.friends++;b.friends++;a.history.push("Познакомился с "+b.name+".");b.history.push("Познакомился с "+a.name+".");}
   a.social=Math.max(0,a.social-5);b.social=Math.max(0,b.social-5);
  }
 }
}
function selectPerson(p){world.selected=p;$("personName").textContent=p.name;$("personData").innerHTML=personDetails(p);$("inspect").classList.add("show");camera.pan(p.x,p.y,450,"Sine.easeOut");}
function togglePause(){world.paused=!world.paused;if(world.paused){sceneRef.tweens.pauseAll();$("pause").textContent="▶ ПРОДОЛЖИТЬ";}else{sceneRef.tweens.resumeAll();$("pause").textContent="Ⅱ ПАУЗА";world.people.forEach(p=>{if(!p.move||!p.move.isPlaying())startWander(p);});}updateHud();}
function cycleSpeed(){world.speed=world.speed===1?2:1;$("speed").textContent="×"+world.speed;sceneRef.tweens.timeScale=world.speed;}
function zoom(f){camera.setZoom(Phaser.Math.Clamp(camera.zoom*f,.012,2.2));updateHud();}
function update(t){if(world.paused)return;if(t-lastTick>1000){const steps=Math.floor((t-lastTick)/1000);lastTick=t;world.minutes+=steps*10*world.speed;while(world.minutes>=1440){world.minutes-=1440;world.day++;}if(world.selected){$("personData").innerHTML=personDetails(world.selected);}simulateNeeds(steps*10*world.speed);updateHud();}}
function updateHud(){const h=String(Math.floor(world.minutes/60)).padStart(2,"0"),m=String(world.minutes%60).padStart(2,"0");$("clock").innerHTML="ДЕНЬ "+world.day+" · "+h+":"+m+"<br>"+(world.paused?"СИМУЛЯЦИЯ ПРИОСТАНОВЛЕНА":"МИР АКТИВЕН");$("stats").innerHTML="Жителей: "+world.people.filter(p=>p.alive).length+"<br>Титаны: "+world.titans.length+"<br>Масштаб: "+Math.round((camera?.zoom||1)*100)+"%";}
})();
