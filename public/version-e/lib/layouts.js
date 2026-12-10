import { rooms, roomFootprints } from './plan.js';
export const layoutOptions = [
    {
        id: 'luxE',
        name: 'Daybed de citit',
        number: 'E'
    }
];
export function isLayoutVersion(value) {
    return layoutOptions.some((option)=>option.id === value);
}
const sharedSuiteRooms = rooms.flatMap((room)=>{
    if (room.id === 'living') return [
        {
            ...room,
            name: 'Dormitor matrimonial',
            area: 15.2475,
            x: 0,
            z: 4.7,
            w: 4.85,
            d: 3.425,
            measurement: 'Proposed bedroom zone; dressing listed separately',
            detail: 'Pat, birou mic și depozitare',
            description: 'Pat de 2 × 2 m, birou mic lângă pat, orientat spre fereastră, și dulapuri pentru haine împăturite. Acces din hol și zona de dressing.',
            visit: [
                4.40,
                6.10
            ]
        },
        {
            id: 'dressing',
            name: 'Dressing',
            side: 'ARIPA DE VEST',
            area: 5.6921,
            x: 0,
            z: 7.6,
            w: 2.55,
            d: 2.3,
            measurement: 'Proposed open dressing zone; not a source room area',
            primary: true,
            detail: 'Dulapuri cu uși glisante',
            description: 'Dulapuri închise pe două laturi, uși glisante, oglindă înaltă și un taburet tapițat. Fereastra rămâne liberă.',
            visit: [
                1.3,
                8.75
            ]
        }
    ];
    if (room.id === 'master') return [
        {
            ...room,
            name: 'Dormitor de est',
            detail: 'Pat și acces la balcon'
        }
    ];
    if (room.id === 'guest') return [
        {
            ...room,
            name: 'Camera copilului',
            detail: 'Pat la înălțime, tobogan și cort',
            description: 'Pat la înălțime, cu saltea de 90 × 190 cm, scară din stejar și tobogan alb. Cort de lectură și rafturi pentru jucării sub pat. Măsuță rotundă, scaune moi și lumini calde. Dulapul de 2,75 m și accesul la ambele balcoane rămân libere.',
            visit: [
                .55,
                3.60
            ]
        }
    ];
    if (room.id === 'daughter') return [
        {
            ...room,
            name: 'Gaming și birou',
            detail: 'Birou, canapea și dulap cu uși glisante',
            description: 'Birou de 1,30 m și televizor cu diagonala de 180 cm pe același perete de vest. Biroul este lângă fereastră, orientat spre perete. Canapea de 2,40 m în mijlocul camerei, cu spatele spre dulapul cu uși glisante de pe peretele de est. Măsuță cu depozitare și corp pentru consolă.',
            visit: [
                5.55,
                2.75
            ]
        }
    ];
    return [
        room
    ];
});
const sharedSuiteFootprints = {
    ...roomFootprints,
    living: [
        [
            0,
            4.7
        ],
        [
            4.85,
            4.7
        ],
        [
            4.85,
            8.125
        ],
        [
            2.55,
            8.125
        ],
        [
            2.55,
            7.6
        ],
        [
            .25,
            7.6
        ],
        [
            .25,
            7.5
        ],
        [
            0,
            7.5
        ]
    ],
    dressing: [
        [
            .25,
            7.6
        ],
        [
            2.55,
            7.6
        ],
        [
            2.55,
            9.63
        ],
        [
            2.28,
            9.63
        ],
        [
            2.28,
            9.9
        ],
        [
            0,
            9.9
        ],
        [
            0,
            8
        ],
        [
            .25,
            8
        ]
    ],
    'hall-west-north': [
        [
            4,
            3.125
        ],
        [
            6.075,
            3.125
        ],
        [
            6.075,
            5.7
        ],
        [
            6.45,
            5.7
        ],
        [
            6.45,
            8.125
        ],
        [
            5,
            8.125
        ],
        [
            5,
            4.55
        ],
        [
            4,
            4.55
        ]
    ]
};
const suiteRooms = sharedSuiteRooms.map((room)=>{
    if (room.id === 'living') return {
        ...room,
        area: 15.333125,
        w: 4.875,
        detail: 'Pat, dulapuri și dressing aliniate',
        description: 'Pat de 2 × 2 m, dulap de 1,70 m lângă ușă și dulapuri pe peretele din fața patului, aliniate cu dressingul. Toate au uși glisante. Peretele de deasupra patului rămâne liber.',
        visit: [
            3.9,
            6.9
        ]
    };
    if (room.id === 'dressing') return {
        ...room,
        description: 'Dulapuri închise cu uși glisante, până la 2,65 m, aliniate cu dulapurile din dormitor, și oglindă înaltă. Sub fereastră, o banchetă cu sertare, iar deasupra ferestrei, un dulap. O draperie de in poate închide dressingul noaptea.'
    };
    if (room.id === 'kitchen') return {
        ...room,
        name: 'Living cu bucătărie',
        detail: 'Masă lângă fereastră, canapea mare',
        description: 'Bucătărie pe un singur perete, cu frigider, chiuvetă și plită cu cuptor. Masă pentru șase lângă fereastră, cu bancă la perete, și canapea cu șezlong în fața televizorului, departe de fereastră.'
    };
    return room;
});
const suiteFootprints = {
    ...sharedSuiteFootprints,
    living: [
        [
            0,
            4.7
        ],
        [
            4.875,
            4.7
        ],
        [
            4.875,
            8.125
        ],
        [
            2.55,
            8.125
        ],
        [
            2.55,
            7.6
        ],
        [
            .25,
            7.6
        ],
        [
            .25,
            7.5
        ],
        [
            0,
            7.5
        ]
    ]
};
const socialRooms = sharedSuiteRooms.map((room)=>{
    if (room.id === 'daughter') return {
        ...room,
        description: 'Birou de 1,60 m pe peretele de vest, cu sertare și scaun de lucru. Canapea de 2,40 m și televizor cu diagonala de 180 cm. Dulap cu uși glisante pe tot peretele de est, corpuri închise deasupra biroului, măsuță cu depozitare și corp pentru consolă.',
        visit: [
            5.8,
            2.35
        ]
    };
    if (room.id === 'master') return {
        ...room,
        id: 'dining',
        name: 'Dining',
        detail: 'Masă pentru șase persoane',
        description: 'Fostul dormitor devine loc de luat masa. Insula leagă camerele, iar trecerea din est păstrează accesul la balcon.',
        visit: [
            13.65,
            2.30
        ]
    };
    if (room.id === 'kitchen') return {
        ...room,
        name: 'Living și bucătărie',
        detail: 'Canapea și TV de 160 cm',
        description: 'Canapea orientată spre televizor, cu un culoar de lucru în spate. Peretele de 1,35 m formează insula; structura din stânga rămâne întreagă.',
        visit: [
            10.10,
            6.30
        ]
    };
    return room;
});
const socialFootprints = {
    ...sharedSuiteFootprints,
    dining: [
        [
            10.325,
            0
        ],
        [
            14.2,
            0
        ],
        [
            14.2,
            3.6
        ],
        [
            10.325,
            3.6
        ]
    ]
};
const baseById = Object.fromEntries(rooms.map((r)=>[
        r.id,
        r
    ]));
