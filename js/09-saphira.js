// SAPHIRA — DRAGÃO RIGGADO, MONTARIA E VOO
// Modelo-base: Fire Dragon, vinish.dev — GLB CC BY 4.0, recoloured/modified for Saphira.
// Asset local enviado pelo usuário; o CDN oficial fica apenas como fallback.
(() => {
  'use strict';

  const MODEL_URL = './assets/dragons/fire-dragon.glb';
  const MODEL_FALLBACK_URL = 'https://vinish-models.pages.dev/dragons/fire-dragon.glb';
  const SPAWN = new THREE.Vector3(430, 0, 250);
  const TARGET_ADULT_WINGSPAN = 30.48; // 100 ft: referência oficial para dragão adulto, não medida literal de Saphira.
  const saphiraRoot = new THREE.Group();
  saphiraRoot.name = 'Saphira — dragão de Eragon';
  saphiraRoot.rotation.order = 'YXZ';
  saphiraRoot.visible = false;
  scene.add(saphiraRoot);

  let loaded = false, mounted = false, loading = false, failed = false;
  let modelPivot = null, saphiraMixer = null, saphiraClips = [], saphiraActions = {}, currentAction = null;
  let mountBone = null, modelScale = 1;
  let flightState = 'grounded', flightSpeed = 0, bodyLength = TARGET_ADULT_WINGSPAN, bodyHeight = 12.0;
  let bodyWidth = 3.0, seatX = 0, seatY = 1.8, seatZ = 0, flightYaw = Math.PI;
  let takeoffTimer = 0, landingTimer = 0, lastHudText = '';
  const touch = { forward:false, backward:false, left:false, right:false, up:false, down:false, boost:false };
  const mobileDevice = !!(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);

  window.CARVAHALL_SAPHIRA_READY = false;
  window.CARVAHALL_SAPHIRA_LOADING = false;
  window.CARVAHALL_SAPHIRA_ERROR = null;
  window.CARVAHALL_SAPHIRA_SOURCE = MODEL_URL;
  window.CARVAHALL_SAPHIRA_LICENSE = 'CC BY 4.0 — Fire Dragon by vinish.dev; recoloured/modified';
  window.CARVAHALL_SAPHIRA_MOUNTED = false;
  window.CARVAHALL_SAPHIRA_STATE = 'loading';

  const prompt = document.createElement('div');
  prompt.id = 'saphira-interaction';
  prompt.style.cssText = 'position:fixed;left:50%;bottom:clamp(92px,12vh,140px);transform:translateX(-50%);z-index:40;display:none;min-width:250px;max-width:min(92vw,520px);padding:12px 18px;border:1px solid rgba(180,210,230,.45);border-radius:8px;background:rgba(12,23,31,.82);color:#eff7fa;text-align:center;font:600 13px/1.45 system-ui,sans-serif;letter-spacing:.02em;box-shadow:0 8px 28px rgba(0,0,0,.32);pointer-events:none;backdrop-filter:blur(9px);';
  document.body.appendChild(prompt);

  const mobileStyle = document.createElement('style');
  mobileStyle.textContent =
    '#saphira-touch-ui{display:none;position:fixed;z-index:45;inset:auto 12px calc(12px + env(safe-area-inset-bottom,0px)) 12px;align-items:end;justify-content:space-between;gap:10px;pointer-events:none;font:600 11px system-ui,sans-serif}' +
    '#saphira-touch-ui .cluster{display:grid;grid-template-columns:repeat(3,48px);grid-template-rows:repeat(2,45px);gap:5px;pointer-events:auto}' +
    '#saphira-touch-ui button{min-width:0;width:48px;height:45px;padding:0;border:1px solid rgba(220,235,245,.35);border-radius:10px;background:rgba(12,24,33,.72);color:#f1f7fa;font:700 12px system-ui,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none}' +
    '#saphira-touch-ui button:active,#saphira-touch-ui button.active{background:rgba(55,107,145,.92);border-color:#b8d9ee}' +
    '#saphira-touch-ui .actions{display:flex;flex-direction:column;gap:6px;align-items:stretch;pointer-events:auto}' +
    '#saphira-touch-ui .actions button{width:76px;height:40px}' +
    '#saphira-touch-ui #saphira-touch-mount{width:98px;background:rgba(28,67,91,.90);border-color:rgba(185,220,240,.7)}' +
    '@media (hover:none) and (pointer:coarse){#saphira-touch-ui{display:flex}#saphira-interaction{bottom:178px}}';
  document.head.appendChild(mobileStyle);

  const touchUI = document.createElement('div');
  touchUI.id = 'saphira-touch-ui';
  touchUI.innerHTML = '<div class="cluster">' +
    '<button data-control="left" style="grid-column:1;grid-row:1">◀</button>' +
    '<button data-control="forward" style="grid-column:2;grid-row:1">▲</button>' +
    '<button data-control="right" style="grid-column:3;grid-row:1">▶</button>' +
    '<button data-control="backward" style="grid-column:2;grid-row:2">▼</button></div>' +
    '<div class="actions"><button data-control="up">SUBIR</button><button data-control="down">DESCER</button>' +
    '<button data-control="boost">RÁPIDO</button><button id="saphira-touch-mount">IR ATÉ SAPHIRA</button></div>';
  document.body.appendChild(touchUI);

  function setPrompt(text, visible) {
    if (lastHudText !== text) { prompt.textContent = text; lastHudText = text; }
    prompt.style.display = visible ? 'block' : 'none';
  }
  function setState(state) { flightState = state; window.CARVAHALL_SAPHIRA_STATE = state; }
  function normalizeName(value) { return String(value || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function pickClip(tokens) {
    const wanted = Array.isArray(tokens) ? tokens : [tokens];
    for (const token of wanted) {
      const needle = normalizeName(token);
      const exact = saphiraClips.find(clip => normalizeName(clip.name) === needle);
      if (exact) return exact;
      const partial = saphiraClips.find(clip => normalizeName(clip.name).includes(needle));
      if (partial) return partial;
    }
    // O GLB real só possui Idle, Walk, Fly, Roar e Attack.
    // Fly é reutilizado como ciclo de asas nas transições sem inventar clips inexistentes.
    const flightAliases = ['takeoff','take off','land','fly flap','flap','fly glide','glide','fly hover','hover'];
    if (wanted.some(token => flightAliases.includes(String(token).toLowerCase()))) {
      return saphiraClips.find(clip => normalizeName(clip.name) === 'fly') || null;
    }
    return null;
  }
  function playSaphira(tokens, loop=true, fade=.22) {
    if (!saphiraMixer) return null;
    const clip = pickClip(tokens);
    if (!clip) return null;
    const next = saphiraMixer.clipAction(clip);
    if (currentAction === next) return next;
    next.reset();
    next.enabled = true;
    next.setEffectiveWeight(1);
    next.setEffectiveTimeScale(1);
    next.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
    next.clampWhenFinished = !loop;
    next.fadeIn(fade).play();
    if (currentAction) currentAction.fadeOut(fade);
    currentAction = next;
    return next;
  }

  function makeScaleBump() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#777'; ctx.fillRect(0,0,256,256);
    for (let row=0; row<9; row++) {
      for (let col=0; col<9; col++) {
        const x=col*30+(row%2)*15+8, y=row*29+8;
        const grad=ctx.createRadialGradient(x-4,y-4,2,x,y,17);
        grad.addColorStop(0,'#b8b8b8'); grad.addColorStop(.55,'#898989'); grad.addColorStop(1,'#555');
        ctx.fillStyle=grad; ctx.beginPath(); ctx.ellipse(x,y,13,15,.12,0,Math.PI*2); ctx.fill();
      }
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(8,8);
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return texture;
  }
  const scaleBump = makeScaleBump();

  function rethemeDragon(root) {
    const materials = new Map();
    let meshCount=0, triangleCount=0, boneCount=0, sapphireMeshes=0, plateMeshes=0;
    root.traverse(object => {
      if (object.isBone) boneCount++;
      if (!object.isMesh || !object.geometry) return;
      meshCount++;
      const geometry=object.geometry;
      triangleCount += geometry.index ? geometry.index.count/3 : (geometry.attributes.position ? geometry.attributes.position.count/3 : 0);
      object.castShadow = true;
      // A sombra estática do cenário é calculada antes de Saphira carregar; receber essa
      // sombra pode escurecer toda a criatura. Ela continua projetando sombra no terreno.
      object.receiveShadow = false;
      const source = Array.isArray(object.material) ? object.material : [object.material];
      const revised = source.map(original => {
        if (!original) return original;
        const key = original.uuid;
        if (materials.has(key)) return materials.get(key);
        const material = original.clone();
        const label = normalizeName((original.name || '') + ' ' + (object.name || ''));
        if (/claw|tooth|fang|ivory|talon/.test(label)) {
          material.color.set('#eee5d2');
          material.emissive = new THREE.Color('#30291e');
          material.emissiveIntensity = .04;
          material.roughness = .58;
        } else if (/eye|iris/.test(label)) {
          // Remove o mapa original de olho em brasa: ele contaminava o azul-gelo.
          material.map = null;
          material.color.set('#a6ecff');
          material.emissive = new THREE.Color('#55cfff');
          material.emissiveIntensity = .8;
          material.roughness = .14;
        } else if (/horn/.test(label)) {
          material.color.set('#536f95');
          material.emissive = new THREE.Color('#142b4c');
          material.emissiveIntensity = .08;
          material.roughness = .46;
        } else if (/plate|spike/.test(label)) {
          material.color.set('#a9cce8');
          material.emissive = new THREE.Color('#18375d');
          material.emissiveIntensity = .10;
          material.roughness = .42;
          plateMeshes++;
        } else if (/belly|throat|chest|underside|jawbottom/.test(label)) {
          material.color.set('#a4c6df');
          material.emissive = new THREE.Color('#173b60');
          material.emissiveIntensity = .12;
          material.roughness = .44;
        } else if (/wing|membrane/.test(label)) {
          material.color.set('#3975c5');
          material.emissive = new THREE.Color('#17427f');
          material.emissiveIntensity = .30;
          material.roughness = .38;
          material.side = THREE.DoubleSide;
          sapphireMeshes++;
        } else if (/tongue/.test(label)) {
          material.color.set('#a94c61');
          material.roughness = .55;
        } else {
          // Escamas azul-safira mais luminosas. O mapa cinza original preserva o relevo.
          material.color.set('#5798ee');
          material.emissive = new THREE.Color('#1a4a8d');
          material.emissiveIntensity = .30;
          material.roughness = .32;
          material.metalness = .04;
          sapphireMeshes++;
        }
        if (material.map) material.map.colorSpace = THREE.SRGBColorSpace;
        if (material.normalMap) material.normalScale.set(.9,.9);
        material.needsUpdate = true;
        materials.set(key, material);
        return material;
      });
      object.material = Array.isArray(object.material) ? revised : revised[0];
    });
    return {
      meshCount,
      triangleCount:Math.round(triangleCount),
      boneCount,
      sapphireMeshes,
      plateMeshes,
      baseSapphire:'#5798ee',
      wingSapphire:'#3975c5'
    };
  }

  function addSaddle(length, height) {
    const group = new THREE.Group();
    group.name = 'Sela de couro acolchoada de Saphira';
    const anchorWorld=saphiraRoot.localToWorld(new THREE.Vector3(seatX,seatY,seatZ));
    if (mountBone) {
      group.position.copy(mountBone.worldToLocal(anchorWorld.clone()));
      group.scale.setScalar(1/modelScale);
      mountBone.add(group);
    } else {
      group.position.set(seatX,seatY,seatZ);
      saphiraRoot.add(group);
    }
    const riderScale = Math.max(.9, Math.min(1.08, eragonHeight*.60));
    const padLength = Math.max(1.75, Math.min(2.15, eragonHeight*1.18));
    const padWidth = Math.max(.86, Math.min(1.12, riderScale));
    const padMat = new THREE.MeshStandardMaterial({color:0x65432e,roughness:.84,metalness:0});
    const edgeMat = new THREE.MeshStandardMaterial({color:0x39271e,roughness:.9});
    const stitchMat = new THREE.MeshStandardMaterial({color:0xc9a873,roughness:.72,metalness:.04});
    const brassMat = new THREE.MeshStandardMaterial({color:0x927044,roughness:.48,metalness:.32});

    // Assento compacto, dimensionado para Eragon — não para o comprimento do dragão.
    const pad = new THREE.Mesh(new THREE.SphereGeometry(1,32,20),padMat);
    pad.scale.set(padWidth*.58,.13,padLength*.48);
    pad.position.y=.025; pad.castShadow=true; pad.receiveShadow=true; group.add(pad);
    const raised = new THREE.Mesh(new THREE.SphereGeometry(1,24,16),edgeMat);
    raised.scale.set(padWidth*.40,.085,padLength*.36);
    raised.position.set(0,.13,-padLength*.035); group.add(raised);

    // Arco frontal acolchoado que contorna a espinha dorsal, sem virar um aro solto.
    const pommel = new THREE.Mesh(new THREE.CapsuleGeometry(.065,.19,5,10),padMat);
    pommel.rotation.x=Math.PI/2;
    pommel.position.set(0,.17,padLength*.37); group.add(pommel);
    const frontLoop = new THREE.Mesh(new THREE.TorusGeometry(.17,.026,8,32),edgeMat);
    frontLoop.position.set(0,.17,padLength*.37); group.add(frontLoop);

    // Duas barrigueiras acompanham o contorno do tórax e ficam presas ao dorso.
    const girthY = -height*.16;
    const girthXRadius = Math.max(1.05, eragonHeight*.78);
    const girthYRadius = Math.max(.72, height*.105);
    for (const zSign of [-1,1]) {
      const girth = new THREE.Mesh(new THREE.TorusGeometry(1,.045,8,48),edgeMat);
      girth.scale.set(girthXRadius,girthYRadius,1);
      girth.position.set(0,girthY,zSign*padLength*.29);
      girth.castShadow=true; group.add(girth);
      for (const side of [-1,1]) {
        const sideBand = new THREE.Mesh(new THREE.BoxGeometry(.10,Math.max(.42,eragonHeight*.48),.075),padMat);
        sideBand.position.set(side*padWidth*.53,-Math.max(.25,eragonHeight*.23),zSign*padLength*.29);
        group.add(sideBand);
      }
    }

    for (const side of [-1,1]) {
      const stirrup = new THREE.Mesh(new THREE.TorusGeometry(.13,.027,8,28),edgeMat);
      stirrup.position.set(side*padWidth*.76,-.48,-padLength*.12);
      stirrup.rotation.z=side*.10; group.add(stirrup);
      const buckle=new THREE.Mesh(new THREE.BoxGeometry(.10,.10,.035),brassMat);
      buckle.position.set(side*padWidth*.76,-.23,-padLength*.12); group.add(buckle);
    }

    const seamPoints=[];
    for(let i=0;i<=48;i++){
      const t=i/48*Math.PI*2;
      seamPoints.push(new THREE.Vector3(Math.cos(t)*padWidth*.56,.135,Math.sin(t)*padLength*.465));
    }
    const seam=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seamPoints),64,.008,5,false),stitchMat);
    group.add(seam);
    saddle=group;
  }

  function createGroundShadow() {
    const canvas=document.createElement('canvas'); canvas.width=canvas.height=128;
    const ctx=canvas.getContext('2d');
    const gradient=ctx.createRadialGradient(64,64,4,64,64,62);
    gradient.addColorStop(0,'rgba(10,17,20,.38)');
    gradient.addColorStop(.6,'rgba(10,17,20,.17)');
    gradient.addColorStop(1,'rgba(10,17,20,0)');
    ctx.fillStyle=gradient; ctx.fillRect(0,0,128,128);
    const texture=new THREE.CanvasTexture(canvas);
    const shadow=new THREE.Mesh(
      new THREE.PlaneGeometry(bodyLength*1.35,bodyLength*.72),
      new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,opacity:.8,toneMapped:false})
    );
    shadow.rotation.x=-Math.PI/2; shadow.position.y=.055; shadow.renderOrder=2;
    saphiraRoot.add(shadow);
    return shadow;
  }

  let groundShadow=null, saddle=null, riderSocket=null;

  function addSaphiraToMap() {
    if (Array.isArray(POIS) && !POIS.some(p => p.type === 'dragon')) {
      POIS.push({name:'Saphira — clareira',x:SPAWN.x,z:SPAWN.z,r:36,type:'dragon'});
    }
  }

  function prepareMountPoint(originalBounds, headTailDistance, spineBone) {
    const finalSize=originalBounds.getSize(new THREE.Vector3());
    // Dimensões reais do GLB em escala adulta, sem o antigo limite artificial de 6,5 m.
    bodyLength=Math.max(10,finalSize.z);
    bodyHeight=Math.max(4,finalSize.y);
    bodyWidth=Math.max(2.2,bodyLength*.11);

    // A sela acompanha a vértebra dorsal, atrás da base do pescoço.
    mountBone=spineBone || null;
    const spineWorld=spineBone
      ? spineBone.getWorldPosition(new THREE.Vector3())
      : saphiraRoot.localToWorld(new THREE.Vector3(0,bodyHeight*.42,0));
    const spineLocal=saphiraRoot.worldToLocal(spineWorld.clone());
    seatX=spineLocal.x;
    seatY=spineLocal.y+bodyHeight*.18;
    seatZ=spineLocal.z-bodyLength*.035;

    addSaddle(bodyLength,bodyHeight);
    riderSocket=new THREE.Group();
    riderSocket.name='Ponto de montaria de Eragon — sobre a sela';
    const socketWorld=saphiraRoot.localToWorld(new THREE.Vector3(seatX,seatY+.17,seatZ));
    if (mountBone) {
      riderSocket.position.copy(mountBone.worldToLocal(socketWorld.clone()));
      riderSocket.scale.setScalar(1/modelScale);
      mountBone.add(riderSocket);
    } else {
      riderSocket.position.set(seatX,seatY+.17,seatZ);
      saphiraRoot.add(riderSocket);
    }
    groundShadow=createGroundShadow();
    const dimensions={
      length:bodyLength,
      height:bodyHeight,
      width:bodyWidth,
      wingSpan:Math.max(finalSize.x,finalSize.z),
      seat:{x:seatX,y:seatY,z:seatZ}
    };
    window.CARVAHALL_SAPHIRA_DIMENSIONS=dimensions;
    window.CARVAHALL_SAPHIRA_RIDER_SOCKET=riderSocket;
    window.CARVAHALL_SAPHIRA_SADDLE=saddle;
    window.CARVAHALL_SAPHIRA_MOUNT_BONE=mountBone;
    window.CARVAHALL_SAPHIRA_MOUNT_AUDIT=dimensions;
  }

  async function loadSaphira() {
    if (loading || loaded) return;
    loading=true; window.CARVAHALL_SAPHIRA_LOADING=true;
    setPrompt('Carregando Saphira · Fire Dragon / vinish.dev…',true);
    try {
      if (typeof window.CARVAHALL_GLTFLoader !== 'function') throw new Error('GLTFLoader do Three.js não está disponível.');
      const loader=new window.CARVAHALL_GLTFLoader();
      loader.setCrossOrigin('anonymous');
      let gltf=null, lastLoadError=null;
      for (const source of [MODEL_URL, MODEL_FALLBACK_URL]) {
        try {
          gltf=await Promise.race([
            loader.loadAsync(source),
            new Promise((_,reject)=>setTimeout(()=>reject(new Error('O servidor do modelo não respondeu em 35 segundos: '+source)),35000))
          ]);
          window.CARVAHALL_SAPHIRA_SOURCE=source;
          break;
        } catch (loadError) { lastLoadError=loadError; }
      }
      if (!gltf) throw lastLoadError || new Error('Nenhuma origem do GLB respondeu.');
      if (!gltf || !gltf.scene) throw new Error('O arquivo remoto não contém uma cena GLB.');
      const dragon=gltf.scene;
      dragon.name='Saphira — AFK Dragon Rig';
      dragon.updateMatrixWorld(true);
      const initialBounds=new THREE.Box3().setFromObject(dragon);
      const initialSize=initialBounds.getSize(new THREE.Vector3());
      if (initialBounds.isEmpty() || !Number.isFinite(initialSize.x) || Math.max(initialSize.x,initialSize.y,initialSize.z)<.1) {
        throw new Error('O GLB carregou, mas sua geometria está vazia ou fora de escala.');
      }
      const bones=[]; dragon.traverse(object=>{if(object.isBone)bones.push(object);});
      const headBone=bones.find(b=>/head/i.test(b.name)) || null;
      const spineBone=bones.find(b=>/^spine$/i.test(b.name)) || bones.find(b=>/spine/i.test(b.name) && !/tail/i.test(b.name)) || null;
      const tailBones=bones.filter(b=>/tail/i.test(b.name));
      let headTailDistance=0;
      let headingVector=new THREE.Vector3(0,0,1);
      if (headBone && tailBones.length) {
        const hp=headBone.getWorldPosition(new THREE.Vector3());
        let farthest=null,farDistance=-1;
        for (const bone of tailBones) {
          const tp=bone.getWorldPosition(new THREE.Vector3());
          const distance=hp.distanceTo(tp);
          if (distance>farDistance) {farDistance=distance;farthest=tp;}
        }
        if (farthest && farDistance>.1) {
          headingVector.copy(hp).sub(farthest).setY(0).normalize();
          headTailDistance=farDistance;
        }
      }
      if (headingVector.lengthSq()<.1) headingVector.set(0,0,1);
      if (!headTailDistance) {
        if (initialSize.x>initialSize.z) headingVector.set(1,0,0);
        else headingVector.set(0,0,1);
        headTailDistance=Math.max(initialSize.x,initialSize.z)*.72;
      }
      const yaw=-Math.atan2(headingVector.x,headingVector.z);
      const center=initialBounds.getCenter(new THREE.Vector3());
      dragon.position.sub(center);
      modelPivot=new THREE.Group();
      modelPivot.name='Saphira — orientação e escala';
      modelPivot.add(dragon);
      modelPivot.rotation.y=yaw;
      modelPivot.updateMatrixWorld(true);
      const centeredBounds=new THREE.Box3().setFromObject(modelPivot);
      // Escala adulta: o maior eixo horizontal do GLB passa a medir cerca de 100 ft.
      const unitScale=TARGET_ADULT_WINGSPAN/Math.max(.1,initialSize.x,initialSize.z);
      modelScale=unitScale;
      modelPivot.scale.setScalar(unitScale);
      modelPivot.position.y=-centeredBounds.min.y*unitScale;
      saphiraRoot.add(modelPivot);
      saphiraRoot.position.set(SPAWN.x,groundHeight(SPAWN.x,SPAWN.z),SPAWN.z);
      flightYaw=0;
      saphiraRoot.rotation.set(0,flightYaw,0);
      const stats=rethemeDragon(dragon);
      saphiraRoot.updateMatrixWorld(true);
      const settledBounds=new THREE.Box3().setFromObject(modelPivot);
      prepareMountPoint(settledBounds,headTailDistance,spineBone);
      stats.wingSpan=window.CARVAHALL_SAPHIRA_DIMENSIONS.wingSpan;
      stats.bodyLength=bodyLength;
      stats.bodyHeight=bodyHeight;
      saphiraMixer=new THREE.AnimationMixer(dragon);
      saphiraClips=gltf.animations || [];
      saphiraActions={
        idle:pickClip(['Idle']),
        walk:pickClip(['Walk']),
        flap:pickClip(['Fly Flap','Flap']),
        glide:pickClip(['Fly Glide','Glide']),
        hover:pickClip(['Fly Hover','Hover']),
        takeoff:pickClip(['Take Off','Takeoff']),
        land:pickClip(['Land']),
        roar:pickClip(['Roar'])
      };
      if (!saphiraActions.idle) throw new Error('O rig do dragão não trouxe a animação Idle.');
      playSaphira(['Idle'],true);
      saphiraRoot.visible=true; loaded=true; failed=false;
      window.CARVAHALL_SAPHIRA_READY=true;
      window.CARVAHALL_SAPHIRA_LOADING=false;
      window.CARVAHALL_SAPHIRA_ERROR=null;
      window.CARVAHALL_SAPHIRA_MODEL=saphiraRoot;
      window.CARVAHALL_SAPHIRA_STATS=stats;
      window.CARVAHALL_SAPHIRA_CLIPS=saphiraClips.map(c=>c.name);
      window.CARVAHALL_SAPHIRA_STATE='grounded';
      window.CARVAHALL_SAPHIRA_BONE_COUNT=stats.boneCount;
      setPrompt('Saphira chegou a Carvahall · pressione P para encontrá-la',true);
      setTimeout(()=>{if(!mounted)setPrompt('',false);},4200);
      addSaphiraToMap();
      const phase=document.getElementById('phase');
      if (phase) phase.textContent='CARVAHALL · ERAGON E SAPHIRA · MONTARIA E VOO';
      const help=document.getElementById('help');
      if (help) help.innerHTML='<b>EXPLORAÇÃO</b><br>WASD movimenta Eragon · Shift corre · Espaço pula · V alterna câmera.<br><b>P</b> encontrar Saphira · <b>E</b> montar/desmontar · <b>M/N</b> pontos · <b>Tab</b> minimapa.<br><br><b>VOO COM SAPHIRA</b><br>W/S acelera/freia · A/D curva · Espaço sobe/bate asas · Ctrl desce · Shift acelera.';
      const hud=document.getElementById('hud');
      if (hud) hud.innerHTML='<b>CARVAHALL — PALANCAR VALLEY</b><br>WASD mover · Shift correr · Espaço pular · V câmera<br><b>P</b> Saphira · <b>E</b> montar/desmontar<br>Montada: WASD direção/velocidade · Espaço subir · Ctrl descer · Shift acelerar';
      console.info('Saphira carregada:',stats,'clipes:',window.CARVAHALL_SAPHIRA_CLIPS);
    } catch (error) {
      failed=true;
      window.CARVAHALL_SAPHIRA_LOADING=false;
      window.CARVAHALL_SAPHIRA_READY=false;
      window.CARVAHALL_SAPHIRA_ERROR=error && error.stack ? error.stack : String(error);
      if (window.CARVAHALL_RUNTIME_ERRORS) window.CARVAHALL_RUNTIME_ERRORS.push('Saphira: '+(error.message||String(error)));
      console.error('Falha ao carregar Saphira:',error);
      setPrompt('Não foi possível carregar o GLB de Saphira. ' + (error.message || String(error)),true);
      const phase=document.getElementById('phase');
      if (phase) phase.textContent='SAPHIRA · FALHA AO CARREGAR O GLB VINISH';
    } finally {
      loading=false; window.CARVAHALL_SAPHIRA_LOADING=false;
    }
  }

  function isBlocked(x,z,margin=2.8) {
    if (typeof collidesBuilding==='function' && collidesBuilding(x,z,margin)) return true;
    if (typeof cameraCollidesWithTree==='function' && cameraCollidesWithTree(x,z,margin*.75)) return true;
    if (typeof nearRiver==='function' && nearRiver(x,z,margin+1)) return true;
    return false;
  }
  function currentGround() { return groundHeight(saphiraRoot.position.x,saphiraRoot.position.z); }

  function mountSaphira() {
    if (!loaded || mounted || !window.CARVAHALL_ERAGON_READY || !started) return false;
    const distance=Math.hypot(jogador.pos.x-saphiraRoot.position.x,jogador.pos.z-saphiraRoot.position.z);
    if (distance>12) return false;
    mounted=true; window.CARVAHALL_SAPHIRA_MOUNTED=true;
    setState('grounded'); flightSpeed=0; flightYaw=saphiraRoot.rotation.y;
    saphiraRoot.position.y=currentGround();
    cameraMode='third-person'; window.CARVAHALL_CAMERA_MODE=cameraMode;
    document.body.classList.remove('first-person');
    scene.updateMatrixWorld(true); saphiraRoot.updateMatrixWorld(true);
    riderSocket.add(eragonRoot);
    // A origem do personagem fica abaixo do assento para que o quadril se apoie no couro.
    eragonRoot.position.set(0,-Math.max(.72,eragonHeight*.50),-.08);
    eragonRoot.rotation.set(-.10,Math.PI,0);
    eragonRoot.scale.setScalar(1); eragonRoot.visible=true;
    jogador.vel.set(0,0,0); jogador.grounded=true;
    cameraDistance=Math.max(18,bodyLength*1.12);
    cameraYaw=flightYaw+Math.PI; cameraPitch=.16;
    if (saphiraActions.idle) playSaphira(['Idle'],true);
    setPrompt('Montado em Saphira · Espaço decola · E desmonta somente no solo',true);
    return true;
  }

  function dismountSaphira() {
    if (!mounted || flightState!=='grounded') return false;
    const forward=new THREE.Vector3(Math.sin(flightYaw),0,Math.cos(flightYaw));
    let exitPos=saphiraRoot.position.clone().addScaledVector(forward,-Math.max(4.8,bodyWidth*1.8));
    if (isBlocked(exitPos.x,exitPos.z,1.0)) exitPos=saphiraRoot.position.clone().add(new THREE.Vector3(bodyWidth*1.8,0,0));
    exitPos.y=groundHeight(exitPos.x,exitPos.z);
    scene.attach(eragonRoot);
    eragonRoot.position.copy(exitPos);
    eragonRoot.rotation.set(0,flightYaw,0);
    eragonRoot.scale.setScalar(1); eragonRoot.visible=cameraMode!=='first-person';
    jogador.pos.set(exitPos.x,exitPos.y+jogador.eye,exitPos.z);
    jogador.vel.set(0,0,0); jogador.grounded=true; eragonFacingYaw=flightYaw;
    mounted=false; window.CARVAHALL_SAPHIRA_MOUNTED=false;
    cameraDistance=4.8;
    if (cameraMode==='first-person') document.body.classList.add('first-person');
    resumeEragonLocomotion();
    setPrompt('Você desmontou de Saphira',true);
    setTimeout(()=>{if(!mounted)setPrompt('',false);},2200);
    return true;
  }

  function toggleMount() {
    if (!loaded || !started) return;
    if (!mounted) {
      if (!window.CARVAHALL_ERAGON_READY) { setPrompt('Espere Eragon terminar de carregar antes de montar',true); return; }
      if (!mountSaphira()) setPrompt('Aproxime-se de Saphira para montar · P leva você até ela',true);
    } else if (flightState==='grounded') dismountSaphira();
    else setPrompt('Saphira está no ar · pouse antes de desmontar',true);
  }

  function beginTakeoff() {
    if (!mounted || flightState!=='grounded') return;
    setState('takeoff'); takeoffTimer=0; flightSpeed=5.5;
    playSaphira(['Take Off','Takeoff'],true,.16);
    setPrompt('Saphira está decolando…',true);
  }
  function beginLanding() {
    if (!mounted || flightState!=='flying') return;
    setState('landing'); landingTimer=0;
    playSaphira(['Land'],true,.18);
    setPrompt('Pousando · aguarde as quatro patas tocarem o solo',true);
  }

  function updateSaphiraFlight(dt) {
    if (saphiraMixer) saphiraMixer.update(dt);
    if (!loaded) return;
    if (!mounted) {
      const distance=Math.hypot(jogador.pos.x-saphiraRoot.position.x,jogador.pos.z-saphiraRoot.position.z);
      if (distance<12 && window.CARVAHALL_ERAGON_READY) setPrompt('E — Montar em Saphira',true);
      else if (lastHudText==='E — Montar em Saphira') setPrompt('',false);
      if (mobileMountButton) mobileMountButton.textContent=distance<12?'MONTAR':'IR ATÉ SAPHIRA';
      return;
    }

    if (mobileMountButton) mobileMountButton.textContent=flightState==='grounded'?'DESMONTAR':'EM VOO';
    const controlsActive=locked || mobileDevice;
    const forward=controlsActive && (keys.KeyW || keys.ArrowUp || touch.forward);
    const backward=controlsActive && (keys.KeyS || keys.ArrowDown || touch.backward);
    const left=controlsActive && (keys.KeyA || keys.ArrowLeft || touch.left);
    const right=controlsActive && (keys.KeyD || keys.ArrowRight || touch.right);
    const up=controlsActive && (keys.Space || touch.up);
    const down=controlsActive && (keys.ControlLeft || keys.ControlRight || keys.KeyC || touch.down);
    const boost=controlsActive && ((keys.ShiftLeft || keys.ShiftRight) || touch.boost);
    const turn=(left?1:0)-(right?1:0);
    const floor=currentGround();

    if (flightState==='grounded') {
      flightYaw += turn*1.15*dt;
      const targetSpeed=forward?3.4:(backward?-1.1:0);
      flightSpeed += (targetSpeed-flightSpeed)*Math.min(1,dt*3.2);
      const nx=saphiraRoot.position.x+Math.sin(flightYaw)*flightSpeed*dt;
      const nz=saphiraRoot.position.z+Math.cos(flightYaw)*flightSpeed*dt;
      if (!isBlocked(nx,nz,2.8)) { saphiraRoot.position.x=nx; saphiraRoot.position.z=nz; }
      else flightSpeed=0;
      saphiraRoot.position.y=floor;
      saphiraRoot.rotation.set(0,flightYaw,-turn*.08);
      if (up) beginTakeoff();
      else if (Math.abs(flightSpeed)>.25) playSaphira(['Walk'],true);
      else playSaphira(['Idle'],true);
    } else if (flightState==='takeoff') {
      takeoffTimer += dt;
      flightYaw += turn*.72*dt;
      const takeoffSpeed=boost?18:12;
      flightSpeed += (takeoffSpeed-flightSpeed)*Math.min(1,dt*1.2);
      saphiraRoot.position.x += Math.sin(flightYaw)*flightSpeed*dt;
      saphiraRoot.position.z += Math.cos(flightYaw)*flightSpeed*dt;
      saphiraRoot.position.y = floor + Math.min(bodyHeight*1.4, takeoffTimer*takeoffTimer*3.0 + takeoffTimer*1.4);
      saphiraRoot.rotation.set(-.08,flightYaw,-turn*.24);
      if (takeoffTimer>2.1) {
        setState('flying'); playSaphira(['Fly Flap','Flap'],true);
        setPrompt('Voo ativo · WASD direção · Espaço subir · Ctrl descer',true);
      }
    } else if (flightState==='flying') {
      flightYaw += turn*(.72 + flightSpeed*.012)*dt;
      const targetSpeed=backward?5:(forward?(boost?31:23):(boost?22:13));
      flightSpeed += (targetSpeed-flightSpeed)*Math.min(1,dt*(forward?1.3:1.0));
      const direction=new THREE.Vector3(Math.sin(flightYaw),0,Math.cos(flightYaw));
      const nx=saphiraRoot.position.x+direction.x*flightSpeed*dt;
      const nz=saphiraRoot.position.z+direction.z*flightSpeed*dt;
      if (!isBlocked(nx,nz,3.5)) { saphiraRoot.position.x=nx; saphiraRoot.position.z=nz; }
      else flightSpeed=Math.max(5,flightSpeed*.65);
      const vertical=(up?1:0)-(down?1:0);
      saphiraRoot.position.y += vertical*(boost?9:6.5)*dt;
      const minimum=groundHeight(saphiraRoot.position.x,saphiraRoot.position.z)+1.2;
      saphiraRoot.position.y=Math.max(minimum,saphiraRoot.position.y);
      saphiraRoot.rotation.set(-vertical*.16,flightYaw,-turn*.34);
      if (down && saphiraRoot.position.y<groundHeight(saphiraRoot.position.x,saphiraRoot.position.z)+bodyHeight*.72) beginLanding();
      else if (up) playSaphira(['Fly Flap','Flap'],true);
      else if (flightSpeed<7) playSaphira(['Fly Hover','Hover'],true);
      else playSaphira(['Fly Glide','Glide'],true);
    } else if (flightState==='landing') {
      landingTimer += dt;
      flightSpeed += (0-flightSpeed)*Math.min(1,dt*2.2);
      saphiraRoot.position.y += (floor-saphiraRoot.position.y)*Math.min(1,dt*1.8);
      saphiraRoot.rotation.set(.045,flightYaw,0);
      if (landingTimer>1.8 || saphiraRoot.position.y-floor<.12) {
        saphiraRoot.position.y=floor; saphiraRoot.rotation.set(0,flightYaw,0);
        flightSpeed=0; setState('grounded'); playSaphira(['Idle'],true);
        setPrompt('Saphira pousou · E desmonta',true);
      }
    }

    saphiraRoot.rotation.y=flightYaw;
    const seatWorld=riderSocket.getWorldPosition(new THREE.Vector3());
    jogador.pos.set(seatWorld.x,seatWorld.y+jogador.eye,seatWorld.z);
    jogador.vel.set(0,0,0); jogador.grounded=true; eragonFacingYaw=flightYaw;
    if (groundShadow) {
      groundShadow.position.y=.055;
      groundShadow.material.opacity=Math.max(.12,.72-(saphiraRoot.position.y-floor)*.035);
      const shadowScale=1+(saphiraRoot.position.y-floor)*.025;
      groundShadow.scale.set(shadowScale,1,shadowScale);
    }
    if (flightState==='flying') setPrompt('Saphira em voo · WASD direção · Espaço sobe · Ctrl desce · Shift acelera',true);
    else if (flightState==='grounded') setPrompt('Saphira no solo · WASD caminhar · Espaço decolar · E desmontar',true);
    else if (flightState==='takeoff') setPrompt('Decolagem · mantenha o controle da direção',true);
    else if (flightState==='landing') setPrompt('Pousando · E ficará disponível no solo',true);
  }

  function updateMountedCamera(dt) {
    if (!mounted) return;
    if (cameraMode==='first-person') {
      eragonRoot.visible=false;
      const eye=riderSocket.getWorldPosition(new THREE.Vector3());
      eye.y+=.95;
      camera.position.lerp(eye,1-Math.exp(-12*dt));
      const forward=new THREE.Vector3(Math.sin(flightYaw),0,Math.cos(flightYaw));
      const look=eye.clone().addScaledVector(forward,16);
      look.y += Math.sin(saphiraRoot.rotation.x)*4;
      camera.lookAt(look);
      return;
    }
    eragonRoot.visible=true;
    const target=saphiraRoot.position.clone().add(new THREE.Vector3(0,bodyHeight*.66,0));
    const distance=Math.max(18,bodyLength*1.12);
    const horizontal=distance*Math.cos(cameraPitch);
    const desired=new THREE.Vector3(
      target.x+Math.sin(cameraYaw)*horizontal,
      target.y+Math.sin(cameraPitch)*distance+.35,
      target.z+Math.cos(cameraYaw)*horizontal
    );
    let safeFraction=1;
    for(let t=.12;t<=1.001;t+=.08){
      const sample=target.clone().lerp(desired,t);
      if(collidesBuilding(sample.x,sample.z,.38)||cameraCollidesWithTree(sample.x,sample.z,.35)||sample.y<groundHeight(sample.x,sample.z)+.4){
        safeFraction=Math.max(.14,t-.09);break;
      }
    }
    const safe=target.clone().lerp(desired,safeFraction);
    camera.position.lerp(safe,1-Math.exp(-7.5*dt));
    camera.lookAt(target);
  }

  const baseUpdatePlayer=updatePlayer;
  updatePlayer=function(dt) { if (!mounted) baseUpdatePlayer(dt); };

  const baseUpdateEragonVisual=updateEragonVisual;
  updateEragonVisual=function(dt) {
    updateSaphiraFlight(dt);
    if (mounted) { updateMountedCamera(dt); return; }
    baseUpdateEragonVisual(dt);
  };

  const baseUpdateEragonAnimation=updateEragonAnimation;
  updateEragonAnimation=function(dt) {
    if (!mounted) { baseUpdateEragonAnimation(dt); return; }
    if (eragonMixer && eragonCharacter) {
      jogador.vel.set(0,0,0); jogador.grounded=true;
      playEragonAnimation('idle',.16);
      eragonMixer.update(dt);
    }
  };

  function goToSaphira() {
    if (!loaded || !started || mounted) return;
    const position=saphiraRoot.position.clone();
    const yaw=saphiraRoot.rotation.y;
    const forward=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));
    const target=position.clone().addScaledVector(forward,-10);
    placePlayer(target.x,target.z,yaw+Math.PI,.10);
    cameraMode='third-person'; window.CARVAHALL_CAMERA_MODE=cameraMode;
    eragonRoot.visible=true; document.body.classList.remove('first-person');
    const tp=document.getElementById('tp');
    if (tp) tp.textContent='Clareira de Saphira';
  }

  function bindHoldButton(button, control) {
    const set=value=>{ touch[control]=value; button.classList.toggle('active',value); };
    button.addEventListener('pointerdown',event=>{
      event.preventDefault();
      if (button.setPointerCapture) button.setPointerCapture(event.pointerId);
      set(true);
    });
    ['pointerup','pointercancel','lostpointercapture','pointerleave'].forEach(type=>{
      button.addEventListener(type,()=>set(false));
    });
  }

  touchUI.querySelectorAll('[data-control]').forEach(button=>bindHoldButton(button,button.dataset.control));
  const mobileMountButton=touchUI.querySelector('#saphira-touch-mount');
  mobileMountButton.addEventListener('click',()=>{
    if (!loaded) return;
    if (mounted) {
      if (flightState==='grounded') { dismountSaphira(); mobileMountButton.textContent='IR ATÉ SAPHIRA'; }
      else setPrompt('Pouse Saphira para desmontar',true);
    } else {
      const distance=Math.hypot(jogador.pos.x-saphiraRoot.position.x,jogador.pos.z-saphiraRoot.position.z);
      if (distance<12) toggleMount(); else goToSaphira();
    }
  });

  addEventListener('keydown',event=>{
    if (event.repeat) return;
    if (event.code==='KeyE') { event.preventDefault(); toggleMount(); }
    if (event.code==='KeyP' && started && !mounted) { event.preventDefault(); goToSaphira(); }
    if (event.code==='Space' && mounted) event.preventDefault();
  });
  addEventListener('keyup',event=>{ if (event.code==='Space' && mounted) keys.Space=false; });

  renderer.domElement.addEventListener('touchmove',event=>{
    if (!mobileDevice || !mounted || event.touches.length!==1) return;
    const now=event.touches[0];
    if (touch._lastX === undefined) { touch._lastX=now.clientX; touch._lastY=now.clientY; return; }
    const dx=now.clientX-touch._lastX,dy=now.clientY-touch._lastY;
    touch._lastX=now.clientX; touch._lastY=now.clientY;
    cameraYaw -= dx*.004;
    cameraPitch = THREE.MathUtils.clamp(cameraPitch-dy*.003,-.2,.72);
  },{passive:true});
  renderer.domElement.addEventListener('touchend',()=>{ delete touch._lastX; delete touch._lastY; });

  const originalDrawMap=drawMap;
  drawMap=function() {
    originalDrawMap();
    if (!loaded || !mapVisible) return;
    const marker=mapXY(saphiraRoot.position.x,saphiraRoot.position.z);
    mapCtx.save();
    mapCtx.fillStyle='#5fa9ef'; mapCtx.strokeStyle='#e1f4ff'; mapCtx.lineWidth=1.4;
    mapCtx.beginPath(); mapCtx.arc(marker.x,marker.y,4.2,0,Math.PI*2); mapCtx.fill(); mapCtx.stroke();
    mapCtx.fillStyle='#e4f3ff'; mapCtx.font='bold 9px system-ui';
    if (mapLocal || Math.hypot(saphiraRoot.position.x-jogador.pos.x,saphiraRoot.position.z-jogador.pos.z)<230) mapCtx.fillText('S',marker.x+5,marker.y-5);
    mapCtx.restore();
  };

  window.CARVAHALL_SAPHIRA_MOUNT = toggleMount;
  window.CARVAHALL_SAPHIRA_TELEPORT = goToSaphira;
  window.CARVAHALL_SAPHIRA_FLIGHT_STATE = () => flightState;
  window.CARVAHALL_SAPHIRA_ROOT = saphiraRoot;
  window.CARVAHALL_SAPHIRA_ADULT_WINGSPAN = TARGET_ADULT_WINGSPAN;
  loadSaphira();
})();