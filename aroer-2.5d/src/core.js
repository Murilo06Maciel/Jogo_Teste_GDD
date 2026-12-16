import { REGIONS, SIDE_QUESTS, ENEMY_LIBRARY, BOSS_LIBRARY, ITEM_LIBRARY, SKILL_TREES, CHAPTERS } from './content.js';

const clone = value => JSON.parse(JSON.stringify(value));
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const freshRep = () => ({aroer:0,heliaca:0,egypt:0,nordic:0,darach:0,creatures:0,troll:0,vampiric:0,return:0,rationalists:0,traditionalists:0,orcs:0,elves:0,dwarves:0,goblins:0,fae:0,merfolk:0,gnomes:0,scholars:0,elders:0,druids:0,rockclan:0,bridgeclan:0});

const REGION_COLLIDERS = {
  aroer:[[-16,-13,2.1],[16,-13,2.1],[-8,-6,2.1],[-8,10,1.8]],
  heliaca:[[-17,-12,1.35],[-9,-12,1.35],[7,-12,1.35],[15,-12,1.35],[-8,-5,1.5],[8,-5,1.5]],
  egypt:[[-7,-5,2.1],[13,-12,3.2],[20,8,2.7],[-18,8,2]],
  nordic:[[-19,-12,2],[-7,-12,2],[19,-12,2],[-7,-5,1.9],[7,-5,1.9]],
  darach:[[-13,4,1.7],[-7,4,1.7],[7,4,1.7],[13,4,1.7],[-8,-10,1.6],[8,-10,1.6]],
  creatures:[[-10,-6,2],[10,-6,2],[-12,4,1.4],[12,4,1.4],[0,8,1.6]],
  troll:[[-12,4,2.8],[12,4,2.8],[-12,-12,2.4],[12,-12,2.4]],
  vampiric:[[-12,5,1.8],[0,5,1.8],[12,5,1.8],[-14,-12,2.1],[14,-12,2.1]],
  return:[[-12,5,1.8],[0,5,1.8],[12,5,1.8],[-14,-12,2.1],[14,-12,2.1]]
};
const DUNGEON_COLLIDERS = {
  medusa:[[-10,-10,1.5],[10,-10,1.5],[-10,1,1.5],[10,1,1.5]],
  cerberus:[[-18,-12,2.2],[18,-12,2.2],[-18,0,2.2],[18,0,2.2],[-18,12,2.2],[18,12,2.2]],
  minotaur:[[-10,-12,1.2],[-10,-4,1.2],[-10,4,1.2],[10,-8,1.2],[10,0,1.2],[10,8,1.2]],
  pharaoh:[[-13,-12,2],[13,-12,2],[-13,8,2],[13,8,2]],
  icegiant:[[-17,-12,2.2],[17,-12,2.2],[-17,12,2.2],[17,12,2.2]],
  darach:[[-12,-10,1.9],[12,-10,1.9],[-12,10,1.9],[12,10,1.9]],
  broker:[[-14,-10,1.7],[14,-10,1.7],[-14,10,1.7],[14,10,1.7]],
  trollking:[[-17,-12,2.5],[17,-12,2.5],[-17,12,2.5],[17,12,2.5]],
  vampire:[[-14,-12,2],[14,-12,2],[-14,12,2],[14,12,2]],
  theron:[[-14,-12,2],[14,-12,2],[-14,12,2],[14,12,2]]
};


export function createInitialState(name='Viajante') {
  return {
    version:2, player:{
      name:name.slice(0,18)||'Viajante',x:0,z:8,facing:0,hp:100,maxHp:100,stamina:100,maxStamina:100,
      level:1,xp:0,nextXp:100,skillPoints:0,gold:45,damage:12,defense:0,speed:7.5,
      weapon:'iron_sword',armor:null,inventory:{potion:3},skills:[],weaponName:'Espada de Treino',
      blocking:false,blockTimer:1,invulnerable:0,attackTimer:0,attackAction:null,dodgeTimer:0,dodgeX:0,dodgeZ:1,attackCooldown:0,staminaDelay:0,moving:false,staggerTimer:0,dead:false
    },
    regionIndex:0,regionId:'aroer',settlementIndex:3,settlementName:REGIONS[0].settlements[3],chapter:0,room:'hub',inDungeon:false,dayTime:.28,gameTime:0,
    enemies:[],boss:null,bossIndex:0,bossesDefeated:[],dungeonStage:'closed',pendingDecision:false,
    sideQuests:{},completedQuests:[],activeQuest:null,questProgress:{},
    reputation:freshRep(),alliances:[],regionStatus:{},corruption:0,vampirePath:'none',
    trophies:[],clues:[],storyFlags:{introSeen:false,arturTruth:false,quironIntroSeen:false,quironTrained:false,quironTrial:false,heliacaCitizens:false,theronRevealed:false},
    ending:null,paused:false,muted:false,showGrid:false,lastSaved:null,notifications:[],
    audioEnabled:true,dialogHistory:[]
  };
}

