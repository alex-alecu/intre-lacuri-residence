import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rooms, shell, balconies } from './plan.js';
import { getLayout } from './layouts.js';
import { KITCHEN_LABELS } from './kitchen-labels.js';
export function buildHome(artwork) {
    const root = new T.Group(), furniture = new T.Group(), upper = new T.Group(), ceiling = new T.Group();
    root.add(furniture, upper, ceiling);
    upper.visible = false;
    ceiling.visible = false;
    const fixtures = [];
    const obstacles = [], lights = [], textures = [];
    const kitchenUnits = []; // click-to-open kitchen items (filled by luxFurniture; see kitchen-units.js)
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
    const cream = mat('#eee5d6', .98);
    cream.map = linen.map;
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
    for (const r of rooms.filter((r)=>['bath', 'bath-right'].includes(r.id)))box(r.x + r.w / 2, .014, r.z + r.d / 2, r.w, .027, r.d, tile);
    for (const r of rooms.filter((r)=>['bath', 'bath-right'].includes(r.id))){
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
                const leaf = new T.Group();
                leaf.position.x = -w / 2 + .02;
                leaf.rotation.y = (o.swing === 'reverse' ? 1 : -1) * Math.PI * .49;
                g.add(leaf);
                box(w / 2 - .04, 1.025, 0, w - .08, 2.05, .04, o.balcony ? glass : mat('#c1ae8f'), leaf).name = 'Open door leaf';
                box(w - .15, 1.03, .05, .1, .025, .03, black, leaf);
            }
            cursor = o.b;
        }
        part(cursor, end);
    }
    wall('x', .8, -.4, 3.6, .4, [
        {
            a: .5,
            b: 1.4,
            kind: 'door',
            h: 2.2,
            swing: 'reverse'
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
        ]
    ]){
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
    function art(x, y, z, w, h, rot = 0) {
        const g = new T.Group();
        g.position.set(x, y, z);
        g.rotation.y = rot;
        upper.add(g);
        box(0, 0, 0, w + .06, h + .06, .035, wood, g);
        box(0, 0, .025, w, h, .015, mat('#e6ddc6'), g);
        const disk = mesh(new T.CircleGeometry(w * .23, 40), mat('#a76d54'), g);
        disk.position.set(-w * .16, h * .13, .037);
        const disk2 = mesh(new T.CircleGeometry(w * .34, 40), mat('#7c8667'), g);
        disk2.scale.y = .6;
        disk2.position.set(w * .17, -h * .3, .041);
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
    function bed(x, z, w, d, rot = 0) {
        const g = group(x, z, rot), h = .43;
        box(0, h - .12, 0, w + .13, .26, d + .12, wood, g, .045);
        box(0, h + .06, 0, w, .24, d, linen, g, .1);
        box(0, .67, -d / 2 - .045, w + .18, 1.25, .12, sage, g, .04);
        box(0, h + .195, d * .18, w + .015, .10, d * .63, mat('#d2c9b4'), g, .065);
        for(let i = 0; i < 2; i++)box((i ? 1 : -1) * w * .24, h + .23, -d * .31, w * .43, .18, .43, linen, g, .1);
        box(0, h + .25, d * .36, w + .04, .035, .43, mat('#a1866b'), g, .035);
        rectObstacle(x, z, w + .18, d + .21, rot, 'Bed');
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
    const addLight = (x, y, z, range = 5)=>{
        const l = new T.PointLight('#ffe1af', 1.2, range, 2);
        l.position.set(x, y, z);
        root.add(l);
        lights.push(l);
    };
    // Every rectangle below is [x0, z0, x1, z1].
    function luxFurniture() {
        const C = (r)=>({ x: (r[0] + r[2]) / 2, z: (r[1] + r[3]) / 2, w: r[2] - r[0], d: r[3] - r[1], x0: r[0], z0: r[1], x1: r[2], z1: r[3] });
        const seam = mat('#9c8466'), sageDeep = mat('#7c8766', .8), kOak = mat('#efdcc0', .6), kFlute = mat('#dcc4a2', .58), kWhite = mat('#efece6', .72), kStone = mat('#f1ede6', .4), jute = mat('#c8b48d', 1), paper = mat('#f6eedd', .95), boucle = mat('#efe8da', 1), zellige = mat('#ece6db', .3), terracotta = mat('#b8775a', .9);
        jute.map = linen.map; boucle.map = linen.map;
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

        // ================= walls
        for (const r of [[3.85, 1.0, 3.98, 3.04], [3.98, 3.04, 4.60, 3.16], [5.45, 3.04, 6.06, 3.16], [6.06, 3.04, 8.0, 3.16], [6.06, 3.16, 6.18, 5.70],
            [6.06, 5.60, 6.90, 5.70], [7.65, 5.60, 8.0, 5.70], [6.45, 5.70, 6.70, 6.80], [8.0, 5.575, 8.25, 5.72], [8.0, 6.62, 8.25, 7.75], [6.85, 9.90, 7.75, 10.12],
            [8.25, 2.40, 9.20, 2.50], [9.95, 2.40, 10.25, 2.50], [10.10, 0.0, 10.25, 2.70], [10.10, 3.50, 10.25, 3.75], [10.10, 3.60, 14.20, 3.75],
            [10.10, 3.75, 10.25, 5.15], [10.10, 5.95, 10.25, 8.0], [6.45, 9.27, 6.70, 9.90],
            [7.75, 3.70, 8.0, 5.60], [0.0, 1.0, 0.25, 1.45], [0.0, 7.5, 0.25, 8.0], [13.95, 7.6, 14.2, 8.0], [4.13, 7.75, 5.0, 8.18], [4.0, 7.75, 4.13, 8.18]])wallPiece(r);
        // lintels over plain doors (leaves left off so the walk stays free)
        for (const [ax, p, a, b, t] of [['x', 3.10, 4.60, 5.45, .12], ['x', 5.65, 6.90, 7.65, .10], ['z', 10.175, 2.70, 3.50, .15], ['x', 2.45, 9.20, 9.95, .10]]){
            const mid = (a + b) / 2, w = b - a;
            box(ax === 'x' ? mid : p, 2.55, ax === 'x' ? p : mid, ax === 'x' ? w : t, .3, ax === 'x' ? t : w, plaster, upper);
        }
        // arches: night door D4 and the bedroom door D5 (the hall portal is gone: the hall opens straight into the clearing)
        archHead('z', 8.125, 5.72, 6.62, 2.1, 2.7, .25);
        archHead('z', 10.175, 5.15, 5.95, 2.1, 2.7, .15);

        // ================= kitchen: light-oak cooking wall, fridge column closing it, one cream block round the pipe box, racetrack island on X 2.05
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
                    { id: 'trundle', rect: [7.10, .25, 7.95, 2.15], face: W, y0: .03, y1: .19, kind: 'drawer', out: .85, fill: 0, seed: 0 },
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

        // ================= the table: racetrack light oak 230x115 (to 290), centred on X 2.05 like island, pendants and cove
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

        // ================= lounge: calm sage-limewash TV wall with an art TV, 290 L-sofa with 1.02 to the wall, low book ledge behind it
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

        // ================= clearing: one symmetric cream coffee wall, oak-lined arched niche in the middle, doors either side (cups | games)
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

        // ================= her office: desk 160x100 facing W, reading daybed (also the guest bed) by the east window
        bigDesk([3.98, 0.75, 4.98, 2.35], 'W', 'Her desk 160x100');
        chair(5.4, 1.55, -Math.PI / 2, mat('#d9cdb8', .95), true, 'Desk chair');
        // A 90x200 reading daybed along the east wall by the window is also the guest bed:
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
        box(5.95, .012, 1.65, 2.0, .015, 1.5, jute, furniture, .05); pendant(5.6, 1.55, .25);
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
    luxFurniture();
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
    curtains(5.6, .08, 1.8, 0, true);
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
        layout: 'luxE',
        ...getLayout(),
        polygons: [
            shell,
            ...balconies.map((b)=>b.points)
        ]
    };
}
