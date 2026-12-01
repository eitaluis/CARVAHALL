import {riverX,riverY,riverHalfWidth,FALLS,riverSamples,heightAt} from "./topography.js";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Geometry follows the actual triangulated riverbank, not an arbitrary ribbon width.
export function waterSection(z){
 const center=riverX(z),level=riverY(z)+.055,w=riverHalfWidth(z);
 const edge=sign=>{let a=0,b=w+9;for(let i=0;i<18;i++){const d=(a+b)*.5;if(heightAt(center+sign*d,z)<level)a=d;else b=d;}return center+sign*(b+.06);};
 return {left:edge(-1),right:edge(1),level};
}
export function buildWater(T,root){
 const geos=[],mats=[],meshes=[],time={value:0},size=128,data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const u=x/size*Math.PI*2,v=y/size*Math.PI*2,i=(y*size+x)*4;const dx=.17*Math.sin(u*4+v*3)+.12*Math.sin(u*9-v*7)+.06*Math.cos(u*17+v*13),dy=.18*Math.cos(u*4+v*3)-.10*Math.cos(u*9-v*7)+.07*Math.sin(u*17+v*13);data[i]=128+dx*127;data[i+1]=128+dy*127;data[i+2]=248;data[i+3]=255;}
 const norm=new T.DataTexture(data,size,size,T.RGBAFormat);norm.wrapS=norm.wrapT=T.RepeatWrapping;norm.magFilter=T.LinearFilter;norm.minFilter=T.LinearMipmapLinearFilter;norm.generateMipmaps=true;norm.needsUpdate=true;
 function material(fall){
  const m=new T.MeshStandardMaterial({color:fall?0xd9e5df:0x38544e,roughness:fall?.32:.19,metalness:0,normalMap:norm,normalScale:new T.Vector2(.85,.85),transparent:!fall,depthWrite:fall,side:T.DoubleSide,envMapIntensity:1.1});
  m.onBeforeCompile=s=>{
   s.uniforms.uFlowTime=time;
   s.vertexShader="attribute float waterDepth; varying vec3 vWaterPos; varying vec2 vWaterUV; varying float vWaterDepth;\n"+s.vertexShader;
   s.vertexShader=s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvWaterPos=position;vWaterUV=uv;vWaterDepth=waterDepth;");
   s.fragmentShader="uniform float uFlowTime; varying vec3 vWaterPos; varying vec2 vWaterUV; varying float vWaterDepth;\n"+s.fragmentShader;
   s.fragmentShader=s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
    float across=vWaterUV.x;float d=max(0.0,vWaterDepth);
    float streak=sin(across*88.0+sin(vWaterUV.y*.19-uFlowTime*.7)*2.4)*.5+.5;
    float waves=sin(vWaterUV.y*1.3-uFlowTime*2.3+sin(across*37.0)*1.7)*.5+.5;
    float fine=sin(vWaterUV.y*3.7-uFlowTime*3.9+across*63.0)*.5+.5;
    float edge=1.0-smoothstep(.06,.42,d);
    float foam=${fall?"smoothstep(.30,.92,streak)*(.45+.55*waves)*.9":"edge*smoothstep(.57,.92,waves*fine)*.60 + smoothstep(.87,.99,waves*fine)*.10"};
    vec3 waterColor=${fall?"mix(vec3(.26,.36,.35),vec3(.80,.89,.87),streak)":"mix(vec3(.19,.25,.19),vec3(.025,.070,.071),smoothstep(.03,2.3,d))"};
    diffuseColor.rgb=mix(waterColor,vec3(.79,.87,.84),foam);
    diffuseColor.a=${fall?"1.0":"mix(.28,.86,smoothstep(.02,1.8,d))"};
   `);
   s.fragmentShader=s.fragmentShader.replace("#include <normal_fragment_maps>",`#ifdef USE_NORMALMAP_TANGENTSPACE
    vec2 nUV=${fall?"vec2(vWaterUV.x*5.0,vWaterUV.y*.18)":"vec2(vWaterPos.x*.31,vWaterPos.z*.21)"};
    vec3 n1=texture2D(normalMap,nUV+vec2(.022,-.13)*uFlowTime).xyz*2.0-1.0;
    vec3 n2=texture2D(normalMap,nUV*2.33+vec2(-.038,-.21)*uFlowTime).xyz*2.0-1.0;
    vec3 mapN=normalize(vec3((n1.xy*.7+n2.xy*.3)*normalScale,max(.25,n1.z)));
    normal=normalize(tbn*mapN);
    #endif
    ${fall?"":"float fresnel=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),4.0);diffuseColor.a=mix(diffuseColor.a,.97,fresnel);"}
   `);
  };
  m.customProgramCacheKey=()=>fall?"igualda-layered-flow-v3":"anora-depth-fresnel-v3";mats.push(m);return m;
 }
 const rows=riverSamples(),river=material(false),falls=material(true);
 function strip(name,zs,mat,fall){
  if(zs.length<2)return;
  const p=[],uv=[],depth=[],idx=[],cols=16;
  for(let i=0;i<zs.length;i++){const z=zs[i],sec=waterSection(z);
   for(let k=0;k<=cols;k++){const u=k/cols,x=sec.left+(sec.right-sec.left)*u;
    const bump=fall?.40*Math.sin(u*Math.PI)*Math.sin(u*29+z*.039):.012*Math.sin(u*Math.PI)*Math.sin(z*.91+u*15);
    const y=sec.level+bump;p.push(x,y,z);uv.push(u,fall?-y*.10:z*.32);depth.push(Math.max(0,y-heightAt(x,z)));}
   if(i)for(let k=0;k<cols;k++){const a=(i-1)*(cols+1)+k,b=a+1,c=a+cols+1,d=c+1;idx.push(a,c,b,b,c,d);}
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setAttribute("waterDepth",new T.Float32BufferAttribute(depth,1));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,mat);m.name=name;m.receiveShadow=true;root.add(m);geos.push(g);meshes.push(m);
 }
 const a=FALLS.crestZ,b=FALLS.baseZ;
 strip("Anora upper river",[...rows.filter(z=>z<a),a],river,false);
 strip("Igualda sculpted cascade",[a,...rows.filter(z=>z>a&&z<b),b],falls,true);
 const lower=[b,...rows.filter(z=>z>b)];for(let i=0;i<lower.length-1;i+=160)strip("Anora downstream reach "+i,lower.slice(i,i+161),river,false);
 // World-space, soft turbulent spray. No solid billboards or white wall.
 let seed=7813;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),mg=new T.BufferGeometry(),p=[],sizes=[],phases=[];
 for(let i=0;i<180;i++){const z=b+2+rnd()*45,scale=.35+rnd()*.65;p.push(riverX(z)+(rnd()-.5)*48,riverY(z)+1+rnd()*26,z);sizes.push(12+scale*33);phases.push(rnd()*6.283);}
 mg.setAttribute("position",new T.Float32BufferAttribute(p,3));mg.setAttribute("mistSize",new T.Float32BufferAttribute(sizes,1));mg.setAttribute("phase",new T.Float32BufferAttribute(phases,1));
 const mm=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),uTime:time},vertexShader:`uniform float uTime; attribute float mistSize;attribute float phase;varying float vFade;
 #include <fog_pars_vertex>
 void main(){vec3 p=position;float cycle=fract(uTime*.07+phase/6.283);p.y+=cycle*18.;p.x+=sin(uTime*.27+phase)*5.;p.z+=cycle*8.;vFade=sin(cycle*3.14159);vec4 mvPosition=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;gl_PointSize=clamp(mistSize*650./max(1.,-mvPosition.z),2.,110.);
 #include <fog_vertex>
 }`,fragmentShader:`varying float vFade;
 #include <fog_pars_fragment>
 void main(){float r=length(gl_PointCoord-.5)*2.;float alpha=pow(max(0.,1.-r),2.1)*.20*vFade;gl_FragColor=vec4(.70,.78,.79,alpha);
 #include <fog_fragment>
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});const mist=new T.Points(mg,mm);mist.name="Igualda turbulent plunge spray";root.add(mist);meshes.push(mist);geos.push(mg);mats.push(mm);
 return {update(dt){time.value=(time.value+Math.max(0,Math.min(.1,dt||0)))%10000;},dispose(){root.remove(...meshes);geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());norm.dispose();}};
}
