import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { GameEngine, createInitialState } from '../src/core.js';
import { REGIONS, SIDE_QUESTS, BOSS_LIBRARY, CHAPTERS } from '../src/content.js';

function newEngine(name='Teste') {
  const engine=new GameEngine();
  engine.newGame(name);
  return engine;
}
function oneHit(engine) {
  engine.player.x=0;engine.player.z=-4;engine.player.facing=Math.PI;engine.player.damage=500;engine.player.stamina=100;engine.player.attackCooldown=0;engine.player.dodgeTimer=0;engine.player.attackAction=null;
  engine.attack(false);
  for(let i=0;i<5;i++)engine.tick(.05,{});
}

test('a campanha contém as oito regiões e o retorno final',()=>{
  assert.equal(REGIONS.length,9);
  assert.deepEqual(REGIONS.map(r=>r.id),['aroer','heliaca','egypt','nordic','darach','creatures','troll','vampiric','return']);
  const principal=REGIONS.slice(0,8).reduce((sum,r)=>sum+r.settlements.length,0);
  assert.equal(principal,28);
  assert.ok(CHAPTERS.length>=14);
});

test('todas as regiões possuem missões secundárias e os chefes centrais existem',()=>{
  for(const region of REGIONS) {
    if(region.id==='return') continue;
    assert.ok(SIDE_QUESTS.filter(q=>q.region===region.id).length>=2,region.id+' precisa de side quests');
  }
  for(const id of ['medusa','cerberus','minotaur','pharaoh','icegiant','darach','trollking','vampire','theron']) assert.ok(BOSS_LIBRARY[id]);
});

test('nova campanha inicia na Aroer com o nome do príncipe',()=>{
  const state=createInitialState('Aurel');
  assert.equal(state.player.name,'Aurel');assert.equal(state.regionId,'aroer');
  assert.equal(state.corruption,0);assert.equal(state.player.hp,state.player.maxHp);
});

test('decisão de Aroer avança para a Helíaca e registra reputação',()=>{
  const engine=newEngine();engine.state.pendingDecision=true;
  assert.equal(engine.makeDecision('shelter'),true);
  assert.equal(engine.state.regionId,'heliaca');
  assert.equal(engine.state.reputation.aroer,2);
  assert.ok(engine.state.alliances.includes('aroer_common'));
});

test('missão secundária exige evidências e aplica escolha e recompensa',()=>{
  const engine=newEngine();assert.equal(engine.acceptQuest('ar1'),true);
  engine.collectObjective('ar1');engine.collectObjective('ar1');
  assert.equal(engine.state.questProgress.ar1.ready,false);
  engine.collectObjective('ar1');assert.equal(engine.state.questProgress.ar1.ready,true);
  assert.equal(engine.resolveQuest('ar1','share'),true);
  assert.ok(engine.state.completedQuests.includes('ar1'));
  assert.ok(engine.state.alliances.includes('aroer_common'));
  assert.ok(engine.player.gold>45);
});

test('inventário, poção e equipamento funcionam',()=>{
  const engine=newEngine();engine.player.hp=35;engine.addItem('potion',1);
  assert.equal(engine.usePotion(),true);assert.equal(engine.player.hp,80);
  engine.addItem('royal_sword',1);assert.equal(engine.equip('royal_sword'),true);
  assert.equal(engine.player.weapon,'royal_sword');assert.equal(engine.player.weaponName,'Espada Real');
  assert.ok(engine.player.damage>12);
});

test('habilidades consomem pontos e ajustam atributos',()=>{
  const engine=newEngine();engine.player.skillPoints=3;
  const maxHp=engine.player.maxHp;
  assert.equal(engine.unlockSkill('fortitude'),true);
  assert.equal(engine.player.maxHp,maxHp+25);
  assert.ok(engine.player.skills.includes('fortitude'));
  assert.equal(engine.player.skillPoints,2);
  assert.equal(engine.unlockSkill('fortitude'),false);
});

test('o teste de Quíron é obrigatório antes das dungeons helíacas',()=>{
  const engine=newEngine();engine.state.regionIndex=1;engine.state.regionId='heliaca';
  assert.equal(engine.startDungeon('medusa'),false);
  assert.equal(engine.startQuironTrial(),true);
  assert.equal(engine.state.boss.id,'quiron_trial');
  oneHit(engine);
  assert.equal(engine.state.storyFlags.quironTrial,true);
  assert.equal(engine.state.boss,null);
  assert.equal(engine.player.weaponName,'Espada de Quíron');
  assert.equal(engine.player.defense,3);
});

test('as três dungeons helíacas são independentes e exigem os três troféus',()=>{
  const engine=newEngine();engine.state.regionIndex=1;engine.state.regionId='heliaca';engine.state.storyFlags.quironTrial=true;
  for(const id of ['medusa','cerberus','minotaur']) {
    assert.equal(engine.startDungeon(id),true);
    engine.state.enemies=[];engine.spawnDungeonBoss();
    assert.equal(engine.state.boss.id,id);oneHit(engine);
    assert.ok(engine.state.bossesDefeated.includes(id));
  }
  assert.equal(engine.state.pendingDecision,true);
  assert.ok(engine.state.trophies.includes('Medusa'));
  assert.ok(engine.state.trophies.includes('Cérbero'));
  assert.ok(engine.state.trophies.includes('Minotauro'));
});

