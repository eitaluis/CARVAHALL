// 15. ERAGON, CÂMERA EM TERCEIRA PESSOA, MOVIMENTO E COLISÕES
// ============================================================================
const jogador={pos:new THREE.Vector3(76,2,-4),vel:new THREE.Vector3(),eye:1.58,grounded:true,radius:.36};
jogador.pos.y=groundHeight(jogador.pos.x,jogador.pos.z)+jogador.eye;
let cameraYaw=.02,cameraPitch=.20,cameraDistance=5.4;
let cameraMode='third-person',eragonFacingYaw=Math.PI;
window.CARVAHALL_CAMERA_MODE=cameraMode;

const eragonRoot=new THREE.Group();
eragonRoot.name='Eragon — personagem jogável';
eragonRoot.position.set(jogador.pos.x,groundHeight(jogador.pos.x,jogador.pos.z),jogador.pos.z);
eragonRoot.rotation.y=eragonFacingYaw;
scene.add(eragonRoot);

let eragonCharacter=null,eragonMixer=null,eragonLocomotion=null;
let eragonJumpAction=null,eragonFallbackRig=null,eragonHeight=1.72;
window.CARVAHALL_ERAGON_READY=false;
window.CARVAHALL_ERAGON_SOURCE='loading';
window.CARVAHALL_ERAGON_HEIGHT=null;
window.CARVAHALL_ERAGON_ERROR=null;

const keys={};let locked=false,started=false;
const startEl=document.getElementById('start'),resumeEl=document.getElementById('resume');
const characterState=document.getElementById('character-state');
function setCharacterState(message){if(characterState)characterState.textContent=message;}
function requestLock(){renderer.domElement.requestPointerLock?.();}

startEl.addEventListener('click',()=>{
  if(!window.CARVAHALL_ERAGON_READY){setCharacterState('Preparando o modelo de Eragon…');return;}
  started=true;startEl.style.display='none';requestLock();
});
resumeEl.addEventListener('click',()=>{resumeEl.style.display='none';requestLock();});
document.addEventListener('pointerlockchange',()=>{
  locked=document.pointerLockElement===renderer.domElement;
  if(started&&!locked)resumeEl.style.display='flex';
  else resumeEl.style.display='none';
});
document.addEventListener('mousemove',e=>{
  if(!locked)return;
  cameraYaw-=e.movementX*.0022;
  cameraPitch-=e.movementY*.0020;
  cameraPitch=THREE.MathUtils.clamp(cameraPitch,-.16,.78);
});
renderer.domElement.addEventListener('wheel',e=>{
  e.preventDefault();
  cameraDistance=THREE.MathUtils.clamp(cameraDistance+e.deltaY*.006,2.8,8.5);
},{passive:false});

function toggleCameraMode(){
  cameraMode=cameraMode==='third-person'?'first-person':'third-person';
  window.CARVAHALL_CAMERA_MODE=cameraMode;
  eragonRoot.visible=cameraMode!=='first-person';
  document.body.classList.toggle('first-person',cameraMode==='first-person');
  const tp=document.getElementById('tp');
  if(tp)tp.textContent=cameraMode==='third-person'?'Câmera: terceira pessoa':'Câmera: primeira pessoa';
}
window.CARVAHALL_TOGGLE_CAMERA=toggleCameraMode;

addEventListener('keydown',e=>{
  keys[e.code]=true;
  if(['Space','Tab'].includes(e.code))e.preventDefault();
  if(e.repeat)return;
  if(e.code==='Tab')setMapVisibility(!mapVisible);
  if(e.code==='KeyV')toggleCameraMode();
  if(e.code==='KeyM')teleport(tpIndex+1);
  if(e.code==='KeyN')teleport(tpIndex-1);
  if(e.code==='KeyH'){placePlayer(76,-4,.02,.20);document.getElementById('tp').textContent='Núcleo de Carvahall';}
  if(e.code==='KeyJ')teleport(2);
  if(e.code==='KeyG')teleport(6);
  if(e.code==='KeyF')teleport(8);
  if(e.code==='KeyT'){
    traderCamp.visible=!traderCamp.visible;
    window.CARVAHALL_MARKET_VISIBLE=traderCamp.visible;
    document.getElementById('tp').textContent=traderCamp.visible?'Mercado de inverno — Eragon':'Carvahall ao anoitecer';
  }
});
addEventListener('keyup',e=>{keys[e.code]=false;});

