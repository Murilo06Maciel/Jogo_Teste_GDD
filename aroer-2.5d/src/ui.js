import { REGIONS, SIDE_QUESTS, ITEM_LIBRARY, SKILL_TREES, CHAPTERS } from './content.js';

const $ = selector => document.querySelector(selector);
const escapeHtml = value => String(value??'').replace(/[&<>"']/g, char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const pct=(value,max)=>Math.max(0,Math.min(100,Number(value||0)/Math.max(1,max)*100));

export class GameUI {
  constructor(engine,world) {
    this.engine=engine;this.world=world;this.dialog=null;this.dialogIndex=0;
    this.pendingModal=null;this.activePanel='';this.lastRender=0;
    this.root=$('#ui-root');
    this.bindEvents();this.bindEngine();
    if(this.engine.constructor.readSave()) $('#name-continue').classList.remove('hidden');
  }
  bindEvents() {
    this.root.addEventListener('click',event=>{
      const button=event.target.closest('[data-action]');
      if(!button)return;
      const action=button.dataset.action,id=button.dataset.id,choice=button.dataset.choice;
      this.handleAction(action,id,choice);
    });
    $('#btn-menu').addEventListener('click',()=>this.openPanel('menu'));
    $('#btn-map').addEventListener('click',()=>this.openPanel('map'));
    $('#btn-quests').addEventListener('click',()=>this.openPanel('quests'));
    $('#btn-inventory').addEventListener('click',()=>this.openPanel('inventory'));
    $('#btn-skills').addEventListener('click',()=>this.openPanel('skills'));
    $('#btn-diplomacy').addEventListener('click',()=>this.openPanel('diplomacy'));
    $('#btn-journal').addEventListener('click',()=>this.openPanel('journal'));
    $('#dialog-next').addEventListener('click',()=>this.nextDialog());
    $('#dialog-close').addEventListener('click',()=>this.closeDialog());
    $('#panel-close').addEventListener('click',()=>this.closePanel());
    $('#name-start').addEventListener('click',()=>this.startGame());
    $('#name-continue').addEventListener('click',()=>this.continueGame());
    $('#name-input').addEventListener('keydown',event=>{if(event.key==='Enter')this.startGame();});
    $('#ending-restart').addEventListener('click',()=>location.reload());
  }
  bindEngine() {
    this.engine.on('dialog',payload=>this.openDialog(payload));
    this.engine.on('notification',payload=>this.toast(payload.message,payload.tone));
    this.engine.on('decision-ready',payload=>this.queueModal({type:'decision',decision:payload.decision}));
    this.engine.on('ending-ready',payload=>this.queueModal({type:'ending-choice',options:payload.options}));
    this.engine.on('ending',payload=>this.showEnding(payload.ending));
    this.engine.on('merchant',()=>this.openPanel('merchant'));
    this.engine.on('questboard',()=>this.openPanel('quests'));
    this.engine.on('skills',()=>this.openPanel('skills'));
    this.engine.on('quest-detail',payload=>this.openPanel('quests',payload.quest.id));
    this.engine.on('quest-completed',()=>this.renderPanel());
    this.engine.on('pause',payload=>payload.paused?this.openPanel('pause'):this.closePanel());
    this.engine.on('effect',effect=>this.world.addEffect(effect));
    this.engine.on('corruption',()=>this.renderHud(this.engine.state));
    this.engine.on('state',()=>this.render(this.engine.state));
    this.engine.on('world',()=>this.render(this.engine.state));
  }
  startGame() {
    const name=$('#name-input').value.trim()||'Viajante';
    $('#name-screen').classList.add('hidden');
    this.engine.newGame(name);
    $('#game-shell').classList.remove('hidden');
    this.render(this.engine.state);
    this.openDialog({lines:this.engine.state.dialogHistory.length?[]:[],tag:'intro'});
  }
  continueGame() {
    const saved=this.engine.constructor.readSave();
    if(!saved){this.toast('Nenhum salvamento encontrado.','warning');return;}
    this.engine.state=this.engine.validateState(saved);
    $('#name-screen').classList.add('hidden');$('#game-shell').classList.remove('hidden');
    this.render(this.engine.state);
    this.openDialog({lines:[{speaker:'Narrador',text:'A jornada foi retomada do último ponto salvo.'}],tag:'load'});
  }
  handleAction(action,id,choice) {
    const e=this.engine;
    if(action==='panel')this.openPanel(id);
    if(action==='travel-settlement') {this.engine.travelSettlement(id);this.renderPanel();this.render(this.engine.state);}
    if(action==='close')this.closePanel();
    if(action==='quest-accept'){e.acceptQuest(id);this.renderPanel();}
    if(action==='quest-complete'){e.resolveQuest(id,choice);this.renderPanel();}
    if(action==='use-potion'){e.usePotion();this.renderPanel();}
    if(action==='equip'){e.equip(id);this.renderPanel();}
    if(action==='buy'){e.buy(id);this.renderPanel();}
    if(action==='unlock-skill'){e.unlockSkill(id);this.renderPanel();}
    if(action==='decision'){e.makeDecision(id);this.closePanel();this.render(e.state);}
    if(action==='collect-objective'){e.collectObjective(id);this.renderPanel();}
    if(action==='save'){try{e.save();this.toast('Jogo salvo neste navegador.','success');}catch(error){this.toast('Não foi possível salvar: '+error.message,'warning');}}
    if(action==='load'){this.continueGame();}
    if(action==='pause'){e.pause();}
    if(action==='resume'){e.resume();this.closePanel();}
    if(action==='mute'){e.state.muted=!e.state.muted;this.toast(e.state.muted?'Áudio desativado.':'Áudio ativado.');this.renderPanel();}
    if(action==='start-quiron'){e.startQuironTrial();this.closePanel();}
    if(action==='start-dungeon'){e.startDungeon(id||null);this.closePanel();}
    if(action==='portal-exit'){e.interact('portal');this.closePanel();}
    if(action==='menu'){this.openPanel('menu');}
  }
  openDialog(payload) {
    if(!payload||!payload.lines?.length)return;
    this.dialog={...payload};this.dialogIndex=0;
    this.renderDialogLine();
    $('#dialog-overlay').classList.remove('hidden');
  }
  renderDialogLine() {
    if(!this.dialog)return;
    const line=this.dialog.lines[this.dialogIndex];
    if(!line)return;
    $('#dialog-speaker').textContent=line.speaker||'Narrador';
    $('#dialog-text').textContent=line.text||'';
    $('#dialog-count').textContent=(this.dialogIndex+1)+' / '+this.dialog.lines.length;
    $('#dialog-next').textContent=this.dialogIndex===this.dialog.lines.length-1?'Continuar':'Próximo';
  }
  nextDialog() {
    if(!this.dialog)return;
    this.dialogIndex++;
    if(this.dialogIndex>=this.dialog.lines.length){this.closeDialog();return;}
    this.renderDialogLine();
  }
  closeDialog() {
    this.dialog=null;$('#dialog-overlay').classList.add('hidden');
    if(this.pendingModal){const modal=this.pendingModal;this.pendingModal=null;this.showDecision(modal);}
  }
  queueModal(modal) {
    if(this.dialog){this.pendingModal=modal;return;}
    this.showDecision(modal);
  }
  showDecision(modal) {
    this.activePanel='decision';
    const isEnding=modal.type==='ending-choice';
    const title=isEnding?'O Trono de Aroer':modal.decision?.title||'Uma decisão para a região';
    const description=isEnding?'Theron caiu. O poder que resta agora está em suas mãos.':'A região foi libertada do domínio imediato da ameaça. O que você fará com o futuro dela?';
    const options=isEnding?modal.options:(modal.decision?.options||[]);
    $('#panel-title').textContent=title;
    $('#panel-subtitle').textContent=description;
    $('#panel-content').innerHTML=options.map(option=>'<article class="choice-card"><h3>'+escapeHtml(option.label)+'</h3><p>'+escapeHtml(option.desc||'Sua escolha terá consequências.')+'</p><button class="primary" data-action="decision" data-id="'+escapeHtml(option.id)+'">'+(isEnding?'Escolher este final':'Confirmar decisão')+'</button></article>').join('');
    $('#panel-overlay').classList.remove('hidden');this.activePanel='decision';
  }
  openPanel(name,focusId=null) {
    this.activePanel=name;
    if((name==='menu'||name==='pause')&&!this.engine.state.paused)this.engine.pause();
    this.renderPanel(focusId);
    $('#panel-overlay').classList.remove('hidden');
  }
  closePanel() {
    if(this.activePanel==='decision'&&this.engine.state.pendingDecision){this.toast('Escolha uma opção para continuar a jornada.','warning');return;}
    this.activePanel='';$('#panel-overlay').classList.add('hidden');
    if(this.engine.state.paused)this.engine.resume();
  }
  renderPanel(focusId=null) {
    const s=this.engine.state,p=s.player,r=this.engine.region;
    const titleMap={menu:'Pausa',map:'Mapa do Continente',quests:'Missões',journal:'Diário de Jornada',inventory:'Inventário',skills:'Habilidades',diplomacy:'Diplomacia e Reputação',merchant:'Comerciante',pause:'Pausado',dungeon:'Dungeons da região'};
    $('#panel-title').textContent=titleMap[this.activePanel]||'AROER';
    $('#panel-subtitle').textContent=r.name+' · '+(r.chapter||'Jornada');
    let html='';
    if(this.activePanel==='dungeon') {
      if(s.regionId==='heliaca') {
        const bosses=r.bosses||[];
        html='<p class="panel-lead">Quíron exige seu teste de disciplina antes das provas. Cada guardião ocupa uma dungeon própria.</p>';
        if(!s.storyFlags.quironTrial) html+='<article class="quest-card"><h3>Teste de Quíron</h3><p>Um duelo de treinamento. Vença para receber a espada e a armadura que marcam o início de sua jornada.</p><button class="primary" data-action="start-quiron">Iniciar teste</button></article>';
        html+=bosses.map(b=>'<article class="quest-card"><h3>'+escapeHtml(b.name)+'</h3><p>'+escapeHtml(b.arena)+' · '+escapeHtml(b.title)+'</p><span class="status">'+(s.bossesDefeated.includes(b.id)?'Prova concluída':'Disponível')+'</span>'+(s.bossesDefeated.includes(b.id)?'':'<button data-action="start-dungeon" data-id="'+b.id+'">Entrar na dungeon</button>')+'</article>').join('');
      } else {
        html='<p class="panel-lead">Entre na dungeon desta região. Derrote as criaturas que guardam o caminho e alcance o chefe.</p><article class="quest-card"><h3>'+escapeHtml(r.dungeon)+'</h3><p>'+escapeHtml(r.mainBoss?.title||'Confronto principal')+'</p><button class="primary" data-action="start-dungeon">Entrar na dungeon</button></article>';
      }
    }
    if(this.activePanel==='menu'||this.activePanel==='pause') {
      html='<div class="menu-grid">'+
        '<button data-action="panel" data-id="map">Mapa do Continente</button>'+
        '<button data-action="panel" data-id="quests">Missões</button>'+
        '<button data-action="panel" data-id="inventory">Inventário</button>'+
        '<button data-action="panel" data-id="skills">Habilidades</button>'+
        '<button data-action="panel" data-id="diplomacy">Diplomacia</button>'+
        '<button data-action="save">Salvar jogo</button>'+
        '<button data-action="load">Carregar salvamento</button>'+
        '<button data-action="mute">'+(s.muted?'Ativar áudio':'Desativar áudio')+'</button>'+
        '<button data-action="resume">Voltar ao jogo</button></div>'+
        '<p class="muted">Salvamentos ficam neste navegador. A versão atual usa o slot aroer_25d_save_v2.</p>';
    }
    if(this.activePanel==='map') {
      html='<p class="panel-lead">A jornada segue uma rota semiaberta. Regiões futuras aparecem no mapa, mas só são liberadas depois das decisões do capítulo atual.</p><div class="region-list">';
      REGIONS.forEach((region,index)=>{
        const unlocked=index<=s.regionIndex,done=!!s.regionStatus[region.id],active=region.id===s.regionId;
        html+='<article class="region-card '+(active?'active':'')+' '+(!unlocked?'locked':'')+'"><div><small>'+escapeHtml(region.chapter)+'</small><h3>'+escapeHtml(region.name)+'</h3><p>'+escapeHtml(region.climate)+'</p><p class="muted">'+escapeHtml(region.settlements.join(' · '))+'</p></div><span class="status">'+(active?'Você está aqui':done?'Concluída':unlocked?'Visitável':'Bloqueada')+'</span></article>';
      });
      html+='</div><h3>Assentamentos desta região</h3><div class="settlement-list">'+r.settlements.map((name,index)=>'<button class="settlement-button '+(s.settlementName===name?'current':'')+'" data-action="travel-settlement" data-id="'+escapeHtml(name)+'" '+(s.inDungeon||s.pendingDecision?'disabled':'')+'><span>'+(index+1)+'. '+escapeHtml(name)+'</span><small>'+(s.settlementName===name?'Você está aqui':'Viajar para cá')+'</small></button>').join('')+'</div><p class="muted">Assentamentos principais desta região. A jornada entre regiões continua vinculada à história.</p>';
    }
    if(this.activePanel==='quests') {
      html='<p class="panel-lead">Missões da região atual. Evidências aparecem como pontos dourados no cenário; aproxime-se e pressione E.</p>';
      for(const quest of SIDE_QUESTS.filter(q=>q.region===s.regionId)) {
        const progress=s.questProgress[quest.id],complete=s.completedQuests.includes(quest.id);
        const status=complete?'Concluída':progress?.ready?'Pronta para entregar':progress?.active?'Em andamento':'Disponível';
        html+='<article class="quest-card"><div class="quest-head"><h3>'+escapeHtml(quest.title)+'</h3><span>'+status+'</span></div><p>'+escapeHtml(quest.desc)+'</p>';
        if(progress?.active)html+='<div class="progress"><i style="width:'+pct(progress.count,progress.goalCount)+'%"></i></div><small>'+progress.count+' / '+progress.goalCount+' evidências</small>';
        if(complete)html+='<p class="success-text">Recompensa recebida: '+escapeHtml(quest.reward.item||'experiência e moedas')+'</p>';
        else if(progress?.ready)html+='<p class="success-text">Objetivo concluído. Escolha como resolver esta situação:</p>'+quest.choices.map(option=>'<div class="choice-inline"><p><b>'+escapeHtml(option.label)+'</b><br><small>'+escapeHtml(option.effects?.alliance?.join(', ')||'Consequência regional')+'</small></p><button data-action="quest-complete" data-id="'+quest.id+'" data-choice="'+option.id+'">Escolher</button></div>').join('');
        else if(progress?.active)html+='<p class="muted">Continue explorando e procurando os marcadores de evidência.</p>';
        else html+='<button class="primary" data-action="quest-accept" data-id="'+quest.id+'">Aceitar missão</button>';
        html+='</article>';
      }
      if(!SIDE_QUESTS.some(q=>q.region===s.regionId))html+='<p>Não há missões secundárias nesta região neste capítulo.</p>';
    }
    if(this.activePanel==='journal') {
      html='<div class="stat-grid"><div><small>Capítulo</small><b>'+escapeHtml(CHAPTERS[s.chapter]||'Jornada')+'</b></div><div><small>Provas de chefes</small><b>'+s.trophies.length+'</b></div><div><small>Pistas da Ordem</small><b>'+s.clues.length+'</b></div><div><small>Missões concluídas</small><b>'+s.completedQuests.length+'</b></div></div>';
      html+='<h3>Missões ativas</h3>';
      const active=SIDE_QUESTS.filter(q=>s.questProgress[q.id]?.active||s.questProgress[q.id]?.ready);
      html+=active.length?active.map(q=>'<p>• '+escapeHtml(q.title)+' — '+(s.questProgress[q.id].ready?'Objetivo concluído':s.questProgress[q.id].count+'/'+s.questProgress[q.id].goalCount)+'</p>').join(''):'<p class="muted">Nenhuma missão ativa.</p>';
      html+='<h3>Descobertas</h3>'+s.clues.map(c=>'<blockquote>'+escapeHtml(c.text)+'</blockquote>').join('');
    }
    if(this.activePanel==='inventory') {
      html='<div class="inventory-top"><span>Moedas: <b>'+p.gold+'</b></span><span>Arma: <b>'+escapeHtml(p.weaponName)+'</b></span><span>Defesa: <b>'+p.defense+'</b></span></div><div class="inventory-grid">';
      for(const [id,qty] of Object.entries(p.inventory)) {
        if(qty<=0)continue;
        const item=ITEM_LIBRARY.find(it=>it.id===id);
        html+='<article class="item-card"><h3>'+escapeHtml(item?.name||id.replaceAll('_',' '))+'</h3><small>Quantidade: '+qty+'</small><p>'+escapeHtml(item?.description||'Objeto de missão ou material especial.')+'</p>';
        if(item?.type==='consumable')html+='<button data-action="use-potion">Usar</button>';
        if(item?.type==='weapon'||item?.type==='armor')html+='<button data-action="equip" data-id="'+id+'">Equipar</button>';
        html+='</article>';
      }
      html+='</div>';
      if(!Object.values(p.inventory).some(value=>value>0))html+='<p class="muted">Seu inventário está vazio.</p>';
    }
    if(this.activePanel==='skills') {
      html='<p class="inventory-top">Pontos disponíveis: <b>'+p.skillPoints+'</b> · Poder sombrio cresce junto com a corrupção.</p>';
      for(const [tree,skills] of Object.entries(SKILL_TREES)) {
        html+='<section class="skill-tree"><h3>'+({swordsman:'Espadachim',warrior:'Guerreiro',agile:'Ágil',shadow:'Poder Sombrio'}[tree])+'</h3><div class="skill-list">';
        html+=skills.map(skill=>'<article class="skill-card"><b>'+escapeHtml(skill.name)+'</b><p>'+escapeHtml(skill.description)+'</p><button '+(p.skills.includes(skill.id)?'disabled':'')+' data-action="unlock-skill" data-id="'+skill.id+'">'+(p.skills.includes(skill.id)?'Aprendida':'Desbloquear · '+skill.cost+' pts')+'</button></article>').join('');
        html+='</div></section>';
      }
      if(s.regionId==='heliaca'&&!s.storyFlags.quironTrial)html+='<article class="quest-card"><h3>O julgamento de Quíron</h3><p>Quíron quer testar sua disciplina em um duelo de treinamento. Não é uma luta até a morte.</p><button class="primary" data-action="start-quiron">Iniciar teste de Quíron</button></article>';
    }
    if(this.activePanel==='diplomacy') {
      html='<p class="panel-lead">Reputação altera preços, diálogos, missões e o apoio que chega a Aroer.</p><div class="stat-grid"><div><small>Reputação atual</small><b>'+this.engine.repStatus+'</b></div><div><small>Alianças registradas</small><b>'+s.alliances.length+'</b></div><div><small>Corrupção</small><b>'+s.corruption+'%</b></div><div><small>Rota vampírica</small><b>'+escapeHtml(s.vampirePath)+'</b></div></div><div class="rep-list">';
      Object.entries(s.reputation).filter(([key,value])=>value!==0).forEach(([key,value])=>html+='<div><span>'+escapeHtml(key.replaceAll('_',' '))+'</span><b>'+value+'</b><small>'+this.engine.statusFor(key)+'</small></div>');
      html+='</div><h3>Alianças</h3><p>'+ (s.alliances.length?s.alliances.map(escapeHtml).join(' · '):'Nenhuma aliança firmada até o momento.')+'</p><h3>Estado regional</h3>';
      html+=REGIONS.filter(region=>s.regionStatus[region.id]).map(region=>'<p><b>'+escapeHtml(region.name)+':</b> '+escapeHtml(s.regionStatus[region.id])+'</p>').join('');
    }
    if(this.activePanel==='merchant') {
      html='<p class="panel-lead">Seu prestígio pode reduzir os preços. Ouro disponível: '+p.gold+'</p><div class="inventory-grid">';
      const items=ITEM_LIBRARY.filter(item=>['potion','royal_sword','heavy_blade','light_armor','guardian_armor','night_cloak'].includes(item.id));
      html+=items.map(item=>'<article class="item-card"><h3>'+escapeHtml(item.name)+'</h3><p>'+escapeHtml(item.description)+'</p><small>'+item.value+' moedas</small><button data-action="buy" data-id="'+item.id+'">Comprar</button></article>').join('');
      html+='</div>';
    }
    $('#panel-content').innerHTML=html;
  }
  renderHud(state) {
    const p=state.player,region=this.engine.region;
    $('#hero-name').textContent=p.name;
    $('#region-name').textContent=region.name;
    $('#chapter-name').textContent=region.chapter+' · '+(state.settlementName||region.settlements[0]);
    $('#hp-bar').style.width=pct(p.hp,p.maxHp)+'%';$('#hp-value').textContent=Math.ceil(p.hp)+' / '+p.maxHp;
    $('#stamina-bar').style.width=pct(p.stamina,p.maxStamina)+'%';$('#stamina-value').textContent=Math.floor(p.stamina);
    $('#xp-bar').style.width=pct(p.xp,p.nextXp)+'%';$('#xp-value').textContent='Nível '+p.level;
    $('#corruption-bar').style.width=state.corruption+'%';$('#corruption-value').textContent=state.corruption+'%';
    $('#gold-value').textContent=p.gold+' moedas';
    $('#rep-value').textContent=this.engine.repStatus;
    const day=state.dayTime;
    $('#time-value').textContent=day<.28?'Madrugada':day<.53?'Dia':day<.72?'Entardecer':'Noite';
    const quest=SIDE_QUESTS.find(q=>state.questProgress[q.id]?.active||state.questProgress[q.id]?.ready);
    $('#objective-title').textContent=state.boss?'Confronto: '+state.boss.name:quest?quest.title:(state.inDungeon?'Dungeon: '+region.dungeon:'Objetivo principal');
    $('#objective-text').textContent=state.boss?(state.boss.telegraph>0?'O golpe está sendo preparado. Apare a investida com RMB/K ou saia do arco com Espaço.':'Mantenha a guarda voltada ao inimigo e ataque durante a recuperação.'):quest?(state.questProgress[quest.id].ready?'Volte para decidir como resolver a missão.':'Evidências: '+state.questProgress[quest.id].count+'/'+state.questProgress[quest.id].goalCount):state.pendingDecision?'Converse com o conselho e defina o futuro da região.':state.inDungeon?'Derrote os inimigos e alcance a câmara do guardião.':'Explore o assentamento, aceite missões e procure a entrada da dungeon.';
    const boss=state.boss;
    $('#boss-hud').classList.toggle('hidden',!boss);
    if(boss) {
      $('#boss-name').textContent=boss.name;
      $('#boss-bar').style.width=pct(boss.hp,boss.maxHp)+'%';
      $('#boss-value').textContent=Math.ceil(boss.hp)+' / '+boss.maxHp;
      $('#boss-posture-bar').style.width=Math.min(100,boss.posture||0)+'%';
    } else $('#boss-posture-bar').style.width='0%';
    $('#boss-hud').classList.toggle('phase-two',!!(boss&&boss.phase>1));
    $('#boss-hud').classList.toggle('telegraph',!!(boss&&boss.telegraph>0));
    $('#potion-count').textContent=p.inventory.potion||0;
    $('.corruption-card').classList.toggle('hidden',state.corruption<=0);
    $('#journey-status').textContent=(state.regionIndex+1)+' / '+REGIONS.length+' regiões';
  }
  render(state) {
    this.renderHud(state);
    if(this.activePanel)this.renderPanel();
  }
  toast(message,tone='info') {
    const item=document.createElement('div');item.className='toast '+tone;item.textContent=message;
    $('#toast-stack').appendChild(item);
    setTimeout(()=>item.remove(),3600);
  }
  showEnding(ending) {
    $('#ending-title').textContent=ending.title;
    $('#ending-description').textContent=ending.description;
    $('#ending-stats').textContent='Alianças: '+ending.allies+' · Corrupção: '+ending.corruption+'%';
    $('#ending-overlay').classList.remove('hidden');
  }
}
