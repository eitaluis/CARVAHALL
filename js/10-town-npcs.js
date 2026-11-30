// 10. POPULAÇÃO AUTÔNOMA DE CARVAHALL — base reutilizável para locais habitados de Alagaësia.
// Livro primeiro; rotina específica por local; inferências identificadas; sem interação com o jogador.
(() => {
  const VERSION = '20261130-npc-v1';
  const ROOT = new THREE.Group();
  ROOT.name = 'Carvahall — população ativa';
  scene.add(ROOT);

  const actors = [], byId = new Map(), queue = [];
  let inFlight = 0, lastQueueScan = -2, successfulLoads = 0, failedLoads = 0;
  const MAX_CONCURRENT_LOADS = 2, LOAD_RADIUS = 245, MOVE_EPSILON = .16;
  const modelBase = './assets/characters/generated/npcs/';
  const normalize = value => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const rndRange = (a,b) => a + Math.random()*(b-a);
  const clonePoint = p => ({x:p.x,z:p.z,yOffset:p.yOffset||0});

  function worldPoint(group, x, y, z) {
    group.updateMatrixWorld(true);
    const p = group.localToWorld(new THREE.Vector3(x,y,z));
    return {x:p.x,z:p.z,yOffset:y};
  }
  const tavernOutside = worldPoint(villageTavern,0,0,-7.9);
  const tavernThreshold = worldPoint(villageTavern,0,.59,-5.5);
  const tavernInside = worldPoint(villageTavern,1.6,.59,-1.2);
  const butcherOutside = worldPoint(butcher,0,0,-8.0);
  const butcherInside = worldPoint(butcher,0,.59,-4.8);
  const forgeOutside = worldPoint(forge,0,0,-9.0);
  const forgeInside = worldPoint(forge,-2.0,.59,-1.4);
  const forgeSide = worldPoint(forge,2.2,.59,.1);
  const tanneryOutside = worldPoint(tannery,0,0,-6.0);
  const tanneryInside = worldPoint(tannery,-2,.59,-1.5);
  const healerDoor = worldPoint(villageHouses[4],0,0,-6.0);
  const householdDoor = worldPoint(villageHouses[1],0,0,-5.8);

  const defs = [
    {id:'horst',name:'Horst',role:'smith',spawn:forgeInside,route:[forgeInside,forgeSide],speed:.54,dwell:[7,12],start:'work'},
    {id:'albriech',name:'Albriech',role:'forge-helper',spawn:forgeOutside,route:[forgeOutside,{x:198,z:61},{x:193,z:57},forgeOutside],speed:.82,dwell:[2,4],start:'walk'},
    {id:'baldor',name:'Baldor',role:'forge-helper',spawn:forgeInside,route:[forgeInside,forgeSide],speed:.73,dwell:[5,9],start:'work',offset:{x:2.2,z:0}},
    {id:'sloan',name:'Sloan',role:'butcher',spawn:butcherInside,route:[butcherInside,butcherOutside,{x:24,z:78},butcherOutside,butcherInside],speed:.48,dwell:[4,8],start:'work'},
    {id:'katrina',name:'Katrina',role:'town-walker',spawn:{x:31,z:82},route:[{x:31,z:82},{x:40,z:70},{x:54,z:54},{x:37,z:73}],speed:.88,dwell:[1,3],start:'walk'},
    {id:'gedric',name:'Gedric',role:'tanner',spawn:tanneryInside,route:[tanneryInside,tanneryOutside],speed:.52,dwell:[6,10],start:'work'},
    {id:'gertrude',name:'Gertrude',role:'healer',spawn:healerDoor,route:[healerDoor,{x:-7,z:96},{x:10,z:82},{x:18,z:90}],speed:.66,dwell:[3,6],start:'walk'},
    {id:'elain',name:'Elain',role:'household',spawn:householdDoor,route:[householdDoor,{x:133,z:-54},{x:142,z:-60}],speed:.63,dwell:[4,7],start:'walk'},
    {id:'tavern_keeper',name:'Tavern keeper',role:'tavern-keeper',spawn:tavernOutside,route:[tavernOutside,tavernThreshold,tavernInside,tavernThreshold,tavernOutside,{x:81,z:-30}],speed:.58,dwell:[5,10],start:'walk'},
    {id:'tavern_sweeper',name:'Tavern worker',role:'tavern-sweeper',spawn:tavernInside,route:[tavernInside,tavernThreshold,tavernOutside],speed:.56,dwell:[7,11],start:'work'},
    {id:'woodcutter',name:'Villager woodcutter',role:'woodcutter',spawn:{x:151,z:-99},route:[{x:151,z:-99},{x:155,z:-96}],speed:.48,dwell:[8,13],start:'work'},
    {id:'woodcarrier',name:'Villager carrying firewood',role:'woodcarrier',spawn:{x:145,z:-101},route:[{x:145,z:-101},{x:151,z:-96},{x:143,z:-87},{x:137,z:-94}],speed:.65,dwell:[2,4],start:'walk'},
    {id:'elder_man',name:'Older villager',role:'conversation',spawn:{x:101,z:25},route:[{x:101,z:25}],speed:.35,dwell:[10,16],start:'work'},
    {id:'elder_woman',name:'Older villager',role:'conversation',spawn:{x:104,z:27},route:[{x:104,z:27}],speed:.35,dwell:[10,16],start:'work'},
    {id:'villager_woman',name:'Villager',role:'town-walker',spawn:{x:96,z:-5},route:[{x:96,z:-5},{x:112,z:5},{x:124,z:-9},{x:108,z:-20}],speed:.76,dwell:[2,5],start:'walk'},
    {id:'villager_man',name:'Villager',role:'town-walker',spawn:{x:176,z:12},route:[{x:176,z:12},{x:190,z:19},{x:181,z:32},{x:163,z:20}],speed:.72,dwell:[2,4],start:'walk'},
    {id:'child',name:'Young villager',role:'child',spawn:{x:62,z:-8},route:[{x:62,z:-8},{x:76,z:0},{x:85,z:-12},{x:69,z:-18}],speed:1.35,dwell:[.3,1.1],start:'walk'}
  ];

  function addAnvil(point) {
    const g=new THREE.Group();g.position.set(point.x,groundHeight(point.x,point.z),point.z);ROOT.add(g);
    const stone=new THREE.MeshStandardMaterial({color:0x554d43,roughness:1});
    const iron=new THREE.MeshStandardMaterial({color:0x45484a,metalness:.72,roughness:.38});
    const base=new THREE.Mesh(new THREE.CylinderGeometry(.26,.34,.62,14),stone);base.position.y=.31;g.add(base);
    const body=new THREE.Mesh(new THREE.CylinderGeometry(.23,.30,.22,14),iron);body.position.y=.72;g.add(body);
    const horn=new THREE.Mesh(new THREE.ConeGeometry(.13,.48,12),iron);horn.rotation.z=-Math.PI/2;horn.position.set(.31,.76,0);g.add(horn);
    const face=new THREE.Mesh(new THREE.CylinderGeometry(.28,.25,.12,16),iron);face.position.y=.88;face.scale.set(1,.55,.72);g.add(face);
  }
  function addChoppingBlock(point) {
    const g=new THREE.Group();g.position.set(point.x,groundHeight(point.x,point.z),point.z);ROOT.add(g);
    const bark=new THREE.MeshStandardMaterial({color:0x66462e,roughness:1});
    const cut=new THREE.MeshStandardMaterial({color:0xb18a5d,roughness:1});
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.48,.54,.86,16,2),bark);trunk.position.y=.43;trunk.rotation.z=.025;g.add(trunk);
    const top=new THREE.Mesh(new THREE.CylinderGeometry(.47,.48,.045,16),cut);top.position.y=.87;g.add(top);
    const log=new THREE.Mesh(new THREE.CylinderGeometry(.17,.19,1.18,12),bark);log.rotation.z=Math.PI/2;log.position.set(.04,1.05,0);g.add(log);
    for(let i=0;i<4;i++){const piece=new THREE.Mesh(new THREE.CylinderGeometry(.105,.12,.75+(i%2)*.16,10),bark);piece.rotation.z=Math.PI/2;piece.position.set(-.9+(i%2)*.24,.18+Math.floor(i/2)*.22,.5+(i%2)*.18);g.add(piece);}
  }
  const forgePoint=forge.localToWorld(new THREE.Vector3(-2.0,.59,-.4));
  addAnvil({x:forgePoint.x,z:forgePoint.z});
  addChoppingBlock({x:154,z:-96});

  const woodMaterial=new THREE.MeshStandardMaterial({color:0x715034,roughness:1});
  const metalMaterial=new THREE.MeshStandardMaterial({color:0x55595a,metalness:.65,roughness:.42});
  function makeHammer() {
    const tool=new THREE.Group();
    const handle=new THREE.Mesh(new THREE.CylinderGeometry(.022,.03,.48,9),woodMaterial);tool.add(handle);
    const head=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.18,10),metalMaterial);head.rotation.z=Math.PI/2;head.position.y=.22;tool.add(head);
    return tool;
  }
  function makeAxe() {
    const tool=new THREE.Group();
    const handle=new THREE.Mesh(new THREE.CylinderGeometry(.023,.032,.78,10),woodMaterial);tool.add(handle);
    const shape=new THREE.Shape();shape.moveTo(-.02,-.17);shape.quadraticCurveTo(-.25,-.18,-.29,.02);shape.quadraticCurveTo(-.21,.23,-.03,.18);shape.lineTo(.025,.10);shape.lineTo(.025,-.10);shape.closePath();
    const blade=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.055,bevelEnabled:true,bevelThickness:.018,bevelSize:.018,bevelSegments:2,steps:1}),metalMaterial);
    blade.position.set(.015,.28,-.025);tool.add(blade);return tool;
  }
  function makeStirringStick() {const stick=new THREE.Mesh(new THREE.CylinderGeometry(.018,.025,.92,8),woodMaterial);stick.rotation.z=-.3;return stick;}
  function addWoodBundle(root) {
    const group=new THREE.Group();
    for(let i=0;i<3;i++){const log=new THREE.Mesh(new THREE.CylinderGeometry(.065,.075,.76,9),woodMaterial);log.rotation.z=Math.PI/2;log.position.set((i-1)*.10,0,(i%2)*.07);group.add(log);}
    group.position.set(0,1.24,.38);root.add(group);return group;
  }

  function findBone(model,suffix) {
    let found=null;const wanted=normalize(suffix);
    model.traverse(o=>{if(found||!o.isBone)return;const name=normalize(o.name.replace(/^mixamorig/i,''));if(name===wanted||name.endsWith(wanted))found=o;});
    return found;
  }
  function toolOnHand(model,tool) {
    const hand=findBone(model,'RightHand');if(!hand)return null;
    hand.add(tool);tool.position.set(0,-.025,.055);tool.rotation.set(Math.PI*.45,0,Math.PI*.5);return tool;
  }
  function chooseClip(clips,id) {
    const target=normalize(id);
    return clips.find(c=>normalize(c.name)===target)||clips.find(c=>normalize(c.name).endsWith(target))||null;
  }
  function setAnimation(actor,id,fade=.22) {
    const clip=actor.clips[id]||actor.clips.idle;if(!clip||actor.active===clip)return;
    const next=actor.mixer.clipAction(clip);next.reset();next.enabled=true;next.setEffectiveWeight(1);next.setEffectiveTimeScale(1);
    next.setLoop(THREE.LoopRepeat,Infinity);next.clampWhenFinished=false;next.fadeIn(fade).play();
    if(actor.active)actor.active.fadeOut(fade);actor.active=next;actor.activeName=id;
  }

  function beginLoading(actor) {
    if(actor.loading||actor.loaded||actor.failed)return;
    actor.loading=true;inFlight++;
    const url=modelBase+actor.def.id+'.glb?v='+VERSION;
    const loader=new window.CARVAHALL_GLTFLoader();loader.setMeshoptDecoder?.(window.CARVAHALL_MESHOPT_DECODER);
    loader.load(url,gltf=>{
      try {
        const model=gltf.scene;model.name='NPC Ara 3D — '+actor.def.name;model.updateMatrixWorld(true);
        const bounds=new THREE.Box3().setFromObject(model),height=bounds.max.y-bounds.min.y;
        if(!Number.isFinite(height)||height<.7||height>2.5)throw new Error('Escala do NPC fora do intervalo: '+height);
        model.position.y-=bounds.min.y;
        model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
        actor.root.add(model);actor.model=model;actor.mixer=new THREE.AnimationMixer(model);
        const required=actor.def.role==='tavern-sweeper'?['idle','walk','run','talkwithgestures','sweep']:['idle','walk','run','talkwithgestures'];
        actor.clips={};
        for(const id of required){const clip=chooseClip(gltf.animations||[],id);if(clip)actor.clips[id]=clip;}
        if(!actor.clips.idle||!actor.clips.walk)throw new Error('O modelo não contém Idle e Walk.');
        actor.bones={};
        for(const key of ['RightArm','RightForeArm','LeftArm','LeftForeArm','Spine','Spine1']){const bone=findBone(model,key);if(bone)actor.bones[key]={bone,base:bone.quaternion.clone()};}
        if(actor.def.role==='smith')actor.tool=toolOnHand(model,makeHammer());
        if(actor.def.role==='woodcutter')actor.tool=toolOnHand(model,makeAxe());
        if(actor.def.role==='tanner')actor.tool=toolOnHand(model,makeStirringStick());
        if(actor.def.role==='woodcarrier')actor.bundle=addWoodBundle(actor.root);
        if(actor.def.role==='child'&&!actor.clips.run)actor.clips.run=actor.clips.walk;
        actor.loaded=true;actor.loading=false;actor.failed=false;successfulLoads++;
        const initial=actor.mode==='walk'?'walk':actor.mode==='work'&&actor.def.role==='tavern-sweeper'?'sweep':actor.mode==='work'&&actor.def.role==='conversation'?'talk_gestures':'idle';
        setAnimation(actor,initial,0);
        if(successfulLoads>=2&&typeof eveningResidents!=='undefined')eveningResidents.visible=false;
        window.CARVAHALL_NPCS_READY=true;window.CARVAHALL_NPCS_ERROR=null;
      } catch(error) {
        actor.loading=false;actor.failed=true;actor.lastTry=0;failedLoads++;window.CARVAHALL_NPCS_ERROR=String(error);
        console.error('Carvahall NPC:',actor.def.id,error);
      }
      inFlight--;
    },undefined,error=>{
      actor.loading=false;actor.failed=true;actor.lastTry=0;failedLoads++;inFlight--;
      window.CARVAHALL_NPCS_ERROR=String(error||'Falha ao carregar modelo '+actor.def.id);
      console.warn('Modelo de NPC ainda indisponível:',actor.def.id,error);
    });
  }
  function queueNearby(time) {
    if(time-lastQueueScan<1.0)return;lastQueueScan=time;
    const px=jogador?.pos?.x??76,pz=jogador?.pos?.z??-4;
    const near=actors.filter(a=>!a.loaded&&!a.loading&&!a.failed&&Math.hypot(a.root.position.x-px,a.root.position.z-pz)<LOAD_RADIUS);
    near.sort((a,b)=>Math.hypot(a.root.position.x-px,a.root.position.z-pz)-Math.hypot(b.root.position.x-px,b.root.position.z-pz));
    for(const actor of near)if(!queue.includes(actor))queue.push(actor);
    for(const actor of actors){if(actor.failed&&time-actor.lastTry>25){actor.failed=false;actor.lastTry=time;queue.push(actor);}}
    while(inFlight<MAX_CONCURRENT_LOADS&&queue.length)beginLoading(queue.shift());
  }
  function randomDwell(actor){const range=actor.def.dwell||[3,7];return rndRange(range[0],range[1]);}
  function startWork(actor) {
    actor.mode='work';actor.wait=randomDwell(actor);
    const role=actor.def.role;
    if(role==='tavern-sweeper'&&actor.clips.sweep)setAnimation(actor,'sweep');
    else if(role==='conversation'||role==='butcher'||role==='tavern-keeper')setAnimation(actor,'talkwithgestures');
    else setAnimation(actor,'idle');
    if(actor.bundle)actor.bundle.visible=false;
  }
  function startWalk(actor) {
    actor.mode='walk';setAnimation(actor,actor.def.role==='child'?'run':'walk');
    if(actor.bundle)actor.bundle.visible=actor.def.role==='woodcarrier';
  }
  function arrive(actor) {
    actor.routeIndex=actor.targetIndex;startWork(actor);
    actor.targetIndex=(actor.routeIndex+1)%actor.route.length;
  }
  function applyWorkPose(actor,time) {
    const role=actor.def.role,phase=actor.phase,cycle=Math.sin(time*(role==='woodcutter'?3.0:role==='smith'?4.4:1.8)+phase),lift=Math.max(0,cycle);
    const pose=(key,x,y,z)=>{
      const item=actor.bones[key];if(!item)return;
      item.bone.quaternion.copy(item.base).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'XYZ')));
    };
    if(role==='smith'){
      pose('RightArm',-.82+lift*.32,0,-.12);pose('RightForeArm',-.52-lift*.95,0,.05);
      pose('LeftArm',-.38,0,.13);pose('LeftForeArm',-.45,0,-.04);pose('Spine',.045+lift*.07,0,0);
    }else if(role==='woodcutter'){
      pose('RightArm',-1.00+lift*.72,0,-.16);pose('RightForeArm',-.55-lift*.52,0,0);
      pose('LeftArm',-.96+lift*.70,0,.16);pose('LeftForeArm',-.48-lift*.48,0,0);pose('Spine',.08+lift*.11,0,0);
    }else if(role==='tanner'){
      pose('RightArm',-.50+cycle*.17,0,-.12);pose('RightForeArm',-.62+Math.sin(time*2.2+phase)*.12,0,0);
      pose('LeftArm',-.43+Math.sin(time*1.8+phase)*.12,0,.12);pose('Spine',.035,0,0);
    }else if(role==='forge-helper'){
      pose('RightArm',-.35+lift*.10,0,-.08);pose('LeftArm',-.28,0,.08);
    }
  }
  function updateActor(actor,dt,time) {
    if(!actor.loaded)return;
    actor.mixer.update(dt);
    const point=actor.route[actor.targetIndex]||actor.route[0];
    if(actor.mode==='walk'&&point){
      const dx=point.x-actor.root.position.x,dz=point.z-actor.root.position.z,dist=Math.hypot(dx,dz);
      if(dist<MOVE_EPSILON)arrive(actor);
      else{
        const step=Math.min(dist,actor.def.speed*dt);
        actor.root.position.x+=dx/dist*step;actor.root.position.z+=dz/dist*step;
        actor.root.position.y=groundHeight(actor.root.position.x,actor.root.position.z)+(point.yOffset||0);
        actor.root.rotation.y=Math.atan2(dx,dz);
      }
    }else if(actor.mode==='work'){
      actor.wait-=dt;if(actor.bundle)actor.bundle.visible=false;
      if(actor.wait<=0){if(actor.route.length>1)startWalk(actor);else startWork(actor);}
      applyWorkPose(actor,time);
    }
  }
  function makeActor(def) {
    const initial=clonePoint(def.spawn||def.route[0]);
    const root=new THREE.Group();root.name='NPC '+def.name;root.position.set(initial.x,groundHeight(initial.x,initial.z)+initial.yOffset,initial.z);ROOT.add(root);
    const actor={def,root,route:(def.route||[def.spawn]).map(clonePoint),routeIndex:0,targetIndex:(def.route||[]).length>1?1:0,
      mode:def.start||'work',wait:rndRange(2,5),phase:Math.random()*Math.PI*2,loaded:false,loading:false,failed:false,lastTry:0,clips:{},bones:{}};
    if(def.offset){root.position.x+=def.offset.x||0;root.position.z+=def.offset.z||0;}
    actors.push(actor);byId.set(def.id,actor);return actor;
  }
  defs.forEach(makeActor);
  function update(dt,time) {
    queueNearby(time);
    for(const actor of actors)updateActor(actor,dt,time);
    window.CARVAHALL_NPCS_DIAGNOSTICS={
      version:VERSION,total:actors.length,loaded:successfulLoads,loading:inFlight,queued:queue.length,
      failed:failedLoads,active:actors.filter(a=>a.loaded).length,
      moving:actors.filter(a=>a.loaded&&a.mode==='walk').length,
      working:actors.filter(a=>a.loaded&&a.mode==='work').length,
      player:{x:jogador.pos.x,z:jogador.pos.z}
    };
  }
  window.CARVAHALL_NPCS_UPDATE=update;
  window.CARVAHALL_NPCS={version:VERSION,actors,root:ROOT};
  window.CARVAHALL_NPCS_READY=false;window.CARVAHALL_NPCS_ERROR=null;
  queueNearby(0);
})();
