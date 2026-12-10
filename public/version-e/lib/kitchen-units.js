// Click-to-open kitchen units: hover highlight, click to open/close (250 ms ease), one HTML label per open item.
// The items come from buildHome(...).kitchenUnits (built in luxFurniture, layout D); label text lives in kitchen-labels.js.
// Picking tests a ray against each front's own box (no scene raycast, no allocations per frame).
import * as T from 'three';

const DURATION = .25; // s, open/close animation
const CLICK_SLOP = 5; // px: pointerdown -> pointerup with less movement than this is a click, more is an orbit drag
const WALK_REACH = 3.5; // m: walk mode opens only what is within reach of the crosshair
const WALK_LABEL_RANGE = 7; // m
const MAX_LABELS = 4; // never more labels than this on screen at once
const LABEL_GAP = 6; // px between labels
const POINTER = 10; // px: the label's little pointer below its box

const ease = (t)=>t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

const CSS = `
.ku-layer{position:absolute;inset:0;pointer-events:none;overflow:hidden;contain:strict}
.ku-label{position:absolute;left:0;top:0;max-width:230px;padding:5px 10px 6px;border-radius:9px;background:var(--panel,#fbfaf6);color:var(--ink,#24211d);border:1px solid var(--line,#ddd6ca);box-shadow:0 2px 10px rgba(0,0,0,.14);font:600 13px/1.25 system-ui,-apple-system,"Segoe UI",sans-serif;white-space:normal;opacity:0;visibility:hidden;transition:opacity .16s ease,visibility 0s linear .16s;will-change:transform}
.ku-label small{display:block;margin-top:1px;font-weight:400;font-size:12px;color:var(--muted,#6b645a)}
.ku-label::after{content:"";position:absolute;left:50%;bottom:-5px;width:8px;height:8px;margin-left:-5px;background:inherit;border-right:1px solid var(--line,#ddd6ca);border-bottom:1px solid var(--line,#ddd6ca);transform:rotate(45deg)}
.ku-label.on{opacity:1;visibility:visible;transition:opacity .16s ease}
.ku-dot{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:rgba(255,255,255,.92);box-shadow:0 0 0 1.5px rgba(0,0,0,.45);display:none;transition:width .12s,height .12s,margin .12s}
.ku-dot.hot{width:14px;height:14px;margin:-7px 0 0 -7px;background:rgba(255,255,255,.25);box-shadow:0 0 0 2px #fff,0 0 0 3.5px rgba(0,0,0,.35)}
`;

function makeHighlight() {
    const g = new T.Group(), geo = new T.BoxGeometry(1, 1, 1);
    const fill = new T.Mesh(geo, new T.MeshBasicMaterial({ color: '#ffd28a', transparent: true, opacity: .22, depthWrite: false, toneMapped: false }));
    const edges = new T.LineSegments(new T.EdgesGeometry(geo), new T.LineBasicMaterial({ color: '#b5782f', transparent: true, opacity: .9, toneMapped: false }));
    fill.renderOrder = edges.renderOrder = 5;
    g.add(fill, edges);
    g.name = 'KitchenUnitHighlight';
    return g;
}

export class KitchenUnits {
    items = [];
    allOpen = false;
    hover = null;
    onChange = null; // called when allOpen / availability changes (the page updates its button)
    // pointer state
    downActive = false; downX = 0; downY = 0; moved = 0;
    hoverPending = false; hoverX = 0; hoverY = 0;
    animating = false; shadowDirty = false; dotOn = false; dotHot = false; cursorOn = false;
    // scratch, reused every frame
    _rc = new T.Raycaster(); _local = new T.Ray(); _inv = new T.Matrix4(); _hit = new T.Vector3(); _v = new T.Vector3(); _ndc = new T.Vector2(); _size = new T.Vector2();
    _cand = []; _rects = new Float64Array(MAX_LABELS * 4);

    constructor(scene) {
        this.s = scene;
        const canvas = scene.renderer.domElement, o = { signal: scene.abort.signal };
        if (!document.getElementById('ku-style')) { const st = document.createElement('style'); st.id = 'ku-style'; st.textContent = CSS; document.head.appendChild(st); }
        this.layer = document.createElement('div'); this.layer.className = 'ku-layer';
        this.dot = document.createElement('div'); this.dot.className = 'ku-dot';
        this.layer.appendChild(this.dot);
        scene.host.appendChild(this.layer);
        this.highlights = [makeHighlight(), makeHighlight(), makeHighlight(), makeHighlight()];
        canvas.addEventListener('pointerdown', this.onDown, o);
        canvas.addEventListener('pointermove', this.onMove, o);
        canvas.addEventListener('pointerup', this.onUp, o);
        canvas.addEventListener('pointercancel', this.onCancel, o);
        canvas.addEventListener('pointerleave', this.onLeave, o);
        document.addEventListener('mousemove', this.onLockedMove, o);
    }

    get has() { return this.items.length > 0; }

