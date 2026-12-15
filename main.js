(() => {
"use strict";

const $ = (id) => document.getElementById(id);
const screens = ["home","mode","room","join","select","battle","result","help","settings"];
const CHARACTERS = [
 {id:"red",nickname:"焚妖大祭司",name:"赤天狗",sigil:"赤",color:"#e65343",dark:"#781f25",special:"妖火焚身",air:"赤炎陨落",ultimate:"焚天妖火",super:"赤火烈犬破",quote:"一切污秽，逃不过我的重瞳",damage:9,ult:27,sup:40.5,range:230,style:"fire",line:"以吾之火，焚尽万恶！"},
 {id:"orange",nickname:"邪神镇压兵器",name:"人龙战甲",sigil:"机",color:"#f39a37",dark:"#85471d",special:"双炮追击",air:"浮游炮空袭",ultimate:"能量炮",super:"镭射歼灭炮",quote:"镇压执行完毕，目标再起不能",damage:9.5,ult:28.5,sup:42.75,range:390,style:"tech",line:"最终镇压程序，启动！"},
 {id:"yellow",nickname:"龙凤圣者",name:"天锋侠",sigil:"日",color:"#e8c34f",dark:"#80652b",special:"日轮冲击",air:"月华坠击",ultimate:"龙凤天罚",super:"日月交辉",quote:"瑞兽交织，吾随而生",damage:9,ult:27,sup:40.5,range:320,style:"light",line:"日月同辉，万象归一！"},
 {id:"green",nickname:"清风之剑仙",name:"璇岚",sigil:"风",color:"#5dc987",dark:"#246447",special:"旋风剑刃",air:"空灵剑雨",ultimate:"万叶归宗",super:"翠风千里",quote:"清风徐来，亦作锋芒",damage:8.5,ult:25.5,sup:38.25,range:260,style:"wind",line:"一剑起清风，万叶皆为刃！"},
 {id:"cyan",nickname:"御水战虎",name:"沧浪",sigil:"虎",color:"#35c6c7",dark:"#155d70",special:"水虎冲拳",air:"水虎坠",ultimate:"万虎奔潮",super:"沧虎强袭",quote:"和平，才是我的句号",damage:9.5,ult:28.5,sup:42.75,range:210,style:"water",line:"水势无尽，猛虎破浪！"},
 {id:"blue",nickname:"宇宙使者",name:"德斯",sigil:"星",color:"#438ef2",dark:"#1b3e88",special:"星爆射线",air:"星云坠落",ultimate:"神罚",super:"星体分身",quote:"在宇宙之中，没有人会回应你",damage:8.5,ult:25.5,sup:38.25,range:520,style:"cosmos",line:"凡尘之躯，接受宇宙的审判！",guardBreak:"super"},
 {id:"purple",nickname:"暗影绝望君主",name:"诺尔莫威",sigil:"骷",color:"#a779e8",dark:"#49256f",special:"暗影骷髅",air:"空中亡灵",ultimate:"亡灵盛宴",super:"暗黑领域",quote:"没有人可以惩罚我，没有人可以战胜我！",damage:9,ult:27,sup:40.5,range:440,style:"shadow",line:"坠入永夜吧，感受真正的绝望！",lock:true}
];
const portraitPath = (id) => `assets/portraits/${id}.png`;
const portraitId = (id, right) => right && id === "red" ? "red-left" : id;
const mirrorPortrait = (id, right) => right && id !== "red";
function loadArt(path) {
 const image = new Image();
 image.src = path;
 return image;
}
const fighterArt = Object.fromEntries(CHARACTERS.map(({id}) => [id, {
 portrait:loadArt(portraitPath(id)),
 cutIn:loadArt(`assets/cutins/${id}.png`),
 ultimateArt:loadArt(`assets/cutins/${id}-ultimate.png`),
 sprite:loadArt(`assets/sprites/${id}.png`)
}]));
const awakenedCyan=loadArt("assets/sprites/cyan-awakened.png");
const motionSheets=Object.fromEntries(
 [...CHARACTERS.map(({id})=>id),"red-left","cyan-awakened"].map(id=>[id,loadArt(`assets/motion/${id}.png`)])
);
const extraSheets=Object.fromEntries(Object.keys(motionSheets).map(id=>[id,loadArt(`assets/extra-motion/${id}.png`)]));
const sparks=loadArt("assets/extra-motion/sparks.png");
const MOTION_CELL=96, EXTRA_CELL=128, SPARK_CELL=32;
const redLeft = loadArt("assets/sprites/red-left.png");
const redRightPortrait = loadArt(portraitPath("red-left"));
const attackKeys = ["j","k","u","i","o"];
const playerKeys = ["w","a","s","d","l","qte",...attackKeys];
// Visible height and transparent padding below each standing sprite.
const spriteBounds = {
 "blue": [76, 5],
 "cyan-awakened": [75, 1],
 "cyan": [74, 1],
 "green": [75, 1],
 "orange": [70, 6],
 "purple": [68, 2],
 "red-left": [74, 0],
 "red": [75, 1],
 "yellow": [68, 6],
};
const WALK_CYCLE_LENGTH=120;
const STAGES = [
 {name:"城市 · 白天",id:"day",deck:.82,a:"#94c4e9",b:"#dec3a0",c:"#34384a"},
 {name:"城市 · 夜晚",id:"night",deck:.82,a:"#19263e",b:"#5b3561",c:"#1e2337"},
 {name:"废墟",id:"ruins",deck:.82,a:"#67707b",b:"#a69279",c:"#363437"},
 {name:"竞技台",id:"arena",deck:.82,a:"#4c6275",b:"#cc9d68",c:"#4b3638"},
 {name:"破旧工厂",id:"factory",deck:.82,a:"#344147",b:"#967655",c:"#292b30"},
 {name:"烂尾楼",id:"construction",deck:.82,a:"#60758b",b:"#c59078",c:"#333339"}
];
const stagePath = (stage) => `assets/backgrounds/${stage.id}.png`;
const stageArt = Object.fromEntries(STAGES.map(stage => [stage.id,loadArt(stagePath(stage))]));
const state = {
 mode:"single", p1Index:0,p2Index:1,selectTurn:1,hasPicked:[false,false],stageIndex:null,localTwo:false,
 players:[],clones:[],cloneSequence:0,effects:[],timer:120,remaining:120,running:false,lastTime:0,raf:0,
 keys:new Set(),settings:{difficulty:1,roundTime:120,language:"zh-CN"},roomCode:"",socket:null,roomReady:false,remoteSeat:0,remoteConfirmed:false,guestKeys:new Set(),lastSync:0,
 round:null,roundNumber:1,score:[0,0],
 cutscene:null,paused:false,roundEnded:false,aiThink:0,mouseAttack:false,
 domain:null,lastLatency:0,battleTime:0,attackSeq:0
};
const canvas=$("gameCanvas"),ctx=canvas.getContext("2d");
const W=1280,H=720,FLOOR=590,FIGHTER_HEIGHT=146;
const JUMP_HEIGHT=FIGHTER_HEIGHT*1.5,JUMP_GRAVITY=3100;
const JUMP_SPEED=Math.sqrt(2*JUMP_GRAVITY*JUMP_HEIGHT);
const ROUND_START_TIME=1.55,KO_FLASH_TIME=1,WIN_BANNER_TIME=1.0,MATCH_WIN_BANNER_TIME=3.0;
const KO_GRAVITY=1700;
const STAGE_FIGHTERS={day:["red"],night:["orange"],ruins:["yellow"],arena:["green"],factory:["cyan"],construction:["blue","purple"]};
const ROOM_CODE=/^[ABCDEFGHJKMNPQRSTUVWXYZ2-9]{6}$/;
const buffFor=player=>STAGE_FIGHTERS[STAGES[state.stageIndex]?.id]?.includes(player.char.id)??false;
const reduceMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)");
const VOICE_PITCH={red:.78,orange:.62,yellow:.94,green:1.18,cyan:1,blue:1.08,purple:.49};
/* Domain state is serializable and advanced by the match host. */
const DOMAIN_NAMES={red:"烈犬焚魔坛",orange:"重关军甲库",yellow:"殿堂圣明所",green:"青岚万里图",cyan:"沧虎强袭",blue:"星河终寂",purple:"暗怖恐影墓"};
const HIDDEN_DOMAIN_OWNERS=new Set(["red","orange","blue","purple"]);
const domainFrames=Object.fromEntries(Object.keys(DOMAIN_NAMES).map(id=>[
 id,Array.from({length:5},(_,i)=>loadArt(`assets/domains/${id}-${i}.png`))
]));
const armoryDoors=["left","right"].map(side=>loadArt(`assets/domains/armory-${side}.png`));
const domainTitles=Object.fromEntries(Object.keys(DOMAIN_NAMES).map(id=>[id,loadArt(`assets/domains/${id}-title.png`)]));
const domainTransitions=Object.fromEntries(Object.keys(DOMAIN_NAMES).map(id=>[id,loadArt(`assets/domains/${id}-transition.png`)]));
const domainType=()=>state.players[state.domain.caster].char.id;
function openDomain(p){
 if(!p||!state.running||state.paused||state.round?.phase!=="fight"||state.cutscene||
  p.domainUsed||p.energy<70||p.health<=0||p.health>=maxHealth(p)*.35)return;
 const seat=owner(p),d=state.domain;
 if(d&&(d.phase!=="opening"||d.caster===seat||d.time>=4))return;
 p.energy-=70;p.domainUsed=true;
 if(d){
  d.phase="clash";d.time=0;d.taps=[0,0];d.cpuTap=.16;
 }else{
  state.domain={phase:"opening",caster:seat,time:0,hazards:[],next:0,skulls:0,lastSword:-1,
   declared:false};
  state.effects=[];state.clones=[];
  for(const fighter of state.players){
   fighter.vx=0;fighter.pendingNormal=null;fighter.charge=null;
  }
 }
}
function domainTap(seat){
 const d=state.domain;
 if(d?.phase==="clash"&&d.time<5)d.taps[seat]++;
}
function domainAllows(p,key){
 const d=state.domain;
 if(!d)return true;
 if(d.phase!=="active")return false;
 const type=domainType(),caster=owner(p)===d.caster;
 if(caster&&HIDDEN_DOMAIN_OWNERS.has(type))return false;
 if(!caster&&type==="yellow"&&key!=="k")return false;
 return key!=="i";
}
function domainSword(p){
 const d=state.domain;
 if(d.time-d.lastSword<.2-1e-8||d.hazards.length>=10)return;
 d.lastSword=d.time;
 d.hazards.push(domainMissile("sword",opponent(p),DODGE_SPEED));
}
function domainMissile(kind,target,speed){
 const edge=Math.floor(Math.random()*4);
 const x=edge===0?0:edge===1?W:rand(30,W-30);
 const y=edge===2?0:edge===3?H:rand(60,FLOOR);
 const angle=Math.atan2(target.y-65-y,target.x-x);
 return {kind,x,y,angle,speed,age:0};
}
function domainDamage(caster,target,damage){
 if(target.health<=0)return;
 target.health=Math.max(0,target.health-damage);
 target.energy=Math.min(energyCap(target),target.energy+1);
 target.hitFlash=.18;target.damageTakenCount++;caster.damageDealtCount++;
 spawnImpact(target.x,target.y-65,false);
 if(!target.health)finishRound(owner(caster),true);
}
function finishDomain(){
 const d=state.domain,caster=state.players[d.caster],target=opponent(caster),type=domainType();
 state.domain=null;
 target.domainBurn=0;
 if(type==="cyan")domainDamage(caster,target,15);
 if(type==="purple"&&d.skulls)domainDamage(caster,target,Math.min(112,d.skulls*7));
 if(type==="blue"){
  if(d.guilty)caster.judgment=8;
  else target.weakened=10;
 }
}
function advanceDomain(dt){
 const d=state.domain;
 if(!d)return true;
 d.time+=dt;
 const caster=state.players[d.caster],target=opponent(caster),type=domainType();
 if(d.phase==="clash"){
  for(const p of state.players)if(p.ai){
   d.cpuTap-=dt;
   if(d.cpuTap<=0){domainTap(owner(p));d.cpuTap=rand(.09,.23);}
  }
  if(d.time>=5){
   if(d.taps[0]===d.taps[1])state.domain=null;
   else {d.caster=d.taps[0]>d.taps[1]?0:1;d.phase="opening";d.time=0;d.contested=true;}
  }
  return false;
 }
 if(d.phase==="opening"){
  if(target.ai&&!d.contested&&d.time>=1.25&&d.time<4){openDomain(target);if(d.phase==="clash")return false;}
  if(d.time>=4&&!d.declared){
   d.declared=true;
   characterVoice(caster,DOMAIN_NAMES[type]);
   playEffect("super",caster.char.style);
  }
  if(d.time>=6){
   d.phase="active";d.time=0;
   d.guilty=caster.damageTakenCount>caster.damageDealtCount;
   if(type==="orange")d.beams=[{x:0,y:150,angle:0},{x:W,y:130,angle:Math.PI}];
  }
  return false;
 }
 if(d.time>=7){finishDomain();return false;}
 if(type==="cyan")caster.awakened=Math.max(caster.awakened,dt*2);
 if(type==="green"&&caster.ai&&d.time-d.lastSword>=.25)domainSword(caster);
 if(type==="red"||type==="purple"){
  while(d.next<=d.time){
   d.hazards.push(type==="red"?{kind:"fire",x:rand(65,W-65),age:0}:domainMissile("skull",target,310));
   d.next+=type==="red"?.5:1/3;
  }
 }
 d.hazards=d.hazards.filter(h=>{
  h.age+=dt;
  if(h.kind==="fire"){
   if(h.age>=.25&&!h.hit&&Math.abs(target.x-h.x)<47&&!target.dodge){
    h.hit=true;domainDamage(caster,target,9);
    if(!target.domainBurn)target.domainBurnClock=.5;
    target.domainBurn=3;
   }
   return h.age<.53;
  }
  if(h.kind==="skull"&&h.age<=2.5)h.angle=Math.atan2(target.y-65-h.y,target.x-h.x);
  h.x+=Math.cos(h.angle)*h.speed*dt;h.y+=Math.sin(h.angle)*h.speed*dt;
  if(Math.abs(h.x-target.x)<37&&Math.abs(h.y-(target.y-65))<55&&(h.kind==="skull"||!target.dodge)){
   if(h.kind==="skull")d.skulls=Math.min(16,d.skulls+1);
   else domainDamage(caster,target,5);
   return false;
  }
  return h.x>=-40&&h.x<=W+40&&h.y>=-40&&h.y<=H+40;
 });
 if(target.domainBurn>0){
  target.domainBurn=Math.max(0,target.domainBurn-dt);
  target.domainBurnClock-=dt;
  if(target.domainBurnClock<=0){target.domainBurnClock+=.5;domainDamage(caster,target,1.5);}
 }
 if(d.beams){
  let touched=false;
  for(const beam of d.beams){
   const dx=target.x-beam.x,dy=target.y-65-beam.y;
   const delta=Math.atan2(Math.sin(Math.atan2(dy,dx)-beam.angle),Math.cos(Math.atan2(dy,dx)-beam.angle));
   beam.angle+=clamp(delta,-.36*dt,.36*dt);
   touched||=Math.abs(dx*Math.sin(beam.angle)-dy*Math.cos(beam.angle))<23;
  }
  if(touched&&!target.dodge){
   d.laserTime=(d.laserTime||0)+dt;
   if(d.laserTime>=.25){d.laserTime-=.25;domainDamage(caster,target,2.25);}
  }
 }
 return state.domain===d;
}
function drawDomainArt(view){
 const d=state.domain;
 if(!d)return;
 const {left,top,width,height}=view;
 const art=seat=>domainFrames[state.players[seat].char.id][Math.floor(d.time*7)%5];
 const draw=image=>{if(image.naturalWidth)ctx.drawImage(image,left,top,width,height);};
 ctx.imageSmoothingEnabled=false;
 if(d.phase==="clash"){
  const split=clamp(.5+(d.taps[0]-d.taps[1])*.022,.08,.92);
  draw(art(1));
  ctx.save();ctx.beginPath();ctx.rect(left,top,width*split,height);ctx.clip();draw(art(0));ctx.restore();
 }else if(d.phase==="active"||d.contested&&d.phase==="opening"){draw(art(d.caster));}
 else {
  const p=state.players[d.caster],factor=clamp(d.time/4,0,1);
  const transition=domainTransitions[p.char.id];
  ctx.save();ctx.beginPath();ctx.arc(p.x,p.y-65,Math.hypot(width,height)*factor,0,Math.PI*2);ctx.clip();
  draw(art(d.caster));
  if(p.char.id==="orange"&&d.time<4){
   const slide=clamp((d.time-1.65)/2.25,0,1)*width/2;
   armoryDoors.forEach((door,i)=>{
    if(door.naturalWidth)ctx.drawImage(door,left+i*width/2+(i?slide:-slide),top,width/2,height);
   });
  }
  if(transition.naturalWidth&&d.time<4){
   const size=110+650*factor;
   ctx.globalAlpha=Math.sin(factor*Math.PI)*.86;
   ctx.drawImage(transition,p.x-size/2,p.y-68-size/2,size,size);
  }
  ctx.restore();
 }
}
function drawDomainHazards(){
 const d=state.domain;
 if(d?.phase!=="active")return;
 for(const h of d.hazards){
  if(h.kind==="fire")skillAnimation.glyph(ctx,"fire",h.age<.25?"crack":"fan",h.x,h.age<.25?FLOOR-10:FLOOR/2,h.age<.25?110:FLOOR+20,h.age<.25?34:95,1,h.age<.25?0:-Math.PI/2);
  else skillAnimation.glyph(ctx,h.kind==="skull"?"shadow":"wind",h.kind,h.x,h.y,77,77,1,h.angle);
 }
 for(const b of d.beams||[]){
  skillAnimation.glyph(ctx,"tech","beam",b.x+Math.cos(b.angle)*W/2,b.y+Math.sin(b.angle)*W/2,W*1.8,47,1,b.angle);
 }
}
function domainHUD(){
 const d=state.domain,panel=$("domainStatus");
 panel.hidden=!d;
 if(!d)return;
 let label=DOMAIN_NAMES[domainType()];
 if(d.phase==="clash")label=`领域对冲 · ${Math.ceil(Math.max(0,5-d.time))} 秒 · ${d.taps[0]} : ${d.taps[1]} · ${state.localTwo?"P1 空格 / P2 回车":"连按空格"}`;
 else if(d.phase==="active"){
  label+=` · ${Math.ceil(7-d.time)} 秒`;
  if(domainType()==="purple")label+=` · 骷髅 ${d.skulls}/16`;
  if(domainType()==="blue")label+=d.guilty?" · 有罪":" · 无罪";
 }
 panel.textContent=label;
}

const MAX_HP=300, MAX_ENERGY=140, ENERGY_PER_ATTACK=2.8;
const RANDOM_PICK=CHARACTERS.length;
const defaultYellow=p=>p.char.id==="yellow"&&p.form==="normal";
const baseSpecialAverage=CHARACTERS.filter(c=>c.id!=="yellow").reduce((sum,c)=>sum+c.damage,0)/(CHARACTERS.length-1);
const isDragon=p=>p.char.id==="yellow"&&p.form==="dragon";
const isPhoenix=p=>p.char.id==="yellow"&&p.form==="phoenix";
const maxHealth=p=>isDragon(p)?450:MAX_HP;
const energyCap=p=>p.char.id==="orange"?70:p.char.id==="cyan"?120:MAX_ENERGY;
const owner=p=>p.side==="left"?0:1;
const opponent=p=>state.players[1-owner(p)];
const fighters=()=>[...state.players,...state.clones];
const moveSpeed=p=>p.awakened>0?MOVE_SPEED*2:isPhoenix(p)?MOVE_SPEED*3.5:isDragon(p)?MOVE_SPEED*.5:p.invisible>0?MOVE_SPEED*2:p.char.id==="orange"?MOVE_SPEED*1.25:MOVE_SPEED;
const chargeStage=seconds=>seconds>=2.4-1e-8?3:seconds>=1.2-1e-8?2:1;
const normalDelay=p=>isPhoenix(p)?.05:NORMAL_COOLDOWN/(p.invisible>0?1.2:1);
const attackPower=(p,damage,kind)=>damage*(p.clone?.3:1)*(p.awakened>0?3.5:1)*
  (isDragon(p)?2.5:isPhoenix(p)?(kind==="special"?.5:.32):
  defaultYellow(p)?.7*(kind==="normal"?1:baseSpecialAverage/p.char.damage):1);
function switchForm(p){
 if(p.form==="normal"){
  if(p.energy<MAX_ENERGY)return;
  p.energy-=MAX_ENERGY;
 }
 const ratio=p.health/maxHealth(p);
 p.form=isDragon(p)?"phoenix":"dragon";
 p.health=maxHealth(p)*ratio;
 p.phoenixAttacks=0;
 p.aiFormTimer=p.ai?rand(3,6):0;
}
function beginCharge(p){
 if(p.energy<70)return;
 p.charge=0;p.chargeHits=0;p.chargeSpecialHits=0;p.chargeReleased=false;p.guard=false;p.vx=0;
 p.action="idle";p.actionTime=0;
}
function releaseCharge(p){
 if(p?.charge==null||!state.running||state.paused||state.round?.phase!=="fight")return;
 if(state.cutscene){p.chargeReleased=true;return;}
 p.chargeReleased=false;
 const elapsed=p.charge;
 p.charge=null;p.energy=0;
 doCinematic(p,"ultimate",[28.5,60,120][chargeStage(elapsed)-1]);
}
function tickMechanics(dt){
 for(const p of state.players){
  p.judgment=Math.max(0,p.judgment-dt);p.weakened=Math.max(0,p.weakened-dt);
  p.awakened=Math.max(0,p.awakened-dt);
  p.aiFormTimer=Math.max(0,p.aiFormTimer-dt);
  p.burnPower=Math.max(0,p.burnPower-dt);
  p.invisible=Math.max(0,p.invisible-dt);
  if(p.charge!=null&&!state.cutscene){
   if(p.chargeReleased)releaseCharge(p);
   else {
    p.charge=Math.min(2.4,p.charge+dt);
    if(p.ai&&chargeStage(p.charge)>=2)releaseCharge(p);
   }
  }
  if(p.burnTicks>0){
   p.burnClock-=dt;
   while(p.burnClock<=0&&p.burnTicks>0){
    p.burnTicks--;p.burnClock+=.5;
    loseHealth(opponent(p),p,1.5);
    if(p.health===0){finishRound(1-owner(p),true);return;}
   }
  }
 }
 for(const clone of state.clones)clone.cloneTime-=dt;
 state.clones=state.clones.filter(clone=>clone.cloneTime>0);
}
const GROUND_SPECIAL_TIME=.5, AIR_SPECIAL_TIME=.6;
const MOVE_SPEED=330, DODGE_SPEED=990, DODGE_TIME=.3, GUARD_COOLDOWN=3;
// ── 二段跳 / 下坠攻击 ──────────────────────────────────────────────
// 跳跃高度与起跳速度平方成正比，所以 60% 高度对应 √0.6 倍速度。
const DOUBLE_JUMP_SCALE=Math.sqrt(.6);
const DIVE_GRAVITY_SCALE=1.25;      // 下坠速度 = 普通下坠的 1.25 倍
const DIVE_LAUNCH_VY=540;           // 起手向下的初速度
const DIVE_SPEED_MAX=780;           // 瞄准水平速度上限（只瞄准，不追踪）
const DIVE_DAMAGE_SCALE=1.2;
const DIVE_HIT_RADIUS=78;           // 下坠途中接触判定
const DIVE_IMPACT_RADIUS=118;       // 落地冲击判定
const DIVE_RECOVER=.28;
// ── 倒地 / 受击 / 连击 ────────────────────────────────────────────
const DIVE_DOWN_TIME=.6, COMBO_DOWN_TIME=.7;
const HIT_STUN=.15;                 // 每次成功造成伤害的受击硬直
const COMBO_FINISH_STUN=.4;        // 吃满四段普攻的受击硬直
const COMBO_FINISH_SLIDE=210;       // 四段收尾后向后滑行
const KNOCKDOWN_VX=216, KNOCKDOWN_VY=264;
const FULL_COMBO_RESET=3.2;         // 超过该间隔未再吃满四段则不累计
const NORMAL_STARTUP=.035;
const NORMAL_COOLDOWN=.15, COMBO_COOLDOWN=.7, NORMAL_RANGE=125;
const DIVE_BLOCK_STUN=.3;
const cinematicHitLife=.42, ULTIMATE_DAMAGE_SCALE=1.25, SUPER_DAMAGE_SCALE=1.35;
// ── 演出 ──────────────────────────────────────────────────────────
const KO_FLASH_INTERVAL=.1;         // 每秒切换红白 10 次
// ── 电脑难度档位（对应设置里的 0.65 / 1 / 1.3 / 1.65）──────────────
// think=决策间隔 guard=格挡率 aggro=普攻欲望 skill=特殊技欲望
// dodgeRate/jumpRate=闪身/起跳频率 dbl/dive=二段跳/下坠倾向 speed=移速倍率
// cdScale=出手间隔倍率 standoff=保持距离 jumpCd/diveCd=起跳/下坠冷却
const AI_PROFILES=[
 {max:.7,  think:.44, guard:.12, aggro:.19,skill:.11,dodgeRate:.04,jumpRate:.07,dbl:.45,dive:.30,speed:.45, cdScale:1.38,standoff:124,dodgeCd:3.6,jumpCd:3.2,diveCd:4.6,hard:false},
 {max:1.05,think:.36, guard:.20, aggro:.26,skill:.17,dodgeRate:.08,jumpRate:.08,dbl:.28,dive:.18,speed:.74, cdScale:1.24,standoff:108,dodgeCd:2.9,jumpCd:3.0,diveCd:4.0,hard:false},
 {max:1.4, think:.13, guard:.66, aggro:.62,skill:.50,dodgeRate:.26,jumpRate:.22,dbl:.55,dive:.45,speed:1.06,cdScale:.92, standoff:88, dodgeCd:1.7,jumpCd:1.8,diveCd:2.8,hard:true},
 {max:99,  think:.045,guard:.985,aggro:.96,skill:.90,dodgeRate:.55,jumpRate:.30,dbl:.80,dive:.70,speed:1.30,cdScale:.68, standoff:76, dodgeCd:.8, jumpCd:1.15,diveCd:2.2,hard:true}
];
const aiProfile=()=>AI_PROFILES.find(p=>state.settings.difficulty<=p.max)||AI_PROFILES[AI_PROFILES.length-1];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rand=(a,b)=>a+Math.random()*(b-a);
function showScreen(name, resultHasWinner=false){
 screens.forEach(s=>$("screen-"+s).classList.toggle("active",s===name));
 if(name==="result")gameAudio.selectTrack(resultHasWinner?"victory":null);
 else if(name==="battle")gameAudio.selectTrack("battle");
 else if(name==="select")gameAudio.selectTrack("select");
 else gameAudio.selectTrack("menu");
}
function character(i){return CHARACTERS[i]||CHARACTERS[0];}
function updatePreview(side,index){
 const c=character(index),el=$(side==="left"?"previewLeft":"previewRight");
 el.classList.toggle("awaiting-pick",!state.hasPicked[side==="left"?0:1]);
 el.style.setProperty("--fighter",c.color);
 const portrait=el.querySelector("img");
 portrait.hidden=index===RANDOM_PICK;
 if(index===RANDOM_PICK){
  el.style.setProperty("--fighter","#a9b7ff");
  el.querySelector(".fighter-nickname").textContent="随机选择";
  el.querySelector(".fighter-name").textContent="随机角色";
  el.querySelector("p").textContent="开战时抽取";
  return;
 }
 const path=portraitPath(portraitId(c.id,side==="right"));
 if(portrait.getAttribute("src")!==path)portrait.src=path;
 portrait.classList.toggle("portrait-mirrored",mirrorPortrait(c.id,side==="right"));
 el.querySelector(".fighter-nickname").textContent=c.nickname;
 el.querySelector(".fighter-name").textContent=c.name;
 el.querySelector("p").textContent=`${c.special} · ${c.style==="fire"?"火焰压制":c.style==="tech"?"机械远程":c.style==="light"?"日月均衡":c.style==="wind"?"高速剑术":c.style==="water"?"水虎近战":c.style==="cosmos"?"宇宙范围":"暗影控制"}`;
}
function buildFighters(){
 const grid=$("fighterGrid");grid.innerHTML="";
 CHARACTERS.forEach((c,i)=>{
  const b=document.createElement("button");b.className="fighter-card";b.style.setProperty("--fighter",c.color);
  b.innerHTML=`<span class="fighter-player"></span><img class="fighter-avatar" src="${portraitPath(c.id)}" alt=""><b>${c.name}</b><small>${c.nickname}</small>`;
  b.addEventListener("click",()=>chooseCharacter(i));grid.appendChild(b);
 });
 const random=document.createElement("button");
 random.type="button";random.className="fighter-card random-fighter";
 random.innerHTML='<span class="fighter-player"></span><span class="random-fighter-icon" aria-hidden="true">?</span><b>随机角色</b>';
 random.addEventListener("click",()=>chooseCharacter(RANDOM_PICK));
 grid.appendChild(random);
 refreshSelection();
}
function refreshSelection(){
 const seat=state.mode==="remote"?state.remoteSeat:state.selectTurn;
 [...$("fighterGrid").children].forEach((el,i)=>{
  el.classList.toggle("selected",state.hasPicked[seat-1]&&i===(seat===1?state.p1Index:state.p2Index));
  el.querySelector(".fighter-player").textContent=`Player${seat}`;
 });
 $("screen-select").classList.toggle("choosing-right",seat===2);
 updatePreview("left",state.p1Index);updatePreview("right",state.p2Index);
 $("selectMode").textContent=`PLAYER ${seat}`;
 $("selectionHint").textContent=seat===1?"选择 Player 1 的角色":(state.mode==="single"?"选择电脑对手":"选择 Player 2 的角色");
}
function chooseCharacter(i){
 const seat=state.mode==="remote"?state.remoteSeat:state.selectTurn;
 if(state.mode==="remote"&&state.remoteConfirmed)return;
 state.hasPicked[seat-1]=true;
 if(state.mode==="remote"){
  if(state.remoteSeat===1)state.p1Index=i;else state.p2Index=i;
  sendRemote({type:"pick",index:i});
 }else if(state.selectTurn===1)state.p1Index=i;
 else state.p2Index=i;
 refreshSelection();
}
function beginSelect(mode){
 state.mode=mode;state.localTwo=mode==="local";state.selectTurn=1;state.hasPicked=[false,false];
 $("selectMode").textContent="PLAYER 1";refreshSelection();showScreen("select");
}
function confirmCharacters(){
 const seat=state.mode==="remote"?state.remoteSeat:state.selectTurn;
 if(!state.hasPicked[seat-1]){
  $("selectionHint").textContent="请先选择一个角色";
  return;
 }
 if(state.mode==="remote"){
  if(!state.remoteConfirmed){
   state.remoteConfirmed=true;
   sendRemote({type:"confirm",roundTime:state.settings.roundTime});
   $("selectionHint").textContent="等待另一位玩家确认角色";
  }
  return;
 }
 if(state.selectTurn===1){state.selectTurn=2;refreshSelection();return;}
 state.selectTurn=1;
 if(state.p1Index===RANDOM_PICK)state.p1Index=Math.floor(Math.random()*CHARACTERS.length);
 if(state.p2Index===RANDOM_PICK)state.p2Index=Math.floor(Math.random()*CHARACTERS.length);
 startBattle();
}
function createPlayer(index,x,side,isAI=false){
 return {char:character(index),index,x,y:FLOOR,vx:0,vy:0,face:side==="left"?1:-1,side,health:MAX_HP,energy:0,form:"normal",phoenixAttacks:0,aiFormTimer:0,aiSkillGoal:0,burnPower:0,awakened:0,invisible:0,domainBurn:0,domainBurnClock:0,judgment:0,weakened:0,damageTakenCount:0,damageDealtCount:0,domainUsed:false,phoenixGuardHits:0,burnTicks:0,burnClock:0,charge:null,chargeHits:0,chargeSpecialHits:0,grounded:true,guard:false,guardHits:0,guardCooldown:0,guardReleased:true,stun:0,attackCd:0,normalCd:0,combo:0,comboTimer:0,dodge:0,move:0,anim:0,walkDistance:0,action:"idle",actionTime:0,hitFlash:0,ai:isAI,usedMove:false,airUsed:false,
  // 二段跳 / 下坠攻击
  jumpHeld:false,doubleJumped:false,dive:false,diveUsed:false,diveHit:false,diveVx:0,
  // 击飞倒地
  launched:false,launchVx:0,downed:0,
  // 受击 / 连击判定
  slide:false,comboLanded:0,fullComboStreak:0,comboTakenTimer:0,
  // 普攻先手判定
  pendingNormal:null,flipTime:0,downDuration:0,
  aiGuardHold:0,aiJumpCooldown:0,aiDiveCooldown:0};
}
function startBattle(stage=Math.floor(Math.random()*STAGES.length)){
 state.stageIndex=stage;
 const hud=$("battleControls");
 hud.textContent=(state.mode==="remote"?"本机":"P1")+"："+Object.entries(bindings[0])
  .filter(([action])=>!action.startsWith("mouse"))
  .map(([action,key])=>keyLabel(key)+" "+bindingNames[action]).join(" · ");
 state.prediction=null;
 state.guestKeys.clear();state.lastSync=0;
 window.speechSynthesis?.cancel();
 state.keys.clear();heldInputs.clear();
 state.score=[0,0];state.roundNumber=1;state.paused=false;state.running=true;
 startRound();
 $("modal").classList.add("hidden");document.querySelector('[data-action="pause"]').hidden=state.mode==="remote";
 showScreen("battle");state.lastTime=performance.now();
 cancelAnimationFrame(state.raf);state.raf=requestAnimationFrame(loop);
}
function startRound(energy=[0,0]){
 battleCamera=null;
 state.players=[createPlayer(state.p1Index,330,"left",false),createPlayer(state.p2Index,950,"right",state.mode==="single")];
 state.clones=[];state.domain=null;
 state.players.forEach((player,index)=>{player.energy=Math.min(energyCap(player),energy[index]);});
 state.timer=state.settings.roundTime;state.remaining=state.timer;
 state.effects=[];state.cutscene=null;state.roundEnded=false;
 state.battleTime=0;state.attackSeq=0;
 state.round={phase:"intro",time:0,winner:null,ko:false};
 $("p1Name").textContent=character(state.p1Index).name;$("p2Name").textContent=character(state.p2Index).name;
 const stage=STAGES[state.stageIndex];
 const boosted=state.players.map((player,index)=>buffFor(player)?`P${index+1} ${player.char.name}`:null).filter(Boolean);
 $("battleMessage").textContent=`${stage.name}${boosted.length?" · "+boosted.join("／")+" 下坠攻击伤害 +10%":""}`;
 updateHUD();
}
function updateRoundDisplay(){
 $("roundCounter").textContent=`第 ${state.roundNumber} 局`;
 $("matchScore").textContent=`${state.score[0]} : ${state.score[1]}`;
 const round=state.round,banner=$("roundBanner");
 banner.hidden=!round||round.phase==="fight"||
  round.phase==="outro"&&round.ko&&round.time<KO_FLASH_TIME;
 if(banner.hidden)return;
 if(round.phase==="intro"){
  $("roundBannerTitle").textContent=round.time<.95?`ROUND ${state.roundNumber}`:"FIGHT";
  $("roundBannerDetail").textContent=round.time<.95?"准备":"开战";
 }else{
  const player=state.players[round.winner];
  $("roundBannerTitle").textContent=player?`Player${round.winner+1}！Win！`:"TIME UP";
  $("roundBannerDetail").textContent=player?player.char.name:"本局平局 · 重赛";
 }

}
function updateHUD(){
 const [a,b]=state.players;if(!a||!b)return;
 for(const [i,p] of [a,b].entries()){
  $("p"+(i+1)+"Health").classList.toggle("critical",p.health<maxHealth(p)*.35);
 }
 $("p1Health").style.width=`${a.health/maxHealth(a)*100}%`;$("p2Health").style.width=`${b.health/maxHealth(b)*100}%`;
 [a,b].forEach((player,index)=>{
  const limit=energyCap(player),span=limit===140?70:limit;
  const status=isDragon(player)?" · 神龙":isPhoenix(player)?" · 凤凰":
   player.awakened>0?` · 觉醒 ${Math.ceil(player.awakened)}s`:
   player.burnPower>0?` · 灼烧强化 ${Math.ceil(player.burnPower)}s`:player.char.id==="yellow"?" · 普通":"";
  $(`p${index+1}Stats`).textContent=`HP ${player.health.toFixed(1)} / ${maxHealth(player)} · 能量 ${Number(player.energy.toFixed(1))} / ${limit}${status}`;
  for(let slot=0;slot<2;slot++){
   const value=clamp(player.energy-slot*span,0,span),meter=$(`p${index+1}E${slot+1}`);
   meter.hidden=slot===1&&limit!==140;
   meter.style.setProperty("--charge",`${value/span*100}%`);
   meter.classList.toggle("full",value===span);
   meter.setAttribute("aria-valuemax",span);
   meter.setAttribute("aria-valuenow",Number(value.toFixed(1)));
  }
 });
 $("timer").textContent=Math.ceil(state.remaining);
 domainHUD();
 updateRoundDisplay();
}
const defaultBindings=[
 {a:"a",d:"d",w:"w",s:"s",j:"j",k:"k",u:"u",i:"i",o:"o",mouse0:"mouse0",mouse2:"mouse2"},
 {a:"arrowleft",d:"arrowright",w:"arrowup",s:"arrowdown",j:"1",k:"2",u:"3",i:"4",o:"5"}
];
const bindingNames={a:"向左",d:"向右",w:"跳跃",s:"防御",j:"普攻",k:"闪身",u:"特殊技",i:"大招 / 必杀技",o:"切换形态",mouse0:"普攻备用键",mouse2:"闪身备用键"};
const bindingStorage="soul-clash-controls";
let bindings=defaultBindings.map(profile=>({...profile})),draftBindings=null,editingBinding=null;
const heldInputs=new Map();
try{
 const saved=JSON.parse(localStorage.getItem(bindingStorage));
 if(Array.isArray(saved)&&saved.length===2&&saved.every(p=>p&&typeof p==="object")){
  const used=new Set(saved.flatMap(Object.values));
  for(let i=0;i<2;i++)if(!saved[i].o){
   const free=[defaultBindings[i].o,"p","6","7","8","9","0",...Array.from({length:12},(_,j)=>"f"+(j+1))].find(k=>!used.has(k));
   saved[i].o=free;used.add(free);
  }
 }
 const occupied=new Set();
 if(Array.isArray(saved)&&saved.length===2&&defaultBindings.every((profile,seat)=>
  Object.keys(profile).every(action=>{
   const key=saved[seat]?.[action];
   if(typeof key!=="string"||!key||key==="escape"||occupied.has(key))return false;
   occupied.add(key);return true;
  })))bindings=defaultBindings.map((profile,seat)=>
   Object.fromEntries(Object.keys(profile).map(action=>[action,saved[seat][action]])));
}catch{}
function keyLabel(key){
 return ({mouse0:"鼠标左键",mouse2:"鼠标右键",arrowleft:"←",arrowright:"→",arrowup:"↑",arrowdown:"↓"," ":"空格"})[key]||key.toUpperCase();
}
function drawBindings(){
 const region=$("controlsBindings");
 region.replaceChildren();
 draftBindings.forEach((profile,seat)=>{
  const group=document.createElement("fieldset");
  const title=document.createElement("legend");
  title.textContent=seat===0?"P1 / 联机玩家":"本地 P2";
  group.append(title);
  Object.entries(profile).forEach(([action,key])=>{
   const button=document.createElement("button");
   button.type="button";
   const picked=editingBinding?.seat===seat&&editingBinding.action===action;
   button.textContent=bindingNames[action]+"  "+(picked?"等待输入…":keyLabel(key));
   button.setAttribute("aria-pressed",String(picked));
   button.addEventListener("click",()=>{
    editingBinding={seat,action};drawBindings();
    $("bindingStatus").textContent="按键盘或鼠标左、右键。Esc 取消。";
   });
   group.append(button);
  });
  region.append(group);
 });
}
function captureBinding(key){
 if(!editingBinding)return false;
 if(key==="escape"){
  editingBinding=null;drawBindings();$("bindingStatus").textContent="已取消改键。";return true;
 }
 const {seat,action}=editingBinding;
 const old=draftBindings[seat][action];
 for(const profile of draftBindings){
  const duplicate=Object.keys(profile).find(slot=>profile[slot]===key&&key!==old);
  if(duplicate)profile[duplicate]=old;
 }
 draftBindings[seat][action]=key;
 editingBinding=null;drawBindings();
 $("bindingStatus").textContent="已设为 "+keyLabel(key)+"。选择「保存设置」应用。";
 return true;
}
function canonicalInput(physical){
 const seat=Object.values(bindings[0]).includes(physical)?0:1;
 if(seat===1&&!state.localTwo)return null;
 const slot=Object.keys(bindings[seat]).find(action=>bindings[seat][action]===physical);
 if(!slot)return null;
 const action=slot==="mouse0"?"j":slot==="mouse2"?"k":slot;
 return seat===0?action:defaultBindings[1][action];
}
function pressInput(key){
 if(!key||state.keys.has(key))return;
 state.keys.add(key);
 if(state.mode==="remote"&&state.remoteSeat===2){if(playerKeys.includes(key))sendGuestInput(key,true);return;}
 if(state.cutscene)return;
 if(attackKeys.includes(key))handleAction(state.players[0],key);
 else if(state.localTwo){
  const secondAttack=attackKeys[Number(key)-1];
  if(secondAttack)handleAction(state.players[1],secondAttack);
 }
}
function releaseInput(key){
 if(!state.keys.delete(key))return;
 if(state.mode!=="remote"||state.remoteSeat!==2){
  if(key==="i")releaseCharge(state.players[0]);
  if(key==="4"&&state.localTwo)releaseCharge(state.players[1]);
 }
 if(state.running&&state.mode==="remote"&&state.remoteSeat===2&&playerKeys.includes(key))sendGuestInput(key,false);
}
function pressPhysical(physical){
 const key=canonicalInput(physical);
 if(!key||heldInputs.has(physical))return false;
 heldInputs.set(physical,key);pressInput(key);return true;
}
function releasePhysical(physical){
 const key=heldInputs.get(physical);
 heldInputs.delete(physical);
 if(key&&![...heldInputs.values()].includes(key))releaseInput(key);
}
function keyDown(e){
 const key=e.key.toLowerCase();
 if(editingBinding){
  e.preventDefault();
  if(!e.repeat)captureBinding(key);
  return;
 }
 if(!state.running)return;
 if(key==="escape"&&state.mode!=="remote"){
  e.preventDefault();
  if(!e.repeat)(state.paused?resumeGame:pauseGame)();
  return;
 }
 if(!state.paused&&(key==="l"||state.localTwo&&key===";"||state.domain?.phase==="clash"&&(key===" "||state.localTwo&&key==="enter"))){
  e.preventDefault();
  if(!e.repeat){
   const tap=key===" "||key==="enter";
   if(state.mode==="remote"&&state.remoteSeat===2)sendRemote({type:"input",key:tap?"qte":"l",down:true});
   else if(tap)domainTap(key==="enter"?1:0);
   else openDomain(state.players[key===";"?1:0]);
  }
  return;
 }
 if(state.paused||!canonicalInput(key))return;
 e.preventDefault();
 if(!e.repeat)pressPhysical(key);
}
window.addEventListener("blur",()=>{
 for(const key of state.keys)releaseInput(key);
 heldInputs.clear();
});
window.addEventListener("keydown",keyDown);
window.addEventListener("keyup",e=>releasePhysical(e.key.toLowerCase()));
window.addEventListener("mouseup",e=>releasePhysical("mouse"+e.button));
document.addEventListener("click",e=>{
 if(editingBinding&&e.detail>0){e.preventDefault();e.stopImmediatePropagation();captureBinding("mouse0");}
},true);
document.addEventListener("contextmenu",e=>{
 if(editingBinding){e.preventDefault();captureBinding("mouse2");}
});
canvas.addEventListener("mousedown",e=>{
 if(state.running&&!state.paused&&pressPhysical("mouse"+e.button))e.preventDefault();
});
canvas.addEventListener("contextmenu",e=>e.preventDefault());
function sendGuestInput(key,down){
 if(down&&attackKeys.includes(key)&&state.round?.phase==="fight"&&!state.cutscene){
  const p=state.players[1];
  if(p&&p.health>0&&!p.stun&&!p.attackCd&&!["i","o"].includes(key)&&p.dodge<=0&&!p.guard&&p.downed<=0&&!p.launched&&!p.dive&&(key!=="k"||p.grounded)){
   const action=key==="j"?(p.grounded?"normal":p.doubleJumped&&!p.diveUsed?"dive":"air"):key==="u"?(p.grounded?"special":"airSpecial"):"dodge";
   state.prediction={action,started:performance.now(),combo:(p.combo%4)+1};
  }
 }
 sendRemote({type:"input",key,down});
}
function predictFighter(player){
 const preview=state.prediction;
 if(!preview||state.mode!=="remote"||state.remoteSeat!==2)return player;
 const elapsed=(performance.now()-preview.started)/1000;
 if(elapsed>.18||state.round.phase!=="fight"||state.cutscene||player.stun||player.action===preview.action){
  state.prediction=null;return player;
 }
 return {...player,action:preview.action,combo:preview.combo,actionDuration:.32,actionTime:.32-elapsed};
}
function playerAction(key){
 if(state.mode==="remote"&&state.remoteSeat===2)sendGuestInput(key,true);
 else handleAction(state.players[0],key);
}
function handleAction(p,key,energyChoice=140){
 if(!state.running||state.paused||state.round?.phase!=="fight"||state.cutscene||!p)return;
 if(!domainAllows(p,key))return;
 if(state.domain?.phase==="active"&&domainType()==="green"&&owner(p)===state.domain.caster&&(key==="j"||key==="u")){domainSword(p);return;}
 if(key==="o"){if(p.char.id==="yellow"&&p.health>0)switchForm(p);return;}
 if(p.health<=0||p.charge!=null||p.dodge>0||p.stun>0||p.downed>0||p.launched||p.dive)return;
 if(!p.ai){
  const keys=p.side==="left"?state.keys:state.localTwo?state.keys:state.guestKeys;
  const guardKey=p.side==="right"&&state.localTwo?"arrowdown":"s";
  if(keys.has(guardKey)){updateGuard(p,true);if(p.guard)return;}
  else if(p.guard)updateGuard(p,false);
 }
 if(p.guard||p.pendingNormal)return;
 if(p.action==="super"||p.action==="ultimate")return;
 if(key!=="j"){p.comboLanded=0;p.comboTimer=0;}
 if(key==="k"){if(isDragon(p)||!p.grounded||p.dodge>0)return;p.guard=false;p.dodge=DODGE_TIME;p.action="dodge";p.actionTime=DODGE_TIME;p.actionDuration=DODGE_TIME;p.vx=p.face*DODGE_SPEED;return;}
 if(key==="j"){
  if(p.attackCd>0||p.grounded&&p.normalCd>0)return;
  if(!p.grounded){
   // 二段跳之后按普攻 → 下坠攻击（每次滞空限一次）
   if(p.doubleJumped&&!p.diveUsed){startDive(p);return;}
   if(p.airUsed)return;p.airUsed=true;doAttack(p,"air");
  }
  else {p.combo=p.comboTimer>0?(p.combo%4)+1:1;p.comboTimer=p.combo===4?0:.72;doAttack(p,"normal",p.combo);}
 }
 if(key==="u"){
  if(p.attackCd>0)return;
  doAttack(p,p.grounded?"special":"airSpecial");
 }
 if(key==="i"&&!p.clone){
  if(p.char.id==="orange"){beginCharge(p);return;}
  if(p.char.id==="cyan"){
   if(p.energy>=120&&p.awakened===0){p.energy=0;p.awakened=6;}
   return;
  }
  const useSuper=p.energy>=140&&energyChoice===140;
  if(useSuper&&p.char.id==="blue"){
   p.energy=0;
   state.clones=state.clones.filter(clone=>clone.side!==p.side);
   for(let i=0;i<5;i++){
    const x=(i-2)*52-p.face*35;
    const clone=createPlayer(p.index,clamp(p.x+x,70,1210),p.side,true);
    Object.assign(clone,{clone:true,cloneId:++state.cloneSequence,cloneTime:7,health:8,face:p.face});
    state.clones.push(clone);
   }
  }else if(useSuper){p.energy=0;doCinematic(p,"super");}
  else if(p.energy>=70){
   p.energy-=70;
   if(p.char.id==="green")p.invisible=15;
   else doCinematic(p,"ultimate");
  }else $("battleMessage").textContent="能量不足";
 }
}
// 下坠攻击：起跳瞬间朝敌人当时的位置瞄准，之后不再追踪，敌人可以靠走位躲开。
function startDive(p){
 const enemy=opponent(p);
 const gravity=JUMP_GRAVITY*DIVE_GRAVITY_SCALE;
 const drop=Math.max(60,FLOOR-p.y);
 const fallTime=(-DIVE_LAUNCH_VY+Math.sqrt(DIVE_LAUNCH_VY*DIVE_LAUNCH_VY+2*gravity*drop))/gravity;
 const dx=enemy?enemy.x-p.x:p.face*160;
 p.diveVx=clamp(dx/Math.max(fallTime,.14),-DIVE_SPEED_MAX,DIVE_SPEED_MAX);
 p.vy=DIVE_LAUNCH_VY;p.vx=p.diveVx;
 p.face=Math.sign(dx)||p.face;
 p.dive=true;p.diveUsed=true;p.diveHit=false;
 p.guard=false;p.comboTimer=0;p.comboLanded=0;
 p.action="dive";p.actionTime=p.actionDuration=.6;p.anim=0;p.attackCd=.6;
 playEffect("attack",p.char.style);
 $("battleMessage").textContent=`${p.char.name} · 下坠攻击！`;
}
function updateDive(p){
 const enemy=opponent(p);
 if(!enemy||p.diveHit)return;
 if(Math.abs(enemy.x-p.x)<DIVE_HIT_RADIUS&&Math.abs(enemy.y-p.y)<132){
  p.diveHit=true;diveStrike(p,enemy);
 }
}
function landDive(p){

 const enemy=opponent(p);
 if(enemy&&!p.diveHit&&enemy.grounded&&Math.abs(enemy.x-p.x)<DIVE_IMPACT_RADIUS){
  p.diveHit=true;diveStrike(p,enemy);
 }
 if(p.dive){p.dive=false;p.vx=0;p.action="idle";p.attackCd=Math.max(p.attackCd,DIVE_RECOVER);}
}
function diveStrike(p,enemy){
 let damage=Math.round(p.char.damage*DIVE_DAMAGE_SCALE*10)/10;
 if(buffFor(p))damage=Math.round(damage*110)/100;
 const result={blocked:false};
 const landed=applyDamage(p,enemy,attackPower(p,damage,"dive"),{knockback:150,stun:HIT_STUN,result,kind:"normal"});
 if(landed)gainEnergy(p);
 if(result.blocked){
  p.dive=false;p.diveVx=0;p.vx=0;p.stun=DIVE_BLOCK_STUN;p.attackCd=DIVE_BLOCK_STUN;
  p.action="hit";p.actionTime=p.actionDuration=DIVE_BLOCK_STUN;
  $("battleMessage").textContent=`${p.char.name} · 下坠攻击被挡下`;
 }else if(landed){
  $("battleMessage").textContent=`${p.char.name} · 下坠攻击命中！`;
  if(enemy.health>0&&Math.random()<.6)knockDown(enemy,p,DIVE_DOWN_TIME);
 }
}
function knockDown(target,attacker,duration){
 if(!target||target.downed>0||target.launched||target.health<=0)return;
 const direction=Math.sign(target.x-attacker.x)||attacker.face;
 target.guard=false;target.dodge=0;target.stun=0;target.slide=false;
 target.dive=false;target.diveVx=0;target.doubleJumped=false;target.flipTime=0;
 target.combo=0;target.comboTimer=0;target.comboLanded=0;target.fullComboStreak=0;
 target.launched=true;target.grounded=false;target.downDuration=duration;
 target.launchVx=direction*KNOCKDOWN_VX;
 target.vy=-KNOCKDOWN_VY*.8;
 target.y=Math.min(target.y,FLOOR-1);
 target.action="launched";target.actionTime=target.actionDuration=.5;
 $("battleMessage").textContent=`${target.char.name} 被击飞倒地！`;
}
function gainEnergy(p,received=false){
 if(p.clone||state.domain)return;
 const amount=defaultYellow(p)?(received?2:3.5):isPhoenix(p)?(received?.5:.8):received?.5:p.invisible>0?2.7:ENERGY_PER_ATTACK;
 p.energy=Math.min(energyCap(p),Math.round((p.energy+amount)*10)/10);
}
function doAttack(p,type,combo=1){
 playEffect(type==="special"||type==="airSpecial"?"skill":"attack",p.char.style);
 const c=p.char,enemy=opponent(p);
 p.attackCd=type==="normal"?normalDelay(p):type==="air"?.34:isPhoenix(p)?.1:type==="special"?GROUND_SPECIAL_TIME:AIR_SPECIAL_TIME;
 // 电脑难度只改变出手节奏，不改变招式本身的伤害。
 if(p.invisible>0&&type!=="normal")p.attackCd/=1.2;
 if(p.ai&&!isPhoenix(p)&&type!=="normal"){const prof=p.clone?AI_PROFILES[2]:aiProfile();p.attackCd*=prof.cdScale;}
 p.action=type;p.actionTime=p.actionDuration=p.attackCd;p.anim=0;
 p.vx=0;p.guard=false;
 if(type==="normal"){
  if(isPhoenix(p)){
   p.phoenixAttacks=(p.phoenixAttacks+1)%8;
   p.normalCd=p.phoenixAttacks===0?.8:normalDelay(p);
  }else p.normalCd=combo===4?COMBO_COOLDOWN/(p.invisible>0?1.2:1):normalDelay(p);
  p.pendingNormal={at:state.battleTime+NORMAL_STARTUP,order:++state.attackSeq,combo,face:p.face};
  return;
 }else{p.comboLanded=0;p.comboTimer=0;}
 const damage=attackPower(p,type==="air"?2.5:c.damage,type==="air"?"normal":"special");
 const range=type==="air"?100:c.range;
 const forward=(enemy.x-p.x)*p.face>0;
 const vertical=type==="air"||type==="airSpecial"?Math.abs(enemy.y-p.y)<180:Math.abs(enemy.y-p.y)<125;
 const hit=type==="airSpecial"?
  forward&&Math.abs(enemy.x-p.x)<range&&enemy.y>=p.y-30:
  forward&&Math.abs(enemy.x-p.x)<range&&vertical;
 if(type==="special"||type==="airSpecial"){
  launchSkill(p,type,range,Math.max(p.attackCd,.25),type==="airSpecial"&&hit?enemy:null);
 }else{
  state.effects.push({
   type:"melee",style:c.style,combo,air:type==="air",
   x:p.x+p.face*46,y:p.y-76,face:p.face,color:c.color,life:.23,max:.23
  });
 }
 if(type==="special"||type==="airSpecial"){
  const effect=state.effects.at(-1);
  effect.strike={attacker:owner(p),cloneId:p.cloneId??null,damage,aerial:type==="airSpecial"};
 }else if(hit){
  if(applyDamage(p,enemy,damage,{knockback:95,stun:HIT_STUN,kind:"normal"}))gainEnergy(p);
 }
 $("battleMessage").textContent=type==="air"?`${c.name} · ${skillAnimation.styles[c.style].airName}`:`${c.name} · ${type==="special"?c.special:c.air}（${damage}）`;
}
function resolveNormals(){
 const ready=fighters().filter(p=>p.pendingNormal?.at<=state.battleTime)
  .sort((a,b)=>a.pendingNormal.order-b.pendingNormal.order);
 for(const p of ready){
  if(state.round.phase!=="fight")break;
  const pending=p.pendingNormal;
  p.pendingNormal=null;
  if(!pending||p.health<=0||p.stun>0||p.downed||p.launched||p.dodge||p.guard)continue;
  const {combo,face}=pending;
  const within=target=>!target.dodge&&!target.launched&&!target.downed&&(target.x-p.x)*face>0&&Math.abs(target.x-p.x)<=NORMAL_RANGE&&Math.abs(target.y-p.y)<125;
  const enemy=[opponent(p),...state.clones.filter(c=>owner(c)!==owner(p))]
   .filter(within).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0]||opponent(p);
  state.effects.push({type:"melee",style:p.char.style,combo,x:p.x+face*46,y:p.y-76,face,color:p.char.color,life:.16,max:.16});
  const inRange=(enemy.x-p.x)*face>0&&Math.abs(enemy.x-p.x)<=NORMAL_RANGE&&Math.abs(enemy.y-p.y)<125;
  if(!inRange){
   p.comboLanded=0;enemy.fullComboStreak=0;enemy.comboTakenTimer=0;
   continue;
  }
  const result={blocked:false};
  const landed=applyDamage(p,enemy,attackPower(p,2.5,"normal"),{knockback:18,stun:HIT_STUN,kind:"normal",result});
  if(landed)gainEnergy(p);
  if(!landed||result.blocked){
   p.comboLanded=0;enemy.fullComboStreak=0;enemy.comboTakenTimer=0;
   continue;
  }
  p.comboLanded=combo===1||p.comboLanded===combo-1?combo:0;
  $("battleMessage").textContent=`${p.char.name} · ${skillAnimation.styles[p.char.style].normalNames[combo-1]} ${combo}/4`;
  if(p.comboLanded===4){p.comboLanded=0;comboFinish(p,enemy);}
 }
}
function comboFinish(p,enemy){
 if(!enemy||enemy.health<=0)return;
 enemy.stun=Math.max(enemy.stun,COMBO_FINISH_STUN);
 enemy.slide=true;
 enemy.action="hit";enemy.actionTime=enemy.actionDuration=COMBO_FINISH_STUN;
 enemy.vx=(Math.sign(enemy.x-p.x)||p.face)*COMBO_FINISH_SLIDE;
 enemy.fullComboStreak++;enemy.comboTakenTimer=FULL_COMBO_RESET;
 $("battleMessage").textContent=`${p.char.name} · 四段连击完成！`;
 // 连续两次吃满四段 → 短距离击飞并倒地。
 if(enemy.fullComboStreak>=2){enemy.fullComboStreak=0;knockDown(enemy,p,COMBO_DOWN_TIME);}
}
function loseHealth(attacker,target,damage){
 if(attacker.weakened>0)damage*=.5;
 if(attacker.judgment>0&&!target.clone){
  damage+=target.health<=maxHealth(target)*.30?target.health:target.health*.60;
  attacker.judgment=0;
 }
 target.health=Math.max(0,target.health-damage);
 if(!target.clone){
  target.damageTakenCount++;attacker.damageDealtCount++;
  if(state.domain)target.energy=Math.min(energyCap(target),target.energy+1);
  else gainEnergy(target,true);
 }
}
function removeClone(target){
 state.clones=state.clones.filter(clone=>clone!==target);
}
function applyDamage(attacker,target,damage,opt={}){
 if(!target||target.health<=0||damage<=0)return false;
 if(state.domain?.phase==="active"&&owner(target)===state.domain.caster&&HIDDEN_DOMAIN_OWNERS.has(domainType()))return false;
 // 倒地与被击飞期间无敌，也不会产生实体碰撞。
 if(target.dodge>0||target.downed>0||target.launched)return false;
 const front=(attacker.x-target.x)*target.face>=0;
 let phoenixBreak=false;
 if(target.guard&&target.grounded&&front&&!opt.unblockable&&isPhoenix(attacker)&&opt.kind==="normal"){
  phoenixBreak=++target.phoenixGuardHits>=16;
 }
 if(target.guard&&target.grounded&&front&&!opt.unblockable&&!phoenixBreak){
  const chip=opt.cinematic?damage*.1:1;
  loseHealth(attacker,target,chip);
  playEffect("block");
  if(opt.result)opt.result.blocked=true;
  spawnImpact(target.x,target.y-65,true);
  if(target.health<=0){if(target.clone)removeClone(target);else if(!opt.deferKO)finishRound(owner(attacker),true);}
  return true;
 }
 if(target.guard&&target.grounded&&front&&(opt.unblockable||phoenixBreak)){
  target.guardCooldown=GUARD_COOLDOWN;
  target.guardReleased=false;
 }
 target.guard=false;
 target.guardHits=0;target.phoenixGuardHits=0;
 playEffect("hit");
 if(target.charge!=null){
  if(opt.kind==="normal")target.chargeHits++;
  if(opt.kind==="special")target.chargeSpecialHits++;
  if(target.chargeSpecialHits>=2||target.chargeHits>=4){
   target.charge=null;target.energy/=2;
   $("battleMessage").textContent="人龙战甲蓄力中断";
  }
 }
 loseHealth(attacker,target,damage);
 if(attacker.burnPower>0&&opt.kind==="normal"){
  if(!target.burnTicks)target.burnClock=.5;
  target.burnTicks+=5;
 }
 // 受击状态：无法进行任何操作，但仍可以继续被造成伤害。
 const stun=opt.stun||HIT_STUN;
 target.stun=Math.max(target.stun,stun);target.slide=false;
 target.comboLanded=0;target.comboTimer=0;target.pendingNormal=null;
 target.dive=false;target.diveVx=0;target.flipTime=0;
 target.vx=(Math.sign(target.x-attacker.x)||attacker.face)*(opt.knockback||110);
 target.hitFlash=.18;target.action="hit";target.actionTime=target.actionDuration=target.stun;
 spawnImpact(target.x,target.y-65,false);

 if(target.health<=0){if(target.clone)removeClone(target);else if(!opt.deferKO)finishRound(owner(attacker),true);}
 return true;
}
// Register future timed debuffs here so the purge includes them.
const negativeStatusFields=["burnTicks","burnClock","domainBurn","domainBurnClock","weakened","stun","guardCooldown"];
function clearNegativeEffects(player){
 for(const field of negativeStatusFields)player[field]=0;
 player.guardReleased=true;
 opponent(player).judgment=0;
}
function doCinematic(p,type,total=null){
 playEffect(type,p.char.style);
 const c=p.char;
 if(c.id==="purple"){
  state.clones=[];
  clearNegativeEffects(p);
 }
 p.action=type;p.actionTime=p.actionDuration=type==="super"?(c.id==="blue"?7:6.2):3.8;p.attackCd=p.actionTime;p.vx=0;p.guard=false;
 const target=state.players.find(other=>other!==p);
 state.cutscene={player:p,type,time:0,duration:p.actionTime,stage:0,fired:false,
  hitAt:-1,total, target:{x:target.x,y:target.y}};
 characterVoice(p,type==="super"?c.line:c.ultimate);
 $("battleMessage").textContent=`${c.name}：${c.line}`;
}
function resolveCinematic(cut){
 const p=cut.player,enemy=state.players.find(other=>other!==p),c=p.char;
 const superMove=cut.type==="super";
 const kit=skillAnimation.styles[c.style];
 const total=cut.total??(c.id==="purple"?(superMove?95:88):null);
 const meteor=c.id==="blue"&&cut.type==="ultimate";
 const damage=cut.total!=null?[total]:meteor?kit.damage.map(part=>part*c.ult/c.sup):
  superMove?kit.damage.map(part=>total==null?part:part*total/c.sup):
  [(total??c.ult)/3,(total??c.ult)/3,(total??c.ult)/3];
 const visualMove=meteor?"super":cut.type;
 if(cut.stage>=damage.length||enemy.health<=0)return;
 const start=cut.duration*(superMove?(c.id==="blue"?.51:.44):.39);
 const interval=(cut.duration-start-.52)/damage.length;
 const onset=start+cut.stage*interval;
 if(cut.time<onset)return;
 const final=cut.stage===damage.length-1;
 const unblockable=c.id==="purple"||meteor||c.id==="orange"&&cut.total>=60;
 const autoLock=unblockable||c.id==="orange"&&cut.total!=null;
 const range=c.range+(superMove?200:100);
 if(!cut.fired){
  launchSkill(p,visualMove,range,cinematicHitLife,enemy,cut.total!=null?2:cut.stage,final,autoLock);
  cut.fired=true;
 }
 if(cut.time<onset+cinematicHitLife*.65)return;
 const forward=(enemy.x-p.x)*p.face>=0;
 const inRange=autoLock||(forward&&Math.abs(enemy.x-p.x)<range&&Math.abs(enemy.y-p.y)<(p.grounded?125:180));
 if(inRange){
  const keys=enemy.side==="left"||state.localTwo?state.keys:state.guestKeys;
  const guardKey=enemy.side==="right"&&state.localTwo?"arrowdown":"s";
  if(!enemy.ai&&!enemy.stun)updateGuard(enemy,keys.has(guardKey));
  if(unblockable)enemy.dodge=0;
  const multiplier=(cut.total!=null||c.id==="purple"?1:superMove?SUPER_DAMAGE_SCALE:ULTIMATE_DAMAGE_SCALE)*(defaultYellow(p)?.8:1);
  if(applyDamage(p,enemy,damage[cut.stage]*multiplier,{
   unblockable,kind:"special",cinematic:true,knockback:final?245:24,stun:HIT_STUN,deferKO:true
  }))cut.hitAt=cut.time;
 }else if(final){
  $("battleMessage").textContent="攻击落空！";
 }
 cut.stage++;
 cut.fired=false;
}
function updateGuard(p,wanted){
 if(!wanted){p.guard=false;p.guardHits=0;p.phoenixGuardHits=0;p.guardReleased=true;return;}
 if(!p.grounded||p.guardCooldown>0||!p.guardReleased||p.attackCd>0){
  p.guard=false;return;
 }
 p.guard=true;p.action="guard";p.vx=0;
}
function updatePlayer(p,dt,idx){
 if(p.health<=0||state.domain&&owner(p)===state.domain.caster&&HIDDEN_DOMAIN_OWNERS.has(domainType()))return;
 if(p.charge!=null&&p.stun<=0){p.vx=0;return;}
 p.flipTime=Math.max(0,p.flipTime-dt);
 p.anim+=dt;p.normalCd=Math.max(0,p.normalCd-dt);p.attackCd=Math.max(0,p.attackCd-dt);p.hitFlash=Math.max(0,p.hitFlash-dt);
 const prevComboTimer=p.comboTimer;
 p.comboTimer=Math.max(0,p.comboTimer-dt);
 if(prevComboTimer>0&&p.comboTimer===0)p.comboLanded=0;
 p.guardCooldown=Math.max(0,p.guardCooldown-dt);
 p.stun=Math.max(0,p.stun-dt);p.actionTime=Math.max(0,p.actionTime-dt);
 p.comboTakenTimer=Math.max(0,p.comboTakenTimer-dt);
 if(p.comboTakenTimer===0)p.fullComboStreak=0;
 if(p.actionTime===0&&!["run","guard","jump","ultimate","super","dive","down","launched"].includes(p.action))p.action="idle";
 // 被击飞：短暂腾空 → 落地进入倒地。
 if(p.launched){
  p.vy+=JUMP_GRAVITY*dt;
  p.y+=p.vy*dt;
  p.x=clamp(p.x+p.launchVx*dt,70,1210);
  p.launchVx*=Math.pow(.08,dt);
  p.action="launched";
  if(p.y>=FLOOR){
   p.y=FLOOR;p.vy=0;p.launched=false;p.grounded=true;
   p.downed=p.downDuration;p.action="down";p.actionTime=p.actionDuration=p.downDuration;

  }
  return;
 }
 // 倒地：无法操作、无法受伤、无实体碰撞（仅保留屏幕边缘限制），倒地计时结束后自动起身。
 if(p.downed>0){
  p.downed=Math.max(0,p.downed-dt);
  p.vx=0;p.guard=false;p.action="down";
  if(p.downed===0){
   p.action="idle";p.guardHits=0;p.combo=0;p.comboTimer=0;p.comboLanded=0;
   p.fullComboStreak=0;p.comboTakenTimer=0;p.airUsed=false;p.doubleJumped=false;p.diveUsed=false;p.flipTime=0;
  }
  return;
 }
 if(p.dodge>0){
  p.x=clamp(p.x+p.vx*Math.min(dt,p.dodge),70,1210);
  p.dodge=Math.max(0,p.dodge-dt);
  if(p.dodge===0){p.vx=0;p.action="idle";}
  return;
 }
 if(p.stun>0)p.vx*=Math.pow(p.slide?.25:.02,dt);
 if(p.action==="super"||p.action==="ultimate")return;
 let left=false,right=false,jump=false,guard=false;
 if(idx===0||state.mode==="remote"&&idx===1){
  const keys=idx===0?state.keys:state.guestKeys;
  left=keys.has("a");right=keys.has("d");jump=keys.has("w");guard=keys.has("s");
 }
 else if(state.localTwo){left=state.keys.has("arrowleft");right=state.keys.has("arrowright");jump=state.keys.has("arrowup");guard=state.keys.has("arrowdown");}
 // 跳跃改为「按下瞬间」触发，这样才能识别滞空中的第二次按键。
 const jumpPressed=jump&&!p.jumpHeld;
 p.jumpHeld=jump;
 if(p.stun<=0&&!p.dive){
  if(p.ai)aiControl(p,dt);
  else{
   updateGuard(p,guard);
   if(!p.guard&&p.attackCd<=0){
    if(left!==right){p.vx=(right?1:-1)*moveSpeed(p);p.face=right?1:-1;p.action="run";p.move=right?1:-1;}
    else {p.vx=0;if(p.action==="run"||p.action==="guard")p.action="idle";}
    if(jumpPressed){
     if(p.grounded){
      p.vy=-JUMP_SPEED;p.grounded=false;p.airUsed=false;p.doubleJumped=false;p.diveUsed=false;p.action="jump";
     }else if(!p.doubleJumped&&!isDragon(p)){
      // 二段跳高度为第一次跳跃的 60%。
      p.vy=-JUMP_SPEED*DOUBLE_JUMP_SCALE;p.doubleJumped=true;p.action="jump";p.flipTime=.22;
     }
    }
   }
  }
 }
 if(!p.grounded){
  const gravity=p.dive?JUMP_GRAVITY*DIVE_GRAVITY_SCALE:JUMP_GRAVITY;
  if(p.dive)p.vx=p.diveVx;
  p.y+=p.vy*dt+gravity*dt*dt/2;p.vy+=gravity*dt;
  if(p.dive)updateDive(p);
  if(p.y>=FLOOR){
   p.y=FLOOR;p.vy=0;p.grounded=true;p.airUsed=false;
   if(p.dive)landDive(p);
   p.doubleJumped=false;p.diveUsed=false;p.flipTime=0;
   if(p.action==="jump"||p.action==="dive")p.action="idle";
  }
 }
 const nextX=clamp(p.x+p.vx*dt,70,1210);
 if(nextX===p.x&&p.action==="run")p.vx=0;
 if(p.action==="run"&&p.grounded&&p.vx!==0){
  const from=p.walkDistance;
  const to=from+Math.abs(nextX-p.x);
  const stepLength=WALK_CYCLE_LENGTH/2;
  if(Math.floor(from/stepLength)!==Math.floor(to/stepLength))playEffect("step");
  p.walkDistance=to%WALK_CYCLE_LENGTH;
 }else{
  p.walkDistance=0;
 }
 p.x=nextX;
}
function aiControl(p,dt){
 const target=opponent(p);
 if(!target||target.health<=0||target.invisible>0){p.vx=0;p.action="idle";return;}
 const prof=p.clone?AI_PROFILES[2]:aiProfile();
 const speed=moveSpeed(p);
 const diff=target.x-p.x,dist=Math.abs(diff);
 const face=Math.sign(diff)||p.face;
 const foeSwing=target.attackCd>0&&["normal","air","special","airSpecial","dive"].includes(target.action);
 const threat=dist<178&&(foeSwing||target.vx*face<0);
 p.aiThink=Math.max(0,(p.aiThink||0)-dt);
 p.aiMobilityCooldown=Math.max(0,(p.aiMobilityCooldown||0)-dt);
 p.aiJumpCooldown=Math.max(0,(p.aiJumpCooldown||0)-dt);
 p.aiDiveCooldown=Math.max(0,(p.aiDiveCooldown||0)-dt);
 p.aiGuardHold=Math.max(0,(p.aiGuardHold||0)-dt);
 if(p.grounded)p.face=face;
 // 防御中无法进行任何操作；威胁解除或防御超时后松开防御键。
 if(p.guard){
  p.vx=0;
  if(!threat||p.aiGuardHold===0)updateGuard(p,false);
  return;
 }
 // 空中机动：二段跳修正落点，随后择机下坠攻击。
 if(!p.grounded){
  if(p.dive)return;
  if(!isDragon(p)&&!p.doubleJumped&&p.vy>-JUMP_SPEED*.25&&dist<300&&Math.random()<prof.dbl*.12){
   p.vy=-JUMP_SPEED*DOUBLE_JUMP_SCALE;p.doubleJumped=true;p.action="jump";p.flipTime=.22;
   p.vx=clamp(diff*.9,-speed*.85,speed*.85);
   return;
  }
  // 对手没有防御时择机下坠。
  if(p.doubleJumped&&!p.diveUsed&&p.aiDiveCooldown===0&&p.vy>60&&
   target.grounded&&!target.guard&&dist<300&&p.attackCd<=0&&Math.random()<prof.dive*.30){
   p.aiDiveCooldown=prof.diveCd;handleAction(p,"j");return;
  }
  if(!p.doubleJumped&&dist<106&&(p.vy>=0||p.vx*diff<0)){p.face=face;handleAction(p,prof.hard&&target.guard?"u":"j");return;}
  return;
 }
 // 对手倒地 / 被击飞期间无敌，此时不空挥，改为贴近卡起身。
 if(target.downed>0||target.launched){
  p.vx=dist>90?face*speed*prof.speed:0;
  p.action=p.vx?"run":"idle";
  return;
 }
 if(p.attackCd>0){
  // 出手后保持距离，高难度会主动后撤脱离对手的反击范围。
  if(prof.hard&&dist<92){p.vx=-face*speed*prof.speed*.7;p.action="run";}
  return;
 }
 if(!p.clone&&p.char.id==="yellow"){
  if(defaultYellow(p)&&p.energy>=140){switchForm(p);return;}
  if(!defaultYellow(p)&&p.aiFormTimer===0){switchForm(p);return;}
 }
 if(!p.clone&&!defaultYellow(p)){
  const cap=energyCap(p);
  if(cap<140){
   if(p.energy>=cap&&(p.char.id!=="cyan"||p.awakened===0)){handleAction(p,"i");return;}
  }else if(p.energy>=70&&!p.pendingNormal){
   if(p.aiSkillGoal===0)p.aiSkillGoal=Math.random()<.5?70:140;
   if(p.energy>=p.aiSkillGoal){
    handleAction(p,"i",p.aiSkillGoal);
    if(p.energy<70)p.aiSkillGoal=0;
    return;
   }
  }
 }
 if(p.pendingNormal)return;
 if(p.comboTimer>0&&p.comboLanded>0&&dist<=NORMAL_RANGE){
  handleAction(p,"j");return;
 }
 if(p.aiThink>0){
  p.vx=dist>prof.standoff?face*speed*prof.speed:0;
  p.action=p.vx?"run":"idle";
  return;
 }
 p.aiThink=prof.think*rand(.82,1.18);
 // 1) 防御反应
 if(threat&&foeSwing&&Math.random()<prof.guard){
  p.aiGuardHold=rand(.18,.44);
  updateGuard(p,true);
  if(p.guard)return;
 }
 // 2) 闪身穿过对手
 if(!isDragon(p)&&threat&&p.aiMobilityCooldown===0&&Math.random()<prof.dodgeRate*.5){
  const landing=p.x+face*DODGE_SPEED*DODGE_TIME;
  if(landing>95&&landing<1185){p.aiMobilityCooldown=prof.dodgeCd;handleAction(p,"k");return;}
 }
 // 4) 有目的地起跳：拉远大距离、越过对手防御、或从空中惩罚对手落空，而不是无脑连跳。
 const wantJump=dist>150&&dist<430||(target.guard&&dist<200)||(foeSwing&&dist>120&&dist<260);
 if(p.aiJumpCooldown===0&&wantJump&&Math.random()<prof.jumpRate){
  p.aiJumpCooldown=prof.jumpCd;
  p.vy=-JUMP_SPEED;p.grounded=false;p.airUsed=false;p.doubleJumped=false;p.diveUsed=false;p.flipTime=0;
  p.action="jump";p.vx=face*speed*prof.speed*.95;
  return;
 }
 // 5) 近身普攻连段
 if(dist<NORMAL_RANGE-12&&Math.random()<prof.aggro){handleAction(p,"j");return;}
 // 6) 特殊技
 if(dist<p.char.range&&Math.random()<prof.skill){handleAction(p,"u");return;}
 p.vx=dist>prof.standoff?face*speed*prof.speed:0;
 p.action=p.vx?"run":"idle";
}
function update(dt){
 if(!state.running||state.paused||state.mode==="remote"&&state.remoteSeat===2)return;
 if(state.round.phase!=="fight"){
  state.round.time+=dt;
  if(state.round.phase==="intro"&&state.round.time>=ROUND_START_TIME){
   state.round.phase="fight";state.round.time=0;playEffect("fight");
  }else if(state.round.phase==="outro"){
   if(state.round.ko)updateKnockout(state.players[1-state.round.winner],dt);
   const duration=(state.round.ko?KO_FLASH_TIME:0)+(state.score.includes(2)?MATCH_WIN_BANNER_TIME:WIN_BANNER_TIME);
   if(state.round.time>=duration){
    if(state.score.includes(2)){endBattle(state.players[state.round.winner]);return;}
    if(state.round.winner!==null)state.roundNumber++;
    startRound(state.players.map(player=>player.energy));
   }
  }
  updateEffects(dt);
  updateHUD();
  return;
 }
 if(!state.domain){
  const cpu=state.players.find(p=>p.ai);
  if(cpu&&cpu.health<maxHealth(cpu)*.35&&cpu.energy>=70&&!cpu.domainUsed&&Math.random()<dt*.45)openDomain(cpu);
 }
 if(!advanceDomain(dt)){updateHUD();return;}
 tickMechanics(dt);
 if(state.round.phase!=="fight"){updateHUD();return;}
 if(state.cutscene){
  const cut=state.cutscene;cut.time+=dt;cut.player.actionTime=Math.max(0,cut.duration-cut.time);
  const enemy=state.players.find(player=>player!==cut.player);
  enemy.dodge=Math.max(0,enemy.dodge-dt);
  resolveCinematic(cut);
  if(state.round.phase==="fight"&&cut.time>=cut.duration){
   if(enemy.health<=0)finishRound(state.players.indexOf(cut.player),true);
   else {
    if(cut.player.char.id==="red")cut.player.burnPower=5;
    cut.player.action="idle";cut.player.attackCd=0;state.cutscene=null;
   }
  }
 }else{
  state.battleTime+=dt;
  resolveNormals();
  if(state.round.phase==="fight")fighters().forEach(p=>{if(state.round.phase==="fight")updatePlayer(p,dt,owner(p));});
  if(state.round.phase==="fight"&&!state.cutscene)for(const p of state.players){
   if(p.ai||!isPhoenix(p)||!p.grounded)continue;
   const playerTwo=owner(p)===1;
   const keys=playerTwo&&state.mode==="remote"?state.guestKeys:state.keys;
   if(keys.has(playerTwo&&state.localTwo?"1":"j"))handleAction(p,"j");
  }
  // 防止角色重叠；不影响被击退时的正常位移。倒地 / 被击飞的角色不参与实体碰撞。
  const [a,b]=state.players;
  const solid=p=>!(state.domain&&owner(p)===state.domain.caster&&HIDDEN_DOMAIN_OWNERS.has(domainType()))&&!p.invisible&&p.grounded&&p.dodge<=0&&p.downed<=0&&!p.launched;
  if(solid(a)&&solid(b)&&Math.abs(a.x-b.x)<72){
   const mid=clamp((a.x+b.x)/2,106,1174), order=a.x<=b.x?1:-1;
   a.x=mid-order*36;b.x=mid+order*36;
  }
  state.remaining=Math.max(0,state.remaining-dt);
 }
 updateEffects(dt);
 updateHUD();
 if(state.round.phase==="fight"&&state.remaining<=0){
  const [a,b]=state.players;
  finishRound(a.health===b.health?null:a.health>b.health?0:1,false);
 }
}
function updateEffects(dt){
 const active=state.effects;
 state.effects=active.filter(e=>(e.life-=dt)>0);
 for(const e of active){
  if(!e.strike||e.life<=0||state.round.phase!=="fight")continue;
  const {attacker,damage,aerial,cloneId}=e.strike;
  const p=cloneId==null?state.players[attacker]:state.clones.find(clone=>clone.cloneId===cloneId);
  if(!p){delete e.strike;continue;}
  const enemy=[opponent(p),...state.clones.filter(c=>owner(c)!==owner(p))]
   .find(target=>target.dodge<=0&&!target.downed&&!target.launched&&skillAnimation.overlapsSpecial(e,target));
  if(!enemy)continue;
  delete e.strike;
  if(applyDamage(p,enemy,damage,{knockback:aerial?95:180,stun:HIT_STUN,kind:"special"}))gainEnergy(p);
 }
}
function finishRound(winner,ko){
 if(state.round.phase!=="fight")return;
 state.round={phase:"outro",time:0,winner,ko};
 state.cutscene=null;state.clones=[];state.domain=null;
 if(winner!==null)state.score[winner]++;
 for(const [index,player] of state.players.entries()){
  player.vx=0;player.dodge=0;player.guard=false;player.charge=null;
  player.dive=false;player.diveVx=0;player.downed=0;player.launched=false;
  player.stun=0;player.slide=false;player.comboLanded=0;player.fullComboStreak=0;
  if(ko&&index!==winner){
   const direction=Math.sign(player.x-state.players[winner].x)||state.players[winner].face;
   player.action="ko";
   player.koVx=direction*1030;
   player.koVy=-590;
   player.koLanded=false;
  }
  else player.action="idle";
 }
 if(ko)playEffect("ko");
}
function updateKnockout(player,dt){
 const left=54,right=W-54;
 if(player.koLanded){
  const velocity=player.koVx;
  const nextVelocity=Math.sign(velocity)*Math.max(0,Math.abs(velocity)-1450*dt);
  player.x=clamp(player.x+(velocity+nextVelocity)*.5*dt,left,right);
  player.koVx=player.x===left||player.x===right?0:nextVelocity;
  return;
 }
 const nextX=player.x+player.koVx*dt;
 player.x=clamp(nextX,left,right);
 if(nextX<left||nextX>right){player.koVx*=-.7;player.koVy-=75;}
 player.y+=player.koVy*dt+KO_GRAVITY*dt*dt/2;
 player.koVy+=KO_GRAVITY*dt;
 if(player.y>=FLOOR&&player.koVy>0){
  player.y=FLOOR;player.koLanded=true;player.koVx*=.48;
 }
}
function characterVoice(player,line,relay=true){
 if(relay&&state.running&&state.mode==="remote"&&state.remoteSeat===1){
  sendRemote({type:"voice",index:player.index,line});
 }
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
 const volume=Number($("sfxVolume").value)/100;
 if(!volume)return;
 const speech=new SpeechSynthesisUtterance(gameLanguage.text(line));
 speech.lang=state.settings.language==="zh-TW"?"zh-TW":"zh-CN";
 speech.volume=volume;
 speech.pitch=VOICE_PITCH[player.char.id];
 speech.rate=player.char.id==="purple"?.82:player.char.id==="green"?1.12:1;
 window.speechSynthesis.cancel();
 window.speechSynthesis.speak(speech);
}
function endBattle(winner=null,reported=false){
 if(state.roundEnded)return;state.roundEnded=true;state.running=false;cancelAnimationFrame(state.raf);
 const [a,b]=state.players;
 if(!winner&&!reported)winner=a.health===b.health?null:(a.health>b.health?a:b);
 $("resultTitle").textContent=winner?"胜利":"平局";
 const portrait=$("winnerPortrait");
 portrait.hidden=!winner;
 $("winnerSigil").hidden=Boolean(winner);
 if(winner){
  const right=winner.side==="right";
  portrait.src=portraitPath(portraitId(winner.char.id,right));
  portrait.classList.toggle("portrait-mirrored",mirrorPortrait(winner.char.id,right));
  portrait.alt=gameLanguage.text(winner.char.name);
 }else{
  portrait.removeAttribute("src");
  portrait.classList.remove("portrait-mirrored");
  portrait.alt="";
 }
 $("winnerName").textContent=winner?`Player ${winner.side==="left"?1:2} · ${winner.char.name}`:"双方平局";
 $("winnerQuote").textContent=winner?winner.char.quote:"时间结束，双方势均力敌。";
 showScreen("result",Boolean(winner));
 $("resultScore").textContent=`${state.score[0]} : ${state.score[1]}`;
 if(winner)characterVoice(winner,winner.char.quote,false);
 if(state.mode==="remote"&&state.remoteSeat===1)sendRemote({type:"result",winner:winner?state.players.indexOf(winner):null,score:state.score});

}
function updateLatency(now){
 const label=$("networkLatency");
 label.hidden=state.mode!=="remote"||!state.socket?.connected;
 if(label.hidden||now-state.lastLatency<1500)return;
 state.lastLatency=now;
 state.socket.timeout(3800).emit("latency",err=>{
  if(state.mode==="remote")label.textContent=err?"延迟 · 超时":`${Math.round(performance.now()-now)} ms`;
 });
}
function loop(now){
 updateLatency(now);
 if(!state.running)return;const dt=Math.min(.033,(now-state.lastTime)/1000||.016);state.lastTime=now;
 update(dt);render();
 if(state.running&&state.mode==="remote"&&state.remoteSeat===1&&now-state.lastSync>=40){
  state.lastSync=now;sendBattleState();
 }
 if(state.running&&!state.paused)state.raf=requestAnimationFrame(loop);
}
function battleViewport(){
 const width=canvas.clientWidth||W,height=canvas.clientHeight||H;
 const ratio=window.devicePixelRatio||1;
 const pixelsWide=Math.round(width*ratio),pixelsHigh=Math.round(height*ratio);
 if(canvas.width!==pixelsWide||canvas.height!==pixelsHigh){
  canvas.width=pixelsWide;
  canvas.height=pixelsHigh;
 }
 const scale=Math.min(pixelsWide/W,pixelsHigh/H);
 const visibleWidth=pixelsWide/scale,visibleHeight=pixelsHigh/scale;
 const left=(W-visibleWidth)/2,top=(H-visibleHeight)/2;
 ctx.setTransform(scale,0,0,scale,-left*scale,-top*scale);
 return {left,top,width:visibleWidth,height:visibleHeight};
}
let battleCamera=null;
function trackingCamera(view){
 const [a,b]=state.players;
 const desired={x:(a.x+b.x)/2,y:(a.y+b.y)/2-70,
  zoom:clamp(Math.min(view.width/(Math.abs(a.x-b.x)+320),
   view.height/(Math.abs(a.y-b.y)+300)),1,1.46)};
 if(!battleCamera)battleCamera={...desired};
 for(const key of ["x","y","zoom"])battleCamera[key]+=(desired[key]-battleCamera[key])*.16;
 // Zoom out immediately when necessary to avoid cropping a fast-moving fighter.
 return {...battleCamera,zoom:Math.min(battleCamera.zoom,desired.zoom)};
}
function render(){
 const stage=STAGES[state.stageIndex],round=state.round,cut=state.cutscene;
 const knockout=round?.phase==="outro"&&round.ko&&round.time<KO_FLASH_TIME;
 const darkDomain=cut?.player.char.id==="purple";
 const view=battleViewport();
 const {left,top,width,height}=view;
 const tracked=trackingCamera(view);
 let {x,y,zoom}=tracked,dx=0,dy=0;
 if(state.domain){
  zoom=1;x=W/2;y=H/2;
  if(state.domain.phase==="opening"&&state.domain.time<4){
   const caster=state.players[state.domain.caster];
   zoom=1+.16*Math.sin(Math.PI*state.domain.time/4);x=caster.x;y=caster.y-73;
  }
  if(state.domain.phase==="opening"&&state.domain.declared&&state.domain.time<4.24&&!reduceMotion?.matches){
   dx=Math.sin(state.domain.time*116)*11;dy=Math.cos(state.domain.time*95)*6;
  }
 }
 const showBoth=(!cut||cut.hitAt>=0)&&!state.domain;
 if(cut){
  const fade=Math.min(clamp(cut.time/.32,0,1),clamp((cut.duration-cut.time)/.35,0,1));
  if(!showBoth){
   x+=(cut.player.x-x)*fade;y+=(cut.player.y-73-y)*fade;
   zoom+=(Math.max(1.24,tracked.zoom+.10)-zoom)*fade;
  }
  const elapsed=cut.time-cut.hitAt;
  const shake=cut.hitAt>=0&&elapsed>=0&&elapsed<.24?1-elapsed/.24:0;
  if(!reduceMotion?.matches){
   dx=Math.sin(elapsed*112)*16*shake;
   dy=Math.cos(elapsed*94)*10*shake;
  }
 }
 // Keep both fighters in the visible frame during ordinary play.
 const [a,b]=state.players;
 if(showBoth){
  const safeX=width/(2*zoom)-100,safeY=height/(2*zoom)-128;
  x=clamp(x,Math.max(a.x,b.x)-safeX,Math.min(a.x,b.x)+safeX);
  y=clamp(y,Math.max(a.y,b.y)-70-safeY,Math.min(a.y,b.y)-70+safeY);
 }
 const focusX=clamp(x,left+width/(2*zoom),left+width-width/(2*zoom));
 const focusY=clamp(y,top+height/(2*zoom),top+height-height/(2*zoom));
 if(knockout||darkDomain){
  const white=knockout&&Math.floor(round.time/KO_FLASH_INTERVAL)%2===1;
  ctx.fillStyle=knockout?(reduceMotion?.matches?"#a73c42":white?"#fff":"#f00"):"#000";
  ctx.fillRect(left,top,width,height);
 }
 ctx.save();
 ctx.translate(left+width/2+dx,top+height/2+dy);
 ctx.scale(zoom,zoom);
 ctx.translate(-focusX,-focusY);
 if(!knockout&&!darkDomain){
  drawBackground(stage,{left:left-18,top:top-18,width:width+36,height:height+36});
  if(cut){
   ctx.fillStyle="rgba(2,4,12,.67)";
   ctx.fillRect(left-18,top-18,width+36,height+36);
  }
 }
 drawDomainArt(view);
 if(cut)skillAnimation.charge(ctx,cut.player.char.id==="blue"?{...cut,type:"super"}:cut);
 if(state.domain?.phase!=="clash")fighters().forEach(player=>{
  if(state.domain?.phase==="active"&&owner(player)===state.domain.caster&&HIDDEN_DOMAIN_OWNERS.has(domainType()))return;
  drawFighter(player===state.players[1]?predictFighter(player):player);
 });
 drawDomainHazards();
 state.effects.forEach(drawEffect);
 ctx.restore();
 if(cut)drawCutscene(cut,view);
 if(state.domain?.phase==="opening"&&state.domain.declared){
  const art=domainTitles[domainType()];
  if(art.naturalWidth){
   ctx.save();ctx.globalAlpha=clamp((6-state.domain.time)*3,0,1);
   ctx.drawImage(art,W/2-320,top+100,640,145);ctx.restore();
  }
 }
}
function drawBackground(stage,{left,top,width,height}){
 const art=stageArt[stage.id];
 const backEdge=FLOOR-21,bottom=top+height;
 if(art.naturalWidth){
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  const deck=Math.round(art.naturalHeight*stage.deck);
  ctx.drawImage(art,0,0,art.naturalWidth,deck,left,top,width,backEdge-top);
  ctx.drawImage(art,0,deck,art.naturalWidth,art.naturalHeight-deck,left,backEdge,width,bottom-backEdge);
  ctx.restore();
  return;
 }
 const gradient=ctx.createLinearGradient(0,top,0,backEdge);
 gradient.addColorStop(0,stage.a);
 gradient.addColorStop(1,stage.b);
 ctx.fillStyle=gradient;
 ctx.fillRect(left,top,width,backEdge-top);
 ctx.fillStyle=stage.c;
 ctx.fillRect(left,backEdge,width,bottom-backEdge);
}
function extraMotionIndex(p){
 if(p.action==="down"||p.action==="ko"&&p.koLanded)return 3;
 if(p.action==="dive")return 4;
 if(p.action==="special"||p.action==="airSpecial")return 5;
 if(p.guard)return 6;
 if(p.action==="hit")return 7;
 if(!["jump","run","idle"].includes(p.action)||p.grounded)return -1;
 if(p.flipTime>0)return p.flipTime>.11?1:2;
 return p.vy>0?0:-1;
}
function motionId(p,sprite){
 return sprite===redLeft?"red-left":sprite===awakenedCyan?"cyan-awakened":p.char.id;
}
function drawExtraMotion(sheet,index,scale){
 const size=EXTRA_CELL*scale;
 ctx.drawImage(sheet,index%4*EXTRA_CELL,Math.floor(index/4)*EXTRA_CELL,EXTRA_CELL,EXTRA_CELL,-size/2,-size,size,size);
}
function drawMotionFrame(p,sprite,scale){
 const sheet=motionSheets[motionId(p,sprite)];
 if(!sheet?.naturalWidth)return false;
 let row,frame;
 if(p.action==="run"&&p.grounded&&p.vx!==0){
  row=0;frame=Math.floor(p.walkDistance/WALK_CYCLE_LENGTH*4)%4;
 }else if(p.action==="normal"){
  row=1;frame=clamp(p.combo-1,0,3);
 }else if(!p.grounded&&["jump","run","idle"].includes(p.action)){
  row=2;frame=p.vy<-JUMP_SPEED*.72?0:1;
 }else return false;
 const size=MOTION_CELL*scale;
 ctx.drawImage(sheet,frame*MOTION_CELL,row*MOTION_CELL,MOTION_CELL,MOTION_CELL,
  -size/2,-size,size,size);
 return true;
}
function drawFighter(p){
 const {char,x,y,face,action,actionTime,actionDuration}=p;
 if(p.invisible>0&&state.mode!=="local"&&owner(p)!==(state.mode==="remote"&&state.remoteSeat===2?1:0))return;
 const awakened=p.awakened>0;
 const sprite=awakened&&awakenedCyan.naturalWidth?awakenedCyan:
  char.id==="red"&&face===-1&&redLeft.naturalWidth?redLeft:fighterArt[char.id].sprite;
 if(!sprite.naturalWidth)return;
 const id=motionId(p,sprite);
 const [visibleHeight,bottomPadding]=spriteBounds[id];
 const scale=FIGHTER_HEIGHT/(char.id==="cyan"?spriteBounds.cyan[0]:char.id==="red"?spriteBounds.red[0]:visibleHeight);
 const extraIndex=extraMotionIndex(p),extra=extraSheets[id];
 const groundedIdle=action==="idle"&&p.grounded;
 const progress=actionDuration?clamp(1-actionTime/actionDuration,0,1):0;
 const phoenix=isPhoenix(p);
 const tint=phoenix?"hue-rotate(220deg)":"none";
 const opacity=p.clone?.53:p.invisible>0?.52:1;
 function paint(dx,dy,alpha,filter){
  ctx.save();
  ctx.globalAlpha=alpha;ctx.filter=filter;
  ctx.translate(Math.round(x+dx),Math.round(y+dy));
  ctx.scale(sprite===redLeft?1:face,1);
  ctx.imageSmoothingEnabled=false;
  if((groundedIdle||action!=="idle")&&skillAnimation.fighter(ctx,p,id,scale,progress)){
   // The current keyframe is also used for every afterimage.
  }else if(extraIndex>=0&&extra?.naturalWidth){
   drawExtraMotion(extra,extraIndex,scale);
  }else if(!drawMotionFrame(p,sprite,scale)){
   const width=sprite.naturalWidth*scale,height=sprite.naturalHeight*scale;
   ctx.drawImage(sprite,-width/2,bottomPadding*scale-height,width,height);
  }
  ctx.restore();
 }
 const vx=action==="dive"?p.diveVx:p.launched?p.launchVx:action==="ko"?p.koVx:p.vx;
 const vy=p.grounded?0:action==="ko"?p.koVy:p.vy;
 const motion=Math.hypot(vx||0,vy||0);
 if(phoenix&&motion>12){
  const gap=clamp(motion/35,9,25);
  for(let i=5;i>=1;i--){
   paint(-(vx||0)/motion*gap*i,-(vy||0)/motion*gap*i,.34-(i-1)*.055,tint);
  }
 }
 if(isDragon(p)){
  ctx.save();
  ctx.strokeStyle="#ffcb52";ctx.lineWidth=2;ctx.shadowColor="#ffc048";ctx.shadowBlur=19;
  ctx.globalAlpha=.66;
  ctx.beginPath();ctx.ellipse(x,y-70,53,79,0,0,Math.PI*2);ctx.stroke();
  ctx.restore();
 }
 paint(0,0,opacity,tint);
 if(p.burnTicks>0||p.domainBurn>0){
  paint(0,0,opacity*(.34+Math.sin(p.anim*19)*.09),
   "brightness(0) saturate(100%) invert(45%) sepia(95%) saturate(3200%) hue-rotate(343deg) drop-shadow(0 0 5px #ff4a18)");
 }
 if(p.charge!=null){
  ctx.save();ctx.textAlign="center";ctx.font="bold 19px sans-serif";
  ctx.lineWidth=5;ctx.strokeStyle="#171526";ctx.fillStyle="#ffc46a";
  const text=`蓄力 ${chargeStage(p.charge)} 段 · ${p.charge.toFixed(1)}s`;
  ctx.strokeText(text,x,y-164);ctx.fillText(text,x,y-164);ctx.restore();
 }
}
function launchSkill(p,type,range,duration,target,stage=0,final=false,global=false){
 const aerial=type==="airSpecial";
 const direction=(aerial||global)&&target?(Math.sign(target.x-p.x)||p.face):p.face;
 const cinematic=type==="ultimate"||type==="super";
 const originY=p.y-88;
 state.effects.push({
  type:"signature",move:type,stage,final,style:p.char.style,color:p.char.color,face:direction,
  originX:p.x+direction*20,originY,
  x:p.x+direction*20,y:originY,range:aerial&&target?Math.abs(target.x-p.x)-20:range,life:duration,max:duration,
  drop:aerial?(target?.y??FLOOR)-65-originY:0,power:cinematic?(type==="super"?1.7:1.32):1,
  targetX:target&&(global||aerial||Math.abs(target.x-p.x)<range&&direction*(target.x-p.x)>0)?target.x:p.x+direction*range,
  targetY:target&&(global||aerial)?target.y-65:aerial?FLOOR-65:originY
 });
}
function spawnImpact(x,y,blocked){
 state.effects.push({type:"impact",x,y,blocked,life:.15,max:.15});
}
function drawImpact(effect){
 if(!sparks.naturalWidth)return;
 const frame=effect.blocked?3:Math.min(2,Math.floor((1-effect.life/effect.max)*3));
 const size=FIGHTER_HEIGHT*(effect.blocked?.30:.60);
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.drawImage(sparks,frame*SPARK_CELL,0,SPARK_CELL,SPARK_CELL,effect.x-size/2,effect.y-size/2,size,size);
 ctx.restore();
}
function drawEffect(e){
 if(e.type==="impact")drawImpact(e);
 else if(e.type==="melee"||e.type==="signature")skillAnimation.effect(ctx,e);
}
function drawCutscene(cut,{left,top,width,height}){
 if(cut.time>=1.5)return;
 const p=cut.player,c=p.char,right=p.side==="right",art=fighterArt[c.id];
 const portrait=right&&c.id==="red"&&redRightPortrait.naturalWidth?redRightPortrait:
  cut.type==="ultimate"?art.ultimateArt:art.cutIn;
 const portraitHeight=350;
 const portraitWidth=portraitHeight*portrait.naturalWidth/portrait.naturalHeight;
 const x=right?left+width-portraitWidth-26:left+26,y=top+28;
 ctx.save();
 if(portrait.naturalWidth){
  ctx.save();
  if(mirrorPortrait(c.id,right)){ctx.translate(2*x+portraitWidth,0);ctx.scale(-1,1);}
  ctx.drawImage(portrait,x,y,portraitWidth,portraitHeight);
  ctx.restore();
 }
 ctx.textAlign="center";ctx.strokeStyle="#080c16";ctx.lineWidth=5;
 ctx.font="bold 40px sans-serif";
 const name=gameLanguage.text(cut.type==="super"?c.super:c.ultimate);
 ctx.strokeText(name,W/2,top+height-112);
 ctx.fillStyle=c.color;ctx.fillText(name,W/2,top+height-112);
 ctx.font="22px sans-serif";ctx.fillStyle="#fff";
 const line=gameLanguage.text(c.line);
 ctx.strokeText(line,W/2,top+height-75);ctx.fillText(line,W/2,top+height-75);
 ctx.restore();
}
function setStatus(text){$("connectionStatus").textContent=text;}
function sendRemote(message){
 const socket=state.socket;
 if(socket?.connected)socket.emit("game",message);
}
function playEffect(kind,style){
 gameAudio.playEffect(kind,style);
 if(kind!=="ui"&&state.running&&state.mode==="remote"&&state.remoteSeat===1)sendRemote({type:"sound",kind,style});
}
function sendBattleState(){
 const cut=state.cutscene;
 sendRemote({
  type:"battle-state",
  players:state.players.map(({char,...player})=>player),
  clones:state.clones.map(({char,...player})=>player),
  effects:state.effects,domain:state.domain,remaining:state.remaining,
  round:state.round,roundNumber:state.roundNumber,score:state.score,
  cutscene:cut?{...cut,player:state.players.indexOf(cut.player)}:null,
  message:$("battleMessage").textContent
 });
}
function incomingRoom(msg){
 switch(msg.type){
  case "room-created":
  case "room-joined":
  case "lobby":
   state.running=false;cancelAnimationFrame(state.raf);
   $("modal").classList.add("hidden");
   state.mode="remote";state.remoteSeat=msg.seat;state.roomCode=msg.roomCode;
   state.roomReady=msg.ready;
   $("roomCode").textContent=msg.roomCode;
   $("roomContinue").disabled=!msg.ready||msg.seat!==1;
   $("roomState").textContent=msg.seat===2?"Player2 · 等待房主继续":msg.ready?"另一位玩家已加入，可以继续。":"Player1 · 等待访客加入";
   showScreen("room");
   break;
  case "select":
   state.remoteConfirmed=false;
   [state.p1Index,state.p2Index]=msg.picks;
   beginSelect("remote");
   break;
  case "picks":
   [state.p1Index,state.p2Index]=msg.picks;
   state.hasPicked=msg.chosen;
   refreshSelection();
   if(state.remoteConfirmed)$("selectionHint").textContent="等待另一位玩家确认角色";
   break;
  case "battle-start":
   [state.p1Index,state.p2Index]=msg.picks;
   const ownTime=state.settings.roundTime;
   state.settings.roundTime=msg.roundTime;
   startBattle(msg.stage);
   state.settings.roundTime=ownTime;
   break;
  case "battle-state":
   if(state.remoteSeat===2&&state.running){
    state.players=msg.players.map(player=>({...player,char:character(player.index)}));
    state.clones=(msg.clones??[]).map(player=>({...player,char:character(player.index)}));
    state.effects=msg.effects;state.domain=msg.domain??null;state.remaining=msg.remaining;
    state.round=msg.round;state.roundNumber=msg.roundNumber;state.score=msg.score;
    state.cutscene=msg.cutscene?{...msg.cutscene,player:state.players[msg.cutscene.player]}:null;
    $("battleMessage").textContent=msg.message;
    updateHUD();
   }
   break;
  case "input":
   if(state.remoteSeat===1&&state.running&&playerKeys.includes(msg.key)){
    if(msg.down)state.guestKeys.add(msg.key);else state.guestKeys.delete(msg.key);
    if(msg.key==="qte"&&msg.down)domainTap(1);
    if(msg.key==="l"&&msg.down)openDomain(state.players[1]);
    if(attackKeys.includes(msg.key)){
     if(msg.down)handleAction(state.players[1],msg.key);
     else if(msg.key==="i")releaseCharge(state.players[1]);
    }
   }
   break;
  case "sound":
   if(state.running&&state.remoteSeat===2)gameAudio.playEffect(msg.kind,msg.style);
   break;
  case "voice":
   if(state.running&&state.remoteSeat===2){
    const player=state.players.find(p=>p.index===msg.index);
    if(player)characterVoice(player,msg.line,false);
   }
   break;
  case "result":
   if(state.remoteSeat===2&&state.running){
    state.score=msg.score;
    endBattle(msg.winner===null?null:state.players[msg.winner],true);
   }
   break;
  case "error":
   $(state.remoteSeat?"roomState":"joinState").textContent=msg.message;
   $("roomState").textContent=msg.message;
   break;
  case "peer-left":
   state.running=false;cancelAnimationFrame(state.raf);
   $("modal").classList.add("hidden");
   state.roomReady=false;state.guestKeys.clear();
   $("roomContinue").disabled=true;
   $("roomState").textContent="另一位玩家已离开房间。";
   showScreen("room");
   break;
 }
}
function closeRoom(){
 const socket=state.socket;
 state.socket=null;state.roomReady=false;state.remoteSeat=0;state.roomCode="";
 socket?.disconnect();
}
function connectRoom(kind,code,customUrl,status){
 closeRoom();
 const fallback=location.protocol==="file:"?"http://localhost:8000":location.origin;
 let url;
 try{
  const parsed=new URL(customUrl||fallback);
  if(!["http:","https:","ws:","wss:"].includes(parsed.protocol))throw new Error();
  url=parsed.origin.replace(/^ws/,"http");
 }catch{status.textContent="服务器地址格式不正确";return;}
 const socket=io(url,{autoConnect:false,reconnection:false,timeout:5000});
 state.socket=socket;
 status.textContent="正在连接服务器……";
 const fail=message=>{
  if(state.socket!==socket)return;
  status.textContent=message;
  if(kind==="create-room")$("roomCode").textContent="------";
 };
 const timeout=setTimeout(()=>{
  fail("未收到房间确认，请重试。");
  if(state.socket===socket)closeRoom();
 },7000);
 socket.on("connect",()=>{
  if(state.socket!==socket)return;
  setStatus("远程服务器已连接");sendRemote({type:kind,roomCode:code});
 });
 socket.on("game",msg=>{
  if(state.socket!==socket)return;
  if(["room-created","room-joined","error"].includes(msg.type))clearTimeout(timeout);
  incomingRoom(msg);
 });
 socket.on("connect_error",()=>{
  clearTimeout(timeout);
  fail("无法连接房间服务器。请运行 npm start，再通过服务器地址打开游戏。");
 });
 socket.on("disconnect",()=>{
  clearTimeout(timeout);
  if(state.socket!==socket)return;
  state.roomReady=false;state.guestKeys.clear();$("roomContinue").disabled=true;
  setStatus("远程服务器未连接");
  if(state.remoteSeat)incomingRoom({type:"peer-left"});
 });
 socket.connect();
}
function createRoom(){
 $("roomCode").textContent="连接中";
 $("roomContinue").disabled=true;
 connectRoom("create-room",null,$("serverUrl").value.trim(),$("roomState"));
}
function joinRoom(){
 const code=$("joinCode").value.trim().toUpperCase();
 if(!ROOM_CODE.test(code)){$("joinState").textContent="请输入 6 位房间码（字母或数字）";return;}
 connectRoom("join-room",code,$("joinServerUrl").value.trim(),$("joinState"));
}
function pauseGame(){
 if(!state.running||state.paused||state.mode==="remote")return;
 state.paused=true;
 state.keys.clear();heldInputs.clear();
 cancelAnimationFrame(state.raf);
 gameAudio.setPaused(true);
 window.speechSynthesis?.pause();
 $("modalTitle").textContent="游戏暂停";
 $("modalText").textContent="按 Esc 或「继续」返回战斗。";
 $("modal").classList.remove("hidden");
}
function resumeGame(){
 if(!state.running||!state.paused)return;
 state.paused=false;
 $("modal").classList.add("hidden");
 gameAudio.setPaused(false);
 window.speechSynthesis?.resume();
 state.lastTime=performance.now();
 state.raf=requestAnimationFrame(loop);
}
function quitBattle(){
 state.running=false;state.paused=false;gameAudio.setPaused(false);window.speechSynthesis?.cancel();cancelAnimationFrame(state.raf);$("modal").classList.add("hidden");
 if(state.mode==="remote"&&state.remoteSeat){sendRemote({type:"lobby"});return;}
 showScreen("home");
}
function action(name){
 switch(name){
  case"home":editingBinding=null;window.speechSynthesis?.cancel();closeRoom();state.running=false;cancelAnimationFrame(state.raf);state.paused=false;gameAudio.setPaused(false);$("modal").classList.add("hidden");showScreen("home");break;
  case"single":beginSelect("single");break;
  case"multiplayer":showScreen("mode");break;
  case"remote":showScreen("room");createRoom();break;
  case"local":beginSelect("local");break;
  case"join":showScreen("join");break;
  case"help":showScreen("help");break;
  case"settings":
   draftBindings=bindings.map(profile=>({...profile}));editingBinding=null;drawBindings();
   $("bindingStatus").textContent="";showScreen("settings");break;
  case"resetBindings":
   draftBindings=defaultBindings.map(profile=>({...profile}));editingBinding=null;drawBindings();
   $("bindingStatus").textContent="已恢复默认键位。";break;
  case"confirmCharacters":confirmCharacters();break;
  case"backFromSelect":if(state.mode==="remote")sendRemote({type:"lobby"});else showScreen(state.mode==="single"?"home":"mode");break;
  case"pause":if(state.mode!=="remote")pauseGame();break;
  case"resume":resumeGame();break;
  case"quitBattle":quitBattle();break;
  case"rematch":window.speechSynthesis?.cancel();if(state.mode==="remote")sendRemote({type:"lobby"});else beginSelect(state.mode);break;
  case"connectRoom":createRoom();break;
  case"joinRoom":joinRoom();break;
  case"copyRoom":
   if(!state.roomCode||!state.remoteSeat)break;
   if(navigator.clipboard)navigator.clipboard.writeText(state.roomCode).then(()=>$("roomState").textContent="房间码已复制",()=>$("roomState").textContent="请手动复制房间码");
   else $("roomState").textContent="请手动复制房间码";
   break;
  case"roomContinue":if(state.roomReady&&state.remoteSeat===1)sendRemote({type:"select"});break;
  case"saveSettings":
   editingBinding=null;
   if(draftBindings){
    bindings=draftBindings;
    try{localStorage.setItem(bindingStorage,JSON.stringify(bindings));}catch{}
   }
   state.settings.roundTime=Number($("roundTime").value);state.settings.difficulty=Number($("difficulty").value);
   state.settings.language=$("language").value;
   gameLanguage.set(state.settings.language);
   try{localStorage.setItem("soul-clash-language",state.settings.language);}catch{}
   $("battleMessage").textContent="设置已保存";showScreen("home");break;
 }
}
document.addEventListener("pointerdown",gameAudio.unlock,{capture:true});
document.addEventListener("keydown",gameAudio.unlock,{capture:true});
document.addEventListener("click",e=>{
 gameAudio.unlock();
 if(e.target.closest("button:not([data-key]):not(:disabled)"))playEffect("ui");
},true);
document.addEventListener("click",e=>{const b=e.target.closest("[data-action]");if(b)action(b.dataset.action);});
document.querySelectorAll("[data-key]").forEach(b=>{
 const key=b.dataset.key;
 const down=e=>{
  e.preventDefault();
  if(!state.running||state.paused||state.keys.has(key))return;
  state.keys.add(key);
  if(state.mode==="remote"&&state.remoteSeat===2){
   if(state.running)sendGuestInput(key,true);
  }else if(attackKeys.includes(key))playerAction(key);
 };
 const up=e=>{e.preventDefault();releaseInput(key);};
 b.addEventListener("pointerdown",down);b.addEventListener("pointerup",up);b.addEventListener("pointerleave",up);b.addEventListener("pointercancel",up);
});
$("musicVolume").addEventListener("input",e=>gameAudio.setMusicVolume(Number(e.target.value)/100));
$("sfxVolume").addEventListener("input",e=>gameAudio.setEffectsVolume(Number(e.target.value)/100));
gameAudio.selectTrack("menu");
buildFighters();updatePreview("left",0);updatePreview("right",1);
setStatus("单机模式");
try{
 if(localStorage.getItem("soul-clash-language")==="zh-TW"){
  state.settings.language="zh-TW";$("language").value="zh-TW";gameLanguage.set("zh-TW");
 }
}catch{}
})();