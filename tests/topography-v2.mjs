import assert from "node:assert/strict";
import {heightAt,riverX,riverY,riverHalfWidth,FALLS,PADS,gridAxis} from "../elea/modules/topography.js";
assert.ok(Math.abs(riverY(FALLS.crestZ)-riverY(FALLS.baseZ)-805)<1);
for(let z=-150;z<=150;z+=2){assert.ok(heightAt(riverX(z),z)<riverY(z)-1);assert.ok(heightAt(riverX(z)+riverHalfWidth(z)+8,z)>riverY(z));assert.ok(riverY(z+2)<riverY(z));}
for(const [x,z,hx,hz] of PADS)for(const dx of [-hx/2,0,hx/2])for(const dz of [-hz/2,0,hz/2])assert.ok(Math.abs(heightAt(x+dx,z+dz)-heightAt(x,z))<.01);
const axis=gridAxis(-3600,3600,-140,140);assert.ok(axis.every((v,i)=>!i||v>axis[i-1]));
console.log("Palancar V2 numerical checks passed");