    // called with every new home (constructor and setLayout), before the old one is disposed
    attach(home) {
        this.setHover(null);
        for (const it of this.items) it.el?.remove();
        this.items = home.kitchenUnits || [];
        this.allOpen = false;
        for (const it of this.items) {
            Object.assign(it, { t: 0, target: 0, pinnedAt: 0, score: 0, sx: 0, sy: 0, want: false, shown: false, px: NaN, py: NaN, w: 0, h: 0, el: null });
            for (const f of it.fronts) for (const m of [f.hit, f.cap]) if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
            if (it.label) {
                const el = document.createElement('div'); el.className = 'ku-label';
                el.append(it.label);
                if (it.sub) { const s = document.createElement('small'); s.textContent = it.sub; el.appendChild(s); }
                this.layer.appendChild(el); it.el = el;
            }
        }
        for (const it of this.items) if (it.el) { it.w = it.el.offsetWidth; it.h = it.el.offsetHeight; } // one layout pass
        this.onChange?.();
    }

    toggle(it, open = !it.target) {
        it.target = open ? 1 : 0;
        it.pinnedAt = open ? performance.now() : 0;
        this.animating = true;
    }

    setAll(open) {
        this.allOpen = open;
        for (const it of this.items) { it.target = open ? 1 : 0; it.pinnedAt = 0; }
        this.animating = true;
        this.onChange?.();
    }

    // ---------------- pointer input
    onDown = (e)=>{
        if (e.button !== 0) return;
        this.downActive = true; this.downX = e.clientX; this.downY = e.clientY; this.moved = 0;
    };
    onMove = (e)=>{
        if (this.downActive) {
            const d = Math.hypot(e.clientX - this.downX, e.clientY - this.downY);
            if (d > this.moved) this.moved = d;
            if (this.moved >= CLICK_SLOP && this.s.mode !== 'walk') this.setHover(null);
        } else if (this.s.mode !== 'walk' && e.pointerType !== 'touch') {
            this.hoverX = e.clientX; this.hoverY = e.clientY; this.hoverPending = true;
        }
    };
    onLockedMove = (e)=>{ if (this.downActive && document.pointerLockElement === this.s.renderer.domElement) this.moved += Math.abs(e.movementX) + Math.abs(e.movementY); };
    onUp = (e)=>{
        if (!this.downActive || e.button !== 0) return;
        this.downActive = false;
        if (this.moved < CLICK_SLOP) this.click(e.clientX, e.clientY);
    };
    onCancel = ()=>{ this.downActive = false; };
    onLeave = ()=>{ if (this.s.mode !== 'walk' && !this.downActive) { this.hoverPending = false; this.setHover(null); } };

    click(cx, cy) {
        if (!this.items.length) return;
        const walk = this.s.mode === 'walk';
        if (walk && !this.s.immersive) return;
        if (walk && document.pointerLockElement === this.s.renderer.domElement) this._ndc.set(0, 0);
        else this.toNdc(cx, cy);
        const it = this.pick(this._ndc, walk);
        if (it) { this.toggle(it); this.setHover(it); }
    }

