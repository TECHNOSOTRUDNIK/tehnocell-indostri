(() => {
"use strict";
const stats=document.getElementById("stats");
const world={people:[],bounds:{width:4800,height:3200}};
const names=["Ари","Мика","Леон","Эли","Рен","Нора","Кай","Сена","Тео","Лина","Юн","Эмма","Итан","Мира"];
const config={
 type:Phaser.AUTO,parent:"game",backgroundColor:"#687b55",
 pixelArt:true,roundPixels:true,
 scale:{mode:Phaser.Scale.RESIZE,width:"100%",height:"100%"},
 render:{antialias:false,pixelArt:true},
 physics:{default:"arcade",arcade:{debug:false}},
 scene:{create,update}
};
const game=new Phaser.Game(config);
let peopleLayer,camera,ground,worldLabel;
function create(){
 const scene=this;camera=this.cameras.main;camera.setBounds(0,0,world.bounds.width,world.bounds.height);camera.centerOn(world.bounds.width/2,world.bounds.height/2);
 ground=scene.add.graphics();
 ground.fillStyle(0x71865b,1);ground.fillRect(0,0,world.bounds.width,world.bounds.height);
 // Deterministic-looking pixel landscape patches; no prebuilt settlements.
 for(let i=0;i<520;i++){
  const x=Phaser.Math.Between(0,world.bounds.width),y=Phaser.Math.Between(0,world.bounds.height);
  const r=Phaser.Math.Between(10,34),c=Phaser.Utils.Array.GetRandom([0x657b50,0x788d60,0x6b8056,0x7d8c61]);
  ground.fillStyle(c,0.75);ground.fillRect(x,y,r,r);
 }
 for(let i=0;i<85;i++){
  const x=Phaser.Math.Between(50,world.bounds.width-50),y=Phaser.Math.Between(50,world.bounds.height-50);
  ground.fillStyle(0x526b48,0.9);ground.fillRect(x,y,Phaser.Math.Between(24,60),Phaser.Math.Between(18,45));
  ground.fillStyle(0x8d9867,0.8);ground.fillRect(x+5,y+4,8,7);
 }
 peopleLayer=scene.add.container(0,0);
 worldLabel=scene.add.text(24,24,"НЕОСВОЕННАЯ ЗЕМЛЯ",{fontFamily:"monospace",fontSize:"18px",color:"#f4f0df",stroke:"#283323",strokeThickness:4}).setScrollFactor(0).setDepth(1000);
 scene.input.on("pointerdown",p=>{if(p.y<58||p.y>scene.scale.height-78)return;});
 // Desktop drag and wheel; touch pinch and drag use the same camera.
 let drag=null,lastPinch=0;
 scene.input.on("pointerdown",p=>{if(p.y>scene.scale.height-76||p.y<52)return;drag={x:p.x,y:p.y,sx:camera.scrollX,sy:camera.scrollY};});
 scene.input.on("pointermove",p=>{if(drag&&p.isDown){camera.scrollX=drag.sx-(p.x-drag.x)/camera.zoom;camera.scrollY=drag.sy-(p.y-drag.y)/camera.zoom;}});
 scene.input.on("pointerup",()=>drag=null);
 scene.input.on("wheel",(p,objs,dx,dy)=>{camera.setZoom(Phaser.Math.Clamp(camera.zoom*(dy>0?.9:1.1),.45,2.8));updateStats();});
 document.getElementById("spawn").addEventListener("click",()=>spawnPerson(scene));
 updateStats();
}
function spawnPerson(scene){
 if(world.people.length>=500){return;}
 const person={
  id:crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random(),
  name:Phaser.Utils.Array.GetRandom(names)+" "+Phaser.Math.Between(1,999),
  age:Phaser.Math.Between(16,70),x:Phaser.Math.Between(120,world.bounds.width-120),y:Phaser.Math.Between(120,world.bounds.height-120),
  color:Phaser.Utils.Array.GetRandom([0xe2c49a,0xc58c68,0x9b694e,0xf0d7b2]),
  sex:Phaser.Utils.Array.GetRandom(["М","Ж"]),traits:Phaser.Utils.Array.GetRandom(["любознательный","осторожный","общительный","упрямый","спокойный"])
 };
 world.people.push(person);
 const g=scene.add.graphics();g.fillStyle(0x20251d,1);g.fillRect(-5,1,10,8);g.fillStyle(person.color,1);g.fillRect(-4,-5,8,7);g.fillStyle(0x29251f,1);g.fillRect(-4,-7,8,3);g.lineStyle(1,0x1d241b,1);g.strokeRect(-5,-7,10,16);
 const label=scene.add.text(0,11,person.name,{fontFamily:"monospace",fontSize:"7px",color:"#fff7df",stroke:"#263020",strokeThickness:2}).setOrigin(.5,0);
 const item=scene.add.container(person.x,person.y,[g,label]);item.setSize(16,24);item.setDepth(person.y);item.setInteractive(new Phaser.Geom.Rectangle(-8,-8,16,25),Phaser.Geom.Rectangle.Contains);
 item.on("pointerdown",()=>{document.getElementById("hint").textContent=person.name+" · "+person.age+" лет · "+person.sex+" · "+person.traits;});
 peopleLayer.add(item);person.sprite=item;
 updateStats();
}
function update(){for(const p of world.people){if(p.sprite)p.sprite.setDepth(p.y);}}
function updateStats(){stats.innerHTML="Жителей: "+world.people.length+"<br>Масштаб: "+Math.round((camera?.zoom||1)*100)+"%";}
})();