function localOf(b,x,z){
  const dx=x-b.x,dz=z-b.z,c=Math.cos(b.rot),s=Math.sin(b.rot);
  return {x:c*dx-s*dz,z:s*dx+c*dz};
}
function collidesBuilding(x,z,r=jogador.radius+.22){
  for(const b of BUILDINGS){
    const p=localOf(b,x,z);
    const insideX=Math.abs(p.x)<b.w/2+r,insideZ=Math.abs(p.z)<b.d/2+r;
    if(!insideX||!insideZ)continue;
    const atFront=Math.abs(p.z+b.d/2)<r+.18;
    const doorOpen=atFront&&Math.abs(p.x)<b.doorW/2+.12;
    if(doorOpen)continue;
    if(Math.abs(Math.abs(p.x)-b.w/2)<r||Math.abs(p.z-b.d/2)<r||(atFront&&!doorOpen))return true;
  }
  return false;
}
function isRiver(x,z){return nearRiver(x,z,-3);}
function collides(x,z){return collidesBuilding(x,z)||isRiver(x,z)||Math.abs(x)>850||Math.abs(z)>900;}
function cameraCollidesWithTree(x,z,padding=.20){
  const trunks=window.CARVAHALL_TREE_COLLIDERS||[];
  for(const trunk of trunks){
    const dx=x-trunk.x,dz=z-trunk.z,r=trunk.radius+padding;
    if(dx*dx+dz*dz<r*r)return true;
  }
  return false;
}

function createFallbackEragon(){
  const group=new THREE.Group();
  const skin=new THREE.MeshStandardMaterial({color:0xb98b6a,roughness:.92});
  const hair=new THREE.MeshStandardMaterial({color:0x493329,roughness:1});
  const tunic=new THREE.MeshStandardMaterial({color:0x5c5548,roughness:1});
  const trousers=new THREE.MeshStandardMaterial({color:0x4d4438,roughness:1});
  const leather=new THREE.MeshStandardMaterial({color:0x30251e,roughness:1});
  const eye=new THREE.MeshStandardMaterial({color:0x30251e,roughness:1});
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.245,.55,6,12),tunic);
  torso.position.y=1.17;group.add(torso);
  const pelvis=new THREE.Mesh(new THREE.SphereGeometry(1,18,14),trousers);
  pelvis.scale.set(.25,.20,.17);pelvis.position.y=.79;group.add(pelvis);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.175,20,16),skin);
  head.position.set(0,1.77,0);group.add(head);
  const hairCap=new THREE.Mesh(new THREE.SphereGeometry(.18,18,12),hair);
  hairCap.scale.set(1,.58,1.04);hairCap.position.set(0,1.88,-.018);group.add(hairCap);
  const fringe=new THREE.Mesh(new THREE.SphereGeometry(.12,16,10),hair);
  fringe.scale.set(1,.30,.7);fringe.position.set(0,1.82,.12);group.add(fringe);
  const rig={arms:[],legs:[],torso,head,phase:0};
  for(const side of [-1,1]){
    const eyeMesh=new THREE.Mesh(new THREE.SphereGeometry(.018,10,8),eye);
    eyeMesh.position.set(side*.064,1.79,.158);group.add(eyeMesh);
    const legPivot=new THREE.Group();legPivot.position.set(side*.12,.75,0);group.add(legPivot);
    const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.083,.48,5,9),trousers);
    leg.position.y=-.30;legPivot.add(leg);
    const boot=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),leather);
    boot.scale.set(.09,.065,.16);boot.position.set(0,-.57,.045);legPivot.add(boot);
    const armPivot=new THREE.Group();armPivot.position.set(side*.27,1.40,0);group.add(armPivot);
    const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.068,.43,5,9),tunic);
    arm.rotation.z=side*.12;arm.position.y=-.25;armPivot.add(arm);
    const hand=new THREE.Mesh(new THREE.SphereGeometry(.064,12,9),skin);
    hand.position.set(side*.02,-.51,.015);armPivot.add(hand);
    rig.arms.push(armPivot);rig.legs.push(legPivot);
  }
  const belt=new THREE.Mesh(new THREE.TorusGeometry(.225,.035,8,28),leather);
  belt.rotation.x=Math.PI/2;belt.position.y=.91;group.add(belt);
  eragonFallbackRig=rig;eragonRoot.add(group);
  eragonHeight=1.95;eragonRoot.userData.height=eragonHeight;jogador.eye=1.58;
  jogador.pos.y=groundHeight(jogador.pos.x,jogador.pos.z)+jogador.eye;
}

