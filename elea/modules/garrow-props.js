// Approved CC0 props. No guessed URLs; choose official 1K glTF dependencies.
export const SPECS={table:{id:"wooden_table_02",author:"Serhii Khromov",triLimit:1000},stool:{id:"wooden_stool_02",author:"Kuutti Siitonen",triLimit:15000},lantern:{id:"wooden_lantern_01",author:"James Ray Cock",triLimit:12000},bowl:{id:"wooden_bowl_02",author:"Kuutti Siitonen",triLimit:8000}};
const host=u=>typeof u==="string"&&/^https:\/\/(?:[a-z0-9-]+\.)*polyhaven\.(?:org|com)\//i.test(u);
export function selectPackage(data){const f=data?.gltf?.["1k"]?.gltf;if(!f||!host(f.url))throw Error("1K glTF unavailable");const include=Object.entries(f.include||{}).map(([k,v])=>({key:k.replace(/^\.\//,""),url:v.url,size:Number(v.size)}));const sizes=[Number(f.size),...include.map(v=>v.size)];if(!include.length||include.some(v=>!host(v.url))||sizes.some(v=>!Number.isFinite(v)||v<=0))throw Error("invalid dependency metadata");const bytes=sizes.reduce((a,b)=>a+b,0);if(bytes>8388608)throw Error("8 MiB package budget exceeded");return {url:f.url,include,bytes,md5:f.md5||null};}
export function fitScale(size,limits){if(![size.x,size.y,size.z,...limits].every(v=>Number.isFinite(v)&&v>0))throw Error("invalid size");return Math.min(limits[0]/size.x,limits[1]/size.y,limits[2]/size.z);}
function release(root){const g=new Set(),m=new Set(),t=new Set();root?.traverse(o=>{if(!o.isMesh)return;g.add(o.geometry);for(const v of Array.isArray(o.material)?o.material:[o.material]){m.add(v);for(const x of Object.values(v||{}))if(x?.isTexture)t.add(x);}});g.forEach(v=>v?.dispose());m.forEach(v=>v?.dispose());t.forEach(v=>v.dispose());}
function bounded(p,ms,onLate){let timer,expired=false;return Promise.race([p.then(v=>{if(expired){onLate?.(v);throw Error("late asset discarded");}return v;}),new Promise((_,reject)=>timer=setTimeout(()=>{expired=true;reject(Error("timeout"));},ms))]).finally(()=>clearTimeout(timer));}
export function createGarrowProps(T,parent,placements){
 const status={},owned=new Set(),placed=[],controllers=new Set();let disposed=false,epoch=0,active=false;
 function clear(){epoch++;active=false;controllers.forEach(c=>c.abort());controllers.clear();for(const o of placed.splice(0))parent.remove(o);for(const o of owned)release(o);owned.clear();for(const [k,p] of Object.entries(placements)){p.fallback?.forEach(o=>o.visible=true);status[k]={state:"unloaded"};}}
 async function load(k,e){const s=SPECS[k],p=placements[k];status[k]={state:"loading"};let model;
 try{const ctrl=new AbortController();controllers.add(ctrl);const timer=setTimeout(()=>ctrl.abort(),10000);let file;
 try{const res=await fetch("https://api.polyhaven.com/files/"+s.id,{signal:ctrl.signal,cache:"force-cache"});if(!res.ok)throw Error("metadata "+res.status);file=selectPackage(await res.json());}finally{clearTimeout(timer);controllers.delete(ctrl);}
 if(disposed||e!==epoch)return;
 const base=new URL(".",file.url).href,map=new Map(file.include.map(v=>[v.key,v.url])),allowed=new Set([file.url,...file.include.map(v=>v.url)]),manager=new T.LoadingManager();
 manager.setURLModifier(url=>{if(allowed.has(url)||/^(blob:|data:)/.test(url))return url;let rel=url.startsWith(base)?url.slice(base.length):url;try{rel=decodeURIComponent(rel);}catch{}const v=map.get(rel.replace(/^\.\//,""));if(!v)throw Error("undeclared dependency "+rel);return v;});
 const {GLTFLoader}=await import("https://unpkg.com/three@0.160.0/examples/jsm/loaders/GLTFLoader.js");
 const gltf=await bounded(new GLTFLoader(manager).loadAsync(file.url),25000,v=>release(v.scene));model=gltf.scene;if(disposed||e!==epoch){release(model);return;}
 let triangles=0,meshes=0;model.traverse(o=>{if(!o.isMesh)return;triangles+=(o.geometry.index?.count??o.geometry.attributes.position?.count??0)/3;meshes++;o.castShadow=true;o.receiveShadow=true;});if(!meshes||triangles>s.triLimit)throw Error("triangle budget "+triangles);
 model.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3()),scale=fitScale(size,p.limits);
 model.position.x-=center.x;model.position.y-=bounds.min.y;model.position.z-=center.z;
 const items=p.points.map(v=>{const wrapper=new T.Group();wrapper.name="Garrow "+s.id;wrapper.add(model.clone(true));wrapper.scale.setScalar(scale);wrapper.position.set(v.x,typeof v.y==="function"?v.y():v.y,v.z);return wrapper;});
 owned.add(model);for(const o of items){parent.add(o);placed.push(o);}p.fallback?.forEach(o=>o.visible=false);p.onLoaded?.(size.y*scale);
 status[k]={state:"loaded",sourceBytes:file.bytes,md5:file.md5,triangles,meshes,sourceDimensions:size.toArray(),scale,instances:items.length};
 }catch(err){if(model&&!owned.has(model))release(model);if(!disposed&&e===epoch)status[k]={state:"fallback",reason:String(err.message||err)};}}
 return {status,update(near){if(disposed)return;if(!near){if(active)clear();return;}if(active)return;active=true;const e=epoch;void(async()=>{await load("table",e);if(disposed||e!==epoch)return;await Promise.all(["stool","lantern","bowl"].map(k=>load(k,e)));})();},dispose(){disposed=true;clear();}};
}
