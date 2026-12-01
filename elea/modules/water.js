import {riverX,riverY,riverHalfWidth,FALLS,riverSamples,heightAt} from "./topography.js";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Geometry follows the actual triangulated riverbank, not an arbitrary ribbon width.
export function waterSection(z){
 const center=riverX(z),level=riverY(z)+.055,w=riverHalfWidth(z);
 const edge=sign=>{let a=0,b=w+9;for(let i=0;i<18;i++){const d=(a+b)*.5;if(heightAt(center+sign*d,z)<level)a=d;else b=d;}return center+sign*(b+.06);};
 return {left:edge(-1),right:edge(1),level};
}
export function buildWater(T,root,foamTexture=null){
 const geos=[],mats=[],meshes=[],time={value:0},size=128,data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const u=x/size*Math.PI*2,v=y/size*Math.PI*2,i=(y*size+x)*4;const dx=.11*Math.sin(u*4+v*3+2.2*Math.sin(v*3-u*2))+.07*Math.sin(u*9-v*7+1.8*Math.cos(u*2+v*5))+.035*Math.cos(u*17+v*13),dy=.11*Math.cos(u*4+v*3+2.2*Math.sin(v*3-u*2))-.08*Math.cos(u*9-v*7+1.8*Math.cos(u*2+v*5))+.04*Math.sin(u*17+v*13);data[i]=128+dx*127;data[i+1]=128+dy*127;data[i+2]=248;data[i+3]=255;}
 const norm=new T.DataTexture(data,size,size,T.RGBAFormat);norm.wrapS=norm.wrapT=T.RepeatWrapping;norm.magFilter=T.LinearFilter;norm.minFilter=T.LinearMipmapLinearFilter;norm.generateMipmaps=true;norm.needsUpdate=true;
 function material(fall){
  const m=new T.MeshStandardMaterial({color:fall?0xd9e5df:0x38544e,roughness:fall?.52:.25,metalness:0,normalMap:norm,normalScale:new T.Vector2(.85,.85),transparent:!fall,depthWrite:fall,side:T.DoubleSide,envMapIntensity:fall?.55:.72});
  m.onBeforeCompile=s=>{
   s.uniforms.uFlowTime=time;
   if(foamTexture)s.uniforms.uFoamMask={value:foamTexture};
   s.vertexShader="attribute float waterDepth; varying vec3 vWaterPos; varying vec2 vWaterUV; varying float vWaterDepth;\n"+s.vertexShader;
   s.vertexShader=s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvWaterPos=position;vWaterUV=uv;vWaterDepth=waterDepth;");
   s.fragmentShader=(foamTexture?"uniform sampler2D uFoamMask;\n":"")+"uniform float uFlowTime; varying vec3 vWaterPos; varying vec2 vWaterUV; varying float vWaterDepth;\n"+s.fragmentShader;
   s.fragmentShader=s.fragmentShader.replace("#include <common>",`#include <common>
 float waterHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float waterNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(waterHash(i),waterHash(i+vec2(1,0)),f.x),mix(waterHash(i+vec2(0,1)),waterHash(i+vec2(1,1)),f.x),f.y);}
 `);
 s.fragmentShader=s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
    float across=vWaterUV.x;float d=max(0.0,vWaterDepth);
    vec2 flow=vec2(vWaterPos.x*.7,vWaterPos.z*.56-uFlowTime*.8);
    float streak=waterNoise(vec2(across*12.+waterNoise(vec2(across*5.,vWaterUV.y*.05))*.8,vWaterUV.y*.16-uFlowTime*1.6));
    float waves=waterNoise(flow+vec2(waterNoise(flow*.47)*1.8,0.));
    float fine=waterNoise(flow*2.7+vec2(17.3,-uFlowTime*.21));
    float edge=1.0-smoothstep(.06,.42,d);
    float foam=${fall?"smoothstep(.43,.83,streak)*(.36+.64*waves)*.72":"edge*smoothstep(.32,.73,waves*fine)*.63 + smoothstep(.65,.89,waves*fine)*.045"};
    ${foamTexture?`float mask=texture2D(uFoamMask,${fall?"vec2(across*2.,vWaterUV.y*.18-uFlowTime*.8)":"vWaterPos.xz*.20-vec2(0.,uFlowTime*.20)"}).r;foam=clamp(foam*(.40+.60*mask)+${fall?".18":".14*edge"}*mask,0.,1.);`:""}
    vec3 waterColor=${fall?"mix(vec3(.12,.20,.23),vec3(.60,.72,.76),streak)":"mix(vec3(.095,.15,.105),vec3(.017,.052,.052),smoothstep(.03,2.3,d))"};
    diffuseColor.rgb=mix(waterColor,vec3(.79,.87,.84),foam);
    diffuseColor.a=${fall?"1.0":"mix(.28,.91,smoothstep(.02,1.6,d))"};
   `);
   s.fragmentShader=s.fragmentShader.replace("#include <normal_fragment_maps>",`#ifdef USE_NORMALMAP_TANGENTSPACE
    vec2 nUV=${fall?"vec2(vWaterUV.x*5.0,vWaterUV.y*.18)":"vec2(vWaterPos.x*.31,vWaterPos.z*.21)"};
    vec3 n1=texture2D(normalMap,nUV+vec2(.022,-.13)*uFlowTime).xyz*2.0-1.0;
    vec3 n2=texture2D(normalMap,nUV*2.33+vec2(-.038,-.21)*uFlowTime).xyz*2.0-1.0;
    vec3 mapN=normalize(vec3((n1.xy*.7+n2.xy*.3)*normalScale,max(.25,n1.z)));
    normal=normalize(tbn*mapN);
    #endif
    ${fall?"":"float fresnel=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),4.0);diffuseColor.a=mix(diffuseColor.a,.98,fresnel*.75);"}
   `);
  };
  m.customProgramCacheKey=()=> (fall?"igualda-turbulence-v5":"anora-natural-flow-v5")+Boolean(foamTexture);mats.push(m);return m;
 }
 const rows=riverSamples(),river=material(false),falls=material(true);
 function strip(name,zs,mat,fall){
  if(zs.length<2)return;
  const p=[],uv=[],depth=[],idx=[],cols=16;
  for(let i=0;i<zs.length;i++){const z=zs[i],sec=waterSection(z);
   for(let k=0;k<=cols;k++){const u=k/cols,x=sec.left+(sec.right-sec.left)*u;
    const bump=fall?Math.sin(u*Math.PI)*(.48*Math.sin(u*19+z*.039)+.19*Math.cos(u*37-z*.081)):.012*Math.sin(u*Math.PI)*Math.sin(z*.91+u*15);
    const y=sec.level+bump;p.push(x,y,z);uv.push(u,fall?-y*.10:z*.32);depth.push(Math.max(0,y-heightAt(x,z)));}
   if(i)for(let k=0;k<cols;k++){const a=(i-1)*(cols+1)+k,b=a+1,c=a+cols+1,d=c+1;idx.push(a,c,b,b,c,d);}
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setAttribute("waterDepth",new T.Float32BufferAttribute(depth,1));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,mat);m.name=name;m.receiveShadow=true;root.add(m);geos.push(g);meshes.push(m);
 }
 const a=FALLS.crestZ,b=FALLS.baseZ;
 strip("Anora upper river",[...rows.filter(z=>z<a),a],river,false);
 const fallRows=[a,...rows.filter(z=>z>a&&z<b),b];
 strip("Igualda sculpted cascade",fallRows,falls,true);
 // A translucent outer curtain projects off the main face, with taper at crest and pool.
 // It shares the same coordinates and material flow; no changes to collision or water level.
 const curtain=material(true);curtain.transparent=true;curtain.depthWrite=false;curtain.opacity=.28;
 const compileCurtain=curtain.onBeforeCompile;
 curtain.onBeforeCompile=shader=>{compileCurtain(shader);shader.fragmentShader=shader.fragmentShader.replace("diffuseColor.a=1.0;","diffuseColor.a=opacity*smoothstep(.27,.73,streak)*sin(across*3.14159);");};
 curtain.customProgramCacheKey=()=>"igualda-spray-curtain-v5-"+Boolean(foamTexture);
 const cp=[],cu=[],cd=[],ci=[],cols=12;
 for(let i=0;i<fallRows.length;i++){const z=fallRows[i],section=waterSection(z),f=(z-a)/(b-a),taper=Math.sin(f*Math.PI);
  for(let k=0;k<=cols;k++){const u=k/cols,x=section.left+(section.right-section.left)*u;
   cp.push(x,section.level+.12,z+taper*(2.8+1.5*Math.sin(u*13+f*9)));cu.push(u,-section.level*.10);cd.push(1.0);}
  if(i)for(let k=0;k<cols;k++){const v=(i-1)*(cols+1)+k;ci.push(v,v+cols+1,v+1,v+1,v+cols+1,v+cols+2);}
 }
 const cg=new T.BufferGeometry();cg.setAttribute("position",new T.Float32BufferAttribute(cp,3));cg.setAttribute("uv",new T.Float32BufferAttribute(cu,2));cg.setAttribute("waterDepth",new T.Float32BufferAttribute(cd,1));cg.setIndex(ci);cg.computeVertexNormals();const cm=new T.Mesh(cg,curtain);cm.name="Igualda detached spray curtain";root.add(cm);meshes.push(cm);geos.push(cg);
 const lower=[b,...rows.filter(z=>z>b)];for(let i=0;i<lower.length-1;i+=160)strip("Anora downstream reach "+i,lower.slice(i,i+161),river,false);
 // World-space, soft turbulent spray. No solid billboards or white wall.
 let seed=7813;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),mg=new T.BufferGeometry(),p=[],sizes=[],phases=[];
 for(let i=0;i<230;i++){const z=b+2+rnd()*45,scale=.35+rnd()*.65;p.push(riverX(z)+(rnd()-.5)*48,riverY(z)+1+rnd()*26,z);sizes.push(12+scale*33);phases.push(rnd()*6.283);}
 mg.setAttribute("position",new T.Float32BufferAttribute(p,3));mg.setAttribute("mistSize",new T.Float32BufferAttribute(sizes,1));mg.setAttribute("phase",new T.Float32BufferAttribute(phases,1));
 const mm=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),uTime:time},vertexShader:`uniform float uTime; attribute float mistSize;attribute float phase;varying float vFade;
 #include <fog_pars_vertex>
 void main(){vec3 p=position;float cycle=fract(uTime*.07+phase/6.283);p.y+=cycle*18.;p.x+=sin(uTime*.27+phase)*5.;p.z+=cycle*8.;vFade=sin(cycle*3.14159);vec4 mvPosition=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;gl_PointSize=clamp(mistSize*650./max(1.,-mvPosition.z),2.,110.);
 #include <fog_vertex>
 }`,fragmentShader:`varying float vFade;
 #include <fog_pars_fragment>
 void main(){float r=length(gl_PointCoord-.5)*2.;float alpha=pow(max(0.,1.-r),2.1)*.24*vFade;gl_FragColor=vec4(.70,.78,.79,alpha);
 #include <fog_fragment>
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});const mist=new T.Points(mg,mm);mist.name="Igualda turbulent plunge spray";root.add(mist);meshes.push(mist);geos.push(mg);mats.push(mm);
 return {update(dt){time.value=(time.value+Math.max(0,Math.min(.1,dt||0)))%10000;},dispose(){root.remove(...meshes);geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());norm.dispose();foamTexture?.dispose();}};
}