test('chefes avançam de fase e derrota libera decisão regional',()=>{
  const engine=newEngine();engine.state.regionIndex=2;engine.state.regionId='egypt';
  engine.startDungeon();engine.state.enemies=[];engine.spawnDungeonBoss();
  const boss=engine.state.boss;boss.hp=boss.maxHp*.55;engine.updateBoss(.01);
  assert.equal(boss.phase,2);oneHit(engine);
  assert.equal(engine.state.pendingDecision,true);
});

test('a rota vampírica registra aceitação e corrupção',()=>{
  const engine=newEngine();engine.state.regionIndex=7;engine.state.regionId='vampiric';engine.state.pendingDecision=true;
  engine.makeDecision('accept');
  assert.equal(engine.state.vampirePath,'accept');assert.ok(engine.state.corruption>0);
  assert.ok(engine.player.inventory.vampire_essence);
});

test('as três condições de final funcionam',()=>{
  for(const ending of ['heroic','dark','neutral']) {
    const engine=newEngine();engine.state.regionIndex=8;engine.state.regionId='return';engine.state.pendingDecision=true;
    engine.makeDecision(ending);
    assert.equal(engine.state.ending.id,ending);
    assert.ok(engine.state.ending.title.includes(ending==='heroic'?'Heroico':ending==='dark'?'Sombrio':'Neutro'));
  }
});

test('save e load preservam região, vida, inventário e alianças',()=>{
  const map=new Map();
  const storage={getItem:key=>map.get(key)||null,setItem:(key,value)=>map.set(key,value)};
  const previous=globalThis.localStorage;globalThis.localStorage=storage;
  try {
    const engine=newEngine('Aurel');engine.player.hp=61;engine.player.gold=123;
    engine.state.regionIndex=3;engine.state.regionId='nordic';engine.state.alliances.push('nordic_united');
    engine.save();const data=GameEngine.readSave(storage);const loaded=new GameEngine(data);
    assert.equal(loaded.player.name,'Aurel');assert.equal(loaded.player.hp,61);
    assert.equal(loaded.player.gold,123);assert.equal(loaded.state.regionId,'nordic');
    assert.ok(loaded.state.alliances.includes('nordic_united'));
  } finally {
    if(previous===undefined)delete globalThis.localStorage;else globalThis.localStorage=previous;
  }
});

test('reputação, alianças e corrupção alteram o estado do mundo',()=>{
  const engine=newEngine();
  engine.applyEffects({rep:{elves:5,creatures:2},alliance:['elves','creature_union'],corruption:12});
  assert.equal(engine.statusFor('elves'),'Aliado');
  assert.equal(engine.statusFor('creatures'),'Respeitado');
  assert.ok(engine.state.alliances.includes('creature_union'));
  assert.equal(engine.state.corruption,12);
});

test('derrota durante uma horda reinicia inimigos sem softlock',()=>{
  const engine=newEngine();engine.startDungeon();assert.ok(engine.state.enemies.length>0);
  engine.state.player.hp=1;engine.damagePlayer(100,{x:0,z:0});
  assert.ok(engine.state.inDungeon);assert.ok(engine.state.enemies.length>0);
  assert.equal(engine.player.hp,engine.player.maxHp);
});


test('os 28 assentamentos podem ser visitados dentro de suas regiões',()=>{
  const engine=newEngine();
  const totals=REGIONS.slice(0,8).reduce((sum,region)=>sum+region.settlements.length,0);
  assert.equal(totals,28);
  assert.equal(engine.travelSettlement('Valedouro (Cidade Comercial)'),true);
  assert.equal(engine.state.settlementName,'Valedouro (Cidade Comercial)');
  assert.equal(engine.state.settlementIndex,1);
  assert.equal(engine.travelSettlement('Castelo Noctis (Sede do Lorde Vampiro)'),false);
});


test('a missão das criptas pode revelar o destino de Artur',()=>{
  const engine=newEngine();
  engine.state.regionIndex=8;engine.state.regionId='return';
  engine.state.questProgress.re2={active:true,ready:true,count:2,goalCount:2};
  let received='';
  engine.on('dialog',payload=>{received=payload.lines.map(line=>line.text).join(' ')});
  assert.equal(engine.resolveQuest('re2','remember'),true);
  assert.equal(engine.state.storyFlags.arturTruth,true);
  assert.match(received,/capturado/);
  assert.match(received,/executado/);
});

test('um save feito durante a pausa é retomado em estado ativo',()=>{
  const map=new Map();
  const storage={getItem:key=>map.get(key)||null,setItem:(key,value)=>map.set(key,value)};
  const previous=globalThis.localStorage;globalThis.localStorage=storage;
  try {
    const engine=newEngine();engine.pause();engine.save();
    const data=GameEngine.readSave(storage);
    assert.equal(data.paused,false);
    const restored=new GameEngine(data);
    assert.equal(restored.state.paused,false);
  } finally {
    if(previous===undefined)delete globalThis.localStorage;else globalThis.localStorage=previous;
  }
});