async function prepareEragon(){
  try{
    if(typeof window.CARVAHALL_CREATE_CHARACTER!=='function'){
      throw new Error(window.CARVAHALL_ARA_IMPORT_ERROR||'Biblioteca Ara 3D indisponível.');
    }
    setCharacterState('Gerando personagem articulado…');
    const specification={
      kind:'ara-character',version:1,preset:'Teen',
      params:{
        name:'Eragon',seed:42167,gender:1,ageYears:16,muscle:.46,weight:.43,height:.52,proportions:.52,
        eyes:'brown',hair:'short02',hairColor:'#493329',facialHair:'none',
        outfit:'none',top:'long_tunic',bottom:'trousers',shoes:'combat_boots',hat:'none',
        accessories:['belt','arm_wraps'],
        garmentStyles:{
          long_tunic:{pattern:'linen',color:'#62584a'},
          trousers:{pattern:'linen',color:'#4d4337'},
          belt:{pattern:'leather',color:'#30251e'},
          arm_wraps:{pattern:'linen',color:'#a18c6c'}
        },
        rig:'game',restPose:'A',faceBones:true,expression:'determined'
      }
    };
    const hero=await window.CARVAHALL_CREATE_CHARACTER(specification,{
      animations:['idle','walk','run','jump'],detail:'medium',rootMotion:false,
      onProgress:(label,fraction)=>{
        const percent=Number.isFinite(fraction)?' '+Math.round(fraction*100)+'%':'';
        setCharacterState('Preparando Eragon · '+label+percent);
      }
    });
    if(!hero?.scene||typeof hero.locomotion!=='function')throw new Error('Ara 3D não retornou personagem e controlador de locomoção.');
    hero.scene.name='Eragon — malha humana rigada';
    eragonRoot.add(hero.scene);
    hero.scene.updateMatrixWorld(true);
    const bounds=new THREE.Box3().setFromObject(hero.scene);
    const measured=bounds.max.y-bounds.min.y;
    if(Number.isFinite(measured)&&measured>1.1&&measured<2.5){
      // Box3 está em coordenadas de mundo; converter o mínimo para o espaço do grupo.
      const localGround=bounds.min.y-eragonRoot.position.y;
      hero.scene.position.y-=localGround;
      eragonHeight=measured;
    }else eragonHeight=Number(hero.height)||1.72;
    eragonHeight=Number(hero.height)||eragonHeight;
    eragonRoot.userData.height=eragonHeight;
    jogador.eye=Math.max(1.38,Math.min(1.62,eragonHeight*.90));
    jogador.pos.y=groundHeight(jogador.pos.x,jogador.pos.z)+jogador.eye;
    eragonMixer=new THREE.AnimationMixer(hero.scene);
    eragonCharacter=hero;
    eragonLocomotion=hero.locomotion(eragonMixer);
    eragonLocomotion.speed=0;
    eragonRoot.position.set(jogador.pos.x,groundHeight(jogador.pos.x,jogador.pos.z),jogador.pos.z);
    eragonRoot.rotation.y=eragonFacingYaw;
    window.CARVAHALL_ERAGON_SOURCE='ara3d';
    window.CARVAHALL_ERAGON_HEIGHT=eragonHeight;
    window.CARVAHALL_ERAGON_MODEL=eragonRoot;
    window.CARVAHALL_ERAGON_READY=true;
    setCharacterState('Eragon pronto · '+eragonHeight.toFixed(2)+' m · câmera em 3ª pessoa');
    const phase=document.getElementById('phase');
    if(phase)phase.textContent='CARVAHALL · ERAGON · TERCEIRA PESSOA';
  }catch(error){
    window.CARVAHALL_ERAGON_ERROR=error?.stack||String(error);
    console.error('Falha ao gerar Eragon com Ara 3D:',error);
    createFallbackEragon();
    window.CARVAHALL_ERAGON_SOURCE='procedural-fallback';
    window.CARVAHALL_ERAGON_HEIGHT=eragonHeight;
    window.CARVAHALL_ERAGON_MODEL=eragonRoot;
    window.CARVAHALL_ERAGON_READY=true;
    setCharacterState('Aviso: modelo externo indisponível; personagem provisório ativo.');
    const phase=document.getElementById('phase');
    if(phase)phase.textContent='CARVAHALL · ERAGON · MODELO PROVISÓRIO';
  }
}
prepareEragon();

