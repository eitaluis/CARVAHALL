import {SOUTH,bridgeSpan,southDestinations} from "./south-palancar.js";
import {FALLS,PADS,REGION_BOUNDS,CORE_END_Z,GARROW_DISTANCE_METERS,garrowRoadAnchor,roadSamples,heightAt,walkHeightAt,analyticHeight,roadX,riverX,riverHalfWidth,surfaceWeights,GRID_X,GRID_Z,meshX,smooth} from "./topography.js";
import {buildWater} from "./water.js";
import {FARM,fieldMask} from "./rural-layout.js";
export function buildCarvahallLandscape(T,root,materials,foamTexture=null){
 const geos=[],owned=[],meshes=[];
 function add(name,g,m){const mesh=new T.Mesh(g,m);mesh.name=name;mesh.receiveShadow=true;root.add(mesh);geos.push(g);meshes.push(mesh);return mesh;}
 const xs=GRID_X;
 const groundMat=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.94});owned.push(groundMat);
 function makeTerrain(zs,name){
 const p=[],uv=[],colors=[],weights=[],idx=[];
 const sand=new T.Color(0xf2e1be),forest=new T.Color(0x718068),rock=new T.Color(0x626d71),bank=new T.Color(0xc4b99b),frost=new T.Color(0xdce1d7),col=new T.Color();
 for(const z of zs)for(const nominal of xs){const x=meshX(nominal,z),y=analyticHeight(x,z),w=surfaceWeights(x,z);p.push(x,y,z);uv.push(x/2,z/2);weights.push(...w);col.copy(sand).lerp(forest,w[1]*.84).lerp(bank,w[2]*.65).lerp(rock,w[3]*.84);const icy=smooth(.65,.96,Math.sin(x*.17+z*.11)*Math.cos(z*.13-x*.07))*.20*(1-w[1])*(1-w[2])*(1-w[3]);col.lerp(frost,icy).multiplyScalar(.90+.10*Math.sin(x*.071+z*.047)*Math.cos(z*.093-x*.033));if(fieldMask(x,z))col.multiplyScalar(.80);colors.push(col.r,col.g,col.b);}
 for(let z=0;z<zs.length-1;z++)for(let x=0;x<xs.length-1;x++){const a=z*xs.length+x,b=a+1,c=a+xs.length,d=c+1;idx.push(a,c,b,b,c,d);}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setAttribute("uv2",new T.Float32BufferAttribute(uv,2));g.setAttribute("color",new T.Float32BufferAttribute(colors,3));g.setAttribute("terrainWeights",new T.Float32BufferAttribute(weights,4));g.setIndex(idx);g.computeVertexNormals();
 const mesh=new T.Mesh(g,groundMat);mesh.name=name;mesh.receiveShadow=true;root.add(mesh);return mesh;}
 const coreRows=GRID_Z.filter(z=>z<=CORE_END_Z),groundMesh=makeTerrain(coreRows,"Palancar northern terrain");
 const southernRows=GRID_Z.filter(z=>z>=CORE_END_Z),chunks=[];for(let i=0;i<southernRows.length-1;i+=50){const rows=southernRows.slice(i,i+51);chunks.push({rows,min:rows[0],max:rows.at(-1),mesh:null});}
 // Shared row vertices on every boundary; render local chunks near the player only.
 function syncTerrain(z){for(const c of chunks){const gap=Math.max(c.min-z,z-c.max,0);if(gap<=5400&&!c.mesh)c.mesh=makeTerrain(c.rows,"TEMPORARY Palancar south terrain "+c.min);else if(gap>6400&&c.mesh){root.remove(c.mesh);c.mesh.geometry.dispose();c.mesh=null;}}}
 syncTerrain(0);
 function blend(maps={}){const names=["soil","forest","bank","cliff","granite","frost"].filter(k=>maps[k]?.map), cliffNormal=maps.cliff?.normalMap, cliffRough=maps.cliff?.roughnessMap;
 groundMat.onBeforeCompile=s=>{s.vertexShader="attribute vec4 terrainWeights; varying vec4 vLandWeights; varying vec3 vLandPosition; varying vec3 vLandNormal;\n"+s.vertexShader;s.vertexShader=s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvLandWeights=terrainWeights;vLandPosition=position;vLandNormal=normal;");s.fragmentShader="varying vec4 vLandWeights; varying vec3 vLandPosition; varying vec3 vLandNormal;\n"+names.map(k=>"uniform sampler2D land_"+k+";").join("\n")+(cliffNormal?"\nuniform sampler2D cliffNormal;":"")+(cliffRough?"\nuniform sampler2D cliffRough;":"")+"\n"+s.fragmentShader;
 const channel={soil:"x",forest:"y",bank:"z",cliff:"w"},tile={soil:3,forest:3.2,bank:2,cliff:maps.cliff?.tile??3};
 const lines=names.map(k=>{s.uniforms["land_"+k]={value:maps[k].map};if(k==="soil")return "vec2 soilUV=vLandPosition.xz/3.;vec2 soilUV2=mat2(.83,-.56,.56,.83)*soilUV*.73+vec2(13.4,7.2);vec3 soilCol=mix(texture2D(land_soil,soilUV).rgb,texture2D(land_soil,soilUV2).rgb,.36);float earthMask=smoothstep(.24,.82,landNoise(vec3(vLandPosition.xz*.14,11.))+landNoise(vec3(vLandPosition.xz*.43,31.))*.19);diffuseColor.rgb=mix(diffuseColor.rgb,soilCol,clamp(vLandWeights.x*earthMask*1.22,0.,.92));";if(k==="granite")return "vec3 gN=pow(abs(normalize(vLandNormal)),vec3(4.));gN/=max(.001,gN.x+gN.y+gN.z);vec3 graniteCol=texture2D(land_granite,vLandPosition.zy/2.).rgb*gN.x+texture2D(land_granite,vLandPosition.xz/2.).rgb*gN.y+texture2D(land_granite,vLandPosition.xy/2.).rgb*gN.z;float away=smoothstep(90.,380.,abs(vLandPosition.x+58.));diffuseColor.rgb=mix(diffuseColor.rgb,graniteCol,vLandWeights.w*away*.7);";if(k==="frost")return "float frostMask=smoothstep(.83,.99,sin(vLandPosition.x*.16+vLandPosition.z*.11)*cos(vLandPosition.z*.13-vLandPosition.x*.07))*.26*(1.-vLandWeights.w)*(1.-vLandWeights.z)*(1.-vLandWeights.y);diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(land_frost,vLandPosition.xz/2.).rgb,frostMask);";if(k==="cliff")return "vec3 nLand=pow(abs(normalize(vLandNormal)),vec3(4.0));nLand/=max(.001,nLand.x+nLand.y+nLand.z);vec3 landRock=texture2D(land_cliff,vLandPosition.zy/"+tile.cliff.toFixed(1)+").rgb*nLand.x+texture2D(land_cliff,vLandPosition.xz/"+tile.cliff.toFixed(1)+").rgb*nLand.y+texture2D(land_cliff,vLandPosition.xy/"+tile.cliff.toFixed(1)+").rgb*nLand.z;diffuseColor.rgb=mix(diffuseColor.rgb,landRock,vLandWeights.w);";return "diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(land_"+k+",vLandPosition.xz/"+tile[k].toFixed(1)+").rgb,vLandWeights."+channel[k]+");";});
 // Broad, cool slate variation remains visible even if the remote texture fails.
 const rockVariation=`
 vec3 rn=normalize(vLandNormal);vec3 rw=pow(abs(rn),vec3(4.0));rw/=max(.001,rw.x+rw.y+rw.z);
 // Macrostructure uses world-space noise rather than the periodic horizontal bands.
 vec3 rp=vLandPosition;
 float broad=landNoise(rp*vec3(.031,.022,.037));
 float seam=landNoise(rp*vec3(.12,.034,.13)+vec3(7.1,0.,4.2));
 float fine=landNoise(rp*vec3(.52,.28,.46));
 float bed=abs(fract((rp.y+rp.x*.16+rp.z*.09+broad*12.)*.14)-.5);
 float fissure=(1.-smoothstep(.025,.12,abs(seam-.47)))*.7 + (1.-smoothstep(.025,.105,bed))*.3;
 float relief=broad*.44+seam*.28+fine*.18-fissure*.25;
 float moss=smoothstep(.58,.85,broad+fine*.16)*smoothstep(.15,.78,rn.y);
 vec3 slate=mix(vec3(.13,.16,.18),vec3(.39,.44,.45),clamp(relief+.15,0.,1.));
 slate=mix(slate,vec3(.14,.19,.115),moss*.60);
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,slate,.68)*(1.-fissure*.18),vLandWeights.w);
 `;
 s.fragmentShader=s.fragmentShader.replace("#include <common>",`#include <common>
 float landHash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float landNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(landHash(i),landHash(i+vec3(1,0,0)),f.x),mix(landHash(i+vec3(0,1,0)),landHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(landHash(i+vec3(0,0,1)),landHash(i+vec3(1,0,1)),f.x),mix(landHash(i+vec3(0,1,1)),landHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
 `);
 const meadowVariation=`
 float meadowZone=(1.-vLandWeights.w)*(1.-vLandWeights.y)*(1.-vLandWeights.z);
 float meadowMacro=landNoise(vec3(vLandPosition.xz*.12,91.));
 float meadowFine=landNoise(vec3(vLandPosition.xz*.47,17.));
 #ifdef USE_MAP
 vec2 variedUV=mat2(.80,-.60,.60,.80)*vMapUv*.72+vec2(21.5,8.7);
 vec3 variedMeadow=texture2D(map,variedUV).rgb;
 float variedMix=.20+.36*meadowMacro;
 diffuseColor.rgb=mix(diffuseColor.rgb,variedMeadow,variedMix*meadowZone);
 #endif
 float meadowLuma=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
 vec3 straw=meadowLuma*vec3(1.33,1.16,.81);
 float meadowTone=(.30+.32*meadowMacro)*meadowZone;
 diffuseColor.rgb=mix(diffuseColor.rgb,straw,meadowTone)*(1.+meadowZone*(.05+.14*meadowMacro+.08*meadowFine));
 `;
 s.fragmentShader=s.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\n"+meadowVariation+"\n"+lines.join("\n")+"\n"+rockVariation);
 // Derivative normal perturbation works on the procedural relief even without Poly Haven maps.
 const proceduralNormal=`
 vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
 vec3 r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
 float dhx=dFdx(relief),dhy=dFdy(relief);
 vec3 grad=sign(det)*(dhx*r1+dhy*r2);
 vec3 reliefN=normalize(max(abs(det),.000001)*normal-grad*.90);
 normal=normalize(mix(normal,reliefN,vLandWeights.w*.72));
 `;
 s.fragmentShader=s.fragmentShader.replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\n"+proceduralNormal);
 
 if(cliffRough){s.uniforms.cliffRough={value:cliffRough};s.fragmentShader=s.fragmentShader.replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nfloat rockR=texture2D(cliffRough,vLandPosition.zy/"+tile.cliff.toFixed(1)+")."+(maps.cliff?.orm?"g":"r")+"*rw.x+texture2D(cliffRough,vLandPosition.xz/"+tile.cliff.toFixed(1)+")."+(maps.cliff?.orm?"g":"r")+"*rw.y+texture2D(cliffRough,vLandPosition.xy/"+tile.cliff.toFixed(1)+")."+(maps.cliff?.orm?"g":"r")+"*rw.z;roughnessFactor=mix(roughnessFactor,clamp(rockR,.36,.92),vLandWeights.w);");}
 if(cliffNormal){s.uniforms.cliffNormal={value:cliffNormal};s.fragmentShader=s.fragmentShader.replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\nvec3 cx=texture2D(cliffNormal,vLandPosition.zy/"+tile.cliff.toFixed(1)+").xyz*2.-1.;vec3 cy=texture2D(cliffNormal,vLandPosition.xz/"+tile.cliff.toFixed(1)+").xyz*2.-1.;vec3 cz=texture2D(cliffNormal,vLandPosition.xy/"+tile.cliff.toFixed(1)+").xyz*2.-1.;vec3 detail=vec3(0.,cx.y,cx.x)*rw.x+vec3(cy.x,0.,cy.y)*rw.y+vec3(cz.x,cz.y,0.)*rw.z;vec3 rockN=normalize(mat3(viewMatrix)*(rn+detail*.58));normal=normalize(mix(normal,rockN,vLandWeights.w*.82));");}
 };groundMat.customProgramCacheKey=()=>"palancar-meadow-v6-"+names.join("-")+Boolean(cliffNormal)+Boolean(cliffRough)+(maps.cliff?.tile??3)+Boolean(maps.cliff?.orm);groundMat.needsUpdate=true;}
 const rows=roadSamples(),rp=[],ru=[],ri=[];for(let i=0;i<rows.length;i++){const z=rows[i],cx=roadX(z),w=z>28000?2.05+.15*Math.sin(z*.08):2.55+.15*Math.sin(z*.08);for(let k=0;k<=6;k++){const x=cx+(k/6*2-1)*w;rp.push(x,walkHeightAt(x,z)+.10,z);ru.push(k/6,(z+130)/4);}if(i)for(let k=0;k<6;k++){const a=(i-1)*7+k,b=a+1,c=a+7,d=c+1;ri.push(a,c,b,b,c,d);}}
 const branchP=[],branchUV=[],branchI=[];for(let i=0;i<=32;i++){const f=i/32,x=FARM.junction[0]+(FARM.house[0]-FARM.junction[0])*f,z=FARM.junction[1];for(const side of [-1,1]){const zz=z+side*.75;branchP.push(x,heightAt(x,zz)+.09,zz);branchUV.push((side+1)/2,f*7);}if(i){const a=(i-1)*2;branchI.push(a,a+2,a+1,a+1,a+2,a+3);}}
 const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(branchP,3));bg.setAttribute('uv',new T.Float32BufferAttribute(branchUV,2));bg.setIndex(branchI);bg.computeVertexNormals();const branch=add('Garrow farm path',bg,materials.dirt);
 const rg=new T.BufferGeometry();rg.setAttribute("position",new T.Float32BufferAttribute(rp,3));rg.setAttribute("uv",new T.Float32BufferAttribute(ru,2));rg.setIndex(ri);rg.computeVertexNormals();const road=add("Graded rural road and TEMPORARY bridge deck",rg,materials.dirt),water=buildWater(T,root,foamTexture);
 // Blockout bridge: side faces only, road ribbon is the top. No final bridge asset.
 const bp=[],bi=[];for(const z of rows.filter(bridgeSpan)){const x=roadX(z),w=2.55+.15*Math.sin(z*.08);for(const side of [-1,1]){const xx=x+side*w,yy=walkHeightAt(xx,z)+.10;bp.push(xx,yy,z,xx,yy-.38,z);}const i=bp.length/3-4;if(i>=4)for(const k of [0,2])bi.push(i+k-4,i+k,i+k-3,i+k-3,i+k,i+k+1);}
 const bridgeGeo=new T.BufferGeometry();bridgeGeo.setAttribute("position",new T.Float32BufferAttribute(bp,3));bridgeGeo.setIndex(bi);bridgeGeo.computeVertexNormals();const bridgeMat=new T.MeshStandardMaterial({color:0x665445,side:T.DoubleSide,roughness:1});owned.push(bridgeMat);add("TEMPORARY Therinsford bridge slab",bridgeGeo,bridgeMat);
 let seed=1337;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),dummy=new T.Object3D();
 function inst(name,geo,mat,count,place){geos.push(geo);const m=new T.InstancedMesh(geo,mat,count);m.name=name;for(let i=0;i<count;i++){place(i);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);}m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();root.add(m);meshes.push(m);return m;}
 const rocks=inst("TEMPORARY bank rock fallback",new T.DodecahedronGeometry(1,0),materials.stone,64,i=>{const z=-140+rand()*280,x=riverX(z)+(i%2?-1:1)*(riverHalfWidth(z)+2+rand()*2.1);dummy.position.set(x,heightAt(x,z)+.10,z);dummy.scale.set(.28+rand()*.4,.17+rand()*.24,.24+rand()*.45);dummy.rotation.set(rand(),rand()*6.28,rand());});
 const grass=inst("TEMPORARY dry grass fallback",new T.ConeGeometry(.055,.35,3),materials.grass,1200,()=>{let x,z;do{x=(rand()-.5)*240;z=(rand()-.5)*300;}while(Math.abs(x-roadX(z))<4||Math.abs(x-riverX(z))<riverHalfWidth(z)+1||PADS.some(([a,b,hx,hz])=>Math.abs(x-a)<hx+1&&Math.abs(z-b)<hz+1));dummy.position.set(x,heightAt(x,z)+.12,z);dummy.scale.setScalar(.7+rand()*.5);dummy.rotation.set(0,rand()*6.28,(rand()-.5)*.25);});
 const trees=inst("TEMPORARY conifer fallback",new T.ConeGeometry(2.1,10,7),materials.leaf,140,i=>{const x=(i%2?-1:1)*(83+rand()*165),z=-210+rand()*420,h=.75+rand()*.85;dummy.position.set(x,heightAt(x,z)+5*h,z);dummy.scale.set(h,h,h);dummy.rotation.set(0,rand()*6.28,0);});
 const [gx,gz]=FARM.junction;const pointsOfInterest=[{id:'garrow-farm-approach',name:'Acesso à fazenda de Garrow',category:'farm',position:[gx,heightAt(gx,gz),gz],status:'integrated-awaiting-visual-QA'},{id:'garrow-farm-house',name:'Casa de Garrow',category:'farm',position:[FARM.house[0],heightAt(...FARM.house),FARM.house[1]],status:'integrated-awaiting-visual-QA',distanceMeters:GARROW_DISTANCE_METERS},{id:'garrow-barn',name:'Celeiro de Garrow',category:'farm',position:[FARM.barn[0],heightAt(...FARM.barn),FARM.barn[1]],status:'integrated-awaiting-visual-QA'}];
 for(const p of southDestinations(roadX,riverX,walkHeightAt))pointsOfInterest.push({id:p.id,name:p.label,category:"technical",position:p.position,status:"technical-blockout"});
 return {heightAt:walkHeightAt,groundMesh,pointsOfInterest,stats:{terrainVertices:GRID_X.length*GRID_Z.length,terrainTriangles:2*(GRID_X.length-1)*(GRID_Z.length-1),regionalBounds:[...REGION_BOUNDS],fallHeight:FALLS.height,garrowRoadDistanceMeters:GARROW_DISTANCE_METERS,garrowRoadAnchor:[gx,gz],garrowLayout:FARM,technicalBlockout:true,activeTerrainChunks:()=>chunks.filter(c=>c.mesh).length},setGroundMaterial(m){if(m){groundMat.map=m.map;groundMat.normalMap=m.normalMap;groundMat.roughnessMap=m.roughnessMap;groundMat.aoMap=m.aoMap;groundMat.roughness=1;groundMat.normalScale.set(.82,.82);groundMat.needsUpdate=true;}},setSurfaceMaterials:blend,setRoadMaterial(m){if(m){road.material=m;branch.material=m;}},disableFallbackTrees(){root.remove(trees);},disableFallbackGrass(){root.remove(grass);},disableFallbackRocks(){root.remove(rocks);},disableFallbackMountains(){},update(dt,context={}){water.update(dt);const z=context.player?.root?.position?.z;if(Number.isFinite(z))syncTerrain(z);},dispose(){water.dispose();root.remove(groundMesh);groundMesh.geometry.dispose();for(const c of chunks){if(c.mesh){root.remove(c.mesh);c.mesh.geometry.dispose();c.mesh=null;}}root.remove(...meshes);geos.forEach(g=>g.dispose());owned.forEach(m=>m.dispose());}};
}