const oursRooms = [
    {
        id: 'living',
        name: 'Lounge',
        side: 'ARIPA DE VEST',
        area: 13,
        x: 0,
        z: 1,
        w: 3.9,
        d: 3.3,
        measurement: 'Former guest room, south wall removed',
        primary: true,
        detail: 'Canapea 270, TV, fotoliu',
        description: 'Canapea de 2,70 m cu fața spre peretele TV din stejar, fotoliu de catifea, covor din lână nevopsită. Peretele spre dining este demolat.',
        visit: [
            3.55,
            4.55
        ],
        yaw: .64
    },
    {
        id: 'kitchen',
        name: 'Bucătărie și dining',
        side: 'ARIPA DE VEST',
        area: 24,
        x: 0,
        z: 4.3,
        w: 5.4,
        d: 5.6,
        measurement: 'Open social core',
        primary: true,
        detail: 'Insulă 2,80 m, masă pentru 8',
        description: 'Masă de stejar 240 × 100 cm pentru opt persoane, insulă de 2,80 m cu blat de cuarțit, linie de lucru pe peretele de sud și perete înalt cu cămară, cuptoare, congelator și frigider.',
        visit: [
            4.65,
            5.25
        ],
        yaw: 2.5
    },
    {
        id: 'office2',
        name: 'Birou 2 / oaspeți',
        side: 'ARIPA DE VEST',
        area: 12,
        x: 3.95,
        z: 0,
        w: 4.1,
        d: 3,
        measurement: 'Former child room',
        primary: true,
        detail: 'Birou și canapea extensibilă',
        description: 'Birou pe peretele de nord, sub fereastră, și canapea extensibilă pentru oaspeți.',
        visit: [
            5.4,
            2.55
        ],
        yaw: 0
    },
    {
        id: 'office1',
        name: 'Birou 1',
        side: 'ARIPA DE EST',
        area: 14,
        x: 10.3,
        z: 0,
        w: 3.9,
        d: 3.6,
        measurement: 'Former ap. 7 bedroom',
        primary: true,
        detail: 'Birou și acces la balcon',
        description: 'Birou de 1,90 m pe peretele de nord, lângă fereastră, cu ieșire la balcon.',
        visit: [
            12.4,
            2.75
        ],
        yaw: 0
    },
    {
        id: 'master',
        name: 'Dormitor matrimonial',
        side: 'ARIPA DE EST',
        area: 22,
        x: 10.05,
        z: 3.75,
        w: 4.15,
        d: 4.3,
        measurement: 'Former ap. 7 living',
        primary: true,
        detail: 'Pat 180 și dulap de 3,90 m',
        description: 'Pat de 1,80 m cu tăblia pe peretele de sud, dulap de 3,90 m pe peretele de nord.',
        visit: [
            10.55,
            5.1
        ],
        yaw: -2.5
    },
    {
        id: 'entry',
        name: 'Intrare',
        side: 'SPAȚIU COMUN',
        area: 6,
        x: 4.3,
        z: 7.7,
        w: 2.2,
        d: 2.2,
        measurement: 'Shared entry',
        primary: true,
        detail: 'Cuier și bancă',
        description: 'Dulap pentru haine și trecere spre zona socială.',
        visit: [
            5.6,
            9.25
        ],
        yaw: 0
    },
    {
        ...baseById['bath'],
        name: 'Baia de vest'
    },
    {
        ...baseById['bath-right'],
        primary: true
    }
];
const oursFootprints = Object.fromEntries(oursRooms.map((r)=>[
        r.id,
        roomFootprints[r.id] && [
            'bath',
            'bath-right'
        ].includes(r.id) ? roomFootprints[r.id] : [
            [
                r.x,
                r.z
            ],
            [
                r.x + r.w,
                r.z
            ],
            [
                r.x + r.w,
                r.z + r.d
            ],
            [
                r.x,
                r.z + r.d
            ]
        ]
    ]));
