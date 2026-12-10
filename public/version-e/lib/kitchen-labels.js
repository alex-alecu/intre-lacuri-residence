// Kitchen labels for layout D (luxD): what is inside each door / drawer.
// EDIT HERE. One entry per clickable item. `id` must match an id in the unit list in luxFurniture
// (tools/lux.js, spliced into lib/build-home.js); several fronts that share an id open together
// (a pair of doors) and show one label. `label` = first line, `sub` = optional smaller second line.
// An id with no entry here still opens, it just shows no label.
// Text from brief/lux/STORAGE.md (section c), units per DESIGN.md (g). "liber" = space left free for later.
export const KITCHEN_LABELS = [
    { id: 'trundle', label: 'Pat de oaspeți: a doua saltea', sub: 'se trage de sub daybed · pat dublu' },
    { id: 'laundry', label: 'Mașina de spălat + uscătorul', sub: 'coloană: uscătorul deasupra · detergenți sus' },
    { id: 'linen', label: 'Lenjerii, prosoape', sub: 'coșul de rufe jos · fier de călcat' },
    { id: 'trays', label: 'Tăvi, grătare, tocătoare', sub: 'pe cant, pull-out de 15' },
    // K1 cooking wall, west to east
    { id: 'oil', label: 'Condimente, sare', sub: 'jos: ulei, oțet, sos de soia' },
    { id: 'hob-towels', label: 'Prosoape, mănuși, folie', sub: 'și hârtie de copt' },
    { id: 'oven-trays', label: 'Tavă de friptură, forme de copt' },
    { id: 'oven', label: 'Cuptor cu abur' },
    { id: 'hob-boards', label: 'Tăvi, tocătoare, grătar' },
    { id: 'prep-top', label: 'Cuțite și ustensile' },
    { id: 'prep-pans', label: 'Tigăi și capace', sub: 'loc liber' },
    { id: 'prep-pots', label: 'Oale, cratițe, strecurătoare', sub: 'și boluri · loc liber' },
    { id: 'sink', label: 'Coșuri de gunoi sortate', sub: 'detergenți, bureți, tablete' },
    { id: 'dw', label: 'Mașina de spălat vase' },
    { id: 'ledge', label: 'Sare, piper, linguri de lemn', sub: 'sub hotă rămâne liber' },
    // tall wall, faces west
    { id: 'fridge', label: 'Frigider 300 L', sub: 'resturi · lactate · carne jos · sertare: verdețuri' },
    { id: 'fridge-top', label: 'Rezervă: hârtie, șervețele' },
    { id: 'freezer', label: 'Congelator 210 L', sub: 'pâine feliată · porții gătite · carne, pește' },
    { id: 'freezer-top', label: 'Liber (pentru mai târziu)' },
    { id: 'larder', label: 'Cămara trasă', sub: 'jos→sus: conserve, făină · orez, linte · paste · mic dejun · uleiuri, oțet, cafea' },
    // K5 dresser
    { id: 'dresser-up', label: 'Pahare de vin', sub: 'raftul de sus liber' },
    { id: 'dresser-books', label: 'Jocuri de societate (10–20)', sub: 'cărți de bucate, dacă rămâne loc' },
    { id: 'dresser-linen', label: 'Fețe de masă, șervete textile' },
    { id: 'dresser-wine', label: 'Vin (6–12 sticle)' },
    // hall side
    { id: 'shoes', label: 'Pantofi' },
    { id: 'broom', label: 'Aspirator, mop, masa de călcat' },
    // K6 island: kitchen side (1 = west stack, 2 = east stack), table side
    { id: 'island-1-top', label: 'Pâine', sub: 'capac de fag = tocător · cuțit de pâine' },
    { id: 'island-1-low', label: 'Cartofi / ceapă, usturoi', sub: 'coșuri separate, aerisite' },
    { id: 'island-2-top', label: 'Tacâmuri' },
    { id: 'island-2-low', label: 'Farfurii și boluri' },
    { id: 'island-n1', label: 'Naproane, șervete, platouri' },
    { id: 'island-n2', label: 'Pahare zilnice, carafă' },
    // C1 coffee wall
    { id: 'coffee', label: 'Cafea', sub: 'espressor + râșniță' },
    { id: 'cups', label: 'Căni, ceșcuțe espresso', sub: 'jos: cafea boabe · sus liber' },
    { id: 'coffee-grounds', label: 'Cutie zaț, tamper, perie' },
    { id: 'coffee-low', label: 'Ceai, zahăr, tablete curățare' },
];
