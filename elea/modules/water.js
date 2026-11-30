import {riverX,riverY,riverHalfWidth,FALLS,riverSamples} from "./topography.js";
export function buildWater(T,root){
 const geos=[],mats=[],meshes=[],time={value:0};const size=128,data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const u=x/size*6.283,v=y/size*6.283,i=(y*size+x)*4;data[i]=128+24*Math.cos(u*5+v*3)+15*Math.cos(u*11-v*7);data[i+1]=128+28*Math.sin(v*6-u*3)+14*Math.sin(v*13+u*7);data[i+2]=245;data[i+3]=255;}
 const norm=new T.DataTexture(data,size,size,T.RGBAFormat);norm.wrapS=norm.wrapT=T.RepeatWrapping;norm.magFilter=T.LinearFilter;norm.minFilter=T.LinearMipmapLinearFilter;norm.generateMipmaps=true;norm.needsUpdate=true;
 function mat(fall){const m=new T.MeshStandardMaterial({color:fall?0xc9dbdb:0x587977,roughness:fall?.38:.23,metalness:.08,normalMap:norm,normalScale:new T.Vector2(.65,.65),side:T.DoubleSide});
 m.onBeforeCompile=s=>{s.uniforms.uFlowTime=time;s.vertexShader="varying vec2 vFlow;\n"+s.vertexShader;s.vertexShader=s.vertexShader.replace("#include <uv_vertex>","#include <uv_vertex>\nvFlow=uv;");s.fragmentShader="uniform float uFlowTime; varying vec2 vFlow;\n"+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
 float a=vFlow.x;float b=vFlow.y;float streak=sin(a*53.0+sin(b*.19-uFlowTime*2.3)*2.0)*.5+.5;float rip=sin(b*2.6-uFlowTime*4.0+a*19.0)*.5+.5;
 float foam=${fall?"smoothstep(.54,.91,streak)*.78+.22*rip":"smoothstep(.76,.98,abs(a*2.0-1.0))*smoothstep(.62,.95,rip)*.7+smoothstep(.90,.995,streak*rip)*.22"};
 diffuseColor.rgb=mix(diffuseColor.rgb*(.79+.28*rip),vec3(.72,.84,.83),clamp(foam,0.0,1.0));`);};m.customProgramCacheKey=()=>fall?"igualda-flow-v2":"anora-flow-v2";mats.push(m);return m;}
 const zs=riverSamples(),r=mat(false),f=mat(true);
 function strip(name,rows,m){const p=[],uv=[],idx=[];for(let i=0;i<rows.length;i++){const z=rows[i],x=riverX(z),w=riverHalfWidth(z)*.93;for(let k=0;k<=8;k++){const u=k/8;p.push(x+(u*2-1)*w,riverY(z)+.10,z);uv.push(u,z*.12);}if(i)for(let k=0;k<8;k++){const a=(i-1)*9+k,b=a+1,c=a+9,d=c+1;idx.push(a,c,b,b,c,d);}}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const mesh=new T.Mesh(g,m);mesh.name=name;mesh.receiveShadow=true;root.add(mesh);geos.push(g);meshes.push(mesh);}
 const a=FALLS.crestZ,b=FALLS.baseZ;strip("Anora upper river",[...zs.filter(z=>z<a),a],r);strip("Igualda regional cascade",[a,...zs.filter(z=>z>a&&z<b),b],f);strip("Anora lower river",[b,...zs.filter(z=>z>b)],r);
 let seed=7813;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),mg=new T.BufferGeometry(),p=[];
 for(let i=0;i<84;i++){const z=b+5+rand()*36;p.push(riverX(z)+(rand()-.5)*39,riverY(z)+2+rand()*22,z);}mg.setAttribute("position",new T.Float32BufferAttribute(p,3));
 const mm=new T.ShaderMaterial({transparent:true,depthWrite:false,fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),uTime:time},vertexShader:`uniform float uTime;
 #include <fog_pars_vertex>
 void main(){vec3 p=position;p.x+=sin(uTime*.35+position.z)*3.;p.y+=sin(uTime*.25+position.x)*1.5;vec4 mvPosition=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;gl_PointSize=clamp(6500./max(1.,-mvPosition.z),2.,95.);
 #include <fog_vertex>
 }`,fragmentShader:`
 #include <fog_pars_fragment>
 void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.78,.85,.85,pow(max(0.,1.-r),2.2)*.14);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
 }`});const mist=new T.Points(mg,mm);mist.name="Igualda soft mist";root.add(mist);meshes.push(mist);geos.push(mg);mats.push(mm);
 return {update(dt){time.value=(time.value+Math.max(0,Math.min(.1,dt||0)))%10000;norm.offset.y=-time.value*.12;},dispose(){root.remove(...meshes);geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());norm.dispose();}};
}
