import {rooms,roomFootprints} from './plan';

export type LayoutVersion='original'|'suite'|'social';
export const layoutOptions=[
 {id:'original' as const,name:'Living + birou',number:'01'},
 {id:'suite' as const,name:'Dormitor + dressing',number:'02'},
 {id:'social' as const,name:'Casă flexibilă',number:'03'},
];
export function isLayoutVersion(value:unknown):value is LayoutVersion{return layoutOptions.some(option=>option.id===value);}

const suiteRooms=rooms.flatMap(room=>{
 if(room.id==='living')return [
  {...room,name:'Dormitor matrimonial',x:0,z:4.7,d:3.425,measurement:'Proposed bedroom zone; dressing listed separately',area:15.333125,w:4.875,detail:'Pat, dulapuri și dressing aliniate',description:'Pat de 2 × 2 m, dulap de 1,70 m lângă ușă și dulapuri pe peretele din fața patului, aliniate cu dressingul. Toate au uși glisante. Peretele de deasupra patului rămâne liber.',visit:[3.9,6.9]},
  {id:'dressing',name:'Dressing',side:'ARIPA DE VEST',area:5.6921,x:0,z:7.6,w:2.55,d:2.3,measurement:'Proposed open dressing zone; not a source room area',primary:true,detail:'Dulapuri cu uși glisante',description:'Dulapuri închise cu uși glisante, până la 2,65 m, aliniate cu dulapurile din dormitor, și oglindă înaltă. Sub fereastră, o banchetă cu sertare, iar deasupra ferestrei, un dulap. O draperie de in poate închide dressingul noaptea.',visit:[1.3,8.75]},
 ];
 if(room.id==='kitchen')return [{...room,name:'Living cu bucătărie',detail:'Masă lângă fereastră, canapea mare',description:'Bucătărie pe un singur perete, cu frigider, chiuvetă și plită cu cuptor. Masă pentru șase lângă fereastră, cu bancă la perete, și canapea cu șezlong în fața televizorului, departe de fereastră.'}];
 if(room.id==='master')return [{...room,name:'Dormitor de est',detail:'Pat și acces la balcon'}];
 if(room.id==='guest')return [{...room,name:'Camera copilului',detail:'Pat la înălțime, tobogan și cort',description:'Pat la înălțime, cu saltea de 90 × 190 cm, scară din stejar și tobogan alb. Cort de lectură și rafturi pentru jucării sub pat. Măsuță rotundă, scaune moi și lumini calde. Dulapul de 2,75 m și accesul la ambele balcoane rămân libere.',visit:[.55,3.60]}];
 if(room.id==='daughter')return [{...room,name:'Gaming și birou',detail:'Birou, canapea și dulap cu uși glisante',description:'Birou de 1,30 m și televizor cu diagonala de 180 cm pe același perete de vest. Biroul este lângă fereastră, orientat spre perete. Canapea de 2,40 m în mijlocul camerei, cu spatele spre dulapul cu uși glisante de pe peretele de est. Măsuță cu depozitare și corp pentru consolă.',visit:[5.55,2.75]}];
 return [room];
});
const suiteFootprints:Record<string,number[][]>={
 ...roomFootprints,
 living:[[0,4.7],[4.875,4.7],[4.875,8.125],[2.55,8.125],[2.55,7.6],[.25,7.6],[.25,7.5],[0,7.5]],
 dressing:[[.25,7.6],[2.55,7.6],[2.55,9.63],[2.28,9.63],[2.28,9.9],[0,9.9],[0,8],[.25,8]],
 'hall-west-north':[[4,3.125],[6.075,3.125],[6.075,5.7],[6.45,5.7],[6.45,8.125],[5,8.125],[5,4.575],[4,4.575]],
};
const socialRooms=suiteRooms.map(room=>{
 if(room.id==='daughter')return {...room,detail:'Canapea pentru doi și perete media',description:'Televizorul cu diagonala de 180 cm este pe peretele de est, între două dulapuri, deasupra unei comode suspendate. Canapeaua cu două locuri are sertare sub șezut. Biroul de 1,46 m și dulapul cu fronturi glisante ocupă latura de vest.',visit:[5.15,2.68]};
 if(room.id==='hall-right')return {...room,name:'Intrarea principală · est',primary:true,detail:'Banchetă, cuier și oglindă',description:'Ușa de est rămâne liberă. Bancheta cu sertar, cuierul și dulapul formează un singur ansamblu.',visit:[7.46,9.21]};
 if(room.id==='hall-left')return {...room,name:'Intrarea de vest',primary:true,detail:'Dulap mobil de 98 × 40 cm',description:'Dulapul înalt maschează temporar ușa. Pe role și cu ghidaj în tavan, se rotește lângă perete pentru a elibera accesul.',visit:[5.58,8.75]};
 if(room.id==='utility')return {...room,name:'Debara',primary:true,detail:'Rafturi, dulap înalt și mașină mascată',description:'Lângă intrarea de vest, dulap pentru aspirator, rafturi pentru textile și cutii, mașina de spălat în spatele fronturilor.',visit:[4.55,8.73]};
 if(room.id==='bath')return {...room,name:'Băi',detail:'Două băi cu cadă'};
 if(room.id==='living')return {...room,detail:'Pat de 2 × 2 m și dulapuri pe colț',description:'Dulapurile de la picioarele patului continuă în dressing printr-un colț curbat.'};
 if(room.id==='dressing')return {...room,detail:'Fronturi continue, colț rotunjit',description:'Dulapuri cu fronturi coplanare, două curbe și oglindă înaltă. Banchetă cu sertare sub fereastră.',visit:[1.14,8.31]};
 if(room.id==='master')return {...room,name:'Birou și oaspeți',detail:'Divan extensibil, birou și dulap',description:'Divan de 80 × 200 cm, extensibil la 160 cm, cu birou pe peretele opus. Ambele ieșiri pe balcon rămân accesibile.',visit:[11.65,3.25]};
 if(room.id==='kitchen')return {...room,name:'Living și bucătărie',detail:'Masă pentru patru și colțar',description:'Bucătărie cu blat continuu sub dulapuri și zonă de cafea lângă frigider. Masă pentru patru lângă fereastră, colțar și măsuță ovală cu raft.',visit:[9.46,4.27]};
 return room;
});
// Eye-level viewpoints in the V3 model. Positions are also checked in the route tests.
export const detailViews=[
 {name:'Living',room:'kitchen',x:13.88,z:5.11,yaw:2.08,pitch:-.32},
 {name:'Măsuță',room:'kitchen',x:12.33,z:7.74,yaw:1.16,pitch:-.57},
 {name:'Blat de lucru',room:'kitchen',x:9.32,z:5.38,yaw:-1.17,pitch:-.27},
 {name:'Frigider și cafea',room:'kitchen',x:10.73,z:5.41,yaw:1.16,pitch:-.19},
 {name:'Gaming',room:'daughter',x:5.15,z:2.68,yaw:-1.06,pitch:-.32},
 {name:'Birou',room:'daughter',x:7.17,z:2.69,yaw:.99,pitch:-.35},
 {name:'Dulap vest',room:'hall-left',x:5.54,z:7.01,yaw:-3.10,pitch:-.16,parked:false},
 {name:'Acces liber',room:'hall-left',x:5.54,z:7.01,yaw:-3.10,pitch:-.16,parked:true},
 {name:'Debara',room:'utility',x:4.53,z:8.597,yaw:2.25,pitch:-.22},
 {name:'Dressing',room:'dressing',x:.79,z:6.85,yaw:-2.22,pitch:-.18},
 {name:'Masă pentru patru',room:'kitchen',x:12.08,z:5.54,yaw:-2.46,pitch:-.34},
 {name:'Intrare est',room:'hall-right',x:7.47,z:7.63,yaw:3.08,pitch:-.25},
 {name:'Banchetă și cuier',room:'hall-right',x:7.68,z:9.19,yaw:.49,pitch:-.24},
];
export function getLayout(version:LayoutVersion){
 if(version==='social')return {rooms:socialRooms,footprints:suiteFootprints};
 return version==='suite'?{rooms:suiteRooms,footprints:suiteFootprints}:{rooms,footprints:roomFootprints};
}