export class GameEngine {
  constructor(savedState=null) {
    this.state = savedState ? this.validateState(savedState) : createInitialState();
    this.listeners = new Map();
    this.elapsed = 0;
    this.input = {x:0,z:0,block:false};
    if (!this.state.enemies) this.state.enemies=[];
    if (!this.state.notifications) this.state.notifications=[];
  }
  on(type, callback) {
    if (!this.listeners.has(type)) this.listeners.set(type,new Set());
    this.listeners.get(type).add(callback);
    return () => this.listeners.get(type)?.delete(callback);
  }
  emit(type, data={}) {
    for (const callback of this.listeners.get(type)||[]) callback(data);
  }
  notify(message, tone='info') {
    this.state.notifications.push({id:Date.now()+Math.random(),message,tone});
    this.state.notifications=this.state.notifications.slice(-5);
    this.emit('notification',{message,tone});
  }
  get region(){return REGIONS[this.state.regionIndex]||REGIONS[0]}
  get player(){return this.state.player}
  get isFinal(){return this.state.regionId==='return'}
  get repStatus(){
    const score=this.state.reputation[this.state.regionId]||0;
    if (score>=5) return 'Aliado';
    if (score>=2) return 'Respeitado';
    if (score<=-3) return 'Odiado';
    if (score<0) return 'Temido';
    return 'Tolerado';
  }
  validateState(raw) {
    const base=createInitialState(raw?.player?.name||'Viajante');
    const merged={...base,...raw,player:{...base.player,...raw.player},reputation:{...base.reputation,...raw.reputation}};
    if (!REGIONS.some(region=>region.id===merged.regionId)) return base;
    merged.regionIndex=REGIONS.findIndex(region=>region.id===merged.regionId);
    merged.paused=false;
    const settlements=REGIONS[merged.regionIndex].settlements;
    merged.settlementIndex=Number.isInteger(merged.settlementIndex)?clamp(merged.settlementIndex,0,settlements.length-1):0;
    merged.settlementName=settlements.includes(merged.settlementName)?merged.settlementName:settlements[merged.settlementIndex];
    merged.player.hp=clamp(Number(merged.player.hp)||1,1,merged.player.maxHp||100);
    merged.player.stamina=clamp(Number(merged.player.stamina)||0,0,merged.player.maxStamina||100);
    merged.corruption=clamp(Number(merged.corruption)||0,0,100);
    merged.enemies=Array.isArray(merged.enemies)?merged.enemies:[];
    merged.alliances=Array.isArray(merged.alliances)?merged.alliances:[];
    return merged;
  }
  newGame(name) {
    this.state=createInitialState(name);
    this.queueDialog([
      {speaker:'Narrador',text:'Aroer, muitos anos atrás. O castelo ainda acredita que as muralhas são suficientes para manter o reino seguro.'},
      {speaker:'Rei Aldren',text:'Meu filho, uma coroa só vale alguma coisa quando protege quem vive sob ela.'},
      {speaker:'Capitão Artur',text:'Alteza! O conselho traiu o rei. Venha comigo; há uma passagem pelo jardim.'},
      {speaker:'Narrador',text:'Artur conduz o príncipe para fora do salão. O capitão fica para trás, segurando o portão. O herdeiro escapa, mas não conhece o destino de seu protetor.'},
      {speaker:'Narrador',text:'Anos depois, o príncipe vive na fronteira sob outro nome. A pergunta que o acompanha é simples: quem matou seu pai?'}
    ],'intro');
    this.state.storyFlags.introSeen=true;
    this.state.chapter=1;
    this.state.player.level=1;
    this.notify('A jornada começou. Use WASD para explorar e E para interagir.','story');
    this.emit('state',{state:this.state});
  }
  queueDialog(lines,tag='story',choices=null) {
    this.emit('dialog',{lines,tag,choices});
    this.state.dialogHistory.push({tag,at:this.state.gameTime,lines:lines.map(line=>line.text)});
    this.state.dialogHistory=this.state.dialogHistory.slice(-80);
  }
  isBlockedPosition(x,z,radius=.65) {
    const region=this.state.regionId;
    const obstacles=this.state.inDungeon
      ? (DUNGEON_COLLIDERS[this.state.boss?.id||this.state.dungeonBossId]||[])
      : (REGION_COLLIDERS[region]||[]);
    for(const [cx,cz,obstacleRadius] of obstacles) {
      if(Math.hypot(x-cx,z-cz)<radius+obstacleRadius)return true;
    }
    return false;
  }
  tick(dt, input={}) {
    if (this.state.paused || this.state.ending) return;
    dt=Math.min(Math.max(dt,0),.05);
    this.elapsed+=dt;this.state.gameTime+=dt;
    this.state.dayTime=(this.state.dayTime+dt/420)%1;
    const p=this.player;
    p.invulnerable=Math.max(0,p.invulnerable-dt);
    p.attackCooldown=Math.max(0,p.attackCooldown-dt);
    p.staggerTimer=Math.max(0,(p.staggerTimer||0)-dt);
    p.staminaDelay=Math.max(0,p.staminaDelay-dt);
    p.moving=false;
    const movement=input.movement||{x:0,z:0};
    const length=Math.hypot(movement.x||0,movement.z||0);
    const nx=length>0?movement.x/length:0,nz=length>0?movement.z/length:0;

    const wantsBlock=!!input.block&&p.dodgeTimer<=0&&!p.attackAction&&p.stamina>0;
    if(wantsBlock&&!p.blocking)p.blockTimer=0;
    p.blocking=wantsBlock;
    if(p.blocking)p.blockTimer+=dt;
    else p.blockTimer=1;

    if(p.dodgeTimer>0) {
      p.dodgeTimer=Math.max(0,p.dodgeTimer-dt);
      if(p.dodgeTimer>0) {
        const nextX=clamp(p.x+p.dodgeX*17*dt,-24,24);
        const nextZ=clamp(p.z+p.dodgeZ*17*dt,-17,17);
        if(!this.isBlockedPosition(nextX,nextZ,p.r||.65)){p.x=nextX;p.z=nextZ;}
        else {if(!this.isBlockedPosition(nextX,p.z,p.r||.65))p.x=nextX;if(!this.isBlockedPosition(p.x,nextZ,p.r||.65))p.z=nextZ;}
        p.moving=true;
      }
    } else if(length>0&&p.staggerTimer<=0) {
      const moveScale=p.blocking ? .42 : p.attackAction ? (p.attackAction.elapsed<p.attackAction.windup ? .2 : .04) : 1;
      const nextX=clamp(p.x+nx*p.speed*moveScale*dt,-24,24);
      const nextZ=clamp(p.z+nz*p.speed*moveScale*dt,-17,17);
      if(!this.isBlockedPosition(nextX,nextZ,p.r||.65)){p.x=nextX;p.z=nextZ;}
      else {
        if(!this.isBlockedPosition(nextX,p.z,p.r||.65))p.x=nextX;
        if(!this.isBlockedPosition(p.x,nextZ,p.r||.65))p.z=nextZ;
      }
      if(!p.attackAction&&!p.blocking)p.facing=Math.atan2(nx,nz);
      p.moving=true;
    }

    this.advancePlayerAttack(dt);
    if(p.blocking) {
      p.stamina=Math.max(0,p.stamina-9*dt);
      p.staminaDelay=.5;
      if(p.stamina<=0){p.blocking=false;p.staggerTimer=.65;this.notify('Sua guarda foi quebrada.','warning');}
    } else if(!p.attackAction&&!p.dodgeTimer&&p.staggerTimer<=0&&p.staminaDelay<=0) {
      p.stamina=Math.min(p.maxStamina,p.stamina+28*dt);
    }

    if(p.hp<=0)this.respawn();
    this.updateEnemies(dt);
    if(this.state.boss)this.updateBoss(dt);
    if(input.light)this.attack(false);
    if(input.heavy)this.attack(true);
    if(input.dodge)this.dodge(nx,nz);
    if(input.interact)this.interact();
    if(input.potion)this.usePotion();
    if(input.special)this.useSpecial();
    this.emit('tick',{dt,state:this.state});
  }
  advancePlayerAttack(dt) {
    const p=this.player,action=p.attackAction;
    if(!action)return;
    action.elapsed+=dt;
    p.attackTimer=Math.max(0,action.total-action.elapsed);
    const activeEnd=action.windup+action.active;
    if(!action.hit&&action.elapsed>=action.windup&&action.elapsed<=activeEnd) {
      action.hit=true;
      this.resolvePlayerStrike(action);
    }
    if(action.elapsed>=action.total) {
      p.attackAction=null;
      p.attackTimer=0;
      p.attackCooldown=Math.max(p.attackCooldown,.07);
    }
  }
  resolvePlayerStrike(action) {
    const p=this.player;
    const candidates=[...this.state.enemies,...(this.state.boss?[this.state.boss]:[])].filter(target=>{
      if(target.hp<=0)return false;
      const dx=target.x-p.x,dz=target.z-p.z;
      const d=Math.hypot(dx,dz);
      const angle=Math.atan2(dx,dz);
      const diff=Math.atan2(Math.sin(angle-action.angle),Math.cos(angle-action.angle));
      const radius=target.isBoss?1.15:.65;
      return d<=action.range+radius&&Math.abs(diff)<=action.arc/2;
    }).sort((a,b)=>distance(p,a)-distance(p,b));
    const target=candidates[0];
    this.emit('effect',{type:action.type==='heavy'?'heavy-swing':'light-swing',x:p.x,z:p.z,angle:action.angle,arc:action.arc,radius:action.range});
    if(!target)return false;
    let damage=p.damage*(action.type==='heavy'?2.05:1);
    if(p.skills.includes('quickcut')&&action.type==='light')damage*=1.15;
    if(p.skills.includes('edge')&&action.type==='heavy')damage*=1.2;
    target.hp=Math.max(0,target.hp-damage);
    target.flash=.18;
    target.staggerTimer=Math.max(target.staggerTimer||0,target.isBoss?.18:.34);
    target.posture=(target.posture||0)+(action.type==='heavy'?36:16);
    if(target.posture>=100) {
      target.posture=0;target.staggerTimer=target.isBoss?1.35:1.05;
      target.telegraph=0;target.attackTimer=Math.max(target.attackTimer||0,.8);
      this.emit('effect',{type:'parry',x:target.x,z:target.z});
      this.notify(target.name+' perdeu o equilíbrio.','success');
    }
    this.emit('effect',{type:action.type==='heavy'?'heavy-hit':'hit',x:target.x,z:target.z});
    if(target.hp<=0) {
      if(target.isBoss)this.defeatBoss();
      else this.defeatEnemy(target);
    }
    return true;
  }
  respawn() {
    this.player.hp=this.player.maxHp;
    this.player.stamina=this.player.maxStamina;
    this.player.x=0;this.player.z=9;
    this.player.dead=false;this.player.blocking=false;this.player.attackAction=null;this.player.attackTimer=0;this.player.dodgeTimer=0;this.player.staggerTimer=0;this.player.invulnerable=1.4;
    if (this.state.boss) {
      this.state.boss.hp=this.state.boss.maxHp;
      this.state.boss.attackTimer=2;
      this.state.boss.phase=1;
      this.state.boss.telegraph=0;
    }
    if(this.state.inDungeon && this.state.dungeonStage==='gauntlet') this.spawnEnemies(this.state.regionId==='heliaca'?3:4);
    else this.state.enemies=[];
    this.notify('Você recobrou o fôlego no último abrigo. O confronto recomeça.','warning');
  }
  attack(heavy=false) {
    const p=this.player;
    if(p.attackCooldown>0||p.dodgeTimer>0||p.blocking||p.staggerTimer>0||p.attackAction||p.stamina<(heavy?28:6))return false;
    const config=heavy
      ? {type:'heavy',cost:28,windup:.31,active:.15,recovery:.38,range:4.5,arc:2.2}
      : {type:'light',cost:6,windup:.075,active:.12,recovery:.17,range:3.55,arc:1.72};
    p.stamina-=config.cost;p.staminaDelay=.75;
    const total=config.windup+config.active+config.recovery;
    p.attackAction={...config,elapsed:0,total,angle:p.facing||0,hit:false};
    p.attackTimer=total;p.attackCooldown=total+.04;
    this.emit('combat-action',{type:config.type,angle:p.facing});
    return true;
  }
  dodge(dx=0,dz=0) {
    const p=this.player;
    if(p.stamina<20||p.dodgeTimer>0||p.staggerTimer>0)return false;
    p.stamina-=20;p.staminaDelay=.7;p.dodgeTimer=.2;p.invulnerable=.34;
    const length=Math.hypot(dx,dz);
    p.dodgeX=length>0?dx/length:Math.sin(p.facing);
    p.dodgeZ=length>0?dz/length:Math.cos(p.facing);
    p.attackAction=null;p.attackTimer=0;p.blocking=false;
    if(p.skills.includes('roll'))p.invulnerable+=.12;
    if(p.skills.includes('flow'))p.stamina=Math.min(p.maxStamina,p.stamina+7);
    p.moving=true;
    this.emit('effect',{type:'dodge',x:p.x,z:p.z,angle:Math.atan2(p.dodgeX,p.dodgeZ)});
    return true;
  }
  setBlock(value) {
    this.input.block=!!value;
    this.player.blocking=!!value;
    if(value)this.player.blockTimer=0;
  }
  updateEnemies(dt) {
    const p=this.player;
    for(const enemy of this.state.enemies) {
      if(enemy.hp<=0)continue;
      enemy.staggerTimer=Math.max(0,(enemy.staggerTimer||0)-dt);
      enemy.flash=Math.max(0,(enemy.flash||0)-dt);
      if(enemy.staggerTimer>0)continue;
      const dx=p.x-enemy.x,dz=p.z-enemy.z,d=Math.hypot(dx,dz)||.001;
      const angle=Math.atan2(dx,dz);
      enemy.facing=angle;
      if(enemy.telegraph>0) {
        enemy.telegraph=Math.max(0,enemy.telegraph-dt);
        if(enemy.telegraph===0) {
          const currentDistance=distance(p,enemy);
          const currentAngle=Math.atan2(p.x-enemy.x,p.z-enemy.z);
          const diff=Math.atan2(Math.sin(currentAngle-enemy.attackAngle),Math.cos(currentAngle-enemy.attackAngle));
          if(currentDistance<=(enemy.attackRange||2.8)&&Math.abs(diff)<=(enemy.attackArc||1.55)/2) {
            this.damagePlayer(enemy.damage,enemy);
          }
          enemy.recoveryTimer=.42;
        }
        continue;
      }
      if(enemy.recoveryTimer>0){enemy.recoveryTimer=Math.max(0,enemy.recoveryTimer-dt);continue;}
      const range=enemy.attackRange||2.45;
      if(d>range*.9) {
        const speed=enemy.speed||1.7;
        const nextX=clamp(enemy.x+dx/d*speed*dt,-23,23);
        const nextZ=clamp(enemy.z+dz/d*speed*dt,-16,16);
        if(!this.isBlockedPosition(nextX,nextZ,.45)){enemy.x=nextX;enemy.z=nextZ;}
        else {if(!this.isBlockedPosition(nextX,enemy.z,.45))enemy.x=nextX;if(!this.isBlockedPosition(enemy.x,nextZ,.45))enemy.z=nextZ;}
        enemy.moving=true;
      } else {
        enemy.moving=false;
        enemy.attackTimer-=dt;
        if(enemy.attackTimer<=0) {
          enemy.attackAngle=angle;enemy.telegraph=.48;enemy.attackTimer=1.45+Math.random()*.35;
          this.emit('effect',{type:'enemy-telegraph',x:enemy.x,z:enemy.z,angle,arc:enemy.attackArc||1.55,radius:range+.35});
        }
      }
    }
  }
  damagePlayer(amount,source) {
    const p=this.player;
    if(p.invulnerable>0)return 0;
    const sourceX=Number.isFinite(source?.x)?source.x:p.x;
    const sourceZ=Number.isFinite(source?.z)?source.z:p.z;
    const incoming=Number.isFinite(source?.attackAngle)?source.attackAngle:Math.atan2(sourceX-p.x,sourceZ-p.z);
    const facingDiff=Math.atan2(Math.sin(incoming-(p.facing||0)),Math.cos(incoming-(p.facing||0)));
    const facingSource=Math.abs(facingDiff)<=1.28;
    const canGuard=p.blocking&&p.stamina>0&&facingSource;
    let damage=amount;
    if(canGuard&&p.blockTimer<=.2) {
      p.stamina=Math.min(p.maxStamina,p.stamina+12);
      p.invulnerable=.24;
      if(source) {
        source.telegraph=0;
        source.staggerTimer=Math.max(source.staggerTimer||0,source.isBoss?1.35:.95);
        source.recoveryTimer=.3;
        source.attackTimer=Math.max(source.attackTimer||0,.8);
        source.posture=Math.max(0,(source.posture||0)-18);
      }
      this.emit('effect',{type:'parry',x:p.x,z:p.z});
      this.notify('APARADA PERFEITA','success');
      return 0;
    }
    if(canGuard) {
      damage*=p.skills.includes('ironwall')?.08:.22;
      p.stamina=Math.max(0,p.stamina-16);
      p.staminaDelay=.9;
      this.emit('effect',{type:'block',x:p.x,z:p.z});
      if(p.stamina<=0) {
        p.blocking=false;p.staggerTimer=.7;
        this.notify('GUARDA QUEBRADA','warning');
      }
    } else {
      p.staminaDelay=1;
      p.attackAction=null;p.attackTimer=0;
      this.emit('effect',{type:'hurt',x:p.x,z:p.z});
    }
    damage=Math.max(1,damage-(p.defense||0));
    p.hp=Math.max(0,p.hp-damage);
    p.invulnerable=.48;
    if(p.hp<=0)this.respawn();
    else this.notify('Você recebeu '+Math.round(damage)+' de dano.','warning');
    return damage;
  }
  spawnEnemies(count=3) {
    const pool=this.region.enemies;
    const library=Object.keys(ENEMY_LIBRARY);
    const result=[];
    for(let i=0;i<count;i++) {
      const name=pool[i%pool.length]||library[i%library.length];
      const data=ENEMY_LIBRARY[name]||ENEMY_LIBRARY.harpia;
      const angle=(Math.PI*2*i/count)+.35;
      result.push({
        id:'foe-'+this.state.regionId+'-'+this.state.gameTime+'-'+i,name,
        x:Math.cos(angle)*(8+i%2),z:Math.sin(angle)*(5+i%2),hp:data.hp+this.player.level*3,
        maxHp:data.hp+this.player.level*3,damage:data.damage,speed:1.7,kind:data.kind,
        xp:data.xp,attackTimer:1+Math.random(),telegraph:0,attackAngle:0,attackRange:2.5,attackArc:1.55,posture:0,staggerTimer:0,recoveryTimer:0,moving:false,isBoss:false
      });
    }
    this.state.enemies=result;
  }
  defeatEnemy(enemy) {
    this.state.enemies=this.state.enemies.filter(e=>e!==enemy);
    this.gainXp(enemy.xp||10);
    this.player.gold+=4+Math.floor(Math.random()*5);
    for(const quest of SIDE_QUESTS.filter(q=>q.region===this.state.regionId)) {
      const progress=this.state.questProgress[quest.id];
      if(progress && progress.active && progress.count<quest.goalCount) {
        progress.count++;
        if(progress.count>=quest.goalCount) progress.ready=true;
      }
    }
    this.notify(enemy.name+' derrotado.','success');
    if(this.state.inDungeon && this.state.enemies.length===0 && this.state.dungeonStage==='gauntlet') {
      this.state.dungeonStage='boss';
      this.spawnDungeonBoss();
    }
  }
  gainXp(amount) {
    const p=this.player;p.xp+=amount;
    while(p.xp>=p.nextXp) {
      p.xp-=p.nextXp;p.level++;p.nextXp=Math.round(p.nextXp*1.35);p.skillPoints++;
      p.maxHp+=8;p.hp=p.maxHp;p.maxStamina+=4;p.stamina=p.maxStamina;p.damage+=1;
      this.notify('Nível '+p.level+' alcançado. Você recebeu 1 ponto de habilidade.','success');
    }
  }
  startQuironTrial() {
    if(this.state.regionId!=='heliaca'||this.state.storyFlags.quironTrial||this.state.inDungeon) return false;
    this.state.inDungeon=true;this.state.room='training';this.state.dungeonStage='boss';this.state.enemies=[];
    this.state.boss={id:'quiron_trial',name:'Quíron — Teste de Disciplina',title:'Um duelo, não uma execução',kind:'quiron',hp:115,maxHp:115,damage:8,x:0,z:-5,isBoss:true,phase:1,phases:1,attackTimer:2,telegraph:0,facing:Math.PI,attackAngle:Math.PI,posture:0,staggerTimer:0,recoveryTimer:0,arena:'Pátio de Treinamento',quote:'Agora... você está começando a entender.'};
    this.player.hp=this.player.maxHp;this.player.stamina=this.player.maxStamina;
    this.queueDialog([{speaker:'Quíron',text:'Mostre o que aprendeu. Ataque, bloqueie e esquive. Esta luta termina quando eu reconhecer sua disciplina.'}],'quiron-trial');
    this.emit('world',{type:'training-enter'});return true;
  }
  startDungeon(bossId=null) {
    if(this.state.inDungeon||this.state.pendingDecision) return false;
    const region=this.region;
    if(region.id==='heliaca' && !this.state.storyFlags.quironTrial) { this.notify('Quíron exige um teste de disciplina antes das três dungeons.','warning'); return false; }
    if(region.id==='heliaca') {
      const available=(region.bosses||[]).filter(b=>!this.state.bossesDefeated.includes(b.id));
      const selected=available.find(b=>b.id===bossId)||available[0];
      if(!selected) { this.finishRegion(); return false; }
      this.state.dungeonBossId=selected.id;
    } else {
      this.state.dungeonBossId=region.mainBoss.id;
    }
    this.state.inDungeon=true;this.state.room='dungeon';this.state.dungeonStage='gauntlet';
    this.state.enemies=[];
    this.player.x=0;this.player.z=9;
    this.spawnEnemies(region.id==='heliaca'?3:4);
    this.notify('Dungeon iniciada: '+region.dungeon+'. Encontre o caminho até o guardião.','story');
    this.emit('world',{type:'dungeon-enter',region:region.id});
    return true;
  }
  spawnDungeonBoss() {
    const region=this.region;
    const queue=region.bosses||[region.mainBoss];
    const next=region.id==='heliaca' ? queue.find(b=>b.id===this.state.dungeonBossId) : queue.find(b=>!this.state.bossesDefeated.includes(b.id));
    if(!next) {this.finishRegion();return;}
    const base=BOSS_LIBRARY[next.id];
    this.state.boss={
      id:next.id,name:next.name||base.name,title:next.title||'',kind:next.kind||base.kind,
      hp:next.hp||220,maxHp:next.hp||220,damage:next.id==='theron'?20:14,
      x:0,z:-5,isBoss:true,phase:1,phases:base.phases||2,attackTimer:1.8,
      telegraph:0,flash:0,facing:Math.PI,attackAngle:Math.PI,posture:0,staggerTimer:0,recoveryTimer:0,arena:next.arena||region.dungeon,quote:base.quote
    };
    this.state.dungeonStage='boss';
    this.queueDialog([{speaker:'Narrador',text:'O caminho termina em uma câmara antiga. '+this.state.boss.name+' aguarda no centro da arena.'}], 'boss-intro');
  }
  updateBoss(dt) {
    const boss=this.state.boss;
    if(!boss||boss.hp<=0)return;
    boss.flash=Math.max(0,(boss.flash||0)-dt);
    boss.staggerTimer=Math.max(0,(boss.staggerTimer||0)-dt);
    boss.posture=Math.max(0,(boss.posture||0)-dt*3.5);
    if(boss.staggerTimer>0)return;
    const p=this.player,d=distance(p,boss);
    const dx=p.x-boss.x,dz=p.z-boss.z;
    const angle=Math.atan2(dx,dz);
    boss.facing=angle;
    const nextPhase=boss.hp<=boss.maxHp*.28?3:boss.hp<=boss.maxHp*.62?2:1;
    if(Math.min(nextPhase,boss.phases)>boss.phase&&boss.phases>1) {
      boss.phase=Math.min(nextPhase,boss.phases);boss.attackTimer=.7;
      boss.telegraph=0;
      this.emit('effect',{type:'profane',x:boss.x,z:boss.z});
      this.queueDialog([{speaker:boss.name,text:boss.phase===3?'A Magia Profanada rompe os limites da arena.':'A criatura muda de estratégia. O confronto entra em uma nova fase.'}],'boss-phase');
    }
    if(boss.telegraph>0) {
      boss.telegraph=Math.max(0,boss.telegraph-dt);
      if(boss.telegraph===0) {
        const radius=({medusa:5.5,beast:3.3,minotaur:4.2,pharaoh:6.2,giant:6.8,druid:5.8,occult:6,vampire:3.8,troll:5.7,theron:6,knight:4.1,quiron:3.7})[boss.kind]||4.1;
        const currentDistance=distance(p,boss);
        const currentAngle=Math.atan2(p.x-boss.x,p.z-boss.z);
        const diff=Math.atan2(Math.sin(currentAngle-boss.attackAngle),Math.cos(currentAngle-boss.attackAngle));
        const multiplier=boss.phase===3?1.35:boss.phase===2?1.12:1;
        if(currentDistance<radius&&Math.abs(diff)<1.22)this.damagePlayer(boss.damage*multiplier,boss);
        boss.recoveryTimer=.52;
      }
      return;
    }
    if(boss.recoveryTimer>0){boss.recoveryTimer=Math.max(0,boss.recoveryTimer-dt);return;}
    const attackRange=['giant','pharaoh','druid','occult','theron','troll'].includes(boss.kind)?7.4:3.4;
    if(d>attackRange) {
      const speed=boss.id==='icegiant'?1.5:1.1;
      const nextX=clamp(boss.x+dx/d*speed*dt,-23,23),nextZ=clamp(boss.z+dz/d*speed*dt,-16,16);
      if(!this.isBlockedPosition(nextX,nextZ,.9)){boss.x=nextX;boss.z=nextZ;}
      else {if(!this.isBlockedPosition(nextX,boss.z,.9))boss.x=nextX;if(!this.isBlockedPosition(boss.x,nextZ,.9))boss.z=nextZ;}
    } else {
      boss.attackTimer-=dt;
      if(boss.attackTimer<=0) {
        boss.attackAngle=angle;boss.telegraph=.62;boss.attackTimer=boss.id==='theron'?1.2:1.75;
        this.emit('effect',{type:'boss-telegraph',x:boss.x,z:boss.z,angle,arc:2.35,radius:attackRange+.7});
      }
    }
  }
  defeatBoss() {
    const defeated=this.state.boss;
    if(!defeated) return;
    if(defeated.id==='quiron_trial') {
      this.state.boss=null;this.state.inDungeon=false;this.state.room='hub';this.state.dungeonStage='closed';
      this.state.storyFlags.quironTrial=true;this.state.storyFlags.quironTrained=true;
      this.addItem('iron_sword',1);this.addItem('light_armor',1);this.player.weapon='iron_sword';this.player.weaponName='Espada de Quíron';this.player.damage=20;this.player.armor='light_armor';this.player.defense=3;
      this.player.hp=this.player.maxHp;this.player.stamina=this.player.maxStamina;
      this.queueDialog([{speaker:'Quíron',text:'Agora... você está começando a entender. Leve esta espada e esta armadura. O aço não decide por você; apenas revela o que aprendeu.'}],'quiron-reward');
      this.notify('Quíron reconheceu seu treinamento. Equipamento inicial recebido.','success');return;
    }
    if(!this.state.bossesDefeated.includes(defeated.id)) this.state.bossesDefeated.push(defeated.id);
    this.state.boss=null;this.player.hp=Math.min(this.player.maxHp,this.player.hp+18);
    this.player.gold+=35;this.gainXp(80);
    this.state.trophies.push(defeated.name);
    this.state.clues.push({region:this.state.regionId,text:this.region.clue});
    this.addItem(defeated.id==='medusa'?'medusa_trophy':defeated.id==='cerberus'?'cerberus_chain':defeated.id==='minotaur'?'minotaur_horns': 'profane_shard',1);
    this.emit('effect',{type:'boss-defeated',x:0,z:-5});
    const queue=this.region.bosses||[this.region.mainBoss];
    const remaining=queue.filter(b=>!this.state.bossesDefeated.includes(b.id));
    if(remaining.length) {
      if(this.state.regionId==='heliaca') {
        this.state.boss=null;this.state.inDungeon=false;this.state.room='hub';this.state.dungeonStage='closed';
        this.queueDialog([{speaker:defeated.name,text:defeated.quote||'A verdade permanece, mesmo quando a força falha.'},{speaker:'Narrador',text:'O caminho de volta está aberto. As outras provas aguardam em dungeons diferentes.'}],'boss-next');
        this.notify('Ainda faltam '+remaining.length+' guardiões: '+remaining.map(b=>b.name).join(', '),'story');
        return;
      }
      this.state.boss=null;this.spawnDungeonBoss();return;
    }
    this.finishRegion();
  }
  finishRegion() {
    this.state.boss=null;this.state.enemies=[];this.state.inDungeon=false;this.state.room='hub';
    this.state.dungeonStage='complete';this.state.pendingDecision=true;
    if(this.state.regionId==='aroer' && !this.state.storyFlags.quironTrained) {
      this.state.storyFlags.quironTrained=false;
      this.queueDialog([
        {speaker:'Narrador',text:'O príncipe escapa da capital e cresce em uma vila distante. Artur fica para trás. Por muitos anos, o destino do capitão permanece desconhecido.'},
        {speaker:'Narrador',text:'Na Helíaca, uma cidade foi tomada por criaturas e o príncipe percebe que coragem sem preparo não basta.'},
        {speaker:'Nikos',text:'Procure Quíron. Ele pode ensinar você a lutar, mas não vai fazer isso por piedade.'}
      ],'timeskip');
    } else if(this.state.regionId==='heliaca') {
      this.queueDialog([
        {speaker:'Quíron',text:'Agora você trouxe as três provas. A cabeça de Medusa, a corrente de Cérbero e os chifres do Minotauro carregam o mesmo selo.'},
        {speaker:'Quíron',text:'A cidade está em colapso. Talvez seja hora de ensinar pessoas comuns a se defenderem.'}
      ],'quiron-return');
      this.state.storyFlags.heliacaCitizens=true;
    } else if(this.state.regionId==='vampiric') {
      this.state.storyFlags.theronRevealed=true;
      this.queueDialog([
        {speaker:'Lorde Vampiro',text:'A Ordem me ofereceu registros e acesso. Eu ofereci a ela aquilo que desejava estudar: a transformação de um reino inteiro.'},
        {speaker:'Narrador',text:'A passagem para Aroer se abre. O reino que você deixou para trás está agora sob o domínio da Ordem.'}
      ],'return-home');
    }
    if(this.state.regionId==='return') {
      this.state.pendingDecision=true;
      this.emit('ending-ready',{options:this.region.decision.options});
    } else {
      this.emit('decision-ready',{decision:this.region.decision});
    }
    this.notify('Guardião derrotado. A região aguarda sua decisão.','success');
  }
  makeDecision(optionId) {
    if(!this.state.pendingDecision) return false;
    const option=this.region.decision.options.find(item=>item.id===optionId);
    if(!option) return false;
    const effects=option.effects||{};
    for(const [key,value] of Object.entries(effects.rep||{})) this.state.reputation[key]=(this.state.reputation[key]||0)+value;
    for(const ally of effects.alliance||[]) if(!this.state.alliances.includes(ally)) this.state.alliances.push(ally);
    if(effects.gold) this.player.gold=Math.max(0,this.player.gold+effects.gold);
    if(effects.corruption) this.changeCorruption(effects.corruption);
    if(this.state.regionId==='vampiric') {this.state.vampirePath=option.id;if(option.id==='accept')this.addItem('vampire_essence',1);}
    this.state.regionStatus[this.state.regionId]=option.id;
    this.state.pendingDecision=false;
    this.notify('Decisão registrada: '+option.label,'story');
    if(effects.ending) {this.setEnding(effects.ending);return true;}
    this.advanceRegion();
    return true;
  }
  advanceRegion() {
    if(this.state.regionIndex>=REGIONS.length-1) return;
    this.state.regionIndex++;
    const region=this.region;
    this.state.regionId=region.id;this.state.settlementIndex=0;this.state.settlementName=region.settlements[0];this.state.inDungeon=false;this.state.room='hub';
    this.state.dungeonStage='closed';this.state.boss=null;this.state.enemies=[];
    this.player.x=0;this.player.z=9;this.player.hp=this.player.maxHp;this.player.stamina=this.player.maxStamina;
    this.state.chapter=Math.min(CHAPTERS.length-1,this.state.chapter+1);
    this.state.dayTime=region.id==='vampiric'||region.id==='return'?.82:.35;
    this.emit('world',{type:'region-change',region:region.id});
    this.queueDialog([
      {speaker:'Narrador',text:'Capítulo: '+region.chapter+'.'},
      ...region.intro.map(line=>({speaker:line[0],text:line[1]}))
    ],'region-intro');
    this.notify('Nova região: '+region.name,'story');
  }
  travelSettlement(name) {
    if(this.state.inDungeon||this.state.pendingDecision||this.state.ending)return false;
    const index=this.region.settlements.indexOf(name);
    if(index<0)return false;
    this.state.settlementIndex=index;
    this.state.settlementName=name;
    this.state.room='hub';
    this.player.x=0;this.player.z=9;
    this.player.attackTimer=0;this.player.attackCooldown=0;
    this.state.enemies=[];this.state.boss=null;
    this.emit('world',{type:'settlement-change',region:this.state.regionId,settlement:name});
    this.notify('Você chegou a '+name+'.','story');
    return true;
  }
  setEnding(ending) {
    const allies=this.state.alliances.length;
    let title='Final Neutro',description='O príncipe recusa a coroa. A paz não está garantida, mas o poder absoluto deixa de ser a resposta.';
    if(ending==='heroic') {
      title='Final Heroico';
      description=allies>=4?'Com os povos aliados, Aroer inicia uma reconstrução compartilhada. O trono deixa de ser a única voz do reino.':'Aroer é reconstruída com cautela. Nem todos os povos vieram ajudar, mas o príncipe escolhe governar com responsabilidade.';
    }
    if(ending==='dark') {
      title='Final Sombrio';
      description=this.state.corruption>45?'A Magia Profanada responde ao novo soberano. O reino permanece unido pelo medo, e o príncipe percebe tarde demais o preço da ordem.':'O príncipe concentra o poder para impedir novas guerras. O mundo está em paz, mas a liberdade diminuiu.';
    }
    if(ending==='neutral') {
      title='Final Neutro';
      description='O príncipe deixa o trono e convoca os povos a decidir o futuro de Aroer. O mundo foi salvo... ou apenas mudou de mãos?';
    }
    this.state.ending={id:ending,title,description,allies,corruption:this.state.corruption};
    this.notify(title,'story');
    this.emit('ending',{ending:this.state.ending});
  }
  interact(target='nearest') {
    if(this.state.paused||this.state.ending) return;
    if(target==='portal') {
      if(this.state.inDungeon) {this.state.inDungeon=false;this.state.room='hub';this.state.boss=null;this.state.enemies=[];this.notify('Você retornou ao assentamento.','info');return;}
      if(this.state.pendingDecision) return this.notify('Registre sua decisão antes de partir.','warning');
      return this.startDungeon();
    }
    if(target==='exit') {this.state.inDungeon=false;this.state.room='hub';this.state.boss=null;this.state.enemies=[];this.state.dungeonStage='closed';this.notify('Você retornou ao assentamento.','info');return;}
    if(target==='merchant') {this.emit('merchant',{items:ITEM_LIBRARY.filter(i=>['potion','royal_sword','heavy_blade','light_armor','guardian_armor','night_cloak'].includes(i.id))});return;}
    if(target==='training') {this.emit('skills',{trees:SKILL_TREES});return;}
    if(target==='questboard') {this.emit('questboard',{});return;}
    if(target==='nearest' && this.state.inDungeon && this.state.dungeonStage==='boss' && !this.state.boss) return this.spawnDungeonBoss();
    if(target==='nearest' && this.state.inDungeon && this.state.dungeonStage==='gauntlet') return this.notify('Explore a câmara e derrote os guardiões menores.','info');
    const region=this.region;
    const npc=target==='nearest'?null:target;
    const quest=SIDE_QUESTS.find(q=>q.id===npc);
    if(quest) {this.emit('quest-detail',{quest,status:this.state.questProgress[quest.id]||null});return;}
    const character=NPCS.find(item=>item.id===npc && item.region===this.state.regionId);
    if(character) {
      this.queueDialog([{speaker:character.name,text:character.lines[0]||'A região aguarda alguém disposto a ouvir.'},...(character.lines[1]?[{speaker:character.name,text:character.lines[1]}]:[])],'npc');
      if(character.id==='quiron'&&!this.state.storyFlags.quironTrial) this.notify('Quíron: conclua o treinamento e inicie o teste de disciplina.','story');
      return;
    }
    const generic=[
      {speaker:'Morador',text:'A Ordem nunca precisou marchar em nossas ruas. Bastou fazer com que deixássemos de confiar uns nos outros.'},
      {speaker:'Príncipe',text:'Vou procurar as provas antes de escolher um lado.'}
    ];
    const intro=region.intro.map(line=>({speaker:line[0],text:line[1]}));
    this.queueDialog(intro.length?intro:generic,'npc');
    this.state.storyFlags['talked_'+region.id]=true;
    if(region.id==='heliaca'&&!this.state.storyFlags.quironIntroSeen) {
      this.state.storyFlags.quironIntroSeen=true;
      this.queueDialog([{speaker:'Quíron',text:'Seu braço ainda não conhece o peso de uma espada. Aprenda a atacar, defender e esquivar. Depois enfrentarei você, não para matar, mas para testar sua disciplina.'}],'training-intro');
    }
  }
  acceptQuest(id) {
    const quest=SIDE_QUESTS.find(q=>q.id===id);
    if(!quest||quest.region!==this.state.regionId) return false;
    if(this.state.completedQuests.includes(id)) return false;
    const current=this.state.questProgress[id];
    if(current?.active||current?.ready) return false;
    const countGoal=quest.id.endsWith('1')?3:2;
    this.state.questProgress[id]={active:true,ready:false,count:0,goalCount:countGoal,acceptedAt:this.state.gameTime};
    this.state.activeQuest=id;
    this.notify('Missão aceita: '+quest.title,'story');
    return true;
  }
  collectObjective(id) {
    const progress=this.state.questProgress[id];
    if(!progress?.active||progress.ready) return false;
    progress.count++;
    if(progress.count>=progress.goalCount) progress.ready=true;
    this.notify(progress.ready?'Objetivo concluído. Volte ao responsável.':'Evidência encontrada ('+progress.count+'/'+progress.goalCount+').','success');
    return true;
  }
  resolveQuest(id,choiceId) {
    const quest=SIDE_QUESTS.find(q=>q.id===id),progress=this.state.questProgress[id];
    if(!quest||!progress?.ready||this.state.completedQuests.includes(id)) return false;
    const choice=quest.choices.find(c=>c.id===choiceId);
    if(!choice) return false;
    this.applyEffects(choice.effects);
    if(id==='re2'&&choiceId==='remember') {
      this.state.storyFlags.arturTruth=true;
      this.queueDialog([
        {speaker:'Narrador',text:'O registro confirma o que o príncipe temia: Artur foi capturado depois de permanecer no portão e foi executado pela Ordem. O capitão não abandonou o herdeiro; comprou com a própria vida o tempo necessário para a fuga.'},
        {speaker:'Príncipe',text:'Ele ficou para que eu pudesse viver. Agora sei a verdade. Não vou transformar seu sacrifício em mais uma desculpa para buscar vingança.'}
      ],'artur-truth');
    }
    this.gainXp(quest.reward.xp||30);this.player.gold+=quest.reward.gold||0;
    if(quest.reward.item) this.addItemByName(quest.reward.item);
    this.state.completedQuests.push(id);progress.active=false;progress.ready=false;progress.completed=true;
    this.notify('Missão concluída: '+quest.title,'success');
    this.emit('quest-completed',{quest,choice});
    return true;
  }
  applyEffects(effects={}) {
    for(const [key,value] of Object.entries(effects.rep||{})) this.state.reputation[key]=(this.state.reputation[key]||0)+value;
    for(const ally of effects.alliance||[]) if(!this.state.alliances.includes(ally)) this.state.alliances.push(ally);
    if(effects.gold) this.player.gold=Math.max(0,this.player.gold+effects.gold);
    if(effects.corruption) this.changeCorruption(effects.corruption);
  }
  changeCorruption(delta) {
    this.state.corruption=clamp(this.state.corruption+delta,0,100);
    if(this.state.corruption>=75) this.notify('A Magia Profanada altera sua aparência e aumenta a desconfiança.','warning');
    this.emit('corruption',{value:this.state.corruption});
  }
  addItem(id,amount=1) {
    const item=ITEM_LIBRARY.find(x=>x.id===id);
    if(!item) return false;
    this.player.inventory[id]=(this.player.inventory[id]||0)+amount;
    return true;
  }
  addItemByName(name) {
    const known=ITEM_LIBRARY.find(x=>x.name===name||x.id===name);
    if(known) this.addItem(known.id,1);
    else {const id='quest_'+name.toLowerCase().replace(/[^a-z0-9]+/g,'_');this.player.inventory[id]=(this.player.inventory[id]||0)+1;}
  }
  usePotion() {
    const p=this.player;
    if((p.inventory.potion||0)<=0||p.hp>=p.maxHp) return false;
    p.inventory.potion--;p.hp=Math.min(p.maxHp,p.hp+45);
    this.notify('Poção utilizada. +45 de vida.','success');return true;
  }
  useSpecial() {
    const p=this.player;
    if(this.state.corruption<10||p.stamina<25) return false;
    p.stamina-=25;
    const target=[...this.state.enemies,...(this.state.boss?[this.state.boss]:[])].filter(e=>e.hp>0&&distance(p,e)<7).sort((a,b)=>distance(p,a)-distance(p,b))[0];
    if(target) {
      target.hp=Math.max(0,target.hp+(-p.damage*2.1));
      this.emit('effect',{type:'profane',x:target.x,z:target.z});
      if(target.hp<=0) target.isBoss?this.defeatBoss():this.defeatEnemy(target);
    }
    this.changeCorruption(4);
    this.notify('Magia Profanada utilizada. O poder tem um preço.','warning');
    return true;
  }
  equip(id) {
    const item=ITEM_LIBRARY.find(x=>x.id===id);
    if(!item||!(this.player.inventory[id]>0)) return false;
    if(item.type==='weapon') {
      this.player.weapon=id;this.player.weaponName=item.name;this.player.damage=12+(item.damage||0);
    } else if(item.type==='armor') {
      this.player.armor=id;this.player.defense=item.defense||0;
    } else return false;
    this.notify(item.name+' equipado.','success');return true;
  }
  buy(id) {
    const item=ITEM_LIBRARY.find(x=>x.id===id);
    if(!item) return false;
    const discount=(this.state.reputation[this.state.regionId]||0)>=3?0.85:1;
    const cost=Math.ceil(item.value*discount);
    if(this.player.gold<cost) return false;
    this.player.gold-=cost;this.addItem(id,1);
    if(item.type==='weapon'||item.type==='armor') this.equip(id);
    this.notify(item.name+' adquirido por '+cost+' moedas.','success');return true;
  }
  unlockSkill(id) {
    const all=Object.values(SKILL_TREES).flat();
    const skill=all.find(s=>s.id===id);
    if(!skill||this.player.skills.includes(id)||this.player.skillPoints<skill.cost) return false;
    this.player.skillPoints-=skill.cost;this.player.skills.push(id);
    if(id==='fortitude') {this.player.maxHp+=25;this.player.hp+=25;}
    if(id==='resolve') this.player.maxStamina+=20;
    if(id==='quickcut') this.player.damage+=2;
    if(id==='veil'||id==='drain'||id==='ascendant') this.changeCorruption(5);
    this.notify('Habilidade desbloqueada: '+skill.name,'success');return true;
  }
  statusFor(id) {
    const value=this.state.reputation[id]||0;
    if(value>=5)return 'Aliado';
    if(value>=2)return 'Respeitado';
    if(value<=-3)return 'Odiado';
    if(value<0)return 'Temido';
    return 'Tolerado';
  }
  pause() {this.state.paused=true;this.emit('pause',{paused:true});}
  resume() {this.state.paused=false;this.emit('pause',{paused:false});}
  setTime(value) {this.state.dayTime=((value%1)+1)%1;}
  save() {
    const snapshot=clone(this.state);
    snapshot.paused=false;
    snapshot.savedAt=new Date().toISOString();
    localStorage.setItem('aroer_25d_save_v2',JSON.stringify(snapshot));
    return snapshot;
  }
  static readSave(storage=globalThis.localStorage) {
    try {const raw=storage?.getItem('aroer_25d_save_v2');return raw?JSON.parse(raw):null;} catch {return null;}
  }
  static fromSave(storage=globalThis.localStorage) {
    const data=GameEngine.readSave(storage);return data?new GameEngine(data):null;
  }
}