    toNdc(cx, cy) {
        const r = this.s.renderer.domElement.getBoundingClientRect();
        this._ndc.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1);
    }

    // ---------------- picking: ray against each front's box (walk: fronts only, within reach, facing the viewer; orbit/plan: fronts + top strips)
    pick(ndc, walk) {
        if (!this.items.length || !this.s.home.furniture.visible) return null;
        this._rc.setFromCamera(ndc, this.s.camera);
        const ray = this._rc.ray;
        let best = null, bestD = walk ? WALK_REACH : Infinity;
        for (const it of this.items) {
            if (walk && it.normal.dot(ray.direction) > .05) continue;
            for (const f of it.fronts) {
                let d = this.hitDistance(ray, f.hit);
                if (d < bestD) { bestD = d; best = it; }
                if (!walk && f.cap !== f.hit) { d = this.hitDistance(ray, f.cap); if (d < bestD) { bestD = d; best = it; } }
            }
        }
        return best;
    }
    hitDistance(ray, mesh) {
        this._inv.copy(mesh.matrixWorld).invert();
        this._local.copy(ray).applyMatrix4(this._inv);
        if (!this._local.intersectBox(mesh.geometry.boundingBox, this._hit)) return Infinity;
        return this._hit.applyMatrix4(mesh.matrixWorld).distanceTo(ray.origin);
    }

    setHover(it) {
        if (it === this.hover) return;
        for (const h of this.highlights) h.removeFromParent();
        this.hover = it;
        if (it) for (let i = 0; i < it.fronts.length && i < this.highlights.length; i++) {
            const f = it.fronts[i], h = this.highlights[i], b = f.hl;
            h.position.set(b[0], b[1], b[2]); h.scale.set(b[3], b[4], b[5]);
            f.inner.add(h);
        }
        const pointer = !!it && this.s.mode !== 'walk';
        if (pointer !== this.cursorOn) { this.cursorOn = pointer; this.s.renderer.domElement.style.cursor = pointer ? 'pointer' : ''; }
    }

    // ---------------- per frame
    update(dt) {
        const walk = this.s.mode === 'walk', locked = walk && this.s.immersive;
        const dot = locked && this.items.length > 0;
        if (dot !== this.dotOn) { this.dotOn = dot; this.dot.style.display = dot ? 'block' : 'none'; }
        if (!this.items.length) return;
        // animation
        if (this.animating) {
            let still = true;
            const step = dt / DURATION;
            for (const it of this.items) {
                if (it.t === it.target) continue;
                it.t = it.target > it.t ? Math.min(1, it.t + step) : Math.max(0, it.t - step);
                this.apply(it);
                if (it.t !== it.target) still = false;
            }
            if (still) { this.animating = false; this.shadowDirty = true; }
        } else if (this.shadowDirty) { this.shadowDirty = false; this.s.renderer.shadowMap.needsUpdate = true; }
        // hover
        if (walk) {
            this.s.camera.updateMatrixWorld(); // animate() moved the camera this frame; render() has not updated it yet
            this._ndc.set(0, 0);
            const it = locked ? this.pick(this._ndc, true) : null;
            this.setHover(it);
            const hot = !!it;
            if (hot !== this.dotHot) { this.dotHot = hot; this.dot.classList.toggle('hot', hot); }
        } else if (this.hoverPending && !this.downActive) {
            this.hoverPending = false;
            this.toNdc(this.hoverX, this.hoverY);
            this.setHover(this.pick(this._ndc, false));
        }
        this.updateLabels(walk);
    }

    apply(it) {
        const e = ease(it.t);
        for (const f of it.fronts) {
            if (f.kind === 'drawer' || f.kind === 'pullout') f.node.position.z = e * f.out;
            else if (f.kind === 'door') f.node.rotation.y = e * f.angle;
            else if (f.kind === 'flap') f.node.rotation.x = e * f.angle;
            const vis = it.t > 0;
            if (f.show[0].visible !== vis) { f.show[0].visible = vis; f.show[1].visible = vis; }
        }
    }

    // labels: only open items; at most MAX_LABELS, hovered first, then the most recently clicked, then the most central; never overlapping
    updateLabels(walk) {
        const cam = this.s.camera, cand = this._cand, rects = this._rects, v = this._v;
        this.s.renderer.getSize(this._size);
        const W = this._size.x, H = this._size.y, visible = this.s.home.furniture.visible;
        let n = 0;
        for (const it of this.items) {
            it.want = false;
            if (!it.el || !visible || it.target === 0 || it.t < .5) continue;
            if (walk) {
                if (it.anchor.distanceTo(cam.position) > WALK_LABEL_RANGE) continue;
                v.copy(cam.position).sub(it.anchor);
                if (v.dot(it.normal) < 0) continue; // looking at its back
            }
            v.copy(it.anchor).project(cam);
            if (v.z > 1 || v.z < -1 || v.x < -1.05 || v.x > 1.05 || v.y < -1.05 || v.y > 1.05) continue;
            it.sx = (v.x + 1) * .5 * W; it.sy = (1 - v.y) * .5 * H;
            it.score = v.x * v.x + v.y * v.y - (it === this.hover ? 1e4 : 0) - (it.pinnedAt ? 1e3 + it.pinnedAt * 1e-6 : 0);
            cand[n++] = it;
        }
        for (let i = 1; i < n; i++) { const c = cand[i]; let j = i - 1; while (j >= 0 && cand[j].score > c.score) { cand[j + 1] = cand[j]; j--; } cand[j + 1] = c; } // insertion sort, no allocation
        let placed = 0;
        for (let i = 0; i < n && placed < MAX_LABELS; i++) {
            const it = cand[i];
            if (!it.w) { it.w = it.el.offsetWidth; it.h = it.el.offsetHeight; }
            const x0 = it.sx - it.w / 2, y0 = it.sy - it.h - POINTER, x1 = x0 + it.w, y1 = y0 + it.h;
            let free = true;
            for (let k = 0; k < placed; k++) {
                const r = k * 4;
                if (x0 < rects[r + 2] + LABEL_GAP && x1 + LABEL_GAP > rects[r] && y0 < rects[r + 3] + LABEL_GAP && y1 + LABEL_GAP > rects[r + 1]) { free = false; break; }
            }
            if (!free) continue;
            const r = placed * 4; rects[r] = x0; rects[r + 1] = y0; rects[r + 2] = x1; rects[r + 3] = y1; placed++;
            it.want = true;
            const px = Math.round(x0), py = Math.round(y0);
            if (px !== it.px || py !== it.py) { it.px = px; it.py = py; it.el.style.transform = `translate3d(${px}px,${py}px,0)`; }
        }
        for (let i = 0; i < n; i++) cand[i] = null;
        for (const it of this.items) if (it.el && it.want !== it.shown) { it.shown = it.want; it.el.classList.toggle('on', it.want); }
    }
}
