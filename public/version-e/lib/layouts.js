// concept room: footprint x, z, w, d in metres; visit = [x, z] spot used by the room buttons
const room = (id, name, side, x, z, w, d, detail, description, visit, yaw, primary = true)=>({ id, name, side, area: Math.round(w * d), x, z, w, d, measurement: 'Concept', primary, detail, description, visit, yaw });
const luxRooms = [
    room('living', 'Lounge', 'APARTAMENTUL 6', 0, 1.0, 3.85, 2.95, 'Canapea L 290×210, perete de cărți cu TV', 'Canapeaua L are 290 cm, cu șezlong la vest, și toate locurile privesc spre TV. Peretele de nord e o bibliotecă de stejar cu ~350 de cărți, cu TV-ul de 65" în nișa salvie din mijloc.', [3.3, 4.5], .35),
    room('reading', 'Colțul ei de citit', 'APARTAMENTUL 6', 7.05, .2, .9, 2.0, 'Daybed de citit, care e și pat de oaspeți', 'Un daybed de 90×200, cu ramă de stejar, saltea de in și perne, stă la peretele de est, lângă fereastră. Ziua e locul ei de citit; pentru oaspeți se trage a doua saltea de dedesubt și devine pat dublu. Canapeaua extensibilă a dispărut, așa că peretele de sud rămâne liber.', [5.4, 2.4], -.6),
    room('kitchen', 'Bucătărie + masă', 'APARTAMENTUL 6', 0, 4.0, 3.8, 5.9, 'Perete de gătit de 5 m, insulă de 230×100, cât masa', 'Fără cămară walk-in: peretele de sud are 5 m, cu coloane pentru cuptoare și frigider lângă intrare. Insula salvie canelată de 230×100 are lungimea mesei și stă pe aceeași axă. Pentru provizii rămâne un dulap de cămară puțin adânc.', [4.7, 5.9], 2.2),
    room('office2', 'Biroul ei', 'APARTAMENTUL 6', 3.98, 0, 4.02, 3.04, 'Birou 160×100, bancă de citit, canapea extensibilă', 'Camera de nord de lângă intrare, fără dulapuri. Biroul e la peretele de vest, cu fereastra în dreapta; la fereastră e banca de citit. Canapeaua extensibilă stă la peretele de sud și se deschide complet spre fereastră, ca pat de 140×200 pentru oaspeții rari.', [6.7, 2.4], 1.25),
    room('entry', 'Intrare + cafea + bibliotecă', 'APARTAMENTUL 6', 5.1, 3.16, 2.9, 6.74, 'Hol deschis, nișă de cafea, nișă de cărți', 'De la ușă vezi direct până la fereastra de nord. Lângă intrare rămâne peretele scurt existent cu tabloul electric. În spațiul central, nișa arcuită de cafea și biblioteca de nuc cu jocurile în sertare.', [5.55, 9.55], 0),
    room('dressing', 'Galerie', 'APARTAMENTUL 7', 8.25, 2.5, 1.85, 5.5, 'Spălătorie, lenjerii, dulapuri', 'Ușa arcuită de noapte duce în galeria aripii liniștite: mașina de spălat și uscătorul, lenjeriile, dulapurile și depozitarea.', [9.5, 7.2], 0),
    room('master', 'Dormitor', 'APARTAMENTUL 7', 10.25, 0, 3.95, 4.6, 'Pat 180×200, 18 m², cu fața spre balcon', 'Capul patului e pe peretele de sud, cu fața spre balconul de NE. Peretele de dulapuri e la vest, iar în jumătatea de nord rămâne loc liber.', [13.7, 0.7], 2.67),
    room('office1', 'Biroul lui', 'APARTAMENTUL 7', 10.25, 4.75, 3.95, 3.25, 'Birou 160×100, sală mică la perete', 'E în primul rând birou: biroul 160×100 la fereastra de est. Echipamentul de sală stă la peretele de lamele de stejar: rack-ul, cu 70 cm de la bară la perete, și banca parcată sub fereastră. Când te antrenezi, scoți scaunul pe ușă. Podeaua e de stejar peste tot.', [10.7, 6.0], -1.1),
    room('bath', 'Camera de duș', 'APARTAMENTUL 6', 6.18, 3.16, 1.82, 2.44, 'Duș walk-in, zellige verde', 'Duș walk-in, WC suspendat, lavoar de stejar cu oglindă ovală.', [7.3, 6.3], 0),
    room('bath-right', 'Baie cu cadă', 'APARTAMENTUL 7', 8.25, 0, 1.85, 2.4, 'Cadă sub fereastră', 'Baia suitei.', [9.6, 3.1], .2)
];
export function getLayout() {
    return {
        rooms: luxRooms,
        footprints: Object.fromEntries(luxRooms.map((r)=>[r.id, [[r.x, r.z], [r.x + r.w, r.z], [r.x + r.w, r.z + r.d], [r.x, r.z + r.d]]]))
    };
}
