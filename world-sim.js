(() => {
"use strict";
const $=id=>document.getElementById(id);
const world={people:[],titans:[],width:4800,height:3200,day:1,minutes:480,paused:false,speed:1,selected:null};
const first=["Ари","Мика","Леон","Эли","Рен","Нора","Кай","Сена","Тео","Лина","Юн","Эмма","Итан","Мира","Ася","Даниэль","Рэй","Ирис","Марк","Лея","Том","Софи"];
const last=["Вальд","Рейн","Келлер","Моро","Харт","Фогель","Линд","Бауэр","Кроу","Берн"];
const jobs=["собиратель","охотник","ремесленник","земледелец","строитель","торговец","исследователь","без занятия"];
const traits=["любознательный","осторожный","общительный","упрямый","спокойный","смелый","заботливый","замкнутый"];
const goals=["найти безопасное место","создать семью","построить дом","стать известным","исследовать мир","найти друзей","выжить"];
const cfg={type:Phaser.AUTO,parent:"game",backgroundColor:"#71845e",pixelArt:true,roundPixels:true,scale:{mode:Phaser.Scale.RESIZE,width:"100%",height:"100%"},render:{antialias:false,pixelArt:true},scene:{create,update}};
const game=new Phaser.Game(cfg);let camera,peopleLayer,night,sceneRef,drag=null,lastTick=0;
function create(){sceneRef=this;camera=this.cameras.main;camera.setBounds(0,0,world.width,world.height);camera.centerOn(world.width/2,world.height/2);
 const g=this.add.graphics();g.fillStyle(0x71845e,1).fillRect(0,0,world.width,world.height);
 for(let i=0;i<1000;i++){const x=Phaser.Math.Between(0,world.width),y=Phaser.Math.Between(0,world.height),r=Phaser.Math.Between(8,34);g.fillStyle(Phaser.Utils.Array.GetRandom([0x687e56,0x7d9065,0x77875b,0x84936a]),.65).fillRect(x,y,r,r);}
 for(let i=0;i<180;i++){const x=Phaser.Math.Between(35,world.width-35),y=Phaser.Math.Between(35,world.height-35);g.fillStyle(0x435c40,.9).fillCircle(x,y,Phaser.Math.Between(7,15));g.fillStyle(0x71885b,1).fillCircle(x-3,y-4,Phaser.Math.Between(5,10));}
 // A river gives the initially empty land a readable natural geography.
 g.lineStyle(34,0x587b82,.75);g.beginPath();g.moveTo(0,620);g.lineTo(900,850);g.lineTo(1700,720);g.lineTo(2600,1120);g.lineTo(3600,980);g.lineTo(4800,1250);g.strokePath();
 g.lineStyle(18,0x91a8a0,.55);g.beginPath();g.moveTo(0,620);g.lineTo(900,850);g.lineTo(1700,720);g.lineTo(2600,1120);g.lineTo(3600,980);g.lineTo(4800,1250);g.strokePath();
 peopleLayer=this.add.container(0,0);night=this.add.rectangle(0,0,this.scale.width,this.scale.height,0x10152b,0).setOrigin(0).setScrollFactor(0).setDepth(2000);
 this.scale.on("resize",s=>night.setSize(s.width,s.height));
 this.input.on("pointerdown",p=>{if(p.y<48||p.y>this.scale.height-65)return;drag={x:p.x,y:p.y,sx:camera.scrollX,sy:camera.scrollY};});
 this.input.on("pointermove",p=>{if(drag&&p.isDown){camera.scrollX=drag.sx-(p.x-drag.x)/camera.zoom;camera.scrollY=drag.sy-(p.y-drag.y)/camera.zoom;}});
 this.input.on("pointerup",()=>drag=null);
 this.input.on("wheel",(p,o,dx,dy)=>zoom(dy>0?.88:1.14));
 // Pinch-to-zoom for touchscreens.
 let pinchStart=0,pinchZoom=1;
 this.input.on("pointerdown",()=>{const a=this.input.pointer1,b=this.input.pointer2;if(a.isDown&&b.isDown){pinchStart=Phaser.Math.Distance.Between(a.x,a.y,b.x,b.y);pinchZoom=camera.zoom;}});
 this.input.on("pointermove",()=>{const a=this.input.pointer1,b=this.input.pointer2;if(a.isDown&&b.isDown&&pinchStart>0){const d=Phaser.Math.Distance.Between(a.x,a.y,b.x,b.y);camera.setZoom(Phaser.Math.Clamp(pinchZoom*d/pinchStart,.025,3));updateHud();}});
 this.input.on("pointerup",()=>{pinchStart=0;});
 $("spawn").onclick=()=>spawnPerson();$("pause").onclick=togglePause;$("speed").onclick=cycleSpeed;$("close").onclick=()=>{$("inspect").classList.remove("show");world.selected=null;};
 updateHud();lastTick=this.time.now;
}
function spawnPerson(){if(world.people.length>=500){$("hint").textContent="Достигнут предел прототипа: 500 жителей.";return;}
 const p={id:world.people.length+1,name:Phaser.Utils.Array.GetRandom(first)+" "+Phaser.Utils.Array.GetRandom(last),age:Phaser.Math.Between(16,58),sex:Phaser.Utils.Array.GetRandom(["Мужчина","Женщина"]),job:Phaser.Utils.Array.GetRandom(jobs),trait:Phaser.Utils.Array.GetRandom(traits),goal:Phaser.Utils.Array.GetRandom(goals),x:Phaser.Math.Clamp(camera.scrollX+Phaser.Math.Between(70,Math.max(90,camera.width/camera.zoom-70)),40,world.width-40),y:Phaser.Math.Clamp(camera.scrollY+Phaser.Math.Between(90,Math.max(110,camera.height/camera.zoom-90)),40,world.height-40),hunger:Phaser.Math.Between(8,35),energy:Phaser.Math.Between(55,100),social:Phaser.Math.Between(15,75),friends:0,activity:"осматривается",alive:true,move:null,health:100,relationships:[],history:["Появился в этом мире."],subjectsOfYmir:Math.random()<.18,hasTitanPower:false};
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
function cycleSpeed(){world.speed=world.speed===1?2:world.speed===2?4:1;$("speed").textContent="×"+world.speed;sceneRef.tweens.timeScale=world.speed;}
function zoom(f){camera.setZoom(Phaser.Math.Clamp(camera.zoom*f,.025,3));updateHud();}
function update(t){if(world.paused)return;if(t-lastTick>1000){const steps=Math.floor((t-lastTick)/1000);lastTick=t;world.minutes+=steps*10*world.speed;while(world.minutes>=1440){world.minutes-=1440;world.day++;}if(world.selected){$("personData").innerHTML=personDetails(world.selected);}simulateNeeds(steps*10*world.speed);updateHud();}}
function updateHud(){const h=String(Math.floor(world.minutes/60)).padStart(2,"0"),m=String(world.minutes%60).padStart(2,"0");$("clock").innerHTML="ДЕНЬ "+world.day+" · "+h+":"+m+"<br>"+(world.paused?"СИМУЛЯЦИЯ ПРИОСТАНОВЛЕНА":"МИР АКТИВЕН");$("stats").innerHTML="Жителей: "+world.people.filter(p=>p.alive).length+"<br>Титаны: "+world.titans.length+"<br>Масштаб: "+Math.round((camera?.zoom||1)*100)+"%";}
})();