test('colisões impedem atravessar obstáculos e preservam movimento por eixo livre',()=>{
  const engine=newEngine();
  engine.state.regionId='heliaca';engine.state.regionIndex=1;
  engine.state.inDungeon=true;engine.state.dungeonBossId='minotaur';
  assert.equal(engine.isBlockedPosition(10,-8,.5),true);
  assert.equal(engine.isBlockedPosition(0,-8,.5),false);
  engine.player.x=8.4;engine.player.z=-6.7;engine.player.speed=7.5;
  engine.tick(.05,{movement:{x:1,z:-1}});
  assert.ok(engine.player.x>8.4,'deve deslizar pelo eixo livre');
  assert.equal(engine.player.z,-6.7,'não deve atravessar a parede');
});


test('todos os seletores usados pela interface existem no HTML',()=>{
  const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const ui=fs.readFileSync(new URL('../src/ui.js',import.meta.url),'utf8');
  const main=fs.readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
  const ids=new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match=>match[1]));
  const missing=new Set();
  for(const source of [ui,main]) {
    for(const match of source.matchAll(/\$\(['"]#([A-Za-z0-9_-]+)['"]\)/g)) if(!ids.has(match[1]))missing.add(match[1]);
    for(const match of source.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)) if(!ids.has(match[1]))missing.add(match[1]);
  }
  assert.deepEqual([...missing],[]);
});


test('reputação permite comprar com o preço já descontado',()=>{
  const engine=newEngine();
  engine.state.reputation.aroer=3;
  engine.player.gold=16;
  assert.equal(engine.buy('potion'),true);
  assert.equal(engine.player.gold,0);
  assert.equal(engine.player.inventory.potion,4);
});


test('golpe respeita direção, alcance e tempo de execução',()=>{
  const engine=newEngine();
  engine.state.enemies=[{id:'alvo',name:'Alvo',x:0,z:-2,hp:40,maxHp:40,damage:1,speed:0,attackTimer:99,telegraph:0,isBoss:false}];
  engine.player.x=0;engine.player.z=0;engine.player.facing=Math.PI;engine.player.stamina=100;
  assert.equal(engine.attack(false),true);
  assert.equal(engine.state.enemies[0].hp,40,'o golpe não deve acertar antes da preparação');
  engine.tick(.05,{});
  assert.equal(engine.state.enemies[0].hp,40,'o golpe ainda está na preparação');
  engine.tick(.05,{});
  assert.ok(engine.state.enemies[0].hp<40,'o golpe deve acertar quando chega à janela ativa');
});

test('ataque não acerta um inimigo que está atrás do jogador',()=>{
  const engine=newEngine();
  engine.state.enemies=[{id:'alvo',name:'Alvo',x:0,z:-2,hp:40,maxHp:40,damage:1,speed:0,attackTimer:99,telegraph:0,isBoss:false}];
  engine.player.x=0;engine.player.z=0;engine.player.facing=0;engine.player.stamina=100;
  engine.attack(false);
  for(let i=0;i<5;i++)engine.tick(.05,{});
  assert.equal(engine.state.enemies[0].hp,40);
});

test('aparada perfeita interrompe o ataque e não causa dano',()=>{
  const engine=newEngine();
  const foe={id:'foe',name:'Guardião',x:0,z:1,hp:50,maxHp:50,damage:18,telegraph:.1,attackAngle:0,staggerTimer:0,attackTimer:0,isBoss:false};
  engine.state.enemies=[foe];
  engine.player.x=0;engine.player.z=0;engine.player.facing=0;engine.player.blocking=true;engine.player.blockTimer=.08;
  const hp=engine.player.hp;
  assert.equal(engine.damagePlayer(18,foe),0);
  assert.equal(engine.player.hp,hp);
  assert.ok(foe.staggerTimer>0);
  assert.equal(foe.telegraph,0);
});

test('a defesa só protege o lado para o qual o jogador está virado',()=>{
  const engine=newEngine();
  const foe={x:0,z:-1,attackAngle:Math.PI};
  engine.player.x=0;engine.player.z=0;engine.player.facing=0;engine.player.blocking=true;engine.player.blockTimer=.5;
  const hp=engine.player.hp;
  engine.damagePlayer(20,foe);
  assert.equal(engine.player.hp,hp-20,'um golpe vindo de trás ignora a guarda');
});

test('esquiva consome estamina e concede uma janela curta de invulnerabilidade',()=>{
  const engine=newEngine();
  engine.player.x=0;engine.player.z=0;engine.player.stamina=100;
  assert.equal(engine.dodge(1,0),true);
  assert.equal(engine.player.stamina,80);
  assert.ok(engine.player.invulnerable>=.34);
  assert.ok(engine.player.dodgeTimer>0);
  const x=engine.player.x;
  engine.tick(.05,{});
  assert.ok(engine.player.x>x,'a esquiva desloca o personagem durante a animação');
});
