(() => {
"use strict";
const $=id=>document.getElementById(id);
const world={people:[],width:4800,height:3200,day:1,minutes:480,paused:false,speed:1,selected:null};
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
 this.input.on("wheel",(p,o,dx,dy)=>zoom(dy>0?.9:1.1));
 $("spawn").onclick=()=>spawnPerson();$("pause").onclick=togglePause;$("speed").onclick=cycleSpeed;$("close").onclick=()=>{$("inspect").classList.remove("show");world.selected=null;};
 updateHud();lastTick=this.time.now;
}
function spawnPerson(){if(world.people.length>=500){$("hint").textContent="Достигнут предел прототипа: 500 жителей.";return;}
 const p={id:world.people.length+1,name:Phaser.Utils.Array.GetRandom(first)+" "+Phaser.Utils.Array.GetRandom(last),age:Phaser.Math.Between(16,58),sex:Phaser.Utils.Array.GetRandom(["Мужчина","Женщина"]),job:Phaser.Utils.Array.GetRandom(jobs),trait:Phaser.Utils.Array.GetRandom(traits),goal:Phaser.Utils.Array.GetRandom(goals),x:Phaser.Math.Between(180,world.width-180),y:Phaser.Math.Between(180,world.height-180),hunger:Phaser.Math.Between(8,35),energy:Phaser.Math.Between(55,100),social:Phaser.Math.Between(15,75),friends:0,activity:"осматривается",alive:true,move:null};
 const body=sceneRef.add.graphics();body.fillStyle(0x22251d,1).fillRect(-5,1,10,8);body.fillStyle(Phaser.Utils.Array.GetRandom([0xe2c49a,0xc58c68,0x9b694e,0xf0d7b2]),1).fillRect(-4,-5,8,7);body.fillStyle(0x29251f,1).fillRect(-4,-7,8,3);body.lineStyle(1,0x1d241b,1).strokeRect(-5,-7,10,16);
 const label=sceneRef.add.text(0,11,p.name,{fontFamily:"monospace",fontSize:"8px",color:"#fff7df",stroke:"#263020",strokeThickness:3}).setOrigin(.5,0);
 const sprite=sceneRef.add.container(p.x,p.y,[body,label]).setSize(18,26).setDepth(p.y);sprite.setInteractive(new Phaser.Geom.Rectangle(-9,-9,18,27),Phaser.Geom.Rectangle.Contains);
 sprite.on("pointerdown",pointer=>{if(drag&&Math.abs(pointer.downX-pointer.x)+Math.abs(pointer.downY-pointer.y)>8)return;selectPerson(p);});
 p.sprite=sprite;world.people.push(p);startWander(p);$("hint").textContent=p.name+" появился в этом мире.";updateHud();}
function startWander(p){if(world.paused||!p.alive||!p.sprite)return;const dx=Phaser.Math.Between(-260,260),dy=Phaser.Math.Between(-220,220),x=Phaser.Math.Clamp(p.x+dx,40,world.width-40),y=Phaser.Math.Clamp(p.y+dy,40,world.height-40);p.activity=p.energy<25?"отдыхает":p.hunger>75?"ищет еду":p.social>80?"ищет общения":"исследует окрестности";
 const duration=Phaser.Math.Between(3500,7500);p.move=sceneRef.tweens.add({targets:p.sprite,x,y,duration,ease:"Sine.easeInOut",onUpdate:()=>{p.x=p.sprite.x;p.y=p.sprite.y;p.sprite.setDepth(p.y);},onComplete:()=>{p.x=x;p.y=y;if(!world.paused){p.energy=Math.max(0,p.energy-Phaser.Math.Between(2,6));p.hunger=Math.min(100,p.hunger+Phaser.Math.Between(2,5));p.social=Math.min(100,p.social+Phaser.Math.Between(1,4));startWander(p);}}});}
function selectPerson(p){world.selected=p;$("personName").textContent=p.name;$("personData").innerHTML="Возраст: "+p.age+" лет<br>Пол: "+p.sex+"<br>Занятие: "+p.job+"<br>Характер: "+p.trait+"<br>Цель: "+p.goal+"<hr style='border:0;border-top:1px solid #ffffff22'>Состояние: "+p.activity+"<br>Голод: "+Math.round(p.hunger)+"%<br>Энергия: "+Math.round(p.energy)+"%<br>Общение: "+Math.round(100-p.social)+"%";$("inspect").classList.add("show");camera.pan(p.x,p.y,450,"Sine.easeOut");}
function togglePause(){world.paused=!world.paused;if(world.paused){sceneRef.tweens.pauseAll();$("pause").textContent="▶ ПРОДОЛЖИТЬ";}else{sceneRef.tweens.resumeAll();$("pause").textContent="Ⅱ ПАУЗА";world.people.forEach(p=>{if(!p.move||!p.move.isPlaying())startWander(p);});}updateHud();}
function cycleSpeed(){world.speed=world.speed===1?2:world.speed===2?4:1;$("speed").textContent="×"+world.speed;sceneRef.tweens.timeScale=world.speed;}
function zoom(f){camera.setZoom(Phaser.Math.Clamp(camera.zoom*f,.35,3));updateHud();}
function update(t){if(world.paused)return;if(t-lastTick>1000){const steps=Math.floor((t-lastTick)/1000);lastTick=t;world.minutes+=steps*10*world.speed;while(world.minutes>=1440){world.minutes-=1440;world.day++;}for(const p of world.people){p.age+=0; if(world.selected===p){$("personData").innerHTML="Возраст: "+p.age+" лет<br>Пол: "+p.sex+"<br>Занятие: "+p.job+"<br>Характер: "+p.trait+"<br>Цель: "+p.goal+"<hr style='border:0;border-top:1px solid #ffffff22'>Состояние: "+p.activity+"<br>Голод: "+Math.round(p.hunger)+"%<br>Энергия: "+Math.round(p.energy)+"%<br>Общение: "+Math.round(100-p.social)+"%";}}updateHud();}}
function updateHud(){const h=String(Math.floor(world.minutes/60)).padStart(2,"0"),m=String(world.minutes%60).padStart(2,"0");$("clock").innerHTML="ДЕНЬ "+world.day+" · "+h+":"+m+"<br>"+(world.paused?"СИМУЛЯЦИЯ ПРИОСТАНОВЛЕНА":"МИР АКТИВЕН");$("stats").innerHTML="Жителей: "+world.people.length+"<br>Масштаб: "+Math.round((camera?.zoom||1)*100)+"%";}
})();
