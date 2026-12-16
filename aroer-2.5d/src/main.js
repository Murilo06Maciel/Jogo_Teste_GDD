import { GameEngine } from './core.js';
import { WorldRenderer } from './world.js';
import { GameUI } from './ui.js';
import { MUSIC_MOODS } from './content.js';

class AudioDirector {
  constructor() {this.context=null;this.master=null;this.region='';this.timer=0;this.beat=0;this.enabled=true;}
  activate() {
    if(!this.context) {
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!Context)return;
      this.context=new Context();this.master=this.context.createGain();this.master.gain.value=.08;this.master.connect(this.context.destination);
    }
    if(this.context.state==='suspended')this.context.resume();
  }
  setMuted(value) {const next=!value;if(this.enabled===next)return;this.enabled=next;if(this.master)this.master.gain.setTargetAtTime(next?0.08:0,this.context.currentTime,.12);}
  note(frequency,duration,volume,wave='sine',delay=0) {
    if(!this.context||!this.master||!this.enabled)return;
    const now=this.context.currentTime+delay;
    const oscillator=this.context.createOscillator(),gain=this.context.createGain(),filter=this.context.createBiquadFilter();
    oscillator.type=wave;oscillator.frequency.setValueAtTime(frequency,now);
    filter.type='lowpass';filter.frequency.setValueAtTime(wave==='sawtooth'?480:1200,now);
    gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(volume,now+.12);
    gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
    oscillator.connect(filter);filter.connect(gain);gain.connect(this.master);
    oscillator.start(now);oscillator.stop(now+duration+.03);
  }
  update(dt,state) {
    if(!this.context||!this.enabled||state.muted)return;
    const mood=MUSIC_MOODS[state.regionId]||MUSIC_MOODS.aroer;
    if(this.region!==state.regionId){this.region=state.regionId;this.timer=0;}
    this.timer-=dt;
    if(this.timer<=0) {
      const notes=mood.notes;
      const bass=notes[this.beat%notes.length];
      const night=state.dayTime>.72||state.dayTime<.2;
      this.note(bass,1.5,.018,mood.wave);
      this.note(bass*(this.beat%3===0?2:1.5),.85,.012,'sine',.08);
      if(this.beat%4===0)this.note(bass*.5,2,.022,'triangle',.02);
      if(state.inDungeon||night)this.note(bass*2.01,.34,.007,'sine',.22);
      this.beat++;this.timer=Math.max(.48,mood.pulse*1.65);
    }
  }
}

const engine=new GameEngine();
const world=new WorldRenderer(document.getElementById('world-root'));
const ui=new GameUI(engine,world);
const audio=new AudioDirector();
const held=new Set(),pressed=new Set();
let previous=performance.now(),hudTimer=0,markerTimer=0,nearestMarker=null;
const shell=document.getElementById('game-shell');
const prompt=document.getElementById('interaction-prompt');
const label=document.getElementById('interaction-label');
const markerDistance=2.45;

function keyName(event) {
  if(event.code==='Space')return 'space';
  if(event.code==='ShiftLeft'||event.code==='ShiftRight')return 'shift';
  return event.key.toLowerCase();
}
window.addEventListener('keydown',event=>{
  if(event.target&&['INPUT','TEXTAREA'].includes(event.target.tagName))return;
  const key=keyName(event);
  if(['space','arrowup','arrowdown','arrowleft','arrowright'].includes(key))event.preventDefault();
  if(!held.has(key))pressed.add(key);
  held.add(key);
  if(key==='escape') {
    if(!document.getElementById('panel-overlay').classList.contains('hidden'))ui.closePanel();
    else if(!document.getElementById('dialog-overlay').classList.contains('hidden'))ui.closeDialog();
    else if(!document.getElementById('game-shell').classList.contains('hidden'))ui.openPanel('menu');
  }
  if(key==='i')ui.openPanel('inventory');
  if(key==='j')ui.openPanel('journal');
  if(key==='m')ui.openPanel('map');
  if(key==='tab') {event.preventDefault();ui.openPanel('quests');}
  if(key==='p'&&!ui.activePanel&&!ui.dialog) {
    try {engine.save();ui.toast('Jogo salvo.','success');} catch {ui.toast('Falha ao salvar.','warning');}
  }
});
window.addEventListener('keyup',event=>held.delete(keyName(event)));
window.addEventListener('blur',()=>{held.clear();pressed.clear();});

