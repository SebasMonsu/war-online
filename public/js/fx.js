// Faíscas de espada, poeira, espuma e fogos de artifício.
import * as THREE from 'three';
const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));

class Particles {
  constructor(scene, n, additive) {
    this.n = n; this.i = 0; this.p = Array.from({ length: n }, () => ({ life: 0 })); this.live = 0;
    const g = this.g = new THREE.BufferGeometry();
    this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 4); this.siz = new Float32Array(n * 2);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('c', new THREE.BufferAttribute(this.col, 4)); g.setAttribute('s', new THREE.BufferAttribute(this.siz, 2));
    this.m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { h: { value: 800 } },
      vertexShader: 'attribute vec4 c; attribute vec2 s; varying vec4 vc; varying float r; uniform float h; void main(){ vc=c; r=s.y; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(420., s.x*h/-m.z); }',
      fragmentShader: `varying vec4 vc; varying float r;
        float h2(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
        void main(){ vec2 q=gl_PointCoord*2.-1.; float d=length(q); float ca=cos(r),sa=sin(r); q=mat2(ca,-sa,sa,ca)*q; float n=n2(q*2.3+r*7.)*.6+n2(q*5.+r*3.)*.4;
        float a=smoothstep(1.,.15,d+(n-.5)*.7); if(a*vc.a<.004)discard; gl_FragColor=vec4(vc.rgb*(${additive ? '1.' : '.65+n*.6'}),a*vc.a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }`,
    });
    this.o = new THREE.Points(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = additive ? 6 : 5; scene.add(this.o);
  }
  add(o) { const p = this.p[this.i]; this.i = (this.i + 1) % this.n; Object.assign(p, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, drag: 1.5, s0: 1, s1: 2, a: 1, r: rnd(6.3), vr: rnd(-1, 1), c0: [1, 1, 1], c1: null }, o); p.max = p.life; }
  update(dt) {
    for (let i = 0; i < this.n; i++) {
      const p = this.p[i]; if (p.life <= 0) { this.siz[i * 2] = 0; this.col[i * 4 + 3] = 0; continue; }
      p.life -= dt; const k = 1 - Math.max(0, p.life) / p.max, d = Math.exp(-p.drag * dt);
      p.vx *= d; p.vz *= d; p.vy = p.vy * d - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.vr * dt;
      if (p.y < .9 && p.g > 0) { p.y = .9; p.vy *= -.3; }
      this.pos[i * 3] = p.x; this.pos[i * 3 + 1] = p.y; this.pos[i * 3 + 2] = p.z;
      const c1 = p.c1 || p.c0, kc = p.hot ? Math.min(1, k * p.hot) : k; for (let j = 0; j < 3; j++) this.col[i * 4 + j] = p.c0[j] + (c1[j] - p.c0[j]) * kc;
      this.col[i * 4 + 3] = p.a * Math.min(1, k * 12) * (1 - k) ** (p.hot ? .8 : 1.2); this.siz[i * 2] = p.s0 + (p.s1 - p.s0) * Math.sqrt(k); this.siz[i * 2 + 1] = p.r;
    }
    for (const a of ['position', 'c', 's']) this.g.attributes[a].needsUpdate = true;
  }
}

