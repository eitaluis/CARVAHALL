// Original production interpretation. North is -Z, units are metres.
export const FALLS={crestZ:-790,baseZ:-655,height:805};
export const LOCAL_BOUNDS=[-140,-160,140,160];
export const PADS=[[-25,-8,8,7],[21,-18,8,7],[23,16,8,7],[-36,43,9,7],[34,-49,8,7],[-13,-40,10,8],[-13,39,11,9],[22,41,8,7],[8,7.5,4,4]];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
export function smooth(a,b,v){const t=clamp((v-a)/(b-a));return t*t*(3-2*t);}
const noise=(x,z)=>Math.sin(x*.013+Math.sin(z*.009)*1.7)*.48+Math.cos(z*.017-x*.006)*.32+Math.sin(x*.039+z*.031)*.13+Math.cos(z*.073-x*.048)*.07;
export const roadX=z=>1.5+2.2*Math.sin((z+95)/3.55*.09)+.8*Math.sin((z+95)/3.55*.24);
export const riverX=z=>-58+2.5*Math.sin(z*.018)+Math.sin(z*.049)+smooth(165,500,Math.abs(z))*27*Math.sin(z*.008);
export const riverHalfWidth=z=>4.7+.55*Math.sin(z*.027)+3.5*Math.exp(-Math.pow((z-FALLS.baseZ-9)/31,2))+smooth(170,500,Math.abs(z))*1.3;
export const riverY=z=>-2.3-z*.004+FALLS.height*smooth(FALLS.baseZ,FALLS.crestZ,z);
export function heightAt(x,z){
 x=clamp(x,-3600,3600);z=clamp(z,-3600,3600);
 const d=Math.abs(x-riverX(z)),w=riverHalfWidth(z),water=riverY(z);
 const near=1-smooth(.8,2.4,Math.max(Math.abs(x)/140,Math.abs(z)/160));
 let y=(1.7*Math.sin(x*.038+z*.018)+1.3*Math.cos(z*.042-x*.012)+.65*Math.sin(x*.09+z*.045)+.22*Math.sin(x*.22-z*.19))*near
 +noise(x*.8,z*.8)*10*(1-near)
 +smooth(55,360,Math.abs(x))*(15+24*(noise(x,z)+1))
 +smooth(210,1200,Math.abs(x))*(420+260*noise(x*.7,z*.75)+125*Math.sin(z*.0023+x*.004))
 +smooth(FALLS.baseZ,FALLS.crestZ,z)*(FALLS.height+45+75*noise(x*1.2,z*.7)+35*Math.sin(x*.035))
 +smooth(-900,-1800,z)*(155+240*(noise(x*.6,z*.7)+1))
 +smooth(1100,3100,z)*(90+140*(noise(x*.8,z*.65)+1))*smooth(90,700,Math.abs(x));
 if(Math.abs(z)<250)y=mix(y,.65*Math.sin(z*.025)+.32*Math.cos(z*.048),1-smooth(2.6,7.2,Math.abs(x-roadX(z))));
 y=mix(water-1.5-1.15*(1-clamp(d/w)),Math.max(y,water+.9),smooth(w*.84,w+7.2,d));
 for(const [px,pz,hx,hz] of PADS){const q=Math.max(Math.abs(x-px)-hx,Math.abs(z-pz)-hz);y=mix(y,1.15*Math.sin(px*.038+pz*.018)+.72*Math.cos(pz*.042-px*.012),1-smooth(0,4,q));}
 return y;
}
export function slopeAt(x,z){return Math.hypot((heightAt(x+1,z)-heightAt(x-1,z))*.5,(heightAt(x,z+1)-heightAt(x,z-1))*.5);}
export function surfaceWeights(x,z){
 const d=Math.abs(x-riverX(z)),w=riverHalfWidth(z),y=heightAt(x,z),s=slopeAt(x,z);
 const bank=(1-smooth(w+2,w+10,d))*(1-smooth(.7,2.5,s)),cliff=smooth(.6,2.0,s)*smooth(40,160,y);
 const forest=smooth(58,150,Math.abs(x))*(1-smooth(250,600,y))*(1-cliff)*(1-bank);
 const soil=(.28+.42*smooth(-.4,.45,noise(x*3,z*3)))*(1-forest)*(1-cliff)*(1-bank);
 return [soil,forest,bank,cliff];
}
export function gridAxis(lo,hi,localMin,localMax,extra=[]){
 const v=new Set([lo,hi,localMin,localMax,...extra]);for(let i=localMin;i<=localMax;i+=2)v.add(i);
 for(const dir of [-1,1]){let x=dir<0?localMin:localMax;for(let i=0;i<1000;i++){const d=Math.abs(x-(dir<0?localMin:localMax));x+=dir*(d<160?8:d<650?22:d<1450?48:100);if(x<=lo||x>=hi)break;v.add(x);}}
 return [...v].filter(x=>x>=lo&&x<=hi).sort((a,b)=>a-b);
}
export function riverSamples(){const out=[];for(let z=-2200;z<2200;){out.push(z);z+=z>=-840&&z<=-610?2:Math.abs(z)<210?2:10;}return [...out,2200];}