const v5Rooms = oursRooms.map((r)=>{
    if (r.id === 'living') return {
        ...r,
        detail: 'TV pe peretele de nord, canapea 270',
        description: 'Televizorul stă pe porțiunea plină a peretelui de nord, cu lumina ferestrelor din lateral. Canapeaua de 2,70 m este la 1,8 m de ecran.',
        visit: [
            3.35,
            4.75
        ],
        yaw: .3
    };
    if (r.id === 'kitchen') return {
        ...r,
        detail: 'Coloană pe perete, insulă cu chiuvetă, masă pentru 6',
        description: 'Coloana înaltă (frigider, congelator, cuptoare, cămară) stă lipită de peretele holului. Plita e pe peretele de sud, cu hotă spre fațadă; chiuveta și mașina de spălat vase sunt în insulă, cu fața spre cameră. Masa de 180 × 90 stă lângă fereastră.',
        visit: [
            3.05,
            6.35
        ],
        yaw: 2.68
    };
    if (r.id === 'entry') return {
        ...r,
        detail: 'Colț de cafea pe peretele băii',
        description: 'Blat de 1,60 m cu espressor și rafturi din stejar, lângă intrare, în afara zonei de gătit.',
        visit: [
            4.75,
            8.05
        ],
        yaw: -.5
    };
    return r;
});
const v6Rooms = oursRooms.map((r)=>{
    if (r.id === 'living') return { ...r, detail: 'Canapea 240, TV pe peretele de nord', description: 'Lounge mai mic: canapea de 2,40 m la 2,1 m de televizor, ferestrele în lateral. În spatele canapelei rămân 108 cm liberi până la masă.', visit: [3.65, 4.8], yaw: .46 };
    if (r.id === 'kitchen') return { ...r, detail: 'Masă 180-240, insulă de lucru, coloană pe perete', description: 'Masă de 180 × 90 pentru 6, se extinde la 240 pentru 8, cu cel puțin 90 cm liberi pe fiecare latură. Insula de 1,5 × 0,8 m e doar pentru preparare și sertare. Apa și curentul sunt pe peretele de sud: mașina de vase, chiuveta, plita lângă colț și cuptoare.', visit: [3.0, 6.85], yaw: 2.62 };
    if (r.id === 'entry') return { ...r, detail: 'Cămară walk-in cu colț de cafea', description: 'Cămara de 1,15 × 1,45 m are rafturi pe ambele laturi și blatul de cafea în fund, cu ușa spre intrare.', visit: [5.65, 8.25], yaw: 0 };
    return r;
});
const v7Rooms = [
    ...v6Rooms.filter((r)=>!['master', 'office1', 'entry'].includes(r.id)),
    { ...v6Rooms.find((r)=>r.id === 'entry'), detail: 'Intrare, cuier, vedere spre ferestre', description: 'O singură ușă de intrare. Cuierul e în dreapta, iar cămara s-a mutat în spatele coloanei de bucătărie, cu ușa lângă frigider.', visit: [5.55, 9.6], yaw: 0 },
    { ...v6Rooms.find((r)=>r.id === 'master'), name: 'Dormitor matrimonial', detail: 'Dormitor → dressing → baie cu cadă', description: 'Fără perete de dulapuri: comodă joasă, bancă la picior, fotoliu la fereastră. Hainele stau în dressingul de pe hol, între dormitor și baie.', visit: [10.6, 5.9], yaw: -2.2 },
    { ...v6Rooms.find((r)=>r.id === 'office1'), name: 'Birou 1 / bibliotecă', detail: 'Birou la fereastră, perete de cărți', description: 'Biroul stă la fereastra balconului, iar peretele opus e bibliotecă, cu un fotoliu de citit.', visit: [12.4, 2.9], yaw: 0 },
    { id: 'dressing', name: 'Dressing', side: 'ARIPA DE EST', area: 7, x: 8.25, z: 2.56, w: 1.67, d: 5.4, measurement: 'Former ap. 7 corridor', primary: true, detail: '3,7 m de dulapuri', description: 'Fostul hol al ap. 7: dulapuri pe o parte, spălătoria la capăt, lângă baie.', visit: [9.3, 7.2], yaw: 0 }
];
const room = (id, name, side, x, z, w, d, detail, description, visit, yaw, primary = true)=>({ id, name, side, area: Math.round(w * d), x, z, w, d, measurement: 'Concept', primary, detail, description, visit, yaw });
const conceptRooms = (b)=>[
    b ? room('living', 'Snug TV', 'APARTAMENTUL 6', 4.0, 0, 4.1, 3.0, 'TV pe peretele plin, canapea 190', 'Camera de nord-centru devine snug deschis spre spațiul central. Televizorul stă pe peretele dintre apartamente, fără ferestre în față sau în spate.', [5.4, 3.7], -.73)
      : room('living', 'Lounge', 'APARTAMENTUL 6', 0, 1.0, 3.85, 3.0, 'Canapea 240, TV pe peretele de nord', 'Lounge-ul stă la balcon, în aceeași cameră lungă cu masa și bucătăria.', [2.6, 4.3], 0),
    room('kitchen', 'Bucătărie și dining', 'APARTAMENTUL 6', 0, 4.0, 4.1, 5.9, 'Perete de gătit 4,1 m, bloc de stejar, masă 200→260', 'Apa și curentul sunt toate pe peretele de sud. Blocul de stejar ține frigiderul, congelatorul, cuptoarele, cămara-coloană, dulapul de cafea și cuierul. Insula e doar pentru preparare.', [3.05, 6.55], 2.6),
    b ? room('office2', 'Camera-grădină (birou 2 / oaspeți)', 'APARTAMENTUL 6', 0, 1.0, 3.85, 3.0, 'Birou cu balcon, se deschide spre dining', 'Biroul și camera de oaspeți stau la balcon, cu apus. Trei panouri glisante o deschid complet spre masă.', [2.4, 4.6], 0)
      : room('office2', 'Birou 2 / oaspeți', 'APARTAMENTUL 6', 4.0, 0, 4.0, 3.0, 'Se deschide prin panouri glisante', 'Ziua panourile stau deschise, iar de la ușa de intrare vezi 10 m până la fereastra de nord.', [5.1, 3.7], 0),
    room('entry', 'Intrare', 'APARTAMENTUL 6', 5.0, 7.75, 3.0, 2.15, 'Vedere de 10 m spre nord', 'Holul se deschide direct spre spațiul central. Cuier în blocul de stejar, depozitare pe peretele de est.', [5.55, 9.55], 0),
    room('dressing', 'Hol suită', 'APARTAMENTUL 7', 8.25, 2.5, 1.75, 2.1, 'Spălătorie și lenjerii', 'Holul suitei: mașina de spălat și uscătorul, apoi dulapul de lenjerii.', [9.4, 4.3], 0),
    room('master', 'Dormitor', 'APARTAMENTUL 7', 10.25, 3.75, 3.95, 4.25, 'Pat 180×200, perete de dulapuri de 3,7 m', 'Camera mare de sud a dezvoltatorului, cu peretele existent păstrat. Capul patului e pe peretele existent, cu fereastra de est în lateral; dulapurile ocupă tot peretele de sud. Se intră pe ușa arcuită din galerie.', [10.7, 5.55], -1.9),
    room('office1', 'Biroul lui', 'APARTAMENTUL 7', 10.25, 0, 3.95, 3.6, 'Birou la balcon, sală mică la perete', 'Camera de nord, cu balconul de NE. Biroul de 160×100 stă pe peretele de est, cu lumina balconului din stânga. Rack-ul e la peretele de vest, cu 70 cm de la bară la fiecare perete și banca parcată în el; bicicleta stă la perete.', [12.6, 3.2], .6),
    room('bath', 'Camera de duș', 'APARTAMENTUL 6', 6.18, 3.16, 1.82, 2.44, 'Duș walk-in', 'Ușă glisantă din holul mic, lângă distribuitoare.', [7.35, 6.2], 0),
    room('bath-right', 'Baie cu cadă', 'APARTAMENTUL 7', 8.25, 0, 1.85, 2.4, 'Cadă sub fereastră', 'Baia suitei.', [9.45, 3.3], 0)
];
const luxRooms = (d = false, e = false)=>[
    room('living', 'Lounge', 'APARTAMENTUL 6', 0, 1.0, 3.85, 2.95, 'Canapea L 290×210, perete de cărți cu TV', 'Canapeaua L are 290 cm, cu șezlong la vest, și toate locurile privesc spre TV. Peretele de nord e o bibliotecă de stejar cu ~350 de cărți, cu TV-ul de 65" în nișa salvie din mijloc.', [3.3, 4.5], .35),
    e ? room('reading', 'Colțul ei de citit', 'APARTAMENTUL 6', 7.05, .2, .9, 2.0, 'Daybed de citit, care e și pat de oaspeți', 'Un daybed de 90×200, cu ramă de stejar, saltea de in și perne, stă la peretele de est, lângă fereastră. Ziua e locul ei de citit; pentru oaspeți se trage a doua saltea de dedesubt și devine pat dublu. Canapeaua extensibilă a dispărut, așa că peretele de sud rămâne liber.', [5.4, 2.4], -.6)
      : room('reading', 'Colțul ei de citit', 'APARTAMENTUL 6', 4.3, 0, 2.6, .6, 'Bancă la fereastră între două rafturi subțiri', 'O bancă joasă de 180×60 la fereastra de nord a biroului ei, cu pernă de in și sertare. De o parte și de alta are câte un raft deschis de stejar, adânc de 28 cm; mai are aplică de citit și perdea scurtă. Fără dulapuri, ca să rămână aerisit.', [5.6, 2.3], 0),
    d ? room('kitchen', 'Bucătărie + masă', 'APARTAMENTUL 6', 0, 4.0, 3.8, 5.9, 'Perete de gătit de 5 m, insulă de 230×100, cât masa', 'Fără cămară walk-in: peretele de sud are 5 m, cu coloane pentru cuptoare și frigider lângă intrare. Insula salvie canelată de 230×100 are lungimea mesei și stă pe aceeași axă. Pentru provizii rămâne un dulap de cămară puțin adânc.', [4.7, 5.9], 2.2)
      : room('kitchen', 'Bucătărie + masă', 'APARTAMENTUL 6', 0, 4.0, 3.4, 5.9, 'Perete de gătit 3,4 m, insulă D, cămară de 2,3 m²', 'Nimeni nu trece prin bucătărie. Masa ovală de 230 (290 extinsă) stă sub un plafon cu lumină ascunsă; insula salvie canelată e doar pentru preparare.', [4.7, 5.9], 2.2),
    room('office2', 'Biroul ei', 'APARTAMENTUL 6', 3.98, 0, 4.02, 3.04, 'Birou 160×100, bancă de citit, canapea extensibilă', 'Camera de nord de lângă intrare, fără dulapuri. Biroul e la peretele de vest, cu fereastra în dreapta; la fereastră e banca de citit. Canapeaua extensibilă stă la peretele de sud și se deschide complet spre fereastră, ca pat de 140×200 pentru oaspeții rari.', [6.7, 2.4], 1.25),
    room('entry', 'Intrare + cafea + bibliotecă', 'APARTAMENTUL 6', 5.1, 3.16, 2.9, 6.74, 'Hol deschis, nișă de cafea, nișă de cărți', 'De la ușă vezi direct până la fereastra de nord. Lângă intrare rămâne peretele scurt existent cu tabloul electric. În spațiul central, nișa arcuită de cafea și biblioteca de nuc cu jocurile în sertare.', [5.55, 9.55], 0),
    room('dressing', 'Galerie', 'APARTAMENTUL 7', 8.25, 2.5, 1.85, 5.5, 'Spălătorie, lenjerii, dulapuri', 'Ușa arcuită de noapte duce în galeria aripii liniștite: mașina de spălat și uscătorul, lenjeriile, dulapurile și depozitarea.', [9.5, 7.2], 0),
    room('master', 'Dormitor', 'APARTAMENTUL 7', 10.25, 0, 3.95, 4.6, 'Pat 180×200, 18 m², cu fața spre balcon', 'Capul patului e pe peretele de sud, cu fața spre balconul de NE. Peretele de dulapuri e la vest, iar în jumătatea de nord rămâne loc liber.', [13.7, 0.7], 2.67),
    room('office1', 'Biroul lui', 'APARTAMENTUL 7', 10.25, 4.75, 3.95, 3.25, 'Birou 160×100, sală mică la perete', 'E în primul rând birou: biroul 160×100 la fereastra de est. Echipamentul de sală stă la peretele de lamele de stejar: rack-ul, cu 70 cm de la bară la perete, și banca parcată sub fereastră. Când te antrenezi, scoți scaunul pe ușă. Podeaua e de stejar peste tot.', [10.7, 6.0], -1.1),
    room('bath', 'Camera de duș', 'APARTAMENTUL 6', 6.18, 3.16, 1.82, 2.44, 'Duș walk-in, zellige verde', 'Duș walk-in, WC suspendat, lavoar de stejar cu oglindă ovală.', [7.3, 6.3], 0),
    room('bath-right', 'Baie cu cadă', 'APARTAMENTUL 7', 8.25, 0, 1.85, 2.4, 'Cadă sub fereastră', 'Baia suitei.', [9.6, 3.1], .2)
];
export function getLayout(version) {
    if (version === 'cA' || version === 'cB' || version === 'lux' || version === 'luxD' || version === 'luxE') {
        const rs = version === 'lux' || version === 'luxD' || version === 'luxE' ? luxRooms(version !== 'lux', version === 'luxE') : conceptRooms(version === 'cB');
        return { rooms: rs, footprints: Object.fromEntries(rs.map((r)=>[r.id, [[r.x, r.z], [r.x + r.w, r.z], [r.x + r.w, r.z + r.d], [r.x, r.z + r.d]]])) };
    }
    if (version === 'v7') return {
        rooms: v7Rooms,
        footprints: oursFootprints
    };
    if (version === 'v6') return {
        rooms: v6Rooms,
        footprints: oursFootprints
    };
    if (version === 'v5') return {
        rooms: v5Rooms,
        footprints: oursFootprints
    };
    if (version === 'ours') return {
        rooms: oursRooms,
        footprints: oursFootprints
    };
    if (version === 'social') return {
        rooms: socialRooms,
        footprints: socialFootprints
    };
    return version === 'suite' ? {
        rooms: suiteRooms,
        footprints: suiteFootprints
    } : {
        rooms,
        footprints: roomFootprints
    };
}