function beginEragonJump(){
  if(!eragonMixer||!eragonCharacter)return;
  const clip=eragonCharacter.clip?.('jump');
  if(!clip)return;
  eragonLocomotion?.stop?.();eragonLocomotion=null;
  eragonMixer.stopAllAction();
  eragonJumpAction=eragonMixer.clipAction(clip);
  eragonJumpAction.setLoop(THREE.LoopOnce,1);
  eragonJumpAction.clampWhenFinished=true;
  eragonJumpAction.reset().fadeIn(.10).play();
}
function resumeEragonLocomotion(){
  if(!eragonMixer||!eragonCharacter||eragonLocomotion)return;
  eragonMixer.stopAllAction();
  eragonLocomotion=eragonCharacter.locomotion(eragonMixer);
  eragonLocomotion.speed=0;
}
function updatePlayer(dt){
  const forward=new THREE.Vector3(-Math.sin(cameraYaw),0,-Math.cos(cameraYaw));
  const right=new THREE.Vector3(Math.cos(cameraYaw),0,-Math.sin(cameraYaw));
  const move=new THREE.Vector3();
  if(keys.KeyW||keys.ArrowUp)move.add(forward);
  if(keys.KeyS||keys.ArrowDown)move.sub(forward);
  if(keys.KeyD||keys.ArrowRight)move.add(right);
  if(keys.KeyA||keys.ArrowLeft)move.sub(right);
  if(move.lengthSq()>0)move.normalize();
  const sprint=keys.ShiftLeft||keys.ShiftRight,speed=sprint?11.2:6.7;
  const desiredX=move.x*speed,desiredZ=move.z*speed,accel=move.lengthSq()>0?26:18;
  jogador.vel.x+=(desiredX-jogador.vel.x)*Math.min(1,accel*dt);
  jogador.vel.z+=(desiredZ-jogador.vel.z)*Math.min(1,accel*dt);
  if(move.lengthSq()>0){
    const desiredYaw=Math.atan2(move.x,move.z);
    let delta=desiredYaw-eragonFacingYaw;
    while(delta>Math.PI)delta-=Math.PI*2;
    while(delta<-Math.PI)delta+=Math.PI*2;
    eragonFacingYaw+=delta*Math.min(1,dt*12);
  }
  if(keys.Space&&jogador.grounded){jogador.vel.y=6.5;jogador.grounded=false;keys.Space=false;beginEragonJump();}
  jogador.vel.y-=18.5*dt;
  const nx=jogador.pos.x+jogador.vel.x*dt,nz=jogador.pos.z+jogador.vel.z*dt;
  if(!collides(nx,jogador.pos.z))jogador.pos.x=nx;else jogador.vel.x=0;
  if(!collides(jogador.pos.x,nz))jogador.pos.z=nz;else jogador.vel.z=0;
  const wasGrounded=jogador.grounded;
  jogador.pos.y+=jogador.vel.y*dt;
  const floor=groundHeight(jogador.pos.x,jogador.pos.z)+jogador.eye;
  if(jogador.pos.y<=floor){
    jogador.pos.y=floor;jogador.vel.y=0;jogador.grounded=true;
    if(!wasGrounded)resumeEragonLocomotion();
  }
  const coords=document.getElementById('coords');
  if(coords)coords.textContent='X '+jogador.pos.x.toFixed(1)+' · Y '+jogador.pos.y.toFixed(1)+' · Z '+jogador.pos.z.toFixed(1)+' · '+(sprint?'correndo':'andando');
}
function updateEragonVisual(dt){
  const floor=groundHeight(jogador.pos.x,jogador.pos.z);
  const lift=Math.max(0,jogador.pos.y-(floor+jogador.eye));
  eragonRoot.position.set(jogador.pos.x,floor+lift,jogador.pos.z);
  eragonRoot.rotation.y=eragonFacingYaw;
  if(cameraMode==='first-person'){
    eragonRoot.visible=false;
    camera.position.copy(jogador.pos);
    camera.rotation.order='YXZ';
    camera.rotation.set(cameraPitch,cameraYaw,0,'YXZ');
    return;
  }
  eragonRoot.visible=true;
  const target=new THREE.Vector3(jogador.pos.x,eragonRoot.position.y+eragonHeight*.64,jogador.pos.z);
  const horizontal=cameraDistance*Math.cos(cameraPitch);
  const desired=new THREE.Vector3(
    target.x+Math.sin(cameraYaw)*horizontal,
    target.y+Math.sin(cameraPitch)*cameraDistance+.30,
    target.z+Math.cos(cameraYaw)*horizontal
  );
  let safeFraction=1;
  for(let t=.12;t<=1.001;t+=.08){
    const sample=target.clone().lerp(desired,t);
    if(collidesBuilding(sample.x,sample.z,.20)||cameraCollidesWithTree(sample.x,sample.z,.20)||sample.y<groundHeight(sample.x,sample.z)+.34){
      safeFraction=Math.max(.16,t-.10);break;
    }
  }
  const safePosition=target.clone().lerp(desired,safeFraction);
  camera.position.lerp(safePosition,1-Math.exp(-9*dt));
  camera.lookAt(target);
}
function updateEragonAnimation(dt){
  const speed=Math.hypot(jogador.vel.x,jogador.vel.z);
  if(eragonMixer){
    if(eragonLocomotion)eragonLocomotion.speed=speed;
    eragonMixer.update(dt);
    eragonCharacter?.update?.(dt);
  }else if(eragonFallbackRig){
    const moving=speed>.18,phase=waterTime*speed*.95;
    eragonFallbackRig.torso.scale.y=1+Math.sin(waterTime*1.5)*.018;
    eragonFallbackRig.head.rotation.y=Math.sin(waterTime*.45)*.035;
    eragonFallbackRig.legs.forEach((pivot,i)=>{pivot.rotation.x=moving?Math.sin(phase+i*Math.PI)*.45:Math.sin(waterTime*.8+i)*.025;});
    eragonFallbackRig.arms.forEach((pivot,i)=>{pivot.rotation.x=moving?Math.sin(phase+i*Math.PI+Math.PI)*.28:Math.sin(waterTime+i)*.025;});
  }
}
window.CARVAHALL_ERAGON_POSITION=jogador.pos;
camera.position.set(jogador.pos.x+Math.sin(cameraYaw)*cameraDistance,jogador.pos.y+1.1,jogador.pos.z+Math.cos(cameraYaw)*cameraDistance);
camera.lookAt(jogador.pos.x,jogador.pos.y,jogador.pos.z);

