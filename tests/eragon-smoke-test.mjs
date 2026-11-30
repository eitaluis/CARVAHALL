import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";

const server=spawn("python3",["-m","http.server","4173","--bind","127.0.0.1"],{stdio:"ignore"});
const base="http://127.0.0.1:4173";
let browser;
try{
 await mkdir("artifacts",{recursive:true});
 browser=await chromium.launch({headless:true,args:["--no-sandbox","--enable-webgl","--ignore-gpu-blocklist","--use-gl=angle","--use-angle=swiftshader"]});
 for(const profile of [
  {name:"desktop",viewport:{width:1440,height:900},mobile:false},
  {name:"mobile-landscape",viewport:{width:844,height:390},mobile:true}
 ]){
  const context=await browser.newContext({viewport:profile.viewport,isMobile:profile.mobile,hasTouch:profile.mobile});
  const page=await context.newPage(),pageErrors=[];
  page.on("pageerror",e=>pageErrors.push(e.message));
  // Verify the production files have the Ara GLB loader and third-person default.
  const [indexResponse,playerResponse]=await Promise.all([
    page.request.get(base+"/index.html"),
    page.request.get(base+"/js/08-player-animation.js")
  ]);
  if(!indexResponse.ok()||!playerResponse.ok())throw new Error("Production entry files unavailable.");
  const [productionIndex,productionPlayer]=await Promise.all([indexResponse.text(),playerResponse.text()]);
  for(const [label,ok] of [
    ["GLTFLoader import",productionIndex.includes("GLTFLoader")],
    ["Meshopt decoder import",productionIndex.includes("MeshoptDecoder")],
    ["Third-person default",productionPlayer.includes("cameraMode='third-person'")],
    ["Ara local model",productionPlayer.includes("/low/eragon.glb")],
    ["Model startup invocation",productionPlayer.includes("prepareEragon();")],
    ["Start waits for model",productionPlayer.includes("if(!window.CARVAHALL_ERAGON_READY)")],
    ["Touch controls markup",productionIndex.includes('id="mobile-controls"') && productionIndex.includes('id="move-pad"')],
    ["Touch joystick input",productionPlayer.includes("setTouchMove") && productionPlayer.includes("keys.KeyW=sy<-9")],
    ["Touch camera drag",productionPlayer.includes("lookZone?.addEventListener('pointermove'")],
    ["Touch game loop",productionPlayer.includes("locked||(touchMode&&touchActive)")],
    ["Touch action buttons",productionPlayer.includes("bindHoldButton('mobile-run'") && productionPlayer.includes("bindHoldButton('mobile-jump'")]
  ])if(!ok)throw new Error("Production integration check failed: "+label);
  const response=await page.goto(base+"/tests/eragon-viewer.html", {waitUntil:"domcontentloaded",timeout:30000});
  if(!response?.ok())throw new Error(profile.name+": viewer HTML unavailable");
  await page.waitForFunction(()=>window.CARVAHALL_ERAGON_READY===true||window.CARVAHALL_ERAGON_SOURCE==="error",undefined,{timeout:45000});
  const state=await page.evaluate(()=>({
   ready:window.CARVAHALL_ERAGON_READY,source:window.CARVAHALL_ERAGON_SOURCE,
   version:window.CARVAHALL_ARA_VERSION,age:window.CARVAHALL_ARA_AGE,
   height:window.CARVAHALL_ERAGON_HEIGHT,detail:window.CARVAHALL_ERAGON_DETAIL,
   meshes:window.CARVAHALL_ERAGON_MESH_COUNT,triangles:window.CARVAHALL_ERAGON_TRIANGLES,
   clips:window.CARVAHALL_ERAGON_CLIPS,mode:window.CARVAHALL_CAMERA_MODE,
   visible:window.CARVAHALL_ERAGON_MODEL?.visible,frames:window.CARVAHALL_RENDERED_FRAMES,
   errors:window.CARVAHALL_RUNTIME_ERRORS
  }));
  if(!state.ready||state.source!=="ara3d-glb")throw new Error(profile.name+": Ara model failed "+JSON.stringify(state));
  if(state.version!=="0.20.0"||state.age!==15||state.detail!=="low")throw new Error(profile.name+": metadata mismatch "+JSON.stringify(state));
  if(state.mode!=="third-person"||!state.visible)throw new Error(profile.name+": Eragon not visible in third person "+JSON.stringify(state));
  if(!(state.height>1.1&&state.height<2.5&&state.meshes>0&&state.triangles>5000))throw new Error(profile.name+": invalid Ara model geometry");
  for(const id of ["idle","walk","run","jump"]){
   if(!state.clips.some(n=>n.toLowerCase().replace(/[^a-z0-9]/g,"").endsWith(id)))throw new Error(profile.name+": missing "+id);
   await page.evaluate(name=>window.CARVAHALL_API.play(name),id);
   const active=await page.evaluate(()=>window.CARVAHALL_ERAGON_ACTIVE_ANIMATION);
   if(active!==id)throw new Error(profile.name+": clip did not activate "+id+"; active="+active);
  }
  // Capture neutral, full-body reference views of the same Ara GLB for visual approval.
  await page.evaluate(()=>{
   const camera=window.CARVAHALL_API.camera;
   camera.fov=38;camera.updateProjectionMatrix();
   const h=window.CARVAHALL_ERAGON_HEIGHT;
   const targetY=h*.52, distance=3.15, cameraY=h*.66;
   window.CARVAHALL_API.play("idle");
   window.CARVAHALL_REFERENCE_VIEW=(name)=>{
    const pos={
     front:[0,cameraY,distance],
     profile:[distance,cameraY,0],
     back:[0,cameraY,-distance]
    }[name];
    camera.position.set(pos[0],pos[1],pos[2]);
    camera.lookAt(0,targetY,0);
   };
  });
  for(const view of ["front","profile","back"]){
   await page.evaluate(name=>window.CARVAHALL_REFERENCE_VIEW(name),view);
   await new Promise(resolve=>setTimeout(resolve,350));
   await page.locator("#view").screenshot({path:"artifacts/eragon-ara-"+profile.name+"-"+view+".png"});
  }
  await page.evaluate(()=>window.CARVAHALL_API.setCamera("first-person"));
  const fp=await page.evaluate(()=>({mode:window.CARVAHALL_CAMERA_MODE,visible:window.CARVAHALL_ERAGON_MODEL.visible}));
  if(fp.mode!=="first-person"||fp.visible)throw new Error(profile.name+": first-person toggle failed");
  await page.evaluate(()=>window.CARVAHALL_API.setCamera("third-person"));
  const tp=await page.evaluate(()=>({mode:window.CARVAHALL_CAMERA_MODE,visible:window.CARVAHALL_ERAGON_MODEL.visible}));
  if(tp.mode!=="third-person"||!tp.visible)throw new Error(profile.name+": third-person restore failed");
  await page.locator("#view").screenshot({path:"artifacts/eragon-ara-"+profile.name+".png"});
  if(pageErrors.length||state.errors.length)throw new Error(profile.name+": runtime errors "+JSON.stringify({pageErrors,errors:state.errors}));
  console.log(JSON.stringify({profile:profile.name,result:"PASS",...state,clipsTested:["idle","walk","run","jump"],cameraToggle:true}));
  await context.close();
 }
}catch(e){console.error(e);process.exitCode=1}
finally{if(browser)await browser.close();server.kill("SIGTERM")}
