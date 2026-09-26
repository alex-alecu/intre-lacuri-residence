import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {measureFurniture} from './measure-furniture.mjs';
import {verifyFamilyRooms} from './verify-family-rooms.mjs';
import {verifyBedroomDesk} from './verify-bedroom-desk.mjs';
import {verifyDiningLayout} from './verify-dining-layout.mjs';
import {verifyClosedStorage} from './verify-closed-storage.mjs';
import * as T from 'three';

await mkdir('tmp',{recursive:true});
await build({entryPoints:['lib/build-home.ts','lib/navigation.ts','lib/home-scene.ts','lib/walk-input.ts'],outdir:'tmp/layout-check',bundle:true,platform:'node',format:'esm',packages:'external',outExtension:{'.js':'.mjs'}});
const context=new Proxy({getImageData:(_x,_y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createRadialGradient:()=>({addColorStop(){}})}, {get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>(o[k]=v,true)});
Object.defineProperty(globalThis,'document',{value:{createElement:()=>({width:512,height:512,getContext:()=>context})},configurable:true});
const {buildHome}=await import('../tmp/layout-check/build-home.mjs');
const {canOccupy}=await import('../tmp/layout-check/navigation.mjs');
const original=buildHome(undefined,'original');
const suite=buildHome(undefined,'suite');
const social=buildHome(undefined,'social');
const clear=(home,x,z,furnished=true)=>canOccupy(x,z,home.obstacles,home.polygons,furnished);
for(const home of [original,suite,social]){home.root.updateMatrixWorld(true);verifyClosedStorage(home);}
// Version 2 has its own living room checks below. Version 1 keeps the shared dining layout.
console.log(original.layout,verifyDiningLayout(original,canOccupy));
for(const home of [suite,social])console.log(home.layout,verifyFamilyRooms(home,canOccupy));
// Version 2 uses the bedroom walls for storage. Version 3 keeps the bedroom desk.
console.log(social.layout,verifyBedroomDesk(social,canOccupy));

assert.equal(clear(suite,4.925,5.5,false),false,'The new bedroom wall closes the living room');
assert.equal(clear(original,4.925,5.5,false),true,'The original living room remains open');
assert.equal(suite.obstacles.filter(o=>o.name==='Office desk').length,1,'The living office becomes a dressing room');
assert.equal(original.obstacles.filter(o=>o.name==='Office desk').length,2,'Both original offices remain');
assert.equal(suite.obstacles.filter(o=>o.name==='Bed').length,2,'The suite keeps two adult beds');
assert.equal(suite.fixtures.filter(o=>o.name==='Television').length,2,'The gaming and dining rooms have TVs');
assert.ok(suite.obstacles.some(o=>o.name==='Bedroom storage wall'),'Version 2 has storage opposite the bed');
const partitions=suite.obstacles.filter(o=>o.name==='Suite partition');
assert.ok(partitions.length>=3,'The enclosure includes its north return and doorway');
assert.ok(partitions.every(o=>Math.abs(Math.min(o.w,o.d)-.125)<1e-8),'All new wall sections are 12.5 cm thick, like the other partitions');
const eastPartition=partitions.filter(o=>o.d>o.w);
assert.ok(eastPartition.every(o=>Math.abs(o.x-o.w/2-4.875)<1e-8&&Math.abs(o.x+o.w/2-5)<1e-8),'The bedroom partition is in line with the utility wall');
const socialPartitions=social.obstacles.filter(o=>o.name==='Suite partition');
assert.ok(socialPartitions.length>=3&&socialPartitions.every(o=>Math.abs(Math.min(o.w,o.d)-.15)<1e-8),'Version 3 keeps its 15 cm walls');
assert.equal(clear(suite,4.925,7.05),true,'The bedroom door is clear');
assert.equal(clear(suite,4.4,4.7,false),false,'The north return closes the bedroom');
assert.equal(clear(suite,4.925,5.5,false),false,'Hiding furniture does not remove the partition');
for(const name of ['Retained concrete column','Service shaft'])assert.deepEqual(suite.obstacles.filter(o=>o.name===name),original.obstacles.filter(o=>o.name===name),`${name} stays in place`);
suite.root.updateMatrixWorld(true);
const measured=measureFurniture(suite);
social.root.updateMatrixWorld(true);
measureFurniture(social);
assert.ok(social.rooms.some(r=>r.id==='dining')&&!social.rooms.some(r=>r.id==='master'),'Dining replaces the east bedroom');
assert.equal(social.obstacles.filter(o=>o.name==='Bed').length,1,'The west suite keeps its adult bed');
assert.equal(social.fixtures.filter(o=>o.name==='Television').length,2,'The living and gaming rooms have TVs');
assert.equal(social.fixtures.find(o=>o.name==='Television'&&o.x>8).w,1.60,'The living TV is 160 cm wide');
assert.ok(social.obstacles.some(o=>o.name==='Suite extra dressing'),'Version 3 keeps the extra dressing');
for(const name of ['Retained concrete column','Service shaft'])assert.deepEqual(social.obstacles.filter(o=>o.name===name),original.obstacles.filter(o=>o.name===name),`${name} stays in place in version 3`);
for(const point of [[10.5,3.66],[10.5,3.86],[11.9,3.66]]){
 assert.equal(clear(social,...point),false,'The retained structure and island stay solid');
 assert.equal(clear(social,...point,false),false,'Hiding furniture keeps the island solid');
}
assert.equal(clear(social,13.65,3.66),true,'The east end of the island has a clear passage');
assert.equal(clear(original,13.65,3.66),false,'The original bedroom wall remains');
assert.equal(clear(suite,13.65,3.66),false,'The version 2 bedroom wall remains');
const islandWall=social.root.getObjectByName('Island half wall');
assert.ok(islandWall&&islandWall.parent===social.root,'The island wall stays visible below its cap in the overview');
assert.ok(Math.abs(new T.Box3().setFromObject(islandWall,true).max.y-1.35)<1e-6,'The retained wall is half the room height');
const kitchenGroup=social.furniture.getObjectByName('Kitchen counter');
assert.ok(new T.Box3().setFromObject(kitchenGroup,true).max.y<1.01,'No upper cabinet or backsplash closes the island opening');
const dining=social.obstacles.find(o=>o.name==='Dining table');
const sofa=social.obstacles.find(o=>o.name==='Sofa'&&o.x>8);
const counter=social.obstacles.find(o=>o.name==='Kitchen counter');
assert.ok(dining.z<3.6,'The table is in the former bedroom');
assert.equal(social.obstacles.filter(o=>o.name==='Dining chair').length,6,'Dining keeps six seats');
assert.ok(sofa.z-sofa.d/2-(counter.z+counter.d/2)>=1,'The sofa leaves a one metre kitchen aisle');
assert.ok(14.2-(counter.x+counter.w/2)>=1,'The kitchen leaves an east passage at least one metre wide');
for(const home of [original,suite,social]){
 const cabinet=home.furniture.getObjectByName(home.layout==='original'?'Child wardrobe':'Children sliding wardrobe');
 if(home.layout==='original')
 assert.ok(Math.abs(cabinet.rotation.y-Math.PI/2)<1e-8,'The child wardrobe faces into the room beside the closed toy cabinet');
 assert.equal(clear(home,cabinet.position.x,cabinet.position.z),true,'Movement ignores the wall cabinet in every layout');
 const table=home.obstacles.find(o=>o.name==='Dining table');
 assert.equal(clear(home,table.x,table.z),false,'The free-standing table remains solid in every layout');
}
assert.ok(Math.abs(original.furniture.getObjectByName('Office tall storage').rotation.y+Math.PI/2)<1e-8,'The office cabinet faces the room');
for(const home of [social]){
 const cabinet=new T.Box3().setFromObject(home.furniture.getObjectByName('Suite extra dressing'),true);
 const bed=new T.Box3().setFromObject(home.furniture.getObjectByName('Suite king bed'),true);
 assert.ok(cabinet.min.z-bed.max.z>=.75,'The extra dressing leaves at least 75 cm at the bed foot');
}
const polygonArea=points=>Math.abs(points.reduce((sum,[x,z],i)=>{const [xx,zz]=points[(i+1)%points.length];return sum+x*zz-xx*z;},0)/2);
for(const id of ['living','dressing'])assert.ok(Math.abs(polygonArea(suite.footprints[id])-suite.rooms.find(r=>r.id===id).area)<.0001,`${id}: area follows its own floor outline`);
for(const furniture of suite.obstacles.filter(o=>o.furniture)){
 for(const wall of suite.obstacles.filter(o=>!o.furniture)){
  const dx=Math.min(furniture.x+furniture.w/2,wall.x+wall.w/2)-Math.max(furniture.x-furniture.w/2,wall.x-wall.w/2);
  const dz=Math.min(furniture.z+furniture.d/2,wall.z+wall.d/2)-Math.max(furniture.z-furniture.d/2,wall.z-wall.d/2);
  assert.ok(dx<=.01||dz<=.01,`${furniture.name}: no wall overlap`);
 }
}

// A separate circulation flood checks the new suite and the shared north passage.
const step=.08,minX=-1.8,minZ=-1.8,nx=226,nz=159,index=(x,z)=>z*nx+x;
const valid=new Uint8Array(nx*nz),visited=new Uint8Array(nx*nz);
for(let z=0;z<nz;z++)for(let x=0;x<nx;x++)valid[index(x,z)]=clear(suite,minX+x*step,minZ+z*step)?1:0;
const start=[Math.round((5.72-minX)/step),Math.round((9.12-minZ)/step)],queue=[start];visited[index(...start)]=1;
for(let q=0;q<queue.length;q++){const [x,z]=queue[q];for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,zz=z+dz;if(xx<0||zz<0||xx>=nx||zz>=nz)continue;const i=index(xx,zz);if(valid[i]&&!visited[i]){visited[i]=1;queue.push([xx,zz])}}}
const targets=[...suite.rooms.map(r=>[r.id,...r.visit]),['bed west side',.6,6],['bed east side',3.95,6],['bed foot',2.44,7.45],['dressing entry',1.3,7.8],['dressing storage',1.3,8.75],['shared north passage',5.5,5.05],['bedroom door',4.9375,7.05],['west balcony',-.9,3.3],['east balcony',15.2,2.7],['fridge front',10.97,5.0],['oven and hob',13.49,5.05],['kitchen work aisle',12.4,5.05],['dining chairs',13.05,5.9],['entry corner',8.85,7.6],['between sofa and table',11.65,7.65],['sofa and TV',10.8,7.4],['window corner',13.95,5.2],['bench west end',11.85,7.75],['east bedroom corridor',9.5,3.3],['free west wall',8.6,4.6]];
for(const [name,x,z]of targets){assert.ok(clear(suite,x,z),`${name}: clear floor`);assert.ok(visited[index(Math.round((x-minX)/step),Math.round((z-minZ)/step))],`${name}: reachable from the entry`);}
// Check the whole third layout, including both sides of the island and each balcony door.
visited.fill(0);queue.length=0;queue.push(start);visited[index(...start)]=1;
for(let z=0;z<nz;z++)for(let x=0;x<nx;x++)valid[index(x,z)]=clear(social,minX+x*step,minZ+z*step)?1:0;
for(let q=0;q<queue.length;q++){const [x,z]=queue[q];for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,zz=z+dz;if(xx<0||zz<0||xx>=nx||zz>=nz)continue;const i=index(xx,zz);if(valid[i]&&!visited[i]){visited[i]=1;queue.push([xx,zz])}}}
const socialTargets=[...social.rooms.map(r=>[r.id,...r.visit]),['island east passage',13.65,3.66],['kitchen aisle',12.15,5.0],['north balcony door',12.15,-.2],['east balcony door',14.4,3.05],['west balcony door',-.2,3.45],['guest balcony door',.95,.8],['dining north aisle',12.2,.40],['dining south aisle',12.2,2.88],['sofa east aisle',13.8,6.3]];
for(const [name,x,z]of socialTargets){assert.ok(clear(social,x,z),`${name}: clear in version 3`);assert.ok(visited[index(Math.round((x-minX)/step),Math.round((z-minZ)/step))],`${name}: reachable in version 3`);}
const door=social.obstacles.find(o=>o.name==='Suite door leaf');
assert.ok(door,'Version 3: the open door leaf blocks walking through the leaf');
assert.equal(clear(social,door.x,door.z,false),false,'Version 3: the door remains solid with furniture hidden');
assert.equal(suite.obstacles.some(o=>o.name==='Suite door leaf'),false,'The pocket door has no swinging leaf');
let pocketEdges=0;suite.upper.traverse(o=>{if(o.name==='Pocket door edge')pocketEdges++;});
assert.equal(pocketEdges,1,'The bedroom door slides into the partition');
for(const z of [6.7,6.95,7.2])for(const furnished of [true,false])assert.ok(clear(suite,4.7,z,furnished)&&clear(suite,5.2,z,furnished),'The full doorway is clear on both sides');
assert.equal(clear(suite,4.9375,5.95,false),false,'The pocket part of the partition is solid');
{
// Version 2 living: only the kitchen, one dining table, one sofa, and one TV.
// Clearances use collision outlines, which include small margins. Sources: NKBA kitchen planning guidelines and THX viewing angle.
const lo=(o,a)=>a==='x'?o.x-o.w/2:o.z-o.d/2,hi=(o,a)=>a==='x'?o.x+o.w/2:o.z+o.d/2;
const gap=(a,b)=>Math.hypot(Math.max(lo(b,'x')-hi(a,'x'),lo(a,'x')-hi(b,'x'),0),Math.max(lo(b,'z')-hi(a,'z'),lo(a,'z')-hi(b,'z'),0));
const living=suite.obstacles.filter(o=>o.furniture&&o.x>8.25&&o.x<14.2&&o.z>3.725&&o.z<8);
const allowed=new Set(['Kitchen counter','Kitchen fridge column','Kitchen larder pull-out','Dining table','Dining bench','Dining chair','Sofa','Sofa chaise','Wall TV']);
assert.deepEqual(living.filter(o=>!allowed.has(o.name)).map(o=>o.name),[],'The living has no sideboard, coffee table, corner sofa, or media cabinet');
const one=name=>{const found=living.filter(o=>o.name===name);assert.equal(found.length,1,'The living has one '+name);return found[0];};
const counter=one('Kitchen counter'),fridge=one('Kitchen fridge column'),larder=one('Kitchen larder pull-out'),table=one('Dining table'),bench=one('Dining bench'),sofa=one('Sofa'),chaise=one('Sofa chaise'),wallTv=one('Wall TV');
const chairs=living.filter(o=>o.name==='Dining chair');
assert.equal(chairs.length,3,'Three chairs face the three-seat bench');
assert.ok(bench.w>=1.8&&bench.w>bench.d,'The bench gives 60 cm for each of three people');
assert.ok(table.w>=1.7&&table.w>table.d,'The table points to the window');
// The bench stands against the south wall, not the window, and stops at the square column.
assert.ok(Math.abs(hi(bench,'z')-8)<1e-8&&lo(bench,'z')>7&&hi(bench,'x')<14.2,'The bench is against the south wall, clear of the window');
const column=suite.obstacles.find(o=>o.name==='Retained concrete column'&&Math.abs(o.x-14.2)<.01&&Math.abs(o.z-8.125)<.01);
assert.ok(Math.abs(hi(bench,'x')-lo(column,'x'))<1e-8,'The bench stops at the square column');
assert.ok(14.2-hi(table,'x')<=.35,'The table end is next to the window');
const televisions=suite.fixtures.filter(f=>f.name==='Television'&&f.x>8.25&&f.z>3.725&&f.z<8);
assert.equal(televisions.length,1,'The living has one TV on the wall');
assert.equal(suite.fixtures.filter(f=>f.name==='Television').length,2,'Version 2 has the living TV and the office TV');
assert.equal(suite.fixtures.some(f=>f.name==='Television'&&f.x<4.875&&f.z>4.7),false,'The master bedroom has no TV');
assert.ok(14.2-(televisions[0].x+televisions[0].w/2)>=2.5,'The TV is at least 2.5 m from the east window');
assert.ok(lo(sofa,'z')-hi(counter,'z')>=1.219,'The kitchen aisle behind the sofa is at least 1.22 m, for two cooks');
const dining=[table,bench,...chairs];
assert.ok(Math.min(...dining.map(o=>lo(o,'z')))-hi(counter,'z')>=1.07,'The kitchen aisle in front of the table end is at least 1.07 m');
assert.ok(lo(sofa,'x')-8.25>=.91,'The entry walkway beside the sofa is at least 0.91 m');
// Kitchen: one run on the north wall. The larder fills the space in front of the service shaft.
const shaft=suite.obstacles.find(o=>o.name==='Service shaft'&&Math.abs(o.x-10.5)<.01);
assert.ok(Math.abs(lo(larder,'x')-lo(shaft,'x'))<.001&&Math.abs(hi(larder,'x')-hi(shaft,'x'))<.001&&Math.abs(lo(larder,'z')-hi(shaft,'z'))<.001,'The larder encloses the front of the service shaft');
assert.ok(Math.abs(hi(larder,'x')-lo(fridge,'x'))<.001&&Math.abs(hi(fridge,'x')-lo(counter,'x'))<=.011,'Larder, fridge, and counter form one run');
assert.ok(Math.abs(hi(larder,'z')-hi(fridge,'z'))<.001&&Math.abs(lo(fridge,'z')-3.725)<.001,'The tall units share one front line and stand against the north wall');
const fixture=name=>{const found=suite.fixtures.filter(f=>f.name===name);assert.equal(found.length,1,'One '+name);return found[0];};
const fridgeFix=fixture('Fridge'),sinkFix=fixture('Sink'),hobFix=fixture('Hob'),ovenFix=fixture('Oven');
assert.ok(fridgeFix.x<sinkFix.x&&sinkFix.x<hobFix.x&&Math.abs(ovenFix.x-hobFix.x)<.001,'Fridge, sink, and hob are in order, with the oven below the hob');
assert.ok(sinkFix.x-sinkFix.w/2-hi(fridge,'x')>=.38,'At least 38 cm of worktop beside the fridge');
assert.ok(hobFix.x-hobFix.w/2-(sinkFix.x+sinkFix.w/2)>=.9,'At least 90 cm of preparation worktop between the sink and the hob');
assert.ok(hi(counter,'x')-(hobFix.x+hobFix.w/2)>=.38,'At least 38 cm of worktop at the far side of the hob');
assert.equal(living.some(o=>lo(o,'x')<9.1),false,'The west wall of the living is free of furniture');
assert.ok(Math.min(...dining.map(o=>Math.min(gap(o,sofa),gap(o,chaise))))>=.83,'The walkway between the dining area and the sofa is at least 0.83 m');
assert.ok(sofa.w>=2.2&&chaise.w>=.85&&hi(chaise,'z')-lo(sofa,'z')>=1.6,'The TV sofa is 2.20 m wide with a chaise at least 1.60 m long');
assert.ok(lo(wallTv,'z')-hi(sofa,'z')>=1.2,'At least 1.2 m of open floor is in front of the sofa');
const eye=lo(sofa,'z')+.03+.45,screen=televisions[0].z-televisions[0].d/2,viewAngle=2*Math.atan(televisions[0].w/2/(screen-eye))*180/Math.PI;
assert.ok(viewAngle>=36&&viewAngle<=40,'The 55 inch TV fills 36 to 40 degrees of view from the sofa');
assert.ok(Math.abs(televisions[0].x-sofa.x)<1e-8,'The TV is centred on the sofa');

// Master bedroom: storage on three walls, no TV, clear bed sides and foot, and a clear dressing aisle.
const bedroom=suite.obstacles.filter(o=>o.furniture&&o.x<4.875&&o.z>4.7&&o.z<9.9);
assert.equal(bedroom.some(o=>o.name==='Bedroom desk'),false,'Version 2 uses the wall space for storage, not a desk');
const find=name=>{const found=bedroom.filter(o=>o.name===name);assert.equal(found.length,1,'The suite has one '+name);return found[0];};
const masterBed=find('Bed'),southRun=find('Dressing wardrobe south'),eastRun=find('Dressing wardrobe east'),runs=[southRun,eastRun],windowSeat=find('Dressing window seat'),wardrobe=find('Bedroom wardrobe'),storageWall=find('Bedroom storage wall'),niche=find('Column niche shelf');
assert.equal(bedroom.some(o=>/media|TV/i.test(o.name)),false,'The bedroom has no TV furniture');
const westSide=lo(masterBed,'x'),eastSide=lo(wardrobe,'x')-hi(masterBed,'x');
assert.ok(Math.abs(westSide-eastSide)<.03,'The bed is centred between the window wall and the wardrobe');
assert.ok(Math.min(westSide,eastSide)>=.95,'Each bed side has at least 0.95 m');
assert.ok(lo(eastRun,'z')-hi(masterBed,'z')>=.76,'The foot of the bed has at least 0.76 m to the dressing');
assert.ok(lo(storageWall,'z')-hi(masterBed,'z')>=.76,'The foot of the bed has at least 0.76 m to the storage wall');
assert.ok(lo(eastRun,'x')-hi(windowSeat,'x')>=.91,'The dressing aisle is at least 0.91 m beside the window seat');
assert.ok(hi(wardrobe,'z')<=6.45&&Math.abs(hi(wardrobe,'x')-4.875)<1e-8,'The east wardrobe stands against the partition and stops at the door');
assert.ok(Math.abs(hi(storageWall,'z')-8.125)<1e-8&&lo(storageWall,'x')>=2.55-1e-8,'The storage wall is opposite the bed');
// The square column: the window seat starts at its face, and the niche shelf is flush with it.
const westColumn=suite.obstacles.find(o=>o.name==='Retained concrete column'&&Math.abs(o.x)<.01&&Math.abs(o.z-7.75)<.01);
assert.ok(Math.abs(lo(windowSeat,'z')-hi(westColumn,'z'))<1e-8,'The window seat starts at the square column');
assert.ok(Math.abs(hi(niche,'z')-lo(westColumn,'z'))<1e-8&&hi(niche,'x')<=hi(westColumn,'x')+1e-8,'The niche shelf is flush with the square column');
// Full-height storage keeps both west windows clear.
const tall=[wardrobe,storageWall,niche,...runs];
for(const [a,b]of [[5.1,6.9],[8.2,9.1]])assert.equal(tall.some(o=>lo(o,'x')<.6&&lo(o,'z')<b&&hi(o,'z')>a),false,'No tall cabinet stands in front of a window');
assert.ok(hi(windowSeat,'x')<=.45+1e-8,'The window seat is low and shallow');
const storageLength=tall.reduce((sum,o)=>sum+Math.max(o.w,o.d),0);
assert.ok(storageLength>=7.8,'At least 7.8 m of full-height storage in the bedroom and dressing');
assert.ok(suite.furniture.getObjectByName('Dressing cabinet above window'),'The dressing window has a cabinet above it');
assert.equal(suite.furniture.getObjectByName('Bed bridge cabinets'),undefined,'No cabinet is above the bed');
// The dressing run and the storage wall opposite the bed meet at one clean corner.
assert.ok(Math.abs(lo(eastRun,'z')-lo(storageWall,'z'))<1e-9,'The dressing run and the storage wall share one front line');
assert.ok(Math.abs(hi(eastRun,'x')-lo(storageWall,'x'))<1e-9,'The dressing run meets the end of the storage wall with no gap');
const utilityWall=suite.obstacles.find(o=>!o.furniture&&Math.abs(lo(o,'x')-2.55)<1e-6&&lo(o,'z')>8.2);
assert.ok(utilityWall&&Math.abs(hi(eastRun,'x')-lo(utilityWall,'x'))<1e-9,'The back of the dressing run is on the wall line');
const rowOf=o=>measured.find(r=>r.name===o.name&&Math.abs(r.x-o.x)<1e-6&&Math.abs(r.z-o.z)<1e-6);
assert.ok(Math.abs(rowOf(eastRun).max[1]-rowOf(storageWall).max[1])<1e-4,'The dressing run and the storage wall have the same top');
assert.ok(Math.abs(rowOf(eastRun).min[2]-lo(storageWall,'z'))<1e-4&&Math.abs(rowOf(eastRun).max[0]-lo(storageWall,'x'))<1e-4,'The dressing run mesh ends exactly at the corner');
console.log(`Version 2 checked: one-wall kitchen, living contents, table at the window wall, TV view ${viewAngle.toFixed(1)} degrees, aligned bedroom and dressing storage, and clear passages.`);
}
const again=buildHome(undefined,'original');
assert.deepEqual(again.obstacles,original.obstacles,'The new layout does not change original geometry');
assert.deepEqual(again.fixtures,original.fixtures,'The new layout does not change original fixtures');

