import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {rooms,shell,balconies} from './plan';
import type {Obstacle} from './navigation';
import {getLayout,type LayoutVersion} from './layouts';
import {floorShadows,outlook,veneer} from './interior-finishes';
import {buildChildRoom} from './build-child-room';
export function buildHome(artwork?:T.Texture,layout:LayoutVersion='original',guestBedOpen=false){
 const root=new T.Group(),furniture=new T.Group(),upper=new T.Group(),ceiling=new T.Group();
 root.add(furniture,upper,ceiling);upper.visible=false;ceiling.visible=false;
 const overhead=new T.Group();furniture.add(overhead);
 const fixtures:{name:string;x:number;z:number;w:number;d:number;rotation:number}[]=[];
 const obstacles:Obstacle[]=[],lights:T.PointLight[]=[],textures:T.Texture[]=[];
 const mat=(color:string,roughness=.7,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 function texture(kind:'oak'|'linen'|'stone'|'rug'){
  const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d')!;
  let seed=29;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  if(kind==='oak'){
   ctx.fillStyle='#bd976c';ctx.fillRect(0,0,512,512);
   for(let row=0;row<8;row++){const y=row*64;ctx.fillStyle=`hsl(33 35% ${58+rnd()*9}%)`;ctx.fillRect(0,y,512,63);for(let i=0;i<180;i++){ctx.strokeStyle=`rgba(${rnd()>.5?'77,45,18':'242,215,167'},${.03+rnd()*.12})`;const yy=y+rnd()*63;ctx.beginPath();ctx.moveTo(0,yy);ctx.bezierCurveTo(140,yy+rnd()*4,300,yy-rnd()*6,512,yy+1);ctx.stroke()}ctx.strokeStyle='#82644577';ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(512,y);const joint=Math.floor(rnd()*450);ctx.moveTo(joint,y);ctx.lineTo(joint,y+64);ctx.stroke()}
  }else{const base=kind==='linen'?[224,215,197]:kind==='stone'?[191,186,171]:[206,196,174];ctx.fillStyle=`rgb(${base.join(',')})`;ctx.fillRect(0,0,512,512);const data=ctx.getImageData(0,0,512,512);for(let i=0;i<data.data.length;i+=4){const n=(rnd()-.5)*(kind==='linen'?24:18);data.data[i]=base[0]+n;data.data[i+1]=base[1]+n;data.data[i+2]=base[2]+n}ctx.putImageData(data,0,0);if(kind!=='stone'){ctx.strokeStyle='#ffffff15';for(let i=0;i<512;i+=3){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,512);ctx.moveTo(0,i);ctx.lineTo(512,i);ctx.stroke()}}else{ctx.strokeStyle='#666b571c';for(let i=0;i<25;i++){ctx.beginPath();ctx.moveTo(rnd()*512,0);ctx.bezierCurveTo(rnd()*512,180,rnd()*512,300,rnd()*512,512);ctx.stroke()}}}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;textures.push(t);return t;
 }
 const oakMap=texture('oak');oakMap.repeat.set(.24,.70);const oak=mat('#ffffff',.66);oak.map=oakMap;
 const wood=mat('#b98f61',.52),plaster=mat('#eee9da',.9),trim=mat('#f5f0e6',.55),sage=mat('#85876a',.86),clay=mat('#b2785e',.9),black=mat('#343a35',.38,.3),brass=mat('#a68a55',.32,.72),white=mat('#f0efdf',.25),stone=mat('#ece4d2',.62),glass=new T.MeshPhysicalMaterial({color:'#d1e3db',transparent:true,opacity:.18,roughness:.12,metalness:.05,side:T.DoubleSide,depthWrite:false});
 const linen=mat('#f0e7d3',.97);linen.map=texture('linen');const tile=mat('#f0eddf',.75);tile.map=texture('stone');tile.map.repeat.set(2,2);
 const rugmat=mat('#efe7d6',1);rugmat.map=texture('rug');rugmat.map.repeat.set(3,3);
 const walnut=mat('#886345',.45),ivory=mat('#e5dcc8',.7),bronze=mat('#92764e',.29,.72);
 const travertine=mat('#efe2c9',.39);travertine.map=texture('stone');travertine.bumpMap=travertine.map;travertine.bumpScale=.018;
 const teak=mat('#b99568',.62);teak.map=oakMap.clone();teak.map.repeat.set(.35,.60);textures.push(teak.map);
 linen.bumpMap=linen.map;linen.bumpScale=.008;
 const olive=mat('#798065',.95),blush=mat('#d5b8a8',.97),cream=mat('#eee5d6',.98);
 olive.map=linen.map;cream.map=linen.map;blush.map=linen.map;
 const glow=new T.MeshStandardMaterial({color:'#fff1ca',emissive:'#ffd99a',emissiveIntensity:1.2});
 const horizon=layout==='social'?outlook():null;
 if(horizon){
  upper.add(horizon);
  const grain=veneer();wood.map=walnut.map=grain;
  wood.color.set('#ccaa83');walnut.color.set('#916443');olive.color.set('#69735a');
  plaster.color.set('#f5f3ed');ivory.color.set('#ede9de');
  oak.color.set('#eee8dd');oakMap.repeat.set(.41,.70);
  for(const fabric of [olive,cream,blush]){
   fabric.bumpMap=linen.map;fabric.bumpScale=.009;
  }
 }
 if(artwork)textures.push(artwork);
 function mesh(geo:T.BufferGeometry,material:T.Material,parent:T.Object3D=root){const m=new T.Mesh(geo,material);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
 function box(x:number,y:number,z:number,w:number,h:number,d:number,m:T.Material=plaster,parent:T.Object3D=root,round=0){const o=mesh(round?new RoundedBoxGeometry(w,h,d,2,Math.min(round,w/3,h/3,d/3)):new T.BoxGeometry(w,h,d),m,parent);o.position.set(x,y,z);return o}
 // Horizontal profiles keep the plan radius independent of panel thickness.
 // Local +Z is the exposed edge. Backs against partitions and adjoining modules stay square.
 function millwork(x:number,y:number,z:number,w:number,h:number,d:number,r:number,finish:T.Material,parent:T.Object3D,ends:'front'|'all'|'left'|'right'='front',cutout?:T.Path){
  const lip=Math.min(.005,h*.21),a=w/2-lip,b=d/2-lip,rad=Math.min(a,b,r-lip);
  const left=ends==='right'?0:rad,right=ends==='left'?0:rad,back=ends==='all'?rad:0;
  const outline=new T.Shape();
  outline.moveTo(-a+left,-b);outline.lineTo(a-right,-b);
  if(right)outline.absarc(a-right,-b+right,right,-Math.PI/2,0,false);
  outline.lineTo(a,b-back);
  if(back)outline.absarc(a-back,b-back,back,0,Math.PI/2,false);
  outline.lineTo(-a+back,b);
  if(back)outline.absarc(-a+back,b-back,back,Math.PI/2,Math.PI,false);
  outline.lineTo(-a,-b+left);
  if(left)outline.absarc(-a+left,-b+left,left,Math.PI,1.5*Math.PI,false);
  if(cutout)outline.holes.push(cutout);
  const geo=new T.ExtrudeGeometry(outline,{depth:h-2*lip,bevelSegments:3,bevelSize:lip,bevelThickness:lip,curveSegments:8});
  const panel=mesh(geo,finish,parent);panel.rotation.x=-Math.PI/2;panel.position.set(x,y-h/2+lip,z);
  panel.userData.radius=r;
  return panel;
 }
 function cylinder(x:number,y:number,z:number,r:number,h:number,m:T.Material,parent:T.Object3D=furniture,rTop=r){const o=mesh(new T.CylinderGeometry(rTop,r,h,32),m,parent);o.position.set(x,y,z);return o}
 function sphere(x:number,y:number,z:number,r:number,m:T.Material,parent:T.Object3D=furniture,sx=1,sy=1,sz=1){const o=mesh(new T.SphereGeometry(r,18,12),m,parent);o.position.set(x,y,z);o.scale.set(sx,sy,sz);return o}
 function obstacle(x:number,z:number,w:number,d:number,name:string,isFurniture=false){obstacles.push({x,z,w,d,name,furniture:isFurniture,...(layout==='social'&&(name.startsWith('Studio ')||name.startsWith('Kitchen ')||name==='Coffee station'||name==='Shallow kitchen drawers'||name.startsWith('Store ')||name==='Rolling shoe cabinet'||name==='Hall coat wardrobe'||name==='Entry bench'||name==='Dressing wardrobe east'||name==='Dressing wardrobe south'||name==='Bedroom storage wall')?{solid:true}:{})})}
 function footprint(points:number[][],material:T.Material,y=0,depth=.18,parent:T.Object3D=root){const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));const o=mesh(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),material,parent);o.rotation.x=-Math.PI/2;o.position.y=y-depth;return o}
 footprint(shell,oak);
 for(const b of balconies)footprint(b.points,teak,-.025,.16);
 for(const r of rooms.filter(r=>['bath','bath-right','utility'].includes(r.id)))box(r.x+r.w/2,.014,r.z+r.d/2,r.w,.027,r.d,tile);
 // Floor joints in the wet rooms.
 for(const r of rooms.filter(r=>['bath','bath-right','utility'].includes(r.id))){for(let x=r.x+.6;x<r.x+r.w;x+=.6)box(x,.03,r.z+r.d/2,.009,.005,r.d,mat('#a8a699'));for(let z=r.z+.6;z<r.z+r.d;z+=.6)box(r.x+r.w/2,.03,z,r.w,.005,.009,mat('#a8a699'))}
 function wallPart(x:number,z:number,w:number,d:number,bottom=0,top=2.7,name='Wall'){
  if(bottom<.95)box(x,(bottom+Math.min(top,.95))/2,z,w,Math.min(top,.95)-bottom,d,plaster);
  if(top>.95)box(x,(Math.max(bottom,.95)+top)/2,z,w,top-Math.max(bottom,.95),d,plaster,upper);
  if(bottom<1.65&&top>1.2)obstacle(x,z,w,d,name);
  if(bottom===0){const base=box(x,.055,z,w+.018,.11,d+.018,trim);base.castShadow=false}
 }
 type Opening={a:number;b:number;kind:'door'|'window';sill?:number;h?:number;balcony?:boolean;hinge?:'start'|'end';swing?:'reverse';pocket?:'start'|'end'};
 function wall(axis:'x'|'z',fixed:number,start:number,end:number,t:number,openings:Opening[]=[],name='Wall'){
  let cursor=start;const part=(a:number,b:number,lo=0,hi=2.7)=>{if(b-a<.001)return;wallPart(axis==='x'?(a+b)/2:fixed,axis==='x'?fixed:(a+b)/2,axis==='x'?b-a:t,axis==='x'?t:b-a,lo,hi,name)};
  for(const o of [...openings].sort((a,b)=>a.a-b.a)){
   part(cursor,o.a);const sill=o.kind==='door'?0:o.sill??0,h=o.h??2.2;
   if(sill>0)part(o.a,o.b,0,sill);part(o.a,o.b,sill+h,2.7);
   const c=(o.a+o.b)/2,w=o.b-o.a;
   const g=new T.Group();g.position.set(axis==='x'?c:fixed,0,axis==='x'?fixed:c);g.rotation.y=axis==='x'?0:Math.PI/2;upper.add(g);
   if(o.kind==='window'){
    box(-w/2+.022,sill+h/2,0,.044,h,.085,black,g);box(w/2-.022,sill+h/2,0,.044,h,.085,black,g);box(0,sill+.025,0,w,.05,.095,black,g);box(0,sill+h-.025,0,w,.05,.095,black,g);box(0,sill+h/2,0,.035,h,.065,black,g);
    const glassWidth=o.balcony?w/2:w;box(o.balcony?w/4:0,sill+h/2,0,glassWidth-.06,h-.07,.014,glass,g);
    if(!o.balcony)obstacle(axis==='x'?c:fixed,axis==='x'?fixed:c,axis==='x'?w:.09,axis==='x'?.09:w,'Glazing');
    else obstacle(axis==='x'?c+w/4:fixed,axis==='x'?fixed:c-w/4,axis==='x'?w/2:.09,axis==='x'?.09:w/2,'Sliding glass panel');
   }else{
    box(-w/2-.025,1.06,0,.055,2.15,t+.045,wood,g);box(w/2+.025,1.06,0,.055,2.15,t+.045,wood,g);box(0,2.135,0,w+.08,.065,t+.045,wood,g);
    if(name!=='Hall connection'&&o.pocket){
     // The leaf slides into a pocket frame inside the partition. Only its edge and a flush pull stay visible.
     const s=(o.pocket==='start')===(axis==='x')?-1:1;
     box(s*(w/2-.025),1.025,0,.05,2.05,.042,mat('#c1ae8f'),g).name='Pocket door edge';box(s*(w/2-.052),1.05,0,.006,.20,.03,brass,g);
    }else if(name!=='Hall connection'&&!(layout==='social'&&name==='Entry wall')){
     const hingeAtEnd=o.hinge==='end',leaf=new T.Group();leaf.position.x=hingeAtEnd?w/2-.02:-w/2+.02;leaf.rotation.y=(hingeAtEnd?1:-1)*(o.swing==='reverse'?-1:1)*Math.PI*.49;g.add(leaf);const sign=hingeAtEnd?-1:1;box(sign*(w/2-.04),1.025,0,w-.08,2.05,.04,o.balcony?glass:mat('#c1ae8f'),leaf).name='Open door leaf';box(sign*(w-.15),1.03,.05,.1,.025,.03,black,leaf);
    }
   }
   cursor=o.b;
  }part(cursor,end);
 }
 // Clear dimensions set the inner faces. All main columns are retained.
 wall('x',.8,-.4,3.6,.4,[{a:.5,b:1.4,kind:'door',h:2.2,...(layout!=='original'?{swing:'reverse' as const}:{})}],'Guest north wall');
 wall('z',3.8,-.4,1,.4);wall('x',-.2,3.6,14.6,.4,[{a:4.7,b:6.5,kind:'window'},{a:8.8,b:9.7,kind:'window',sill:1,h:1.2},{a:11.7,b:13.5,kind:'window',balcony:true}]);
 wall('z',-.2,1,9.9,.4,[{a:2.1,b:3.9,kind:'window',balcony:true},{a:5.1,b:6.9,kind:'window'},{a:8.2,b:9.1,kind:'window'}]);
 wall('z',14.4,0,8.475,.4,[{a:2.6,b:3.5,kind:'door',h:2.2,balcony:true,swing:'reverse'},{a:5.2,b:7,kind:'window'}],'East exterior wall');
 wall('x',10.1,-.4,3.95,.4);
 wall('x',10.025,3.95,8.25,.25,[{a:5.091,b:5.991,kind:'door',h:2.1},{a:6.85,b:7.75,kind:'door',h:2.1}],'Entry wall');
 // Close the original entry doors. The stair landing is outside the model.
 for(const x of [5.541,7.30]){
  const secondary=layout==='social'&&x===5.541;
  const leaf=box(x,1.055,10.025,.86,2.11,.07,secondary?ivory:mat('#656f56'),upper);
  leaf.name='Apartment entry leaf';
  obstacle(x,10.025,.9,.1,'Closed apartment entrance');
  box(x+.29,1,9.97,.12,.025,.035,brass,upper);
  if(secondary){
   box(x+.29,.98,9.980,.047,.224,.017,black,upper,.007);
   box(x+.29,.932,9.965,.023,.036,.012,brass,upper,.003);
   box(x,2.42,9.88,.914,.54,.028,walnut,upper,.007);
   for(let i=0;i<28;i++)box(x-.446+i*.033,2.42,9.861,.016,.53,.013,wood,upper,.004);
   box(x,2.16,9.852,.87,.012,.02,glow,upper);
   const light=new T.PointLight('#ffe3bf',1.2,2.5,2);
   light.position.set(x,2.35,9.12);root.add(light);lights.push(light);
   for(const hx of [5.36,7.34]){
    cylinder(hx,2.683,8.73,.11,.025,glow,upper);
   }
   const eastLight=new T.PointLight('#ffe3bf',1.2,2.6,2);
   eastLight.position.set(7.34,2.46,8.73);root.add(eastLight);lights.push(eastLight);
  }
 }
 wall('x',8.125,8.25,14.6,.25);wall('z',8.125,7.75,10.15,.25);
 wall('z',8.125,0,5.575,.25);wall('x',5.7,6.45,8.25,.25);
 wall('x',5.6375,6.075,6.45,.125);
 wall('z',6.575,5.7,9.9,.25,[{a:8.35,b:9.55,kind:'door',h:2.15}],'Hall connection');
 // Guest closure and its 90 cm hall door remain part of the proposed design.
 wall('z',3.9375,1,4.7,.125,[{a:3.4,b:4.3,kind:'door',h:2.1,swing:'reverse'}],'Guest hall door');wall('x',3.0625,4,8,.125,[{a:4.7,b:5.6,kind:'door',h:2.1,swing:'reverse'}]);
 wall('x',4.6375,0,3.875,.125,[],'Closed guest south partition');
 if(layout!=='original'){
  // Both suites: 12.5 cm partitions align with the utility and guest walls and suit standard pocket-door frames.
  // The common hall stays outside the suite. The door slides into the wall north of the opening.
  wall('x',4.6375,3.875,5,.125,[],'Suite partition');
  wall('z',4.9375,4.575,8.25,.125,[{a:6.45,b:7.45,kind:'door',h:2.15,pocket:'start'}],'Suite partition');
 }
 wall('z',6.1375,3.125,5.7,.125,[{a:3.325,b:4.125,kind:'door',h:2.1,hinge:'end'}]);
 wall('x',2.4375,8.25,10.2,.125,[{a:9.25,b:10.05,kind:'door',h:2.1,hinge:'end',swing:'reverse'}]);
 // Keep the kitchen wall intact. A pocket door leaves both balcony approaches clear.
 wall('z',10.2625,0,3.725,.125,[{a:2.6,b:3.5,kind:'door',h:2.1,pocket:layout==='social'?'start':undefined}]);
 wall('x',3.6625,10.325,14.2,.125);
 wall('x',3.6625,8.25,8.8,.125,[],'East hall partition');
 wall('x',8.1875,2.55,5,.125);wall('z',2.6125,8.25,9.9,.125);wall('z',4.9375,8.25,9.9,.125,[{a:8.35,b:9.15,kind:'door',h:2.1,...(layout==='social'?{hinge:'end' as const,swing:'reverse' as const}:{})}]);
 // Concrete columns have their own retained footprints.
 for(const [x,z,w,d]of [[0,1.1,.5,.7],[0,7.75,.5,.5],[8.125,.5,.25,1.5],[14.325,.5,.25,1.5],[14.2,8.125,.5,.7],[8.125,8.95,.25,2.4]])wallPart(x,z,w,d,0,2.7,'Retained concrete column');
 // Closed service shafts are part of the room footprint, not free floor space.
 for(const [x,z,w,d]of [[7.865,3.41,.27,.57],[8.385,.375,.27,.75],[10.5,3.86,.34,.27],[2.415,9.765,.27,.27],[4.59,9.765,.57,.27]])wallPart(x,z,w,d,0,2.7,'Service shaft');
 // Full ceilings are visible only inside.
 footprint(shell,mat('#f5f0e6',.95),2.77,.07,ceiling);
 // Balcony rails: only exposed outer edges; glass is retained at walking height.
 function rail(ax:number,az:number,bx:number,bz:number){const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz),g=new T.Group();g.position.set((ax+bx)/2,0,(az+bz)/2);g.rotation.y=-Math.atan2(dz,dx);root.add(g);box(0,.51,0,len,.95,.025,glass,g);box(0,1.0,0,len+.04,.035,.05,black,g);for(let x=-len/2;x<=len/2+.05;x+=len/Math.max(1,Math.ceil(len/1.2)))box(x,.5,0,.035,1,.04,black,g);obstacle((ax+bx)/2,(az+bz)/2,Math.abs(dx)||.06,Math.abs(dz)||.06,'Balcony guard')}
 rail(-1.7,-.7,3.6,-.7);rail(-1.7,-.7,-1.7,4.2);rail(-1.7,4.2,-.4,4.2);rail(3.6,-.7,3.6,.6);
 rail(11.5,-1.7,15.9,-1.7);rail(15.9,-1.7,15.9,3.7);rail(14.6,3.7,15.9,3.7);rail(11.5,-1.7,11.5,-.4);
 // Soft contact shadows keep furniture grounded between direct shadows.
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;const sc=shadowCanvas.getContext('2d')!,gradient=sc.createRadialGradient(64,64,3,64,64,62);gradient.addColorStop(0,'rgba(38,31,20,0.24)');gradient.addColorStop(.5,'rgba(38,31,20,0.12)');gradient.addColorStop(1,'rgba(38,31,20,0)');sc.fillStyle=gradient;sc.fillRect(0,0,128,128);const shadowTex=new T.CanvasTexture(shadowCanvas);textures.push(shadowTex);
 function contact(x:number,z:number,w:number,d:number){const m=mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}),furniture);m.rotation.x=-Math.PI/2;m.position.set(x,.039,z);m.castShadow=false}
 function group(x:number,z:number,rotation=0){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rotation;furniture.add(g);return g}
 function rectObstacle(x:number,z:number,w:number,d:number,rot:number,name:string){const c=Math.abs(Math.cos(rot)),s=Math.abs(Math.sin(rot));obstacle(x,z,w*c+d*s,w*s+d*c,name,true)}
 function rug(x:number,z:number,w:number,d:number,color=rugmat){box(x,.046,z,w,.024,d,color,furniture,.09)}
 function book(x:number,y:number,z:number,w=.17,h=.27,d=.12,parent:T.Object3D=furniture,color=clay){box(x,y,z,w,h,d,color,parent,.008);box(x,y,z+d/2+.001,w*.83,h*.88,.006,mat('#dfdacb'),parent)}
 function vase(x:number,y:number,z:number,r=.1,parent:T.Object3D=furniture){cylinder(x,y+.13,z,r,.26,white,parent,r*.67);cylinder(x,y+.26,z,r*.52,.025,mat('#9c9785'),parent)}
 function plant(x:number,z:number,scale=1,parent:T.Object3D=furniture){const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(scale);parent.add(g);if(parent===furniture)obstacle(x,z,.43*scale,.43*scale,'Plant pot',true);cylinder(0,.18,0,.18,.36,mat('#b89779'),g,.23);cylinder(0,.355,0,.19,.02,mat('#584b35'),g);for(let i=0;i<9;i++){const a=i*2.4,h=.55+i*.075,xx=Math.cos(a)*.21,zz=Math.sin(a)*.21;const curve=new T.CatmullRomCurve3([new T.Vector3(0,.3,0),new T.Vector3(xx*.4,h*.8,zz*.4),new T.Vector3(xx,h,zz)]);mesh(new T.TubeGeometry(curve,7,.009,4,false),mat('#697647'),g);const leaf=sphere(xx,h,zz,.19,mat(i%2?'#65784b':'#7f8c58'),g,.52,1.65,.16);leaf.rotation.set(Math.cos(a)*.7,a,Math.sin(a)*.7)}}
 function pendant(x:number,z:number,r=.3){cylinder(x,2.56,z,.007,.28,black,upper);cylinder(x,2.30,z,r,.25,mat('#d6b37b'),upper,r*.25);cylinder(x,2.17,z,r*.83,.018,new T.MeshStandardMaterial({color:'#fff6d0',emissive:'#ffdf9d',emissiveIntensity:1.4}),upper);const light=new T.PointLight('#ffe0b1',5,5,2);light.position.set(x,2.12,z);lights.push(light);root.add(light)}
 function art(x:number,y:number,z:number,w:number,h:number,rot=0,child=false){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=rot;upper.add(g);box(0,0,0,w+.06,h+.06,.035,wood,g);box(0,0,.025,w,h,.015,mat('#e6ddc6'),g);const disk=mesh(new T.CircleGeometry(w*.23,40),mat(child?'#d7b36f':'#a76d54'),g);disk.position.set(-w*.16,h*.13,.037);const disk2=mesh(new T.CircleGeometry(w*.34,40),mat(child?'#9ea980':'#7c8667'),g);disk2.scale.y=.6;disk2.position.set(w*.17,-h*.3,.041)}
 function beam(a:number[],b:number[],width:number,finish:T.Material,parent:T.Object3D){
  const start=new T.Vector3(...a),end=new T.Vector3(...b),delta=end.clone().sub(start);
  const o=box(0,0,0,width,delta.length(),width,finish,parent,.003);o.position.copy(start.add(end).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return o;
 }
 function botanicalPrint(x:number,y:number,z:number,w:number,h:number,panel=0,rot=0){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=rot;upper.add(g);
  box(0,0,0,w+.045,h+.045,.035,wood,g,.006);box(0,0,.021,w,h,.009,cream,g);
  const geometry=new T.PlaneGeometry(w-.055,h-.055),uv=geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)/2+panel/2);
  const face=mesh(geometry,new T.MeshStandardMaterial({color:artwork?'#ffffff':'#d8cfb9',...(artwork?{map:artwork}:{}),roughness:1}),g);face.position.z=.029;
 }
 function wovenRug(x:number,z:number,w:number,d:number){
  rug(x,z,w,d);const count=Math.round(w/.065),fringe=new T.InstancedMesh(new T.BoxGeometry(.018,.012,.09),linen,count*2),matrix=new T.Matrix4();
  for(let side=0;side<2;side++)for(let i=0;i<count;i++){matrix.makeTranslation(x-w/2+.035+i*.065,.05,z+(side?1:-1)*(d/2+.045));fringe.setMatrixAt(side*count+i,matrix)}fringe.receiveShadow=true;furniture.add(fringe);
 }
 function linenPendant(x:number,z:number){
  cylinder(x,2.56,z,.01,.26,brass,upper);
  mesh(new T.CylinderGeometry(.38,.38,.30,48,1,true),linen,upper).position.set(x,2.28,z);
  mesh(new T.CylinderGeometry(.29,.29,.18,48,1,true),linen,upper).position.set(x,2.08,z);
  cylinder(x,1.995,z,.275,.014,glow,upper);const light=new T.PointLight('#ffe1af',1.2,5,2);light.position.set(x,1.93,z);lights.push(light);root.add(light);
 }
 function ovalCoffee(x:number,z:number,w:number,d:number){
  const g=group(x,z);const top=cylinder(0,.38,0,.5,.065,walnut,g);top.scale.set(w,1,d);
  const base=cylinder(0,.19,0,.38,.33,wood,g);base.scale.set(w,1,d);
  for(let i=0;i<36;i++){const a=i*Math.PI*2/36;cylinder(Math.cos(a)*.38*w,.19,Math.sin(a)*.38*d,.012,.31,walnut,g)}
  book(-.12,.435,0,.24,.03,.20,g,cream);vase(Math.min(.20,w/2-.075),.415,-.02,.06,g);rectObstacle(x,z,w,d,0,'Coffee table');contact(x,z,w+.3,d+.3);
 }
 function chair(x:number,z:number,rot=0,color=sage,desk=false,name='Chair'){const g=group(x,z,rot);box(0,.47,0,.5,.13,.49,color,g,.075);box(0,.72,-.20,.5,.50,.12,color,g,.07);if(desk){cylinder(0,.25,0,.035,.43,black,g);for(let i=0;i<5;i++){const a=i*Math.PI*2/5,o=box(Math.sin(a)*.12,.07,Math.cos(a)*.12,.035,.035,.28,black,g);o.rotation.y=a;cylinder(Math.sin(a)*.25,.05,Math.cos(a)*.25,.033,.035,black,g)}}else for(const xx of [-.18,.18])for(const zz of [-.17,.17])box(xx,.23,zz,.035,.44,.035,wood,g);rectObstacle(x,z,.55,.58,rot,name);contact(x,z,.8,.8);return g}
 function desk(x:number,z:number,rot=0,w=1.5,name='Office desk'){const g=group(x,z,rot);if(layout==='social')millwork(0,.755,0,w,.055,.68,.10,wood,g).name='Curved desktop';else box(0,.755,0,w,.055,.68,wood,g,.018);for(const xx of [-w/2+.09,w/2-.09]){if(name==='Gaming worktop'&&xx<0)continue;box(xx,.37,0,.04,.73,.56,black,g);box(xx,.73,0,.035,.035,.61,black,g)}box(0,1.09,-.18,.62,.36,.035,black,g,.014);box(0,1.09,-.158,.57,.31,.009,mat('#68767a',.35),g);box(0,.89,-.18,.04,.22,.035,black,g);box(0,.798,-.13,.24,.015,.15,black,g);box(0,.796,.15,.4,.018,.14,mat('#a3a5a0'),g,.008);box(.31,.798,.17,.07,.025,.1,black,g,.018);book(-w/2+.20,.78,-.10,.21,.026,.29,g,sage);cylinder(.52,.83,-.15,.047,.11,white,g);rectObstacle(x,z,w,.68,rot,name);contact(x,z,w+.3,1);return g}
 function wardrobe(x:number,z:number,w:number,d:number,rot=0){const g=group(x,z,rot);box(0,1.17,0,w,2.34,d,wood,g,.012);const count=Math.round(w/.55);for(let i=0;i<count;i++){box(-w/2+(i+.5)*w/count,1.19,d/2+.013,w/count-.018,2.25,.025,mat('#c9bea6'),g,.008);box(-w/2+(i+.85)*w/count,1.14,d/2+.038,.012,.32,.016,brass,g)}rectObstacle(x,z,w,d,rot,'Wardrobe');contact(x,z,w+.25,d+.3)}
 function bed(x:number,z:number,w:number,d:number,rot=0,child=false){const g=group(x,z,rot),h=child?.24:.43;
  if(layout==='social')millwork(0,h-.12,0,w+.13,.26,d+.12,.105,wood,g);else box(0,h-.12,0,w+.13,.26,d+.12,wood,g,.045);box(0,h+.06,0,w,.24,d,linen,g,.1);box(0,child?.48:.67,-d/2-.045,w+.18,child?.85:1.25,.12,child?wood:sage,g,.04);
  box(0,h+.195,d*.18,w+.015,.10,d*.63,child?blush:mat('#d2c9b4'),g,.065);
  for(let i=0;i<(child?1:2);i++){const xx=child?0:(i?1:-1)*w*.24;box(xx,h+.23,-d*.31,w*(child?.72:.43),.18,.43,linen,g,.1)}
  box(0,h+.25,d*.36,w+.04,.035,.43,child?mat('#9ba887'):mat('#a1866b'),g,.035);
  if(child){
   for(const xx of [-w/2-.035,w/2+.035])for(const zz of [-d/2,d/2])box(xx,.89,zz,.045,1.64,.045,wood,g,.006);
   for(const zz of [-d/2,d/2])for(const xx of [-w/2-.035,w/2+.035]){
    beam([xx,1.70,zz],[0,2.12,zz],.045,wood,g);
    beam([xx,1.685,zz-.025],[0,2.105,zz-.025],.010,glow,g);
   }
   beam([0,2.12,-d/2],[0,2.12,d/2],.045,wood,g);
   for(const xx of [-w/2-.035,w/2+.035])beam([xx,1.70,-d/2],[xx,1.70,d/2],.035,wood,g);
   for(const zz of [-.48,.48]){box(-w/2-.07,.15,zz,.025,.22,.88,cream,g,.012);box(-w/2-.085,.21,zz,.016,.025,.22,wood,g,.005)}
  }
  rectObstacle(x,z,w+.18,d+.21,rot,child?'Child bed':'Bed');contact(x,z,w+.55,d+.45);return g
 }
 function bedside(x:number,z:number){cylinder(x,.25,z,.23,.5,wood);cylinder(x,.52,z,.24,.04,stone);cylinder(x,.63,z,.045,.2,brass);cylinder(x,.80,z,.12,.19,linen,furniture,.09);obstacle(x,z,.48,.48,'Bedside table',true)}
 function sofa(x:number,z:number,w:number,rot=0,color=linen,depth=1){const g=group(x,z,rot);g.scale.z=depth;box(0,.30,0,w,.42,.90,color,g,.12);box(0,.67,-.37,w,.57,.19,color,g,.085);for(const xx of [-w/2+.1,w/2-.1])box(xx,.52,.02,.2,.52,.94,color,g,.085);const count=w<2?2:3;for(let i=0;i<count;i++)box(-w*.40+(i+.5)*w*.8/count,.535,.025,w*.8/count-.012,.16,.65,color,g,.07);for(const xx of [-w*.29,w*.3]){const p=box(xx,.78,-.21,.40,.40,.16,xx<0?cream:blush,g,.09);p.rotation.z=xx<0?-.16:.12;p.rotation.x=.14}
  box(-w*.33,.615,.18,.42,.025,.63,cream,g,.025);box(-w*.33,.36,.467,.42,.48,.025,cream,g,.015);
  rectObstacle(x,z,w,depth,rot,'Sofa');contact(x,z,w+.4,depth+.4);return g
 }
 function diningCornerSofa(){
  // Keep full seat depth in both wings of the compact 2.10 by 1.65 m corner sofa.
  const x=10.525,z=5.85,rotation=Math.PI;
  const main=group(x,z,rotation);main.name='Dining corner sofa';
  box(0,.30,0,2.10,.42,.85,olive,main,.095);box(0,.70,.35,2.10,.60,.15,olive,main,.065);
  box(-.97,.53,0,.16,.48,.85,olive,main,.06);box(.965,.70,0,.17,.60,.85,olive,main,.06);
  for(const xx of [-.61,0,.61])box(xx,.535,-.04,.58,.16,.61,olive,main,.065);
  for(const xx of [-.55,.12])box(xx,.80,.225,.42,.36,.15,cream,main,.07);
  box(-.50,.63,-.13,.42,.025,.55,linen,main,.02);
  rectObstacle(x,z,2.10,.85,rotation,'Sofa');contact(x,z,2.3,1.05);
  const side=group(x-.625,z+.825,rotation);side.name='Dining sofa return';
  box(0,.30,0,.85,.42,.80,olive,side,.095);box(.35,.70,0,.15,.60,.80,olive,side,.065);
  box(0,.53,-.315,.85,.48,.17,olive,side,.06);
  box(-.04,.535,.07,.61,.16,.62,olive,side,.065);
  box(.225,.80,.12,.15,.36,.40,blush,side,.065);
  rectObstacle(x-.625,z+.825,.85,.80,rotation,'Sofa return');contact(x-.625,z+.825,1.05,1.00);
  fixtures.push({name:'Dining corner sofa',x,z:z+.40,w:2.10,d:1.65,rotation});
 }
 function storage(x:number,z:number,w:number,d:number,rot=0,h=2.54,name='Storage cabinet',finish=ivory){
  const g=group(x,z,rot);g.name=name;box(0,h/2,0,w,h,d,walnut,g,.014);box(0,.055,d/2+.003,w-.07,.10,.014,black,g);
  const count=Math.max(1,Math.round(w/.58));
  for(let i=0;i<count;i++){const xx=-w/2+(i+.5)*w/count;box(xx,h/2+.035,d/2+.017,w/count-.018,h-.12,.035,finish,g,.008);box(xx+w/count*.37,h*.49,d/2+.040,.010,.30,.018,bronze,g)}
  rectObstacle(x,z,w,d+.035,rot,name);contact(x,z,w+.2,d+.2);return g;
 }
 function slidingWardrobe(x:number,z:number,w:number,d:number,name:string){
  const g=group(x,z,Math.PI/2);g.name=name;
  // Total depth includes sliding fronts and recessed handles.
  if(layout==='social')millwork(0,1.21,-.02,w,2.40,d-.04,.048,wood,g);else box(0,1.21,-.02,w,2.40,d-.04,wood,g,.012);
  for(const xx of [-w/4,w/4]){box(xx,1.48,d/2-.025,w/2-.024,1.76,.030,ivory,g,.009);box(xx+w/4-.13,1.43,d/2-.007,.016,.30,.012,brass,g,.005);box(xx,.32,d/2-.026,w/2-.024,.43,.030,ivory,g,.009);box(xx,.43,d/2-.008,.22,.016,.012,brass,g,.004)}
  rectObstacle(x,z,w,d,Math.PI/2,name);contact(x,z,d+.23,w+.25);
  fixtures.push({name,x,z,w,d,rotation:Math.PI/2});
 }
 function sinkProfile(cx:number,cy:number,a:number,b:number){
  const path=new T.Path(),r=.043;
  path.moveTo(cx-a+r,cy-b);
  path.lineTo(cx+a-r,cy-b);path.absarc(cx+a-r,cy-b+r,r,-Math.PI/2,0,false);
  path.lineTo(cx+a,cy+b-r);path.absarc(cx+a-r,cy+b-r,r,0,Math.PI/2,false);
  path.lineTo(cx-a+r,cy+b);path.absarc(cx-a+r,cy+b-r,r,Math.PI/2,Math.PI,false);
  path.lineTo(cx-a,cy-b+r);path.absarc(cx-a+r,cy-b+r,r,Math.PI,1.5*Math.PI,false);
  return path;
 }
 function sink(x:number,y:number,z:number,w:number,d:number,rot=0,parent:T.Object3D=furniture){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=rot;parent.add(g);
  if(layout==='social'&&parent===furniture&&x>10){
   const steel=mat('#797f79',.34,.42);
   const sides=new T.Shape(sinkProfile(0,0,w/2+.006,d/2+.006).getPoints());
   sides.holes.push(sinkProfile(0,0,w/2,d/2));
   const bowl=mesh(new T.ExtrudeGeometry(sides,{depth:.157,bevelEnabled:false}),steel,g);
   bowl.rotation.x=-Math.PI/2;bowl.position.y=-.194;
   millwork(0,-.193,0,w,.009,d,.043,steel,g,'all');
   cylinder(0,-.186,0,.043,.005,bronze,g);cylinder(0,-.182,0,.031,.004,black,g);
   cylinder(0,.011,-d/2-.045,.024,.027,bronze,g);
   cylinder(.105,.046,-d/2-.042,.017,.089,bronze,g);
   box(.105,.093,-d/2-.018,.015,.008,.075,bronze,g);
  }else{
   box(0,0,0,w,.025,d,white,g,.075);box(0,.006,0,w-.09,.025,d-.09,mat('#aaa99c',.35),g,.06);box(0,-.015,0,w-.14,.03,d-.14,white,g,.05);
  }
  const curve=new T.CatmullRomCurve3([new T.Vector3(0,.02,-d/2-.045),new T.Vector3(0,.28,-d/2-.045),new T.Vector3(0,.32,-.06),new T.Vector3(0,.22,.02)]);
  mesh(new T.TubeGeometry(curve,18,.012,8,false),bronze,g);return g;
 }
 function grandKitchen(){
  const x=12.43,z=4.105,w=3.34,d=.68,g=group(x,z);g.name='Kitchen counter';
  box(0,.44,0,w,.84,d,walnut,g);box(0,.055,.33,w-.08,.10,.03,black,g);
  for(let i=0;i<6;i++){const xx=-w/2+(i+.5)*w/6;for(let row=0;row<3;row++){box(xx,.24+row*.25,d/2+.012,w/6-.016,.232,.025,ivory,g,.009);box(xx,.345+row*.25,d/2+.029,w/6-.03,.012,.012,mat('#5e594c'),g)}}
  box(0,.91,0,w+.06,.07,d+.04,travertine,g,.025);for(const xx of [-w/2,w/2])box(xx,.49,0,.045,.81,d+.035,travertine,g);
  box(0,1.31,-.332,w,.76,.027,travertine,g);box(0,2.13,-.13,w,.90,.40,walnut,g,.012);
  for(let i=0;i<6;i++)box(-w/2+(i+.5)*w/6,2.13,.085,w/6-.012,.875,.025,ivory,g,.006);
  box(0,1.665,.025,w-.08,.016,.025,new T.MeshStandardMaterial({color:'#fff5d4',emissive:'#ffda99',emissiveIntensity:1.4}),g);
  box(.58,.958,0,.72,.022,.49,black,g,.022);for(const xx of [.37,.78])for(const zz of [-.13,.13]){const ring=mesh(new T.TorusGeometry(.075,.004,5,28),mat('#8a918a'),g);ring.rotation.x=-Math.PI/2;ring.position.set(xx,.972,zz)}
  box(.58,1.655,-.03,.77,.045,.24,black,g);
  sink(11.13,.96,4.08,.66,.43);
  const towers=storage(8.60,4.68,1.80,.65,Math.PI/2,2.54,'Kitchen fridge oven pantry',walnut);
  for(const yy of [.84,1.50]){box(0,yy,.358,.55,.46,.035,black,towers,.015);box(0,yy-.025,.381,.47,.29,.008,mat('#3b403a',.16),towers);box(0,yy+.14,.397,.43,.018,.028,bronze,towers);for(const xx of [-.16,.16])sphere(xx,yy+.19,.388,.013,bronze,towers)}
  box(-.42,1.34,.379,.012,.85,.025,bronze,towers);box(.43,1.3,.379,.012,.32,.025,bronze,towers);
  rectObstacle(x,z,w+.06,d+.05,0,'Kitchen counter');
  {const tray=group(13.68,4.08);box(0,.96,0,.46,.02,.30,walnut,tray,.035);cylinder(-.12,1.075,0,.075,.22,white,tray);cylinder(.10,1.04,0,.07,.15,clay,tray);vase(14.0,.95,4.27,.075);}
 }
 function grandDining(){
  const x=13.05,z=6.20,rotation=Math.PI/2,g=group(x,z,rotation);g.name='Six seat dining table';
  const point=(xx:number,zz:number)=>[x+xx*Math.cos(rotation)+zz*Math.sin(rotation),z-xx*Math.sin(rotation)+zz*Math.cos(rotation)] as const;
  wovenRug(x,z,2.05,2.9);box(0,.76,0,1.90,.065,.90,walnut,g,.045);
  const legOffset=.78,legDepth=.31;
  for(const xx of [-legOffset,legOffset])for(const zz of [-legDepth,legDepth])box(xx,.375,zz,.07,.72,.07,walnut,g,.01);
  for(const xx of [-.47,.47]){chair(...point(xx,-.58),rotation,cream,false,'Dining chair');chair(...point(xx,.42),Math.PI+rotation,cream,false,'Dining chair')}
  const endSeat=1;
  chair(...point(-endSeat,0),Math.PI/2+rotation,cream,false,'Dining chair');chair(...point(endSeat,0),-Math.PI/2+rotation,cream,false,'Dining chair');
  box(0,.80,0,1.75,.012,.30,linen,g,.012);cylinder(0,.818,0,.22,.028,wood,g);vase(0,.835,0,.09,g);cylinder(.15,.90,.02,.04,.11,glow,g);
  rectObstacle(x,z,1.90,.90,rotation,'Dining table');fixtures.push({name:'Dining table',x,z,w:1.9,d:.9,rotation});contact(x,z,1.2,2.2);
  box(x,2.65,z,.94,.035,.09,black,upper).rotation.y=rotation;
  const blueGlass=new T.MeshPhysicalMaterial({color:'#567a82',transparent:true,opacity:.45,roughness:.15,side:T.DoubleSide,depthWrite:false});
  for(const [offset,y]of [[-.38,2.14],[0,2.03],[.38,2.12]]){const [xx,zz]=point(offset,0);cylinder(xx,(2.63+y+.15)/2,zz,.006,2.63-y-.15,black,upper);cylinder(xx,y,zz,.11,.28,blueGlass,upper);sphere(xx,y-.02,zz,.04,glow,upper)}
  const light=new T.PointLight('#ffddb2',1.2,5,2);light.position.set(x,1.94,z);lights.push(light);root.add(light);
  diningCornerSofa();wovenRug(10.70,6.70,2.8,2.50);ovalCoffee(11.25,6.98,.50,.50);
  const media=group(11.25,7.78,Math.PI);media.name='Dining media cabinet';
  box(0,.31,0,1.80,.44,.38,walnut,media,.018);
  for(const xx of [-.675,-.225,.225,.675])box(xx,.31,.20,.43,.39,.025,ivory,media,.008);
  box(0,1.36,-.185,1.82,2.60,.035,travertine,media,.008);
  const diagonal=1.80,screenW=diagonal*16/Math.hypot(16,9),screenH=diagonal*9/Math.hypot(16,9);
  box(0,1.27,-.11,screenW+.035,screenH+.035,.045,black,media,.012).name='Television';
  box(0,1.27,-.081,screenW,screenH,.008,mat('#26322e',.2),media).name='Dining TV screen';
  rectObstacle(11.25,7.78,1.82,.44,Math.PI,'Dining media cabinet');
  fixtures.push({name:'Television',x:11.25,z:7.89,w:screenW,d:.045,rotation:Math.PI});
 }
 // The 1.76 m west return lines up with the end of the hall partition.
 // From north to south: a slim pantry, breakfast counter, then the fridge beside the lounge.
 function kitchenReturn(){
  const rotation=Math.PI/2,depth=.66,x=8.60;
  const fridge=group(x,5.19,rotation);fridge.name='Kitchen fridge column';
  millwork(0,1.31,-.018,.64,2.60,.624,.038,walnut,fridge,'left');
  for(const [y,h]of [[.455,.71],[1.405,1.17],[2.31,.61]]){
   millwork(0,y,.307,.616,h-.014,.045,.02,walnut,fridge);
   box(.232,y,.333,.016,h*.46,.018,bronze,fridge,.006);
  }
  for(const y of [.062,2.563])for(let i=0;i<13;i++)box(-.24+i*.04,y,.332,.022,.042,.006,black,fridge,.002);
  rectObstacle(x,5.19,.64,.69,rotation,'Kitchen fridge column');
  fixtures.push({name:'Fridge',x,z:5.19,w:.64,d:depth,rotation});
  const larder=group(x,3.91,rotation);larder.name='Kitchen larder pull-out';
  millwork(0,1.31,-.016,.32,2.60,.628,.06,walnut,larder,'right');
  box(-.018,1.335,.31,.268,2.49,.036,walnut,larder,.012);
  box(-.018,1.18,.34,.014,.47,.02,bronze,larder,.006);
  rectObstacle(x,3.91,.32,.69,rotation,'Kitchen larder pull-out');
  const bay=group(x,4.47,rotation);bay.name='Coffee station';
  box(0,.465,-.02,.795,.87,.61,walnut,bay,.012);
  for(let i=0;i<3;i++){
   box(0,.224+i*.268,.304,.777,.246,.035,ivory,bay,.012);
   box(0,.326+i*.268,.326,.46,.012,.014,bronze,bay,.004);
  }
  millwork(0,.923,.007,.797,.044,.66,.036,travertine,bay).name='Coffee worktop';
  box(0,1.29,-.311,.796,.70,.034,travertine,bay);
  const canopy=new T.Group();canopy.position.copy(bay.position);canopy.rotation.y=rotation;overhead.add(canopy);
  box(0,2.12,-.12,.796,.98,.415,walnut,canopy,.01);
  for(const s of [-1,1])box(s*.198,2.12,.096,.382,.946,.027,ivory,canopy,.009);
  box(0,1.623,.028,.76,.018,.024,glow,canopy);
  // A compact espresso machine occupies one end of the bay.
  box(-.19,1.117,-.129,.30,.34,.24,black,bay,.03);
  box(-.19,1.253,.041,.302,.113,.142,black,bay,.031);
  box(-.19,.97,.066,.30,.044,.182,black,bay,.012);
  cylinder(-.19,1.181,.067,.053,.041,bronze,bay);
  cylinder(-.19,1.041,.068,.04,.095,white,bay,.05);
  for(const s of [-1,1])sphere(-.19+s*.062,1.26,.115,.016,brass,bay,1,1,.4);
  for(let i=0;i<2;i++){
   cylinder(.125+.152*i,1.035,-.158,.063,.18,i?clay:cream,bay);
   cylinder(.125+.152*i,1.136,-.158,.064,.022,wood,bay);
  }
  rectObstacle(x,4.47,.80,.69,rotation,'Coffee station');
  fixtures.push({name:'Coffee worktop',x,z:4.47,w:.797,d:.66,rotation});
 }
 function shaftDrawers(){
  const unit=group(10.505,4.232);unit.name='Shallow kitchen drawers';
  millwork(0,.462,-.018,.35,.865,.41,.068,walnut,unit,'left');
  for(let i=0;i<3;i++){
   box(.025,.229+i*.259,.204,.28,.238,.030,ivory,unit,.009);
   box(.025,.332+i*.259,.222,.153,.015,.008,bronze,unit,.004);
  }
  millwork(0,.923,0,.35,.044,.45,.092,travertine,unit,'left').name='Shaft return worktop';
  rectObstacle(10.505,4.232,.35,.45,0,'Shallow kitchen drawers');
 }
 function suiteKitchen(){
  const custom=layout==='social';
  // The run starts at the service shaft. A shallow pull-out larder fills the space in front of it.
  const back=3.725,front=4.445,top=2.58,shaftX0=10.33,shaftX1=10.67,runStart=custom?10.68:11.27,endX=custom?14.18:14.17,handle=mat('#5e594c');
  if(custom){kitchenReturn();shaftDrawers()}else{
  const larderW=shaftX1-shaftX0,larderD=front-3.995,larder=group((shaftX0+shaftX1)/2,3.995+larderD/2);larder.name='Kitchen larder pull-out';
  box(0,top/2,0,larderW,top,larderD,walnut,larder,.01);box(0,top/2+.02,larderD/2+.012,larderW-.018,top-.1,.025,walnut,larder,.006);box(larderW/2-.06,1.25,larderD/2+.035,.014,.55,.02,bronze,larder,.004);
  rectObstacle(larder.position.x,larder.position.z,larderW,larderD,0,'Kitchen larder pull-out');
  const fridgeW=runStart-shaftX1,fridgeD=front-back,fridge=group((shaftX1+runStart)/2,back+fridgeD/2);fridge.name='Kitchen fridge column';
  box(0,top/2,0,fridgeW,top,fridgeD,walnut,fridge,.01);
  for(const [y,h]of [[.47,.80],[1.40,1.02],[2.23,.62]])box(0,y,fridgeD/2+.012,fridgeW-.018,h-.02,.025,walnut,fridge,.006);
  for(const [y,h]of [[.72,.30],[1.20,.55],[2.05,.20]])box(fridgeW/2-.07,y,fridgeD/2+.035,.014,h,.02,bronze,fridge,.004);
  rectObstacle(fridge.position.x,fridge.position.z,fridgeW,fridgeD,0,'Kitchen fridge column');
  fixtures.push({name:'Fridge',x:fridge.position.x,z:fridge.position.z,w:fridgeW,d:fridgeD,rotation:0});
  }
  const w=endX-runStart,x=(runStart+endX)/2,z=4.105,d=.68,g=group(x,z);g.name='Kitchen counter';
  if(custom){
   box(0,.38,0,w,.72,d,walnut,g);
   box(0,.82,.325,w,.16,.03,walnut,g);
   box(0,.82,-.325,w,.16,.03,walnut,g);
   for(const sign of [-1,1])box(sign*(w/2-.012),.82,0,.024,.16,d,walnut,g);
  }else box(0,.44,0,w,.84,d,walnut,g);
  box(0,.055,.33,w-.02,.10,.03,black,g);
  // Module widths: landing, sink, dishwasher, preparation, hob with oven, landing.
  const modules:[string,number][]=[['drawers',.42],['sink',.60],['dishwasher',.60],['drawers',custom?.90:.30],['oven',.60],['drawers',.38]];
  let left=-w/2,sinkX=0,hobX=0;
  for(const [kind,mw]of modules){
   const xx=left+mw/2;
   if(kind==='drawers')for(let row=0;row<3;row++){box(xx,.24+row*.25,d/2+.012,mw-.016,.232,.025,ivory,g,.009);box(xx,.345+row*.25,d/2+.029,Math.min(.30,mw-.1),.012,.012,handle,g)}
   else if(kind==='sink'){sinkX=xx;for(const s of [-1,1])box(xx+s*mw/4,.49,d/2+.012,mw/2-.016,.73,.025,ivory,g,.009);for(const s of [-1,1])box(xx+s*.05,.80,d/2+.029,.012,.12,.012,handle,g)}
   else if(kind==='dishwasher'){box(xx,.49,d/2+.012,mw-.016,.73,.025,ivory,g,.009);box(xx,.80,d/2+.029,.30,.012,.012,handle,g)}
   else{hobX=xx;box(xx,.12,d/2+.012,mw-.016,.14,.025,ivory,g,.009);box(xx,.52,d/2+.014,mw-.016,.58,.03,black,g,.012);box(xx,.49,d/2+.031,mw-.10,.38,.006,mat('#3b403a',.16),g);box(xx,.76,d/2+.04,mw-.14,.018,.028,bronze,g,.006)}
   left+=mw;
  }
  if(custom){
   // The worktop follows the shaft instead of boxing the full depth out of the run.
   millwork(0,.923,-.009,w,.044,.722,.018,travertine,g,'front',sinkProfile(sinkX,.016,.28,.215)).name='Main worktop';
   fixtures.push({name:'Main worktop',x,z,w,d:.722,rotation:0});
  }else{
   box(.01,.91,0,w+.02,.07,d+.04,travertine,g,.025);box(w/2,.49,0,.04,.81,d+.035,travertine,g);
  }
  const uppers=new T.Group();uppers.position.set(x,0,z);overhead.add(uppers);
  box(0,1.31,-.332,w,.76,.027,travertine,uppers);box(0,2.13,-.13,w,.90,.40,walnut,uppers,.012);
  if(custom){
   let edge=-w/2;
   for(const width of [.42,.60,.60,.45,.45,.60,.38]){
    box(edge+width/2,2.13,.085,width-.012,.875,.025,ivory,uppers,.009);
    edge+=width;
   }
   for(let i=0;i<9;i++)box(-w/2+.065+i*.036,1.306,-.31,.014,.72,.012,wood,uppers,.005);
   const light=new T.PointLight('#ffe3b4',1.2,1.85,2);light.position.set(12.54,1.56,4.24);
   lights.push(light);root.add(light);
  }else for(let i=0;i<5;i++)box(-w/2+(i+.5)*w/5,2.13,.085,w/5-.012,.875,.025,ivory,uppers,.006);
  box(0,1.665,.025,w-.08,.016,.025,new T.MeshStandardMaterial({color:'#fff5d4',emissive:'#ffda99',emissiveIntensity:1.4}),uppers);
  box(hobX,.958,0,.58,.022,.50,black,g,.022);for(const xx of [-.13,.13])for(const zz of [-.12,.12]){const ring=mesh(new T.TorusGeometry(.075,.004,5,28),mat('#8a918a'),g);ring.rotation.x=-Math.PI/2;ring.position.set(hobX+xx,.972,zz)}
  box(hobX,1.655,-.03,.62,.045,.24,black,uppers);
  sink(x+sinkX,custom?.945:.96,4.08,.56,.43);
  rectObstacle(x,z,custom?w:w+.02,d+.05,0,'Kitchen counter');
  if(custom)fixtures.push({name:'Dishwasher',x:x+sinkX+.60,z,w:.6,d,rotation:0});
  fixtures.push({name:'Sink',x:x+sinkX,z:custom?4.08:z,w:.56,d:.43,rotation:0},{name:'Hob',x:x+hobX,z,w:.58,d:.50,rotation:0},{name:'Oven',x:x+hobX,z,w:.60,d,rotation:0});
  if(custom)return;
  const tray=group(endX-.2,4.02);box(0,.96,0,.30,.02,.26,walnut,tray,.03);cylinder(-.07,1.075,0,.06,.21,white,tray);cylinder(.07,1.04,0,.055,.14,clay,tray);
 }
 // Slightly pinched corners and a raised seam keep loose cushions distinct from the seat blocks.
 function cushion(x:number,y:number,z:number,w:number,h:number,d:number,finish:T.Material,parent:T.Object3D){
  const geometry=new T.BoxGeometry(2,2,2,20,20,2),p=geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   const u=p.getX(i),v=p.getY(i),f=p.getZ(i);
   const loft=Math.pow(Math.max(0,(1-u*u)*(1-v*v)),.45);
   const folds=.027*Math.sin(16*u+v*3)*Math.pow(Math.abs(v),4);
   p.setXYZ(i,u*w*.5*(1-.07*v*v-.018*Math.abs(f)),v*h*.5*(1-.06*u*u-.018*Math.abs(f)),d*.5*f*(.12+.88*loft+folds));
  }
  geometry.computeVertexNormals();
  const pillow=mesh(geometry,finish,parent);pillow.position.set(x,y,z);return pillow;
 }
 function chaiseSofa(x0:number,x1:number,backZ:number,chaiseEnd:number,color:T.Material,side:'east'|'west'='east'){
  // A 2.20 m sofa with a chaise at one end. The low chaise does not block the view of the TV.
  const s=side==='east'?1:-1,w=x1-x0,d=.95,cw=.90,cx=(x0+x1)/2,cz=backZ+d/2,cl=chaiseEnd-backZ,chaiseX=s*(w/2-cw/2),chaiseZ=-d/2+cl/2,g=group(cx,cz);g.name='Sofa with chaise';
  box(-s*cw/2,.30,.02,w-cw,.42,.90,color,g,.12);box(chaiseX,.30,chaiseZ+.02,cw,.42,cl-.04,color,g,.12);
  box(0,.67,-d/2+.095,w,.57,.19,color,g,.085);box(-s*(w/2-.10),.52,.02,.20,.52,.93,color,g,.085);
  const seatW=(w-cw-.2)/2;for(let i=0;i<2;i++)box(-s*(w/2-.2-seatW*(i+.5)),.535,.07,seatW-.012,.16,.66,color,g,.07);
  box(chaiseX,.535,chaiseZ+.1,cw-.03,.16,cl-.3,color,g,.07);
  for(const [xx,finish,rz]of [[-w*.3,cream,-.16],[.05,blush,.1],[w/2-cw/2,cream,.12]] as [number,T.Material,number][]){const p=layout==='social'?cushion(s*xx,.796,-d/2+.387,.42,.42,.18,finish,g):box(s*xx,.78,-d/2+.26,.40,.40,.16,finish,g,.09);p.rotation.z=s*rz;p.rotation.x=.14}
  box(chaiseX,.62,chaiseZ+cl/2-(layout==='social'?.25:.35),cw-.1,.025,.5,cream,g,.025);
  const mainEnd=cz+(d+.03)/2,chaiseCentre=side==='east'?x1-cw/2:x0+cw/2;
  rectObstacle(cx,cz,w,d+.03,0,'Sofa');rectObstacle(chaiseCentre,(mainEnd+chaiseEnd)/2,cw,chaiseEnd-mainEnd,0,'Sofa chaise');
  contact(cx,cz,w+.3,d+.3);contact(chaiseCentre,backZ+cl/2,cw+.3,cl+.3);
  fixtures.push({name:'Sofa with chaise',x:cx,z:cz,w,d:cl,rotation:0});
 }
 // A low trundle pulls west. The south end of the room is reserved for balcony access.
 function guestStudio(){
  const work=desk(10.68,.77,Math.PI/2,1.42,'Studio desk');work.name='Studio desk';
  chair(11.15,.85,-Math.PI/2,olive,true,'Studio chair').name='Studio chair';
  closedCabinet(10.645,2.035,1.01,.60,2.58,Math.PI/2,'Studio wardrobe',0,true);
  box(0,1.59,-.20,1.4,.04,.26,walnut,work,.008);
  box(0,1.562,-.1,1.28,.012,.014,glow,work);
  for(let i=0;i<5;i++)book(.18+i*.06,1.74,-.20,.05,.255,.17,work,[clay,cream,sage][i%3]);
  vase(-.44,1.61,-.18,.075,work);
  wovenRug(12.58,1.38,2.32,1.96);

  const width=guestBedOpen?1.60:.80, x=14.04-width/2, z=1.30;
  const bed=group(x,z);bed.name='Studio daybed';
  const back=width/2,front=-width/2;
  millwork(0,.17,0,width,.24,2.08,.063,walnut,bed,'all');
  box(back+.065,.52,0,.13,.96,2.14,walnut,bed,.028);
  for(const end of [-1,1]){
   millwork(0,.31,end*1.04,width,.50,.08,.04,walnut,bed,'all');
   box(front-.01,.18,end*.50,.032,.21,.98,wood,bed,.009);
   box(front-.031,.22,end*.50,.012,.018,.23,bronze,bed,.004);
  }
  box(0,.405,0,width,.23,2,cream,bed,.065).name='Studio mattress';
  if(guestBedOpen){
   box(0,.565,.24,width+.045,.12,1.55,linen,bed,.055);
   box(0,.624,-.44,width+.055,.065,.24,cream,bed,.025);
   for(const side of [-1,1])box(side*.39,.61,-.75,.71,.18,.40,cream,bed,.085).rotation.x=.14;
  }else{
   for(const side of [-1,1])box(.265,.74,side*.495,.22,.47,.97,linen,bed,.09).rotation.z=-.13;
   for(const [i,dz] of [-.74,-.42,.70].entries()){
    const pad=cushion(.015,.72,dz,.44,.44,.19,[olive,blush,olive][i],bed);
    pad.rotation.set(i===1?.25:-.09,Math.PI/2+(i===0?-.3:.18),-.21);
   }
  }
  const cover=guestBedOpen?.652:.543;
  box(-.02,cover,.51,width+.06,.045,.49,guestBedOpen?olive:clay,bed,.018);
  box(front-.044,cover-.14,.51,.032,.30,.49,guestBedOpen?olive:clay,bed,.012);
  for(let i=0;i<4;i++)box(-.02,cover+.024,.29+i*.018,width+.06,.004,.007,cream,bed);
  obstacle(x+.04,z,width+.18,2.16,'Studio daybed',true);
  fixtures.push({name:'Studio daybed',x,z,w:width,d:2,rotation:0});
  contact(x,z,width+.44,2.50);
  botanicalPrint(14.16,1.61,.91,.61,.82,0,-Math.PI/2);
  botanicalPrint(14.16,1.61,1.69,.61,.82,1,-Math.PI/2);
  linenPendant(12.28,1.67);
 }

 function familyDining(){
  // Rounded shoulders leave room to slide onto the bench. A central pedestal frees the corners.
  const x=13.30,z=7.10,w=1.20,d=.82,r=.21;
  const table=group(x,z);table.name='Dining table with wall bench';
  const shape=new T.Shape(),a=w/2-.012,b=d/2-.012;
  shape.moveTo(-a+r,-b);
  shape.lineTo(a-r,-b);shape.absarc(a-r,-b+r,r,-Math.PI/2,0,false);
  shape.lineTo(a,b-r);shape.absarc(a-r,b-r,r,0,Math.PI/2,false);
  shape.lineTo(-a+r,b);shape.absarc(-a+r,b-r,r,Math.PI/2,Math.PI,false);
  shape.lineTo(-a,-b+r);shape.absarc(-a+r,-b+r,r,Math.PI,1.5*Math.PI,false);
  const slab=mesh(new T.ExtrudeGeometry(shape,{depth:.027,bevelSize:.012,bevelThickness:.012,bevelSegments:4}),walnut,table);
  slab.rotation.x=-Math.PI/2;slab.position.y=.723;
  cylinder(0,.054,0,.276,.042,bronze,table,.258);
  cylinder(0,.395,0,.147,.64,walnut,table);
  for(let i=0;i<32;i++){
   const angle=i*Math.PI/16;
   cylinder(.147*Math.sin(angle),.395,.147*Math.cos(angle),.011,.638,wood,table);
  }
  box(0,.766,0,.35,.006,.80,linen,table,.003);
  vase(0,.77,0,.084,table);
  for(let i=0;i<5;i++){
   const angle=i*2.4,dx=.14*Math.sin(angle),dz=.14*Math.cos(angle),y=1.19+i*.04;
   beam([0,1,0],[dx,y,dz],.004,olive,table);
   for(let j=1;j<=3;j++){
    const t=j/3;
    sphere(dx*t,1+(y-1)*t,dz*t,.036,sage,table,.64,1.42,.19).rotation.set(.4,angle,.55);
   }
  }
  for(const dx of [-.30,.30]){
   // Bentwood back, tapered legs and an upholstered seat.
   const seat=group(x+dx,6.58);seat.name='Dining chair';
   box(0,.455,0,.465,.10,.46,cream,seat,.047);
   for(const sx of [-1,1])for(const sz of [-1,1]){
    const leg=cylinder(.18*sx,.212,.17*sz,.015,.42,walnut,seat,.024);
    leg.rotation.set(-.12*sz,0,.10*sx);
   }
   for(const sx of [-1,1])beam([sx*.19,.39,-.15],[sx*.20,.865,-.17],.03,walnut,seat);
   const arc=mesh(new T.CylinderGeometry(.31,.30,.21,32,1,true,Math.PI-.85,1.7),walnut.clone(),seat);
   arc.material.side=T.DoubleSide;arc.position.set(0,.79,.06);
   rectObstacle(x+dx,6.58,.48,.51,0,'Dining chair');contact(x+dx,6.58,.68,.65);
  }
  const bench=group(x,7.71);bench.name='Dining wall bench';
  // Bypass panels can open behind the pedestal bases without drawer travel.
  millwork(0,.21,.05,1.24,.40,.44,.058,walnut,bench,'all');
  for(const dx of [-.305,.305]){
   const face=dx<0?-.19:-.226;
   box(dx,.222,face,.617,.325,.018,wood,bench,.007);
   box(dx,.335,face-.010,.12,.012,.002,bronze,bench);
   box(dx,.445,-.05,.604,.11,.44,olive,bench,.049);
   box(dx,.765,.183,.604,.565,.135,olive,bench,.061).rotation.x=.105;
  }
  for(const [name,cz,width,depth] of [['Dining table',z,w,d],['Dining bench',7.71,1.24,.55]] as const){
   rectObstacle(x,cz,width,depth,0,name);fixtures.push({name,x,z:cz,w:width,d:depth,rotation:0});
   contact(x,cz,width+.24,depth+.2);
  }
  botanicalPrint(x-.36,1.68,7.96,.52,.68,0,Math.PI);
  botanicalPrint(x+.36,1.68,7.96,.52,.68,1,Math.PI);
  cylinder(x,2.68,z,.105,.04,bronze,upper);
  cylinder(x,2.32,z,.009,.70,bronze,upper);
  cylinder(x,1.97,z,.33,.13,bronze,upper,.065);
  sphere(x,1.899,z,.17,glow,upper,1,.50,1);
  const light=new T.PointLight('#ffdeb1',1.2,4,2);light.position.set(x,1.77,z);lights.push(light);root.add(light);
 }
 function loungeTable(sofaX:number){
  const x=sofaX+.455,z=7.235,w=.76,d=.40,g=group(x,z);g.name='Living coffee table';
  // A low capsule centred on the two straight seats. The recessed shelf faces the sofa.
  millwork(0,.419,0,w,.038,d,d/2,travertine,g,'all').name='Bullnose coffee top';
  millwork(0,.39,0,w-.032,.02,d-.03,.185,bronze,g,'all');
  millwork(0,.16,0,w-.095,.035,d-.065,.166,walnut,g,'all');
  for(const sign of [-1,1]){
   cylinder(.232*sign,.282,0,.063,.22,walnut,g);
   cylinder(.232*sign,.104,0,.071,.085,bronze,g);
   for(let i=0;i<18;i++){
    const t=i*Math.PI/9;
    cylinder(.232*sign+.062*Math.cos(t),.28,.062*Math.sin(t),.007,.205,wood,g);
   }
  }
  book(0,.193,0,.218,.028,.157,g,clay);
  book(.006,.22,0,.235,.023,.163,g,cream);
  cylinder(.144,.447,.01,.084,.016,walnut,g);
  cylinder(.144,.50,.01,.042,.09,white,g,.049);
  cylinder(.144,.546,.01,.04,.002,mat('#563d2b'),g);
  rectObstacle(x,z,w,d,0,'Coffee table');fixtures.push({name:'Coffee table',x,z,w,d,rotation:0});
  contact(x,z,w+.23,d+.25);
 }
 function suiteLiving(){
  if(layout==='social')familyDining();
  else{
  // The table points to the east window. It seats six: three chairs and a three-seat bench against the south wall.
  // The bench stops at the square column. A wall bench needs no chair clearance behind it.
  const tableX=13.05,tableZ=7.125,tableW=1.70,tableD=.85;
  const table=group(tableX,tableZ);table.name='Dining table with wall bench';
  box(0,.76,0,tableW,.065,tableD,walnut,table,.045);
  for(const xx of [-.63,.63])for(const zz of [-.26,.26])box(xx,.375,zz,.07,.72,.07,walnut,table,.01);
  box(0,.80,0,1.50,.012,.28,linen,table,.012);cylinder(0,.818,0,.22,.028,wood,table);vase(0,.835,0,.09,table);cylinder(.15,.90,.02,.04,.11,glow,table);
  rectObstacle(tableX,tableZ,tableW,tableD,0,'Dining table');fixtures.push({name:'Dining table',x:tableX,z:tableZ,w:tableW,d:tableD,rotation:0});contact(tableX,tableZ,2.0,1.15);
  const benchW=1.80,benchX=13.95-benchW/2,benchZ=8-.265,bench=group(benchX,benchZ);bench.name='Dining wall bench';
  box(0,.05,-.03,benchW-.06,.10,.40,black,bench);box(0,.25,-.04,benchW,.30,.45,walnut,bench,.018);
  for(let i=0;i<3;i++)box(-benchW/2+(i+.5)*benchW/3,.44,-.045,benchW/3-.015,.08,.43,olive,bench,.035);
  box(0,.72,.215,benchW,.46,.10,olive,bench,.04);
  box(-.52,.64,.13,.38,.32,.12,cream,bench,.06).rotation.x=-.12;box(.55,.64,.13,.36,.30,.12,blush,bench,.06).rotation.x=-.1;
  rectObstacle(benchX,benchZ,benchW,.53,0,'Dining bench');fixtures.push({name:'Dining bench',x:benchX,z:benchZ,w:benchW,d:.53,rotation:0});contact(benchX,benchZ,2.0,.7);
  for(const dx of [-.55,0,.55])chair(tableX+dx,tableZ-tableD/2-.08,0,cream,false,'Dining chair');
  box(tableX,2.65,tableZ,.94,.035,.09,black,upper);
  const blueGlass=new T.MeshPhysicalMaterial({color:'#567a82',transparent:true,opacity:.45,roughness:.15,side:T.DoubleSide,depthWrite:false});
  for(const [dx,y]of [[-.38,2.14],[0,2.03],[.38,2.12]]){const xx=tableX+dx;cylinder(xx,(2.63+y+.15)/2,tableZ,.006,2.63-y-.15,black,upper);cylinder(xx,y,tableZ,.11,.28,blueGlass,upper);sphere(xx,y-.02,tableZ,.04,glow,upper)}
  const diningLight=new T.PointLight('#ffddb2',1.2,5,2);diningLight.position.set(tableX,1.94,tableZ);lights.push(diningLight);root.add(diningLight);
  botanicalPrint(tableX-.45,1.55,7.96,.55,.74,0,Math.PI);botanicalPrint(tableX+.45,1.55,7.96,.55,.74,1,Math.PI);
  }
  // Shift the seating and TV together, preserving their alignment and viewing distance.
  // The chaise is at the west end, so the walkway to the table stays open.
  const shift=layout==='social'?.47:0,sofaX=10.265+shift;
  chaiseSofa(9.165+shift,11.365+shift,5.72,7.35,olive,'west');wovenRug(sofaX,7.2,2.2,1.35);
  if(layout==='social'){
   loungeTable(sofaX);
   // Short side drawers avoid the dining path. A recessed arm tray holds remotes.
   for(const z of [6.18,6.905]){
    box(sofaX-1.103,.30,z,.022,.234,.656,walnut,furniture,.011);
    box(sofaX-1.117,.369,z,.011,.014,.194,bronze,furniture,.005);
   }
   millwork(sofaX+.997,.791,6.344,.188,.034,.537,.075,walnut,furniture,'all');
   millwork(sofaX+.997,.809,6.344,.148,.005,.493,.06,wood,furniture,'all');
   box(sofaX+.995,.826,6.341,.046,.023,.163,black,furniture,.01);
   cylinder(sofaX+.995,.84,6.292,.014,.004,bronze,furniture);
   // An inset plinth supports the corner sofa and a stitched throw folds over the chaise.
   box(sofaX,.063,6.20,2.03,.115,.82,walnut,furniture,.025);
   box(sofaX-.650,.063,6.935,.74,.115,.66,walnut,furniture,.025);
   box(sofaX-.650,.48,7.355,.8,.32,.034,cream,furniture,.012);
   for(let i=0;i<16;i++)box(sofaX-1.020+i*.049,.302,7.36,.018,.06,.02,linen,furniture,.008);
   for(const x of [sofaX+.065,sofaX+.695]){
    const p=box(x,.731,5.996,.58,.406,.19,olive,furniture,.085);
    p.rotation.x=.18;
   }
  }
  const tv=group(sofaX,7.965,Math.PI);tv.name='Wall TV';
  // The slatted wall panel hides the cables and stops at the concrete column. It is part of the wall finish.
  const slats=new T.Group();slats.position.set(sofaX,0,7.965);slats.rotation.y=Math.PI;upper.add(slats);
  box(0,1.25,-.025,1.80,2.30,.02,walnut,slats,.004);for(let i=0;i<29;i++)box(-.84+i*.06,1.25,-.011,.03,2.30,.009,wood,slats);
  box(0,1.12,.010,1.23,.71,.03,black,tv,.008).name='Television';box(0,1.12,.0265,1.20,.675,.004,mat('#26322e',.2),tv);
  box(0,.66,.02,.95,.07,.09,black,tv,.02);
  rectObstacle(sofaX,7.965,1.80,.07,Math.PI,'Wall TV');fixtures.push({name:'Television',x:sofaX,z:7.965,w:1.23,d:.03,rotation:Math.PI});
  cylinder(sofaX,2.685,6.95,.22,.03,glow,upper);const loungeLight=new T.PointLight('#ffe0b1',1.2,5,2);loungeLight.position.set(sofaX,2.45,6.95);lights.push(loungeLight);root.add(loungeLight);
 }
 function toilet(x:number,z:number,rot=0,name='WC'){
  const g=group(x,z,rot);g.name=name;
  const body=mesh(new T.LatheGeometry([new T.Vector2(.085,.14),new T.Vector2(.11,.19),new T.Vector2(.17,.27),new T.Vector2(.22,.36),new T.Vector2(.21,.435)],36),white,g);body.scale.set(.92,1,1.24);
  const rim=new T.Shape();rim.absellipse(0,0,.208,.29,0,Math.PI*2,false,0);const hole=new T.Path();hole.absellipse(0,0,.132,.21,0,Math.PI*2,true,0);rim.holes.push(hole);
  const seat=mesh(new T.ExtrudeGeometry(rim,{depth:.037,bevelEnabled:true,bevelSize:.009,bevelThickness:.009,bevelSegments:3,curveSegments:32}),white,g);seat.rotation.x=-Math.PI/2;seat.position.y=.443;
  const inside=sphere(0,.37,0,.17,mat('#c6d0c9',.32),g,.78,.10,1.15);inside.castShadow=false;
  box(0,.59,-.31,.47,1.17,.13,travertine,g,.018);box(0,.95,-.234,.19,.11,.014,bronze,g,.011);
  const flush=box(-.035,.95,-.224,.055,.07,.009,mat('#c0ad88',.3,.6),g,.006);flush.castShadow=false;
  rectObstacle(x,z,.47,.70,rot,name);fixtures.push({name,x,z,w:.47,d:.70,rotation:rot});contact(x,z,.62,.85);
 }
 function bathTub(x:number,z:number,w:number,d:number,rot=0,name='Bath tub'){
  const g=group(x,z,rot);g.name=name;box(0,.28,0,w,.54,d,ivory,g,.065);box(0,.556,0,w+.012,.025,d+.012,white,g,.07);
  const rim=new T.Shape();rim.absellipse(0,0,w*.47,d*.465,0,Math.PI*2,false,0);const hole=new T.Path();hole.absellipse(0,0,w*.405,d*.345,0,Math.PI*2,true,0);rim.holes.push(hole);
  const top=mesh(new T.ExtrudeGeometry(rim,{depth:.055,bevelEnabled:true,bevelSize:.02,bevelThickness:.017,bevelSegments:3,curveSegments:40}),white,g);top.rotation.x=-Math.PI/2;top.position.y=.557;
  const basin=sphere(0,.575,0,1,mat('#a6bbb4',.22),g,w*.40,.014,d*.33);basin.castShadow=false;
  cylinder(w*.33,.64,-d*.40,.022,.16,bronze,g);box(w*.27,.72,-d*.40,.16,.02,.025,bronze,g,.005);
  rectObstacle(x,z,w,d,rot,name);fixtures.push({name,x,z,w,d,rotation:rot});
 }
 function vanity(x:number,z:number,w:number,d:number,rot=0){
  const g=group(x,z,rot);g.name='Bathroom vanity';box(0,.62,0,w,.43,d,walnut,g,.025);for(let i=0;i<2;i++)box(0,.515+i*.205,d/2+.015,w-.025,.18,.025,ivory,g,.015);
  box(0,.87,0,w+.025,.045,d+.025,travertine,g,.03);sink(0,.909,0,w-.04,d-.08,0,g);
  box(0,1.50,-d/2+.005,w,.95,.055,walnut,g,.10);box(0,1.5,-d/2+.04,w-.055,.895,.014,mat('#afc3b9',.10,.84),g,.10);
  box(0,1.997,-d/2+.05,w-.08,.017,.025,new T.MeshStandardMaterial({color:'#fff1c6',emissive:'#ffd292',emissiveIntensity:1.3}),g);
  rectObstacle(x,z,w,d,rot,'Bathroom vanity');return g;
 }
 function rollingCabinet(){
  // A centre swivel follows the straight ceiling guide. Casters carry the load.
  // Local +Z faces the room. Keep every detail inside the 980 x 400 mm envelope.
  const name='Rolling shoe cabinet',w=.98,d=.40,g=group(5.56,9.62,Math.PI);
  g.name=name;
  for(const x of [-.411,.411])for(const z of [-.139,.139]){
   const wheel=cylinder(x,.069,z,.043,.033,black,g);
   wheel.rotation.x=Math.PI/2;wheel.name='Locking caster';
   cylinder(x,.116,z,.017,.041,bronze,g);
  }
  // One front pedal operates the linked caster brakes in either position.
  box(0,.108,.13,.83,.021,.022,black,g,.004);
  box(0,.095,.15,.046,.026,.057,bronze,g,.004);
  const pedal=box(0,.08,.173,.168,.017,.05,bronze,g,.005);
  pedal.name='Central brake pedal';pedal.rotation.x=.18;
  for(let i=-4;i<=4;i++)box(.016*i,.089,.172,.006,.003,.035,black,g).rotation.x=.18;
  millwork(0,.153,0,w,.055,d,.047,walnut,g,'all');
  millwork(0,2.456,0,w,.048,d,.047,walnut,g,'all');
  box(0,1.306,-.184,.91,2.252,.022,wood,g);
  for(const side of [-1,1]){
   millwork(side*.458,1.306,0,.056,2.252,.39,.027,walnut,g,'all');
   for(let i=0;i<14;i++)cylinder(.481*side,1.306,-.156+i*.024,.008,2.25,wood,g);
  }
  // Shelf bays below the key niche and two closed cupboards above it.
  for(const y of [.404,.632,.86,1.19,1.48,1.78,2.08]){
   box(0,y,-.007,.864,.022,.344,wood,g);
  }
  for(const [low,high] of [[.18,.86],[1.19,2.08],[2.08,2.432]]){
   for(const side of [-1,1]){
    box(side*.214,(low+high)/2,.179,.421,high-low-.009,.024,ivory,g,.006).name='Closed storage front';
    const y=low<1?.73:low+.125;
    box(side*.038,y,.194,.016,.165,.009,bronze,g,.004);
   }
  }
  // Recessed handhold and a shallow lipped tray keep the centre clear for pulling.
  box(0,1.026,-.16,.858,.31,.022,walnut,g);
  for(let i=0;i<34;i++)box(-.4125+i*.025,1.026,-.142,.012,.305,.014,wood,g,.003);
  box(0,.879,0,.864,.02,.376,travertine,g,.005);
  box(0,.903,.184,.858,.032,.009,bronze,g,.003);
  for(const x of [-.186,.186])box(x,1.13,.124,.022,.10,.024,bronze,g,.005);
  cylinder(0,1.085,.124,.014,.39,bronze,g).rotation.z=Math.PI/2;
  const shadow=mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}),g);
  shadow.rotation.x=-Math.PI/2;shadow.position.y=.038;shadow.castShadow=false;
  const track=new T.Group();track.name='West hall ceiling guide';upper.add(track);
  const x0=5.56,z0=9.62,dx=.65,dz=-1.83;
  const rail=box(x0+dx/2,2.683,z0+dz/2,.055,.034,Math.hypot(dx,dz)+.095,ivory,track,.004);
  rail.rotation.y=Math.atan2(dx,dz);
  const channel=box(rail.position.x,2.664,rail.position.z,.018,.005,Math.hypot(dx,dz)+.058,bronze,track);
  channel.rotation.y=rail.rotation.y;
  const swivel=cylinder(0,2.571,0,.024,.185,bronze,g);
  swivel.name='Guide swivel';
  cylinder(0,2.492,0,.075,.024,walnut,g);
  rectObstacle(x0,z0,w,d,Math.PI,name);
  const obstacleBox=obstacles[obstacles.length-1];
  return (progress:number)=>{
   const a=Math.min(1,Math.max(0,(progress-.18)/.50))*Math.PI/2;
   const x=x0+dx*progress,z=z0+dz*progress;
   g.position.set(x,0,z);g.rotation.y=Math.PI+a;
   track.visible=furniture.visible;
   Object.assign(obstacleBox,{x,z,oriented:{w,d,angle:a},w:w*Math.cos(a)+d*Math.sin(a),d:d*Math.cos(a)+w*Math.sin(a)});
  };
 }
 function eastArrival(){
  // Recess the seat and hooks into the south end of the existing coat run.
  slidingWardrobe(6.93,6.42,1.04,.42,'Hall coat wardrobe');
  const g=group(6.93,7.33,Math.PI/2);g.name='Entry shoe bench';
  box(0,1.21,-.19,.74,2.38,.028,walnut,g);
  for(let i=0;i<23;i++)box(-.352+i*.032,1.20,-.169,.015,1.41,.016,wood,g,.003);
  millwork(0,.232,0,.74,.38,.42,.065,walnut,g);
  millwork(0,.456,0,.74,.085,.42,.065,olive,g);
  box(0,.235,.204,.593,.30,.015,wood,g,.007);
  box(0,.342,.216,.148,.014,.011,bronze,g,.005);
  for(const x of [-.22,0,.22]){
   box(x,1.55,-.12,.025,.025,.10,bronze,g,.005);
   box(x,1.58,-.079,.024,.075,.024,brass,g,.005);
  }
  millwork(0,2.15,-.015,.74,.52,.39,.04,walnut,g);
  box(0,2.15,.188,.66,.47,.02,ivory,g,.006);
  box(0,1.885,.13,.60,.008,.016,glow,g);
  rectObstacle(6.93,7.33,.74,.44,Math.PI/2,'Entry bench');
  box(7.977,1.53,8.48,.022,1.24,.68,mat('#c3cabd',.14,.8),upper,.01);
 }
 function storeRoom(){
  // Preserve the washer connection in the south-west corner. Flat doors hide the machine.
  const laundry=group(3.44,9.52,Math.PI);laundry.name='Store washer cabinet';
  box(0,.476,-.014,.60,.86,.585,white,laundry,.016).name='Washing machine';
  cylinder(0,.47,.286,.19,.031,black,laundry).rotation.x=Math.PI/2;
  for(const sign of [-1,1]){
   box(.338*sign,.50,0,.023,.93,.69,walnut,laundry);
   box(.164*sign,.49,.332,.322,.84,.022,ivory,laundry,.005).name='Closed storage front';
   box(.031*sign,.76,.348,.013,.16,.01,bronze,laundry,.004);
  }
  millwork(0,.962,0,.70,.038,.70,.032,travertine,laundry,'left');
  rectObstacle(3.44,9.52,.70,.70,Math.PI,laundry.name);
  // A removable panel gives access to the existing connections beside the machine.
  box(2.892,.493,9.524,.38,.899,.675,walnut,furniture);
  box(2.892,.493,9.179,.367,.857,.02,ivory,furniture);
  box(2.892,.962,9.52,.396,.038,.70,travertine,furniture);
  rectObstacle(2.892,9.52,.396,.70,Math.PI,'Store service panel');
  closedCabinet(4.04,9.607,.482,.54,2.60,Math.PI,'Store broom cabinet');
  // Coloured bins, folded towels and a lower handhold distinguish the open bays from the cupboards.
  function shelves(x:number,z:number,w:number,d:number,angle:number,levels:number[],name:string,linenStack=false){
   const g=group(x,z,angle);g.name=name;
   const bottom=levels[0],top=levels[levels.length-1];
   box(0,(bottom+top)/2,-d/2+.011,w,top-bottom,.022,wood,g);
   for(const side of [-1,1])box(side*(w/2-.011),(bottom+top)/2,0,.022,top-bottom,d,walnut,g);
   levels.forEach((y,i)=>{
    box(0,y,0,w,.024,d,wood,g,.005);
    if(i===levels.length-1)return;
    const h=Math.min(.235,levels[i+1]-y-.078);
    if(linenStack&&i%2===1){
     for(let j=0;j<3;j++)box(-.02,y+.047+.07*j,.005,w*.74,.069,d*.8,j===1?cream:linen,g,.029);
    }else{
     const bays=w>.76?2:1,span=(w-.08)/bays;
     for(let j=0;j<bays;j++){
      const centre=span*(j-(bays-1)/2);
      millwork(centre,y+.014+h/2,0,span-.032,h,d-.055,.027,[sage,cream,clay,linen][(i+j)%4],g,'all');
      box(centre,y+h*.68,d/2-.024,.10,.032,.008,walnut,g,.003);
      box(centre,y+h*.68,d/2-.019,.084,.019,.004,linen,g);
     }
    }
   });
   if(bottom<.2)rectObstacle(x,z,w,d,angle,name);
  }
  shelves(2.875,8.712,.866,.355,Math.PI/2,[.115,.55,.935,1.30,1.68,2.06,2.59],'Store linen shelves',true);
  shelves(3.241,9.657,1.08,.439,Math.PI,[1.34,1.74,2.15,2.59],'Store upper shelves',true);
  shelves(4.576,9.468,.54,.284,Math.PI,[.11,.54,.94,1.34,1.74,2.15,2.59],'Store shaft shelves');
  box(3.18,1.315,9.49,.91,.012,.018,glow,furniture);
  cylinder(3.77,2.67,8.78,.175,.038,glow,upper);
  const light=new T.PointLight('#ffe3bd',1.2,2.6,2);
  light.position.set(3.76,2.33,8.78);root.add(light);lights.push(light);
 }
 function correctedBathrooms(){
  bathTub(7.10,5.17,1.72,.74,0,'West bath tub');toilet(7.42,3.52,0,'West WC');vanity(7.70,4.36,.66,.50,-Math.PI/2);
  bathTub(9.365,.39,1.60,.72,0,'East bath tub');toilet(8.63,1.20,Math.PI/2,'East WC');vanity(8.525,1.94,.64,.46,Math.PI/2);
  for(const [x,z,rot]of [[6.26,4.9,0],[10.14,1.45,Math.PI]]){const g=group(x,z,rot);for(let i=0;i<6;i++)box(0,.75+i*.09,0,.035,.025,.44,bronze,g);box(.04,1.01,0,.035,.42,.32,linen,g,.015)}
 }
 function loungeChair(x:number,z:number,rot:number){
  const g=group(x,z,rot);box(0,.36,0,.82,.41,.83,cream,g,.19);box(0,.71,-.31,.83,.55,.18,cream,g,.13);for(const xx of [-.36,.36])box(xx,.57,.02,.14,.40,.84,cream,g,.10);box(0,.59,0,.63,.14,.64,cream,g,.09);for(const xx of [-.28,.28])for(const zz of [-.26,.26])cylinder(xx,.115,zz,.025,.23,wood,g,.018);box(.12,.80,-.13,.31,.30,.12,olive,g,.055);rectObstacle(x,z,.86,.88,rot,'Lounge chair');contact(x,z,1.1,1.1);
 }
 function livingMedia(){
  const g=group(3.75,7.88,Math.PI);g.name='Media cabinet';
  box(0,.33,0,2.30,.47,.38,wood,g,.02);
  for(let i=0;i<4;i++)box(-1.15+(i+.5)*2.30/4,.34,.201,2.30/4-.015,.42,.018,ivory,g,.006);
  box(0,1.31,-.185,2.31,2.56,.065,travertine,g,.01);
  for(const xx of [-1.12,1.12])box(xx,1.32,-.143,.02,2.40,.015,bronze,g);
  box(0,1.24,-.04,1.46,.84,.045,black,g,.015).name='Television';
  box(0,1.24,-.013,1.40,.7875,.008,mat('#26322e',.2),g);
  box(0,.69,-.04,.045,.26,.045,black,g);
  rectObstacle(3.75,7.88,2.31,.44,Math.PI,'Media cabinet');contact(3.75,7.88,2.55,.75);
  fixtures.push({name:'Television',x:3.75,z:7.92,w:1.46,d:.045,rotation:Math.PI});
 }
 function luxuryLiving(){
  wovenRug(2.40,6.50,3.90,2.75);sofa(2.30,5.22,3.15,0,olive);ovalCoffee(2.30,6.43,1.30,.62);loungeChair(1.90,7.64,Math.PI);loungeChair(4.80,6.65,-Math.PI/2);livingMedia();
  botanicalPrint(1.84,1.80,4.735,.63,.85,0);botanicalPrint(2.76,1.80,4.735,.63,.85,1);
  const pouf=group(4.45,5.65);sphere(0,.23,0,.28,wood,pouf,1,.80,1);rectObstacle(4.45,5.65,.56,.56,0,'Woven pouf');
  desk(1.24,9.52,Math.PI);chair(1.24,8.61,0,sage,true);storage(2.225,8.70,.84,.60,-Math.PI/2,2.54,'Office tall storage',walnut);
  const bridge=group(1.24,9.72,Math.PI);box(0,2.20,0,1.65,.72,.30,walnut,bridge,.015);for(const xx of [-.55,0,.55])box(xx,2.20,.164,.535,.69,.025,ivory,bridge,.009);box(0,1.83,.08,1.60,.018,.022,new T.MeshStandardMaterial({color:'#fff1c8',emissive:'#ffdd9b',emissiveIntensity:1.4}),bridge);
  storage(6.31,6.65,1.35,.26,-Math.PI/2,2.54,'Shallow hall storage');plant(.40,6.98,1.1);plant(.23,9.52,.7);linenPendant(2.30,6.43);
 }
 // Dimensions include the closed fronts and recessed handles.
 function closedCabinet(x:number,z:number,w:number,d:number,h:number,rot:number,name:string,bottom=0,sliding=false,mirror=false){
  const g=group(x,z,rot);g.name=name;g.userData.sliding=sliding;
  const frontSpace=sliding?.080:.036;
  if(layout==='social')millwork(0,bottom+h/2,-frontSpace/2,w,h,d-frontSpace,.034,walnut,g);else box(0,bottom+h/2,-frontSpace/2,w,h,d-frontSpace,walnut,g,.008);
  const count=sliding?Math.max(2,Math.ceil(w/1.0)):Math.max(2,Math.ceil(w/.65)),bay=w/count;
  for(let i=0;i<count;i++){
   const xx=-w/2+(i+.5)*bay,front=d/2-.018-(sliding&&i%2?.040:0);
   box(xx,bottom+h/2,front,bay-.008,h-.06,.024,mirror&&i===1?mat('#b6c5bc',.07,.90):ivory,g,.004).name='Closed storage front';
   box(xx+bay*.34,bottom+h*.51,front+.017,.012,Math.min(.34,h*.35),.010,bronze,g,.003);
  }
  if(sliding)for(const yy of [bottom+.017,bottom+h-.017])box(0,yy,d/2-.008,w-.02,.012,.012,bronze,g);
  rectObstacle(x,z,w,d,rot,name);if(bottom<.05)contact(x,z,w+.15,d+.15);
  fixtures.push({name,x,z,w,d,rotation:rot});return g;
 }
 function floatingBedside(x:number,z:number){
  // A wall-hung drawer keeps the floor clear. The small reading light has a narrow downward beam.
  const g=group(x,z);g.name='Floating bedside';
  if(layout==='social')millwork(0,.47,0,.50,.18,.38,.055,walnut,g);else box(0,.47,0,.50,.18,.38,walnut,g,.012);box(0,.47,.192,layout==='social'?.39:.46,.14,.012,ivory,g,.004);box(0,.49,.201,.14,.012,.012,bronze,g,.003);
  if(layout==='social')millwork(0,.566,0,.52,.012,.40,.072,stone,g);else box(0,.566,0,.52,.012,.40,stone,g,.004);book(-.11,.586,-.03,.20,.024,.15,g,sage);cylinder(.13,.64,.02,.045,.13,white,g,.03);
  box(0,1.22,-.18,.08,.12,.02,brass,g,.006);beam([0,1.22,-.17],[0,1.31,.03],.014,brass,g);
  cylinder(0,1.25,.05,.065,.12,brass,g,.03);cylinder(0,1.187,.05,.058,.006,glow,g);
  rectObstacle(x,z,.52,.40,0,'Bedside table');contact(x,z,.6,.5);
 }
 function continuousDressing(){
  // True tangencies between the long face, the 360 mm outside bend and the 150 mm inside cove.
  const run=group(0,0);run.name='Continuous dressing';
  const half=Math.PI/2;
  function profile(inset:number){
   const outline=new T.Shape();
   outline.moveTo(4.864,-7.725-inset);
   outline.lineTo(2.31,-7.725-inset);
   outline.absarc(2.31,-8.085,.36-inset,half,Math.PI,false);
   outline.lineTo(1.95+inset,-9.12);
   outline.absarc(1.80,-9.12,.15+inset,0,-half,true);
   outline.lineTo(.035,-9.27-inset);
   outline.lineTo(.035,-9.883);outline.lineTo(2.26,-9.883);
   outline.lineTo(2.26,-9.61);outline.lineTo(2.536,-9.61);
   outline.lineTo(2.536,-8.112);outline.lineTo(4.864,-8.112);
   outline.closePath();return outline;
  }
  function layer(outline:T.Shape,y:number,height:number,finish:T.Material,name:string){
   const geo=new T.ExtrudeGeometry(outline,{depth:height,bevelEnabled:false,curveSegments:26});
   const part=mesh(geo,finish,run);part.name=name;
   part.rotation.x=-half;part.position.y=y;return part;
  }
  layer(profile(.056),.018,.084,walnut,'Recessed plinth');
  layer(profile(.025),.102,2.50,walnut,'Continuous cabinet body');
  layer(profile(.002),.102,.009,bronze,'Lower inlay');
  layer(profile(.002),2.589,.011,bronze,'Upper inlay');
  layer(profile(0),2.60,.05,walnut,'Continuous crown');
  // Fixed curved cheeks sit flush with the coplanar sliding doors when closed.
  for(const [x,z,r,a,b,sign] of [[2.31,8.085,.36,half,Math.PI,-1],[1.80,9.12,.15,-half,0,1]]){
   const arc=new T.Shape();
   arc.absarc(x,-z,r,a,b,false);arc.absarc(x,-z,r+sign*.025,b,a,true);arc.closePath();
   const cheek=layer(arc,.117,2.466,ivory,'Curved wardrobe front');cheek.userData.radius=r;
  }
  function fronts(name:string,x:number,z:number,length:number,angle:number,count:number,mirror=-1){
   const g=group(x,z,angle);g.name=name;g.userData.coplanar=true;
   const width=length/count;
   for(let i=0;i<count;i++){
    const dx=(i+.5)*width-length/2;
    const finish=i===mirror?mat('#bbc7be',.085,.89):ivory;
    box(dx,1.35,-.0125,width-.004,2.466,.025,finish,g,.002).name='Closed storage front';
    if(i===mirror){
     for(const side of [-1,1])box(dx+side*(width/2-.006),1.35,.001,.008,2.466,.004,bronze,g);
    }else{
     const grip=dx+(i%2?1:-1)*(width/2-.045);
     box(grip,1.14,.001,.021,.425,.004,bronze,g,.002);
     box(grip,1.14,.003,.011,.404,.002,walnut,g);
    }
   }
  }
  fronts('Bedroom storage wall',3.587,7.725,2.554,Math.PI,4);
  fronts('Dressing wardrobe east',1.95,8.6025,1.035,-half,2);
  fronts('Dressing wardrobe south',.9175,9.27,1.765,Math.PI,3,1);
  // Separate footprints follow the two walls and step around the retained shaft.
  for(const [name,x,z,w,d,rotation] of [
   ['Bedroom storage wall',3.7075,7.925,2.315,.40,Math.PI],
   ['Dressing wardrobe east',2.25,8.4975,1.545,.60,-half],
   ['Dressing wardrobe south',1.1475,9.5825,2.225,.625,Math.PI],
   ['Dressing return',2.40,9.44,.28,.34,Math.PI],
  ] as const){
   rectObstacle(x,z,w,d,rotation,name);fixtures.push({name,x,z,w,d,rotation});
  }
 }
 function suiteMasterSuite(){
  // Closed storage on the east wall and opposite the bed. The wall above the bed stays clear.
  // The bed is centred on the free floor between the window wall and the new wardrobe.
  const wardrobeFront=4.275,bedX=wardrobeFront/2,bedZ=5.84,storageH=2.65;
  wovenRug(bedX,6.35,3.2,2.0);
  const mainBed=bed(bedX,bedZ,2,2);mainBed.name='Suite king bed';
  if(layout==='social'){
   for(const sign of [-1,1]){
    cushion(sign*.43,.865,-.72,.79,.43,.20,cream,mainBed).rotation.x=.20;
    cushion(sign*.38,.817,-.405,.58,.36,.19,olive,mainBed).rotation.set(.32,.08*sign,.045*sign);
    box(sign*1.017,.526,.719,.042,.355,.43,clay,mainBed,.016);
   }
   box(0,.709,.719,2.07,.041,.43,clay,mainBed,.019);
   for(let i=0;i<4;i++)box(0,.731,.552+i*.018,2.06,.003,.008,cream,mainBed);
  }
  box(bedX,.77,4.785,3.60,1.45,.12,cream,furniture,.04);
  for(let i=1;i<9;i++)box(bedX-1.8+i*.4,.77,4.848,.012,1.36,.008,linen,furniture);
  for(const side of [-1,1])floatingBedside(bedX+side*1.355,5.035);
  fixtures.push({name:'Suite king bed',x:bedX,z:bedZ,w:2,d:2,rotation:0});
  // East wall: a 60 cm wardrobe north of the door. It stands free of the pocket-door section of the wall.
  // All bedroom and dressing storage uses the same sliding fronts and the same 2.65 m top.
  closedCabinet((wardrobeFront+4.875)/2,(4.7+6.40)/2,1.70,4.875-wardrobeFront,storageH,-Math.PI/2,'Bedroom wardrobe',0,true);
  // Wall opposite the bed: 40 cm storage with pull-out rails, shelves, and drawers. About 0.78 m stays clear at the foot of the bed.
  // Sliding doors need no opening space in front of the bed.
  const storageDepth=.40,storageFront=8.125-storageDepth,dressingBack=2.55;
  if(layout==='social')continuousDressing();
  else closedCabinet((dressingBack+4.875)/2,8.125-storageDepth/2,4.875-dressingBack,storageDepth,storageH,Math.PI,'Bedroom storage wall',0,true);
  // Between the curtain and the square column: open shelves flush with the column face.
  const niche=group(.125,7.33);niche.name='Column niche shelf';
  for(const zz of [-.16,.16])box(0,1.30,zz,.25,2.60,.02,walnut,niche);box(-.115,1.30,0,.02,2.60,.30,walnut,niche);
  for(let i=0;i<6;i++)box(0,.08+i*.48,0,.25,.025,.30,walnut,niche);
  for(let i=0;i<3;i++)book(-.02,.25+i*.96,-.08+i*.05,.16,.22,.12,niche,[sage,clay,cream][i]);vase(0,1.53,.05,.06,niche);
  rectObstacle(.125,7.33,.25,.34,0,'Column niche shelf');
  if(layout!=='social'){
  closedCabinet(1.14,9.57,2.20,.60,storageH,Math.PI,'Dressing wardrobe south',0,true,true);
  // The east wardrobe meets the storage wall at one corner: the same front line, its back on the wall line, and the same top.
  // Its south end stays clear of the south wardrobe front. A flush filler closes the corner gap.
  const runEnd=9.214,runW=runEnd-storageFront;
  closedCabinet(dressingBack-.30,storageFront+runW/2,runW,.60,storageH,-Math.PI/2,'Dressing wardrobe east',0,true);
  box(dressingBack-.60+.0225,storageH/2,(runEnd+9.27)/2,.045,storageH,9.27-runEnd,walnut,furniture);
  }
  wovenRug(1.20,8.55,1.40,1.20);
  // Dressing window: a seat with deep drawers below and a cabinet above. The glass between them stays clear.
  // The seat starts at the square column and stops at the south wardrobe.
  const seat=group(.225,8.625);seat.name='Dressing window seat';
  if(layout==='social')millwork(0,.21,0,.45,.38,1.25,.04,walnut,seat,'all');else box(0,.21,0,.45,.38,1.25,walnut,seat,.01);
  for(const zz of [-.31,.31]){box(.226,.22,zz,.014,.30,.60,ivory,seat,.004);box(.236,.31,zz,.012,.012,.24,bronze,seat,.003)}
  box(0,.445,0,.44,.07,1.23,cream,seat,.03);box(-.05,.60,.46,.30,.26,.12,blush,seat,.05);
  rectObstacle(.225,8.625,.45,1.25,0,'Dressing window seat');contact(.225,8.625,.6,1.4);
  const overWindow=group(.20,8.629);overhead.add(overWindow);overWindow.name='Dressing cabinet above window';
  box(0,2.45,0,.40,.46,1.258,walnut,overWindow,.008);for(const zz of [-.3145,.3145])box(.2065,2.45,zz,.012,.43,.62,ivory,overWindow,.004);
  // A linen curtain on a ceiling track can close the dressing at night. It is shown open.
  // The track is on the same line as the cabinet fronts, from the column to the east wardrobe.
  const runFace=layout==='social'?2.31:dressingBack-.60;
  box((.25+runFace)/2,2.685,storageFront,runFace-.25,.025,.04,black,upper);
  for(let i=0;i<7;i++)box(.29+i*.042,1.345,storageFront+Math.sin(i*1.3)*.03,.05,2.63,.04,linen,upper,.012);
  linenPendant(bedX,6.35);linenPendant(1.1,8.50);
  if(layout==='social')storage(6.31,6.58,1.21,.26,-Math.PI/2,2.54,'Shallow hall storage');
  else storage(6.31,6.65,1.35,.26,-Math.PI/2,2.54,'Shallow hall storage');
 }
 function cloud(parent:T.Object3D,x:number,y:number,z:number,scale=1,flat=false){
  const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(scale);parent.add(g);
  for(const [xx,yy,r]of [[-.24,0,.17],[0,.10,.23],[.24,.02,.18],[.06,-.05,.18]])sphere(xx,yy,0,r,flat?glow:cream,g,1,.85,flat?.19:1);
  return g;
 }
 function girlRoom(){
  wovenRug(5.90,1.77,1.55,1.80);bed(7.26,1.65,.95,1.85,0,true);
  closedCabinet(4.22,1.52,1.38,.40,2.34,Math.PI/2,'Child closed storage');
  storage(4.30,.40,.58,.52,Math.PI/2,2.5,'Child wardrobe');
  const tent=group(6.10,.55);tent.name='Reading tent';const fabric=new T.MeshStandardMaterial({color:'#e9ddc7',map:linen.map,side:T.DoubleSide,roughness:1});
  mesh(new T.CylinderGeometry(.045,.43,1.22,24,1,true,Math.PI/4,Math.PI*1.5),fabric,tent).position.y=.72;
  for(const a of [Math.PI/4,Math.PI*3/4,Math.PI*5/4,Math.PI*7/4])beam([Math.sin(a)*.43,.06,Math.cos(a)*.43],[-Math.sin(a)*.07,1.55,-Math.cos(a)*.07],.022,wood,tent);
  cylinder(0,.065,0,.46,.09,cream,tent);sphere(.12,.16,.08,.16,blush,tent,1,.45,.8);
  sphere(-.12,.23,-.10,.13,wood,tent,1,1.2,.8);sphere(-.12,.44,-.10,.09,wood,tent);for(const xx of [-.18,-.06])sphere(xx,.51,-.10,.036,wood,tent);
  rectObstacle(6.10,.55,.94,.94,0,'Reading tent');
  const table=group(5.55,1.60);box(0,.45,0,.68,.035,.48,cream,table,.065);for(const xx of [-.25,.25])for(const zz of [-.16,.16])cylinder(xx,.23,zz,.024,.44,wood,table);book(-.08,.485,0,.18,.012,.15,table,blush);rectObstacle(5.55,1.60,.68,.48,0,'Child table');
  cylinder(5.25,.19,2.05,.17,.32,blush);obstacle(5.25,2.05,.34,.34,'Child stool',true);
  const wallLights=new T.Group();wallLights.position.set(7.966,0,1.65);wallLights.rotation.y=-Math.PI/2;upper.add(wallLights);
  cloud(wallLights,-.42,2.23,0,.70,true);cloud(wallLights,.48,2.25,0,.55,true);
  for(const [x,y]of [[-.74,1.94],[-.10,2.35],[.10,1.98],[.79,2.09]]){
   const shape=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.026:.059,xx=Math.sin(a)*r,yy=Math.cos(a)*r;if(i===0)shape.moveTo(xx,yy);else shape.lineTo(xx,yy)}shape.closePath();const star=mesh(new T.ExtrudeGeometry(shape,{depth:.008,bevelEnabled:false}),glow,wallLights);star.position.set(x,y,.009);
  }
  cylinder(5.77,2.56,1.38,.008,.26,wood,upper);cloud(upper,5.77,2.27,1.38,1.05);const light=new T.PointLight('#ffe0ba',1.2,4,2);light.position.set(5.77,2.10,1.38);root.add(light);lights.push(light);
 }
 function childrenRoom(){
  fixtures.push(buildChildRoom(furniture,obstacles,{linen,wood,rug:rugmat,glow}));
  closedCabinet(1.575,4.235,2.75,.56,2.40,Math.PI,'Children sliding wardrobe',.02,true);
  for(const x of [.85,1.95,3.05]){
   cylinder(x,2.68,2.65,.07,.025,cream,upper);
   cylinder(x,2.664,2.65,.05,.008,glow,upper);
  }
  const light=new T.PointLight('#ffe1af',1.2,5,2);light.position.set(1.75,2.55,2.85);root.add(light);lights.push(light);
 }
 function mediaOffice(){
  wovenRug(6.23,1.43,2.38,2.18);
  // One west-wall work bay. The drawer unit is recessed behind the curved writing edge.
  const work=desk(4.35,.76,Math.PI/2,1.46,'Gaming worktop');work.name='Gaming desk';
  box(-.478,.365,-.028,.413,.73,.536,walnut,work,.023);
  for(let i=0;i<3;i++){
   box(-.478,.173+i*.213,.249,.40,.195,.024,ivory,work,.011);
   box(-.478,.245+i*.213,.264,.17,.011,.008,bronze,work,.003);
  }
  box(0,1.45,-.20,1.42,.04,.255,walnut,work,.012);
  box(0,1.425,-.10,1.34,.009,.012,glow,work);
  for(let i=0;i<5;i++)book(.12+i*.054,1.59,-.20,.05,.235,.145,work,[clay,cream,olive][i%3]);
  chair(4.97,.585,-Math.PI/2,olive,true,'Gaming chair').name='Gaming chair';
  closedCabinet(4.30,2.245,1.455,.58,2.58,Math.PI/2,'Office storage wall',0,true);
  // The head of the new media wall spans the TV recess, between the tall end units.
  const east=-Math.PI/2;
  closedCabinet(7.775,.155,.275,.43,2.58,east,'Office cable tower');
  closedCabinet(7.775,2.58,.80,.43,2.58,east,'Office games tower');
  closedCabinet(7.82,1.235,1.864,.34,.63,east,'Office wall cabinets',1.95);
  const consoleUnit=closedCabinet(7.79,1.235,1.864,.40,.365,east,'Gaming media cabinet',.14);
  millwork(0,.521,0,1.865,.032,.44,.065,walnut,consoleUnit);
  for(let i=0;i<14;i++)box(-.3+i*.046,.541,-.136,.027,.007,.065,black,consoleUnit,.003);
  const tv=group(7.88,1.235,east);tv.name='Office television';
  box(0,1.24,-.078,1.86,1.40,.035,walnut,tv,.009);
  for(const s of [-1,1])box(s*.88,1.24,-.053,.009,1.37,.009,glow,tv);
  box(0,1.905,.06,1.77,.018,.235,wood,tv,.008);
  box(0,.623,.035,1.00,.072,.10,black,tv,.025);
  officeScreen(tv,1.242);
  // Two individual seats, a recessed plinth, thin curved arms and a drawer on each side.
  const couch=group(6.105,1.235,Math.PI/2);couch.name='Gaming sofa';
  millwork(0,.103,0,1.48,.105,.645,.085,walnut,couch,'all');
  millwork(0,.252,0,1.64,.225,.795,.12,olive,couch,'all');
  box(0,.585,-.305,1.59,.67,.19,olive,couch,.09);
  for(const side of [-1,1]){
   const x=side*.347;
   box(x,.411,.08,.68,.155,.595,olive,couch,.072).name='Loveseat seat';
   cushion(x,.693,-.13,.685,.511,.209,olive,couch).rotation.x=.17;
   millwork(side*.755,.479,0,.135,.40,.74,.065,olive,couch,'all');
   box(x,.242,.397,.642,.15,.014,walnut,couch,.006);
   box(x,.282,.406,.163,.012,.008,bronze,couch,.003);
  }
  cushion(-.507,.617,.085,.38,.35,.155,blush,couch).rotation.set(.23,.41,-.22);
  rectObstacle(6.105,1.235,1.65,.83,Math.PI/2,'Sofa');
  fixtures.push({name:'Office loveseat',x:6.105,z:1.235,w:1.65,d:.83,rotation:Math.PI/2});
  contact(6.105,1.235,1.18,1.99);linenPendant(6.27,1.55);
 }
 function officeScreen(tv:T.Group,height:number){
  const diagonal=1.80,screenW=diagonal*16/Math.hypot(16,9),screenH=diagonal*9/Math.hypot(16,9);
  box(0,height,0,screenW+.035,screenH+.035,.045,black,tv,.012).name='Television';
  box(0,height,.027,screenW,screenH,.008,mat('#263b40',.22),tv).name='Office TV screen';
  rectObstacle(tv.position.x,tv.position.z,screenW+.035,.06,tv.rotation.y,'Office television');
  fixtures.push({name:'Television',x:tv.position.x,z:tv.position.z,w:screenW,d:.045,rotation:tv.rotation.y});
 }
 function gamingRoom(){
  if(layout==='social')return mediaOffice();
   wovenRug(5.80,1.57,2.80,2.15);
  const work=desk(4.34,.66,Math.PI/2,1.30);work.name='Gaming desk';
  // Keep the drawers inside the desk and clear of the entrance door.
  const drawerX=.38;
  box(drawerX,.385,0,.43,.67,.54,walnut,work,.012);
  for(let row=0;row<3;row++){
   box(drawerX,.17+row*.215,.277,.40,.195,.025,ivory,work,.009);
   box(drawerX,.22+row*.215,.296,.16,.016,.012,bronze,work,.004);
  }
  chair(4.97,.66,-Math.PI/2,olive,true,'Gaming chair').name='Gaming chair';
  sofa(6.10,1.22,2.40,-Math.PI/2,olive,.80).name='Gaming sofa';
  closedCabinet(7.65,1.50,2.96,.60,2.45,-Math.PI/2,'Office storage wall',0,true);
  closedCabinet(4.17,2.14,1.60,.28,.58,Math.PI/2,'Office wall cabinets',1.92);
  closedCabinet(4.22,2.14,1.05,.36,.50,Math.PI/2,'Gaming media cabinet');
  const tableW=.60,tableD=.36;
  const table=closedCabinet(5.49,2.13,tableW,tableD,.40,-Math.PI/2,'Office storage table');
  box(0,.414,0,tableW,.028,tableD,travertine,table,.012);
  const tv=group(4.04,2.14,Math.PI/2);tv.name='Office television';
  officeScreen(tv,1.38);
  linenPendant(6.10,1.58);
 }
 function outdoorBench(x:number,z:number,w:number,d:number,rot=0){
  const g=group(x,z,rot);g.name='Balcony storage bench';if(layout==='social')millwork(0,.24,0,w,.39,d,.075,teak,g);else box(0,.24,0,w,.39,d,teak,g,.022);for(let i=0;i<Math.round(w/.085);i++)box(-w/2+.04+i*.085,.25,d/2+.01,.045,.33,.02,walnut,g,.006);
  box(0,.47,0,w-.04,.14,d-.015,linen,g,.055);box(0,.70,-d/2+.035,w,.40,.08,linen,g,.05);for(const xx of [-w*.32,w*.32])box(xx,.69,-d*.16,.34,.32,.11,sage,g,.07);rectObstacle(x,z,w,d,rot,'Balcony storage bench');return g;
 }
 function planter(x:number,z:number,w:number,d:number,h=.52){
  const g=group(x,z);g.name='Balcony planter';box(0,h/2,0,w,h,d,travertine,g,.025);box(0,h+.008,0,w-.035,.02,d-.035,mat('#514b36'),g,.01);
  const count=Math.max(2,Math.ceil(Math.max(w,d)/.28));for(let i=0;i<count;i++){const xx=w>d?(-w/2+.15+i*(w-.3)/(count-1)):0,zz=d>w?(-d/2+.15+i*(d-.3)/(count-1)):0;const stem=new T.Group();stem.position.set(xx,h-.12,zz);g.add(stem);plant(0,0,.60+(i%2)*.12,stem)}
  obstacle(x,z,w,d,'Balcony planter',true);return g;
 }
 function greenPanel(x:number,z:number,w:number,rot=0){
  const g=group(x,z,rot);g.name='Planted wall panel';box(0,1.90,-.025,w,1.18,.06,walnut,g,.02);for(let i=0;i<12;i++)box(-w/2+(i+.5)*w/12,1.90,.018,.022,1.13,.023,teak,g);
  const geo=new T.SphereGeometry(.12,10,6);const leaf=new T.InstancedMesh(geo,mat('#657f4f',.94),72);leaf.castShadow=true;leaf.receiveShadow=true;const t=new T.Object3D();
  for(let i=0;i<72;i++){const col=i%9,row=Math.floor(i/9);t.position.set((col-4)*w/9,1.42+row*.137,.095+Math.sin(i*3.2)*.04);t.rotation.set(.3*Math.sin(i),i*2.39,Math.cos(i*.8)*.55);t.scale.set(.58,1.24,.23);t.updateMatrix();leaf.setMatrixAt(i,t.matrix);leaf.setColorAt(i,new T.Color(i%3===0?'#8da56d':i%3===1?'#537544':'#738b55'))}g.add(leaf);
  for(const xx of [-w/2-.08,w/2+.08]){box(xx,1.95,.05,.045,.40,.07,black,g,.013);box(xx,1.74,.064,.024,.018,.04,new T.MeshStandardMaterial({color:'#fff1c5',emissive:'#ffdc96',emissiveIntensity:2}),g)}
 }
 function luxuryBalconies(){
  outdoorBench(2.37,.36,1.60,.43,Math.PI);greenPanel(2.37,.585,1.47,Math.PI);
  planter(3.36,.03,.32,1.00,.56);planter(-1.05,3.93,.95,.38,.54);planter(-.68,1.61,.29,.72,.62);
  outdoorBench(14.84,.28,1.40,.43,Math.PI/2);greenPanel(14.605,.32,1.28,Math.PI/2);
  cylinder(14.84,.47,1.24,.18,.045,travertine);cylinder(14.84,.23,1.24,.055,.44,bronze);obstacle(14.84,1.24,.36,.36,'Balcony side table',true);
  planter(15.24,3.43,1.00,.38,.57);planter(15.55,-1.43,.40,.36,.58);planter(11.72,-1.30,.35,.40,.60);
 }

 // Reference colours and seating, within the checked room dimensions.
 if(layout==='original'){luxuryLiving();grandKitchen();grandDining();}
 else{suiteMasterSuite();suiteKitchen();suiteLiving();}
 if(layout==='social')eastArrival();
 else slidingWardrobe(6.93,6.80,1.80,.42,'Hall coat wardrobe');
 slidingWardrobe(8.57,3.05,1.00,.60,'Small hall wardrobe');

 if(layout==='original'){
  rug(2.42,2.44,2.7,2.95);bed(2.72,2.24,1.40,2.0);bedside(1.64,1.45);wardrobe(1.55,4.21,2.42,.60,Math.PI);desk(.39,2.30,Math.PI/2,1.20);chair(1.10,2.30,-Math.PI/2,sage,true);art(2.64,1.67,1.075,1.10,.74,0);pendant(2,2.75,.28);
  girlRoom();
 }else{childrenRoom();gamingRoom();}
 // The west wall holds storage and leaves both master balcony doors clear.
 if(layout==='social')guestStudio();
 else{rug(12.4,1.65,3.15,2.64);bed(13.02,1.51,1.8,2.1,-Math.PI/2);bedside(13.62,.28);wardrobe(10.65,1.25,2.40,.60,Math.PI/2);art(14.10,1.67,1.5,1.2,.75,-Math.PI/2);pendant(11.15,1.5,.26);}
 correctedBathrooms();
 const moveEntry=layout==='social'?rollingCabinet():null;
 if(layout==='social')storeRoom();
 else{
 box(3.05,.46,9.49,.62,.88,.64,white,furniture,.025);const drum=mesh(new T.CylinderGeometry(.215,.215,.04,32),black,furniture);drum.rotation.x=Math.PI/2;drum.position.set(3.05,.44,9.14);const drumGlass=mesh(new T.CylinderGeometry(.16,.16,.046,32),glass,furniture);drumGlass.rotation.x=Math.PI/2;drumGlass.position.copy(drum.position);box(3.08,.94,9.49,.74,.06,.71,wood,furniture);obstacle(3.05,9.49,.68,.69,'Washing machine',true);box(3.70,.74,9.58,.52,.48,.54,wood,furniture,.02);sphere(3.70,1.02,9.58,.21,white,furniture,1,.17,1);obstacle(3.70,9.58,.55,.57,'Utility basin',true);toilet(4.54,9.22,Math.PI,'Utility WC');
 }
 // Entry storage and the new internal threshold.
 if(layout==='social')rug(7.35,8.8,.74,1.35);
 else{
  box(5.24,.28,7.99,.44,.50,.92,wood,furniture,.025);
  obstacle(5.24,7.99,.46,.94,'Entry bench',true);
  box(5.22,1.60,7.93,.025,.90,.72,mat('#c3cabd',.14,.8),upper);
  rug(5.67,9.2,.77,.95);rug(7.35,8.8,.74,1.35);
 }
 box(6.575,.045,8.95,.28,.02,1.20,brass);for(const z of [8.33,9.57])box(6.57,1.075,z,.29,2.15,.038,wood,upper);box(6.57,2.16,8.95,.29,.05,1.28,wood,upper);
 luxuryBalconies();
 // Sheer curtains are kept above the cut plane in the overhead views.
 function curtains(x:number,z:number,width:number,rot=0,drapes=false){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;upper.add(g);box(0,2.47,0,width+.28,.035,.035,black,g);const fabric=new T.MeshStandardMaterial({color:'#f0eadb',roughness:1,transparent:true,opacity:.73,side:T.DoubleSide});for(const side of [-1,1])for(let i=0;i<9;i++){const xx=side*(width/2+.02)-side*i*.045;box(xx,1.27,Math.sin(i*1.1)*.035,.052,2.33,.035,fabric,g,.012)}if(drapes)for(const side of [-1,1])for(let i=0;i<6;i++)box(side*(width/2+.14-i*.035),1.25,.07+Math.sin(i)*.022,.050,2.37,.045,linen,g,.017)}
 curtains(5.6,.08,1.8,0,true);curtains(12.6,.09,layout==='social'?2.54:1.8);curtains(.09,3,1.8,Math.PI/2);curtains(.09,6,1.8,Math.PI/2,true);curtains(14.11,6.1,1.8,Math.PI/2,true);
 if(layout==='social'){
  floorShadows(root,obstacles,false);
  floorShadows(furniture,obstacles.filter(o=>o.name!=='Rolling shoe cabinet'),true);
 }
 return {root,furniture,upper,ceiling,overhead,horizon,moveEntry,fixtures,obstacles,lights,textures,layout,guestBedOpen,...getLayout(layout),polygons:[shell,...balconies.map(b=>b.points)]};
}