const canvas=world.renderer.domElement;
canvas.addEventListener('pointerdown',event=>{
  if(event.button===0){pressed.add('mouse-left');audio.activate();}
  if(event.button===2){held.add('block');}
});
window.addEventListener('pointerup',event=>{
  if(event.button===0)held.delete('mouse-left');
  if(event.button===2)held.delete('block');
});
canvas.addEventListener('contextmenu',event=>event.preventDefault());

document.querySelectorAll('[data-gamekey]').forEach(button=>{
  const key=button.dataset.gamekey;
  button.addEventListener('pointerdown',event=>{
    event.preventDefault();audio.activate();
    if(key==='block')held.add('block');else pressed.add(key);
  });
  button.addEventListener('pointerup',event=>{event.preventDefault();if(key==='block')held.delete('block');});
  button.addEventListener('pointerleave',()=>{if(key==='block')held.delete('block');});
  button.addEventListener('pointercancel',()=>{if(key==='block')held.delete('block');});
});

function updateNearestMarker(state) {
  if(state.inDungeon && state.dungeonStage==='boss' && state.boss) {
    nearestMarker=null;prompt.classList.add('hidden');return;
  }
  const markers=world.getInteractiveMarkers(state);
  let best=null,bestDistance=markerDistance;
  for(const marker of markers) {
    const d=Math.hypot(state.player.x-marker.x,state.player.z-marker.z);
    if(d<bestDistance){best=marker;bestDistance=d;}
  }
  nearestMarker=best;
  if(best) {
    label.textContent=best.label;prompt.classList.remove('hidden');
  } else prompt.classList.add('hidden');
}
function interactWithMarker() {
  if(!nearestMarker) {ui.toast('Não há nada próximo para interagir.','info');return;}
  const marker=nearestMarker;
  if(marker.type==='portal') {
    if(engine.state.regionId==='heliaca')ui.openPanel('dungeon');
    else ui.openPanel('dungeon');
  } else if(marker.type==='exit') {
    engine.interact('exit');
  } else if(marker.type==='objective') {
    engine.collectObjective(marker.questId);
  } else if(marker.type==='npc') {
    engine.interact(marker.id);
  } else {
    engine.interact(marker.id);
  }
  nearestMarker=null;prompt.classList.add('hidden');
}
function currentInput() {
  return {
    movement:{
      x:(held.has('d')||held.has('arrowright')?1:0)-(held.has('a')||held.has('arrowleft')?1:0),
      z:(held.has('s')||held.has('arrowdown')?1:0)-(held.has('w')||held.has('arrowup')?1:0)
    },
    block:held.has('k')||held.has('block'),
    light:pressed.has('mouse-left')||pressed.has('light')||pressed.has('l'),
    heavy:pressed.has('shift')||pressed.has('heavy'),
    dodge:pressed.has('space')||pressed.has('dodge'),
    potion:pressed.has('q')||pressed.has('potion'),
    special:pressed.has('f')||pressed.has('special')
  };
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt=Math.min(.04,Math.max(0,(now-previous)/1000));previous=now;
  if(shell.classList.contains('hidden'))return;
  if(world.renderer.domElement.clientWidth!==shell.clientWidth||world.renderer.domElement.clientHeight!==shell.clientHeight)world.resize();
  const state=engine.state;
  if(ui.dialog&&(pressed.has('e')||pressed.has('enter')||pressed.has('space')))ui.nextDialog();
  const blocked=ui.activePanel||ui.dialog||state.paused;
  if(!blocked) {
    const input=currentInput();
    engine.tick(dt,input);
    if(pressed.has('e')||pressed.has('enter'))interactWithMarker();
  }
  world.update(engine.state,dt);
  hudTimer+=dt;markerTimer+=dt;
  if(hudTimer>.12){ui.renderHud(engine.state);hudTimer=0;}
  if(markerTimer>.09){updateNearestMarker(engine.state);markerTimer=0;}
  audio.update(dt,engine.state);
  if(engine.state.muted)audio.setMuted(true);else audio.setMuted(false);
  pressed.clear();
}
requestAnimationFrame(frame);

document.getElementById('name-start').addEventListener('click',()=>audio.activate());
document.getElementById('name-continue').addEventListener('click',()=>audio.activate());
document.addEventListener('visibilitychange',()=>{if(document.hidden){held.clear();pressed.clear();}});