// Exercise the actual switch method with real model geometry, without a GPU.
const {HomeScene}=await import('../tmp/layout-check/home-scene.mjs');
const {WalkInput}=await import('../tmp/layout-check/walk-input.mjs');
const artwork=new T.Texture(),home=buildHome(artwork),graph=new T.Scene();graph.add(home.root);
let artworkDisposals=0;artwork.addEventListener('dispose',()=>artworkDisposals++);
let oldTextureDisposals=0;home.textures[0].addEventListener('dispose',()=>oldTextureDisposals++);
const scene=Object.assign(Object.create(HomeScene.prototype),{
 home,artwork,scene:graph,camera:new T.PerspectiveCamera(),player:new T.Vector3(2.95,1.62,5.84),
 renderer:{domElement:{},shadowMap:{}},controls:{target:new T.Vector3(3,0,6)},
 callbacks:{onLock(){},onPosition(){}},input:new WalkInput(),clearKeys(){this.input.clear();},
 mode:'plan',furnished:false,night:true,yaw:.7,pitch:.1,immersive:true,transition:{},
});
scene.camera.position.set(3,19,6);scene.input.press(1,'ArrowUp');
const camera=scene.camera.position.clone(),target=scene.controls.target.clone();
scene.setLayout('suite');
assert.ok(scene.camera.position.equals(camera)&&scene.controls.target.equals(target),'Switching keeps the comparison camera');
assert.equal(scene.home.furniture.visible,false,'Switching keeps hidden furniture');
assert.ok(scene.home.lights.every(light=>light.intensity===10),'Switching keeps evening light');
assert.equal(scene.home.upper.visible,false,'Plan walls stay cut');
assert.equal(scene.input.pointers.size,0,'Switching stops held movement');
assert.equal(scene.immersive,false,'Switching pauses the walk');
assert.equal(graph.children.length,1,'The previous model is removed');
assert.equal(oldTextureDisposals,1,'The previous model releases its textures');
assert.equal(artworkDisposals,0,'The shared artwork remains usable');
scene.setFurniture(true);
assert.ok(clear(scene.home,scene.player.x,scene.player.z),'Restoring furniture moves the player out of the new bed');
scene.mode='walk';scene.setLayout('original');
assert.equal(scene.home.upper.visible,true,'Walk walls remain full height');
assert.equal(scene.home.ceiling.visible,true,'Walk ceiling remains visible');
assert.ok(scene.camera.position.equals(scene.player),'The walk camera follows the safe player position');
assert.deepEqual(scene.home.obstacles,original.obstacles,'Switching back restores the original layout');
assert.equal(artworkDisposals,0,'Repeated switching keeps shared artwork');
scene.setLayout('suite');scene.goToRoom('dressing');
assert.equal(scene.player.x,1.3,'Dressing navigation uses the new room data');
assert.equal(scene.player.z,8.75,'Dressing navigation reaches clear floor');
scene.setLayout('social');scene.goToRoom('dining');
assert.ok(scene.home.rooms.some(r=>r.id==='dining'),'Switching loads the dining room');
assert.ok(clear(scene.home,scene.player.x,scene.player.z),'Dining navigation reaches clear floor');
assert.equal(scene.home.upper.visible,true,'The third layout keeps full walls in walking mode');
scene.setLayout('suite');
assert.ok(scene.home.rooms.some(r=>r.id==='master')&&!scene.home.rooms.some(r=>r.id==='dining'),'Switching back restores the bedroom');
console.log(`Three layouts checked: retained walls, island, TV, storage, furniture orientation, ${measured.length} suite bounds, ${targets.length} suite routes, and version switching.`);
