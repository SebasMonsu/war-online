// Tabuleiro 3D: mesa, mar, territórios em relevo, tropas, câmera e seleção.
import * as THREE from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { TERR, MAPAS, MALVINAS, contTerrs } from '/shared/map.js';
import { mergedFigure, usaFicha, usaAntigo } from './figures.js';
import { monumentos, barca } from './egito.js';
import { FX } from './fx.js';
import { Vida } from './vida.js';

export const TOP = .8; // altura do chão dos territórios
export const SIZE = 1.15; // tamanho único dos bonecos
const NEUTRAL = '#8d8672', MAX_MEN = 3000;
const load = (l, u) => new Promise((a, b) => l.load(u, a, undefined, b));
const ease = (k) => (k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);

function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
const wood = (base, dark) => { const t = canvasTex(1024, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let i = 0; i < 520; i++) { const y = Math.random() * h, a = Math.random() * .16; x.strokeStyle = Math.random() < .7 ? dark : '#c99a63'; x.globalAlpha = a; x.lineWidth = Math.random() * 2.4; x.beginPath(); x.moveTo(0, y); for (let k = 0; k <= w; k += 64) x.lineTo(k, y + Math.sin(k / 170 + i) * 3 + Math.sin(k / 63 + i * 2) * 1.2); x.stroke(); } }); t.colorSpace = THREE.SRGBColorSpace; return t; };
function waves(n = 256) { // mapa de normais que se repete, para o brilho da água
  const H = new Float32Array(n * n), W = Array.from({ length: 26 }, () => { const k = 1 + Math.floor(Math.random() * 9), l = Math.floor(Math.random() * 15) - 7; return [k, l, Math.random() * 6.3, 1 / Math.hypot(k, l) ** .9]; });
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (const [a, b, p, m] of W) H[y * n + x] += Math.sin((a * x + b * y) / n * Math.PI * 2 + p) * m;
  return canvasTex(n, n, (c) => { const d = c.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, dx = H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n], dy = H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x], v = new THREE.Vector3(-dx * 4, -dy * 4, 1).normalize(); d.data.set([v.x * 127 + 128, v.y * 127 + 128, v.z * 127 + 128, 255], i * 4); } c.putImageData(d, 0, 0); });
}

export class Board {
  constructor(el, labels) { this.el = el; this.labels = labels; this.own = {}; this.n = {}; this.hi = {}; this.away = {}; this.ups = new Set(); this.last = performance.now(); this.time = 0; this.autoCam = true; this.lastTouch = 0; }

