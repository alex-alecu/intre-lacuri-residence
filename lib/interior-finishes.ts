import * as T from 'three';
import type {Obstacle} from './navigation';

// Vertical veneer grain with broad growth bands and narrow, irregular pores.
export function veneer(){
 const size=512,data=new Uint8Array(size*size*4);
 let seed=807;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pores=Array.from({length:size},()=>rand()**3);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x*Math.PI/256,v=y*Math.PI/256;
  const phase=u+.015*Math.sin(v+u*3)+.008*Math.cos(v*2+u*5);
  const band=10*Math.sin(phase*6)+7*Math.cos(phase*13)+6*Math.sin(phase*49);
  const pore=pores[Math.floor(512+phase*256/Math.PI)%size];
  const value=Math.min(255,235+band-39*pore+14*rand());
  data.set([value,value,value,255],(y*size+x)*4);
 }
 const map=new T.DataTexture(data,size,size);
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;
 map.anisotropy=4;map.needsUpdate=true;
 return map;
}

// Bake the short-range shadow at the floor junctions once per layout. Keep the
// two layers separate so hiding furniture removes its shading as well.
export function floorShadows(parent:T.Group,obstacles:Obstacle[],furnished:boolean){
 const density=64,width=15*density,height=11*density;
 const pixels=new Uint8Array(width*height*4);
 for(const o of obstacles){
  if(!!o.furniture!==furnished||/Glazing|TV|wall cabinets|above window|Sliding glass panel/.test(o.name))continue;
  const cx=o.x+.4,cz=o.z+.4,w=o.w/2,d=o.d/2;
  const x0=Math.max(0,Math.floor((cx-w-.48)*density)),x1=Math.min(width,(cx+w+.48)*density);
  const y0=Math.max(0,Math.floor((cz-d-.48)*density)),y1=Math.min(height,(cz+d+.48)*density);
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
   const px=(x+.5)/density,pz=(y+.5)/density;
   if(px<.40||px>14.6||pz<.40||pz>10.3||(px<4.4&&pz<1.4)||(px>8.4&&pz>8.4))continue;
   const dx=Math.max(0,Math.abs(cx-px)-w),dz=Math.max(0,Math.abs(cz-pz)-d);
   const dist=Math.sqrt(dx*dx+dz*dz);
   const opacity=furnished?85*Math.exp(-dist*8):60*Math.exp(-dist*6)+51*Math.exp(-dist*38);
   const index=4*((height-1-y)*width+x)+3;
   pixels[index]=Math.max(pixels[index],opacity);
  }
 }
 const map=new T.DataTexture(pixels,width,height);
 map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
 const layer=new T.Mesh(new T.PlaneGeometry(15,11),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false}));
 layer.position.set(7.1,furnished?.061:.033,5.1);layer.rotation.x=-Math.PI/2;
 layer.name='Floor contact shading';parent.add(layer);
}

// A muted, illustrative horizon outside the glazing, visible only at eye level.
export function outlook(){
 const c=document.createElement('canvas');c.width=3072;c.height=768;
 const ctx=c.getContext('2d')!;
 const sky=ctx.createLinearGradient(0,0,0,768);
 if(sky){
  sky.addColorStop(0,'#83b1d1');sky.addColorStop(.47,'#f8f6e8');sky.addColorStop(1,'#93a187');
  ctx.fillStyle=sky;ctx.fillRect(0,0,c.width,c.height);
  let seed=812;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let layer=0;layer<5;layer++){
   ctx.fillStyle=['#ccd9dc','#becfc9','#abbdac','#94ab91','#738a70'][layer];
   for(let x=0;x<c.width;x++){
    const u=x*Math.PI/1536;
    const y=355+layer*25+17*Math.sin(u*7+layer)+9*Math.sin(u*17)+rand()*5;
    ctx.fillRect(x,y,1,768-y);
   }
  }
  for(let i=0;i<180;i++){
   const x=rand()*3072,y=405+rand()*74,w=15+rand()*44;
   ctx.fillStyle=['#dad4c3','#ece4d7','#ced6cd','#bdbdaf'][i%4];
   ctx.fillRect(x,y,w,106);
   ctx.fillStyle='#849391';
   for(let dx=3;dx<w-4;dx+=8)for(let dy=6;dy<70;dy+=11)ctx.fillRect(x+dx,y+dy,4,6);
  }
  for(let i=0;i<320;i++){
   const x=rand()*3072,y=463+rand()*210,r=19+rand()*67;
   for(let j=0;j<90;j++){
    const theta=rand()*Math.PI*2,dist=rand()*r;
    const dy=Math.sin(theta)*dist;
    ctx.fillStyle='hsl('+(82+rand()*24)+' 19% '+(50-dy/r*10+rand()*14)+'%)';
    ctx.beginPath();ctx.arc(x+Math.cos(theta)*dist,y+dy,5+rand()*14,0,Math.PI*2);ctx.fill();
   }
  }
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshBasicMaterial({map,side:T.BackSide});
 const horizon=new T.Mesh(new T.CylinderGeometry(23,23,36,80,1,true),mat);
 horizon.position.set(7.1,1.3,4.7);
 return horizon;
}
