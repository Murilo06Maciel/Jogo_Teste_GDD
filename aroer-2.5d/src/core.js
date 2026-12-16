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
      blocking:false,invulnerable:0,attackTimer:0,dodgeTimer:0,attackCooldown:0,staminaDelay:0,dead:false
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
    p.attackTimer=Math.max(0,p.attackTimer-dt);
    p.dodgeTimer=Math.max(0,p.dodgeTimer-dt);
    p.staminaDelay=Math.max(0,p.staminaDelay-dt);
    const movement=input.movement||{x:0,z:0};
    const length=Math.hypot(movement.x||0,movement.z||0);
    const nx=length>0?movement.x/length:0,nz=length>0?movement.z/length:0;
    if(length>0 && p.dodgeTimer<=0) {
      const nextX=clamp(p.x+nx*p.speed*dt,-24,24);
      const nextZ=clamp(p.z+nz*p.speed*dt,-17,17);
      if(!this.isBlockedPosition(nextX,nextZ,p.r||.65)) {
        p.x=nextX;p.z=nextZ;
      } else {
        if(!this.isBlockedPosition(nextX,p.z,p.r||.65))p.x=nextX;
        if(!this.isBlockedPosition(p.x,nextZ,p.r||.65))p.z=nextZ;
      }
      p.facing=Math.atan2(nx,nz);
    }
    p.blocking=!!input.block;
    if (p.blocking) {p.stamina=Math.max(0,p.stamina-7*dt);p.staminaDelay=.6;}
    else if (!p.attackTimer && !p.dodgeTimer && p.staminaDelay<=0) p.stamina=Math.min(p.maxStamina,p.stamina+22*dt);
    if (p.hp<=0) this.respawn();
    this.updateEnemies(dt);
    if (this.state.boss) this.updateBoss(dt);
    if (input.light) this.attack(false);
    if (input.heavy) this.attack(true);
    if (input.dodge) this.dodge(nx,nz);
    if (input.interact) this.interact();
    if (input.potion) this.usePotion();
    if (input.special) this.useSpecial();
    this.emit('tick',{dt,state:this.state});
  }
  respawn() {
    this.player.hp=this.player.maxHp;
    this.player.stamina=this.player.maxStamina;
    this.player.x=0;this.player.z=9;
    this.player.dead=false;this.player.blocking=false;this.player.invulnerable=1.4;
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
    if(p.attackCooldown>0||p.dodgeTimer>0||p.blocking||p.stamina<(heavy?24:7)) return false;
    p.stamina-=heavy?24:7;p.staminaDelay=.8;p.attackCooldown=heavy?.78:.42;p.attackTimer=heavy?.42:.23;
    const targets=[...this.state.enemies,...(this.state.boss?[this.state.boss]:[])].filter(e=>e.hp>0&&distance(p,e)<(heavy?5.2:4.1));
    targets.sort((a,b)=>distance(p,a)-distance(p,b));
    const target=targets[0];
    if(target) {
      let damage=p.damage*(heavy?2.15:1);
      if(p.skills.includes('quickcut')&&!heavy) damage*=1.15;
      if(p.skills.includes('edge')&&heavy) damage*=1.2;
      if(p.skills.includes('ambush')&&p.dodgeTimer>0) damage*=1.25;
      target.hp=Math.max(0,target.hp-damage);
      target.flash=.16;
      this.emit('effect',{type:heavy?'heavy-hit':'hit',x:target.x,z:target.z});
      if(target.hp<=0) {
        if(target.isBoss) this.defeatBoss();
        else this.defeatEnemy(target);
      }
    } else this.emit('effect',{type:heavy?'heavy-swing':'swing',x:p.x+Math.sin(p.facing)*2,z:p.z+Math.cos(p.facing)*2});
    return true;
  }
  dodge(dx=0,dz=0) {
    const p=this.player;if(p.stamina<20||p.dodgeTimer>0) return false;
    p.stamina-=20;p.staminaDelay=.7;p.dodgeTimer=.32;p.invulnerable=.43;
    const vx=Math.hypot(dx,dz)>0?dx:Math.sin(p.facing);
    const vz=Math.hypot(dx,dz)>0?dz:Math.cos(p.facing);
    const nextX=clamp(p.x+vx*2.8,-24,24),nextZ=clamp(p.z+vz*2.8,-17,17);
    if(!this.isBlockedPosition(nextX,nextZ,p.r||.65)) {p.x=nextX;p.z=nextZ;}
    else {if(!this.isBlockedPosition(nextX,p.z,p.r||.65))p.x=nextX;if(!this.isBlockedPosition(p.x,nextZ,p.r||.65))p.z=nextZ;}
    if(p.skills.includes('roll')) p.invulnerable+=.12;
    if(p.skills.includes('flow')) p.stamina=Math.min(p.maxStamina,p.stamina+7);
    this.emit('effect',{type:'dodge',x:p.x,z:p.z});
    return true;
  }
  setBlock(value){this.input.block=!!value;this.player.blocking=!!value}
  updateEnemies(dt) {
    const p=this.player;
    for(const enemy of this.state.enemies) {
      if(enemy.hp<=0) continue;
      const d=distance(p,enemy);
      if(d>2.35) {
        const dx=p.x-enemy.x,dz=p.z-enemy.z,len=Math.max(.001,Math.hypot(dx,dz));
        enemy.x+=dx/len*enemy.speed*dt;enemy.z+=dz/len*enemy.speed*dt;enemy.facing=Math.atan2(dx,dz);
      } else {
        enemy.attackTimer-=dt;
        if(enemy.attackTimer<=0) {
          enemy.telegraph=.35;
          enemy.attackTimer=1.4+Math.random()*.5;
        }
        if(enemy.telegraph>0) {
          enemy.telegraph-=dt;
          if(enemy.telegraph<=0&&distance(p,enemy)<2.7) this.damagePlayer(enemy.damage,enemy);
        }
      }
    }
  }
  damagePlayer(amount,source) {
    const p=this.player;
    if(p.invulnerable>0) return;
    const blocked=p.blocking && p.stamina>0;
    let damage=amount;
    if(blocked) damage*=p.skills.includes('ironwall')?.2:.45;
    damage=Math.max(1,damage-p.defense);
    p.hp=Math.max(0,p.hp-damage);
    p.invulnerable=.45;
    p.staminaDelay=1;
    if(blocked) {
      p.stamina=Math.max(0,p.stamina-10);
      this.emit('effect',{type:'block',x:p.x,z:p.z});
    } else this.emit('effect',{type:'hurt',x:p.x,z:p.z});
    if(p.hp<=0) this.respawn();
    this.notify('Você recebeu '+Math.round(damage)+' de dano.','warning');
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
        xp:data.xp,attackTimer:1+Math.random(),telegraph:0,isBoss:false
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
    this.state.boss={id:'quiron_trial',name:'Quíron — Teste de Disciplina',title:'Um duelo, não uma execução',kind:'quiron',hp:115,maxHp:115,damage:8,x:0,z:-5,isBoss:true,phase:1,phases:1,attackTimer:2,telegraph:0,arena:'Pátio de Treinamento',quote:'Agora... você está começando a entender.'};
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
      telegraph:0,flash:0,arena:next.arena||region.dungeon,quote:base.quote
    };
    this.state.dungeonStage='boss';
    this.queueDialog([{speaker:'Narrador',text:'O caminho termina em uma câmara antiga. '+this.state.boss.name+' aguarda no centro da arena.'}], 'boss-intro');
  }
  updateBoss(dt) {
    const boss=this.state.boss;if(!boss||boss.hp<=0) return;
    const p=this.player,d=distance(p,boss);
    boss.flash=Math.max(0,(boss.flash||0)-dt);
    const nextPhase=boss.hp<=boss.maxHp*.28?3:boss.hp<=boss.maxHp*.62?2:1;
    if(Math.min(nextPhase,boss.phases)>boss.phase && boss.phases>1) {
      boss.phase=Math.min(nextPhase,boss.phases);boss.attackTimer=.7;
      this.emit('effect',{type:'profane',x:boss.x,z:boss.z});
      this.queueDialog([{speaker:boss.name,text:boss.phase===3?'A Magia Profanada rompe os limites da arena.':'A criatura muda de estratégia. O confronto entra em uma nova fase.'}],'boss-phase');
    }
    const attackRange=['giant','pharaoh','druid','occult','theron','troll'].includes(boss.kind)?7.4:3.4;
    if(d>attackRange) {
      const dx=p.x-boss.x,dz=p.z-boss.z,len=Math.max(.001,Math.hypot(dx,dz));
      boss.x+=dx/len*(boss.id==='icegiant'?1.5:1.1)*dt;
      boss.z+=dz/len*(boss.id==='icegiant'?1.5:1.1)*dt;
    } else {
      boss.attackTimer-=dt;
      if(boss.attackTimer<=0 && !boss.telegraph) {
        boss.telegraph=.62;boss.attackTimer=boss.id==='theron'?1.2:1.75;
        this.emit('effect',{type:'boss-telegraph',x:boss.x,z:boss.z});
      }
      if(boss.telegraph>0) {
        boss.telegraph-=dt;
        if(boss.telegraph<=0) {
          const radius=({medusa:5.5,beast:3.3,minotaur:4.2,pharaoh:6.2,giant:6.8,druid:5.8,occult:6,vampire:3.8,troll:5.7,theron:6,knight:4.1,quiron:3.7})[boss.kind]||4.1;
          const facingAway=boss.kind==='medusa' && Math.abs(Math.atan2(Math.sin(p.facing-Math.atan2(boss.x-p.x,boss.z-p.z)),Math.cos(p.facing-Math.atan2(boss.x-p.x,boss.z-p.z))))>1.8;
          const multiplier=boss.phase===3?1.35:boss.phase===2?1.12:1;
          if(d<radius && !facingAway) this.damagePlayer(boss.damage*multiplier,boss);
        }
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
    if(!item||this.player.gold<item.value) return false;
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