  async init(progress = () => {}) {
    const R = this.r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
    this.el.append(R.domElement);
    const S = this.s = new THREE.Scene(); S.background = new THREE.Color(0x030303);
    this.cam = new THREE.PerspectiveCamera(38, 1, 1, 500);
    const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .35;
    const tl = new THREE.TextureLoader();
    this.maps = {}; this.pega = (id) => (this.maps[id] ??= Promise.all([fetch(MAPAS[id].arq[0]).then((r) => (r.ok ? r.json() : Promise.reject(new Error('mapa ' + id)))), load(tl, MAPAS[id].arq[1]), load(tl, MAPAS[id].arq[2])]).then(([map, ter, edge]) => { ter.colorSpace = THREE.SRGBColorSpace; ter.anisotropy = 8; return { map, ter, edge }; }).catch((e) => { delete this.maps[id]; throw e; }));
    const { map, ter, edge } = await this.pega('mundo');
    progress(.6); this.map = this.mundo = map; this.mapa = 'mundo'; this.ids = MAPAS.mundo.ids;
    this.W = map.w; this.H = map.h;
    // luz de luminária sobre a mesa
    const sun = this.sun = new THREE.DirectionalLight(0xffe6c4, 2.7); sun.position.set(-46, 74, -34); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
    Object.assign(sun.shadow.camera, { left: -88, right: 88, top: 58, bottom: -58, near: 10, far: 190 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; S.add(sun);
    S.add(new THREE.HemisphereLight(0xbfd4e6, 0x4a3826, .75));
    this.scenery(ter); this.lands(ter, edge); this.troops(); this.makeLabels(); this.tags();
    this.fx = new FX(S, TOP); 
    const C = this.ctl = new MapControls(this.cam, R.domElement);
    Object.assign(C, { enableDamping: true, dampingFactor: .09, minDistance: 14, maxDistance: 175, maxPolarAngle: 1.22, minPolarAngle: .12, zoomToCursor: true, screenSpacePanning: false });
    { const el = R.domElement, touch = () => { this.lastTouch = performance.now(); this.fly = null; }; let d = null; // só arrastar ou aproximar conta como mexer na câmera; clicar não
      el.addEventListener('pointerdown', (e) => { d = [e.clientX, e.clientY]; }); addEventListener('pointerup', () => { d = null; }); el.addEventListener('pointermove', (e) => { if (d && Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 9) touch(); }); el.addEventListener('wheel', touch, { passive: true }); }
    this.composer = null; this.setQuality('alta'); this.resize(); this.home(0);
    try { this.vida = new Vida(this); this.vida.barco = () => this.boat(); this.vida.barca = barca; this.vida.mapa(ter); this.vida.liga(this.q !== 'baixa'); } catch (e) { console.error('enfeites:', e); this.vida = null; } // sem enfeites o jogo continua igual
    new ResizeObserver(() => this.resize()).observe(this.el);
    this.pointer(); progress(1);
    R.setAnimationLoop(() => this.frame());
  }

  scenery(ter) {
    const S = this.s, { W, H } = this;
    this.wn = waves(); this.wn.repeat.set(15, 7);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(W, H).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: ter, normalMap: this.wn, normalScale: new THREE.Vector2(.17, .17), roughness: .6, metalness: 0 }));
    { const c = document.createElement('canvas'); c.width = c.height = 2; this.costa = { value: new THREE.CanvasTexture(c) }; this.uT = { value: 0 }; } // espuma que chega às praias em ondas
    sea.material.onBeforeCompile = (sh) => { sh.uniforms.uCosta = this.costa; sh.uniforms.uT = this.uT; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
 uniform sampler2D uCosta; uniform float uT; float hh(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);} float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
 vec2 mw=vMapUv*vec2(${W.toFixed(1)},${H.toFixed(1)}); float cd=texture2D(uCosta,vMapUv).r, rr=nn(mw*1.7+uT*.12), on=fract(cd*2.6-uT*.13+rr*.35); float fo=smoothstep(.72,.97,on)*smoothstep(.06,.4,cd)+smoothstep(.36,.62,cd+rr*.12)*.55; diffuseColor.rgb=mix(diffuseColor.rgb*(1.+.10*(nn(mw*.5-uT*.08)-.5)),vec3(.86,.93,.92),clamp(fo*(1.-smoothstep(.68,.92,cd))*(.45+.55*nn(mw*4.5-uT*.3)),0.,1.)*.5);`); };
    this.sea = sea; sea.receiveShadow = true; S.add(sea);
    const wt = wood('#5a3319', '#2a1408'), wm = new THREE.MeshStandardMaterial({ map: wt, roughness: .8 }), b = 3, h = 2.4;
    for (const [w, d, x, z] of [[W + b * 2, b, 0, -H / 2 - b / 2], [W + b * 2, b, 0, H / 2 + b / 2], [b, H, -W / 2 - b / 2, 0], [b, H, W / 2 + b / 2, 0]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wm); m.position.set(x, h / 2 - 1.1, z); m.castShadow = m.receiveShadow = true; S.add(m); }
    const br = new THREE.MeshStandardMaterial({ color: 0xc79a4a, metalness: .55, roughness: .62 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(4.6, .25, 4.6), br); m.position.set(x * (W / 2 + 1), 1.32, z * (H / 2 + 1)); m.castShadow = true; S.add(m); const c = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .3, 12), br); c.position.set(x * (W / 2 + 1.9), 1.5, z * (H / 2 + 1.9)); S.add(c); }
    for (const [w, d, x, z] of [[W, .3, 0, -H / 2], [W, .3, 0, H / 2], [.3, H, -W / 2, 0], [.3, H, W / 2, 0]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, .18, d), br); m.position.set(x, 1.3, z); S.add(m); }
    const tt = wood('#2b1a10', '#0e0703'); tt.repeat.set(5, 22);
    const tg = new THREE.PlaneGeometry(420, 300, 60, 44).rotateX(-Math.PI / 2), tp = tg.attributes.position, tc = new Float32Array(tp.count * 3); // a luz da luminária some para longe do tabuleiro
    for (let i = 0; i < tp.count; i++) { const d = Math.hypot(Math.max(0, Math.abs(tp.getX(i)) - 60) * .8, Math.max(0, Math.abs(tp.getZ(i)) - 24)); tc.fill(Math.exp(-((d / 34) ** 2)), i * 3, i * 3 + 3); }
    tg.setAttribute('color', new THREE.BufferAttribute(tc, 3));
    const table = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ map: tt, roughness: .8, vertexColors: true, envMapIntensity: 0 })); table.position.y = -1.1; table.receiveShadow = true; S.add(table);
    this.rotas();
  }
  rotas() {
    this.route = {}; for (const [k, [p, q]] of Object.entries(this.map.sea)) if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= 1.1) this.route[k] = [p, q]; // travessias de barco
    this.wrapA = [-77.6, -30]; this.wrapV = [78.8, -31.6]; // Alasca–Vladivostok sai por um lado e entra pelo outro
    this.links();
  }
  /** Troca o mapa sobre a mesa (um pedido de cada vez). */
  setMap(id) { return (this.mp = (this.mp || Promise.resolve()).catch(() => {}).then(() => this.troca(MAPAS[id] ? id : 'mundo'))); }
  async troca(id) {
    if (id === this.mapa) return; const { map, ter, edge } = await this.pega(id), fora = (o) => { this.s.remove(o); o.traverse((m) => { m.geometry?.dispose(); m.material?.dispose?.(); }); };
    this.arrow(); for (const l of this.link) { fora(l.dark); fora(l.lit); } fora(this.landG); if (this.flag) fora(this.flag); if (this.deco) fora(this.deco); this.flag = this.cloth = this.deco = null;
    for (const k in this.lab) this.lab[k].d.remove();
    this.map = map; this.mapa = id; this.ids = MAPAS[id].ids; this.own = {}; this.n = {}; this.hi = {}; this.away = {}; this.spots = {}; this.pops = {}; this.hover = null; this.linkOn = undefined; this.saved = null;
    this.sea.material.map = ter; this.rotas(); this.lands(ter, edge); this.makeLabels(); this.tags(); usaAntigo(!!MAPAS[id].antigo); this.men.geometry.dispose(); this.men.geometry = mergedFigure(); this.dirty = true;
    try { this.vida?.mapa(ter); } catch (e) { console.error('enfeites:', e); }
  }
  /** Personagens ou fichas redondas. */
  setFicha(v) { if (!!v === !!this.ficha) return; this.ficha = !!v; usaFicha(this.ficha); this.men.geometry.dispose(); this.men.geometry = mergedFigure(); this.dirty = true; }
  /** Linhas entre todos os territórios que se alcançam: contínuas por terra, tracejadas pelo mar. */
  links() {
    const ribbon = (seg, w, y) => { const o = []; for (const [x0, z0, x1, z1] of seg) { const l = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / l * w, nz = (x1 - x0) / l * w; o.push(x0 + nx, y, z0 + nz, x1 + nx, y, z1 + nz, x1 - nx, y, z1 - nz, x0 + nx, y, z0 + nz, x1 - nx, y, z1 - nz, x0 - nx, y, z0 - nz); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o, 3)); return g; };
    const dash = ([x0, z0, x1, z1]) => { const d = Math.hypot(x1 - x0, z1 - z0), o = []; for (let s = 0; s < d; s += 1.15) { const f = (u) => [x0 + (x1 - x0) * u / d, z0 + (z1 - z0) * u / d]; o.push([...f(s), ...f(Math.min(s + .7, d))]); } return o; };
    const line = (seg, w, y, c, op) => { const m = new THREE.Mesh(ribbon(seg, w, y), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false })); m.renderOrder = 3; this.s.add(m); return m; };
    this.link = []; const P = (id) => this.map.terr[id].anchor;
    for (const [a, b] of MAPAS[this.mapa].links) {
      const k = [a, b].sort().join('-'), r = this.map.sea[k]; let seg;
      if (this.isWrap(a, b)) seg = [a, b].flatMap((t) => { const p = P(t), x = t === 'alasca' ? -80 : 80; return dash([p[0], p[1], x, p[1]]); });
      else if (r) { const [p, q] = k.startsWith(a + '-') ? r : [r[1], r[0]]; seg = [[...P(a), ...p], ...dash([...p, ...q]), [...q, ...P(b)]]; } else seg = [[...P(a), ...P(b)]];
      this.link.push({ a, b, dark: line(seg, .2, TOP + .05, 0x0d0a05, .5), lit: line(seg, .1, TOP + .06, 0xfff2cc, .8) });
    }
  }
  /** Destaca as ligações de um território (null = mostra todas por igual). */
  showLinks(id) {
    if (this.linkOn === id) return; this.linkOn = id;
    for (const l of this.link) { const on = id && (l.a === id || l.b === id); l.lit.material.opacity = !id ? .8 : on ? 1 : .16; l.dark.material.opacity = !id ? .5 : on ? .8 : .1; l.lit.material.color.set(on ? 0xffd23c : 0xfff2cc); l.lit.renderOrder = on ? 4 : 3; }
  }

  lands(ter, edge) {
    this.mesh = {}; this.u = {}; const grp = this.landG = new THREE.Group(); this.s.add(grp);
    for (const id in this.map.terr) {
      const shapes = this.map.terr[id].polys.map((p) => { const mk = (C, f) => { const c = new C(); for (let i = 0; i < f.length; i += 2) c[i ? 'lineTo' : 'moveTo'](f[i], -f[i + 1]); return c; }; const s = mk(THREE.Shape, p[0]); s.holes = p.slice(1).map((h) => mk(THREE.Path, h)); return s; });
      const g = new THREE.ExtrudeGeometry(shapes, { depth: TOP + .5, bevelEnabled: false, curveSegments: 1 }).rotateX(-Math.PI / 2).translate(0, -.5, 0);
      const u = this.u[id] = { own: { value: new THREE.Color(NEUTRAL) }, old: { value: new THREE.Color(NEUTRAL) }, wave: { value: 1e3 }, org: { value: new THREE.Vector2(...this.map.terr[id].anchor) }, hi: { value: 0 }, hc: { value: new THREE.Color('#ffffff') } };
      const m = new THREE.MeshStandardMaterial({ roughness: .82, metalness: 0 });
      m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, { uTer: { value: ter }, uEdge: { value: edge }, uB: { value: new THREE.Vector2(this.W, this.H) }, uOwn: u.own, uOld: u.old, uWave: u.wave, uOrg: u.org, uHi: u.hi, uHc: u.hc });
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying float vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz; vUp=normal.y;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying float vUp; uniform sampler2D uTer,uEdge; uniform vec2 uB,uOrg; uniform vec3 uOwn,uOld,uHc; uniform float uWave,uHi; float ed; float g1(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);} float g2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(g1(i),g1(i+vec2(1,0)),f.x),mix(g1(i+vec2(0,1)),g1(i+vec2(1,1)),f.x),f.y);} float grao;')
          .replace('#include <map_fragment>', `vec2 wuv=vec2(vW.x/uB.x+.5,.5-vW.z/uB.y); vec3 te=texture2D(uTer,wuv).rgb; ed=texture2D(uEdge,wuv).r;
            float wd=distance(vW.xz,uOrg); vec3 ow=mix(uOld,uOwn,smoothstep(1.2,-1.2,wd-uWave)); float li=dot(te,vec3(.3,.59,.11));
            vec3 ti=ow*(.13+li*1.75); vec3 tp=mix(te,ti,clamp(${{ egito: '.36+ed*.6', antigo: '.42+ed*.55' }[this.mapa] || '.5+ed*.5'},0.,.94));
            vec3 sd=mix(vec3(.05,.035,.025),ow*.35,.55)*(.5+.5*smoothstep(-.1,.8,vW.y));
            float lod=fwidth(vW.x)+fwidth(vW.z); // de perto o chão ganha grão e relevo; de longe some, para não cintilar
            grao=(g2(vW.xz*3.1)*.5+g2(vW.xz*8.3)*.3*(1.-smoothstep(.04,.12,lod))+g2(vW.xz*21.)*.2*(1.-smoothstep(.015,.05,lod)))*(1.-smoothstep(.12,.3,lod))+.5*smoothstep(.12,.3,lod);
            tp*=.86+grao*.28;
            float cam=.5+.5*sin(vW.y*17.+g2(vW.xz*2.3)*4.); sd*=.72+.5*g2(vec2(vW.x+vW.z,vW.y*5.)*3.)*cam+.2*cam; // camadas de rocha na encosta
            diffuseColor.rgb=mix(sd,tp,step(.5,vUp));`)
          .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
            if(vUp>.5){ float hh=li*.9+grao*.34; vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx); float dt=dot(sx,r1)*faceDirection; vec3 gr=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2)*.55; normal=normalize(abs(dt)*normal-gr); }`)
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float wf=smoothstep(1.6,0.,abs(distance(vW.xz,uOrg)-uWave)); totalEmissiveRadiance+=uHc*uHi*(.10+ed*.75)+uOwn*wf*1.6;');
      };
      const chave = 'terra' + this.mapa; m.customProgramCacheKey = () => chave;
      const mesh = this.mesh[id] = new THREE.Mesh(g, m); mesh.castShadow = mesh.receiveShadow = true; mesh.userData.id = id; grp.add(mesh);
    }
    if (this.map.monumentos?.length) this.s.add(this.deco = monumentos(this.map.monumentos, TOP));
    if (!this.map.terr.malvinas) return;
    // bandeira das Malvinas, na cor de quem manda na Argentina
    const [mx, mz] = this.map.terr.malvinas.anchor, f = this.flag = new THREE.Group(); f.position.set(mx, TOP, mz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 2.6, 6).translate(0, 1.3, 0), new THREE.MeshStandardMaterial({ color: 0xd8d2c0, metalness: .5, roughness: .4 })); pole.castShadow = true;
    const cloth = this.cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .95, 10, 3).translate(.88, 2.1, 0), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .8, color: NEUTRAL })); cloth.castShadow = true; cloth.userData.p = cloth.geometry.attributes.position.array.slice(); f.add(pole, cloth); this.s.add(f);
  }

  troops() {
    const mk = (cap) => {
      const m = new THREE.MeshStandardMaterial({ roughness: .72, metalness: 0, envMap: this.s.environment, envMapIntensity: .9 });
      m.onBeforeCompile = (sh) => { // cor do jogador só no boneco; espada e elmo ficam com a cor real
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 fixo; attribute float dono; varying vec3 vF; varying float vD;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=fixo; vD=dono;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vF; varying float vD;').replace('#include <color_fragment>', 'vec3 cj=vec3(1.);\n#ifdef USE_INSTANCING_COLOR\n cj=vColor.rgb;\n#elif defined(USE_COLOR)||defined(USE_COLOR_ALPHA)\n cj=vColor.rgb;\n#endif\n diffuseColor.rgb=mix(vF,cj*(.45+.3*dot(cj,vec3(.3,.59,.11))),vD); float mx=max(vF.r,max(vF.g,vF.b)),mn=min(vF.r,min(vF.g,vF.b)); float aco=(1.-vD)*step(mx-mn,.115)*step(.1,mx), ouro=(1.-vD)*step(.45,vF.r)*step(vF.b,.17);').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(mix(roughnessFactor,.36,aco),.52,ouro);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor=max(aco,ouro)*.8;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vD*.1*(1.-.8*dot(diffuseColor.rgb,vec3(.3,.59,.11)));');
      };
      const i = new THREE.InstancedMesh(mergedFigure(), m, cap); i.setColorAt(0, new THREE.Color()); i.castShadow = true; i.receiveShadow = false; i.frustumCulled = false; i.count = 0; this.s.add(i); return i;
    };
    this.men = mk(MAX_MEN); this.list = []; this.pops = {}; this.spots = {};
  }
  inside(id, x, z) {
    for (const p of this.map.terr[id].polys) { let c = false; for (const r of p) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > z) !== (r[j + 1] > z) && x < (r[j] - r[i]) * (z - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; if (c) return true; }
    return false;
  }
  /** Ponto onde quem vem de `from` entra no território. */
  edge(id, from, to) { const p = new THREE.Vector3(); for (let k = 0; k <= 60; k++) { p.lerpVectors(from, to, k / 60); if (this.inside(id, p.x, p.z)) break; } return p.clone(); }
  /** Lugares para `n` bonecos dentro do território: só encolhe quando não cabem todos. */
  places(id, n) {
    const C = this.spots[id] ??= {}, [ax, az] = this.map.terr[id].anchor;
    for (let s = SIZE, k = 0; ; s *= .9, k++) {
      const g = C[k] ??= (() => {
        const d = 1.12 * s, o = [], R = 13, m = .42 * s;
        for (let j = Math.ceil(-R / d); j <= R / d; j++) for (let i = Math.ceil(-R / d); i <= R / d; i++) {
          const x = ax + (i + (j & 1) / 2) * d, z = az - .75 + j * d * .87; if (Math.abs(x - ax) < .8 + m * .5 && z > az + .1 && z < az + 1.5 && k < 9) continue; // espaço do número
          if (this.inside(id, x, z) && (k > 5 || (this.inside(id, x - m, z) && this.inside(id, x + m, z) && this.inside(id, x, z - m) && this.inside(id, x, z + m)))) o.push([x, z, Math.hypot(x - ax, (z - az + .75) * 1.2)]);
        } return o.sort((a, b) => a[2] - b[2]);
      })();
      if (g.length >= n || k > 14) return { s, at: g };
    }
  }
  layout() {
    this.list = [];
    for (const id of this.ids) {
      const n = Math.max(0, (this.n[id] | 0) - (this.away[id] || 0)); if (!n || this.own[id] === undefined) continue;
      const { s, at } = this.places(id, this.n[id]), [ax, az] = this.map.terr[id].anchor, col = this.own[id];
      for (let k = 0; k < n; k++) { const p = at.length ? at[k % at.length] : [ax, az - .7]; this.list.push({ id, k: 's' + k, x: p[0], z: p[1], sc: s, col }); }
    }
    if (this.list.length > MAX_MEN) this.list.length = MAX_MEN;
    const seen = {}, c = new THREE.Color(); this.list.forEach((a, i) => { const key = a.id + a.k + a.col; seen[key] = this.pops[key] ?? this.time; a.t0 = seen[key]; a.ph = (a.x * 12.9 + a.z * 7.1) % 6.28; a.yaw = Math.sin(a.x * 5.1 + a.z * 9.7) * .5; a.i = i; this.men.setColorAt(i, c.set(a.col)); }); this.pops = seen;
    this.men.count = this.list.length; if (this.men.instanceColor) this.men.instanceColor.needsUpdate = true;
  }
  drawTroops() {
    const M = this._m ??= new THREE.Matrix4(), q = this._q ??= new THREE.Quaternion(), e = this._e ??= new THREE.Euler(), p = this._p ??= new THREE.Vector3(), s = this._s ??= new THREE.Vector3(), T = this.time;
    for (const a of this.list) { const k = Math.min(1, (T - a.t0) / .38), b = 1 - (1 - k) ** 3, w = Math.sin(T * 1.7 + a.ph); e.set(0, a.yaw + Math.sin(T * .5 + a.ph) * .22, w * .025); p.set(a.x, TOP + (1 - b) * 5, a.z); s.set(a.sc, a.sc * (1 + w * .014), a.sc); this.men.setMatrixAt(a.i, M.compose(p, q.setFromEuler(e), s)); }
    this.men.instanceMatrix.needsUpdate = true;
  }

  makeLabels() {
    this.lab = {};
    for (const id of Object.keys(this.map.terr)) { const d = document.createElement('div'); d.className = 'tl' + (id === 'malvinas' ? ' mv' : ''); const b = document.createElement('b'), s = document.createElement('span'); s.textContent = id === 'malvinas' ? 'Islas Malvinas' : TERR[id].name; d.append(b, s); this.labels.append(d); const [x, z] = this.map.terr[id].anchor; this.lab[id] = { d, b, p: new THREE.Vector3(x, TOP, z + (id === 'malvinas' ? .9 : .7)) }; }
  }
  tags() { if (this.map.terr.alasca) for (const [id, t, x] of [['alasca', 'Vai para Vladivostok', -76], ['vladivostok', 'Vai para Alasca', 75.5]]) { const d = document.createElement('div'), s = document.createElement('span'); d.className = 'tl rota'; s.textContent = t; d.append(s); this.labels.append(d); this.lab['rota-' + id] = { d, tag: true, p: new THREE.Vector3(x, TOP, this.map.terr[id].anchor[1] + .5) }; } }
  drawLabels() {
    const v = this._v ??= new THREE.Vector3(), { clientWidth: w, clientHeight: h } = this.el, dist = this.cam.position.distanceTo(this.ctl.target), cls = Math.min(h, w * .62) / dist < 5 ? 'far' : '';
    if (this.labels.dataset.z !== cls) this.labels.dataset.z = cls;
    for (const id in this.lab) { const l = this.lab[id]; v.copy(l.p).project(this.cam); const on = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1; if (on !== l.on) { l.on = on; l.d.style.visibility = on ? '' : 'hidden'; } if (on) l.d.style.transform = `translate(${((v.x + 1) / 2 * w).toFixed(1)}px,${((1 - v.y) / 2 * h).toFixed(1)}px) translate(-50%,0)`; }
  }

  // ---------- estado ----------
  setCount(id, n) { if (this.n[id] === n) return; this.n[id] = n; const b = this.lab[id]?.b; if (b) { b.textContent = n || ''; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } this.dirty = true; }
  setOwner(id, hex, wave) {
    if (this.own[id] === hex) return;
    const u = this.u[id]; u.old.value.set(this.own[id] || NEUTRAL); u.own.value.set(hex); u.wave.value = wave ? 0 : 1e3; this.own[id] = hex; this.dirty = true;
    const b = this.lab[id].b; b.style.background = hex; b.style.color = new THREE.Color(hex).getHSL({}).l > .3 && !['#d8342a', '#2a68e0', '#8a43d1', '#2f9e46'].includes(hex) ? '#14120d' : '#fff';
    if (id === MALVINAS.ownerOf) { this.setOwner('malvinas', hex, wave); this.cloth.material.color.set(hex); }
  }
  apply(st, colors) { for (const id of this.ids) { this.setOwner(id, colors[st[id].o]); this.setCount(id, st[id].n); } }
  /** {id: [cor, intensidade, pulsa]} */
  highlight(h) { this.hi = h; for (const id in this.u) if (h[id]) this.u[id].hc.value.set(h[id][0]); }
  arrow(from, to, col = '#ffe9b0') {
    if (this.arr) { this.s.remove(this.arr); this.arr.geometry.dispose(); this.arr.material.dispose(); this.arr = null; }
    if (!from || !to || this.isWrap(from, to)) return;
    const a = this.at(from), b = this.at(to), d = a.distanceTo(b), m = a.clone().lerp(b, .5); m.y += 2 + d * .28; a.y += .6; b.y += .5;
    const c = new THREE.QuadraticBezierCurve3(a, m, b), n = 40, w = .42, ps = [], uv = [], ix = [], side = b.clone().sub(a).setY(0).normalize().cross(new THREE.Vector3(0, 1, 0));
    for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n), ww = i > n - 7 ? (n - i) / 7 * 1.15 : w * (.5 + .5 * i / n); for (const s of [-1, 1]) { ps.push(p.x + side.x * ww * s, p.y, p.z + side.z * ww * s); uv.push(i / n * d, s); } if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ps, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    this.arr = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthTest: false, uniforms: { t: { value: 0 }, c: { value: new THREE.Color(col) } }, vertexShader: 'varying vec2 u; void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t; uniform vec3 c; varying vec2 u; void main(){float s=smoothstep(.35,.65,abs(fract(u.x*.45-t*1.4+abs(u.y)*.35)-.5)*2.); gl_FragColor=vec4(c*(.75+s*.7),.62+s*.33);\n#include <colorspace_fragment>\n}' })); this.arr.renderOrder = 9; this.s.add(this.arr);
  }
  at(id) { const [x, z] = this.map.terr[id].anchor; return new THREE.Vector3(x, TOP, z); }
  isWrap(a, b) { return [a, b].sort().join() === 'alasca,vladivostok'; }

  boat() { return this.nave(this); }

  // ---------- câmera ----------
  fit() { const a = this.cam.aspect, t = Math.tan(this.cam.fov * Math.PI / 360); return Math.min(172, Math.max(90 / (t * a) * (a < 1 ? .6 : 1), 47 / t)); }
  home(ms = 900) { const d = this.fit(); this.flyTo(new THREE.Vector3(0, 0, 2), d, .52, ms); }
  flyTo(target, dist, polar, ms) {
    const pos = target.clone().add(new THREE.Vector3(0, Math.cos(polar) * dist, Math.sin(polar) * dist));
    if (!ms) { this.ctl.target.copy(target); this.cam.position.copy(pos); this.fly = null; return; }
    this.fly = { t: 0, d: ms / 1000, p0: this.cam.position.clone(), t0: this.ctl.target.clone(), p1: pos, t1: target.clone() };
  }
  /** Aproxima do combate, a não ser que a pessoa esteja mexendo na câmera. */
  focus(a, b) {
    if (!this.autoCam || performance.now() - this.lastTouch < 2500) return;
    if (!this.saved) this.saved = { p: this.cam.position.clone(), t: this.ctl.target.clone() };
    const m = a.clone().lerp(b, .55); m.y = 0; const d = Math.min(this.fit(), Math.max(30, a.distanceTo(b) * 2) * (this.cam.aspect < 1 ? 1.5 : 1)); m.z -= d * .13; this.flyTo(m, d, .8, 1000); // combate um pouco abaixo do centro, fora do painel dos dados
  }
  /** Aproxima de um continente. */
  zone(c) {
    const xs = [], zs = []; for (const t of contTerrs(c)) { const [x, z] = this.map.terr[t].anchor; xs.push(x); zs.push(z); }
    const x0 = Math.min(...xs) - 6, x1 = Math.max(...xs) + 6, z0 = Math.min(...zs) - 5, z1 = Math.max(...zs) + 6, t = Math.tan(this.cam.fov * Math.PI / 360), d = Math.max((x1 - x0) / (2 * t * this.cam.aspect), (z1 - z0) / (2 * t)) * 1.12;
    this.saved = null; this.flyTo(new THREE.Vector3((x0 + x1) / 2, 0, (z0 + z1) / 2 + d * (this.cam.aspect < 1 ? .02 : .1)), Math.min(this.fit(), Math.max(26, d)), .55, 800);
  }
  zoom(k) { const t = this.ctl.target.clone(), v = this.cam.position.clone().sub(t), d = Math.max(16, Math.min(170, v.length() * k)); this.saved = null; this.lastTouch = performance.now(); this.fly = { t: 0, d: .35, p0: this.cam.position.clone(), t0: t.clone(), p1: t.clone().add(v.setLength(d)), t1: t }; }
  back() { const s = this.saved; this.saved = null; if (!s || !this.autoCam || performance.now() - this.lastTouch < 2500) return; this.fly = { t: 0, d: .9, p0: this.cam.position.clone(), t0: this.ctl.target.clone(), p1: s.p, t1: s.t }; }

  pointer() {
    const el = this.r.domElement, ray = new THREE.Raycaster(), v = new THREE.Vector2(); let dn = null;
    const pick = (e) => { const r = el.getBoundingClientRect(); v.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(v, this.cam); return ray.intersectObjects(this.landG.children, false)[0]?.object.userData.id || null; };
    // clicar no boneco ou no número vale o território dele, mesmo que o corpo cubra o país de trás
    const man = (e) => { const r = el.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, p = new THREE.Vector3(), scr = (x, y, z) => { p.set(x, y, z).project(this.cam); return [(p.x + 1) / 2 * r.width, (1 - p.y) / 2 * r.height]; }; let b = null, m = 1;
      for (const a of this.list) { const [x0, y0] = scr(a.x, TOP, a.z), [x1, y1] = scr(a.x, TOP + (this.ficha ? .35 : 1.9) * a.sc, a.z), h = Math.max(4, y0 - y1), k = Math.abs(px - (x0 + x1) / 2) / (h * (this.ficha ? 1.3 : .32)); if (py <= y0 + h * .1 && py >= y1 - h * .1 && k < m) { m = k; b = a.id; } }
      for (const id in this.lab) { if (this.lab[id].tag) continue; const q = this.lab[id].p, [x, y] = scr(q.x, q.y, q.z); if (Math.abs(px - x) < 15 && py > y - 2 && py < y + 22) b = id; } return b; };
    // ilhas pequenas: aceita clique perto do marcador
    const near = (e) => { const r = el.getBoundingClientRect(); let b = null, m = 26; for (const id in this.lab) { if (this.lab[id].tag) continue; v.set(0, 0); const p = this.lab[id].p.clone().project(this.cam), d = Math.hypot((p.x + 1) / 2 * r.width + r.left - e.clientX, (1 - p.y) / 2 * r.height + r.top - e.clientY); if (d < m) { m = d; b = id; } } return b; };
    el.addEventListener('pointerdown', (e) => { dn = [e.clientX, e.clientY, performance.now()]; });
    el.addEventListener('pointerup', (e) => { if (dn && Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) < 9 && performance.now() - dn[2] < 700 && e.button === 0) this.onPick?.(man(e) || pick(e) || near(e)); dn = null; });
    let last = 0; el.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || e.buttons || performance.now() - last < 40) return; last = performance.now(); const id = man(e) || pick(e) || near(e); if (id !== this.hover) { this.hover = id; this.onHover?.(id, e); } });
  }
  setQuality(q) {
    this.q = q; const low = q === 'baixa'; this.r.setPixelRatio(Math.min(devicePixelRatio, low ? 1 : q === 'media' ? 1.5 : 2)); this.sun.castShadow = !low;
    if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; } this.sun.shadow.mapSize.setScalar(q === 'alta' ? 4096 : 2048);
    this.fx && (this.fx.density = low ? .5 : 1); this.vida?.liga(!low);
    this.composer?.dispose(); this.composer = null;
    if (q === 'alta') { const c = this.composer = new EffectComposer(this.r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })); c.addPass(new RenderPass(this.s, this.cam)); c.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), .3, .4, 1.6)); c.addPass(new OutputPass()); }
    this.resize();
  }
  resize() { const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1; this.r.setSize(w, h); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.composer?.setPixelRatio(this.r.getPixelRatio()); this.composer?.setSize(w, h); if (this.fx) { const H = h * this.r.getPixelRatio() / (2 * Math.tan(this.cam.fov * Math.PI / 360)); this.fx.fire.m.uniforms.h.value = this.fx.smoke.m.uniforms.h.value = H; } }

  frame() {
    const now = performance.now(), raw = (now - this.last) / 1000; this.last = now; const dt = Math.min(raw, .05); this.time += dt; const T = this.time;
    if (!this.auto) this.auto = { n: 0, s: 0 }; // reduz a qualidade sozinho em computadores lentos
    if (raw < .5) { this.auto.n++; this.auto.s += raw; if (this.auto.n === 90) { const fps = 90 / this.auto.s; this.fps = fps; this.auto = { n: 0, s: 0 }; if (this.autoQ && fps < 20 && this.q !== 'baixa' && document.visibilityState === 'visible') this.setQuality(this.q === 'alta' ? 'media' : 'baixa'); } }
    this.wn.offset.set(T * .006, T * .004); this.uT.value = T;
    for (const id in this.u) { const u = this.u[id], h = this.hi[id], g = h ? h[1] * (h[2] ? .62 + .38 * Math.sin(T * 4.5) : 1) : id === this.hover ? .35 : 0; u.hi.value += (g - u.hi.value) * Math.min(1, dt * 12); if (!h && id === this.hover) u.hc.value.set('#fff3d0'); if (u.wave.value < 60) u.wave.value += dt * 15; else u.wave.value = 1e3; }
    if (this.cloth) { const a = this.cloth.geometry.attributes.position, p = this.cloth.userData.p; for (let i = 0; i < a.count; i++) { const x = p[i * 3]; a.setZ(i, Math.sin(x * 3.6 - T * 6) * .13 * x); } a.needsUpdate = true; }
    if (this.arr) this.arr.material.uniforms.t.value = T;
    for (const f of this.ups) f(dt, T);
    if (this.dirty) { this.dirty = false; this.layout(); }
    this.drawTroops(); this.fx.update(dt);
    if (this.fly) { const f = this.fly; f.t += dt / f.d; const k = ease(Math.min(1, f.t)); this.cam.position.lerpVectors(f.p0, f.p1, k); this.ctl.target.lerpVectors(f.t0, f.t1, k); if (f.t >= 1) this.fly = null; }
    const t = this.ctl.target, cx = Math.max(-78, Math.min(78, t.x)), cz = Math.max(-40, Math.min(42, t.z)); this.cam.position.x += cx - t.x; this.cam.position.z += cz - t.z; this.cam.position.y -= t.y; t.set(cx, 0, cz);
    if (!this.demo) this.ctl.update();
    const sh = this.fx.shake * (this.calm ? 0 : .32), ox = Math.sin(T * 71) * sh, oy = Math.sin(T * 93 + 2) * sh; this.cam.position.x += ox; this.cam.position.y += oy;
    this.composer ? this.composer.render() : this.r.render(this.s, this.cam);
    this.cam.position.x -= ox; this.cam.position.y -= oy; this.drawLabels();
  }
}
