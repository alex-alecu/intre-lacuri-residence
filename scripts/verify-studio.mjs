import assert from 'node:assert/strict';
import * as T from 'three';

export function verifyStudio(home,canOccupy){
 let pocketDoors=0;
 home.upper.traverse(o=>{if(o.name==='Pocket door edge')pocketDoors++});
 assert.equal(pocketDoors,2,'Both suite doors retract into the partitions');
 const bounds=name=>new T.Box3().setFromObject(home.furniture.getObjectByName(name),true);
 const desk=bounds('Studio desk'),chair=bounds('Studio chair'),wardrobe=bounds('Studio wardrobe'),bed=bounds('Studio daybed');
 const mattress=bounds('Studio mattress').getSize(new T.Vector3());
 assert.ok(Math.abs(mattress.x-(home.guestBedOpen?1.60:.80))<1e-5&&Math.abs(mattress.z-2)<1e-5);
 assert.ok(Math.abs(desk.max.z-desk.min.z-1.42)<1e-5);
 assert.ok(wardrobe.min.z>desk.max.z&&wardrobe.max.z<2.6);
 assert.ok(bed.min.x-chair.max.x>.90,'Passage beside the desk chair');
 assert.ok(bed.max.z<2.45&&3.6-bed.max.z>1.15,'South balcony approach');
 assert.ok(!chair.clone().translate(new T.Vector3(.45,0,0)).intersectsBox(bed));
 const solid=home.obstacles.filter(o=>!o.furniture);
 for(const box of [desk,chair,wardrobe,bed]){
  const center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
  solid.push({x:center.x,z:center.z,w:size.x,d:size.z});
 }
 // Verify continuous paths, using mesh bounds even for wall furniture.
 for(const [x,z,endX,endZ] of [[9.55,3.05,14.6,3.05],[12.10,3.05,12.10,-.5],[11.67,3.05,11.67,.85]]){
  for(let i=0;i<=150;i++)assert.ok(canOccupy(x+(endX-x)*i/150,z+(endZ-z)*i/150,solid,home.polygons),'Studio routes clear');
 }
 const bench=bounds('Dining wall bench'),table=bounds('Dining table with wall bench'),sofa=bounds('Sofa with chaise');
 assert.ok(bench.min.x-sofa.max.x>=.78&&table.min.x-sofa.max.x>=.78);
 assert.ok(bench.max.x<13.95&&bench.max.z<8&&table.max.x<14);
 const counter=bounds('Kitchen counter');
 const seats=home.furniture.children.filter(o=>o.name==='Dining chair');
 assert.equal(seats.length,2);
 assert.ok(bench.max.x-bench.min.x>=1.20&&bench.max.x-bench.min.x<1.26);
 assert.ok(Math.abs((table.max.x-table.min.x)-1.20)<.001);
 assert.ok(sofa.min.x-8.25>=1.37&&bench.min.x-sofa.max.x>.83);
 for(const seat of seats){
  const pulled=new T.Box3().setFromObject(seat,true).translate(new T.Vector3(0,0,-.45));
  assert.ok(pulled.min.z-counter.max.z>=1.2,'Working space with dining chair pulled out');
 }
 assert.ok(sofa.min.z-counter.max.z>=1.20,'Working space behind sofa');
 console.log('V3 guest bed',mattress.x.toFixed(2),'m, clearance at chair',(bed.min.x-chair.max.x).toFixed(2),'m');
}