// ============================================================================
// 16. ANIMAÇÃO E LOOP
// ============================================================================

function animateAmbientPerson(actor,time,dt,isMarket){
  const rig=actor.userData.animationRig;if(!rig)return;
  const phase=actor.userData.phase,role=actor.userData.role||'villager';
  const slow=time*.7+phase,breath=Math.sin(time*1.35+phase)*.019;
  actor.rotation.y=actor.userData.baseYaw+Math.sin(time*.31+phase)*.055;
  actor.position.y=actor.userData.baseY+Math.sin(time*1.7+phase)*.012;
  actor.position.x=actor.userData.baseX+Math.sin(time*.38+phase)*.045;
  rig.torso.scale.y=1+breath;
  rig.torso.position.y=(role==='child'?.76:1.12)+breath*.35;
  rig.headPivot.rotation.y=Math.sin(time*.48+phase*1.7)*.24;
  rig.headPivot.rotation.x=Math.sin(time*.73+phase)*.045;
  rig.headPivot.rotation.z=Math.sin(time*.62+phase)*.025;
  const talk=(role==='vendor'||role==='sloan'||role==='horst'||actor.userData.gesture)?1:0;
  const strolling=role==='walker'||role==='messenger';
  for(const arm of rig.armPivots){
    const gesture=talk&&arm.side===1?Math.sin(time*1.65+phase)*.22:0;
    const idle=Math.sin(slow*1.55+arm.side)*.075;
    const walkingSwing=strolling?Math.sin(time*2.05+phase+arm.side*Math.PI)*.095:0;
    arm.pivot.rotation.z=arm.base+gesture+idle+walkingSwing;
    arm.pivot.rotation.x=Math.sin(time*.8+phase+arm.side)*.035;
  }
  const weight=Math.sin(time*.85+phase)*.025;
  for(const leg of rig.legPivots){
    leg.pivot.rotation.x=Math.sin(time*.72+phase+leg.side*.8)*.065+(strolling?Math.sin(time*2.05+phase+leg.side*Math.PI)*.19:0);
    leg.pivot.position.x=leg.side*(.14+weight);
  }
  if(!isMarket&&strolling){
    actor.position.x=actor.userData.baseX+Math.sin(time*.28+phase)*.62;
    actor.position.z=actor.userData.baseZ+Math.cos(time*.28+phase)*.30;
    actor.position.y=groundHeight(actor.position.x,actor.position.z)+Math.sin(time*1.7+phase)*.012;
  }
  if(isMarket&&role==='buyer'&&phase<2.1){
    actor.position.x=actor.userData.baseX+Math.sin(time*.34+phase)*.28;
    actor.position.z=actor.userData.baseZ+Math.cos(time*.34+phase)*.18;
    actor.position.y=groundHeight(actor.position.x,actor.position.z)+Math.sin(time*1.7+phase)*.012;
  }
  // A cada personagem cabe uma pequena ação recorrente, sem coreografia sincronizada.
  if(role==='child'){
    const bounce=Math.max(0,Math.sin(time*2.1+phase))*.018;
    actor.position.y+=bounce;
  }else if(role==='woman'||role==='katrina'){
    rig.headPivot.rotation.z+=Math.sin(time*.42+phase)*.018;
  }
}
const clock=new THREE.Clock();let waterTime=0;
function animate(){
  requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);waterTime+=dt;
  if(locked)updatePlayer(dt);
  updateEragonVisual(dt);
  updateEragonAnimation(dt);
  if(grassWindShader)grassWindShader.uniforms.uWindTime.value=waterTime;
  for(const shader of treeWindShaders)shader.uniforms.uTreeWindTime.value=waterTime;
  // Fumaça leve, que sobe e se desfaz visualmente acima das chaminés.
  for(const s of smokeSprites){s.position.y=s.userData.baseY+Math.sin(waterTime*.7+s.userData.phase)*.16+((waterTime*.18+s.userData.phase)%1)*.7;s.material.opacity=.08+Math.sin(waterTime+s.userData.phase)*.025;}
  for(let i=0;i<falls.length;i++){
    const fall=falls[i];fall.position.y=fall.userData.baseY;
    const attr=fall.geometry.attributes.position,base=fall.userData.basePositions;
    for(let v=0;v<attr.count;v++){
      const x=base[v*3],y=base[v*3+1],z=base[v*3+2];
      attr.setZ(v,z+Math.sin(y*.14+waterTime*3.1+x*.11)*.16);
    }
    attr.needsUpdate=true;
  }
  riverMesh.material.opacity=.86+Math.sin(waterTime*1.7)*.025;
  if(waterfallMist){
    const mist=waterfallMist.geometry.attributes.position.array;
    for(let i=0;i<mist.length/3;i++){
      mist[i*3]+=Math.sin(waterTime*.32+i*.7)*dt*.12;
      mist[i*3+1]=waterfallBottom+.7+((i*.37+waterTime*.22)%1)*4.2;
      mist[i*3+2]=-629+Math.sin(waterTime*.24+i*.4)*2;
    }
    waterfallMist.geometry.attributes.position.needsUpdate=true;
  }
  for(let i=0;i<marketFires.length;i++){
    const fire=marketFires[i];
    fire.fire.scale.set(.8,.92+Math.sin(waterTime*8+i*1.7)*.13,.8);
    fire.light.intensity=traderCamp.visible?1.55+Math.sin(waterTime*6+i)*.22:0;
    for(let j=0;j<(fire.smoke||[]).length;j++){
      const puff=fire.smoke[j],phase=(waterTime*.16+puff.userData.phase/(Math.PI*2)+j*.19)%1;
      puff.position.y=puff.userData.baseY+phase*3.1;
      puff.material.opacity=traderCamp.visible?.15*(1-phase):0;
    }
  }
  if(traderCamp.visible){
    const positions=marketSnowGeometry.attributes.position.array;
    for(let i=0;i<marketSnowCount;i++){
      const n=i*3;
      positions[n+1]-=dt*(1.25+(i%5)*.22);
      positions[n]+=.09*Math.sin(waterTime*.55+i*.23)*dt;
      positions[n+2]+=.24*dt;
      if(positions[n+1]<.12){positions[n]=150+Math.random()*355;positions[n+1]=29+Math.random()*10;positions[n+2]=-105+Math.random()*235;}
    }
    marketSnowGeometry.attributes.position.needsUpdate=true;
    for(const actor of marketActors)animateAmbientPerson(actor,waterTime,dt,true);
  }
  for(const actor of eveningActors)animateAmbientPerson(actor,waterTime,dt,false);
  drawMap();renderer.render(scene,camera);
  window.CARVAHALL_RENDERED_FRAMES=(window.CARVAHALL_RENDERED_FRAMES||0)+1;
  window.CARVAHALL_RENDER_STATS={drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,objects:scene.children.length};
}
animate();

// Posição inicial na rua de entrada da vila.
document.getElementById('tp').textContent='Entrada de Carvahall · Eragon · terceira pessoa';
