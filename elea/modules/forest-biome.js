// Production interpretation: deterministic continuous woodland, not surveyed canonical geography.
const smooth=(a,b,v)=>{let t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
function hash(x,z){let n=Math.imul(x,374761393)^Math.imul(z,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
function noise(x,z){const a=Math.floor(x),b=Math.floor(z),u=smooth(0,1,x-a),v=smooth(0,1,z-b);return (hash(a,b)*(1-u)+hash(a+1,b)*u)*(1-v)+(hash(a,b+1)*(1-u)+hash(a+1,b+1)*u)*v;}
export function forestBiome(x,z,y,s,riverCenter,riverWidth){
 const d=Math.abs(x-riverCenter)-riverWidth,ax=Math.abs(x);
 if(d<3.5||s>1.02||y>1180)return {zone:"open",density:0};
 const patch=.65*noise(x/93,z/93)+.35*noise(x/31+81,z/31-26),edge=82+23*(patch-.5);
 const alpine=1-smooth(900,1180,y),slope=1-smooth(.62,1.02,s);
 let zone="open",density=0;
 if(z<-870&&y>=790&&ax<430){zone="upper";density=(.66+.31*patch)*alpine*slope;}
 else if(z>-650&&z<-320&&d>24&&ax>65){zone="ravine";density=(.77+.20*patch)*(1-smooth(465,650,y))*slope;}
 else if(x<riverCenter&&d<32){zone="riparian";density=(.64+.30*patch)*slope;}
 else if(ax>edge&&y<900){zone=ax>170?"slope":"edge";density=(zone==="slope"?(.63+.34*patch):(.35+.48*patch)*smooth(edge,132,ax))*(1-smooth(570,900,y))*slope;}
 else if(ax>400&&z<-650){zone="outer";density=(.58+.36*patch)*alpine*slope;}
 return {zone,density:Math.max(0,Math.min(1,density*(.76+.24*smooth(.17,.44,patch))))};
}