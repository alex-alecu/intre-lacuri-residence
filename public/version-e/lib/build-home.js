import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rooms, shell, balconies } from './plan.js';
import { getLayout } from './layouts.js';
import { buildChildRoom } from './build-child-room.js';
import { oursWalls, oursItems, oursV5, oursV6, oursV7, oursCA, oursCB } from './ours-plan.js';
import { KITCHEN_LABELS } from './kitchen-labels.js';
export function buildHome(artwork, layout = 'original') {
    const root = new T.Group(), furniture = new T.Group(), upper = new T.Group(), ceiling = new T.Group();
    root.add(furniture, upper, ceiling);
    upper.visible = false;
    ceiling.visible = false;
    const fixtures = [];
    const obstacles = [], lights = [], textures = [];
    const kitchenUnits = []; // click-to-open kitchen items (filled by luxFurniture in layout D; see kitchen-units.js)
    const mat = (color, roughness = .7, metalness = 0)=>new T.MeshStandardMaterial({
            color,
            roughness,
            metalness
        });
    function texture(kind) {
        const c = document.createElement('canvas');
        c.width = c.height = 512;
        const ctx = c.getContext('2d');
        let seed = 29;
        const rnd = ()=>{
            seed = seed * 1664525 + 1013904223 >>> 0;
            return seed / 4294967296;
        };
        if (kind === 'oakFloor') {
            // light natural oak, wide planks (19 cm) of random length, hand-varied tones, fine grain, the odd small knot, hairline joints.
            // canvas = 2.4 m x 1.52 m of floor (8 planks); repeat is set to match.
            c.width = 2048; c.height = 1296;
            const W = 2048, H = 1296, ph = H / 8, pxm = W / 2.4;
            ctx.fillStyle = '#c4a176'; ctx.fillRect(0, 0, W, H);
            for (let row = 0; row < 8; row++){
                const y = row * ph; let x = -rnd() * 1.6 * pxm;
                while (x < W){
                    const len = (1.1 + rnd() * 1.3) * pxm, l = 61 + rnd() * 8, sat = 34 + rnd() * 10, hue = 31 + rnd() * 6;
                    const g = ctx.createLinearGradient(x, y, x + len, y + ph); g.addColorStop(0, `hsl(${hue} ${sat}% ${l}%)`); g.addColorStop(1, `hsl(${hue + 2} ${sat - 4}% ${l - 3 + rnd() * 4}%)`);
                    ctx.fillStyle = g; ctx.fillRect(x, y, len, ph);
                    for (let i = 0; i < 70; i++){ // grain
                        const yy = y + 3 + rnd() * (ph - 6), a = .04 + rnd() * .12;
                        ctx.strokeStyle = rnd() > .45 ? `rgba(120,84,48,${a})` : `rgba(255,240,215,${a})`; ctx.lineWidth = .6 + rnd() * 1.4;
                        ctx.beginPath(); ctx.moveTo(x, yy); const amp = 2 + rnd() * 6;
                        ctx.bezierCurveTo(x + len * .3, yy + amp * (rnd() - .5) * 2, x + len * .7, yy + amp * (rnd() - .5) * 2, x + len, yy + (rnd() - .5) * 4); ctx.stroke();
                    }
                    if (rnd() < .35) { const kx = x + rnd() * len, ky = y + 8 + rnd() * (ph - 16); ctx.fillStyle = 'rgba(110,75,40,.35)'; ctx.beginPath(); ctx.ellipse(kx, ky, 5 + rnd() * 6, 3 + rnd() * 3, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(110,75,40,.12)'; ctx.lineWidth = 1; for (let r = 1; r < 4; r++) { ctx.beginPath(); ctx.ellipse(kx, ky, 8 + r * 7, 4 + r * 3, 0, 0, 7); ctx.stroke(); } }
                    ctx.fillStyle = 'rgba(95,70,45,.55)'; ctx.fillRect(x + len - 1, y, 2, ph); // end joint
                    x += len;
                }
                ctx.fillStyle = 'rgba(95,70,45,.5)'; ctx.fillRect(0, y + ph - 1.5, W, 2); // long joint
            }
        } else if (kind === 'oak') {
            ctx.fillStyle = '#bd976c';
            ctx.fillRect(0, 0, 512, 512);
            for(let row = 0; row < 8; row++){
                const y = row * 64;
                ctx.fillStyle = `hsl(33 35% ${58 + rnd() * 9}%)`;
                ctx.fillRect(0, y, 512, 63);
                for(let i = 0; i < 180; i++){
                    ctx.strokeStyle = `rgba(${rnd() > .5 ? '77,45,18' : '242,215,167'},${.03 + rnd() * .12})`;
                    const yy = y + rnd() * 63;
                    ctx.beginPath();
                    ctx.moveTo(0, yy);
                    ctx.bezierCurveTo(140, yy + rnd() * 4, 300, yy - rnd() * 6, 512, yy + 1);
                    ctx.stroke();
                }
                ctx.strokeStyle = '#82644577';
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(512, y);
                const joint = Math.floor(rnd() * 450);
                ctx.moveTo(joint, y);
                ctx.lineTo(joint, y + 64);
                ctx.stroke();
            }
        } else {
            const base = kind === 'linen' ? [
                224,
                215,
                197
            ] : kind === 'stone' ? [
                191,
                186,
                171
            ] : [
                206,
                196,
                174
            ];
            ctx.fillStyle = `rgb(${base.join(',')})`;
            ctx.fillRect(0, 0, 512, 512);
            const data = ctx.getImageData(0, 0, 512, 512);
            for(let i = 0; i < data.data.length; i += 4){
                const n = (rnd() - .5) * (kind === 'linen' ? 24 : 18);
                data.data[i] = base[0] + n;
                data.data[i + 1] = base[1] + n;
                data.data[i + 2] = base[2] + n;
            }
            ctx.putImageData(data, 0, 0);
            if (kind !== 'stone') {
                ctx.strokeStyle = '#ffffff15';
                for(let i = 0; i < 512; i += 3){
                    ctx.beginPath();
                    ctx.moveTo(i, 0);
                    ctx.lineTo(i, 512);
                    ctx.moveTo(0, i);
                    ctx.lineTo(512, i);
                    ctx.stroke();
                }
            } else {
                ctx.strokeStyle = '#666b571c';
                for(let i = 0; i < 25; i++){
                    ctx.beginPath();
                    ctx.moveTo(rnd() * 512, 0);
                    ctx.bezierCurveTo(rnd() * 512, 180, rnd() * 512, 300, rnd() * 512, 512);
                    ctx.stroke();
                }
            }
        }
        const t = new T.CanvasTexture(c);
        t.wrapS = t.wrapT = T.RepeatWrapping;
        t.colorSpace = T.SRGBColorSpace;
        t.anisotropy = 8;
        textures.push(t);
        return t;
    }
    const oakMap = texture('oak');
    oakMap.repeat.set(.24, .70);
    const oak = mat('#ffffff', .66);
    oak.map = oakMap;
    const wood = mat('#b98f61', .52), plaster = mat('#eee9da', .9), trim = mat('#f5f0e6', .55), sage = mat('#85876a', .86), clay = mat('#b2785e', .9), black = mat('#343a35', .38, .3), brass = mat('#a68a55', .32, .72), white = mat('#f0efdf', .25), stone = mat('#ece4d2', .62), glass = new T.MeshPhysicalMaterial({
        color: '#d1e3db',
        transparent: true,
        opacity: .18,
        roughness: .12,
        metalness: .05,
        side: T.DoubleSide,
        depthWrite: false
    });
    const linen = mat('#f0e7d3', .97);
    linen.map = texture('linen');
    const tile = mat('#f0eddf', .75);
    tile.map = texture('stone');
    tile.map.repeat.set(2, 2);
    const rugmat = mat('#efe7d6', 1);
    rugmat.map = texture('rug');
    rugmat.map.repeat.set(3, 3);
    const walnut = mat('#886345', .45), ivory = mat('#e5dcc8', .7), bronze = mat('#92764e', .29, .72);
    const travertine = mat('#efe2c9', .39);
    travertine.map = texture('stone');
    travertine.bumpMap = travertine.map;
    travertine.bumpScale = .018;
    const teak = mat('#b99568', .62);
    teak.map = oakMap.clone();
    teak.map.repeat.set(.35, .60);
    textures.push(teak.map);
    linen.bumpMap = linen.map;
    linen.bumpScale = .008;
    const olive = mat('#798065', .95), blush = mat('#d5b8a8', .97), cream = mat('#eee5d6', .98);
    olive.map = linen.map;
    cream.map = linen.map;
    blush.map = linen.map;
    const glow = new T.MeshStandardMaterial({
        color: '#fff1ca',
        emissive: '#ffd99a',
        emissiveIntensity: 1.2
    });
    if (artwork) textures.push(artwork);
    function mesh(geo, material, parent = root) {
        const m = new T.Mesh(geo, material);
        m.castShadow = true;
        m.receiveShadow = true;
        parent.add(m);
        return m;
    }
    function box(x, y, z, w, h, d, m = plaster, parent = root, round = 0) {
        const o = mesh(round ? new RoundedBoxGeometry(w, h, d, 2, Math.min(round, w / 3, h / 3, d / 3)) : new T.BoxGeometry(w, h, d), m, parent);
        o.position.set(x, y, z);
        return o;
    }
    function cylinder(x, y, z, r, h, m, parent = furniture, rTop = r) {
        const o = mesh(new T.CylinderGeometry(rTop, r, h, 32), m, parent);
        o.position.set(x, y, z);
        return o;
    }
    function sphere(x, y, z, r, m, parent = furniture, sx = 1, sy = 1, sz = 1) {
        const o = mesh(new T.SphereGeometry(r, 18, 12), m, parent);
        o.position.set(x, y, z);
        o.scale.set(sx, sy, sz);
        return o;
    }
    function obstacle(x, z, w, d, name, isFurniture = false) {
        obstacles.push({
            x,
            z,
            w,
            d,
            name,
            furniture: isFurniture
        });
    }
    function footprint(points, material, y = 0, depth = .18, parent = root) {
        const shape = new T.Shape(points.map(([x, z])=>new T.Vector2(x, -z)));
        const o = mesh(new T.ExtrudeGeometry(shape, {
            depth,
            bevelEnabled: false
        }), material, parent);
        o.rotation.x = -Math.PI / 2;
        o.position.y = y - depth;
        return o;
    }
    const floorOak = mat('#ffffff', .58);
    floorOak.map = texture('oakFloor');
    floorOak.map.repeat.set(1 / 2.4, 1 / 1.52);
    floorOak.map.anisotropy = 16;
    footprint(shell, floorOak);
    for (const b of balconies)footprint(b.points, teak, -.025, .16);
    for (const r of rooms.filter((r)=>(layout === 'ours' || layout === 'v5' || layout === 'v6' || layout === 'v7' || layout === 'cA' || layout === 'cB' || layout === 'lux' || layout === 'luxD' || layout === 'luxE' ? [
            'bath',
            'bath-right'
        ] : [
            'bath',
            'bath-right',
            'utility'
        ]).includes(r.id)))box(r.x + r.w / 2, .014, r.z + r.d / 2, r.w, .027, r.d, tile);
    for (const r of rooms.filter((r)=>(layout === 'ours' || layout === 'v5' || layout === 'v6' || layout === 'v7' || layout === 'cA' || layout === 'cB' || layout === 'lux' || layout === 'luxD' || layout === 'luxE' ? [
            'bath',
            'bath-right'
        ] : [
            'bath',
            'bath-right',
            'utility'
        ]).includes(r.id))){
        for(let x = r.x + .6; x < r.x + r.w; x += .6)box(x, .03, r.z + r.d / 2, .009, .005, r.d, mat('#a8a699'));
        for(let z = r.z + .6; z < r.z + r.d; z += .6)box(r.x + r.w / 2, .03, z, r.w, .005, .009, mat('#a8a699'));
    }
    function wallPart(x, z, w, d, bottom = 0, top = 2.7, name = 'Wall') {
        if (bottom < .95) box(x, (bottom + Math.min(top, .95)) / 2, z, w, Math.min(top, .95) - bottom, d, plaster);
        if (top > .95) box(x, (Math.max(bottom, .95) + top) / 2, z, w, top - Math.max(bottom, .95), d, plaster, upper);
        if (bottom < 1.65 && top > 1.2) obstacle(x, z, w, d, name);
        if (bottom === 0) {
            const base = box(x, .055, z, w + .018, .11, d + .018, trim);
            base.castShadow = false;
        }
    }
    function wall(axis, fixed, start, end, t, openings = [], name = 'Wall') {
        if ((layout === 'ours' || layout === 'v5' || layout === 'v6' || layout === 'v7' || layout === 'cA' || layout === 'cB' || layout === 'lux' || layout === 'luxD' || layout === 'luxE') && t < .25) return;
        if ((layout === 'v7' || layout === 'cA' || layout === 'cB' || layout === 'lux' || layout === 'luxD' || layout === 'luxE') && name === 'Hall connection') return; // removed in the designer's 2D plan
        if ((layout === 'cA' || layout === 'cB' || layout === 'lux' || layout === 'luxD' || layout === 'luxE') && axis === 'x' && fixed === 5.7) return; // rebuilt with the shower-room pocket door
        let cursor = start;
        const part = (a, b, lo = 0, hi = 2.7)=>{
            if (b - a < .001) return;
            wallPart(axis === 'x' ? (a + b) / 2 : fixed, axis === 'x' ? fixed : (a + b) / 2, axis === 'x' ? b - a : t, axis === 'x' ? t : b - a, lo, hi, name);
        };
        for (const o of [
            ...openings
        ].sort((a, b)=>a.a - b.a)){
            part(cursor, o.a);
            const sill = o.kind === 'door' ? 0 : o.sill ?? 0, h = o.h ?? 2.2;
            if (sill > 0) part(o.a, o.b, 0, sill);
            part(o.a, o.b, sill + h, 2.7);
            const c = (o.a + o.b) / 2, w = o.b - o.a;
            const g = new T.Group();
            g.position.set(axis === 'x' ? c : fixed, 0, axis === 'x' ? fixed : c);
            g.rotation.y = axis === 'x' ? 0 : Math.PI / 2;
            upper.add(g);
            if (o.kind === 'window') {
                box(-w / 2 + .022, sill + h / 2, 0, .044, h, .085, black, g);
                box(w / 2 - .022, sill + h / 2, 0, .044, h, .085, black, g);
                box(0, sill + .025, 0, w, .05, .095, black, g);
                box(0, sill + h - .025, 0, w, .05, .095, black, g);
                box(0, sill + h / 2, 0, .035, h, .065, black, g);
                const glassWidth = o.balcony ? w / 2 : w;
                box(o.balcony ? w / 4 : 0, sill + h / 2, 0, glassWidth - .06, h - .07, .014, glass, g);
                if (!o.balcony) obstacle(axis === 'x' ? c : fixed, axis === 'x' ? fixed : c, axis === 'x' ? w : .09, axis === 'x' ? .09 : w, 'Glazing');
                else obstacle(axis === 'x' ? c + w / 4 : fixed, axis === 'x' ? fixed : c - w / 4, axis === 'x' ? w / 2 : .09, axis === 'x' ? .09 : w / 2, 'Sliding glass panel');
            } else {
                box(-w / 2 - .025, 1.06, 0, .055, 2.15, t + .045, wood, g);
                box(w / 2 + .025, 1.06, 0, .055, 2.15, t + .045, wood, g);
                box(0, 2.135, 0, w + .08, .065, t + .045, wood, g);
                if (name !== 'Hall connection' && o.pocket) {
                    const s = o.pocket === 'start' === (axis === 'x') ? -1 : 1;
                    box(s * (w / 2 - .025), 1.025, 0, .05, 2.05, .042, mat('#c1ae8f'), g).name = 'Pocket door edge';
                    box(s * (w / 2 - .052), 1.05, 0, .006, .20, .03, brass, g);
                } else if (name !== 'Hall connection') {
                    const hingeAtEnd = o.hinge === 'end', leaf = new T.Group();
                    leaf.position.x = hingeAtEnd ? w / 2 - .02 : -w / 2 + .02;
                    leaf.rotation.y = (hingeAtEnd ? 1 : -1) * (o.swing === 'reverse' ? -1 : 1) * Math.PI * .49;
                    g.add(leaf);
                    const sign = hingeAtEnd ? -1 : 1;
                    box(sign * (w / 2 - .04), 1.025, 0, w - .08, 2.05, .04, o.balcony ? glass : mat('#c1ae8f'), leaf).name = 'Open door leaf';
                    box(sign * (w - .15), 1.03, .05, .1, .025, .03, black, leaf);
                }
            }
            cursor = o.b;
        }
        part(cursor, end);
    }
    if (layout === 'v6') for (const [x0, z0, x1, z1] of oursV6.walls)wallPart((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, 0, 2.7, 'Version 6 partition');
    if (layout === 'v5') {
        const [x0, z0, x1, z1] = oursV5.partition;
        wallPart((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, 0, 2.7, 'Tall column partition');
    }
    if (layout === 'cA' || layout === 'cB') for (const [x0, z0, x1, z1] of (layout === 'cA' ? oursCA : oursCB).walls)wallPart((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, 0, 2.7, 'Concept wall');
    if (layout === 'cA' || layout === 'cB') for (const [ax, p, a, b] of oursCA.doors){ const mid = (a + b) / 2, w = b - a; const B = (x, y, sx, sy, sz, m)=>box(ax === 'x' ? x : p, y, ax === 'x' ? p : x, ax === 'x' ? sx : sz, sy, ax === 'x' ? sz : sx, m, upper); B(mid, 2.37, w, .66, .1, plaster); }
    if (layout === 'v7') for (const [x0, z0, x1, z1] of oursV7.walls)wallPart((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, 0, 2.7, 'Version 7 wall');
    if (layout === 'v7') for (const [ax, p, a, b, name] of oursV7.doors){
        // doorway frame and lintel only (no leaf), so walking through stays free
        const mid = (a + b) / 2, w = b - a, leaf = mat('#ece6da', .6), frame = mat('#e2dccf', .5);
        const B = (x, y, z, sx, sy, sz, m)=>box(ax === 'x' ? x : p, y, ax === 'x' ? p : x, ax === 'x' ? sx : sz, sy, ax === 'x' ? sz : sx, m, upper);
        B(mid, 2.37, 0, w, .66, .1, plaster);
        for (const e of [a + .015, b - .015]) B(e, 1.05, 0, .03, 2.1, .13, frame);
    }
    if (layout === 'ours' || layout === 'v5' || layout === 'v6') for (const [x0, z0, x1, z1] of oursWalls)wallPart((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0, 0, 2.7, 'Version 4 partition');
    wall('x', .8, -.4, 3.6, .4, [
        {
            a: .5,
            b: 1.4,
            kind: 'door',
            h: 2.2,
            ...layout !== 'original' ? {
                swing: 'reverse'
            } : {}
        }
    ], 'Guest north wall');
    wall('z', 3.8, -.4, 1, .4);
    wall('x', -.2, 3.6, 14.6, .4, [
        {
            a: 4.7,
            b: 6.5,
            kind: 'window'
        },
        {
            a: 8.8,
            b: 9.7,
            kind: 'window',
            sill: 1,
            h: 1.2
        },
        {
            a: 11.7,
            b: 13.5,
            kind: 'window',
            balcony: true
        }
    ]);
    wall('z', -.2, 1, 9.9, .4, [
        {
            a: 2.1,
            b: 3.9,
            kind: 'window',
            balcony: true
        },
        {
            a: 5.1,
            b: 6.9,
            kind: 'window'
        },
        {
            a: 8.2,
            b: 9.1,
            kind: 'window'
        }
    ]);
    wall('z', 14.4, 0, 8.475, .4, [
        {
            a: 2.6,
            b: 3.5,
            kind: 'door',
            h: 2.2,
            balcony: true,
            swing: 'reverse'
        },
        {
            a: 5.2,
            b: 7,
            kind: 'window'
        }
    ], 'East exterior wall');
    wall('x', 10.1, -.4, 3.95, .4);
    wall('x', 10.025, 3.95, 8.25, .25, [
        {
            a: 5.091,
            b: 5.991,
            kind: 'door',
            h: 2.1
        },
        {
            a: 6.85,
            b: 7.75,
            kind: 'door',
            h: 2.1
        }
    ], 'Entry wall');
    for (const x of [
        5.541,
        7.30
    ]){
        box(x, 1.055, 10.025, .86, 2.11, .07, mat('#656f56'), upper);
        obstacle(x, 10.025, .9, .1, 'Closed apartment entrance');
        box(x + .29, 1, 9.97, .12, .025, .035, brass, upper);
    }
    wall('x', 8.125, 8.25, 14.6, .25);
    wall('z', 8.125, 7.75, 10.15, .25);
    wall('z', 8.125, 0, 5.575, .25);
    wall('x', 5.7, 6.45, 8.25, .25);
    wall('x', 5.6375, 6.075, 6.45, .125);
    wall('z', 6.575, 5.7, 9.9, .25, [
        {
            a: 8.35,
            b: 9.55,
            kind: 'door',
            h: 2.15
        }
    ], 'Hall connection');
    wall('z', 3.9375, 1, 4.7, .125, [
        {
            a: 3.4,
            b: 4.3,
            kind: 'door',
            h: 2.1,
            swing: 'reverse'
        }
    ], 'Guest hall door');
    wall('x', 3.0625, 4, 8, .125, [
        {
            a: 4.7,
            b: 5.6,
            kind: 'door',
            h: 2.1,
            swing: 'reverse'
        }
    ]);
    wall('x', 4.6375, 0, 3.875, .125, [], 'Closed guest south partition');
    if (layout === 'suite') {
        wall('x', 4.6375, 3.875, 5, .125, [], 'Suite partition');
        wall('z', 4.9375, 4.575, 8.25, .125, [
            {
                a: 6.45,
                b: 7.45,
                kind: 'door',
                h: 2.15,
                pocket: 'start'
            }
        ], 'Suite partition');
    } else if (layout === 'social') {
        wall('x', 4.625, 3.875, 5, .15, [], 'Suite partition');
        wall('z', 4.925, 4.55, 8.25, .15, [
            {
                a: 6.45,
                b: 7.45,
                kind: 'door',
                h: 2.15,
                swing: 'reverse'
            }
        ], 'Suite partition');
        obstacle(4.445, 7.43, .92, .07, 'Suite door leaf');
    }
    wall('z', 6.1375, 3.125, 5.7, .125, [
        {
            a: 3.325,
            b: 4.125,
            kind: 'door',
            h: 2.1,
            hinge: 'end'
        }
    ]);
    wall('x', 2.4375, 8.25, 10.2, .125, [
        {
            a: 9.25,
            b: 10.05,
            kind: 'door',
            h: 2.1,
            hinge: 'end',
            swing: 'reverse'
        }
    ]);
    wall('z', 10.2625, 0, 3.725, .125, [
        {
            a: 2.6,
            b: 3.5,
            kind: 'door',
            h: 2.1
        }
    ]);
    if (layout === 'social') {
        wall('x', 3.6625, 10.325, 10.70, .125, [], 'Retained island support');
        box(11.925, .675, 3.6625, 2.45, 1.35, .125, plaster).name = 'Island half wall';
        obstacle(11.925, 3.6625, 2.45, .125, 'Island half wall');
        box(11.925, 1.375, 3.5125, 2.45, .05, .43, travertine).name = 'Island stone cap';
        obstacle(11.925, 3.5125, 2.45, .43, 'Island stone cap');
        for (const [bottom, top, parent] of [
            [
                0,
                .95,
                root
            ],
            [
                .95,
                2.7,
                upper
            ]
        ]){
            box(10.5125, (bottom + top) / 2, 3.581, .375, top - bottom, .025, walnut, parent);
            box(10.6875, (bottom + top) / 2, 3.80, .025, top - bottom, .39, walnut, parent);
        }
    } else wall('x', 3.6625, 10.325, 14.2, .125);
    wall('x', 3.6625, 8.25, 8.8, .125, [], 'East hall partition');
    wall('x', 8.1875, 2.55, 5, .125);
    wall('z', 2.6125, 8.25, 9.9, .125);
    wall('z', 4.9375, 8.25, 9.9, .125, [
        {
            a: 8.35,
            b: 9.15,
            kind: 'door',
            h: 2.1
        }
    ]);
    for (const [x, z, w, d] of [
        [
            0,
            1.1,
            .5,
            .7
        ],
        [
            0,
            7.75,
            .5,
            .5
        ],
        [
            8.125,
            .5,
            .25,
            1.5
        ],
        [
            14.325,
            .5,
            .25,
            1.5
        ],
        [
            14.2,
            8.125,
            .5,
            .7
        ],
        [
            8.125,
            8.95,
            .25,
            2.4
        ]
    ])wallPart(x, z, w, d, 0, 2.7, 'Retained concrete column');
    for (const [x, z, w, d] of [
        [
            7.865,
            3.41,
            .27,
            .57
        ],
        [
            8.385,
            .375,
            .27,
            .75
        ],
        [
            10.5,
            3.86,
            .34,
            .27
        ],
        [
            2.415,
            9.765,
            .27,
            .27
        ],
        [
            4.59,
            9.765,
            .57,
            .27
        ]
    ]){
        if ((layout === 'v7' || layout === 'cA' || layout === 'cB' || layout === 'lux' || layout === 'luxD' || layout === 'luxE') && z > 9.7) continue; // underfloor-heating manifolds: recessed boxes, behind cabinet doors
        wallPart(x, z, w, d, 0, 2.7, 'Service shaft');
    }
    footprint(shell, mat('#f5f0e6', .95), 2.77, .07, ceiling);
    function rail(ax, az, bx, bz) {
        const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz), g = new T.Group();
        g.position.set((ax + bx) / 2, 0, (az + bz) / 2);
        g.rotation.y = -Math.atan2(dz, dx);
        root.add(g);
        box(0, .51, 0, len, .95, .025, glass, g);
        box(0, 1.0, 0, len + .04, .035, .05, black, g);
        for(let x = -len / 2; x <= len / 2 + .05; x += len / Math.max(1, Math.ceil(len / 1.2)))box(x, .5, 0, .035, 1, .04, black, g);
        obstacle((ax + bx) / 2, (az + bz) / 2, Math.abs(dx) || .06, Math.abs(dz) || .06, 'Balcony guard');
    }
    rail(-1.7, -.7, 3.6, -.7);
    rail(-1.7, -.7, -1.7, 4.2);
    rail(-1.7, 4.2, -.4, 4.2);
    rail(3.6, -.7, 3.6, .6);
    rail(11.5, -1.7, 15.9, -1.7);
    rail(15.9, -1.7, 15.9, 3.7);
    rail(14.6, 3.7, 15.9, 3.7);
    rail(11.5, -1.7, 11.5, -.4);
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = shadowCanvas.height = 128;
    const sc = shadowCanvas.getContext('2d'), gradient = sc.createRadialGradient(64, 64, 3, 64, 64, 62);
    gradient.addColorStop(0, 'rgba(38,31,20,0.24)');
    gradient.addColorStop(.5, 'rgba(38,31,20,0.12)');
    gradient.addColorStop(1, 'rgba(38,31,20,0)');
    sc.fillStyle = gradient;
    sc.fillRect(0, 0, 128, 128);
    const shadowTex = new T.CanvasTexture(shadowCanvas);
    textures.push(shadowTex);
    function contact(x, z, w, d) {
        const m = mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({
            map: shadowTex,
            transparent: true,
            depthWrite: false
        }), furniture);
        m.rotation.x = -Math.PI / 2;
        m.position.set(x, .039, z);
        m.castShadow = false;
    }
    function group(x, z, rotation = 0) {
        const g = new T.Group();
        g.position.set(x, 0, z);
        g.rotation.y = rotation;
        furniture.add(g);
        return g;
    }
    function rectObstacle(x, z, w, d, rot, name) {
        const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot));
        obstacle(x, z, w * c + d * s, w * s + d * c, name, true);
    }
    function rug(x, z, w, d, color = rugmat) {
        box(x, .046, z, w, .024, d, color, furniture, .09);
    }
    function book(x, y, z, w = .17, h = .27, d = .12, parent = furniture, color = clay) {
        box(x, y, z, w, h, d, color, parent, .008);
        box(x, y, z + d / 2 + .001, w * .83, h * .88, .006, mat('#dfdacb'), parent);
    }
    function vase(x, y, z, r = .1, parent = furniture) {
        cylinder(x, y + .13, z, r, .26, white, parent, r * .67);
        cylinder(x, y + .26, z, r * .52, .025, mat('#9c9785'), parent);
    }
    function plant(x, z, scale = 1, parent = furniture) {
        const g = new T.Group();
        g.position.set(x, 0, z);
        g.scale.setScalar(scale);
        parent.add(g);
        if (parent === furniture) obstacle(x, z, .43 * scale, .43 * scale, 'Plant pot', true);
        cylinder(0, .18, 0, .18, .36, mat('#b89779'), g, .23);
        cylinder(0, .355, 0, .19, .02, mat('#584b35'), g);
        for(let i = 0; i < 9; i++){
            const a = i * 2.4, h = .55 + i * .075, xx = Math.cos(a) * .21, zz = Math.sin(a) * .21;
            const curve = new T.CatmullRomCurve3([
                new T.Vector3(0, .3, 0),
                new T.Vector3(xx * .4, h * .8, zz * .4),
                new T.Vector3(xx, h, zz)
            ]);
            mesh(new T.TubeGeometry(curve, 7, .009, 4, false), mat('#697647'), g);
            const leaf = sphere(xx, h, zz, .19, mat(i % 2 ? '#65784b' : '#7f8c58'), g, .52, 1.65, .16);
            leaf.rotation.set(Math.cos(a) * .7, a, Math.sin(a) * .7);
        }
    }
    function pendant(x, z, r = .3) {
        cylinder(x, 2.56, z, .007, .28, black, upper);
        cylinder(x, 2.30, z, r, .25, mat('#d6b37b'), upper, r * .25);
        cylinder(x, 2.17, z, r * .83, .018, new T.MeshStandardMaterial({
            color: '#fff6d0',
            emissive: '#ffdf9d',
            emissiveIntensity: 1.4
        }), upper);
        const light = new T.PointLight('#ffe0b1', 5, 5, 2);
        light.position.set(x, 2.12, z);
        lights.push(light);
        root.add(light);
    }
    function art(x, y, z, w, h, rot = 0, child = false) {
        const g = new T.Group();
        g.position.set(x, y, z);
        g.rotation.y = rot;
        upper.add(g);
        box(0, 0, 0, w + .06, h + .06, .035, wood, g);
        box(0, 0, .025, w, h, .015, mat('#e6ddc6'), g);
        const disk = mesh(new T.CircleGeometry(w * .23, 40), mat(child ? '#d7b36f' : '#a76d54'), g);
        disk.position.set(-w * .16, h * .13, .037);
        const disk2 = mesh(new T.CircleGeometry(w * .34, 40), mat(child ? '#9ea980' : '#7c8667'), g);
        disk2.scale.y = .6;
        disk2.position.set(w * .17, -h * .3, .041);
    }
    function beam(a, b, width, finish, parent) {
        const start = new T.Vector3(...a), end = new T.Vector3(...b), delta = end.clone().sub(start);
        const o = box(0, 0, 0, width, delta.length(), width, finish, parent, .003);
        o.position.copy(start.add(end).multiplyScalar(.5));
        o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize());
        return o;
    }
    function botanicalPrint(x, y, z, w, h, panel = 0, rot = 0) {
        const g = new T.Group();
        g.position.set(x, y, z);
        g.rotation.y = rot;
        upper.add(g);
        box(0, 0, 0, w + .045, h + .045, .035, wood, g, .006);
        box(0, 0, .021, w, h, .009, cream, g);
        const geometry = new T.PlaneGeometry(w - .055, h - .055), uv = geometry.attributes.uv;
        for(let i = 0; i < uv.count; i++)uv.setX(i, uv.getX(i) / 2 + panel / 2);
        const face = mesh(geometry, new T.MeshStandardMaterial({
            color: artwork ? '#ffffff' : '#d8cfb9',
            ...artwork ? {
                map: artwork
            } : {},
            roughness: 1
        }), g);
        face.position.z = .029;
    }
    function wovenRug(x, z, w, d) {
        rug(x, z, w, d);
        const count = Math.round(w / .065), fringe = new T.InstancedMesh(new T.BoxGeometry(.018, .012, .09), linen, count * 2), matrix = new T.Matrix4();
        for(let side = 0; side < 2; side++)for(let i = 0; i < count; i++){
            matrix.makeTranslation(x - w / 2 + .035 + i * .065, .05, z + (side ? 1 : -1) * (d / 2 + .045));
            fringe.setMatrixAt(side * count + i, matrix);
        }
        fringe.receiveShadow = true;
        furniture.add(fringe);
    }
    function linenPendant(x, z) {
        cylinder(x, 2.56, z, .01, .26, brass, upper);
        mesh(new T.CylinderGeometry(.38, .38, .30, 48, 1, true), linen, upper).position.set(x, 2.28, z);
        mesh(new T.CylinderGeometry(.29, .29, .18, 48, 1, true), linen, upper).position.set(x, 2.08, z);
        cylinder(x, 1.995, z, .275, .014, glow, upper);
        const light = new T.PointLight('#ffe1af', 1.2, 5, 2);
        light.position.set(x, 1.93, z);
        lights.push(light);
        root.add(light);
    }
    function ovalCoffee(x, z, w, d) {
        const g = group(x, z);
        const top = cylinder(0, .38, 0, .5, .065, walnut, g);
        top.scale.set(w, 1, d);
        const base = cylinder(0, .19, 0, .38, .33, wood, g);
        base.scale.set(w, 1, d);
        for(let i = 0; i < 36; i++){
            const a = i * Math.PI * 2 / 36;
            cylinder(Math.cos(a) * .38 * w, .19, Math.sin(a) * .38 * d, .012, .31, walnut, g);
        }
        book(-.12, .435, 0, .24, .03, .20, g, cream);
        vase(Math.min(.20, w / 2 - .075), .415, -.02, .06, g);
        rectObstacle(x, z, w, d, 0, 'Coffee table');
        contact(x, z, w + .3, d + .3);
    }
    function chair(x, z, rot = 0, color = sage, desk = false, name = 'Chair') {
        const g = group(x, z, rot);
        box(0, .47, 0, .5, .13, .49, color, g, .075);
        box(0, .72, -.20, .5, .50, .12, color, g, .07);
        if (desk) {
            cylinder(0, .25, 0, .035, .43, black, g);
            for(let i = 0; i < 5; i++){
                const a = i * Math.PI * 2 / 5, o = box(Math.sin(a) * .12, .07, Math.cos(a) * .12, .035, .035, .28, black, g);
                o.rotation.y = a;
                cylinder(Math.sin(a) * .25, .05, Math.cos(a) * .25, .033, .035, black, g);
            }
        } else for (const xx of [
            -.18,
            .18
        ])for (const zz of [
            -.17,
            .17
        ])box(xx, .23, zz, .035, .44, .035, wood, g);
        rectObstacle(x, z, .55, .58, rot, name);
        contact(x, z, .8, .8);
        return g;
    }
    function desk(x, z, rot = 0, w = 1.5, name = 'Office desk') {
        const g = group(x, z, rot);
        box(0, .755, 0, w, .055, .68, wood, g, .018);
        for (const xx of [
            -w / 2 + .09,
            w / 2 - .09
        ]){
            box(xx, .37, 0, .04, .73, .56, black, g);
            box(xx, .73, 0, .035, .035, .61, black, g);
        }
        box(0, 1.09, -.18, .62, .36, .035, black, g, .014);
        box(0, 1.09, -.158, .57, .31, .009, mat('#68767a', .35), g);
        box(0, .89, -.18, .04, .22, .035, black, g);
        box(0, .798, -.13, .24, .015, .15, black, g);
        box(0, .796, .15, .4, .018, .14, mat('#a3a5a0'), g, .008);
        box(.31, .798, .17, .07, .025, .1, black, g, .018);
        book(-w / 2 + .20, .78, -.10, .21, .026, .29, g, sage);
        cylinder(.52, .83, -.15, .047, .11, white, g);
        rectObstacle(x, z, w, .68, rot, name);
        contact(x, z, w + .3, 1);
        return g;
    }
    function wardrobe(x, z, w, d, rot = 0) {
        const g = group(x, z, rot);
        box(0, 1.17, 0, w, 2.34, d, wood, g, .012);
        const count = Math.round(w / .55);
        for(let i = 0; i < count; i++){
            box(-w / 2 + (i + .5) * w / count, 1.19, d / 2 + .013, w / count - .018, 2.25, .025, mat('#c9bea6'), g, .008);
            box(-w / 2 + (i + .85) * w / count, 1.14, d / 2 + .038, .012, .32, .016, brass, g);
        }
        rectObstacle(x, z, w, d, rot, 'Wardrobe');
        contact(x, z, w + .25, d + .3);
    }
    function bed(x, z, w, d, rot = 0, child = false) {
        const g = group(x, z, rot), h = child ? .24 : .43;
        box(0, h - .12, 0, w + .13, .26, d + .12, wood, g, .045);
        box(0, h + .06, 0, w, .24, d, linen, g, .1);
        box(0, child ? .48 : .67, -d / 2 - .045, w + .18, child ? .85 : 1.25, .12, child ? wood : sage, g, .04);
        box(0, h + .195, d * .18, w + .015, .10, d * .63, child ? blush : mat('#d2c9b4'), g, .065);
        for(let i = 0; i < (child ? 1 : 2); i++){
            const xx = child ? 0 : (i ? 1 : -1) * w * .24;
            box(xx, h + .23, -d * .31, w * (child ? .72 : .43), .18, .43, linen, g, .1);
        }
        box(0, h + .25, d * .36, w + .04, .035, .43, child ? mat('#9ba887') : mat('#a1866b'), g, .035);
        if (child) {
            for (const xx of [
                -w / 2 - .035,
                w / 2 + .035
            ])for (const zz of [
                -d / 2,
                d / 2
            ])box(xx, .89, zz, .045, 1.64, .045, wood, g, .006);
            for (const zz of [
                -d / 2,
                d / 2
            ])for (const xx of [
                -w / 2 - .035,
                w / 2 + .035
            ]){
                beam([
                    xx,
                    1.70,
                    zz
                ], [
                    0,
                    2.12,
                    zz
                ], .045, wood, g);
                beam([
                    xx,
                    1.685,
                    zz - .025
                ], [
                    0,
                    2.105,
                    zz - .025
                ], .010, glow, g);
            }
            beam([
                0,
                2.12,
                -d / 2
            ], [
                0,
                2.12,
                d / 2
            ], .045, wood, g);
            for (const xx of [
                -w / 2 - .035,
                w / 2 + .035
            ])beam([
                xx,
                1.70,
                -d / 2
            ], [
                xx,
                1.70,
                d / 2
            ], .035, wood, g);
            for (const zz of [
                -.48,
                .48
            ]){
                box(-w / 2 - .07, .15, zz, .025, .22, .88, cream, g, .012);
                box(-w / 2 - .085, .21, zz, .016, .025, .22, wood, g, .005);
            }
        }
        rectObstacle(x, z, w + .18, d + .21, rot, child ? 'Child bed' : 'Bed');
        contact(x, z, w + .55, d + .45);
        return g;
    }
    function bedside(x, z) {
        cylinder(x, .25, z, .23, .5, wood);
        cylinder(x, .52, z, .24, .04, stone);
        cylinder(x, .63, z, .045, .2, brass);
        cylinder(x, .80, z, .12, .19, linen, furniture, .09);
        obstacle(x, z, .48, .48, 'Bedside table', true);
    }
    function sofa(x, z, w, rot = 0, color = linen, depth = 1) {
        const g = group(x, z, rot);
        g.scale.z = depth;
        box(0, .30, 0, w, .42, .90, color, g, .12);
        box(0, .67, -.37, w, .57, .19, color, g, .085);
        for (const xx of [
            -w / 2 + .1,
            w / 2 - .1
        ])box(xx, .52, .02, .2, .52, .94, color, g, .085);
        const count = w < 2 ? 2 : 3;
        for(let i = 0; i < count; i++)box(-w * .40 + (i + .5) * w * .8 / count, .535, .025, w * .8 / count - .012, .16, .65, color, g, .07);
        for (const xx of [
            -w * .29,
            w * .3
        ]){
            const p = box(xx, .78, -.21, .40, .40, .16, xx < 0 ? cream : blush, g, .09);
            p.rotation.z = xx < 0 ? -.16 : .12;
            p.rotation.x = .14;
        }
        box(-w * .33, .615, .18, .42, .025, .63, cream, g, .025);
        box(-w * .33, .36, .467, .42, .48, .025, cream, g, .015);
        rectObstacle(x, z, w, depth, rot, 'Sofa');
        contact(x, z, w + .4, depth + .4);
        return g;
    }
    function diningCornerSofa() {
        const x = 10.525, z = 5.85, rotation = Math.PI;
        const main = group(x, z, rotation);
        main.name = 'Dining corner sofa';
        box(0, .30, 0, 2.10, .42, .85, olive, main, .095);
        box(0, .70, .35, 2.10, .60, .15, olive, main, .065);
        box(-.97, .53, 0, .16, .48, .85, olive, main, .06);
        box(.965, .70, 0, .17, .60, .85, olive, main, .06);
        for (const xx of [
            -.61,
            0,
            .61
        ])box(xx, .535, -.04, .58, .16, .61, olive, main, .065);
        for (const xx of [
            -.55,
            .12
        ])box(xx, .80, .225, .42, .36, .15, cream, main, .07);
        box(-.50, .63, -.13, .42, .025, .55, linen, main, .02);
        rectObstacle(x, z, 2.10, .85, rotation, 'Sofa');
        contact(x, z, 2.3, 1.05);
        const side = group(x - .625, z + .825, rotation);
        side.name = 'Dining sofa return';
        box(0, .30, 0, .85, .42, .80, olive, side, .095);
        box(.35, .70, 0, .15, .60, .80, olive, side, .065);
        box(0, .53, -.315, .85, .48, .17, olive, side, .06);
        box(-.04, .535, .07, .61, .16, .62, olive, side, .065);
        box(.225, .80, .12, .15, .36, .40, blush, side, .065);
        rectObstacle(x - .625, z + .825, .85, .80, rotation, 'Sofa return');
        contact(x - .625, z + .825, 1.05, 1.00);
        fixtures.push({
            name: 'Dining corner sofa',
            x,
            z: z + .40,
            w: 2.10,
            d: 1.65,
            rotation
        });
    }
    function storage(x, z, w, d, rot = 0, h = 2.54, name = 'Storage cabinet', finish = ivory) {
        const g = group(x, z, rot);
        g.name = name;
        box(0, h / 2, 0, w, h, d, walnut, g, .014);
        box(0, .055, d / 2 + .003, w - .07, .10, .014, black, g);
        const count = Math.max(1, Math.round(w / .58));
        for(let i = 0; i < count; i++){
            const xx = -w / 2 + (i + .5) * w / count;
            box(xx, h / 2 + .035, d / 2 + .017, w / count - .018, h - .12, .035, finish, g, .008);
            box(xx + w / count * .37, h * .49, d / 2 + .040, .010, .30, .018, bronze, g);
        }
        rectObstacle(x, z, w, d + .035, rot, name);
        contact(x, z, w + .2, d + .2);
        return g;
    }
    function slidingWardrobe(x, z, w, d, name) {
        const g = group(x, z, Math.PI / 2);
        g.name = name;
        box(0, 1.21, -.02, w, 2.40, d - .04, wood, g, .012);
        for (const xx of [
            -w / 4,
            w / 4
        ]){
            box(xx, 1.48, d / 2 - .025, w / 2 - .024, 1.76, .030, ivory, g, .009);
            box(xx + w / 4 - .13, 1.43, d / 2 - .007, .016, .30, .012, brass, g, .005);
            box(xx, .32, d / 2 - .026, w / 2 - .024, .43, .030, ivory, g, .009);
            box(xx, .43, d / 2 - .008, .22, .016, .012, brass, g, .004);
        }
        rectObstacle(x, z, w, d, Math.PI / 2, name);
        contact(x, z, d + .23, w + .25);
        fixtures.push({
            name,
            x,
            z,
            w,
            d,
            rotation: Math.PI / 2
        });
    }
    function sink(x, y, z, w, d, rot = 0, parent = furniture) {
        const g = new T.Group();
        g.position.set(x, y, z);
        g.rotation.y = rot;
        parent.add(g);
        box(0, 0, 0, w, .025, d, white, g, .075);
        box(0, .006, 0, w - .09, .025, d - .09, mat('#aaa99c', .35), g, .06);
        box(0, -.015, 0, w - .14, .03, d - .14, white, g, .05);
        const curve = new T.CatmullRomCurve3([
            new T.Vector3(0, .02, -d / 2 - .045),
            new T.Vector3(0, .28, -d / 2 - .045),
            new T.Vector3(0, .32, -.06),
            new T.Vector3(0, .22, .02)
        ]);
        mesh(new T.TubeGeometry(curve, 18, .012, 8, false), bronze, g);
        return g;
    }
    function grandKitchen() {
        const open = layout === 'social', x = open ? 11.925 : 12.43, z = 4.105, w = open ? 2.33 : 3.34, d = .68, g = group(x, z);
        g.name = 'Kitchen counter';
        box(0, .44, 0, w, .84, d, walnut, g);
        box(0, .055, .33, w - .08, .10, .03, black, g);
        for(let i = 0; i < 6; i++){
            const xx = -w / 2 + (i + .5) * w / 6;
            for(let row = 0; row < 3; row++){
                box(xx, .24 + row * .25, d / 2 + .012, w / 6 - .016, .232, .025, ivory, g, .009);
                box(xx, .345 + row * .25, d / 2 + .029, w / 6 - .03, .012, .012, mat('#5e594c'), g);
            }
        }
        box(0, .91, 0, w + .06, .07, d + .04, travertine, g, .025);
        for (const xx of [
            -w / 2,
            w / 2
        ])box(xx, .49, 0, .045, .81, d + .035, travertine, g);
        if (!open) {
            box(0, 1.31, -.332, w, .76, .027, travertine, g);
            box(0, 2.13, -.13, w, .90, .40, walnut, g, .012);
            for(let i = 0; i < 6; i++)box(-w / 2 + (i + .5) * w / 6, 2.13, .085, w / 6 - .012, .875, .025, ivory, g, .006);
            box(0, 1.665, .025, w - .08, .016, .025, new T.MeshStandardMaterial({
                color: '#fff5d4',
                emissive: '#ffda99',
                emissiveIntensity: 1.4
            }), g);
        }
        box(.58, .958, 0, .72, .022, .49, black, g, .022);
        for (const xx of [
            .37,
            .78
        ])for (const zz of [
            -.13,
            .13
        ]){
            const ring = mesh(new T.TorusGeometry(.075, .004, 5, 28), mat('#8a918a'), g);
            ring.rotation.x = -Math.PI / 2;
            ring.position.set(xx, .972, zz);
        }
        if (!open) box(.58, 1.655, -.03, .77, .045, .24, black, g);
        sink(11.13, .96, 4.08, .66, .43);
        const towers = storage(8.60, 4.68, 1.80, .65, Math.PI / 2, 2.54, 'Kitchen fridge oven pantry', walnut);
        for (const yy of [
            .84,
            1.50
        ]){
            box(0, yy, .358, .55, .46, .035, black, towers, .015);
            box(0, yy - .025, .381, .47, .29, .008, mat('#3b403a', .16), towers);
            box(0, yy + .14, .397, .43, .018, .028, bronze, towers);
            for (const xx of [
                -.16,
                .16
            ])sphere(xx, yy + .19, .388, .013, bronze, towers);
        }
        box(-.42, 1.34, .379, .012, .85, .025, bronze, towers);
        box(.43, 1.3, .379, .012, .32, .025, bronze, towers);
        rectObstacle(x, z, w + .06, d + .05, 0, 'Kitchen counter');
        if (!open) {
            const tray = group(13.68, 4.08);
            box(0, .96, 0, .46, .02, .30, walnut, tray, .035);
            cylinder(-.12, 1.075, 0, .075, .22, white, tray);
            cylinder(.10, 1.04, 0, .07, .15, clay, tray);
            vase(14.0, .95, 4.27, .075);
        }
        if (open) {
            const sideboard = group(9.1, 7.83, Math.PI);
            sideboard.scale.z = .30 / .449;
            box(0, .49, 0, 1.35, .64, .40, walnut, sideboard, .012);
            for (const xx of [
                -.58,
                .58
            ])for (const zz of [
                -.15,
                .15
            ])box(xx, .12, zz, .035, .24, .035, walnut, sideboard);
            for (const xx of [
                -.335,
                .335
            ]){
                box(xx, .49, .208, .62, .54, .024, wood, sideboard);
                for(let i = 0; i < 10; i++)box(xx - .27 + i * .06, .49, .225, .016, .51, .008, walnut, sideboard);
                for(let i = 0; i < 8; i++)box(xx, .26 + i * .065, .23, .60, .014, .008, walnut, sideboard);
            }
            box(0, .83, 0, 1.38, .045, .43, walnut, sideboard, .012);
            rectObstacle(9.1, 7.83, 1.38, .30, Math.PI, 'Dining sideboard');
            vase(9.47, .86, 7.84, .07);
            const mirror = new T.Group();
            mirror.position.set(9.1, 1.65, 7.974);
            mirror.rotation.y = Math.PI;
            upper.add(mirror);
            mesh(new T.TorusGeometry(.43, .016, 8, 56), black, mirror);
            mesh(new T.CircleGeometry(.417, 56), mat('#b5c3b7', .12, .88), mirror).position.z = .008;
        }
    }
    function grandDining() {
        const open = layout === 'social', x = open ? 12.20 : 13.05, z = open ? 1.65 : 6.20, rotation = open ? 0 : Math.PI / 2, g = group(x, z, rotation);
        g.name = 'Six seat dining table';
        const point = (xx, zz)=>[
                x + xx * Math.cos(rotation) + zz * Math.sin(rotation),
                z - xx * Math.sin(rotation) + zz * Math.cos(rotation)
            ];
        wovenRug(x, z, open ? 2.9 : 2.05, open ? 2.05 : 2.9);
        box(0, .76, 0, 1.90, .065, .90, walnut, g, .045);
        const legOffset = open ? .73 : .78, legDepth = open ? .28 : .31;
        for (const xx of [
            -legOffset,
            legOffset
        ])for (const zz of [
            -legDepth,
            legDepth
        ])box(xx, .375, zz, .07, .72, .07, walnut, g, .01);
        for (const xx of [
            -.47,
            .47
        ]){
            chair(...point(xx, -.58), rotation, cream, false, 'Dining chair');
            chair(...point(xx, open ? .58 : .42), Math.PI + rotation, cream, false, 'Dining chair');
        }
        const endSeat = open ? 1.25 : 1;
        chair(...point(-endSeat, 0), Math.PI / 2 + rotation, cream, false, 'Dining chair');
        chair(...point(endSeat, 0), -Math.PI / 2 + rotation, cream, false, 'Dining chair');
        box(0, .80, 0, 1.75, .012, .30, linen, g, .012);
        cylinder(0, .818, 0, .22, .028, wood, g);
        vase(0, .835, 0, .09, g);
        cylinder(.15, .90, .02, .04, .11, glow, g);
        rectObstacle(x, z, 1.90, .90, rotation, 'Dining table');
        fixtures.push({
            name: 'Dining table',
            x,
            z,
            w: 1.9,
            d: .9,
            rotation
        });
        contact(x, z, open ? 2.2 : 1.2, open ? 1.2 : 2.2);
        box(x, 2.65, z, .94, .035, .09, black, upper).rotation.y = rotation;
        const blueGlass = new T.MeshPhysicalMaterial({
            color: '#567a82',
            transparent: true,
            opacity: .45,
            roughness: .15,
            side: T.DoubleSide,
            depthWrite: false
        });
        for (const [offset, y] of [
            [
                -.38,
                2.14
            ],
            [
                0,
                2.03
            ],
            [
                .38,
                2.12
            ]
        ]){
            const [xx, zz] = point(offset, 0);
            cylinder(xx, (2.63 + y + .15) / 2, zz, .006, 2.63 - y - .15, black, upper);
            cylinder(xx, y, zz, .11, .28, blueGlass, upper);
            sphere(xx, y - .02, zz, .04, glow, upper);
        }
        const light = new T.PointLight('#ffddb2', 1.2, 5, 2);
        light.position.set(x, 1.94, z);
        lights.push(light);
        root.add(light);
        if (open) return;
        diningCornerSofa();
        wovenRug(10.70, 6.70, 2.8, 2.50);
        ovalCoffee(11.25, 6.98, .50, .50);
        const media = group(11.25, 7.78, Math.PI);
        media.name = 'Dining media cabinet';
        box(0, .31, 0, 1.80, .44, .38, walnut, media, .018);
        for (const xx of [
            -.675,
            -.225,
            .225,
            .675
        ])box(xx, .31, .20, .43, .39, .025, ivory, media, .008);
        box(0, 1.36, -.185, 1.82, 2.60, .035, travertine, media, .008);
        const diagonal = 1.80, screenW = diagonal * 16 / Math.hypot(16, 9), screenH = diagonal * 9 / Math.hypot(16, 9);
        box(0, 1.27, -.11, screenW + .035, screenH + .035, .045, black, media, .012).name = 'Television';
        box(0, 1.27, -.081, screenW, screenH, .008, mat('#26322e', .2), media).name = 'Dining TV screen';
        rectObstacle(11.25, 7.78, 1.82, .44, Math.PI, 'Dining media cabinet');
        fixtures.push({
            name: 'Television',
            x: 11.25,
            z: 7.89,
            w: screenW,
            d: .045,
            rotation: Math.PI
        });
    }
    function suiteKitchen() {
        const back = 3.725, front = 4.445, top = 2.58, shaftX0 = 10.33, shaftX1 = 10.67, fridgeX1 = 11.27, endX = 14.17, handle = mat('#5e594c');
        const larderW = shaftX1 - shaftX0, larderD = front - 3.995, larder = group((shaftX0 + shaftX1) / 2, 3.995 + larderD / 2);
        larder.name = 'Kitchen larder pull-out';
        box(0, top / 2, 0, larderW, top, larderD, walnut, larder, .01);
        box(0, top / 2 + .02, larderD / 2 + .012, larderW - .018, top - .1, .025, walnut, larder, .006);
        box(larderW / 2 - .06, 1.25, larderD / 2 + .035, .014, .55, .02, bronze, larder, .004);
        rectObstacle(larder.position.x, larder.position.z, larderW, larderD, 0, 'Kitchen larder pull-out');
        const fridgeW = fridgeX1 - shaftX1, fridgeD = front - back, fridge = group((shaftX1 + fridgeX1) / 2, back + fridgeD / 2);
        fridge.name = 'Kitchen fridge column';
        box(0, top / 2, 0, fridgeW, top, fridgeD, walnut, fridge, .01);
        for (const [y, h] of [
            [
                .47,
                .80
            ],
            [
                1.40,
                1.02
            ],
            [
                2.23,
                .62
            ]
        ])box(0, y, fridgeD / 2 + .012, fridgeW - .018, h - .02, .025, walnut, fridge, .006);
        for (const [y, h] of [
            [
                .72,
                .30
            ],
            [
                1.20,
                .55
            ],
            [
                2.05,
                .20
            ]
        ])box(fridgeW / 2 - .07, y, fridgeD / 2 + .035, .014, h, .02, bronze, fridge, .004);
        rectObstacle(fridge.position.x, fridge.position.z, fridgeW, fridgeD, 0, 'Kitchen fridge column');
        fixtures.push({
            name: 'Fridge',
            x: fridge.position.x,
            z: fridge.position.z,
            w: fridgeW,
            d: fridgeD,
            rotation: 0
        });
        const w = endX - fridgeX1, x = (fridgeX1 + endX) / 2, z = 4.105, d = .68, g = group(x, z);
        g.name = 'Kitchen counter';
        box(0, .44, 0, w, .84, d, walnut, g);
        box(0, .055, .33, w - .02, .10, .03, black, g);
        const modules = [
            [
                'drawers',
                .42
            ],
            [
                'sink',
                .60
            ],
            [
                'dishwasher',
                .60
            ],
            [
                'drawers',
                .30
            ],
            [
                'oven',
                .60
            ],
            [
                'drawers',
                .38
            ]
        ];
        let left = -w / 2, sinkX = 0, hobX = 0;
        for (const [kind, mw] of modules){
            const xx = left + mw / 2;
            if (kind === 'drawers') for(let row = 0; row < 3; row++){
                box(xx, .24 + row * .25, d / 2 + .012, mw - .016, .232, .025, ivory, g, .009);
                box(xx, .345 + row * .25, d / 2 + .029, Math.min(.30, mw - .1), .012, .012, handle, g);
            }
            else if (kind === 'sink') {
                sinkX = xx;
                for (const s of [
                    -1,
                    1
                ])box(xx + s * mw / 4, .49, d / 2 + .012, mw / 2 - .016, .73, .025, ivory, g, .009);
                for (const s of [
                    -1,
                    1
                ])box(xx + s * .05, .80, d / 2 + .029, .012, .12, .012, handle, g);
            } else if (kind === 'dishwasher') {
                box(xx, .49, d / 2 + .012, mw - .016, .73, .025, ivory, g, .009);
                box(xx, .80, d / 2 + .029, .30, .012, .012, handle, g);
            } else {
                hobX = xx;
                box(xx, .12, d / 2 + .012, mw - .016, .14, .025, ivory, g, .009);
                box(xx, .52, d / 2 + .014, mw - .016, .58, .03, black, g, .012);
                box(xx, .49, d / 2 + .031, mw - .10, .38, .006, mat('#3b403a', .16), g);
                box(xx, .76, d / 2 + .04, mw - .14, .018, .028, bronze, g, .006);
            }
            left += mw;
        }
        box(.01, .91, 0, w + .02, .07, d + .04, travertine, g, .025);
        box(w / 2, .49, 0, .04, .81, d + .035, travertine, g);
        box(0, 1.31, -.332, w, .76, .027, travertine, g);
        box(0, 2.13, -.13, w, .90, .40, walnut, g, .012);
        for(let i = 0; i < 5; i++)box(-w / 2 + (i + .5) * w / 5, 2.13, .085, w / 5 - .012, .875, .025, ivory, g, .006);
        box(0, 1.665, .025, w - .08, .016, .025, new T.MeshStandardMaterial({
            color: '#fff5d4',
            emissive: '#ffda99',
            emissiveIntensity: 1.4
        }), g);
        box(hobX, .958, 0, .58, .022, .50, black, g, .022);
        for (const xx of [
            -.13,
            .13
        ])for (const zz of [
            -.12,
            .12
        ]){
            const ring = mesh(new T.TorusGeometry(.075, .004, 5, 28), mat('#8a918a'), g);
            ring.rotation.x = -Math.PI / 2;
            ring.position.set(hobX + xx, .972, zz);
        }
        box(hobX, 1.655, -.03, .62, .045, .24, black, g);
        sink(x + sinkX, .96, 4.08, .56, .43);
        rectObstacle(x, z, w + .02, d + .05, 0, 'Kitchen counter');
        fixtures.push({
            name: 'Sink',
            x: x + sinkX,
            z,
            w: .56,
            d: .43,
            rotation: 0
        }, {
            name: 'Hob',
            x: x + hobX,
            z,
            w: .58,
            d: .50,
            rotation: 0
        }, {
            name: 'Oven',
            x: x + hobX,
            z,
            w: .60,
            d,
            rotation: 0
        });
        const tray = group(endX - .2, 4.02);
        box(0, .96, 0, .30, .02, .26, walnut, tray, .03);
        cylinder(-.07, 1.075, 0, .06, .21, white, tray);
        cylinder(.07, 1.04, 0, .055, .14, clay, tray);
    }
    function chaiseSofa(x0, x1, backZ, chaiseEnd, color, side = 'east') {
        const s = side === 'east' ? 1 : -1, w = x1 - x0, d = .95, cw = .90, cx = (x0 + x1) / 2, cz = backZ + d / 2, cl = chaiseEnd - backZ, chaiseX = s * (w / 2 - cw / 2), chaiseZ = -d / 2 + cl / 2, g = group(cx, cz);
        g.name = 'Sofa with chaise';
        box(-s * cw / 2, .30, .02, w - cw, .42, .90, color, g, .12);
        box(chaiseX, .30, chaiseZ + .02, cw, .42, cl - .04, color, g, .12);
        box(0, .67, -d / 2 + .095, w, .57, .19, color, g, .085);
        box(-s * (w / 2 - .10), .52, .02, .20, .52, .93, color, g, .085);
        const seatW = (w - cw - .2) / 2;
        for(let i = 0; i < 2; i++)box(-s * (w / 2 - .2 - seatW * (i + .5)), .535, .07, seatW - .012, .16, .66, color, g, .07);
        box(chaiseX, .535, chaiseZ + .1, cw - .03, .16, cl - .3, color, g, .07);
        for (const [xx, finish, rz] of [
            [
                -w * .3,
                cream,
                -.16
            ],
            [
                .05,
                blush,
                .1
            ],
            [
                w / 2 - cw / 2,
                cream,
                .12
            ]
        ]){
            const p = box(s * xx, .78, -d / 2 + .26, .40, .40, .16, finish, g, .09);
            p.rotation.z = s * rz;
            p.rotation.x = .14;
        }
        box(chaiseX, .62, chaiseZ + cl / 2 - .35, cw - .1, .025, .5, cream, g, .025);
        const mainEnd = cz + (d + .03) / 2, chaiseCentre = side === 'east' ? x1 - cw / 2 : x0 + cw / 2;
        rectObstacle(cx, cz, w, d + .03, 0, 'Sofa');
        rectObstacle(chaiseCentre, (mainEnd + chaiseEnd) / 2, cw, chaiseEnd - mainEnd, 0, 'Sofa chaise');
        contact(cx, cz, w + .3, d + .3);
        contact(chaiseCentre, backZ + cl / 2, cw + .3, cl + .3);
        fixtures.push({
            name: 'Sofa with chaise',
            x: cx,
            z: cz,
            w,
            d: cl,
            rotation: 0
        });
    }
    function suiteLiving() {
        const tableX = 13.05, tableZ = 7.125, tableW = 1.70, tableD = .85;
        const table = group(tableX, tableZ);
        table.name = 'Dining table with wall bench';
        box(0, .76, 0, tableW, .065, tableD, walnut, table, .045);
        for (const xx of [
            -.63,
            .63
        ])for (const zz of [
            -.26,
            .26
        ])box(xx, .375, zz, .07, .72, .07, walnut, table, .01);
        box(0, .80, 0, 1.50, .012, .28, linen, table, .012);
        cylinder(0, .818, 0, .22, .028, wood, table);
        vase(0, .835, 0, .09, table);
        cylinder(.15, .90, .02, .04, .11, glow, table);
        rectObstacle(tableX, tableZ, tableW, tableD, 0, 'Dining table');
        fixtures.push({
            name: 'Dining table',
            x: tableX,
            z: tableZ,
            w: tableW,
            d: tableD,
            rotation: 0
        });
        contact(tableX, tableZ, 2.0, 1.15);
        const benchW = 1.80, benchX = 13.95 - benchW / 2, benchZ = 8 - .265, bench = group(benchX, benchZ);
        bench.name = 'Dining wall bench';
        box(0, .05, -.03, benchW - .06, .10, .40, black, bench);
        box(0, .25, -.04, benchW, .30, .45, walnut, bench, .018);
        for(let i = 0; i < 3; i++)box(-benchW / 2 + (i + .5) * benchW / 3, .44, -.045, benchW / 3 - .015, .08, .43, olive, bench, .035);
        box(0, .72, .215, benchW, .46, .10, olive, bench, .04);
        box(-.52, .64, .13, .38, .32, .12, cream, bench, .06).rotation.x = -.12;
        box(.55, .64, .13, .36, .30, .12, blush, bench, .06).rotation.x = -.1;
        rectObstacle(benchX, benchZ, benchW, .53, 0, 'Dining bench');
        fixtures.push({
            name: 'Dining bench',
            x: benchX,
            z: benchZ,
            w: benchW,
            d: .53,
            rotation: 0
        });
        contact(benchX, benchZ, 2.0, .7);
        for (const dx of [
            -.55,
            0,
            .55
        ])chair(tableX + dx, tableZ - tableD / 2 - .08, 0, cream, false, 'Dining chair');
        box(tableX, 2.65, tableZ, .94, .035, .09, black, upper);
        const blueGlass = new T.MeshPhysicalMaterial({
            color: '#567a82',
            transparent: true,
            opacity: .45,
            roughness: .15,
            side: T.DoubleSide,
            depthWrite: false
        });
        for (const [dx, y] of [
            [
                -.38,
                2.14
            ],
            [
                0,
                2.03
            ],
            [
                .38,
                2.12
            ]
        ]){
            const xx = tableX + dx;
            cylinder(xx, (2.63 + y + .15) / 2, tableZ, .006, 2.63 - y - .15, black, upper);
            cylinder(xx, y, tableZ, .11, .28, blueGlass, upper);
            sphere(xx, y - .02, tableZ, .04, glow, upper);
        }
        const diningLight = new T.PointLight('#ffddb2', 1.2, 5, 2);
        diningLight.position.set(tableX, 1.94, tableZ);
        lights.push(diningLight);
        root.add(diningLight);
        botanicalPrint(tableX - .45, 1.55, 7.96, .55, .74, 0, Math.PI);
        botanicalPrint(tableX + .45, 1.55, 7.96, .55, .74, 1, Math.PI);
        const sofaX = 10.265;
        chaiseSofa(9.165, 11.365, 5.72, 7.35, olive, 'west');
        wovenRug(sofaX, 7.2, 2.2, 1.35);
        const tv = group(sofaX, 7.965, Math.PI);
        tv.name = 'Wall TV';
        const slats = new T.Group();
        slats.position.set(sofaX, 0, 7.965);
        slats.rotation.y = Math.PI;
        upper.add(slats);
        box(0, 1.25, -.025, 1.80, 2.30, .02, walnut, slats, .004);
        for(let i = 0; i < 29; i++)box(-.84 + i * .06, 1.25, -.011, .03, 2.30, .009, wood, slats);
        box(0, 1.12, .010, 1.23, .71, .03, black, tv, .008).name = 'Television';
        box(0, 1.12, .0265, 1.20, .675, .004, mat('#26322e', .2), tv);
        box(0, .66, .02, .95, .07, .09, black, tv, .02);
        rectObstacle(sofaX, 7.965, 1.80, .07, Math.PI, 'Wall TV');
        fixtures.push({
            name: 'Television',
            x: sofaX,
            z: 7.965,
            w: 1.23,
            d: .03,
            rotation: Math.PI
        });
        cylinder(sofaX, 2.685, 6.95, .22, .03, glow, upper);
        const loungeLight = new T.PointLight('#ffe0b1', 1.2, 5, 2);
        loungeLight.position.set(sofaX, 2.45, 6.95);
        lights.push(loungeLight);
        root.add(loungeLight);
    }
    function toilet(x, z, rot = 0, name = 'WC') {
        const g = group(x, z, rot);
        g.name = name;
        const body = mesh(new T.LatheGeometry([
            new T.Vector2(.085, .14),
            new T.Vector2(.11, .19),
            new T.Vector2(.17, .27),
            new T.Vector2(.22, .36),
            new T.Vector2(.21, .435)
        ], 36), white, g);
        body.scale.set(.92, 1, 1.24);
        const rim = new T.Shape();
        rim.absellipse(0, 0, .208, .29, 0, Math.PI * 2, false, 0);
        const hole = new T.Path();
        hole.absellipse(0, 0, .132, .21, 0, Math.PI * 2, true, 0);
        rim.holes.push(hole);
        const seat = mesh(new T.ExtrudeGeometry(rim, {
            depth: .037,
            bevelEnabled: true,
            bevelSize: .009,
            bevelThickness: .009,
            bevelSegments: 3,
            curveSegments: 32
        }), white, g);
        seat.rotation.x = -Math.PI / 2;
        seat.position.y = .443;
        const inside = sphere(0, .37, 0, .17, mat('#c6d0c9', .32), g, .78, .10, 1.15);
        inside.castShadow = false;
        box(0, .59, -.31, .47, 1.17, .13, travertine, g, .018);
        box(0, .95, -.234, .19, .11, .014, bronze, g, .011);
        const flush = box(-.035, .95, -.224, .055, .07, .009, mat('#c0ad88', .3, .6), g, .006);
        flush.castShadow = false;
        rectObstacle(x, z, .47, .70, rot, name);
        fixtures.push({
            name,
            x,
            z,
            w: .47,
            d: .70,
            rotation: rot
        });
        contact(x, z, .62, .85);
    }
    function socialLiving() {
        wovenRug(12.15, 6.65, 2.85, 2.30);
        sofa(12.15, 5.96, 2.60, 0, olive, .95);
        fixtures.push({
            name: 'Living sofa',
            x: 12.15,
            z: 5.96,
            w: 2.60,
            d: .95,
            rotation: 0
        });
        ovalCoffee(12.15, 6.98, .85, .40);
        const media = group(12.15, 7.775, Math.PI);
        media.name = 'Social media cabinet';
        box(0, .31, 0, 2.30, .44, .38, walnut, media, .018);
        for (const xx of [
            -.86,
            -.285,
            .285,
            .86
        ])box(xx, .31, .20, .55, .39, .025, ivory, media, .008);
        box(0, 1.36, -.185, 2.32, 2.60, .035, travertine, media, .008);
        box(0, 1.27, -.11, 1.60, .90, .045, black, media, .012).name = 'Television';
        box(0, 1.27, -.081, 1.55, .85, .008, mat('#26322e', .2), media);
        rectObstacle(12.15, 7.775, 2.32, .44, Math.PI, 'Social media cabinet');
        fixtures.push({
            name: 'Television',
            x: 12.15,
            z: 7.885,
            w: 1.60,
            d: .045,
            rotation: Math.PI
        });
        linenPendant(12.15, 6.88);
    }
    function bathTub(x, z, w, d, rot = 0, name = 'Bath tub') {
        const g = group(x, z, rot);
        g.name = name;
        box(0, .28, 0, w, .54, d, ivory, g, .065);
        box(0, .556, 0, w + .012, .025, d + .012, white, g, .07);
        const rim = new T.Shape();
        rim.absellipse(0, 0, w * .47, d * .465, 0, Math.PI * 2, false, 0);
        const hole = new T.Path();
        hole.absellipse(0, 0, w * .405, d * .345, 0, Math.PI * 2, true, 0);
        rim.holes.push(hole);
        const top = mesh(new T.ExtrudeGeometry(rim, {
            depth: .055,
            bevelEnabled: true,
            bevelSize: .02,
            bevelThickness: .017,
            bevelSegments: 3,
            curveSegments: 40
        }), white, g);
        top.rotation.x = -Math.PI / 2;
        top.position.y = .557;
        const basin = sphere(0, .575, 0, 1, mat('#a6bbb4', .22), g, w * .40, .014, d * .33);
        basin.castShadow = false;
        cylinder(w * .33, .64, -d * .40, .022, .16, bronze, g);
        box(w * .27, .72, -d * .40, .16, .02, .025, bronze, g, .005);
        rectObstacle(x, z, w, d, rot, name);
        fixtures.push({
            name,
            x,
            z,
            w,
            d,
            rotation: rot
        });
    }
    function vanity(x, z, w, d, rot = 0) {
        const g = group(x, z, rot);
        g.name = 'Bathroom vanity';
        box(0, .62, 0, w, .43, d, walnut, g, .025);
        for(let i = 0; i < 2; i++)box(0, .515 + i * .205, d / 2 + .015, w - .025, .18, .025, ivory, g, .015);
        box(0, .87, 0, w + .025, .045, d + .025, travertine, g, .03);
        sink(0, .909, 0, w - .04, d - .08, 0, g);
        box(0, 1.50, -d / 2 + .005, w, .95, .055, walnut, g, .10);
        box(0, 1.5, -d / 2 + .04, w - .055, .895, .014, mat('#afc3b9', .10, .84), g, .10);
        box(0, 1.997, -d / 2 + .05, w - .08, .017, .025, new T.MeshStandardMaterial({
            color: '#fff1c6',
            emissive: '#ffd292',
            emissiveIntensity: 1.3
        }), g);
        rectObstacle(x, z, w, d, rot, 'Bathroom vanity');
        return g;
    }
    function correctedBathrooms() {
        if (layout === 'cA' || layout === 'cB' || layout === 'lux' || layout === 'luxD' || layout === 'luxE') return; // concept baths are fitted in conceptFurniture
        if (layout === 'v7') {
            box(7.05, .02, 5.2, 1.7, .04, .75, stone, furniture, .01).name = 'Walk-in shower, full width';
            box(6.75, 1.05, 4.82, 1.1, 2.0, .012, glass, furniture).name = 'Shower glass';
            box(7.30, 2.05, 5.3, .25, .01, .25, brass, upper);
            rectObstacle(7.05, 5.2, 1.7, .75, 0, 'Walk-in shower');
        } else bathTub(7.10, 5.17, 1.72, .74, 0, 'West bath tub');
        if (layout === 'v7') { toilet(7.72, 4.25, -Math.PI / 2, 'West WC'); vanity(7.05, 3.42, .7, .46, 0); }
        else { toilet(7.42, 3.52, 0, 'West WC'); vanity(7.70, 4.36, .66, .50, -Math.PI / 2); }
        bathTub(9.365, .39, 1.60, .72, 0, 'East bath tub');
        toilet(8.63, 1.20, Math.PI / 2, 'East WC');
        vanity(8.525, 1.94, .64, .46, Math.PI / 2);
        for (const [x, z, rot] of [
            [
                6.26,
                4.9,
                0
            ],
            [
                10.14,
                1.45,
                Math.PI
            ]
        ]){
            const g = group(x, z, rot);
            for(let i = 0; i < 6; i++)box(0, .75 + i * .09, 0, .035, .025, .44, bronze, g);
            box(.04, 1.01, 0, .035, .42, .32, linen, g, .015);
        }
    }
    function loungeChair(x, z, rot) {
        const g = group(x, z, rot);
        box(0, .36, 0, .82, .41, .83, cream, g, .19);
        box(0, .71, -.31, .83, .55, .18, cream, g, .13);
        for (const xx of [
            -.36,
            .36
        ])box(xx, .57, .02, .14, .40, .84, cream, g, .10);
        box(0, .59, 0, .63, .14, .64, cream, g, .09);
        for (const xx of [
            -.28,
            .28
        ])for (const zz of [
            -.26,
            .26
        ])cylinder(xx, .115, zz, .025, .23, wood, g, .018);
        box(.12, .80, -.13, .31, .30, .12, olive, g, .055);
        rectObstacle(x, z, .86, .88, rot, 'Lounge chair');
        contact(x, z, 1.1, 1.1);
    }
    function livingMedia() {
        const g = group(3.75, 7.88, Math.PI);
        g.name = 'Media cabinet';
        box(0, .33, 0, 2.30, .47, .38, wood, g, .02);
        for(let i = 0; i < 4; i++)box(-1.15 + (i + .5) * 2.30 / 4, .34, .201, 2.30 / 4 - .015, .42, .018, ivory, g, .006);
        box(0, 1.31, -.185, 2.31, 2.56, .065, travertine, g, .01);
        for (const xx of [
            -1.12,
            1.12
        ])box(xx, 1.32, -.143, .02, 2.40, .015, bronze, g);
        box(0, 1.24, -.04, 1.46, .84, .045, black, g, .015).name = 'Television';
        box(0, 1.24, -.013, 1.40, .7875, .008, mat('#26322e', .2), g);
        box(0, .69, -.04, .045, .26, .045, black, g);
        rectObstacle(3.75, 7.88, 2.31, .44, Math.PI, 'Media cabinet');
        contact(3.75, 7.88, 2.55, .75);
        fixtures.push({
            name: 'Television',
            x: 3.75,
            z: 7.92,
            w: 1.46,
            d: .045,
            rotation: Math.PI
        });
    }
    function luxuryLiving() {
        wovenRug(2.40, 6.50, 3.90, 2.75);
        sofa(2.30, 5.22, 3.15, 0, olive);
        ovalCoffee(2.30, 6.43, 1.30, .62);
        loungeChair(1.90, 7.64, Math.PI);
        loungeChair(4.80, 6.65, -Math.PI / 2);
        livingMedia();
        botanicalPrint(1.84, 1.80, 4.735, .63, .85, 0);
        botanicalPrint(2.76, 1.80, 4.735, .63, .85, 1);
        const pouf = group(4.45, 5.65);
        sphere(0, .23, 0, .28, wood, pouf, 1, .80, 1);
        rectObstacle(4.45, 5.65, .56, .56, 0, 'Woven pouf');
        desk(1.24, 9.52, Math.PI);
        chair(1.24, 8.61, 0, sage, true);
        storage(2.225, 8.70, .84, .60, -Math.PI / 2, 2.54, 'Office tall storage', walnut);
        const bridge = group(1.24, 9.72, Math.PI);
        box(0, 2.20, 0, 1.65, .72, .30, walnut, bridge, .015);
        for (const xx of [
            -.55,
            0,
            .55
        ])box(xx, 2.20, .164, .535, .69, .025, ivory, bridge, .009);
        box(0, 1.83, .08, 1.60, .018, .022, new T.MeshStandardMaterial({
            color: '#fff1c8',
            emissive: '#ffdd9b',
            emissiveIntensity: 1.4
        }), bridge);
        storage(6.31, 6.65, 1.35, .26, -Math.PI / 2, 2.54, 'Shallow hall storage');
        plant(.40, 6.98, 1.1);
        plant(.23, 9.52, .7);
        linenPendant(2.30, 6.43);
    }
    function closedCabinet(x, z, w, d, h, rot, name, bottom = 0, sliding = false, mirror = false) {
        const g = group(x, z, rot);
        g.name = name;
        g.userData.sliding = sliding;
        const frontSpace = sliding ? .080 : .036;
        box(0, bottom + h / 2, -frontSpace / 2, w, h, d - frontSpace, walnut, g, .008);
        const count = sliding ? Math.max(2, Math.ceil(w / 1.0)) : Math.max(2, Math.ceil(w / .65)), bay = w / count;
        for(let i = 0; i < count; i++){
            const xx = -w / 2 + (i + .5) * bay, front = d / 2 - .018 - (sliding && i % 2 ? .040 : 0);
            box(xx, bottom + h / 2, front, bay - .008, h - .06, .024, mirror && i === 1 ? mat('#b6c5bc', .07, .90) : ivory, g, .004).name = 'Closed storage front';
            box(xx + bay * .34, bottom + h * .51, front + .017, .012, Math.min(.34, h * .35), .010, bronze, g, .003);
        }
        if (sliding) for (const yy of [
            bottom + .017,
            bottom + h - .017
        ])box(0, yy, d / 2 - .008, w - .02, .012, .012, bronze, g);
        rectObstacle(x, z, w, d, rot, name);
        if (bottom < .05) contact(x, z, w + .15, d + .15);
        fixtures.push({
            name,
            x,
            z,
            w,
            d,
            rotation: rot
        });
        return g;
    }
    function masterSuite() {
        wovenRug(2.95, 6.15, 3.25, 2.7);
        const mainBed = bed(2.95, 5.84, 2, 2);
        mainBed.name = 'Suite king bed';
        box(2.95, .77, 4.785, 3.12, 1.45, .12, cream, furniture, .04);
        for (const x of [
            1.58,
            4.32
        ])bedside(x, 5.12);
        fixtures.push({
            name: 'Suite king bed',
            x: 2.95,
            z: 5.84,
            w: 2,
            d: 2,
            rotation: 0
        });
        const bedroomDesk = desk(.40, 6.10, Math.PI / 2, 1.20, 'Bedroom desk');
        bedroomDesk.name = 'Bedroom desk';
        chair(1.05, 6.10, -Math.PI / 2, sage, true, 'Bedroom chair').name = 'Bedroom chair';
        fixtures.push({
            name: 'Bedroom desk',
            x: .40,
            z: 6.10,
            w: 1.20,
            d: .68,
            rotation: Math.PI / 2
        });
        storage(3.68, 7.93, 2.20, .36, Math.PI, 2.45, 'Suite extra dressing');
        closedCabinet(1.14, 9.57, 2.20, .60, 2.45, Math.PI, 'Dressing wardrobe south', 0, true, true);
        closedCabinet(2.225, 8.40, 1.60, .60, 2.45, -Math.PI / 2, 'Dressing wardrobe east', 0, true);
        box(2.237, 1.225, 9.237, .035, 2.45, .045, walnut, furniture);
        wovenRug(1.05, 8.55, 1.45, 1.20);
        const seat = group(.80, 8.12);
        seat.name = 'Dressing seat';
        cylinder(0, .20, 0, .24, .35, walnut, seat);
        cylinder(0, .42, 0, .275, .16, cream, seat);
        rectObstacle(.80, 8.12, .55, .55, 0, 'Dressing seat');
        contact(.80, 8.12, .75, .75);
        linenPendant(2.95, 6.35);
        linenPendant(1.1, 8.50);
        storage(6.31, 6.65, 1.35, .26, -Math.PI / 2, 2.54, 'Shallow hall storage');
    }
    function floatingBedside(x, z) {
        const g = group(x, z);
        g.name = 'Floating bedside';
        box(0, .47, 0, .50, .18, .38, walnut, g, .012);
        box(0, .47, .192, .46, .14, .012, ivory, g, .004);
        box(0, .49, .201, .14, .012, .012, bronze, g, .003);
        box(0, .566, 0, .52, .012, .40, stone, g, .004);
        book(-.11, .586, -.03, .20, .024, .15, g, sage);
        cylinder(.13, .64, .02, .045, .13, white, g, .03);
        box(0, 1.22, -.18, .08, .12, .02, brass, g, .006);
        beam([
            0,
            1.22,
            -.17
        ], [
            0,
            1.31,
            .03
        ], .014, brass, g);
        cylinder(0, 1.25, .05, .065, .12, brass, g, .03);
        cylinder(0, 1.187, .05, .058, .006, glow, g);
        rectObstacle(x, z, .52, .40, 0, 'Bedside table');
        contact(x, z, .6, .5);
    }
    function suiteMasterSuite() {
        const wardrobeFront = 4.275, bedX = wardrobeFront / 2, bedZ = 5.84, storageH = 2.65;
        wovenRug(bedX, 6.35, 3.2, 2.0);
        const mainBed = bed(bedX, bedZ, 2, 2);
        mainBed.name = 'Suite king bed';
        box(bedX, .77, 4.785, 3.60, 1.45, .12, cream, furniture, .04);
        for(let i = 1; i < 9; i++)box(bedX - 1.8 + i * .4, .77, 4.848, .012, 1.36, .008, linen, furniture);
        for (const side of [
            -1,
            1
        ])floatingBedside(bedX + side * 1.355, 5.035);
        fixtures.push({
            name: 'Suite king bed',
            x: bedX,
            z: bedZ,
            w: 2,
            d: 2,
            rotation: 0
        });
        closedCabinet((wardrobeFront + 4.875) / 2, (4.7 + 6.40) / 2, 1.70, 4.875 - wardrobeFront, storageH, -Math.PI / 2, 'Bedroom wardrobe', 0, true);
        const storageDepth = .40, storageFront = 8.125 - storageDepth, dressingBack = 2.55;
        closedCabinet((dressingBack + 4.875) / 2, 8.125 - storageDepth / 2, 4.875 - dressingBack, storageDepth, storageH, Math.PI, 'Bedroom storage wall', 0, true);
        const niche = group(.125, 7.33);
        niche.name = 'Column niche shelf';
        for (const zz of [
            -.16,
            .16
        ])box(0, 1.30, zz, .25, 2.60, .02, walnut, niche);
        box(-.115, 1.30, 0, .02, 2.60, .30, walnut, niche);
        for(let i = 0; i < 6; i++)box(0, .08 + i * .48, 0, .25, .025, .30, walnut, niche);
        for(let i = 0; i < 3; i++)book(-.02, .25 + i * .96, -.08 + i * .05, .16, .22, .12, niche, [
            sage,
            clay,
            cream
        ][i]);
        vase(0, 1.53, .05, .06, niche);
        rectObstacle(.125, 7.33, .25, .34, 0, 'Column niche shelf');
        closedCabinet(1.14, 9.57, 2.20, .60, storageH, Math.PI, 'Dressing wardrobe south', 0, true, true);
        const runEnd = 9.214, runW = runEnd - storageFront;
        closedCabinet(dressingBack - .30, storageFront + runW / 2, runW, .60, storageH, -Math.PI / 2, 'Dressing wardrobe east', 0, true);
        box(dressingBack - .60 + .0225, storageH / 2, (runEnd + 9.27) / 2, .045, storageH, 9.27 - runEnd, walnut, furniture);
        wovenRug(1.20, 8.55, 1.40, 1.20);
        const seat = group(.225, 8.625);
        seat.name = 'Dressing window seat';
        box(0, .21, 0, .45, .38, 1.25, walnut, seat, .01);
        for (const zz of [
            -.31,
            .31
        ]){
            box(.226, .22, zz, .014, .30, .60, ivory, seat, .004);
            box(.236, .31, zz, .012, .012, .24, bronze, seat, .003);
        }
        box(0, .445, 0, .44, .07, 1.23, cream, seat, .03);
        box(-.05, .60, .46, .30, .26, .12, blush, seat, .05);
        rectObstacle(.225, 8.625, .45, 1.25, 0, 'Dressing window seat');
        contact(.225, 8.625, .6, 1.4);
        const overWindow = group(.20, 8.629);
        overWindow.name = 'Dressing cabinet above window';
        box(0, 2.45, 0, .40, .46, 1.258, walnut, overWindow, .008);
        for (const zz of [
            -.3145,
            .3145
        ])box(.2065, 2.45, zz, .012, .43, .62, ivory, overWindow, .004);
        const runFace = dressingBack - .60;
        box((.25 + runFace) / 2, 2.685, storageFront, runFace - .25, .025, .04, black, upper);
        for(let i = 0; i < 7; i++)box(.29 + i * .042, 1.345, storageFront + Math.sin(i * 1.3) * .03, .05, 2.63, .04, linen, upper, .012);
        linenPendant(bedX, 6.35);
        linenPendant(1.1, 8.50);
        storage(6.31, 6.65, 1.35, .26, -Math.PI / 2, 2.54, 'Shallow hall storage');
    }
    function cloud(parent, x, y, z, scale = 1, flat = false) {
        const g = new T.Group();
        g.position.set(x, y, z);
        g.scale.setScalar(scale);
        parent.add(g);
        for (const [xx, yy, r] of [
            [
                -.24,
                0,
                .17
            ],
            [
                0,
                .10,
                .23
            ],
            [
                .24,
                .02,
                .18
            ],
            [
                .06,
                -.05,
                .18
            ]
        ])sphere(xx, yy, 0, r, flat ? glow : cream, g, 1, .85, flat ? .19 : 1);
        return g;
    }
    function girlRoom() {
        wovenRug(5.90, 1.77, 1.55, 1.80);
        bed(7.26, 1.65, .95, 1.85, 0, true);
        closedCabinet(4.22, 1.52, 1.38, .40, 2.34, Math.PI / 2, 'Child closed storage');
        storage(4.30, .40, .58, .52, Math.PI / 2, 2.5, 'Child wardrobe');
        const tent = group(6.10, .55);
        tent.name = 'Reading tent';
        const fabric = new T.MeshStandardMaterial({
            color: '#e9ddc7',
            map: linen.map,
            side: T.DoubleSide,
            roughness: 1
        });
        mesh(new T.CylinderGeometry(.045, .43, 1.22, 24, 1, true, Math.PI / 4, Math.PI * 1.5), fabric, tent).position.y = .72;
        for (const a of [
            Math.PI / 4,
            Math.PI * 3 / 4,
            Math.PI * 5 / 4,
            Math.PI * 7 / 4
        ])beam([
            Math.sin(a) * .43,
            .06,
            Math.cos(a) * .43
        ], [
            -Math.sin(a) * .07,
            1.55,
            -Math.cos(a) * .07
        ], .022, wood, tent);
        cylinder(0, .065, 0, .46, .09, cream, tent);
        sphere(.12, .16, .08, .16, blush, tent, 1, .45, .8);
        sphere(-.12, .23, -.10, .13, wood, tent, 1, 1.2, .8);
        sphere(-.12, .44, -.10, .09, wood, tent);
        for (const xx of [
            -.18,
            -.06
        ])sphere(xx, .51, -.10, .036, wood, tent);
        rectObstacle(6.10, .55, .94, .94, 0, 'Reading tent');
        const table = group(5.55, 1.60);
        box(0, .45, 0, .68, .035, .48, cream, table, .065);
        for (const xx of [
            -.25,
            .25
        ])for (const zz of [
            -.16,
            .16
        ])cylinder(xx, .23, zz, .024, .44, wood, table);
        book(-.08, .485, 0, .18, .012, .15, table, blush);
        rectObstacle(5.55, 1.60, .68, .48, 0, 'Child table');
        cylinder(5.25, .19, 2.05, .17, .32, blush);
        obstacle(5.25, 2.05, .34, .34, 'Child stool', true);
        const wallLights = new T.Group();
        wallLights.position.set(7.966, 0, 1.65);
        wallLights.rotation.y = -Math.PI / 2;
        upper.add(wallLights);
        cloud(wallLights, -.42, 2.23, 0, .70, true);
        cloud(wallLights, .48, 2.25, 0, .55, true);
        for (const [x, y] of [
            [
                -.74,
                1.94
            ],
            [
                -.10,
                2.35
            ],
            [
                .10,
                1.98
            ],
            [
                .79,
                2.09
            ]
        ]){
            const shape = new T.Shape();
            for(let i = 0; i < 10; i++){
                const a = i * Math.PI / 5, r = i % 2 ? .026 : .059, xx = Math.sin(a) * r, yy = Math.cos(a) * r;
                if (i === 0) shape.moveTo(xx, yy);
                else shape.lineTo(xx, yy);
            }
            shape.closePath();
            const star = mesh(new T.ExtrudeGeometry(shape, {
                depth: .008,
                bevelEnabled: false
            }), glow, wallLights);
            star.position.set(x, y, .009);
        }
        cylinder(5.77, 2.56, 1.38, .008, .26, wood, upper);
        cloud(upper, 5.77, 2.27, 1.38, 1.05);
        const light = new T.PointLight('#ffe0ba', 1.2, 4, 2);
        light.position.set(5.77, 2.10, 1.38);
        root.add(light);
        lights.push(light);
    }
    function childrenRoom() {
        fixtures.push(buildChildRoom(furniture, obstacles, {
            linen,
            wood,
            rug: rugmat,
            glow
        }));
        closedCabinet(1.575, 4.235, 2.75, .56, 2.40, Math.PI, 'Children sliding wardrobe', .02, true);
        for (const x of [
            .85,
            1.95,
            3.05
        ]){
            cylinder(x, 2.68, 2.65, .07, .025, cream, upper);
            cylinder(x, 2.664, 2.65, .05, .008, glow, upper);
        }
        const light = new T.PointLight('#ffe1af', 1.2, 5, 2);
        light.position.set(1.75, 2.55, 2.85);
        root.add(light);
        lights.push(light);
    }
    function gamingRoom() {
        const revised = layout === 'suite';
        wovenRug(5.80, 1.57, 2.80, 2.15);
        const work = revised ? desk(4.34, .66, Math.PI / 2, 1.30) : desk(4.35, 1.82, Math.PI / 2, 1.60);
        work.name = 'Gaming desk';
        const drawerX = revised ? .38 : .53;
        box(drawerX, .385, 0, .43, .67, .54, walnut, work, .012);
        for(let row = 0; row < 3; row++){
            box(drawerX, .17 + row * .215, .277, .40, .195, .025, ivory, work, .009);
            box(drawerX, .22 + row * .215, .296, .16, .016, .012, bronze, work, .004);
        }
        (revised ? chair(4.97, .66, -Math.PI / 2, olive, true, 'Gaming chair') : chair(5.24, 1.75, -Math.PI / 2, olive, true, 'Gaming chair')).name = 'Gaming chair';
        (revised ? sofa(6.10, 1.22, 2.40, -Math.PI / 2, olive, .80) : sofa(5.50, .43, 2.40, 0, olive, .80)).name = 'Gaming sofa';
        closedCabinet(7.65, 1.50, 2.96, .60, 2.45, -Math.PI / 2, 'Office storage wall', 0, true);
        closedCabinet(4.17, revised ? 2.14 : 1.82, 1.60, .28, revised ? .58 : .72, Math.PI / 2, 'Office wall cabinets', revised ? 1.92 : 1.68);
        if (revised) closedCabinet(4.22, 2.14, 1.05, .36, .50, Math.PI / 2, 'Gaming media cabinet');
        else closedCabinet(6.20, 2.80, 1.05, .36, .50, Math.PI, 'Gaming media cabinet');
        const tableW = revised ? .60 : .65, tableD = revised ? .36 : .42;
        const table = revised ? closedCabinet(5.49, 2.13, tableW, tableD, .40, -Math.PI / 2, 'Office storage table') : closedCabinet(6.37, 1.87, tableW, tableD, .40, 0, 'Office storage table');
        box(0, .414, 0, tableW, .028, tableD, travertine, table, .012);
        const tv = revised ? group(4.04, 2.14, Math.PI / 2) : group(6.40, 2.97, Math.PI);
        tv.name = 'Office television';
        const diagonal = 1.80, screenW = diagonal * 16 / Math.hypot(16, 9), screenH = diagonal * 9 / Math.hypot(16, 9);
        box(0, 1.38, 0, screenW + .035, screenH + .035, .045, black, tv, .012).name = 'Television';
        box(0, 1.38, .027, screenW, screenH, .008, mat('#263b40', .22), tv).name = 'Office TV screen';
        rectObstacle(tv.position.x, tv.position.z, screenW + .035, .06, tv.rotation.y, 'Office television');
        fixtures.push({
            name: 'Television',
            x: tv.position.x,
            z: tv.position.z,
            w: screenW,
            d: .045,
            rotation: tv.rotation.y
        });
        linenPendant(6.10, 1.58);
    }
    function outdoorBench(x, z, w, d, rot = 0) {
        const g = group(x, z, rot);
        g.name = 'Balcony storage bench';
        box(0, .24, 0, w, .39, d, teak, g, .022);
        for(let i = 0; i < Math.round(w / .085); i++)box(-w / 2 + .04 + i * .085, .25, d / 2 + .01, .045, .33, .02, walnut, g, .006);
        box(0, .47, 0, w - .04, .14, d - .015, linen, g, .055);
        box(0, .70, -d / 2 + .035, w, .40, .08, linen, g, .05);
        for (const xx of [
            -w * .32,
            w * .32
        ])box(xx, .69, -d * .16, .34, .32, .11, sage, g, .07);
        rectObstacle(x, z, w, d, rot, 'Balcony storage bench');
        return g;
    }
    function planter(x, z, w, d, h = .52) {
        const g = group(x, z);
        g.name = 'Balcony planter';
        box(0, h / 2, 0, w, h, d, travertine, g, .025);
        box(0, h + .008, 0, w - .035, .02, d - .035, mat('#514b36'), g, .01);
        const count = Math.max(2, Math.ceil(Math.max(w, d) / .28));
        for(let i = 0; i < count; i++){
            const xx = w > d ? -w / 2 + .15 + i * (w - .3) / (count - 1) : 0, zz = d > w ? -d / 2 + .15 + i * (d - .3) / (count - 1) : 0;
            const stem = new T.Group();
            stem.position.set(xx, h - .12, zz);
            g.add(stem);
            plant(0, 0, .60 + i % 2 * .12, stem);
        }
        obstacle(x, z, w, d, 'Balcony planter', true);
        return g;
    }
    function greenPanel(x, z, w, rot = 0) {
        const g = group(x, z, rot);
        g.name = 'Planted wall panel';
        box(0, 1.90, -.025, w, 1.18, .06, walnut, g, .02);
        for(let i = 0; i < 12; i++)box(-w / 2 + (i + .5) * w / 12, 1.90, .018, .022, 1.13, .023, teak, g);
        const geo = new T.SphereGeometry(.12, 10, 6);
        const leaf = new T.InstancedMesh(geo, mat('#657f4f', .94), 72);
        leaf.castShadow = true;
        leaf.receiveShadow = true;
        const t = new T.Object3D();
        for(let i = 0; i < 72; i++){
            const col = i % 9, row = Math.floor(i / 9);
            t.position.set((col - 4) * w / 9, 1.42 + row * .137, .095 + Math.sin(i * 3.2) * .04);
            t.rotation.set(.3 * Math.sin(i), i * 2.39, Math.cos(i * .8) * .55);
            t.scale.set(.58, 1.24, .23);
            t.updateMatrix();
            leaf.setMatrixAt(i, t.matrix);
            leaf.setColorAt(i, new T.Color(i % 3 === 0 ? '#8da56d' : i % 3 === 1 ? '#537544' : '#738b55'));
        }
        g.add(leaf);
        for (const xx of [
            -w / 2 - .08,
            w / 2 + .08
        ]){
            box(xx, 1.95, .05, .045, .40, .07, black, g, .013);
            box(xx, 1.74, .064, .024, .018, .04, new T.MeshStandardMaterial({
                color: '#fff1c5',
                emissive: '#ffdc96',
                emissiveIntensity: 2
            }), g);
        }
    }
    function luxuryBalconies() {
        outdoorBench(2.37, .36, 1.60, .43, Math.PI);
        greenPanel(2.37, .585, 1.47, Math.PI);
        planter(3.36, .03, .32, 1.00, .56);
        planter(-1.05, 3.93, .95, .38, .54);
        planter(-.68, 1.61, .29, .72, .62);
        outdoorBench(14.84, .28, 1.40, .43, Math.PI / 2);
        greenPanel(14.605, .32, 1.28, Math.PI / 2);
        cylinder(14.84, .47, 1.24, .18, .045, travertine);
        cylinder(14.84, .23, 1.24, .055, .44, bronze);
        obstacle(14.84, 1.24, .36, .36, 'Balcony side table', true);
        planter(15.24, 3.43, 1.00, .38, .57);
        planter(15.55, -1.43, .40, .36, .58);
        planter(11.72, -1.30, .35, .40, .60);
    }
    function oursFurniture(v5 = false) {
        const R = (id)=>{
            const [x0, z0, x1, z1] = oursItems[id];
            return {
                x0,
                z0,
                x1,
                z1,
                x: (x0 + x1) / 2,
                z: (z0 + z1) / 2,
                w: x1 - x0,
                d: z1 - z0
            };
        };
        const quartz = travertine, oakFront = teak, paint = ivory, handle = bronze;
        const addLight = (x, y, z, range = 5)=>{
            const l = new T.PointLight('#ffe1af', 1.2, range, 2);
            l.position.set(x, y, z);
            root.add(l);
            lights.push(l);
        };
        const floorLamp = (x, z)=>{
            cylinder(x, .015, z, .16, .03, black);
            cylinder(x, .75, z, .012, 1.48, black);
            cylinder(x, 1.5, z, .2, .3, linen, furniture, .15);
            cylinder(x, 1.42, z, .12, .02, glow);
            obstacle(x, z, .34, .34, 'Floor lamp', true);
        };
        const spot = (x, z)=>{
            cylinder(x, 2.69, z, .045, .02, black, upper);
            cylinder(x, 2.678, z, .03, .006, glow, upper);
        };
        // Version 6 social space. Every position comes from the recursive search (oursV6).
        function socialV6(V) {
            const quartz = travertine, paint = ivory, handle = bronze, oakFront = teak;
            const C = (r)=>({ x: (r[0] + r[2]) / 2, z: (r[1] + r[3]) / 2, w: r[2] - r[0], d: r[3] - r[1], x0: r[0], z0: r[1], x1: r[2], z1: r[3] });
            // Lounge: TV on the solid part of the north wall, windows to the side.
            const tv = C(V.tv), media = group(tv.x, tv.z, V.tv_face === 'W' ? -Math.PI / 2 : 0);
            media.name = 'Oak media unit';
            const tw = V.tv_face === 'W' ? tv.d : tv.w, td = V.tv_face === 'W' ? tv.w : tv.d;
            box(0, .24, 0, tw, .42, td, wood, media, .015);
            for(let i = 0; i < 4; i++)box(-tw / 2 + (i + .5) * tw / 4, .25, td / 2 + .012, tw / 4 - .016, .38, .022, oakFront, media, .006);
            const diag = 1.65, sw = diag * 16 / Math.hypot(16, 9), sh = diag * 9 / Math.hypot(16, 9);
            box(0, 1.3, -td / 2 + .03, sw + .03, sh + .03, .04, black, media, .01).name = 'Television';
            box(0, 1.3, -td / 2 + .052, sw, sh, .006, mat('#263b40', .22), media);
            rectObstacle(tv.x, tv.z, tv.w, tv.d, 0, 'Oak media unit');
            const so = C(V.sofa), sofaRot = V.tv_face === 'W' ? Math.PI / 2 : Math.PI;
            wovenRug((so.x + tv.x) / 2, (so.z + tv.z) / 2 + (V.tv_face === 'W' ? 0 : .15), V.tv_face === 'W' ? 2.6 : V.sofa_w + .6, V.tv_face === 'W' ? V.sofa_w + .6 : 2.5);
            sofa(so.x, so.z, V.sofa_w, sofaRot, linen, (V.tv_face === 'W' ? so.w : so.d) / .9).name = 'Lounge sofa';
            const ct = C(V.coffee_table);
            ovalCoffee(ct.x, ct.z, Math.max(ct.w, ct.d), Math.min(ct.w, ct.d));
            linenPendant(ct.x, ct.z);
            addLight(ct.x, 2.3, ct.z);
            // Dining: 180 x 90 oak table for six, opens to 240; free floor on every side.
            const t = C(V.table), vert = t.d > t.w, tg = group(t.x, t.z, vert ? Math.PI / 2 : 0);
            tg.name = 'Extending oak table 180-240';
            const L = vert ? t.d : t.w, Dp = vert ? t.w : t.d;
            box(0, .745, 0, L, .05, Dp, wood, tg, .02);
            box(-L / 2 + .02, .745, 0, .004, .052, Dp - .02, mat('#8f7556'), tg);
            box(L / 2 - .02, .745, 0, .004, .052, Dp - .02, mat('#8f7556'), tg);
            for (const xx of [-L / 2 + .12, L / 2 - .12])for (const zz of [-Dp / 2 + .1, Dp / 2 - .1])box(xx, .36, zz, .07, .72, .07, wood, tg, .01);
            rectObstacle(t.x, t.z, t.w, t.d, 0, 'Dining table');
            fixtures.push({ name: 'Dining table', x: t.x, z: t.z, w: t.w, d: t.d, rotation: vert ? Math.PI / 2 : 0 });
            for(let i = 0; i < 3; i++){
                if (vert) { const z = t.z0 + t.d * (i + .5) / 3; chair(t.x0 - .3, z, Math.PI / 2, cream, false, 'Dining chair'); chair(t.x1 + .3, z, -Math.PI / 2, cream, false, 'Dining chair'); }
                else { const x = t.x0 + t.w * (i + .5) / 3; chair(x, t.z0 - .3, 0, cream, false, 'Dining chair'); chair(x, t.z1 + .3, Math.PI, cream, false, 'Dining chair'); }
            }
            const pl = vert ? [.05, t.d - .3] : [t.w - .3, .05];
            box(t.x, 1.62, t.z, pl[0], .035, pl[1], black, upper, .01);
            box(t.x, 1.60, t.z, Math.max(.03, pl[0] - .05), .006, Math.max(.03, pl[1] - .05), glow, upper);
            for (const k of [-1, 1])cylinder(t.x + (vert ? 0 : k * (t.w / 2 - .3)), 2.16, t.z + (vert ? k * (t.d / 2 - .3) : 0), .003, 1.08, black, upper);
            addLight(t.x, 1.5, t.z, 6);
            // Island: prep and storage only, drawers on both long sides, no water or power.
            const is = C(V.island), ivert = is.d > is.w, ig = group(is.x, is.z, ivert ? Math.PI / 2 : 0);
            ig.name = 'Prep island';
            const IL = ivert ? is.d : is.w, ID = ivert ? is.w : is.d;
            box(0, .44, 0, IL - .04, .84, ID - .04, oakFront, ig, .01);
            box(0, .05, 0, IL - .14, .1, ID - .14, black, ig);
            box(0, .9, 0, IL, .04, ID, quartz, ig, .01);
            const nd = Math.max(2, Math.round(IL / .6));
            for (const side of [-1, 1])for(let k = 0; k < nd; k++){
                const x = -IL / 2 + .02 + (k + .5) * (IL - .04) / nd;
                for(let r = 0; r < 3; r++){
                    box(x, .12 + .25 * (r + .5), side * (ID / 2 - .008), (IL - .04) / nd - .012, .238, .016, oakFront, ig, .004);
                    box(x, .12 + .25 * (r + 1) - .05, side * (ID / 2 + .006), .22, .012, .012, handle, ig);
                }
            }
            rectObstacle(is.x, is.z, is.w, is.d, 0, 'Prep island');
            for (const k of [-1, 1])spot(is.x + (ivert ? 0 : k * IL / 4), is.z + (ivert ? k * IL / 4 : 0));
            addLight(is.x, 2.3, is.z);
            // Wall run: sink, dishwasher and hob on the south wall; heating box behind a plain door.
            const run = C(V.run), front = run.z0;
            box(run.x, .47, run.z, run.w, .84, run.d, paint);
            box(run.x, .05, front + .06, run.w - .02, .1, .03, black);
            for (const [name, a, b] of V.run_layout){
                const mid = (a + b) / 2, w = b - a;
                if (name === 'hob') { for(let r = 0; r < 3; r++){ box(mid, .12 + .25 * (r + .5), front - .012, w - .012, .238, .022, paint, furniture, .006); box(mid, .12 + .25 * (r + 1) - .05, front - .03, .3, .012, .012, handle); } }
                else if (name === 'dw') { box(mid, .47, front - .012, w - .012, .72, .022, paint, furniture, .006).name = 'Dishwasher panel'; box(mid, .78, front - .03, .3, .012, .012, handle); }
                else if (name === 'sink') { box(mid, .47, front - .012, w / 2 - .01, .72, .022, paint, furniture, .006); box(mid + w / 4, .47, front - .012, w / 2 - .01, .72, .022, paint, furniture, .006); }
                else { const n = w > .65 ? 2 : 1; for(let k = 0; k < n; k++){ const x = a + w * (k + .5) / n; for(let r = 0; r < 2; r++){ box(x, .12 + .37 * (r + .5), front - .012, w / n - .012, .36, .022, paint, furniture, .006); box(x, .12 + .37 * (r + 1) - .06, front - .03, .22, .012, .012, handle); } } }
            }
            box((V.manifold[0] + V.manifold[1]) / 2, .47, front - .016, V.manifold[1] - V.manifold[0] - .012, .72, .024, mat('#e8d2a8'), furniture, .006).name = 'Heating box door';
            box(run.x, .91, run.z, run.w + .01, .04, run.d + .01, quartz, furniture, .006);
            box(run.x, 1.255, run.z1 - .012, run.w, .65, .02, quartz);
            const hob = V.run_layout.find((m)=>m[0] === 'hob'), hobX = (hob[1] + hob[2]) / 2;
            box(hobX, .937, run.z, .76, .012, .5, black, furniture, .01);
            for (const xx of [-.2, .2])for (const zz of [-.12, .12]){ const ring = mesh(new T.TorusGeometry(.07, .004, 5, 28), mat('#8a918a')); ring.rotation.x = -Math.PI / 2; ring.position.set(hobX + xx, .946, run.z + zz); }
            box(hobX, 2.17, run.z1 - .27, .9, 1.06, .54, plaster, upper, .01).name = 'Plastered hood box';
            const sk = V.run_layout.find((m)=>m[0] === 'sink');
            sink((sk[1] + sk[2]) / 2, .93, run.z, .7, .44, Math.PI);
            rectObstacle(run.x, run.z, run.w, run.d, 0, 'Kitchen wall run');
            // Return counter between the tall column and the run: landing for hob and ovens.
            const ta = C(V.tall);
            if (V.return_counter) { const rc = C(V.return_counter); box(rc.x, .47, rc.z, rc.w, .84, rc.d, paint); box(rc.x0 - .012, .47, rc.z, .022, .72, rc.d - .02, paint, furniture, .006); box(rc.x, .91, rc.z, rc.w + .01, .04, rc.d, quartz, furniture, .006); rectObstacle(rc.x, rc.z, rc.w, rc.d, 0, 'Return counter'); }
            // Tall column flush on the partition: fridge, freezer, ovens.
            box(ta.x, 1.225, ta.z, ta.w - .02, 2.45, ta.d, paint);
            let cz = ta.z0;
            for (const name of V.tall_order){
                const w = .6, mid = cz + w / 2, face = ta.x0;
                if (name === 'coffee') { box(face - .012, .45, mid, .025, .86, w - .016, paint, furniture, .004); box(face + .2, 1.25, mid, .4, .64, w - .06, mat('#d9cdb6', .8), furniture); box(face + .15, 1.1, mid, .32, .36, .38, black, furniture, .03).name = 'Built-in coffee machine'; box(face - .012, 2.05, mid, .025, .76, w - .016, paint, furniture, .004); }
                else if (name === 'ovens') { for (const y of [.95, 1.55]){ box(face - .012, y, mid, .025, .56, w - .03, black); box(face - .02, y - .03, mid, .008, .3, w - .12, mat('#3b403a', .16)); box(face - .035, y + .2, mid, .012, .012, w - .16, handle); } box(face - .012, .33, mid, .025, .5, w - .016, paint); box(face - .012, 2.15, mid, .025, .56, w - .016, paint); }
                else { box(face - .012, 1.22, mid, .025, 2.4, w - .016, paint, furniture, .004); box(face - .035, 1.15, mid + (name === 'fridge' ? -w / 2 + .06 : w / 2 - .06), .012, .5, .012, handle); }
                cz += w;
            }
            rectObstacle(ta.x, ta.z, ta.w, ta.d, 0, 'Tall kitchen column');
            fixtures.push({ name: 'Fridge', x: ta.x, z: ta.z0 + .3, w: .6, d: .6, rotation: -Math.PI / 2 });
            // Walk-in pantry: oak shelves on the long walls, coffee counter at the back.
            const pi = C(V.pantry_inner);
            if (V.pantry_shelves) { for (const r of V.pantry_shelves){ const q = C(r); for (const y of [.45, .9, 1.35, 1.8, 2.2])box(q.x, y, q.z, q.w, .025, q.d, wood, furniture, .004); box(q.x, 1.2, q.z, q.w, 2.4, .02, wood, furniture); } }
            else for (const sx of [pi.x0 + .175, pi.x1 - .175])for (const y of [.45, .9, 1.35, 1.8, 2.2])box(sx, y, (pi.z0 + .5 + pi.z1) / 2, .35, .025, pi.d - .55, wood, furniture, .004);
            if (V.coffee) {
            const cf = C(V.coffee);
            box(cf.x, .45, cf.z, cf.w, .86, cf.d, paint); box(cf.x, .9, cf.z, cf.w + .01, .04, cf.d + .01, quartz, furniture, .006);
            const m = group(cf.x - .2, cf.z); box(0, 1.1, 0, .32, .38, .36, black, m, .03); box(0, 1.02, .19, .2, .02, .05, brass, m);
            box(cf.x, 1.6, V.coffee_wall === 'S' ? cf.z1 - .15 : cf.z - cf.d / 2 + .15, cf.w - .05, .03, .3, wood, furniture, .004);
            rectObstacle(cf.x, cf.z, cf.w, cf.d, 0, 'Coffee counter');
            }
            if (V.reality && V.reality.sideboard) {
                // The former lobby is now a corner of the dining room: sideboard for plates, glasses and table linen.
                const sb = C(V.reality.sideboard);
                box(sb.x, .42, sb.z, sb.w, .8, sb.d, wood, furniture, .01).name = 'Dining sideboard';
                for(let i = 0; i < 3; i++)box(sb.x1 + .006, .44, sb.z0 + (i + .5) * sb.d / 3, .012, .66, sb.d / 3 - .02, teak, furniture, .004);
                rectObstacle(sb.x, sb.z, sb.w, sb.d, 0, 'Sideboard');
                art(sb.x0 + .02, 1.6, sb.z, .9, .7, Math.PI / 2);
            }
            if (V.reality) { const pb = C(V.reality.pipe_box); box(pb.x, 1.35, pb.z, pb.w, 2.7, pb.d, plaster, furniture).name = 'Pipe box (masca rigips), as measured'; rectObstacle(pb.x, pb.z, pb.w, pb.d, 0, 'Pipe box'); }
            addLight(pi.x, 2.3, pi.z, 3);
        }
        // "Three Doors Apart" rev. 2 (brief/lux/DESIGN.md section d). Every rectangle is [x0, z0, x1, z1].
        function luxFurniture(noPantry = false, readingChair = false) {
            const C = (r)=>({ x: (r[0] + r[2]) / 2, z: (r[1] + r[3]) / 2, w: r[2] - r[0], d: r[3] - r[1], x0: r[0], z0: r[1], x1: r[2], z1: r[3] });
            const seam = mat('#9c8466'), velvet = mat('#5d6b48', .82), sageDeep = mat('#7c8766', .8), kOak = mat('#efdcc0', .6), kFlute = mat('#dcc4a2', .58), kWhite = mat('#efece6', .72), kStone = mat('#f1ede6', .4), rubber = mat('#77736b', .95), jute = mat('#c8b48d', 1), paper = mat('#f6eedd', .95), boucle = mat('#efe8da', 1), zellige = mat('#ece6db', .3), terracotta = mat('#b8775a', .9);
            jute.map = linen.map; boucle.map = linen.map; velvet.map = linen.map;
            kOak.map = oakMap.clone(); kOak.map.repeat.set(.35, .9); kOak.map.needsUpdate = true; textures.push(kOak.map); kStone.bumpMap = travertine.map; kStone.bumpScale = .006;
            const oakF = kWhite, lightOak = wood; // cream flush joinery; light oak for touch surfaces
            // ---------- small helpers
            const rr = (x0, z0, x1, z1, r)=>{
                const s = new T.Shape(), u0 = x0, u1 = x1, v0 = -z1, v1 = -z0; r = Math.min(r, (x1 - x0) / 2, (z1 - z0) / 2);
                if (r <= .001) { s.moveTo(u0, v0); s.lineTo(u1, v0); s.lineTo(u1, v1); s.lineTo(u0, v1); s.lineTo(u0, v0); return s; }
                s.moveTo(u0 + r, v0); s.lineTo(u1 - r, v0); s.absarc(u1 - r, v0 + r, r, -Math.PI / 2, 0, false);
                s.lineTo(u1, v1 - r); s.absarc(u1 - r, v1 - r, r, 0, Math.PI / 2, false);
                s.lineTo(u0 + r, v1); s.absarc(u0 + r, v1 - r, r, Math.PI / 2, Math.PI, false);
                s.lineTo(u0, v0 + r); s.absarc(u0 + r, v0 + r, r, Math.PI, Math.PI * 1.5, false);
                return s;
            };
            const slab = (shape, y0, y1, m, parent = furniture)=>{
                const o = mesh(new T.ExtrudeGeometry(shape, { depth: y1 - y0, bevelEnabled: false, curveSegments: 24 }), m, parent);
                o.rotation.x = -Math.PI / 2; o.position.y = y0; return o;
            };
            const rbox = (r, y0, y1, m, rad = 0, parent = furniture)=>slab(rr(r[0], r[1], r[2], r[3], rad), y0, y1, m, parent);
            const block = (r, name, rad = 0)=>{ const q = C(r); rectObstacle(q.x, q.z, q.w, q.d, 0, name); };
            const fitted = (r, face, name, h = 2.4, m = oakF, rad = 0)=>{
                const q = C(r);
                if (rad) rbox(r, 0, h, m, rad).name = name; else box(q.x, h / 2, q.z, q.w, h, q.d, m, furniture, .004).name = name;
                const along = face === 'N' || face === 'S' ? q.w : q.d, n = Math.max(1, Math.round(along / .55));
                for(let i = 1; i < n; i++){
                    const t = -along / 2 + along * i / n;
                    if (face === 'N') box(q.x + t, h / 2, q.z0 - .002, .006, h - .06, .006, seam);
                    if (face === 'S') box(q.x + t, h / 2, q.z1 + .002, .006, h - .06, .006, seam);
                    if (face === 'W') box(q.x0 - .002, h / 2, q.z + t, .006, h - .06, .006, seam);
                    if (face === 'E') box(q.x1 + .002, h / 2, q.z + t, .006, h - .06, .006, seam);
                }
                if (h > .3 && h < 2.6) { const k = box(q.x, h + (2.7 - h) / 2, q.z, q.w, 2.7 - h, q.d, plaster, upper); k.name = 'Bulkhead'; }
                box(q.x, .05, q.z, q.w - .02, .02, q.d - .02, glow, furniture);
                block(r, name);
            };
            const archHead = (ax, p, a, b, spring, top, t, m = plaster, parent = upper)=>{
                const R = (b - a) / 2, s = new T.Shape();
                s.moveTo(-R, spring); s.lineTo(-R, top); s.lineTo(R, top); s.lineTo(R, spring); s.absarc(0, spring, R, 0, Math.PI, false);
                const o = mesh(new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 32 }), m, parent);
                if (ax === 'x') o.position.set((a + b) / 2, 0, p - t / 2); else { o.rotation.y = -Math.PI / 2; o.position.set(p + t / 2, 0, (a + b) / 2); }
                return o;
            };
            // a cabinet on a wall facing west with an arched open niche in its front
            const nicheW = (r, nz0, nz1, depth, bottom, spring, h, m, inner, name)=>{
                const q = C(r), back = q.x0 + depth;
                box(q.x, bottom / 2, q.z, q.w, bottom, q.d, m, furniture, .004).name = name;
                box((back + q.x1) / 2, (bottom + h) / 2, q.z, q.x1 - back, h - bottom, q.d, m, furniture);
                box(back - .006, (bottom + h) / 2, (nz0 + nz1) / 2, .012, h - bottom, nz1 - nz0, inner, furniture);
                box((q.x0 + back) / 2, (bottom + h) / 2, (q.z0 + nz0) / 2, depth, h - bottom, nz0 - q.z0, m, furniture);
                box((q.x0 + back) / 2, (bottom + h) / 2, (nz1 + q.z1) / 2, depth, h - bottom, q.z1 - nz1, m, furniture);
                archHead('z', q.x0 + depth / 2, nz0, nz1, spring, h, depth, m, furniture);
                box(back - .02, spring + (nz1 - nz0) / 2 - .05, (nz0 + nz1) / 2, .02, .012, (nz1 - nz0) * .5, glow, furniture);
                box(q.x, h + (2.7 - h) / 2, q.z, q.w, 2.7 - h, q.d, plaster, upper);
                block(r, name);
            };
            // 160 x 100 desk with dual monitors; face = the way the user looks
            const bigDesk = (r, face, name)=>{
                const q = C(r), rot = { N: 0, S: Math.PI, W: Math.PI / 2, E: -Math.PI / 2 }[face];
                const w = face === 'N' || face === 'S' ? q.w : q.d, d = face === 'N' || face === 'S' ? q.d : q.w;
                const g = group(q.x, q.z, rot);
                box(0, .725, 0, w, .03, d, lightOak, g, .012);
                for (const xx of [-w / 2 + .06, w / 2 - .06]) { box(xx, .36, 0, .05, .7, d - .16, black, g, .01); }
                for (const xx of [-.29, .29]){
                    const m = box(xx, 1.08, -d / 2 + .2, .6, .36, .025, black, g, .01); m.rotation.y = xx < 0 ? .12 : -.12;
                    box(xx, 1.08, -d / 2 + .214, .57, .33, .004, mat('#5f7177', .3), g).rotation.y = xx < 0 ? .12 : -.12;
                    box(xx, .85, -d / 2 + .19, .04, .22, .03, black, g);
                }
                box(0, .743, -d / 2 + .19, .3, .01, .18, black, g);
                box(0, .747, .02, .44, .015, .14, mat('#d5d0c4'), g, .006); box(.33, .747, .04, .07, .02, .11, mat('#d5d0c4'), g, .02);
                box(-.5, .76, -.05, .3, .04, .22, mat('#33443a'), g, .01);
                cylinder(.58, .79, -.1, .045, .1, white, g);
                obstacle(q.x, q.z, q.w, q.d, name, true);
            };
            const roundTable = (x, z, r, h, m)=>{ cylinder(x, h - .025, z, r, .05, m); cylinder(x, (h - .05) / 2, z, r * .45, h - .05, m, furniture, r * .35); obstacle(x, z, 2 * r, 2 * r, 'Table', true); };
            const oliveTree = (x, z, h = 1.8, parent = furniture)=>{
                cylinder(x, .22, z, .25, .44, terracotta, parent, .22);
                cylinder(x, .45, z, .23, .02, mat('#584b35'), parent);
                cylinder(x, .45 + (h - .45) * .4, z, .03, (h - .45) * .8, mat('#6b5a46'), parent, .02);
                for (let i = 0; i < 7; i++){ const a = i * 2.1; sphere(x + Math.cos(a) * .16, h - .35 + (i % 3) * .12, z + Math.sin(a) * .16, .2, mat(i % 2 ? '#8b9775' : '#a3ad8e', .95), parent, 1.2, .7, 1.2); }
                if (parent === furniture) obstacle(x, z, .5, .5, 'Olive tree', true);
            };
            const sconce = (x, y, z, face)=>{
                const dx = face === 'E' ? .04 : face === 'W' ? -.04 : 0, dz = face === 'S' ? .04 : face === 'N' ? -.04 : 0;
                box(x, y, z, Math.abs(dx) ? .03 : .12, .2, Math.abs(dz) ? .03 : .12, brass, upper, .01);
                sphere(x + dx * 2, y + .06, z + dz * 2, .07, glow, upper);
            };
            const globe = (x, z, bottom)=>{ cylinder(x, (bottom + .3 + 2.7) / 2, z, .004, 2.7 - bottom - .3, black, upper); sphere(x, bottom + .15, z, .15, glass, upper); sphere(x, bottom + .15, z, .045, glow, upper); };
            const wallPiece = (r, name = 'Wall')=>{ const q = C(r); wallPart(q.x, q.z, q.w, q.d, 0, 2.7, name); };

            // ================= walls (interior, rev. 2)
            for (const r of [[3.85, 1.0, 3.98, 3.04], [3.98, 3.04, 4.60, 3.16], [5.45, 3.04, 6.06, 3.16], [6.06, 3.04, 8.0, 3.16], [6.06, 3.16, 6.18, 5.70],
                [6.06, 5.60, 6.90, 5.70], [7.65, 5.60, 8.0, 5.70], [6.45, 5.70, 6.70, 6.80], [8.0, 5.575, 8.25, 5.72], [8.0, 6.62, 8.25, 7.75], [6.85, 9.90, 7.75, 10.12],
                [8.25, 2.40, 9.20, 2.50], [9.95, 2.40, 10.25, 2.50], [10.10, 0.0, 10.25, 2.70], [10.10, 3.50, 10.25, 3.75], [10.10, 3.60, 14.20, 3.75],
                [10.10, 3.75, 10.25, 5.15], [10.10, 5.95, 10.25, 8.0], ...(noPantry ? [] : [[3.40, 9.20, 3.50, 9.90]]), ...(noPantry ? [] : [[5.0, 8.18, 5.10, 9.90]]), [6.45, 9.27, 6.70, 9.90],
                [7.75, 3.70, 8.0, 5.60], [0.0, 1.0, 0.25, 1.45], [0.0, 7.5, 0.25, 8.0], [13.95, 7.6, 14.2, 8.0], [4.13, 7.75, 5.0, 8.18], [4.0, 7.75, 4.13, 8.18]])wallPiece(r);
            // lintels over plain doors (leaves left off so the walk stays free)
            for (const [ax, p, a, b, t] of [['x', 3.10, 4.60, 5.45, .12], ['x', 5.65, 6.90, 7.65, .10], ['z', 10.175, 2.70, 3.50, .15], ['x', 2.45, 9.20, 9.95, .10], ...(noPantry ? [] : [['z', 3.45, 8.60, 9.20, .10]])]){
                const mid = (a + b) / 2, w = b - a;
                box(ax === 'x' ? mid : p, 2.55, ax === 'x' ? p : mid, ax === 'x' ? w : t, .3, ax === 'x' ? t : w, plaster, upper);
            }
            // arches: night door D4 and the bedroom door D5 (the hall portal is gone: the hall opens straight into the clearing)
            archHead('z', 8.125, 5.72, 6.62, 2.1, 2.7, .25);
            archHead('z', 10.175, 5.15, 5.95, 2.1, 2.7, .15);

            // ================= kitchen D (pass 2): light-oak cooking wall, fridge column closing it, one cream block round the pipe box, racetrack island on X 2.05
            if (noPantry) {
                const run = C([0, 9.2, 3.4, 9.9]), front = run.z0; // the counter ends against the freezer column, which closes the run (designers' rule: tall units stop at the counter line)
                box(run.x, .49, run.z, run.w, .78, run.d, kWhite); box(run.x, .05, front + .06, run.w - .02, .1, .03, glow);
                // the run's fronts are click-to-open units (below)
                box(run.x, .9, run.z, run.w + .01, .04, run.d + .01, kStone, furniture, .006);
                box(run.x, 1.17, run.z1 - .012, run.w, .5, .02, kStone);
                box(1.7, 1.445, 9.825, 2.8, .03, .15, kStone, furniture, .006).name = 'Stone ledge';
                box(.70, .927, run.z, .78, .012, .5, black, furniture, .01).name = 'Hob 80 (flex induction)';
                for (const xx of [-.22, 0, .22])for (const zz of [-.12, .12]){ const ring = mesh(new T.TorusGeometry(.07, .004, 5, 28), mat('#8a918a')); ring.rotation.x = -Math.PI / 2; ring.position.set(.70 + xx * .85, .936, run.z + zz); }
                rbox([.20, 9.40, 1.20, 9.90], 1.55, 2.7, plaster, .06, upper).name = 'Hood box, limewash';
                box(.70, 1.555, 9.65, .9, .01, .42, glow, upper);
                sink(2.25, .92, run.z, .7, .44, Math.PI);
                rectObstacle(run.x, run.z, run.w, run.d, 0, 'Cooking wall');
                // the block [4.00-5.10, 7.40-9.90]: dresser N, ovens + larder W, shoes + brooms E (hall)
                fitted([4.0, 7.40, 5.10, 7.75], 'N', 'Dresser (glasses, table linen)');
                fitted([4.0, 8.20, 4.60, 8.80], 'W', 'Fridge 300 L (integrated)');
                fitted([4.0, 8.80, 4.60, 9.20], 'W', 'Larder pull-out 40');
                fitted([3.4, 9.20, 4.0, 9.90], 'N', 'Freezer 210 L (integrated), closes the run');
                fitted([4.60, 8.20, 5.10, 9.20], 'E', 'Shoe cabinet (hall side)');
                fitted([4.0, 9.20, 5.10, 9.90], 'E', 'Broom cupboard 70x110 (hall side)');
                box(4.55, 1.35, 7.975, 1.1, 2.7, .45, oakF).name = 'Block cladding round the pipe box';
                addLight(1.7, 2.2, 9.3, 5);
                // island 215x95 racetrack, semicircle ends R47.5, on the table axis X 2.05 (owner's pick between 200x90 and 230x100)
                rbox([1.015, 7.24, 3.085, 8.11], .1, .88, kOak, .435).name = 'Island 215x95, fluted light oak';
                rbox([1.035, 7.26, 3.065, 8.09], 0, .1, mat('#5a4c3d', .8), .415);
                rbox([.975, 7.20, 3.125, 8.15], .88, .92, kStone, .475).name = 'Island top, kStone';
                { const r = .435, cx0 = 1.45, cx1 = 2.65, cz = 7.675;
                  // the straight fluted faces (X 1.45-2.65) are the island's door and drawer fronts: built by the units below
                  for (let a = .1; a < Math.PI; a += .1) { cylinder(cx1 + Math.sin(a) * r, .49, cz - Math.cos(a) * r, .011, .76, kFlute); cylinder(cx0 - Math.sin(a) * r, .49, cz - Math.cos(a) * r, .011, .76, kFlute); } }
                rbox([1.055, 7.28, 3.045, 8.07], .02, .03, glow, .395);
                obstacle(2.05, 7.675, 2.15, .95, 'Island', true);
                for (const x of [1.45, 2.05, 2.65]) globe(x, 7.675, 1.70);
                addLight(2.05, 1.9, 7.675, 4);
                cylinder(2.05, .96, 7.675, .16, .08, clay, furniture, .1).name = 'Bowl';
                // the coffee wall's south cupboard is an open bookshelf now (books first; the 10-20 board games live in the dresser)
                { const x = 5.505; box(x - .002, 1.2, 5.225, .008, 2.34, .74, lightOak, furniture).name = 'Open bookshelf (oak-lined)';
                  for (const y of [.03, .45, .9, 1.35, 1.8, 2.25]) box(x - .03, y, 5.225, .06, .025, .74, lightOak, furniture);
                  const pal = [sage, clay, cream, mat('#a1866b'), black, mat('#c9b48e'), linen];
                  for (const [k, y] of [[0, .45], [1, .9], [2, 1.35], [3, 1.8], [4, .03]]) { let z = 4.88; for (let i = 0; z < 5.57 - (k === 2 ? .2 : 0); i++) { const t = .025 + ((i * 7 + k) % 4) * .006, h = .2 + ((i * 5 + k) % 3) * .03; box(x - .04, y + .0125 + h / 2, z + t / 2, .1, h, t, pal[(i * 3 + k) % pal.length], furniture); z += t + .003; } } }
                // washer (below) and dryer (above) inside the gallery's laundry column, seen when its doors open
                for (const [y, n] of [[.46, 'Washing machine'], [1.34, 'Dryer']]) { box(8.902, y, 2.875, .006, .82, .58, white, furniture).name = n; const d = mesh(new T.CircleGeometry(.16, 32), glass); d.rotation.y = Math.PI / 2; d.position.set(8.907, y + .03, 2.875); const ring = mesh(new T.RingGeometry(.16, .19, 32), mat('#c9c9c4', .3, .5)); ring.rotation.y = Math.PI / 2; ring.position.set(8.906, y + .03, 2.875); }
                // ---------- click-to-open kitchen units. Runtime (hover, click, animation, labels): lib/kitchen-units.js. Label text: lib/kitchen-labels.js.
                // One spec per moving front. rect = [x0, z0, x1, z1] of the cabinet behind that front (its width along the face and its depth);
                // face = the side the front looks out of (N: plane z0, S: z1, W: x0, E: x1); hinge L/R as seen standing in front of it, B = drops down.
                // Fronts that share an id are one item: they open together and show one label.
                {
                    const dark = mat('#4b4238', .9), carcass = mat('#efe9df', .85), steel = mat('#dfe6e6', .4), pal = [mat('#c9b48e'), mat('#8f9b7a'), mat('#b8775a'), mat('#e6dccb'), mat('#6d6252'), mat('#d8c7a0'), mat('#9aa7a8'), white];
                    const B0 = .11, B1 = .87, T1 = 2.40; // base run fronts, top of the tall fronts
                    const W = 'W', E = 'E', N = 'N', S = 'S';
                    // island: the straight fluted faces (planes, flute grid). Fronts with flute:true carry the flutes on their part of
                    // the grid; any grid flute no front covers is built fixed. Change these when the island size changes.
                    const ISLAND = { N: 7.24, S: 8.11, x0: 1.45, x1: 2.65, step: .05, y0: .11, y1: .87 };
                    const drawers3 = (id, a, b, ys, extra)=>ys.map(([y0, y1], i)=>({ id: Array.isArray(id) ? id[i] : id, rect: [a, 9.2, b, 9.9], face: N, y0, y1, kind: 'drawer', m: 'kWhite', handle: 'bar', ...extra[i] }));
                    const rows3 = [[B1 - .15, B1], [B0 + .305, B1 - .15], [B0, B0 + .305]]; // 15 / 30.5 / 30.5: pots need ~25 cm inside
                    const units = [
                        // cooking wall, fronts at Z 9.2 (oil pull-out | hob 80 | prep 75 | sink 80 | dishwasher 60 | trays 15)
                        { id: 'oil', rect: [0, 9.2, .30, 9.9], face: N, y0: B0, y1: B1, kind: 'pullout', m: 'kWhite', out: .45, fill: 'larder', shelves: [.15, .5] },
                        { id: 'hob-towels', rect: [.30, 9.2, .40, 9.9], face: N, y0: B0, y1: B1, kind: 'pullout', m: 'kWhite', out: .45, fill: 'trays' },
                        { id: 'oven-trays', rect: [.40, 9.2, 1.00, 9.9], face: N, y0: B0, y1: .25, kind: 'drawer', m: 'kWhite', handle: 'bar', out: .45, fill: 4, seed: 2 },
                        { id: 'oven', rect: [.40, 9.2, 1.00, 9.9], face: N, y0: .25, y1: B1, kind: 'appliance', m: 'black', glow: true },
                        { id: 'hob-boards', rect: [1.00, 9.2, 1.10, 9.9], face: N, y0: B0, y1: B1, kind: 'pullout', m: 'kWhite', out: .45, fill: 'trays' },
                        ...drawers3(['prep-top', 'prep-pans', 'prep-pots'], 1.10, 1.85, rows3, [{ out: .42, fill: 7, seed: 3 }, { out: .40, fill: 3, seed: 2 }, { out: .40, fill: 3, seed: 4 }]),
                        { id: 'sink', rect: [1.85, 9.2, 2.65, 9.9], face: N, y0: B0, y1: B1, kind: 'door', hinge: 'R', m: 'kWhite', fill: 'bins' },
                        { id: 'dw', rect: [2.65, 9.2, 3.25, 9.9], face: N, y0: B0, y1: B1, kind: 'door', hinge: 'B', m: 'kWhite', fill: 'racks' },
                        { id: 'trays', rect: [3.25, 9.2, 3.40, 9.9], face: N, y0: B0, y1: B1, kind: 'pullout', m: 'kWhite', out: .45, fill: 'trays' },
                        // freezer column closing the run (faces the island; hinged on its west edge so the door opens into the aisle, clear of the block)
                        { id: 'freezer', rect: [3.4, 9.2, 4.0, 9.9], face: N, y0: .10, y1: 1.88, kind: 'door', hinge: 'R', handle: 'v', fill: 'fridge', shelves: [.35, .6, .85, 1.1, 1.35, 1.6] },
                        { id: 'freezer-top', rect: [3.4, 9.2, 4.0, 9.9], face: N, y0: 1.88, y1: T1, kind: 'door', hinge: 'T', shelves: [2.1] },
                        { id: 'ledge', rect: [.30, 9.72, 3.10, 9.9], face: N, y0: 1.43, y1: 1.62, kind: 'appliance', ghost: true },
                        // fridge-freezer column [3.40, 9.20, 4.00, 9.90]: freezer drawers, fridge door hinged east, top cupboard lifts up
                        // oven column [4.00, 8.20, 4.60, 8.80], faces west
                        // tall larder pull-out [4.00, 8.80, 4.60, 9.20], faces west
                        // dresser [4.00, 7.40, 5.10, 7.75], faces north
                        // tall wall facing the kitchen (X 4.00): fridge | freezer (French pair) | larder pull-out 50
                        { id: 'fridge', rect: [4.0, 8.2, 4.6, 8.8], face: W, y0: .10, y1: 1.88, kind: 'door', hinge: 'L', handle: 'v', fill: 'fridge', shelves: [.45, .8, 1.15, 1.5] },
                        { id: 'fridge-top', rect: [4.0, 8.2, 4.6, 8.8], face: W, y0: 1.88, y1: T1, kind: 'door', hinge: 'T', shelves: [2.1] },
                        { id: 'larder', rect: [4.0, 8.8, 4.6, 9.2], face: W, y0: .03, y1: T1, kind: 'pullout', out: .50, fill: 'pantry', shelves: [.25, .65, 1.05, 1.45, 1.85] },
                        { id: 'broom', rect: [4.0, 9.2, 5.10, 9.9], face: E, y0: .03, y1: 2.37, kind: 'door', hinge: 'L', shelves: [1.95], seed: 2 },
                        { id: 'dresser-up', rect: [4.0, 7.40, 4.55, 7.75], face: N, y0: 1.21, y1: 2.37, kind: 'door', hinge: 'R', shelves: [1.4, 1.8, 2.15], seed: 1 },
                        { id: 'dresser-up', rect: [4.55, 7.40, 5.10, 7.75], face: N, y0: 1.21, y1: 2.37, kind: 'door', hinge: 'L', shelves: [1.4, 1.8, 2.15], seed: 4 },
                        { id: 'dresser-books', rect: [4.0, 7.40, 4.55, 7.75], face: N, y0: .86, y1: 1.19, kind: 'door', hinge: 'R', shelves: [.88], seed: 2 },
                        { id: 'dresser-books', rect: [4.55, 7.40, 5.10, 7.75], face: N, y0: .86, y1: 1.19, kind: 'door', hinge: 'L', shelves: [.88], seed: 6 },
                        { id: 'dresser-linen', rect: [4.0, 7.40, 5.10, 7.75], face: N, y0: .45, y1: .85, kind: 'drawer', out: .28, fill: 6, seed: 3 },
                        { id: 'dresser-wine', rect: [4.0, 7.40, 5.10, 7.75], face: N, y0: .10, y1: .44, kind: 'drawer', out: .28, fill: 6, seed: 4 },
                        // hall side of the block (faces east, X 5.10)
                        { id: 'shoes', rect: [4.60, 8.2, 5.10, 8.7], face: E, y0: .03, y1: 2.37, kind: 'door', hinge: 'R', shelves: [.3, .62, .94, 1.26, 1.58], seed: 3 },
                        { id: 'shoes', rect: [4.60, 8.7, 5.10, 9.2], face: E, y0: .03, y1: 2.37, kind: 'door', hinge: 'L', shelves: [.3, .62, .94, 1.26, 1.58], seed: 0 },
                        // island, kitchen side (faces south): 2 stacks 60 wide round X 1.75 and 2.35, shallow drawer over deep drawer
                        ...[[1.45, 2.05, 'island-1', 2, 'veg'], [2.05, 2.65, 'island-2', 4, 1]].flatMap(([a, b, id, sT, sB])=>[
                            { id: id + '-top', rect: [a, ISLAND.N, b, ISLAND.S], face: S, y0: .61, y1: ISLAND.y1, kind: 'drawer', m: 'kOak', flute: true, out: .30, fill: 4, seed: sT },
                            { id: id + '-low', rect: [a, ISLAND.N, b, ISLAND.S], face: S, y0: ISLAND.y0, y1: .60, kind: 'drawer', m: 'kOak', flute: true, out: .45, fill: sB === 'veg' ? 'veg' : 4, seed: +sB || 0 }]),
                        // island, table side (faces north): two doors 60 wide, 2 shelves each
                        { id: 'island-n1', rect: [1.45, ISLAND.N, 2.05, ISLAND.S], face: N, y0: ISLAND.y0, y1: ISLAND.y1, kind: 'door', hinge: 'R', m: 'kOak', flute: true, shelves: [.3, .55], seed: 2 },
                        { id: 'island-n2', rect: [2.05, ISLAND.N, 2.65, ISLAND.S], face: N, y0: ISLAND.y0, y1: ISLAND.y1, kind: 'door', hinge: 'L', m: 'kOak', flute: true, shelves: [.3, .55], seed: 5 },
                        // coffee wall [5.51, 3.20, 6.06, 5.60], faces west: cups | niche with two drawers under it | games
                        { id: 'cups', rect: [5.51, 3.20, 6.06, 3.575], face: W, y0: .03, y1: 2.37, kind: 'door', hinge: 'L', shelves: [.45, .9, 1.35, 1.8], seed: 1 },
                        { id: 'cups', rect: [5.51, 3.575, 6.06, 3.95], face: W, y0: .03, y1: 2.37, kind: 'door', hinge: 'R', shelves: [.45, .9, 1.35, 1.8], seed: 3 },
                        { id: 'coffee-grounds', rect: [5.51, 3.95, 6.06, 4.85], face: W, y0: .52, y1: .88, kind: 'drawer', out: .35, fill: 3, seed: 4 },
                        { id: 'coffee-low', rect: [5.51, 3.95, 6.06, 4.85], face: W, y0: .06, y1: .50, kind: 'drawer', out: .40, fill: 5, seed: 1 },
                        { id: 'coffee', rect: [5.56, 3.98, 5.98, 4.72], face: W, y0: .94, y1: 1.50, kind: 'appliance', ghost: true },
                        // ap. 7 gallery (faces east, X 8.90): washer + dryer stacked behind doors, linen cupboard next to it
                        ...(readingChair ? [{ id: 'trundle', rect: [7.10, .25, 7.95, 2.15], face: W, y0: .03, y1: .19, kind: 'drawer', out: .85, fill: 0, seed: 0 }] : []),
                        { id: 'laundry', rect: [8.25, 2.55, 8.90, 3.20], face: E, y0: .03, y1: 2.37, kind: 'door', hinge: 'L', shelves: [2.05], seed: 1 },
                        { id: 'linen', rect: [8.25, 3.20, 8.90, 3.85], face: E, y0: .03, y1: 2.37, kind: 'door', hinge: 'R', shelves: [.45, .9, 1.35, 1.8], seed: 3 },
                    ];
                    const M = { sage, sageDeep, kOak, kWhite, oakF, black }, ROT = { N: Math.PI, S: 0, W: -Math.PI / 2, E: Math.PI / 2 }, SGN = { N: -1, S: 1, W: 1, E: -1 };
                    const text = new Map(KITCHEN_LABELS.map((l)=>[l.id, l])), byId = new Map(), flutesTaken = new Set();
                    const ghostMat = new T.MeshBasicMaterial({ visible: false });
                    const hitBox = (x, y, z, w, h, d, parent)=>{ const o = new T.Mesh(new T.BoxGeometry(w, h, d), ghostMat); o.position.set(x, y, z); o.visible = false; parent.add(o); return o; };
                    // simple contents; local frame: x along the face (to the viewer's right), y up, +z out of the cabinet
                    const fill = (g, x0, x1, z0, z1, y, n, seed = 0)=>{ const cols = Math.max(1, Math.round((x1 - x0) / .14)), rows = Math.max(1, Math.round((z1 - z0) / .14)); let k = 0;
                        for (let i = 0; i < cols && k < n; i++) for (let j = 0; j < rows && k < n; j++, k++){ const x = x0 + (i + .5) * (x1 - x0) / cols, z = z0 + (j + .5) * (z1 - z0) / rows, m = pal[(k + seed) % pal.length];
                            if ((k + seed) % 3 === 0) cylinder(x, y + .05, z, .045, .1, m, g); else box(x, y + .04, z, (x1 - x0) / cols * .8, .08, (z1 - z0) / rows * .75, m, g, .01); } };
                    const shelfItems = (g, w, y, seed, z = .04)=>{ for (let i = 0; i < Math.floor((w - .06) / .1); i++) { const m = pal[(i + seed + Math.round(y * 10)) % pal.length], x = -w / 2 + .08 + i * .1; if (i % 2) cylinder(x, y + .07, z, .035, .12, m, g); else box(x, y + .06, z, .07, .11, .05, m, g, .005); } };
                    for (const u of units){
                        const [x0, z0, x1, z1] = u.rect, ns = u.face === N || u.face === S, a0 = ns ? x0 : z0, a1 = ns ? x1 : z1, w = a1 - a0, ca = (a0 + a1) / 2;
                        const depth = ns ? z1 - z0 : x1 - x0, plane = { N: z0, S: z1, W: x0, E: x1 }[u.face], y0 = u.y0, y1 = u.y1, h = y1 - y0, yc = (y0 + y1) / 2;
                        if ('NSEW'.includes(u.hinge)) u.hinge = { N: 'E', S: 'W', W: 'N', E: 'S' }[u.face] === u.hinge ? 'L' : 'R'; // compass hinge -> as seen from the front
                        const m = M[u.m || 'oakF'], kind = u.kind, flap = u.hinge === 'B', lift = u.hinge === 'T', out = u.out || 0;
                        const frame = new T.Group(); frame.position.set(ns ? ca : plane, 0, ns ? plane : ca); frame.rotation.y = ROT[u.face]; furniture.add(frame);
                        const node = new T.Group(), inner = new T.Group(); frame.add(node); node.add(inner); // node moves; inner holds the front in frame coordinates
                        if (kind === 'door' && !flap && !lift) { const s = u.hinge === 'L' ? -1 : 1; node.position.x = s * w / 2; inner.position.x = -s * w / 2; }
                        if (flap) { node.position.y = y0; inner.position.y = -y0; }
                        if (lift) { node.position.y = y1; inner.position.y = -y1; }
                        const still = new T.Group(), moving = new T.Group(); still.visible = moving.visible = false; frame.add(still); inner.add(moving);
                        let hit, cap, hl;
                        if (u.ghost) { hit = cap = hitBox(0, yc, -depth / 2, w, h, depth, frame); hl = [0, yc, -depth / 2, w + .02, h + .02, depth + .02]; } // label-only target round an object
                        else {
                            const panel = box(0, yc, u.flute ? -.001 : .012, w - .012, h - .012, u.flute ? .01 : .022, M[u.m] || (kind === 'appliance' ? black : m), inner, u.flute ? 0 : .006); hit = panel;
                            cap = hitBox(0, y1 - .005, -.1, w - .012, .01, .2, frame);
                            hl = [0, yc, .012, w - .004, h - .004, u.flute ? .04 : .03];
                            if (u.handle === 'bar') box(0, y1 - .04, .026, .22, .012, .01, brass, inner);
                            if (u.handle === 'v') box((u.hinge === 'L' ? 1 : -1) * (w / 2 - .05), Math.min(y1 - .3, 1.3), .03, .02, .5, .02, brass, inner);
                            if (u.glow) box(0, y1 - .06, .025, w - .1, .03, .01, glow, inner);
                            if (u.flute) for (let k = 0, nk = Math.round((ISLAND.x1 - ISLAND.x0) / ISLAND.step); k <= nk; k++){ const wx = ISLAND.x0 + k * ISLAND.step, lx = SGN[u.face] * (wx - ca), key = u.face + k + ':' + y0; if (Math.abs(lx) > w / 2 + .001 || flutesTaken.has(key)) continue; flutesTaken.add(key); flutesTaken.add(u.face + k); cylinder(lx, yc, .005, .011, h - .01, kFlute, inner); }
                            if (kind !== 'appliance') box(0, yc, .002, w - .01, h - .01, .004, dark, still); // the dark opening behind the front
                        }
                        // contents
                        if (kind === 'drawer' || kind === 'pullout') {
                            const bw = w - .04, body = kind === 'pullout' ? h - .04 : h * .7, by = y0 + .02 + body / 2 - .0075;
                            box(0, y0 + .02, -out / 2, bw, .015, out, carcass, moving);
                            for (const s of [-1, 1]) box(s * (bw / 2 - .006), by, -out / 2, .012, body, out, carcass, moving);
                            box(0, by, -out + .006, bw, body, .012, carcass, moving);
                            if (u.fill === 'veg') for (const [dx, c] of [[-.1, mat('#c9a06a')], [.1, mat('#d8c7a0')]]) { cylinder(dx, y0 + .1, -out / 2, .09, .12, mat('#a88a5c', .95), moving); for (let i = 0; i < 4; i++) sphere(dx + (i % 2 - .5) * .06, y0 + .18, -out / 2 + (i > 1 ? .03 : -.03), .035, c, moving); }
                            else if (u.fill === 'trays') for (let i = 0; i < 4; i++) box(-bw / 2 + .025 + i * .028, y0 + .3, -out / 2, .006, .5, out - .06, pal[(i + 6) % pal.length], moving);
                            else if (u.fill === 'pantry') {
                                // an example of a real larder, bottom to top: tins + flour | rice, lentils | pasta | breakfast | oils, vinegar, spare coffee
                                const tin = mat('#b9bdbe', .35, .7), paperW = mat('#f2eee6', .95), kraft = mat('#c8a77a', .95), rice = mat('#efe9dc', .8), lentil = mat('#b5763f', .8), pasta = mat('#e8c77c', .7), oats = mat('#d9c39a', .9), honey = mat('#c98a2b', .3), oilG = mat('#9a9b45', .25), vin = mat('#7a2e2a', .25), cereal = [mat('#c4553d', .8), mat('#d8b24a', .8)];
                                const zs = [-.08, -.2, -.32, -.44], xs = [-.09, .09];
                                for (const y of u.shelves) box(0, y, -out / 2, bw, .015, out - .02, carcass, moving);
                                const jar = (x, y, z, h, c)=>{ cylinder(x, y + h / 2 + .01, z, .045, h, glass, moving); cylinder(x, y + h * .42 + .01, z, .04, h * .82, c, moving); cylinder(x, y + h + .015, z, .046, .015, lightOak, moving); };
                                // shelf 1 (0.25): tins, flour and sugar bags
                                for (const z of zs) cylinder(xs[0], .25 + .065, z, .04, .11, tin, moving);
                                box(xs[1], .25 + .11, -.12, .1, .2, .08, paperW, moving); box(xs[1], .25 + .11, -.24, .1, .2, .08, kraft, moving); for (const z of [-.36, -.44]) cylinder(xs[1], .25 + .065, z, .04, .11, tin, moving);
                                // shelf 2 (0.65): rice, lentils, chickpeas in jars
                                zs.forEach((z, i)=>{ jar(xs[0], .65, z, .2, i % 2 ? lentil : rice); jar(xs[1], .65, z, .2, i % 2 ? rice : lentil); });
                                // shelf 3 (1.05): pasta in tall jars
                                zs.forEach((z)=>{ jar(xs[0], 1.05, z, .27, pasta); jar(xs[1], 1.05, z, .27, pasta); });
                                // shelf 4 (1.45): breakfast: cereal boxes, oats, honey
                                box(xs[0], 1.45 + .14, -.1, .07, .26, .18, cereal[0], moving); box(xs[0], 1.45 + .14, -.3, .07, .26, .18, cereal[1], moving);
                                jar(xs[1], 1.45, -.1, .2, oats); jar(xs[1], 1.45, -.25, .2, oats); cylinder(xs[1], 1.45 + .06, -.4, .035, .1, honey, moving);
                                // shelf 5 (1.85): oil and vinegar bottles, a spare bag of coffee beans
                                for (const [z, c] of [[-.08, oilG], [-.18, oilG], [-.28, vin]]) { cylinder(xs[0], 1.85 + .14, z, .03, .26, c, moving); cylinder(xs[0], 1.85 + .3, z, .012, .06, black, moving); }
                                box(xs[1], 1.85 + .11, -.15, .09, .2, .07, mat('#3b2f27', .9), moving); box(xs[1], 1.85 + .11, -.3, .09, .2, .07, kraft, moving);
                            }
                            else if (u.fill === 'larder') for (const y of u.shelves) { box(0, y, -out / 2, bw, .015, out - .02, carcass, moving); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) cylinder(-.08 + j * .16, y + .08, -out + .07 + i * .12, .045, .14, pal[(i + j + Math.round(y * 5)) % pal.length], moving); }
                            else if (typeof u.fill === 'number') fill(moving, -bw / 2 + .04, bw / 2 - .04, -out + .04, -.05, y0 + .03, u.fill, u.seed);
                        } else if (u.fill === 'bins') {
                            box(0, .38, .2, w - .1, .012, .4, carcass, still);
                            for (const [i, c] of [[-1, mat('#7d8a6a')], [0, mat('#c9b48e')], [1, mat('#6b6d6e')]]) box(i * .24, .2, .2, .2, .2, .3, c, still, .02);
                        } else if (u.fill === 'racks') {
                            for (const y of [.3, .55]) { box(0, y, .25, w - .04, .012, .48, steel, still); for (let i = 0; i < 7; i++) box(-w / 2 + .05 + i * .083, y + .07, .25, .01, .13, .4, white, still); }
                        } else if (u.fill === 'fridge') {
                            for (const y of u.shelves) { box(0, y, .05, w - .04, .01, .1, glass, still); fill(still, -w / 2 + .05, w / 2 - .05, .02, .1, y, 4, Math.round(y * 7)); }
                            box(0, (y0 + y1) / 2, .002, w - .01, h - .01, .004, steel, still);
                            for (const y of [1.1, 1.5, 1.9]) box(0, y, -.04, w - .1, .1, .05, glass, moving); // door bins on the inside of the door
                        } else if (u.shelves) for (const y of u.shelves) { box(0, y, .035, w - .03, .015, .07, carcass, still); shelfItems(still, w, y, u.seed || 0); }
                        // label anchor (frame coordinates): just above the open front
                        const anchor = new T.Vector3(0, Math.min(y1 + .04, 1.95), kind === 'drawer' || kind === 'pullout' ? out + .03 : kind === 'door' ? (flap ? .3 : .15) : u.ghost ? 0 : .03);
                        frame.updateWorldMatrix(true, false); frame.localToWorld(anchor);
                        const normal = new T.Vector3(0, 0, 1).applyQuaternion(frame.quaternion);
                        const front = { kind: flap || lift ? 'flap' : kind, node, inner, hit, cap, hl, out, angle: flap ? Math.PI * .47 : lift ? -Math.PI * .5 : (u.hinge === 'L' ? -1 : 1) * Math.PI * 100 / 180, show: [still, moving] };
                        let item = byId.get(u.id);
                        if (!item) { const t = text.get(u.id); item = { id: u.id, label: t?.label || '', sub: t?.sub || '', fronts: [], anchor, normal, n: 0 }; byId.set(u.id, item); kitchenUnits.push(item); }
                        else { item.anchor.x += anchor.x; item.anchor.z += anchor.z; item.anchor.y = Math.max(item.anchor.y, anchor.y); }
                        item.n++; item.fronts.push(front);
                    }
                    for (const it of kitchenUnits) { it.anchor.x /= it.n; it.anchor.z /= it.n; }
                    // fixed flutes on any part of the island's straight faces that no front covers
                    for (let k = 0, nk = Math.round((ISLAND.x1 - ISLAND.x0) / ISLAND.step); k <= nk; k++) for (const f of [N, S]) if (!flutesTaken.has(f + k)) cylinder(ISLAND.x0 + k * ISLAND.step, (ISLAND.y0 + ISLAND.y1) / 2, f === N ? ISLAND.N - .005 : ISLAND.S + .005, .011, ISLAND.y1 - ISLAND.y0, kFlute);
                }
            } else {
            // ================= kitchen: chef wall (all water + power), oak columns, D-shaped island
                const run = C([0, 9.2, 3.4, 9.9]), front = run.z0;
                box(run.x, .47, run.z, run.w, .84, run.d, oakF); box(run.x, .05, front + .06, run.w - .02, .1, .03, glow);
                for (const [name, a, b] of [['hob', .1, 1.0], ['prep', 1.0, 1.85], ['sink', 1.85, 2.65], ['dw', 2.65, 3.25], ['end', 3.25, 3.4], ['land', 0, .1]]){
                    const mid = (a + b) / 2, w = b - a, rows = name === 'hob' || name === 'prep' ? 3 : 1;
                    for (let r = 0; r < rows; r++){ const hh = .74 / rows; box(mid, .12 + hh * (r + .5), front - .012, w - .012, hh - .012, .022, oakF, furniture, .006); }
                }
                box(run.x, .91, run.z, run.w + .01, .04, run.d + .01, travertine, furniture, .006);
                box(run.x, 1.18, run.z1 - .012, run.w, .5, .02, travertine);
                box(run.x + .3, 1.45, run.z1 - .075, run.w - .9, .03, .15, travertine, furniture, .006).name = 'Stone ledge';
                box(.55, .937, run.z, .86, .012, .5, black, furniture, .01).name = 'Hob 90';
                for (const xx of [-.22, 0, .22])for (const zz of [-.12, .12]){ const ring = mesh(new T.TorusGeometry(.07, .004, 5, 28), mat('#8a918a')); ring.rotation.x = -Math.PI / 2; ring.position.set(.55 + xx, .946, run.z + zz); }
                rbox([.05, 9.40, 1.05, 9.90], 1.55, 2.7, plaster, .06, upper).name = 'Hood, ducted west';
                box(.55, 1.555, 9.65, .9, .01, .42, glow, upper);
                sink(2.25, .93, run.z, .7, .44, Math.PI);
                vase(1.35, .93, 9.62, .08); plant(3.05, 9.55, .45, upper);
                rectObstacle(run.x, run.z, run.w, run.d, 0, 'Chef wall');
                addLight(1.7, 2.2, 9.3, 4);
                fitted([3.40, 7.40, 4.0, 8.0], 'W', 'Oven column', 2.4, oakF, .0);
                for (const y of [.95, 1.55]) { box(3.388, y, 7.7, .02, .5, .54, black, furniture, .01); box(3.38, y + .2, 7.7, .01, .04, .5, glow); }
                fitted([3.40, 8.0, 4.0, 8.6], 'W', 'Fridge column (integrated)');
                box(3.38, 1.2, 8.3, .02, .5, .02, bronze);
                // larder: lit oak shelves, under-counter freezer
                for (const [r, face] of [[[4.6, 8.2, 5.0, 9.9], 'W'], [[3.5, 9.55, 4.6, 9.9], 'N']]){
                    const q = C(r);
                    box(face === 'W' ? q.x1 - .02 : q.x, 1.2, face === 'W' ? q.z : q.z1 - .02, face === 'W' ? .04 : q.w, 2.4, face === 'W' ? q.d : .04, oakF);
                    for (const y of [.35, .7, 1.05, 1.4, 1.75, 2.1]) { box(q.x, y, q.z, q.w, .025, q.d, oakF, furniture, .004); box(q.x, y - .02, q.z, q.w * .9, .006, q.d * .9, glow); for (let i = 0; i < 4; i++) cylinder(face === 'W' ? q.x : q.x0 + .15 + i * .25, y + .1, face === 'W' ? q.z0 + .2 + i * .4 : q.z, .045, .17, [white, glass, clay, stone][i % 4]); }
                    block(r, 'Larder shelves');
                }
                box(4.3, .425, 8.48, .6, .85, .6, oakF, furniture, .006).name = 'Freezer 60'; block([4.0, 8.18, 4.6, 8.78], 'Freezer');
                fitted([4.0, 7.40, 5.0, 7.75], 'N', 'Games cupboard');
                // island: D-shape 205x85, east end R42.5, fluted light oak base, stone top, glow toe-kick (prep + storage only)
                const D = (x0, z0, z1, cx, R)=>{ const s = new T.Shape(); s.moveTo(x0, -z1); s.lineTo(cx, -z1); s.absarc(cx, -(z0 + z1) / 2, R, -Math.PI / 2, Math.PI / 2, false); s.lineTo(x0, -z0); s.lineTo(x0, -z1); return s; };
                slab(D(.25, 7.29, 8.06, 1.875, .385), .1, .88, kOak).name = 'Island 205x85, fluted light oak';
                slab(D(.27, 7.31, 8.04, 1.875, .365), 0, .1, black);
                slab(D(.25, 7.25, 8.10, 1.875, .425), .88, .92, travertine).name = 'Island top, honed stone';
                for (let x = .3; x < 1.875; x += .05) for (const z of [7.285, 8.065]) cylinder(x, .49, z, .011, .76, kOak);
                for (let a = -Math.PI / 2; a <= Math.PI / 2; a += .115) cylinder(1.875 + Math.cos(a) * .385, .49, 7.675 - Math.sin(a) * .385, .011, .76, kOak);
                slab(D(.29, 7.33, 8.02, 1.875, .345), .02, .03, glow);
                obstacle(1.275, 7.675, 2.05, .85, 'Island', true);
                for (const [x, z, b] of [[.95, 7.7, 1.75], [1.4, 7.75, 1.65], [1.85, 7.7, 1.8]]) globe(x, z, b);
                addLight(1.4, 1.9, 7.7, 4);
                vase(.7, .92, 7.65, .09); box(1.35, .935, 7.6, .45, .03, .3, wood, furniture, .01);

            }

            // ================= the table (pass 2): racetrack light oak 230x115 (to 290), centred on X 2.05 like island, pendants and cove
            rbox([.9, 5.05, 3.2, 6.2], .72, .76, lightOak, .3).name = 'Oak table 230x115, extends to 290';
            for (const x of [1.35, 2.75]) { box(x, .36, 5.625, .12, .72, .7, lightOak, furniture, .02); box(x, .03, 5.625, .5, .06, .9, lightOak, furniture, .02); }
            obstacle(2.05, 5.625, 2.3, 1.15, 'Dining table', true);
            for (const x of [1.28, 2.05, 2.82]) { chair(x, 4.96, 0, linen, false, 'Dining chair'); chair(x, 6.29, Math.PI, linen, false, 'Dining chair'); }
            rbox([.55, 4.75, 3.55, 6.50], 2.55, 2.7, plaster, .3, upper).name = 'Ceiling raft, hidden LED cove';
            rbox([.6, 4.8, 3.5, 6.45], 2.545, 2.552, glow, .28, upper);
            box(2.05, 1.5, 5.625, 1.6, .1, .1, paper, upper, .04).name = 'Linear paper pendant 160'; box(2.05, 1.449, 5.625, 1.5, .006, .07, glow, upper);
            for (const k of [-1, 1]) cylinder(2.05 + k * .7, 2.02, 5.625, .003, 1.05, black, upper);
            addLight(2.05, 1.6, 5.625, 8);
            wovenRug(2.05, 5.625, 3.0, 2.3);

            const shelfBooks = (x0, x1, z, y, n, faceZ)=>{ for (let i = 0; i < n; i++){ const x = x0 + .03 + i * (x1 - x0 - .06) / n; box(x, y + .12, z, .028, .2 + (i % 3) * .025, .2, [sage, clay, cream, mat('#a1866b'), black, mat('#c9b48e')][(i * 7) % 6], furniture); } };

            // ================= lounge (pass 2): calm sage-limewash TV wall with an art TV, 290 L-sofa with 1.02 to the wall, low book ledge behind it
            { const olive = mat('#6f7a5c', .92); box(2.625, 1.35, 1.012, 2.45, 2.7, .02, olive, upper).name = 'TV wall, olive paint with mouldings (repaintable)';
              for (const [x0, x1, y0, y1] of [[1.48, 1.80, .15, 2.45], [3.45, 3.77, .15, 2.45], [1.86, 3.39, 1.70, 2.45], [1.86, 3.39, .15, .62]]) { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; box(cx, y1, 1.027, x1 - x0, .02, .012, olive, upper); box(cx, y0, 1.027, x1 - x0, .02, .012, olive, upper); box(x0, cy, 1.027, .02, y1 - y0, .012, olive, upper); box(x1, cy, 1.027, .02, y1 - y0, .012, olive, upper); } }
            box(2.625, 1.15, 1.0175, 1.45, .83, .035, lightOak, furniture, .006).name = 'Art TV 65" (Frame-style)';
            box(2.625, 1.15, 1.037, 1.39, .77, .004, mat('#d9cfb8', .9), furniture);
            for (const [x, z, w, d, c] of [[2.35, 1.04, .5, .32, mat('#8f9b7a', .9)], [2.85, 1.04, .38, .44, mat('#c9a88a', .9)], [2.62, 1.041, .9, .03, mat('#6d6252', .9)]]) box(x, 1.12, z, w, d, .003, c, furniture);
            for (const x of [1.60, 3.65]) { box(x, 1.75, 1.03, .1, .16, .03, brass, upper, .01); cylinder(x, 1.85, 1.1, .07, .14, linen, upper); }
            rbox([1.0, 2.90, 3.80, 3.80], 0, .05, lightOak, .1); rbox([1.0, 2.10, 1.90, 2.85], 0, .05, lightOak, .1);
            rbox([.95, 2.85, 3.85, 3.85], .05, .42, boucle, .12).name = 'L sofa 290x180'; rbox([.95, 2.05, 1.95, 2.86], .05, .42, boucle, .15);
            rbox([.95, 3.55, 3.85, 3.85], .42, .75, boucle, .1);
            rbox([3.70, 2.85, 3.85, 3.55], .42, .55, boucle, .04); rbox([.95, 2.05, 1.05, 2.85], .42, .55, boucle, .04);
            for (const x of [1.45, 2.40, 3.35]) box(x, .62, 3.45, .9, .4, .2, linen, furniture, .08);
            for (const [x, c] of [[1.15, sage], [3.15, clay]]) box(x, .55, 3.32, .36, .36, .13, c, furniture, .06);
            obstacle(2.4, 3.35, 2.9, 1.0, 'Sofa', true); obstacle(1.45, 2.45, 1.0, .8, 'Sofa chaise', true);
            roundTable(2.85, 2.20, .35, .38, travertine);
            box(2.45, .012, 2.25, 2.5, .015, 1.7, jute, furniture, .05);
            // book ledge behind the sofa: cream, oak top, open to the table, two lamps
            rbox([.95, 3.85, 3.85, 4.15], 0, .72, oakF, .04).name = 'Book ledge 290x30'; rbox([.95, 3.85, 3.85, 4.15], .72, .75, lightOak, .04);
            for (const x of [1.675, 2.40, 3.125]) box(x, .36, 4.0, .02, .7, .28, oakF);
            box(2.4, .39, 4.0, 2.86, .02, .28, oakF);
            for (const [x0, x1] of [[1.0, 1.66], [1.69, 2.385], [2.415, 3.11], [3.14, 3.80]]) for (const y of [.08, .38]) shelfBooks(x0, x1, 4.07, y, 18, -1);
            for (const x of [1.40, 3.40]) { cylinder(x, .9, 4.0, .07, .3, clay, furniture, .08); cylinder(x, 1.15, 4.0, .175, .2, linen); sphere(x, 1.12, 4.0, .04, glow); }
            block([.95, 3.85, 3.85, 4.15], 'Book ledge');
            rbox([2.45, 1.80, 3.25, 2.60], 2.64, 2.7, paper, .1, upper).name = 'Flush ceiling light'; rbox([2.5, 1.85, 3.2, 2.55], 2.635, 2.642, glow, .08, upper);
            addLight(2.4, 2.2, 2.5, 6);
            plant(.45, 3.65, .85);

            // ================= clearing (pass 2): one symmetric cream coffee wall, oak-lined arched niche in the middle, doors either side (cups | games)
            nicheW([5.51, 3.20, 6.06, 5.60], 3.95, 4.85, .45, .90, 1.95, 2.4, oakF, lightOak, 'Coffee wall 240x55');
            box(5.735, .92, 4.4, .45, .04, .9, travertine, furniture, .006);
            for (const z of [3.575, 5.225]) box(5.505, 1.2, z, .006, 2.34, .006, seam);
            for (const z of [3.95, 4.85]) box(5.505, 1.2, z, .006, 2.34, .006, seam);
            box(5.505, .5, 4.4, .006, .006, .86, seam);
            box(5.78, 1.13, 4.20, .38, .38, .34, mat('#c9c6bf', .25, .8), furniture, .03).name = 'Espresso machine';
            cylinder(5.8, 1.12, 4.62, .07, .36, black); cylinder(5.8, 1.35, 4.62, .06, .12, glass, furniture, .08);
            for (const [z, c] of [[4.0, white], [4.1, clay]]) cylinder(5.66, .985, z, .04, .09, c);

            // ================= hall: arched portal, coat store, shoe bench, wall lights, distributor panels
            rbox([7.40, 7.85, 8.0, 9.9], 0, 2.4, oakF, .0).name = 'Hall store 205x60'; box(7.7, 2.55, 8.875, .6, .3, 2.05, plaster, upper);
            for (const z of [8.37, 8.88, 9.39]) box(7.398, 1.2, z, .006, 2.34, .006, seam);
            block([7.40, 7.85, 8.0, 9.9], 'Hall store');
            rbox([6.72, 9.5, 7.38, 9.9], 0, .45, oakF, .1).name = 'Shoe bench 66x40'; block([6.72, 9.5, 7.38, 9.9], 'Shoe bench');
            box(7.05, .465, 9.7, .66, .03, .4, lightOak, furniture, .01);
            // existing stub with the electrical panel (kept in place, as in the designer's PDF)
            box(6.438, 1.55, 9.58, .025, .55, .4, mat('#dcd8cf', .5), upper).name = 'Electrical panel (existing, stays)'; box(6.43, 1.55, 9.58, .006, .5, .35, seam, upper);
            rbox([5.90, 8.70, 6.30, 9.10], 2.64, 2.7, paper, .2, upper).name = 'Hall ceiling light'; rbox([5.93, 8.73, 6.27, 9.07], 2.635, 2.642, glow, .17, upper);
            art(7.05, 1.5, 9.88, .5, .6, Math.PI);
            for (const [x0, x1] of [[6.30, 6.45], [6.70, 6.85]]) { box((x0 + x1) / 2, .75, 6.25, x1 - x0, .9, 1.1, plaster, furniture, .004).name = 'Heating distributor (access panel)'; { const fx = x0 < 6.5 ? x0 - .002 : x1 + .002; for (const y of [.32, 1.18]) box(fx, y, 6.25, .004, .006, 1.06, seam); for (const z of [5.72, 6.78]) box(fx, .75, z, .004, .86, .006, seam); } block([x0, 5.7, x1, 6.8], 'Distributor'); }

            // ================= her office: desk 160x100 facing W, sofa bed, storage wall, and her reading nook at the north window
            bigDesk([3.98, 0.75, 4.98, 2.35], 'W', 'Her desk 160x100');
            chair(5.4, 1.55, -Math.PI / 2, mat('#d9cdb8', .95), true, 'Desk chair');
            if (!readingChair) sofa(6.6, 2.565, 2.0, Math.PI, sageDeep, .95 / .9).name = 'Sofa bed 200x95 (opens north to 140x200)';
            if (!readingChair) {
            // her reading spot: a low 180x60 window seat between two slim open bookshelves (28 cm deep)
            for (const [x0, x1] of [[4.34, 4.70], [6.50, 6.86]]) { const xc = (x0 + x1) / 2, d = .28;
              box(xc, 1.2, .015, x1 - x0, 2.4, .03, oakF); box(x0 + .015, 1.2, d / 2, .03, 2.4, d, oakF); box(x1 - .015, 1.2, d / 2, .03, 2.4, d, oakF);
              for (let k = 0; k < 7; k++){ const y = .02 + k * .36; box(xc, y, d / 2, x1 - x0 - .04, .025, d - .02, oakF); if (k === 0) box(xc, y + .15, d / 2 + .01, x1 - x0 - .1, .26, d - .06, jute, furniture, .03); else if (k < 6) shelfBooks(x0 + .02, x1 - .02, .13, y, 8, 1); }
              block([x0, 0, x1, d], 'Bookshelf'); }
            rbox([4.70, 0, 6.50, .6], 0, .33, oakF, .06).name = 'Window seat 180x60';
            for (const [a, b] of [[4.75, 5.58], [5.62, 6.45]]) { box((a + b) / 2, .2, .605, b - a - .02, .22, .012, oakF, furniture, .004); box((a + b) / 2, .2, .615, .25, .02, .012, bronze); }
            rbox([4.72, .02, 6.48, .58], .33, .45, linen, .05).name = 'Linen seat cushion';
            for (const [x, c] of [[5.0, cream], [5.55, sage], [6.15, linen]]) box(x, .65, .12, .42, .4, .16, c, furniture, .06);
            box(6.1, .48, .38, .45, .04, .4, mat('#b9b2a2', .98), furniture, .02);
            for (let i = 0; i < 2; i++) box(5.0, .47 + i * .035, .42, .16, .03, .22, [clay, sage][i], furniture, .004);
            box(5.6, 1.3, .06, 1.8, .012, .012, brass, upper);
            box(5.6, .875, .05, 1.74, .85, .012, linen, upper).name = 'Café curtain';
            { const g = group(4.70, .38, Math.PI / 2); box(0, 1.1, .01, .1, .12, .02, brass, g); box(0, 1.15, .18, .02, .02, .34, brass, g); sphere(0, 1.12, .36, .07, linen, g); sphere(0, 1.08, .36, .03, glow, g); addLight(5.05, 1.05, .4, 2.5); }
            block([4.70, 0, 6.50, .6], 'Window seat');
            } else {
                // version E: no window seat and no sofa bed. A 90x200 reading daybed along the east wall by the window is also the guest bed:
                // a trundle mattress pulls out from under it (click it) to make a double for the rare guests. The south wall stays free.
                rbox([7.05, .20, 7.95, 2.20], .20, .30, lightOak, .05).name = 'Daybed 90x200, oak frame';
                for (const [x, z] of [[7.1, .25], [7.9, .25], [7.1, 2.15], [7.9, 2.15]]) box(x, .1, z, .07, .2, .07, lightOak, furniture, .01);
                rbox([7.07, .22, 7.93, 2.18], .30, .48, linen, .08).name = 'Linen mattress';
                rbox([7.72, .22, 7.95, 2.18], .48, .80, cream, .08).name = 'Back cushions along the wall';
                for (const [z, c] of [[.55, cream], [1.05, linen], [1.55, sage]]) box(7.62, .66, z, .16, .34, .42, c, furniture, .06);
                { const bol = cylinder(7.45, .58, .32, .12, .7, linen, furniture); bol.rotation.z = Math.PI / 2; }
                box(7.35, .49, 1.75, .55, .02, .7, mat('#b9b2a2', .98), furniture, .02).name = 'Throw';
                obstacle(7.5, 1.2, .9, 2.0, 'Daybed', true);
                // arc floor lamp at the head (north) end, side table at the foot, olive tree in the free south-east corner
                cylinder(6.85, .015, .14, .13, .03, black); cylinder(6.85, .9, .14, .012, 1.8, black);
                { const arm = box(7.08, 1.78, .3, .55, .02, .02, black); arm.rotation.y = -.5; sphere(7.32, 1.55, .5, .2, paper, furniture, 1, .7, 1); sphere(7.32, 1.5, .5, .06, glow); addLight(7.32, 1.4, .55, 2.5); obstacle(6.85, .14, .26, .26, 'Floor lamp', true); }
                roundTable(7.5, 2.45, .2, .45, lightOak); for (let i = 0; i < 2; i++) box(7.5, .47 + i * .03, 2.45, .2, .028, .14, [clay, sage][i], furniture, .005);
                oliveTree(7.65, 2.8, 1.6);
                box(6.6, .012, 1.3, 1.6, .015, 1.9, jute, furniture, .05);
            }
            box(5.95, .012, 1.65, 2.0, .015, 1.5, jute, furniture, .05); pendant(5.6, 1.55, .25); if (!readingChair) plant(7.7, .4, .7);
            art(7.98, 1.6, 1.3, .9, .6, -Math.PI / 2);

            // ================= shower room: walk-in shower (warm-white glazed tile; colour stays on paint and textiles), wall-hung WC, floating oak vanity
            box(6.715, .03, 3.83, 1.07, .04, 1.34, travertine, furniture);
            box(6.19, 1.05, 3.83, .015, 2.0, 1.34, zellige); box(6.715, 1.05, 3.17, 1.07, 2.0, .015, zellige);
            box(6.54, 1.0, 4.49, .72, 2.0, .012, glass, furniture); box(7.245, 1.0, 3.55, .012, 2.0, .78, glass, furniture);
            cylinder(6.6, 2.15, 3.6, .14, .015, black, upper);
            block([6.18, 3.16, 7.25, 4.50], 'Shower');
            toilet(7.44, 4.8, -Math.PI / 2, 'WC (wall-hung)');
            vanity(6.405, 5.0, .6, .45, Math.PI / 2);
            { const m = mesh(new T.CircleGeometry(.25, 40), mat('#d8dcd5', .08, .9), upper); m.scale.set(1, 1.6, 1); m.rotation.y = Math.PI / 2; m.position.set(6.19, 1.45, 5.0); const ring = mesh(new T.RingGeometry(.25, .265, 40), glow, upper); ring.scale.set(1, 1.6, 1); ring.rotation.y = Math.PI / 2; ring.position.set(6.188, 1.45, 5.0); }
            box(7.865, 1.35, 3.43, .27, 2.7, .54, plaster); // shaft, access panel kept clear

            // ================= gallery (ap. 7): laundry tower, linen, wardrobe, store
            fitted([8.25, 2.55, 8.90, 3.20], 'E', 'Washer + dryer tower');
            fitted([8.25, 3.20, 8.90, 3.85], 'E', 'Linen + laundry');
            fitted([8.25, 3.85, 8.85, 5.60], 'E', 'Wardrobe 175');
            fitted([8.25, 7.45, 10.10, 8.0], 'N', 'Store 185x55');
            pendant(9.5, 6.4, .22); art(10.09, 1.55, 4.4, .6, .8, -Math.PI / 2);

            // ================= master bath: tub under the window (clear of the shaft), WC, floating vanity
            bathTub(9.31, .425, 1.58, .75, 0, 'Bathtub 160x75');
            toilet(8.56, 1.35, Math.PI / 2, 'WC');
            vanity(9.85, 1.45, .9, .5, -Math.PI / 2);
            box(9.17, 1.05, .02, 1.6, 2.0, .015, zellige);

            // ================= his office: the developer's north room (14 m², NE balcony), existing wall kept
            // desk 160x100 on the east wall, balcony light from his left; clear of both balcony-door swings
            bigDesk([13.2, 0.95, 14.2, 2.55], 'E', 'His desk 160x100 (sit-stand)');
            chair(12.85, 1.75, Math.PI / 2, mat('#4b4a46', .8), true, 'Desk chair');
            // rack against the west wall, bar along the room: 0.70 to the north wall and 0.70 to the south wall; bench parked inside the rack
            { const g = group(10.85, 1.8, Math.PI / 2); for (const xx of [-.55, .55]) for (const zz of [-.55, .55]) box(xx, 1.145, zz, .06, 2.25, .06, black, g); for (const zz of [-.55, .55]) box(0, 2.24, zz, 1.16, .05, .05, black, g); box(0, 2.24, 0, .04, .04, 1.1, black, g); for (const xx of [-.55, .55]) box(xx, .06, 0, .06, .05, 1.16, black, g);
              cylinder(0, 1.35, .5, .014, 2.2, mat('#9a9c9e', .3, .8), g).rotation.z = Math.PI / 2;
              for (const xx of [-.98, -.93, .93, .98]) { const p = cylinder(xx, 1.35, .5, .225, .035, black, g); p.rotation.z = Math.PI / 2; }
              box(-.1, .43, -.1, .3, .08, 1.0, black, g, .02); for (const zz of [-.42, .32]) box(-.1, .2, zz - .1, .3, .4, .05, mat('#6b6d6e', .4, .6), g); }
            obstacle(10.85, 1.8, 1.2, 1.2, 'Squat rack (bench parked inside)', true);
            { const g = group(12.5, 3.3, Math.PI / 2); box(0, .05, 0, .5, .06, 1.0, black, g); box(0, .45, .3, .06, .8, .06, black, g).rotation.x = .25; box(0, .45, -.3, .06, .8, .06, black, g).rotation.x = -.35; box(0, .9, .38, .22, .06, .28, black, g, .03); box(0, 1.2, -.42, .48, .04, .06, black, g); const fw = cylinder(0, .4, -.15, .24, .05, mat('#6b6d6e', .4, .6), g); fw.rotation.z = Math.PI / 2; obstacle(12.5, 3.3, 1.05, .55, 'Exercise bike', true); }
            box(12.2, .012, 1.6, 1.9, .015, 1.6, jute, furniture, .05);
            oliveTree(10.6, .4, 1.6); pendant(12.4, 1.6, .24); art(13.0, 1.55, 3.585, .8, .6, Math.PI);

            // ================= bedroom: the developer's south room (16.8 m²), bed head on the existing wall, wardrobe wall south
            bed(12.3, 4.88, 1.8, 2.0, 0);
            bedside(11.07, 4.1); bedside(13.53, 4.1);
            sconce(10.95, 1.7, 3.77, 'S'); sconce(13.65, 1.7, 3.77, 'S');
            // wardrobe wall split round a TV niche on the bed's axis (X 12.30): 140 + 100 of wardrobe, 130 niche with a 55" art TV
            fitted([10.25, 7.4, 11.65, 8.0], 'N', 'Wardrobe 140x60');
            fitted([12.95, 7.4, 13.95, 8.0], 'N', 'Wardrobe 100x60');
            { const olive = mat('#6f7a5c', .92);
              box(12.3, 1.2, 7.985, 1.3, 2.4, .02, olive, furniture).name = 'Niche wall, olive paint';
              box(12.3, 2.55, 7.7, 1.3, .3, .6, oakF, upper);
              rbox([11.72, 7.66, 12.88, 7.98], .28, .52, oakF, .03).name = 'Floating console 116x32'; box(12.3, .4, 7.655, .006, .2, .006, seam);
              box(12.3, 1.25, 7.958, 1.24, .71, .03, lightOak, furniture, .006).name = 'Art TV 55" (Frame-style)';
              box(12.3, 1.25, 7.94, 1.19, .66, .004, mat('#e3d8c2', .9), furniture);
              for (const [x, w, h, c] of [[12.1, .36, .26, mat('#8f9b7a', .9)], [12.5, .28, .34, mat('#c9a88a', .9)]]) box(x, 1.24, 7.936, w, h, .003, c, furniture);
              block([11.72, 7.66, 12.88, 7.98], 'TV console'); }
            rbox([11.6, 6.05, 13.0, 6.4], 0, .45, linen, .08).name = 'Bench at the bed foot'; block([11.6, 6.05, 13.0, 6.4], 'Bed bench');
            wovenRug(12.3, 5.4, 2.8, 2.6); pendant(12.3, 5.9, .26); plant(13.85, 7.0, .8);

            // ================= balconies as outdoor rooms
            box(2.6, 1.05, -.6, 2.0, .04, .2, teak, root, .01).name = 'Bar ledge on the railing'; for (const x of [1.7, 3.5]) box(x, .98, -.66, .04, .1, .08, black);
            for (const x of [1.89, 2.64]) { cylinder(x, .73, -.12, .19, .05, wood); cylinder(x, .36, -.12, .025, .7, black); obstacle(x, -.12, .38, .38, 'Stool', true); }
            box(-1.45, .22, .35, .5, .44, 2.1, teak, root, .02).name = 'Built-in bench'; box(-1.45, .5, .35, .46, .1, 2.0, linen, root, .04); [-.3, .5, 1.1].forEach((z, i)=>box(-1.62, .72, z, .12, .35, .45, [sage, cream, clay][i], root, .05));
            obstacle(-1.45, .35, .5, 2.1, 'Bench', true);
            roundTable(-.95, -.15, .25, .45, wood);
            box(-1.05, .9, 4.12, 1.3, 1.8, .03, teak); for (let x = -1.65; x < -.42; x += .07) box(x, .9, 4.1, .03, 1.8, .04, teak);
            oliveTree(3.3, .3, 1.8); oliveTree(-1.0, 3.75, 1.8);
            box(14.85, .22, 1.3, .45, .44, 2.2, teak, root, .02).name = 'Morning-coffee bench'; box(14.85, .5, 1.3, .41, .1, 2.1, linen, root, .04); obstacle(14.85, 1.3, .45, 2.2, 'Bench', true);
            roundTable(15.45, 1.3, .25, .72, wood); cylinder(15.4, .78, 1.25, .04, .09, white);
            oliveTree(15.55, -1.35, 1.8); oliveTree(12.0, -1.3, 1.5);
            sconce(14.62, 1.8, 3.2, 'E');
        }
        // Concepts A and B from the independent design review. Every rectangle comes from REVIEW.md.
        function conceptFurniture(kind) {
            const K = kind === 'cB' ? oursCB : oursCA, quartz = travertine, paint = ivory, oak = teak, handle = bronze;
            const C = (r)=>({ x: (r[0] + r[2]) / 2, z: (r[1] + r[3]) / 2, w: r[2] - r[0], d: r[3] - r[1], x0: r[0], z0: r[1], x1: r[2], z1: r[3] });
            const seam = mat('#9c8466');
            // fitted joinery: one body, flush fronts with fine seams on the face that opens
            const fitted = (r, face, name, h = 2.62, m = oak)=>{
                const q = C(r);
                box(q.x, h / 2, q.z, q.w, h, q.d, m, furniture, .004).name = name;
                const along = face === 'N' || face === 'S' ? q.w : q.d, n = Math.max(1, Math.round(along / .55));
                for(let i = 1; i < n; i++){
                    const t = -along / 2 + along * i / n;
                    if (face === 'N') box(q.x + t, h / 2, q.z0 - .002, .006, h - .04, .006, seam);
                    if (face === 'S') box(q.x + t, h / 2, q.z1 + .002, .006, h - .04, .006, seam);
                    if (face === 'W') box(q.x0 - .002, h / 2, q.z + t, .006, h - .04, .006, seam);
                    if (face === 'E') box(q.x1 + .002, h / 2, q.z + t, .006, h - .04, .006, seam);
                }
                rectObstacle(q.x, q.z, q.w, q.d, 0, name);
            };
            const panelX = (x0, x1, z, name)=>{ box((x0 + x1) / 2, 1.3, z, x1 - x0, 2.6, .04, oak, furniture, .004).name = name; };
            // ---------------- lounge / snug
            const L = K.lounge, tv = C(L.media);
            box(tv.x, .24, tv.z, tv.w, .42, tv.d, oak, furniture, .015).name = 'Media unit';
            rectObstacle(tv.x, tv.z, tv.w, tv.d, 0, 'Media unit');
            const diag = 1.65, sw = diag * 16 / Math.hypot(16, 9), sh = diag * 9 / Math.hypot(16, 9);
            if (L.tvFace === 'S') { box(tv.x, 1.2, tv.z0 + .03, sw, sh, .04, black, furniture, .01).name = 'Television 65"'; box(tv.x, 1.2, tv.z0 + .052, sw - .02, sh - .02, .004, mat('#263b40', .22), furniture); }
            else { box(tv.x1 - .03, 1.2, tv.z, .04, sh, sw, black, furniture, .01).name = 'Television 65"'; box(tv.x1 - .052, 1.2, tv.z, .004, sh - .02, sw - .02, mat('#263b40', .22), furniture); }
            const so = C(L.sofa);
            sofa(so.x, so.z, L.sofaW, L.sofaRot, linen, (L.sofaRot === 0 || Math.abs(L.sofaRot) === Math.PI ? so.d : so.w) / .9).name = 'Sofa';
            const ct = C(L.coffee); ovalCoffee(ct.x, ct.z, Math.max(ct.w, ct.d), Math.min(ct.w, ct.d));
            wovenRug((so.x + tv.x) / 2, (so.z + tv.z) / 2, L.rug[0], L.rug[1]);
            linenPendant(ct.x, ct.z); addLight(ct.x, 2.3, ct.z);
            if (L.shelves) { const b = C(L.shelves); box(b.x, 1.2, b.z, b.w, 2.4, b.d, oak, furniture, .004).name = 'Bookshelves'; for (const y of [.4, .8, 1.2, 1.6, 2.0])box(b.x + .01, y, b.z, b.w - .02, .02, b.d - .04, wood, furniture); for(let i = 0; i < 26; i++)box(b.x, .55 + .4 * (i % 4), b.z0 + .12 + i * .1, b.w - .1, .26, .03, [sage, clay, cream, black][i % 4], furniture); rectObstacle(b.x, b.z, b.w, b.d, 0, 'Bookshelves'); }
            // ---------------- dining: 200 table, extends to 260
            const t = C(K.table);
            box(t.x, .745, t.z, t.w, .05, t.d, wood, furniture, .02).name = 'Oak table 200, extends to 260';
            for (const xx of [t.x0 + .12, t.x1 - .12])for (const zz of [t.z0 + .1, t.z1 - .1])box(xx, .36, zz, .07, .72, .07, wood, furniture, .01);
            rectObstacle(t.x, t.z, t.w, t.d, 0, 'Dining table');
            for (const cx of K.chairX){ chair(cx, t.z0 - .25, 0, cream, false, 'Dining chair'); chair(cx, t.z1 + .25, Math.PI, cream, false, 'Dining chair'); }
            box(t.x, 1.62, t.z, t.w - .4, .035, .05, black, upper, .01); box(t.x, 1.60, t.z, t.w - .45, .006, .03, glow, upper);
            for (const k of [-1, 1])cylinder(t.x + k * (t.w / 2 - .3), 2.16, t.z, .003, 1.08, black, upper);
            addLight(t.x, 1.5, t.z, 6);
            // ---------------- chef wall: all water and power
            const run = C([0, 9.2, 4.13, 9.9]), front = run.z0;
            box(run.x, .47, run.z, run.w, .84, run.d, paint); box(run.x, .05, front + .06, run.w - .02, .1, .03, black);
            for (const [name, a, b] of [['hob', .3, 1.2], ['prep', 1.2, 2.0], ['sink', 2.02, 2.82], ['dw', 2.88, 3.48], ['corner', 3.53, 4.13], ['land', 0, .3]]){
                const mid = (a + b) / 2, w = b - a, rows = name === 'hob' || name === 'prep' ? 3 : name === 'dw' ? 1 : 2;
                for(let r = 0; r < rows; r++){ const hh = .74 / rows; box(mid, .12 + hh * (r + .5), front - .012, w - .012, hh - .012, .022, paint, furniture, .006); box(mid, .12 + hh * (r + 1) - .05, front - .03, Math.min(.3, w * .5), .012, .012, handle); }
            }
            box(run.x, .91, run.z, run.w + .01, .04, run.d + .01, quartz, furniture, .006);
            box(run.x, 1.255, run.z1 - .012, run.w, .65, .02, quartz);
            box(.75, .937, run.z, .86, .012, .5, black, furniture, .01).name = 'Hob 90';
            for (const xx of [-.22, 0, .22])for (const zz of [-.12, .12]){ const ring = mesh(new T.TorusGeometry(.07, .004, 5, 28), mat('#8a918a')); ring.rotation.x = -Math.PI / 2; ring.position.set(.75 + xx, .946, run.z + zz); }
            box(.75, 2.17, run.z1 - .27, 1.0, 1.06, .54, plaster, upper, .01).name = 'Hood, ducted to the west facade';
            sink(2.42, .93, run.z, .7, .44, Math.PI);
            box(2.2, 1.6, run.z1 - .14, 1.6, .035, .26, wood, upper, .006).name = 'Oak shelf';
            rectObstacle(run.x, run.z, run.w, run.d, 0, 'Chef wall');
            // ---------------- the oak block: tall kitchen columns (W), coffee cupboard (N), coats (E), pipe box inside
            box(4.565, 1.31, 8.075, .87, 2.62, 1.35, oak, furniture, .004).name = 'Oak block (wraps the pipe box)';
            box(4.27, 1.31, 9.08, .26, 2.62, 1.65, oak, furniture, .004);
            rectObstacle(4.565, 8.35, .87, 3.1, 0, 'Oak block');
            const cols = [['larder', 6.8], ['ovens', 7.4], ['freezer', 8.0], ['fridge', 8.6]];
            box(3.83, 1.31, 8.0, .6, 2.62, 2.4, oak, furniture, .004);
            for (const [name, z0] of cols){
                const mid = z0 + .3, face = 3.53;
                if (name === 'ovens') { for (const y of [.95, 1.55]){ box(face - .012, y, mid, .025, .56, .57, black); box(face - .02, y - .03, mid, .008, .3, .48, mat('#3b403a', .16)); box(face - .035, y + .2, mid, .012, .012, .44, handle); } }
                else { box(face - .012, 1.31, mid, .02, 2.58, .585, oak, furniture, .004); box(face - .03, 1.15, mid + (name === 'fridge' ? .24 : -.24), .012, .5, .012, handle); }
            }
            rectObstacle(3.83, 8.0, .6, 2.4, 0, 'Tall kitchen wall');
            fixtures.push({ name: 'Fridge', x: 3.83, z: 8.9, w: .6, d: .6, rotation: -Math.PI / 2 });
            box(4.465, 1.31, 7.1, .67, 2.62, .6, oak, furniture, .004).name = 'Coffee and breakfast cupboard';
            box(4.465, 1.02, 6.795, .6, .5, .01, mat('#2f2a24'), furniture); box(4.42, 1.05, 6.9, .3, .34, .3, black, furniture, .03);
            for (const y of [.45, 1.95]) box(4.465, y, 6.795, .64, .006, .006, seam);
            fitted([4.4, 8.25, 5.0, 9.9], 'E', 'Coats and shoes');
            // ---------------- island: prep + storage, no services
            const is = C(K.island);
            box(is.x, .44, is.z, is.w - .02, .84, is.d - .04, oak, furniture, .01); box(is.x, .05, is.z, is.w - .12, .1, is.d - .14, black);
            box(is.x, .9, is.z, is.w, .04, is.d, quartz, furniture, .01).name = 'Island: prep + drawers';
            const nd = Math.round(is.w / .6);
            for (const side of [-1, 1])for(let k = 0; k < nd; k++){ const x = is.x0 + (k + .5) * is.w / nd; for(let r = 0; r < 3; r++){ box(x, .12 + .25 * (r + .5), is.z + side * (is.d / 2 - .01), is.w / nd - .012, .238, .016, oak, furniture, .004); } }
            rectObstacle(is.x, is.z, is.w, is.d, 0, 'Island');
            for (const k of [-1, 1])spot(is.x + k * is.w / 4, is.z); addLight(is.x, 2.3, is.z);
            // ---------------- office 2 / garden room
            const O = K.office;
            desk(O.desk[0], O.desk[1], O.desk[2], O.desk[3], 'Office 2 desk');
            chair(O.chair[0], O.chair[1], O.chair[2], sage, true, 'Desk chair');
            sofa(O.bed[0], O.bed[1], 2.1, O.bed[2], olive, 1).name = 'Sofa bed';
            if (O.cupboard) fitted(O.cupboard, 'W', 'Guest cupboard');
            for (const p of O.panels) panelX(p[0], p[1], p[2], 'Sliding panel');
            addLight(O.desk[0], 2.4, O.desk[1]);
            // ---------------- entrance hall
            fitted([7.4, 7.85, 8.0, 9.9], 'W', 'Hall store: hoover, cases, ironing');
            box(6.8, .23, 9.675, 1.2, .42, .45, oak, furniture, .02).name = 'Shoe bench'; rectObstacle(6.8, 9.675, 1.2, .45, 0, 'Shoe bench');
            box(7.3, 1.35, 10.025, .92, 2.7, .26, plaster, furniture).name = 'Ap.7 door walled up';
            box(6.8, 1.55, 9.89, 1.0, 1.1, .02, mat('#c3cabd', .14, .8), furniture).name = 'Mirror';
            for (const d of [[6.25, 5.75, 6.45, 6.69], [6.7, 5.87, 6.84, 6.47]]) box((d[0] + d[2]) / 2, .95, (d[1] + d[3]) / 2, d[2] - d[0], .9, d[3] - d[1], mat('#e9e5dc'), furniture).name = 'Heating distributor (access panel)';
            // ---------------- shower room (ap.6 bath)
            box(7.015, .02, 3.805, 1.43, .04, 1.29, stone, furniture, .01).name = 'Walk-in shower';
            box(6.9, 1.05, 4.44, 1.0, 2.0, .012, glass, furniture);
            toilet(7.8, 4.8, -Math.PI / 2, 'WC');
            vanity(6.55, 5.07, .7, .48, Math.PI / 2);
            // ---------------- ap.7 suite
            bathTub(9.175, .425, 1.65, .75, 0, 'Bathtub');
            toilet(8.55, 1.45, Math.PI / 2, 'WC');
            vanity(9.75, 1.4, .8, .48, -Math.PI / 2);
            fitted([8.25, 2.5, 8.85, 3.15], 'E', 'Washer + dryer tower', 2.62, paint);
            fitted([8.25, 3.15, 8.85, 4.6], 'E', 'Linen and suite storage', 2.62, paint);
            bed(11.15, 1.6, 1.8, 2.0, Math.PI / 2).name = 'Bed 180';
            bedside(10.34, .44); bedside(10.34, 2.71);
            pendant(11.4, 1.85, .26); addLight(11.4, 2.3, 1.85);
            loungeChair(13.675, 1.675, -Math.PI / 2);
            fitted([10.1, 4.0, 14.2, 4.6], 'N', 'Wardrobe wall 4.1 m, sliding fronts');
            desk(12.7, 7.6, Math.PI, 1.8, 'Study desk'); chair(12.7, 6.87, 0, sage, true, 'Desk chair');
            fitted([8.25, 6.75, 8.6, 8.0], 'E', 'Library', 2.4, wood); fitted([8.6, 7.65, 11.6, 8.0], 'N', 'Library', 2.4, wood);
            for(let i = 0; i < 28; i++) box(8.8 + i * .1, .55 + .45 * (i % 4), 7.66, .03, .28, .2, [sage, clay, cream, black][i % 4], furniture);
            sofa(11.5, 5.15, 2.2, 0, linen, 1).name = 'Daybed / reading sofa';
            loungeChair(13.525, 5.325, -2.4);
            addLight(12.0, 2.3, 6.2);
        }
        function socialV5() {
            const V = oursV5, quartz = travertine, paint = ivory, handle = bronze, oakFront = teak;
            const C = (r)=>({
                    x: (r[0] + r[2]) / 2,
                    z: (r[1] + r[3]) / 2,
                    w: r[2] - r[0],
                    d: r[3] - r[1],
                    x0: r[0],
                    z0: r[1],
                    x1: r[2],
                    z1: r[3]
                });
            const tv = C(V.tv), media = group(tv.x, tv.z);
            media.name = 'Oak media wall';
            box(0, .24, 0, tv.w, .42, tv.d, wood, media, .015);
            for(let i = 0; i < 4; i++)box(-tv.w / 2 + (i + .5) * tv.w / 4, .25, tv.d / 2 + .012, tv.w / 4 - .016, .38, .022, oakFront, media, .006);
            const diag = 1.65, sw = diag * 16 / Math.hypot(16, 9), sh = diag * 9 / Math.hypot(16, 9);
            box(0, 1.3, -tv.d / 2 + .03, sw + .03, sh + .03, .04, black, media, .01).name = 'Television';
            box(0, 1.3, -tv.d / 2 + .052, sw, sh, .006, mat('#263b40', .22), media);
            rectObstacle(tv.x, tv.z, tv.w, tv.d, 0, 'Oak media wall');
            fixtures.push({
                name: 'Television',
                x: tv.x,
                z: tv.z,
                w: sw,
                d: .045,
                rotation: 0
            });
            const so = C(V.sofa);
            wovenRug(so.x, (V.tv[3] + so.z1) / 2, 3.0, 2.5);
            sofa(so.x, so.z, so.w, Math.PI, linen, so.d / .9).name = 'Lounge sofa 270';
            const ct = C(V.coffee);
            ovalCoffee(ct.x, ct.z, ct.w, ct.d);
            floorLamp(.8, 3.95);
            linenPendant(ct.x, ct.z);
            addLight(ct.x, 2.3, ct.z);
            const t = C(V.table), tg = group(t.x, t.z, Math.PI / 2);
            tg.name = 'Oak dining table 180';
            box(0, .745, 0, t.d, .05, t.w, wood, tg, .02);
            for (const xx of [
                -t.d / 2 + .2,
                t.d / 2 - .2
            ])box(xx, .36, 0, .08, .72, t.w - .25, wood, tg, .01);
            rectObstacle(t.x, t.z, t.w, t.d, 0, 'Dining table');
            fixtures.push({
                name: 'Dining table',
                x: t.x,
                z: t.z,
                w: t.w,
                d: t.d,
                rotation: Math.PI / 2
            });
            for(let i = 0; i < 3; i++){
                const z = t.z0 + t.d * (i + .5) / 3;
                chair(t.x0 - .3, z, Math.PI / 2, cream, false, 'Dining chair');
                chair(t.x1 + .3, z, -Math.PI / 2, cream, false, 'Dining chair');
            }
            box(t.x, 1.62, t.z, .05, .035, t.d - .3, black, upper, .01);
            box(t.x, 1.60, t.z, .03, .006, t.d - .35, glow, upper);
            for (const zz of [
                t.z0 + .3,
                t.z1 - .3
            ])cylinder(t.x, 2.16, zz, .003, 1.08, black, upper);
            addLight(t.x, 1.5, t.z, 6);
            const is = C(V.island), ig = group(is.x, is.z);
            ig.name = 'Kitchen island 220';
            box(0, .44, 0, is.w - .04, .84, is.d - .04, oakFront, ig, .01);
            box(0, .05, 0, is.w - .14, .1, is.d - .14, black, ig);
            box(0, .9, 0, is.w, .04, is.d, quartz, ig, .01);
            const sinkX = is.x0 + .5 + .4;
            sink(sinkX, .925, is.z + .12, .72, .42, Math.PI);
            box(sinkX + .7, .47, is.z1 + .012, .58, .72, .022, oakFront, furniture, .006).name = 'Dishwasher panel';
            rectObstacle(is.x, is.z, is.w, is.d, 0, 'Kitchen island');
            fixtures.push({
                name: 'Sink',
                x: sinkX,
                z: is.z,
                w: .72,
                d: .42,
                rotation: 0
            });
            for (const xx of [
                is.x0 + .55,
                is.x,
                is.x1 - .55
            ])spot(xx, is.z);
            addLight(is.x, 2.3, is.z);
            const run = C(V.run), front = run.z0;
            box(run.x, .47, run.z, run.w, .84, run.d, paint);
            box(run.x, .05, front + .06, run.w - .02, .1, .03, black);
            for (const [name, a, b] of V.run_layout){
                const mid = (a + b) / 2, w = b - a;
                if (name === 'hob') {
                    for(let r = 0; r < 3; r++){
                        box(mid, .12 + .25 * (r + .5), front - .012, w - .012, .238, .022, paint, furniture, .006);
                        box(mid, .12 + .25 * (r + 1) - .05, front - .03, .3, .012, .012, handle);
                    }
                } else if (name === 'store') {
                    box(mid, .47, front - .012, w - .012, .72, .022, mat('#e8d2a8'), furniture, .006).name = 'Heating box door';
                    box(mid + w / 2 - .06, .6, front - .03, .012, .25, .012, handle);
                } else {
                    const n = w > .6 ? 2 : 1;
                    for(let k = 0; k < n; k++){
                        const x = a + w * (k + .5) / n;
                        for(let r = 0; r < 2; r++){
                            box(x, .12 + .37 * (r + .5), front - .012, w / n - .012, .36, .022, paint, furniture, .006);
                            box(x, .12 + .37 * (r + 1) - .06, front - .03, .22, .012, .012, handle);
                        }
                    }
                }
            }
            box(run.x, .91, run.z, run.w + .01, .04, run.d + .01, quartz, furniture, .006);
            box(run.x, 1.255, run.z1 - .012, run.w, .65, .02, quartz);
            const hob = V.run_layout.find((m)=>m[0] === 'hob'), hobX = (hob[1] + hob[2]) / 2;
            box(hobX, .937, run.z, .86, .012, .5, black, furniture, .01);
            for (const xx of [
                -.22,
                0,
                .22
            ])for (const zz of [
                -.12,
                .12
            ]){
                const ring = mesh(new T.TorusGeometry(.07, .004, 5, 28), mat('#8a918a'));
                ring.rotation.x = -Math.PI / 2;
                ring.position.set(hobX + xx, .946, run.z + zz);
            }
            box(hobX, 2.17, run.z1 - .27, 1.0, 1.06, .54, plaster, upper, .01).name = 'Plastered hood box';
            box(2.95, 1.55, run.z1 - .15, .95, .04, .3, wood, upper, .008).name = 'Oak shelf';
            rectObstacle(run.x, run.z, run.w, run.d, 0, 'Kitchen wall run');
            fixtures.push({
                name: 'Hob',
                x: hobX,
                z: run.z,
                w: .86,
                d: .5,
                rotation: 0
            });
            const ta = C(V.tall), face = ta.x0;
            box(ta.x, 1.225, ta.z, ta.w - .02, 2.45, ta.d, paint);
            let cz = ta.z0;
            for (const name of V.tall_order){
                const w = .6, mid = cz + w / 2;
                if (name === 'ovens') {
                    for (const y of [
                        .95,
                        1.55
                    ]){
                        box(face - .012, y, mid, .025, .56, w - .03, black);
                        box(face - .02, y - .03, mid, .008, .3, w - .12, mat('#3b403a', .16));
                        box(face - .035, y + .2, mid, .012, .012, w - .16, handle);
                    }
                    box(face - .012, .33, mid, .025, .5, w - .016, paint);
                    box(face - .012, 2.15, mid, .025, .56, w - .016, paint);
                } else {
                    box(face - .012, 1.22, mid, .025, 2.4, w - .016, paint, furniture, .004);
                    box(face - .035, 1.15, mid + (name === 'fridge' ? -w / 2 + .06 : w / 2 - .06), .012, .5, .012, handle);
                }
                cz += w;
            }
            rectObstacle(ta.x, ta.z, ta.w, ta.d, 0, 'Tall kitchen column');
            fixtures.push({
                name: 'Fridge',
                x: ta.x,
                z: ta.z0 + .3,
                w: .6,
                d: .6,
                rotation: -Math.PI / 2
            });
            const bar = C(V.bar), bg = group(bar.x, bar.z);
            bg.name = 'Coffee corner';
            box(0, .45, 0, bar.w, .86, bar.d, paint, bg, .01);
            box(0, .9, 0, bar.w + .01, .04, bar.d + .01, quartz, bg, .006);
            for (const y of [
                1.45,
                1.85
            ])box(.15, y, 0, .3, .035, bar.d - .05, wood, upper === bg ? bg : bg, .006);
            const m = group(bar.x + .05, bar.z - .4);
            box(0, 1.1, 0, .32, .38, .42, black, m, .03);
            box(0, 1.02, .2, .2, .02, .05, brass, m);
            rectObstacle(bar.x, bar.z, bar.w, bar.d, 0, 'Coffee corner');
        }
        if (v5 === 'lux' || v5 === 'luxD' || v5 === 'luxE') { luxFurniture(v5 !== 'lux', v5 === 'luxE'); return; }
        if (v5 === 'cA' || v5 === 'cB') { conceptFurniture(v5); return; }
        if (v5 === 'v6' || v5 === 'v7') socialV6(v5 === 'v7' ? oursV7 : oursV6);
        else if (v5) socialV5();
        else {
            const rug0 = R('rug_lounge');
            wovenRug(rug0.x, rug0.z, rug0.w, rug0.d);
            const tv = R('tv'), media = group(tv.x, tv.z);
            media.name = 'Oak media wall';
            box(0, .24, 0, tv.w, .42, tv.d, wood, media, .015);
            for(let i = 0; i < 4; i++)box(-tv.w / 2 + (i + .5) * tv.w / 4, .25, tv.d / 2 + .012, tv.w / 4 - .016, .38, .022, oakFront, media, .006);
            box(0, 1.45, -tv.d / 2 + .02, tv.w, 1.6, .04, wood, media, .01);
            const diag = 1.65, sw = diag * 16 / Math.hypot(16, 9), sh = diag * 9 / Math.hypot(16, 9);
            box(0, 1.25, -tv.d / 2 + .07, sw + .03, sh + .03, .04, black, media, .01).name = 'Television';
            box(0, 1.25, -tv.d / 2 + .092, sw, sh, .006, mat('#263b40', .22), media);
            rectObstacle(tv.x, tv.z, tv.w, tv.d, 0, 'Oak media wall');
            fixtures.push({
                name: 'Television',
                x: tv.x,
                z: tv.z,
                w: sw,
                d: .045,
                rotation: 0
            });
            const so = R('sofa');
            sofa(so.x, so.z, so.w, Math.PI, linen, so.d / .9).name = 'Lounge sofa 270';
            const co = R('coffee');
            ovalCoffee(co.x, co.z, co.w, co.d);
            const ar = R('arm1');
            const arm = sofa(ar.x, ar.z, ar.d, -Math.PI / 2, olive, ar.w / .9);
            arm.name = 'Velvet armchair';
            for (const id of [
                'lamp1',
                'lamp2'
            ]){
                const l = R(id);
                floorLamp(l.x, l.z);
            }
            linenPendant(co.x, co.z);
            addLight(co.x, 2.3, co.z);
            const t = R('table'), tg = group(t.x, t.z, Math.PI / 2);
            tg.name = 'Oak dining table 240';
            box(0, .745, 0, t.d, .05, t.w, wood, tg, .02);
            for (const xx of [
                -t.d / 2 + .25,
                t.d / 2 - .25
            ])box(xx, .36, 0, .08, .72, t.w - .2, wood, tg, .01);
            rectObstacle(t.x, t.z, t.w, t.d, 0, 'Dining table');
            fixtures.push({
                name: 'Dining table',
                x: t.x,
                z: t.z,
                w: t.w,
                d: t.d,
                rotation: Math.PI / 2
            });
            for (const [id, rot] of [
                [
                    'chairsW',
                    Math.PI / 2
                ],
                [
                    'chairsE',
                    -Math.PI / 2
                ]
            ]){
                const c = R(id);
                for(let i = 0; i < 4; i++)chair(c.x, c.z0 + c.d * (i + .5) / 4, rot, cream, false, 'Dining chair');
            }
            const pe = R('pendant');
            box(pe.x, 1.62, pe.z, .05, .035, pe.d, black, upper, .01);
            box(pe.x, 1.60, pe.z, .03, .006, pe.d - .05, glow, upper);
            for (const zz of [
                pe.z0 + .15,
                pe.z1 - .15
            ])cylinder(pe.x, 2.16, zz, .003, 1.08, black, upper);
            addLight(pe.x, 1.5, pe.z, 6);
            const is = R('island'), ig = group(is.x, is.z);
            ig.name = 'Kitchen island 280';
            box(0, .44, 0, is.w - .04, .84, is.d - .04, oakFront, ig, .01);
            box(0, .05, 0, is.w - .14, .1, is.d - .14, black, ig);
            box(0, .9, 0, is.w, .04, is.d, quartz, ig, .01);
            rectObstacle(is.x, is.z, is.w, is.d, 0, 'Kitchen island');
            for (const id of [
                'spot1',
                'spot2',
                'spot3'
            ]){
                const p = R(id);
                spot(p.x, p.z);
            }
            addLight(is.x, 2.3, is.z);
            const run = R('run'), front = run.z0;
            box(run.x, .47, run.z, run.w, .84, run.d, paint);
            box(run.x, .05, front + .06, run.w - .02, .1, .03, black);
            const cuts = [
                .03,
                .55,
                .80,
                .90,
                .80,
                .60,
                .40,
                .03
            ];
            let cx = run.x0;
            cuts.forEach((w, i)=>{
                const mid = cx + w / 2;
                if (i > 0 && i < cuts.length - 1) {
                    const drawers = i === 2 || i === 1 || i === 3 ? 3 : i === 6 ? 1 : i === 5 ? 1 : 2;
                    for(let r = 0; r < drawers; r++){
                        const hh = .76 / drawers;
                        box(mid, .12 + hh * (r + .5), front - .012, w - .012, hh - .012, .022, paint, furniture, .006);
                        box(mid, .12 + hh * (r + 1) - .05, front - .03, Math.min(.3, w * .5), .012, .012, handle);
                    }
                }
                cx += w;
            });
            box(run.x, .91, run.z, run.w + .01, .04, run.d + .01, quartz, furniture, .006);
            box(run.x, 1.255, run.z1 - .012, run.w, .65, .02, quartz);
            const hobX = run.x0 + .03 + .55 + .40, sinkX = run.x0 + .03 + .55 + .80 + .90 + .40;
            box(hobX, .937, run.z, .78, .012, .5, black, furniture, .01);
            for (const xx of [
                -.2,
                .2
            ])for (const zz of [
                -.12,
                .12
            ]){
                const ring = mesh(new T.TorusGeometry(.075, .004, 5, 28), mat('#8a918a'));
                ring.rotation.x = -Math.PI / 2;
                ring.position.set(hobX + xx, .946, run.z + zz);
            }
            sink(sinkX, .93, run.z, .7, .44, Math.PI);
            box(hobX, 2.17, run.z1 - .27, .95, 1.06, .54, plaster, upper, .01).name = 'Plastered hood box';
            const sh2 = R('shelf');
            box(sh2.x, 1.55, sh2.z, sh2.w, .04, sh2.d, wood, upper, .008);
            rectObstacle(run.x, run.z, run.w, run.d, 0, 'Kitchen wall run');
            const ta = R('tall'), face = ta.x0;
            box(ta.x, 1.225, ta.z, ta.w - .02, 2.45, ta.d, paint);
            const cols = [
                [
                    'larder',
                    1.0
                ],
                [
                    'ovens',
                    .6
                ],
                [
                    'freezer',
                    .6
                ],
                [
                    'fridge',
                    .6
                ]
            ];
            let cz = ta.z0;
            for (const [name, w] of cols){
                const mid = cz + w / 2;
                if (name === 'ovens') {
                    for (const y of [
                        .95,
                        1.55
                    ]){
                        box(face - .012, y, mid, .025, .56, w - .03, black);
                        box(face - .02, y - .03, mid, .008, .3, w - .12, mat('#3b403a', .16));
                        box(face - .035, y + .2, mid, .012, .012, w - .16, handle);
                    }
                    box(face - .012, .33, mid, .025, .5, w - .016, paint);
                    box(face - .012, 2.15, mid, .025, .56, w - .016, paint);
                } else if (name === 'larder') {
                    for (const zz of [
                        -.25,
                        .25
                    ]){
                        box(face - .012, 1.22, mid + zz, .025, 2.4, .49, paint, furniture, .004);
                        box(face - .035, 1.2, mid + zz * .12, .012, .35, .012, handle);
                    }
                } else {
                    box(face - .012, 1.22, mid, .025, 2.4, w - .016, paint, furniture, .004);
                    box(face - .035, 1.15, mid + (name === 'fridge' ? -w / 2 + .06 : w / 2 - .06), .012, .5, .012, handle);
                }
                cz += w;
            }
            rectObstacle(ta.x, ta.z, ta.w, ta.d, 0, 'Tall kitchen wall');
            fixtures.push({
                name: 'Fridge',
                x: ta.x,
                z: ta.z1 - .3,
                w: .6,
                d: .6,
                rotation: -Math.PI / 2
            });
            const oa = R('oakback');
            box(oa.x, 1.225, oa.z, oa.w, 2.45, oa.d, wood, upper, .004);
            art(oa.x1 + .025, 1.55, oa.z, .7, .9, Math.PI / 2);
            for (const id of [
                'wl1',
                'wl2'
            ]){
                const w = R(id);
                box(w.x + .03, 1.7, w.z, .05, .18, .1, brass, upper, .01);
                box(w.x + .06, 1.7, w.z, .01, .12, .06, glow, upper);
            }
        }
        for (const id of [
            'desk1',
            'desk2'
        ]){
            const d = R(id);
            desk(d.x, d.z, 0, d.w, id === 'desk1' ? 'Office 1 desk' : 'Office 2 desk');
            chair(d.x, d.z1 + .32, Math.PI, sage, true, 'Desk chair');
            addLight(d.x, 2.4, d.z + .8);
        }
        const sb = R('sofabed');
        sofa(sb.x, sb.z, sb.d, -Math.PI / 2, olive, sb.w / .9).name = 'Sofa bed';
        const be = R('bed_master');
        rug(be.x, be.z - .25, be.w + 1.3, be.d + .2);
        bed(be.x, be.z, be.w, be.d - .1, Math.PI).name = 'Bed 180';
        bedside(be.x0 - .32, be.z1 - .3);
        bedside(be.x1 + .32, be.z1 - .3);
        pendant(be.x, be.z - .2, .26);
        addLight(be.x, 2.3, be.z);
        const wm = R('wardrobe_master');
        if (v5 === 'v6' || v5 === 'v7') {
            // Version 6 storage plan: built-in, painted like the walls, flush doors. One place per job:
            // coats at the only front door, household storage in the former ap.7 entrance, laundry by the bath,
            // clothes in the bedroom. Ap.7's front door is walled up.
            const built = (r, face, name, h = 2.62)=>{
                const [x0, z0, x1, z1] = r, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
                box(cx, h / 2, cz, w, h, d, ivory, furniture, .004).name = name;
                const along = face === 'N' || face === 'S' ? w : d, n = Math.max(1, Math.round(along / .5));
                for(let i = 1; i < n; i++){
                    const t = -along / 2 + along * i / n;
                    if (face === 'N') box(cx + t, h / 2, z0 - .002, .006, h - .04, .006, mat('#b9b2a4'));
                    if (face === 'S') box(cx + t, h / 2, z1 + .002, .006, h - .04, .006, mat('#b9b2a4'));
                    if (face === 'W') box(x0 - .002, h / 2, cz + t, .006, h - .04, .006, mat('#b9b2a4'));
                    if (face === 'E') box(x1 + .002, h / 2, cz + t, .006, h - .04, .006, mat('#b9b2a4'));
                }
                rectObstacle(cx, cz, w, d, 0, name);
            };
            if (v5 === 'v7') {
                // Master suite: bedroom -> walk-through dressing -> bathroom. The bedroom keeps no wardrobe wall.
                const P = oursV7.private;
                built(P.dress_w, 'E', 'Dressing: hanging + drawers 210');
                built(P.dress_e, 'W', 'Dressing: hanging + shoes 160');
                const dr = P.dresser, dx = (dr[0] + dr[2]) / 2, dz = (dr[1] + dr[3]) / 2;
                box(dx, .38, dz, dr[2] - dr[0], .72, dr[3] - dr[1], wood, furniture, .01).name = 'Low oak chest of drawers';
                for(let i = 0; i < 4; i++)box(dr[0] + (i + .5) * (dr[2] - dr[0]) / 4, .4, dr[3] + .006, (dr[2] - dr[0]) / 4 - .02, .6, .012, teak, furniture, .004);
                rectObstacle(dx, dz, dr[2] - dr[0], dr[3] - dr[1], 0, 'Chest of drawers');
                art(dx, 1.55, dr[1] + .02, 1.1, .8, 0);
                const bn = P.bench, bx = (bn[0] + bn[2]) / 2, bz = (bn[1] + bn[3]) / 2;
                box(bx, .23, bz, bn[2] - bn[0], .42, bn[3] - bn[1], linen, furniture, .04).name = 'Bench at the foot of the bed';
                rectObstacle(bx, bz, bn[2] - bn[0], bn[3] - bn[1], 0, 'Bed bench');
                loungeChair(P.armchair[0], P.armchair[1], -2.4);
                box(P.armchair[0] + .55, .75, P.armchair[1] - .45, .02, 1.5, .02, black, furniture); cylinder(P.armchair[0] + .55, 1.55, P.armchair[1] - .45, .17, .26, linen, furniture, .1);
                // Study: library wall opposite the desk, reading chair.
                const bk = P.books, kx = (bk[0] + bk[2]) / 2, kz = (bk[1] + bk[3]) / 2;
                box(kx, 1.2, kz, bk[2] - bk[0], 2.4, bk[3] - bk[1], ivory, furniture, .004).name = 'Library wall';
                for (const y of [.4, .8, 1.2, 1.6, 2.0])box(kx, y, kz - .02, bk[2] - bk[0] - .04, .025, bk[3] - bk[1] - .04, wood, furniture);
                for(let i = 0; i < 30; i++)box(bk[0] + .1 + i * .095, .55 + .4 * (i % 4), kz, .03, .26, .2, [sage, clay, cream, black][i % 4], furniture);
                rectObstacle(kx, kz, bk[2] - bk[0], bk[3] - bk[1], 0, 'Library wall');
                loungeChair(P.study_chair[0], P.study_chair[1], Math.PI / 2);
            } else built([wm.x0, wm.z0, wm.x1, wm.z1], 'S', 'Bedroom wardrobe 390, built-in');
            const hc = R('hallcloset'); built([hc.x0, hc.z0, hc.x1, hc.z1], 'E', 'Coat and shoe closet at the front door');
            const wd = v5 === 'v7' ? (()=>{ const l = oursV7.private.laundry; return { x0: l[0], z0: l[1], x1: l[2], z1: l[3] }; })() : R('wdcloset'); built([wd.x0, wd.z0, wd.x1, wd.z1], 'E', 'Laundry closet: washer + dryer');
            if (v5 === 'v7') {
                const Q = oursV7.reality;
                built(Q.shoes, 'N', 'Coats + shoes in the old ap.7 doorway (127 cm)');
                built(Q.household, 'S', 'Household storage: hoover, suitcases, linen');
                const co = Q.console; box((co[0] + co[2]) / 2, .8, (co[1] + co[3]) / 2, co[2] - co[0], .04, co[3] - co[1], wood, furniture, .01).name = 'Hall console';
                box(co[2] - .01, 1.5, (co[1] + co[3]) / 2, .02, .9, .55, mat('#c3cabd', .14, .8), furniture);
                const mi = Q.mirror; box((mi[0] + mi[2]) / 2, 1.25, (mi[1] + mi[3]) / 2, .02, 1.9, mi[3] - mi[1], mat('#c3cabd', .14, .8), furniture).name = 'Full-height mirror';
                for (const d of [Q.dist_w, Q.dist_e]) box((d[0] + d[2]) / 2, .95, (d[1] + d[3]) / 2, d[2] - d[0], .9, d[3] - d[1], mat('#e9e5dc'), furniture).name = 'Heating distributor, as measured';
            } else {
            built([7.55, 7.8, 8.0, 9.9], 'W', 'Household storage, 45 cm deep');
            built([6.7, 9.45, 7.55, 9.9], 'N', 'Household storage in the old ap.7 doorway');
            }
            box(7.3, 1.35, 10.025, .92, 2.7, .26, plaster, furniture).name = 'Ap.7 front door walled up';
            obstacle(7.3, 10.025, .92, .26, 'Walled-up door');
        } else {
        wardrobe(wm.x, wm.z, wm.w, wm.d, 0);
        for (const [id, rot] of [
            [
                'linen',
                Math.PI / 2
            ],
            [
                'wdcloset',
                Math.PI / 2
            ],
            [
                'hallcloset',
                Math.PI / 2
            ],
            [
                'coats2',
                -Math.PI / 2
            ]
        ]){
            const c = R(id);
            wardrobe(c.x, c.z, c.d, c.w, rot);
        }
        const bn = R('bench'), bg = group(bn.x, bn.z, Math.PI);
        bg.name = 'Hall bench';
        box(0, .22, 0, bn.w, .4, bn.d, wood, bg, .02);
        box(0, .44, 0, bn.w - .04, .06, bn.d - .03, linen, bg, .02);
        rectObstacle(bn.x, bn.z, bn.w, bn.d, 0, 'Hall bench');
        box(bn.x, 1.6, bn.z1 - .01, .6, .9, .02, mat('#c3cabd', .14, .8), upper);
        }
    }
    if (layout === 'ours' || layout === 'v5' || layout === 'v6' || layout === 'v7' || layout === 'cA' || layout === 'cB' || layout === 'lux' || layout === 'luxD' || layout === 'luxE') oursFurniture(layout === 'cA' || layout === 'cB' || layout === 'lux' || layout === 'luxD' || layout === 'luxE' ? layout : layout === 'v7' ? 'v7' : layout === 'v6' ? 'v6' : layout === 'v5');
    else {
        if (layout === 'suite') {
            suiteMasterSuite();
            suiteKitchen();
            suiteLiving();
        } else {
            if (layout === 'social') masterSuite();
            else luxuryLiving();
            grandKitchen();
            grandDining();
        }
        slidingWardrobe(6.93, 6.80, 1.80, .42, 'Hall coat wardrobe');
        slidingWardrobe(8.57, 3.05, 1.00, .60, 'Small hall wardrobe');
        if (layout === 'original') {
            rug(2.42, 2.44, 2.7, 2.95);
            bed(2.72, 2.24, 1.40, 2.0);
            bedside(1.64, 1.45);
            wardrobe(1.55, 4.21, 2.42, .60, Math.PI);
            desk(.39, 2.30, Math.PI / 2, 1.20);
            chair(1.10, 2.30, -Math.PI / 2, sage, true);
            art(2.64, 1.67, 1.075, 1.10, .74, 0);
            pendant(2, 2.75, .28);
            girlRoom();
        } else {
            childrenRoom();
            gamingRoom();
        }
        if (layout === 'social') socialLiving();
        else {
            rug(12.4, 1.65, 3.15, 2.64);
            bed(13.02, 1.51, 1.8, 2.1, -Math.PI / 2);
            bedside(13.62, .28);
            wardrobe(10.65, 1.25, 2.40, .60, Math.PI / 2);
            art(14.10, 1.67, 1.5, 1.2, .75, -Math.PI / 2);
            pendant(11.15, 1.5, .26);
        }
    }
    correctedBathrooms();
    if (layout !== 'ours' && layout !== 'v5' && layout !== 'v6' && layout !== 'v7' && layout !== 'cA' && layout !== 'cB' && layout !== 'lux' && layout !== 'luxD' && layout !== 'luxE') {
        box(3.05, .46, 9.49, .62, .88, .64, white, furniture, .025);
        const drum = mesh(new T.CylinderGeometry(.215, .215, .04, 32), black, furniture);
        drum.rotation.x = Math.PI / 2;
        drum.position.set(3.05, .44, 9.14);
        const drumGlass = mesh(new T.CylinderGeometry(.16, .16, .046, 32), glass, furniture);
        drumGlass.rotation.x = Math.PI / 2;
        drumGlass.position.copy(drum.position);
        box(3.08, .94, 9.49, .74, .06, .71, wood, furniture);
        obstacle(3.05, 9.49, .68, .69, 'Washing machine', true);
        box(3.70, .74, 9.58, .52, .48, .54, wood, furniture, .02);
        sphere(3.70, 1.02, 9.58, .21, white, furniture, 1, .17, 1);
        obstacle(3.70, 9.58, .55, .57, 'Utility basin', true);
        toilet(4.54, 9.22, Math.PI, 'Utility WC');
        box(5.24, .28, 7.99, .44, .50, .92, wood, furniture, .025);
        obstacle(5.24, 7.99, .46, .94, 'Entry bench', true);
        box(5.22, 1.60, 7.93, .025, .90, .72, mat('#c3cabd', .14, .8), upper);
        rug(5.67, 9.2, .77, .95);
        rug(7.35, 8.8, .74, 1.35);
        box(6.575, .045, 8.95, .28, .02, 1.20, brass);
        for (const z of [
            8.33,
            9.57
        ])box(6.57, 1.075, z, .29, 2.15, .038, wood, upper);
        box(6.57, 2.16, 8.95, .29, .05, 1.28, wood, upper);
    }
    luxuryBalconies();
    function curtains(x, z, width, rot = 0, drapes = false) {
        const g = new T.Group();
        g.position.set(x, 0, z);
        g.rotation.y = rot;
        upper.add(g);
        box(0, 2.47, 0, width + .28, .035, .035, black, g);
        const fabric = new T.MeshStandardMaterial({
            color: '#f0eadb',
            roughness: 1,
            transparent: true,
            opacity: .73,
            side: T.DoubleSide
        });
        for (const side of [
            -1,
            1
        ])for(let i = 0; i < 9; i++){
            const xx = side * (width / 2 + .02) - side * i * .045;
            box(xx, 1.27, Math.sin(i * 1.1) * .035, .052, 2.33, .035, fabric, g, .012);
        }
        if (drapes) for (const side of [
            -1,
            1
        ])for(let i = 0; i < 6; i++)box(side * (width / 2 + .14 - i * .035), 1.25, .07 + Math.sin(i) * .022, .050, 2.37, .045, linen, g, .017);
    }
    if (layout !== 'lux' && layout !== 'luxD') curtains(5.6, .08, 1.8, 0, true); // her window seat has its own café curtain
    curtains(12.6, .09, 1.8);
    curtains(.09, 3, 1.8, Math.PI / 2);
    curtains(.09, 6, 1.8, Math.PI / 2, true);
    curtains(14.11, 6.1, 1.8, Math.PI / 2, true);
    return {
        root,
        furniture,
        upper,
        ceiling,
        fixtures,
        obstacles,
        lights,
        textures,
        kitchenUnits,
        layout,
        ...getLayout(layout),
        polygons: [
            shell,
            ...balconies.map((b)=>b.points)
        ]
    };
}
