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
const cfg={type:Phaser.AUTO,parent:"game",backgroundColor:"#17466d",pixelArt:false,roundPixels:true,scale:{mode:Phaser.Scale.RESIZE,width:window.innerWidth,height:window.innerHeight},render:{antialias:true,pixelArt:false,powerPreference:"low-power"},fps:{target:30,forceSetTimeOut:true},scene:{create,update}};
const game=new Phaser.Game(cfg);let camera,peopleLayer,night,sceneRef,drag=null,lastTick=0,islandPolygon=[];
function create(){
 sceneRef=this;camera=this.cameras.main;
 const worldRoot=this.add.container(0,0);
 camera.setBounds(0,0,world.width,world.height);
 camera.centerOn(world.width/2,world.height/2);
 const fitZoom=Math.min(this.scale.width/(world.width*.96),this.scale.height/(world.height*.96));
 camera.setZoom(Phaser.Math.Clamp(fitZoom,.02,.12));
 const g=this.add.graphics();worldRoot.add(g);
 // Глубокое море — без декоративных полос и пересекающих остров линий.
 g.fillStyle(0x17466d,1).fillRect(0,0,world.width,world.height);
 // Многослойный сглаженный шум формирует естественную береговую линию.
 const cx=world.width/2,cy=world.height/2;
 const hash=(x,y)=>{let n=(x*374761393+y*668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;};
 const fade=t=>t*t*t*(t*(t*6-15)+10),lerp=(a,b,t)=>a+(b-a)*t;
 const perlin=(x,y)=>{const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
  const dot=(gx,gy,dx,dy)=>{const a=hash(gx,gy)*Math.PI*2;return Math.cos(a)*dx+Math.sin(a)*dy;};
  const u=fade(fx),v=fade(fy),a=dot(ix,iy,fx,fy),b=dot(ix+1,iy,fx-1,fy),c=dot(ix,iy+1,fx,fy-1),d=dot(ix+1,iy+1,fx-1,fy-1);
  return lerp(lerp(a,b,u),lerp(c,d,u),v)*1.65;
 };
 const fbm=(x,y)=>{let sum=0,amp=.55,freq=1,norm=0;for(let o=0;o<5;o++){sum+=perlin(x*freq,y*freq)*amp;norm+=amp;amp*=.5;freq*=2.05;}return sum/norm;};
 islandPolygon=[];
 const count=320;
 for(let i=0;i<count;i++){
  const a=i/count*Math.PI*2,dx=Math.cos(a),dy=Math.sin(a);
  const n=fbm(dx*2.7+7,dy*2.7+13),detail=fbm(dx*7.5+31,dy*7.5+19);
  const radial=1+n*.105+detail*.035;
  islandPolygon.push({x:cx+dx*6100*radial,y:cy+dy*4250*radial});
 }
 const drawPoly=(pts,color,alpha=1)=>{g.fillStyle(color,alpha);g.beginPath();g.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)g.lineTo(pts[i].x,pts[i].y);g.closePath();g.fillPath();};
 const inset=(factor)=>islandPolygon.map(p=>({x:cx+(p.x-cx)*factor,y:cy+(p.y-cy)*factor}));
 // Узкая песчаная кромка, затем трава и более тёмная центральная зона.
 drawPoly(islandPolygon,0xbca779,1);
 drawPoly(inset(.988),0x78915e,1);
 drawPoly(inset(.83),0x647e50,1);
 drawPoly(inset(.61),0x526c43,1);
 // Мягкие пятна лугов и кустарников по всему острову.
 for(let i=0;i<190;i++){
  const x=Phaser.Math.Between(650,13350),y=Phaser.Math.Between(450,9550);
  if(!isOnIsland(x,y))continue;
  const r=Phaser.Math.Between(70,210);
  g.fillStyle(Phaser.Utils.Array.GetRandom([0x91a66c,0x879d65,0x6f8955,0x9aa875]),.16).fillEllipse(x,y,r*1.55,r);
 }
 // Горный хребет с несколькими вершинами и каменными склонами.
 for(let i=0;i<48;i++){
  const x=Phaser.Math.Between(4700,10000),y=Phaser.Math.Between(1800,4300);
  if(!isOnIsland(x,y))continue;
  const r=Phaser.Math.Between(90,220),h=Phaser.Math.Between(120,310);
  g.fillStyle(0x485743,.9).fillTriangle(x-r,y+h*.55,x,y-h,x+r,y+h*.55);
  g.fillStyle(0x777d70,.95).fillTriangle(x-r*.48,y+h*.15,x,y-h,x+r*.22,y+h*.12);
  g.fillStyle(0xd4d4c3,.9).fillTriangle(x-r*.16,y-h*.48,x,y-h,x+r*.15,y-h*.5);
 }
 // Лесные массивы в глубине острова, не на пляже.
 for(let grove=0;grove<42;grove++){
  const gx=Phaser.Math.Between(900,13100),gy=Phaser.Math.Between(700,9300);
  if(!isOnIsland(gx,gy))continue;
  for(let j=0;j<Phaser.Math.Between(18,38);j++){
   const x=gx+Phaser.Math.Between(-300,300),y=gy+Phaser.Math.Between(-240,240);
   if(!isOnIsland(x,y))continue;
   const r=Phaser.Math.Between(16,34);
   g.fillStyle(0x314b32,.95).fillCircle(x,y,r);
   g.fillStyle(0x58734a,1).fillCircle(x-r*.22,y-r*.28,r*.68);
   g.fillStyle(0x819164,.48).fillCircle(x-r*.3,y-r*.48,r*.3);
  }
 }
 // Озёра: отчётливый бирюзово-голубой цвет, песчано-травяные берега.
 for(const lake of [{x:4100,y:5400,rx:390,ry:245},{x:9700,y:6000,rx:320,ry:205},{x:6900,y:2450,rx:245,ry:155},{x:7800,y:7700,rx:210,ry:135},{x:2500,y:2800,rx:175,ry:115}]){
  g.fillStyle(0xc1b184,1).fillEllipse(lake.x,lake.y,lake.rx*2+30,lake.ry*2+30);
  g.fillStyle(0x6e8958,1).fillEllipse(lake.x,lake.y,lake.rx*2+12,lake.ry*2+12);
  g.fillStyle(0x168fbd,1).fillEllipse(lake.x,lake.y,lake.rx*2,lake.ry*2);
  g.fillStyle(0x7bd0df,.5).fillEllipse(lake.x-lake.rx*.2,lake.y-lake.ry*.25,lake.rx*.72,lake.ry*.3);
 }
 // Мелкие островки у побережья добавляют глубину архипелагу.
 for(let i=0;i<9;i++){
  const a=i/9*Math.PI*2,x=cx+Math.cos(a)*Phaser.Math.Between(6250,6900),y=cy+Math.sin(a)*Phaser.Math.Between(4450,5000),r=Phaser.Math.Between(90,180);
  g.fillStyle(0xbca779,1).fillEllipse(x,y,r*2.2,r*1.35);
  g.fillStyle(0x708958,1).fillEllipse(x,y,r*1.95,r*1.15);
 }
 peopleLayer=this.add.container(0,0);worldRoot.add(peopleLayer);
 night=this.add.rectangle(0,0,this.scale.width,this.scale.height,0x10152b,0).setOrigin(0).setScrollFactor(0).setDepth(2000);
 this.scale.on("resize",s=>{night.setSize(s.width,s.height);camera.centerOn(Phaser.Math.Clamp(camera.midPoint.x,0,world.width),Phaser.Math.Clamp(camera.midPoint.y,0,world.height));});
 installTouchCamera(this);
 this.input.on("wheel",(p,o,dx,dy)=>zoomAt(dy>0?.88:1.14,p.x,p.y));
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
    const next=Phaser.Math.Clamp(camera.zoom*d/lastDistance,.02,2.2);
    camera.setZoom(next);
    const after=camera.getWorldPoint(mid.x,mid.y);
    camera.scrollX+=anchor.x-after.x;
    camera.scrollY+=anchor.y-after.y;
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
function findSpawnPoint(){for(let i=0;i<100;i++){const x=Phaser.Math.Between(700,13300),y=Phaser.Math.Between(500,9500);if(isOnIsland(x,y))return{x,y};}return{x:world.width/2,y:world.height/2};}
function spawnPerson(){if(world.people.length>=500){$("hint").textContent="Достигнут предел прототипа: 500 жителей.";return;}
 const pos=findSpawnPoint();const p={id:world.people.length+1,name:Phaser.Utils.Array.GetRandom(first)+" "+Phaser.Utils.Array.GetRandom(last),age:Phaser.Math.Between(16,58),sex:Phaser.Utils.Array.GetRandom(["Мужчина","Женщина"]),job:Phaser.Utils.Array.GetRandom(jobs),trait:Phaser.Utils.Array.GetRandom(traits),goal:Phaser.Utils.Array.GetRandom(goals),x:pos.x,y:pos.y,hunger:Phaser.Math.Between(8,35),energy:Phaser.Math.Between(55,100),social:Phaser.Math.Between(15,75),friends:0,activity:"осматривается",alive:true,move:null,health:100,relationships:[],history:["Появился в этом мире."],subjectsOfYmir:Math.random()<.18,hasTitanPower:false};
 const body=sceneRef.add.graphics();body.fillStyle(0x25251f,1).fillRoundedRect(-9,1,18,17,5);body.fillStyle(Phaser.Utils.Array.GetRandom([0xe2c49a,0xc58c68,0x9b694e,0xf0d7b2]),1).fillCircle(0,-7,8);body.fillStyle(0x29251f,1).fillEllipse(0,-13,16,8);body.lineStyle(2,0x101810,1).strokeRoundedRect(-9,1,18,17,5);
 const label=sceneRef.add.text(0,19,p.name,{fontFamily:"Arial",fontSize:"14px",fontStyle:"bold",color:"#fff7df",stroke:"#263020",strokeThickness:4}).setOrigin(.5,0);label.setVisible(camera.zoom>=.20);
 const sprite=sceneRef.add.container(p.x,p.y,[body,label]).setSize(24,34).setDepth(p.y);sprite.setScale(1);sprite.setVisible(camera.zoom>=.105);sprite.setInteractive(new Phaser.Geom.Rectangle(-9,-9,18,27),Phaser.Geom.Rectangle.Contains);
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
 const living=world.people.filter(p=>p.alive),cellSize=120,grid=new Map();
 for(const p of living){const gx=Math.floor(p.x/cellSize),gy=Math.floor(p.y/cellSize),key=gx+":"+gy;let bucket=grid.get(key);if(!bucket)grid.set(key,bucket=[]);bucket.push(p);}
 for(const a of living){const gx=Math.floor(a.x/cellSize),gy=Math.floor(a.y/cellSize);for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){const bucket=grid.get((gx+ox)+":"+(gy+oy));if(!bucket)continue;for(const b of bucket){if(b.id<=a.id)continue;if(Phaser.Math.Distance.Between(a.x,a.y,b.x,b.y)<40&&Math.random()<.025){if(!a.relationships.includes(b.id)){a.relationships.push(b.id);b.relationships.push(a.id);a.friends++;b.friends++;a.history.push("Познакомился с "+b.name+".");b.history.push("Познакомился с "+a.name+".");}a.social=Math.max(0,a.social-5);b.social=Math.max(0,b.social-5);}}}}
}
function selectPerson(p){world.selected=p;$("personName").textContent=p.name;$("personData").innerHTML=personDetails(p);$("inspect").classList.add("show");camera.pan(p.x,p.y,450,"Sine.easeOut");}
function togglePause(){world.paused=!world.paused;if(world.paused){sceneRef.tweens.pauseAll();$("pause").textContent="▶ ПРОДОЛЖИТЬ";}else{sceneRef.tweens.resumeAll();$("pause").textContent="Ⅱ ПАУЗА";world.people.forEach(p=>{if(!p.move||!p.move.isPlaying())startWander(p);});}updateHud();}
function cycleSpeed(){world.speed=world.speed===1?2:1;$("speed").textContent="×"+world.speed;sceneRef.tweens.timeScale=world.speed;}
function zoomAt(f,x=sceneRef.scale.width/2,y=sceneRef.scale.height/2){const anchor=camera.getWorldPoint(x,y),next=Phaser.Math.Clamp(camera.zoom*f,.02,2.2);camera.setZoom(next);const after=camera.getWorldPoint(x,y);camera.scrollX+=anchor.x-after.x;camera.scrollY+=anchor.y-after.y;updateHud();}
function update(t){if(world.paused)return;if(t-lastTick>1000){const steps=Math.floor((t-lastTick)/1000);lastTick=t;world.minutes+=steps*10*world.speed;while(world.minutes>=1440){world.minutes-=1440;world.day++;}if(world.selected){$("personData").innerHTML=personDetails(world.selected);}simulateNeeds(steps*10*world.speed);updateHud();}}
function updateHud(){const z=camera?.zoom||1;if(world.people.length)for(const p of world.people){if(p.sprite){p.sprite.setVisible(z>=.105);const label=p.sprite.list[1];if(label)label.setVisible(z>=.20);}}const h=String(Math.floor(world.minutes/60)).padStart(2,"0"),m=String(world.minutes%60).padStart(2,"0");$("clock").innerHTML="ДЕНЬ "+world.day+" · "+h+":"+m+"<br>"+(world.paused?"СИМУЛЯЦИЯ ПРИОСТАНОВЛЕНА":"МИР АКТИВЕН");$("stats").innerHTML="Жителей: "+world.people.filter(p=>p.alive).length+"<br>Титаны: "+world.titans.length+"<br>Масштаб: "+Math.round((camera?.zoom||1)*100)+"%";}
})();