export class FX {
  constructor(scene, top) {
    this.scene = scene; this.top = top; this.shake = 0; this.density = 1;
    this.fire = new Particles(scene, 1400, true); this.smoke = new Particles(scene, 700, false);
    this.lights = Array.from({ length: 2 }, () => { const l = new THREE.PointLight(0xffa040, 0, 26, 1.6); scene.add(l); return l; });
    this.deb = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.13, 0), new THREE.MeshStandardMaterial({ color: 0x3a2c1e, roughness: 1 }), 90); this.deb.frustumCulled = false; this.deb.castShadow = true; scene.add(this.deb);
    this.d = Array.from({ length: 90 }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler() })); this.di = 0;
    const ring = new THREE.RingGeometry(.82, 1, 48).rotateX(-Math.PI / 2);
    this.rings = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: 0xffe0b0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); m.visible = false; m.life = 0; scene.add(m); return m; });
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    for (let i = 0; i < 240; i++) { const a = rnd(6.3), d = rnd() ** .7 * 52, r = rnd(3, 13) * (1 - d / 75); x.fillStyle = `rgba(10,7,4,${.16 * (1 - d / 62)})`; x.beginPath(); x.arc(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, r, 0, 7); x.fill(); }
    const st = new THREE.CanvasTexture(c), pg = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.scorch = Array.from({ length: 28 }, () => { const m = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: st, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.life = 0; m.visible = false; m.renderOrder = 2; scene.add(m); return m; }); this.si = 0;
    this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.one = new THREE.Vector3(1, 1, 1); this.zero = new THREE.Vector3(0, 0, 0);
  }
  explode(p, s = 1, water = false) {
    const n = Math.round(12 * s * this.density), { x, z } = p, y = p.y ?? this.top;
    for (let i = 0; i < n; i++) { const a = rnd(6.3), e = rnd(.2, 1.45), v = rnd(1.5, 7) * Math.sqrt(s); this.fire.add({ x, y: y + .2, z, vx: Math.cos(a) * Math.cos(e) * v, vy: Math.sin(e) * v * 1.1, vz: Math.sin(a) * Math.cos(e) * v, drag: 3.2, life: rnd(.35, 1), s0: .5 * s, s1: rnd(1.3, 2.7) * s, a: .5, c0: [2.4, .95, .2], c1: [.75, .1, .01] }); }
    this.fire.add({ x, y: y + .6, z, life: .13, s0: 2 * s, s1: 5 * s, c0: [2.6, 1.7, .8], a: .8 });
    for (let i = 0; i < 16 * s * this.density; i++) { const a = rnd(6.3), v = rnd(4, 11); this.fire.add({ x, y: y + .2, z, vx: Math.cos(a) * v * .7, vy: rnd(3, 9), vz: Math.sin(a) * v * .7, g: 13, drag: .6, life: rnd(.5, 1.2), s0: .22, s1: .06, c0: [6, 3.4, 1], c1: [2, .4, .05] }); }
    // bola de fogo que esfria e vira coluna de fumaça
    for (let i = 0; i < 22 * s * this.density; i++) { const a = rnd(6.3), v = rnd(.6, 4.2) * Math.sqrt(s), g = water ? .72 : rnd(.03, .13), fire = !water || i % 3 === 0; this.smoke.add({ x: x + Math.cos(a) * .3, y: y + .4, z: z + Math.sin(a) * .3, vx: Math.cos(a) * v, vy: rnd(1.5, 6) * Math.sqrt(s), vz: Math.sin(a) * v, drag: 1.7, g: -.9, life: rnd(1.1, 3), s0: .9 * s, s1: rnd(2.8, 5) * s, a: .9, vr: rnd(-.6, .6), hot: 5, c0: fire ? [2.6, rnd(.55, 1), .08] : [g, g, g], c1: [g + .05, g + .045, g + .04] }); }
    for (let i = 0; i < 7 * s && !water; i++) { const d = this.d[this.di]; this.di = (this.di + 1) % this.d.length; const a = rnd(6.3); d.life = rnd(1.2, 2.4); d.p.set(x, y + .2, z); d.v.set(Math.cos(a) * rnd(1, 5), rnd(3, 8), Math.sin(a) * rnd(1, 5)); d.s = rnd(.5, 1.5); }
    const l = this.lights.reduce((a, b) => (a.intensity < b.intensity ? a : b)); l.position.set(x, y + 1.6, z); l.intensity = 80 * s;
    const r = this.rings.find((q) => q.life <= 0); if (r) { r.life = r.max = .42; r.size = 4.6 * s; r.position.set(x, y + .08, z); r.visible = true; }
    if (!water) { const c = this.scorch[this.si]; this.si = (this.si + 1) % this.scorch.length; c.position.set(x, this.top + .02 + this.si * .0006, z); c.scale.setScalar(3.1 * s); c.rotation.y = rnd(6.3); c.life = 22; c.visible = true; }
    this.shake = Math.min(1.5, this.shake + .42 * s);
  }
  /** Faíscas do choque entre espadas e escudos. */
  clash(p, s = 1) {
    this.fire.add({ x: p.x, y: p.y, z: p.z, life: .1, s0: .5 * s, s1: 1 * s, a: .8, c0: [3.4, 3.1, 2.4] });
    for (let i = 0; i < 9 * s * this.density; i++) { const a = rnd(6.3), v = rnd(1.5, 5); this.fire.add({ x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * v, vy: rnd(.5, 4), vz: Math.sin(a) * v, g: 11, drag: .8, life: rnd(.2, .5), s0: .15, s1: .04, c0: [5, 3.8, 1.8], c1: [2.4, .8, .1] }); }
  }
  dust(p, s = 1) { this.smoke.add({ x: p.x + rnd(-.1, .1), y: this.top + .1, z: p.z + rnd(-.1, .1), vx: rnd(-.4, .4), vy: rnd(.2, .6), vz: rnd(-.4, .4), life: rnd(.5, .9), s0: .2 * s, s1: .9 * s, a: .3, c0: [.5, .42, .3] }); }
  update(dt) {
    this.fire.update(dt); this.smoke.update(dt); this.shake *= Math.exp(-6 * dt);
    for (const l of this.lights) l.intensity *= Math.exp(-9 * dt);
    this.d.forEach((d, i) => { if (d.life > 0) { d.life -= dt; d.v.y -= 15 * dt; d.p.addScaledVector(d.v, dt); if (d.p.y < this.top + .06) { d.p.y = this.top + .06; d.v.multiplyScalar(.45); d.v.y = Math.abs(d.v.y); } d.r.x += d.v.length() * dt; d.r.z += d.v.length() * dt * .7; this.M.compose(d.p, this.Q.setFromEuler(d.r), this.one.setScalar(d.s * Math.min(1, d.life * 2))); this.deb.setMatrixAt(i, this.M); } else if (d.s !== 0) { d.s = 0; this.M.makeScale(0, 0, 0); this.deb.setMatrixAt(i, this.M); } }); this.deb.instanceMatrix.needsUpdate = true;
    for (const r of this.rings) if (r.life > 0) { r.life -= dt; const k = 1 - r.life / r.max; r.scale.setScalar(.3 + r.size * Math.sqrt(k)); r.material.opacity = .5 * (1 - k); r.visible = r.life > 0; }
    for (const s of this.scorch) if (s.life > 0) { s.life -= dt; s.material.opacity = Math.min(.9, s.life / 6); s.visible = s.life > 0; }
  }
}
