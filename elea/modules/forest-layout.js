import {heightAt,slopeAt,riverX,riverHalfWidth,roadX,PADS,UPPER_SITES,upperClearingMask} from "./topography.js";
import {fieldMask,inFarmReserve} from "./rural-layout.js";
// Production interpretation: continuous forest belts, open cultivated valley.
// Same deterministic positions on desktop and mobile; only mesh detail changes.
export function forestSpots(){
 let seed=481131;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const spots=[];
 for(let gz=-625;gz<750;gz+=12)for(let gx=-580;gx<580;gx+=12){
  const x=gx+(rnd()-.5)*8,z=gz+(rnd()-.5)*8,d=Math.abs(x-riverX(z))-riverHalfWidth(z);
  if(d<3.5||Math.abs(x-roadX(z))<12||inFarmReserve(x,z)||fieldMask(x,z))continue;
  if(PADS.some(([a,b,hx,hz])=>Math.abs(x-a)<hx+8&&Math.abs(z-b)<hz+8))continue;
  const westernBank=x<riverX(z)&&d<23,flank=Math.abs(x)>105;
  if(!westernBank&&!flank)continue;
  const y=heightAt(x,z),s=slopeAt(x,z);
  if(y>570||s>1.05)continue;
  const canopy=Math.sin(x*.019+Math.sin(z*.014)*2)+Math.cos(z*.017-x*.007);
  const chance=westernBank?.82:canopy<-.75?.21:canopy<-.1?.64:.94;
  if(rnd()>chance)continue;
  const young=rnd()<.16;
  spots.push({x,z,y,scale:.66+rnd()*.64,yaw:rnd()*Math.PI*2,young});
 }
 // Upper glen: approved spruce models, preserve the rocky crest and natural clearing.
 for(let gz=-1570;gz<=-870;gz+=13)for(let gx=-255;gx<=280;gx+=13){
  const x=gx+(rnd()-.5)*6,z=gz+(rnd()-.5)*6;
  if(Math.abs(x-riverX(z))<riverHalfWidth(z)+7||upperClearingMask(x,z)>.02||Math.abs(x-roadX(z))<12)continue;
  if(Object.values(UPPER_SITES).some(p=>Math.hypot(x-p.x,z-p.z)<13))continue;
  const y=heightAt(x,z),s=slopeAt(x,z);
  if(y>1150||y<790||s>.65||rnd()>.78)continue;
  spots.push({x,z,y,scale:.56+rnd()*.64,yaw:rnd()*Math.PI*2,young:rnd()<.19});
 }
 return spots;
}
