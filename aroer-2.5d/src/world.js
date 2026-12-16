import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';
import { REGIONS, NPCS, SIDE_QUESTS } from './content.js';

const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

const PALETTES = {
  knight:'#61738a',rogue:'#51434d',mage:'#73527f',harpy:'#89765b',cultist:'#60405c',
  stone:'#8f8d82',spider:'#44343e',beast:'#8b6649',mummy:'#b6a078',giant:'#8eb2c1',
  wolf:'#70787a',skeleton:'#b9b9aa',spirit:'#7b9b9a',elf:'#85a78a',dwarf:'#8e674b',
  goblin:'#77935d',fae:'#b8a5d8',merfolk:'#4f9ca8',troll:'#776b59',vampire:'#70434e',
  pharaoh:'#bda55e',medusa:'#678b57',minotaur:'#876347',druid:'#547c4b',occult:'#784d86',
  hero:'#536d9e',npc:'#a98558',quiron:'#70816c',theron:'#8d315b'
};
const hexColor = value => new THREE.Color(value);
const smooth = t => t*t*(3-2*t);

function spriteSheet(kind='hero', accent='#a3263a', gear='#61738a') {
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=384;
  const c=canvas.getContext('2d');
  const colors={main:PALETTES[kind]||PALETTES.npc,accent:accent,gear:gear};
  for(let row=0;row<4;row++) for(let frame=0;frame<4;frame++) {
    const ox=frame*64,oy=row*96,step=[-2,2,0,1][frame];
    c.save();c.translate(ox,oy);
    c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(32,83,17,5,0,0,Math.PI*2);c.fill();
    c.fillStyle='#29212a';c.fillRect(21+step,65,8,17);c.fillRect(35-step,65,8,17);
    c.fillStyle=colors.main;c.beginPath();c.moveTo(19,40);c.lineTo(45,40);c.lineTo(49,68);c.lineTo(15,68);c.closePath();c.fill();
    c.fillStyle=colors.accent;c.fillRect(20,47,24,5);
    c.fillStyle=colors.gear;c.fillRect(16+step,44,8,18);c.fillRect(40-step,44,8,18);
    c.fillStyle='#d5aa87';c.beginPath();c.arc(32,29,12,0,Math.PI*2);c.fill();
    c.fillStyle=kind==='theron'?'#211626':'#2c2020';c.beginPath();c.arc(32,25,12,Math.PI,0);c.fill();
    c.fillStyle='#201b20';c.fillRect(row===0?28:34,30,3,2);
    if(kind==='hero'||kind==='knight'||kind==='vampire') {
      c.fillStyle=colors.accent;c.beginPath();c.moveTo(18,42);c.lineTo(46,42);c.lineTo(51,82);c.lineTo(12,82);c.closePath();c.fill();
      c.fillStyle='#b99b61';c.fillRect(19,43,26,3);
    }
    if(kind==='medusa'){c.strokeStyle='#587d48';c.lineWidth=3;for(let i=0;i<5;i++){c.beginPath();c.moveTo(25+i*3,20);c.quadraticCurveTo(16+i*8,8,20+i*6,4);c.stroke();}}
    if(kind==='harpy'){c.fillStyle='#6f5945';for(const side of [-1,1]){c.beginPath();c.moveTo(24,43);c.lineTo(4,24+frame*2);c.lineTo(14,55);c.closePath();c.fill();c.beginPath();c.moveTo(40,43);c.lineTo(60,24+frame*2);c.lineTo(50,55);c.closePath();c.fill();}}
    if(kind==='wolf'||kind==='beast'){c.fillStyle=colors.main;c.beginPath();c.moveTo(23,22);c.lineTo(18,7);c.lineTo(30,17);c.fill();c.beginPath();c.moveTo(41,22);c.lineTo(47,7);c.lineTo(35,17);c.fill();c.fillStyle='#d0b99b';c.beginPath();c.ellipse(32,35,7,5,0,0,Math.PI*2);c.fill();}
    if(kind==='spider'){c.strokeStyle='#372b33';c.lineWidth=3;for(let i=0;i<4;i++){const y=40+i*5;c.beginPath();c.moveTo(22,y);c.lineTo(8,y-8);c.lineTo(3,y+1);c.stroke();c.beginPath();c.moveTo(42,y);c.lineTo(56,y-8);c.lineTo(61,y+1);c.stroke();}}
    if(kind==='elf'){c.fillStyle='#d7bd8e';c.beginPath();c.moveTo(21,27);c.lineTo(7,19);c.lineTo(21,35);c.fill();c.beginPath();c.moveTo(43,27);c.lineTo(57,19);c.lineTo(43,35);c.fill();}
    if(kind==='goblin'){c.fillStyle='#66874c';c.beginPath();c.moveTo(20,29);c.lineTo(4,17);c.lineTo(14,39);c.fill();c.beginPath();c.moveTo(44,29);c.lineTo(60,17);c.lineTo(50,39);c.fill();}
    if(kind==='dwarf'){c.fillStyle='#c1a77b';c.beginPath();c.moveTo(23,35);c.quadraticCurveTo(32,57,41,35);c.lineTo(38,48);c.lineTo(26,48);c.closePath();c.fill();}
    if(kind==='fae'){c.fillStyle='rgba(190,220,214,.76)';c.beginPath();c.ellipse(14,40,9,16,-.55,0,Math.PI*2);c.ellipse(50,40,9,16,.55,0,Math.PI*2);c.fill();}
    if(kind==='merfolk'){c.fillStyle='#397f91';c.beginPath();c.moveTo(24,65);c.lineTo(32,84);c.lineTo(40,65);c.lineTo(50,83);c.lineTo(32,78);c.lineTo(14,83);c.closePath();c.fill();}
    if(kind==='mummy'){c.strokeStyle='#dfc99e';c.lineWidth=3;for(let y=44;y<=65;y+=6){c.beginPath();c.moveTo(17,y);c.lineTo(47,y-3);c.stroke();}}
    if(kind==='pharaoh'){c.fillStyle='#c6a347';c.beginPath();c.moveTo(18,20);c.lineTo(23,7);c.lineTo(41,7);c.lineTo(46,20);c.fill();c.fillStyle='#2d5260';c.fillRect(20,22,24,7);}
    if(kind==='minotaur'){c.strokeStyle='#e2d2ae';c.lineWidth=4;c.beginPath();c.moveTo(23,23);c.quadraticCurveTo(12,8,8,18);c.moveTo(41,23);c.quadraticCurveTo(52,8,56,18);c.stroke();}
    if(kind==='vampire'){c.fillStyle='#4d2436';c.beginPath();c.moveTo(18,45);c.lineTo(4,83);c.lineTo(32,71);c.lineTo(60,83);c.lineTo(46,45);c.fill();}
    if(kind==='giant'||kind==='troll'){c.scale(1.17,1.16);c.translate(-4,-7);}
    if(kind==='theron'){c.globalAlpha=.72;c.fillStyle='#a12e65';c.beginPath();c.arc(32,38,25,0,Math.PI*2);c.fill();c.globalAlpha=1;}
    c.restore();
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=THREE.NearestFilter;texture.minFilter=THREE.NearestFilter;
  texture.repeat.set(.25,.25);
  texture.userData.canvas=canvas;
  return texture;
}
function makeMaterial(color,roughness=.9) {return new THREE.MeshStandardMaterial({color,roughness});}
function box(w,h,d,color,group,x,y,z,opts={}) {
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),makeMaterial(color));
  mesh.position.set(x,y+h/2,z);mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.kind=opts.kind||'prop';
  if(opts.rotation)mesh.rotation.y=opts.rotation;
  group.add(mesh);return mesh;
}
function cylinder(radiusTop,radiusBottom,height,color,group,x,y,z,segments=8) {
  const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radiusTop,radiusBottom,height,segments),makeMaterial(color));
  mesh.position.set(x,y+height/2,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;
}
function tree(group,x,z,scale=1,pine=false) {
  cylinder(.18*scale,.25*scale,1.45*scale,0x5b412c,group,x,0,z,7);
  const color=pine?0x2b5842:0x47724a;
  const foliage=new THREE.Mesh(new THREE.ConeGeometry(.95*scale,2.4*scale,7),makeMaterial(color));
  foliage.position.set(x,2.3*scale,z);foliage.castShadow=true;group.add(foliage);
  const top=new THREE.Mesh(new THREE.ConeGeometry(.64*scale,1.75*scale,7),makeMaterial(pine?0x244b3b:0x5c8550));
  top.position.set(x,3.1*scale,z);top.castShadow=true;group.add(top);
}
function rock(group,x,z,scale=1,color=0x77766d) {
  const mesh=new THREE.Mesh(new THREE.DodecahedronGeometry(scale,0),makeMaterial(color));
  mesh.position.set(x,scale*.55,z);mesh.scale.set(1.3,.85,1);mesh.rotation.set(.2,x*.13,z*.12);mesh.castShadow=true;group.add(mesh);
}
function tower(group,x,z,height=5,color=0xb3a58d,roof=0x5f3438) {
  cylinder(.85,.95,height,color,group,x,0,z,10);
  const cone=new THREE.Mesh(new THREE.ConeGeometry(1.35,1.8,8),makeMaterial(roof));
  cone.position.set(x,height+.9,z);cone.castShadow=true;group.add(cone);
  box(.45,1.4,.12,0x25232a,group,x-.1,1,z+.88);
}
function house(group,x,z,color=0xb8aa8a,roof=0x674b3b,scale=1) {
  box(3.2*scale,2.3*scale,2.8*scale,color,group,x,0,z);
  const roofMesh=new THREE.Mesh(new THREE.ConeGeometry(2.55*scale,1.7*scale,4),makeMaterial(roof));
  roofMesh.rotation.y=Math.PI/4;roofMesh.position.set(x,2.7*scale,z);roofMesh.castShadow=true;group.add(roofMesh);
  box(.62*scale,1.35*scale,.1,0x44302a,group,x,0,z+1.43*scale);
}
function column(group,x,z,height=3.2,color=0xe1d7bc) {
  cylinder(.28,.34,height,color,group,x,0,z,10);
  box(.76,.2,.76,color,group,x-.38,height,z-.38);
  box(.76,.2,.76,color,group,x-.38,0,z-.38);
}
function pyramid(group,x,z,size=5,color=0xc6a574) {
  const mesh=new THREE.Mesh(new THREE.ConeGeometry(size, size*1.3,4),makeMaterial(color));
  mesh.rotation.y=Math.PI/4;mesh.position.set(x,size*.63,z);mesh.castShadow=true;group.add(mesh);
}
function gothic(group,x,z,scale=1) {
  box(3*scale,4.5*scale,2.5*scale,0x45414d,group,x,0,z);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(1.9*scale,3.4*scale,4),makeMaterial(0x292631));
  roof.position.set(x,6.2*scale,z);roof.rotation.y=Math.PI/4;group.add(roof);
  for(let i=-1;i<=1;i++)box(.14*scale,1.6*scale,.08,0x9d3158,group,x+i*.85,1.4,z+1.28*scale);
}
function makeGround(region,group,dungeon=false) {
  const colors=region.palette;
  const geo=new THREE.PlaneGeometry(54,40,50,38);geo.rotateX(-Math.PI/2);
  const position=geo.attributes.position;
  const colorAttr=[];
  const base=hexColor(dungeon?0x25252d:colors.ground), alt=hexColor(dungeon?0x38343d:colors.ground2);
  for(let i=0;i<position.count;i++) {
    const x=position.getX(i),z=position.getZ(i);
    const wobble=(Math.sin(x*.8+z*.3)+Math.cos(z*.67-x*.25))*.025;
    position.setY(i,position.getY(i)+wobble);
    const blend=(Math.sin(x*.17)*Math.cos(z*.21)+1)*.14;
    const c=base.clone().lerp(alt,blend+Math.abs(wobble));
    colorAttr.push(c.r,c.g,c.b);
  }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colorAttr,3));geo.computeVertexNormals();
  const ground=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));
  ground.receiveShadow=true;group.add(ground);
  const path=new THREE.Mesh(new THREE.PlaneGeometry(5,38),makeMaterial(dungeon?0x44404a:region.palette.stone));
  path.rotation.x=-Math.PI/2;path.position.set(0,.025,0);path.receiveShadow=true;group.add(path);
  if(region.biome==='desert') {
    const river=new THREE.Mesh(new THREE.PlaneGeometry(3.5,41),new THREE.MeshStandardMaterial({color:colors.water,roughness:.24,metalness:.12,transparent:true,opacity:.9}));
    river.rotation.x=-Math.PI/2;river.position.set(-14,.045,0);group.add(river);
    for(let i=0;i<22;i++) {
      const x=-24+(i%6)*9,z=-17+Math.floor(i/6)*10;
      const dune=new THREE.Mesh(new THREE.SphereGeometry(3,12,8),makeMaterial(i%2?0xd9b77d:0xc7a36a));
      dune.scale.set(2,.16,1);dune.position.set(x,-.08,z);group.add(dune);
    }
  }
  if(region.biome==='snow') {
    for(let i=0;i<15;i++)rock(group,-24+(i*13%48),-18+((i*19)%36),2+(i%3),0x99aab7);
  }
  if(region.biome==='rock') {
    for(let i=0;i<18;i++)rock(group,-24+(i*17%48),-18+((i*11)%36),2.5+(i%3),0x6c665d);
  }
  if(region.biome==='gothic'||region.biome==='corrupt') {
    for(let i=0;i<8;i++) {const x=-22+i*6.3;gothic(group,x,i%2? -16:-13,.65+(i%3)*.13);}
  }
  if(!dungeon) {
    if(region.biome==='greek') for(let x=-17;x<=17;x+=8){column(group,x,-12,4,0xded5bc);column(group,x,12,4,0xc9bea5);}
    if(region.biome==='desert'){pyramid(group,13,-12,5,0xb99765);pyramid(group,20,8,3,0xbaa174);}
    if(region.biome==='medieval'||region.biome==='corrupt'){tower(group,-16,-13,6,0x978a78,0x5e3035);tower(group,16,-13,6,0x978a78,0x5e3035);house(group,-9,10,0xa99b82,0x75453c,1.15);}
    if(region.biome==='snow'){for(let x=-19;x<=19;x+=9)house(group,x,-12,0x8d9ba2,0x4a5662,1.1);}
    if(region.biome==='forest'||region.biome==='fae'){for(let i=0;i<18;i++)tree(group,-22+(i*17%44),-17+(i*11%34),1.05+i%3*.2,true);}
    if(region.biome==='rock'){for(let x=-20;x<=20;x+=10)rock(group,x,-13,3,0x6d665e);}
    if(region.biome==='gothic'){tower(group,-14,-12,7,0x4a4550,0x27232d);tower(group,14,-12,7,0x4a4550,0x27232d);}
  } else {
    for(let i=0;i<8;i++) {
      const x=-19+(i%4)*12,z=-12+Math.floor(i/4)*24;
      if(region.biome==='greek') column(group,x,z,5,0x8b867b);
      else rock(group,x,z,2.4,dungeon?0x4a3c4d:0x6b655c);
    }
    for(let x=-18;x<=18;x+=12) {
      const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(.65),new THREE.MeshStandardMaterial({color:region.palette.magic,emissive:region.palette.magic,emissiveIntensity:1.8,roughness:.3}));
      crystal.position.set(x,1.3,16);group.add(crystal);
      const light=new THREE.PointLight(region.palette.magic,2,10);light.position.set(x,2,16);group.add(light);
    }
  }
  // Regional architecture landmarks.
  const hubColor=region.palette.stone,roof=region.palette.accent;
  if(!dungeon) {
    if(region.biome==='greek'){column(group,-8,-5,5,hubColor);column(group,8,-5,5,hubColor);box(18,.7,2,hubColor,group,-9,5,-5);tower(group,0,-13,7,hubColor,roof);}
    else if(region.biome==='desert'){house(group,-7,-5,0xbfa77a,roof,1.4);pyramid(group,0,-13,7,hubColor);}
    else if(region.biome==='snow'){house(group,-7,-5,0x7e8790,roof,1.25);tower(group,0,-13,5,0x9eabb5,0x4e5965);}
    else if(region.biome==='forest'||region.biome==='fae'){tree(group,-10,-6,2,true);tree(group,10,-6,2,true);column(group,0,-13,4,hubColor);}
    else if(region.biome==='rock'){rock(group,-8,-5,4,0x70685d);rock(group,7,-4,4,0x5e5951);tower(group,0,-13,4,hubColor,roof);}
    else if(region.biome==='gothic'||region.biome==='corrupt'){gothic(group,0,-12,1.25);}
    else {tower(group,0,-13,7,hubColor,roof);house(group,-8,-6,0xb5a48c,roof,1.2);}
  }
}
function makeLabel(text,color='#e9ddc2') {
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;
  const c=canvas.getContext('2d');c.clearRect(0,0,512,96);
  c.font='bold 34px Georgia';c.textAlign='center';c.fillStyle='rgba(12,10,12,.72)';c.fillRect(12,8,488,78);
  c.strokeStyle='rgba(200,161,90,.7)';c.lineWidth=3;c.strokeRect(12,8,488,78);
  c.fillStyle=color;c.fillText(text,256,58);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  return new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));
}
function sectorGeometry(angle,arc,radius) {
  const segments=18,positions=[0,.065,0],indices=[];
  for(let i=0;i<=segments;i++) {
    const a=angle-arc/2+arc*(i/segments);
    positions.push(Math.sin(a)*radius,.065,Math.cos(a)*radius);
  }
  for(let i=0;i<segments;i++)indices.push(0,i+1,i+2);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  return geometry;
}
export class WorldRenderer {
  constructor(container) {
    this.container=container;
    this.scene=new THREE.Scene();
    this.scene.background=new THREE.Color(0x20242d);
    this.scene.fog=new THREE.FogExp2(0x27313a,.018);
    const aspect=container.clientWidth/Math.max(1,container.clientHeight);
    this.camera=new THREE.OrthographicCamera(-17*aspect,17*aspect,17,-17,.1,220);
    this.camera.position.set(17,24,20);this.camera.lookAt(0,0,0);
    this.renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
    this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
    this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure=1.1;
    container.appendChild(this.renderer.domElement);
    this.worldGroup=new THREE.Group();this.scene.add(this.worldGroup);
    this.actorGroup=new THREE.Group();this.scene.add(this.actorGroup);
    this.effectGroup=new THREE.Group();this.scene.add(this.effectGroup);
    this.ambient=new THREE.HemisphereLight(0xe5e6d9,0x4d493e,1.7);this.scene.add(this.ambient);
    this.sun=new THREE.DirectionalLight(0xffdfab,2.2);this.sun.position.set(-12,25,10);this.sun.castShadow=true;
    this.sun.shadow.mapSize.set(2048,2048);this.sun.shadow.camera.left=-32;this.sun.shadow.camera.right=32;
    this.sun.shadow.camera.top=32;this.sun.shadow.camera.bottom=-32;this.scene.add(this.sun);
    this.torchLights=[];this.actorSprites=new Map();this.labelSprites=[];this.effects=[];this.markerGroup=new THREE.Group();this.markerObjects=new Map();this.markerKey='';
    this.stateKey='';this.time=0;this.hero=null;this.playerTexture=null;this.resize();
    this.onResize=()=>this.resize();window.addEventListener('resize',this.onResize);
  }
  resize() {
    const w=this.container.clientWidth||900,h=this.container.clientHeight||600;
    this.renderer.setSize(w,h,false);
    const aspect=w/h;this.camera.left=-17*aspect;this.camera.right=17*aspect;
    this.camera.top=17;this.camera.bottom=-17;this.camera.updateProjectionMatrix();
  }
  clearGroup(group) {
    while(group.children.length) {
      const child=group.children.pop();
      child.parent=null;
      if(child.geometry)child.geometry.dispose();
      if(child.material) {
        const materials=Array.isArray(child.material)?child.material:[child.material];
        for(const material of materials){if(material.map)material.map.dispose();material.dispose();}
      }
    }
  }
  build(region,dungeon=false,bossId=null,settlementName='') {
    this.clearGroup(this.worldGroup);this.clearGroup(this.actorGroup);
    this.actorSprites.clear();this.labelSprites=[];
    makeGround(region,this.worldGroup,dungeon);
    if(dungeon && region.id==='heliaca') this.decorateHeliacaDungeon(bossId);
    // A stone gate anchors the north side of each hub.
    if(!dungeon) {
      box(7,4,.8,region.palette.stone,this.worldGroup,-4,0,-18);
      box(7,4,.8,region.palette.stone,this.worldGroup,4,0,-18);
      box(16,1.3,1.4,region.palette.accent,this.worldGroup,-8,4,-18);
    }
    // Torches and magical beacons use real point lights.
    this.torchLights=[];
    for(let i=0;i<4;i++) {
      const x=(i%2?1:-1)*18,z=(i<2?-10:13);
      const holder=box(.24,1.5,.24,dungeon?0x38313b:0x4b3b2b,this.worldGroup,x,0,z);
      const flame=new THREE.Mesh(new THREE.SphereGeometry(.22,8,8),new THREE.MeshStandardMaterial({color:0xffa35d,emissive:0xff5722,emissiveIntensity:2}));
      flame.position.set(x,1.8,z);this.worldGroup.add(flame);
      const light=new THREE.PointLight(dungeon?region.palette.magic:0xff9a4e,dungeon?2.5:1.6,13,2);
      light.position.set(x,2.2,z);this.worldGroup.add(light);this.torchLights.push({light,flame,phase:i});
    }
    this.spawnHero();this.addStaticActors(region,dungeon);
    if(!dungeon)this.decorateSettlement(region,Math.max(0,region.settlements.indexOf(settlementName)));
    if(!dungeon&&settlementName){const sign=makeLabel(settlementName,'#f0dcb9');sign.scale.set(8,.95,1);sign.position.set(0,4.6,14);this.actorGroup.add(sign);this.labelSprites.push(sign);}
    if(dungeon) {
      const sigil=new THREE.Mesh(new THREE.RingGeometry(2.2,2.7,48),new THREE.MeshBasicMaterial({color:region.palette.magic,transparent:true,opacity:.5,side:THREE.DoubleSide}));
      sigil.rotation.x=-Math.PI/2;sigil.position.set(0,.07,-5);this.worldGroup.add(sigil);
      for(let i=0;i<6;i++) {
        const orb=new THREE.Mesh(new THREE.OctahedronGeometry(.35),new THREE.MeshStandardMaterial({color:region.palette.magic,emissive:region.palette.magic,emissiveIntensity:1.5}));
        const a=i*Math.PI/3;orb.position.set(Math.cos(a)*4,.8,Math.sin(a)*4-5);this.worldGroup.add(orb);
      }
    }
    this.markerGroup=new THREE.Group();this.worldGroup.add(this.markerGroup);this.markerObjects.clear();this.markerKey='';
    this.stateKey=region.id+(dungeon?'-dungeon-'+(bossId||'main'):'-hub-'+settlementName);
  }
  decorateSettlement(region,index) {
    const g=this.worldGroup;
    if(region.id==='aroer') {
      if(index===0){for(const x of [-10,10])tower(g,x,5,4,0xa99b83,0x75453b);}
      if(index===1){for(const x of [-12,-6,6,12]){box(2,.8,1.2,0x8b6541,g,x,0,1);box(2,.12,1.2,0xb58a53,g,x,.8,1);}}
      if(index===2){for(const x of [-12,-8,8,12]){box(.45,1.4,.45,0x76583a,g,x,0,-4);box(2.8,.2,.5,0xb69b67,g,x,1.3,-4);}}
      if(index===3){tower(g,-12,-4,6,0x978a78,0x5e3035);tower(g,12,-4,6,0x978a78,0x5e3035);}
    } else if(region.id==='heliaca') {
      if(index===0){for(let x=-12;x<=12;x+=8)column(g,x,4,3.2,0xe0d6bc);}
      if(index===1){box(13,.35,1.5,0x8a9c9b,g,-10,0,7);for(let x=-14;x<=-6;x+=4)cylinder(g===null?0:0,0,0,0,g,0,0,0);}
      if(index===2){for(let y=0;y<4;y++)box(16-y*2,.35,1.1,0xd0c6ab,g,0,y*.45,-6+y*1.1);}
    } else if(region.id==='egypt') {
      if(index===0){for(const x of [-11,11])cylinder(.55,.7,5,0xc4a36f,g,x,0,-5,6);}
      if(index===1){box(16,.3,2,0x9c865f,g,-10,0,8);for(let x=-16;x<=-4;x+=4)box(.4,1.3,.4,0x876b4d,g,x,0,8);box(5,.45,1.5,0x6b4934,g,-8,.4,5);box(.5,1.1,.5,0x947451,g,-8,.45,5);}
      if(index===2){pyramid(g,14,10,4,0xc3a06d);pyramid(g,20,-8,3,0xd0b582);}
    } else if(region.id==='nordic') {
      if(index===0){for(const x of [-10,10])house(g,x,4,0x87919a,0x4f5964,1.1);}
      if(index===1){for(const x of [-12,-6,6,12])column(g,x,3,3.7,0xc6d1d5);}
      if(index===2){tower(g,-13,2,6,0x89949b,0x46515f);tower(g,13,2,6,0x89949b,0x46515f);}
      if(index===3){for(const x of [-10,0,10])rock(g,x,7,2.3,0x9dc8dd);}
    } else if(region.id==='darach') {
      if(index===0){for(const x of [-13,-7,7,13])tree(g,x,4,1.4,true);}
      if(index===1){for(const x of [-12,12])house(g,x,4,0x716e58,0x4c473d,.9);}
      if(index===2){for(let i=0;i<9;i++){const a=i*Math.PI*2/9;const mesh=new THREE.Mesh(new THREE.CylinderGeometry(.45,.65,2.5,6),makeMaterial(0x77745f));mesh.position.set(Math.cos(a)*7,1.25,Math.sin(a)*7);mesh.castShadow=true;g.add(mesh);}}
    } else if(region.id==='creatures') {
      if(index===0){for(const x of [-10,10])tree(g,x,2,2,true);tower(g,0,-5,5,0x8b9c82,0x506c55);}
      if(index===1){for(const x of [-10,10])rock(g,x,4,2.6,0x77736b);cylinder(1.1,1.4,1.1,0x7e7568,g,0,0,6);}
      if(index===2){for(const x of [-12,-6,6,12])box(2.2,.8,1.1,0x846345,g,x,0,4);}
      if(index===3){for(const x of [-8,0,8]){const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(1.2),new THREE.MeshStandardMaterial({color:region.palette.magic,emissive:region.palette.magic,emissiveIntensity:1.1}));crystal.position.set(x,1.5,5);g.add(crystal);}}
      if(index===4){box(14,.5,2,0x557f86,g,0,0,8);for(const x of [-6,6])box(.4,1.5,.4,0x7e9e9b,g,x,0,8);}
      if(index===5){for(const x of [-8,0,8])cylinder(.25,.35,2.4,0x8a7d65,g,x,0,5,8);}
    } else if(region.id==='troll') {
      if(index===0){for(const x of [-12,12])rock(g,x,4,3,0x756d62);}
      if(index===1){box(13,.6,2,0x6d6256,g,0,0,7);for(const x of [-6,6])box(.6,2,.6,0x75624f,g,x,0,7);}
      if(index===2){rock(g,-7,4,3.7,0x514d48);rock(g,7,4,3.7,0x514d48);box(9,3,1,0x48433f,g,-4,0,4);}
    } else if(region.id==='vampiric'||region.id==='return') {
      if(index===0){for(const x of [-12,0,12])gothic(g,x,5,.75);}
      if(index===1){for(const x of [-12,-4,4,12])box(.7,2.4,.7,0x47404d,g,x,0,7);}
    }
  }
  spawnHero() {
    const texture=spriteSheet('hero','#7d2937',this.heroGear||'#536d9e');
    const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));
    sprite.center.set(.5,.08);sprite.scale.set(1.75,2.9,1);sprite.position.set(0,0,8);
    this.actorGroup.add(sprite);this.hero=sprite;this.playerTexture=texture;
    const label=makeLabel('PRÍNCIPE','#f0dbac');label.scale.set(4.2,.8,1);label.position.set(0,3.25,8);this.actorGroup.add(label);this.heroLabel=label;
  }
  decorateHeliacaDungeon(bossId) {
    if(bossId==='medusa') {
      for(let i=0;i<6;i++){const a=i*Math.PI/3;column(this.worldGroup,Math.cos(a)*10,Math.sin(a)*9,4,0xb4a88e);rock(this.worldGroup,Math.cos(a)*7,Math.sin(a)*7,.9,0x9a9b8d);}
      const altar=new THREE.Mesh(new THREE.CylinderGeometry(2,2.5,.7,12),makeMaterial(0x77736b));altar.position.set(0,.35,-5);altar.castShadow=true;this.worldGroup.add(altar);
    } else if(bossId==='cerberus') {
      for(let i=0;i<10;i++){const x=-20+i*4.3;box(.8,3+(i%3),.9,0x514a48,this.worldGroup,x,0,-15);box(.8,3+(i%2),.9,0x514a48,this.worldGroup,x,0,15);}
      const chains=new THREE.Mesh(new THREE.TorusGeometry(4,.08,6,36),makeMaterial(0x8c7e65));chains.rotation.x=Math.PI/2;chains.position.set(0,.2,-5);this.worldGroup.add(chains);
    } else if(bossId==='minotaur') {
      for(let i=0;i<4;i++){const z=-12+i*7;box(.8,2.8,12,0x7a7566,this.worldGroup,-10,0,z);box(.8,2.8,12,0x7a7566,this.worldGroup,10,0,z);}
      box(8,2.8,.8,0x7a7566,this.worldGroup,-10,0,-10);box(8,2.8,.8,0x7a7566,this.worldGroup,10,0,4);
    }
  }
  addStaticActors(region,dungeon=false) {
    if(dungeon) {
      const label=makeLabel('SAÍDA DA DUNGEON','#f0d7aa');label.scale.set(5,.9,1);label.position.set(0,3,16);this.actorGroup.add(label);this.labelSprites.push(label);return;
    }
    const regionNpcs=NPCS.filter(n=>n.region===region.id);
    const extra=[
      {id:'merchant',name:'Comerciante',role:'merchant',x:-11,z:4,kind:'npc'},
      {id:'training',name:region.id==='heliaca'?'Quíron':'Mestre de Armas',role:'training',x:11,z:5,kind:'quiron'},
      {id:'questboard',name:'Mural de Missões',role:'questboard',x:0,z:12,kind:'npc'}
    ];
    for(const [i,npc] of [...regionNpcs,...extra].entries()) {
      const x=Number.isFinite(npc.x)?npc.x:((i%3)-1)*7;
      const z=Number.isFinite(npc.z)?npc.z:5+Math.floor(i/3)*2;
      const texture=spriteSheet(npc.role==='mentor'?'quiron':npc.kind||'npc','#8c6e4d','#a58b62');
      const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));
      sprite.center.set(.5,.08);sprite.scale.set(1.55,2.55,1);sprite.position.set(x,0,z);
      sprite.userData.actorId=npc.id||npc.role;this.actorGroup.add(sprite);
      this.actorSprites.set(sprite.userData.actorId,{sprite,baseX:x,baseZ:z,texture,kind:'npc'});
      const label=makeLabel(npc.name||npc.role);label.scale.set(4.2,.8,1);label.position.set(x,2.85,z);this.actorGroup.add(label);this.labelSprites.push(label);
    }
    const frameColor=region.palette.accent;
    box(3.7,.28,.4,frameColor,this.worldGroup,-0.1,0,-15);
    box(.28,3.6,.4,frameColor,this.worldGroup,-1.8,.28,-15);
    box(.28,3.6,.4,frameColor,this.worldGroup,1.6,.28,-15);
    const portal=new THREE.Mesh(new THREE.PlaneGeometry(3.15,3.15),new THREE.MeshBasicMaterial({color:region.palette.magic,transparent:true,opacity:.22,side:THREE.DoubleSide}));
    portal.position.set(-.1,1.9,-15);this.worldGroup.add(portal);
    const portalLabel=makeLabel(region.id==='return'?'CRIPTA REAL':'ENTRADA DA DUNGEON','#f2c8a4');
    portalLabel.scale.set(6,.9,1);portalLabel.position.set(-.1,4,-15);this.worldGroup.add(portalLabel);
  }
  updateActors(state,dt) {
    if(!this.hero)return;
    const p=state.player;this.hero.position.set(p.x,.02,p.z);this.heroLabel.position.set(p.x,3.25,p.z);
    const gearColor=p.armor==='guardian_armor'?'#c3a66d':p.armor==='night_cloak'?'#6f315e':p.armor==='light_armor'?'#98a7b2':'#536d9e';
    const accentColor=state.corruption>65?'#a02d68':state.vampirePath==='accept'?'#6f315e':'#7d2937';
    const appearance=gearColor+accentColor;
    if(this.heroAppearance!==appearance){
      const next=spriteSheet('hero',accentColor,gearColor);
      if(this.playerTexture)this.playerTexture.dispose();
      this.playerTexture=next;this.hero.material.map=next;this.hero.material.needsUpdate=true;this.heroAppearance=appearance;
    }
    const frame=p.attackAction?2:p.moving?Math.floor(this.time*10)%4:0;
    const angle=((p.facing||0)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);
    const row=angle<Math.PI/4||angle>=Math.PI*7/4?0:angle<Math.PI*3/4?1:angle<Math.PI*5/4?2:3;
    this.playerTexture.offset.set(frame*.25,.75-row*.25);
    this.hero.material.map=this.playerTexture;
    const corrupt=state.corruption||0;
    this.hero.material.color.set(corrupt>65?0xd0a2cd:0xffffff);
    if(state.vampirePath==='accept')this.hero.material.color.set(0xc8a7ce);
    if(p.blocking)this.hero.material.color.lerp(new THREE.Color(0xc3d8e4),.28);
    this.hero.material.opacity=p.invulnerable>0&&Math.floor(this.time*22)%2===0?.42:1;
    const alive=new Set();
    const actors=[...(state.enemies||[]),...(state.boss?[state.boss]:[])];
    for(const actor of actors) {
      alive.add(actor.id);
      let entry=this.actorSprites.get(actor.id);
      if(!entry) {
        const texture=spriteSheet(actor.kind||'knight',actor.kind==='theron'?'#a12c61':'#4c3038','#76634c');
        const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false}));
        sprite.center.set(.5,.08);sprite.scale.set(actor.isBoss?3.1:1.75,actor.isBoss?4.2:2.65,1);
        this.actorGroup.add(sprite);entry={sprite,baseX:actor.x,baseZ:actor.z,texture,kind:'enemy'};this.actorSprites.set(actor.id,entry);
      }
      entry.sprite.position.set(actor.x,actor.isBoss?.02:0,actor.z);
      const frame=actor.staggerTimer>0?0:actor.telegraph>0?1:actor.moving?Math.floor(this.time*8)%4:0;entry.texture.offset.set(frame*.25,.75);
      if(actor.flash>0)entry.sprite.material.color.set(0xffb0a8);else entry.sprite.material.color.set(0xffffff);
    }
    for(const [id,entry] of this.actorSprites.entries()) {
      if(entry.kind==='npc')continue;
      if(!alive.has(id)) {this.actorGroup.remove(entry.sprite);entry.texture.dispose();entry.sprite.material.dispose();this.actorSprites.delete(id);}
    }
  }
  updateLighting(state,dt) {
    const t=state.dayTime||0;
    const daylight=smooth(clamp((Math.sin((t-.23)*Math.PI*2)+.25)*.75,0,1));
    const region=REGIONS[state.regionIndex]||REGIONS[0];
    const nightColor=new THREE.Color(0x171d31),dayColor=new THREE.Color(0x91a7b9);
    this.scene.background=nightColor.clone().lerp(dayColor,daylight);
    this.scene.fog.color.copy(this.scene.background);
    this.scene.fog.density=state.inDungeon?.045:(state.regionId==='vampiric'||state.regionId==='return'?.035:.018);
    this.ambient.intensity=state.inDungeon?.38:.55+daylight*1.1;
    this.sun.intensity=state.inDungeon?.16:.28+daylight*2.4;
    this.sun.position.set(-12,18,8);
    for(const t of this.torchLights) {
      const flicker=.88+Math.sin(this.time*7+t.phase)*.07+Math.sin(this.time*15+t.phase)*.04;
      t.light.intensity=(state.inDungeon?2.3:(1.3+(1-daylight)*1.9))*flicker;
      t.flame.scale.setScalar(flicker);
    }
    if(state.corruption>0) {
      this.sun.color.set(state.corruption>65?0xe68ab5:0xffdfab);
    } else this.sun.color.set(0xffdfab);
  }
  updateMarkers(state) {
    const quests=Object.entries(state.questProgress||{}).map(([id,p])=>id+':'+p.count+':'+p.active+':'+p.ready).join('|');
    const key=state.regionId+'|'+state.inDungeon+'|'+quests;
    if(key===this.markerKey)return;
    this.markerKey=key;
    while(this.markerGroup.children.length) {
      const child=this.markerGroup.children.pop();child.parent=null;
      if(child.geometry)child.geometry.dispose();
      if(child.material)child.material.dispose();
    }
    this.markerObjects.clear();
    for(const marker of this.getInteractiveMarkers(state)) {
      if(marker.type!=='objective')continue;
      const orb=new THREE.Mesh(new THREE.OctahedronGeometry(.42),new THREE.MeshStandardMaterial({color:0xf0c86f,emissive:0xa8782e,emissiveIntensity:1.4,metalness:.25,roughness:.35}));
      orb.position.set(marker.x,.75,marker.z);orb.userData.markerId=marker.id;this.markerGroup.add(orb);
      const ring=new THREE.Mesh(new THREE.RingGeometry(.48,.58,28),new THREE.MeshBasicMaterial({color:0xe8bb63,transparent:true,opacity:.8,side:THREE.DoubleSide}));
      ring.rotation.x=-Math.PI/2;ring.position.set(marker.x,.06,marker.z);this.markerGroup.add(ring);
      this.markerObjects.set(marker.id,{orb,ring});
    }
  }
  addEffect(effect) {
    const sectorTypes=['enemy-telegraph','boss-telegraph','light-swing','heavy-swing'];
    if(sectorTypes.includes(effect.type)) {
      const swing=effect.type==='light-swing'||effect.type==='heavy-swing';
      const color=swing?(effect.type==='heavy-swing'?0xf0bd65:0xd9e0d2):(effect.type==='boss-telegraph'?0xc83d55:0xe45b4d);
      const material=new THREE.MeshBasicMaterial({color,transparent:true,opacity:swing?.46:.38,side:THREE.DoubleSide,depthWrite:false});
      const mesh=new THREE.Mesh(sectorGeometry(effect.angle||0,effect.arc||1.7,effect.radius||3.5),material);
      mesh.position.set(effect.x,.04,effect.z);
      mesh.userData.life=swing?.2:.56;mesh.userData.vy=0;
      this.effectGroup.add(mesh);this.effects.push(mesh);
      return;
    }
    const profane=effect.type==='profane';
    const count=profane?18:9;
    for(let i=0;i<count;i++) {
      const color=profane?(i%2?0xb22d68:0x713ca8):(effect.type==='hurt'?0xd85052:effect.type==='parry'?0xffd98a:0xe2c48d);
      const mesh=new THREE.Mesh(new THREE.SphereGeometry(profane?.12:.08,6,6),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9}));
      mesh.position.set(effect.x+(Math.random()-.5)*1.2,.4+Math.random()*1.7,effect.z+(Math.random()-.5)*1.2);
      mesh.userData.vy=.8+Math.random()*2;mesh.userData.life=.5+Math.random()*.55;
      this.effectGroup.add(mesh);this.effects.push(mesh);
    }
  }
  update(state,dt) {
    this.time+=dt;
    const region=REGIONS[state.regionIndex]||REGIONS[0];
    const key=region.id+(state.inDungeon?'-dungeon-'+(state.boss?.id||state.dungeonBossId||'main'):'-hub-'+(state.settlementName||region.settlements[0]));
    if(this.stateKey!==key)this.build(region,state.inDungeon,state.boss?.id||state.dungeonBossId||null,state.settlementName||region.settlements[0]);
    this.updateActors(state,dt);this.updateLighting(state,dt);this.updateMarkers(state);
    const p=state.player;
    const cameraTarget=new THREE.Vector3(p.x,0,p.z);
    const desired=new THREE.Vector3(p.x+17,24,p.z+20);
    this.camera.position.lerp(desired,Math.min(1,dt*3.2));this.camera.lookAt(cameraTarget);
    for(let i=this.effects.length-1;i>=0;i--) {
      const e=this.effects[i];e.userData.life-=dt;e.position.y+=e.userData.vy*dt;e.material.opacity=Math.max(0,e.userData.life);
      if(e.userData.life<=0){this.effectGroup.remove(e);e.geometry.dispose();e.material.dispose();this.effects.splice(i,1);}
    }
    this.renderer.render(this.scene,this.camera);
  }
  getInteractiveMarkers(state) {
    const items=[];
    if(!state.inDungeon) {
      items.push({id:'portal',x:-.1,z:-13,label:'Entrar na dungeon',type:'portal'});
      items.push({id:'merchant',x:-11,z:4,label:'Comerciante',type:'merchant'});
      items.push({id:'training',x:11,z:5,label:'Treinamento / Habilidades',type:'training'});
      items.push({id:'questboard',x:0,z:12,label:'Mural de missões',type:'questboard'});
      NPCS.filter(n=>n.region===state.regionId).forEach((npc,index)=>items.push({id:npc.id,x:Number.isFinite(npc.x)?npc.x:((index%3)-1)*7,z:Number.isFinite(npc.z)?npc.z:5+Math.floor(index/3)*2,label:npc.name,type:'npc'}));
      for(const quest of SIDE_QUESTS.filter(q=>q.region===state.regionId)) {
        const progress=state.questProgress[quest.id];
        if(progress?.active&&!progress.ready) {
          for(let i=progress.count;i<progress.goalCount;i++) items.push({id:'objective:'+quest.id,x:-14+(i*7)%25,z:3+(i%2)*5,label:'Evidência da missão',type:'objective',questId:quest.id});
        }
      }
    } else {
      items.push({id:'exit',x:0,z:16,label:'Sair da dungeon',type:'exit'});
    }
    return items;
  }
  dispose() {
    window.removeEventListener('resize',this.onResize);
    this.renderer.dispose();this.container.removeChild(this.renderer.domElement);
  }
}
