// Móviles 3D de los trabajos. Un solo motor dibuja todas las tarjetas, y solo las que se ven y se mueven.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { SECTORES, AN, AL, letras, foto, pagina, fija, fijaReal, hoja, aviso } from './pantallas.js';

const AQUI = new URL('./', import.meta.url).href, PI = Math.PI, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const W = 7.15, H = 14.96, D = .84, TAPA = .95;

// ---------- Formas ----------
// Contorno con esquina continua, como la de un móvil de verdad (no un cuarto de círculo)
function contorno(w, h, r, n = 22) { const k = 2 / 2.5, x = w / 2 - r, y = h / 2 - r, p = []; [[1, 1, 0], [-1, 1, 1], [-1, -1, 0], [1, -1, 1]].forEach(([a, b, inv]) => { for (let i = 0; i <= n; i++) { const t = (inv ? n - i : i) / n * PI / 2; p.push([a * (x + r * Math.max(0, Math.cos(t)) ** k), b * (y + r * Math.max(0, Math.sin(t)) ** k)]); } }); return p; }
function forma(w, h, r) { const s = new THREE.Shape(); contorno(w, h, r).forEach((q, i) => i ? s.lineTo(...q) : s.moveTo(...q)); s.closePath(); return s; }
function plano(w, h, r) { const g = new THREE.ShapeGeometry(forma(w, h, r)), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; }
function bloque(w, h, d, r, b = .1) { const g = new THREE.ExtrudeGeometry(forma(w - 2 * b, h - 2 * b, Math.max(.02, r - b)), { depth: d - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 6, curveSegments: 4 }); g.translate(0, 0, -(d - 2 * b) / 2); return toCreasedNormals(g, .7); }
// Pasa un perfil [hacia fuera, altura] por todo el contorno: así se hacen el marco y el canto del cristal
function barre(w, h, r, perfil) {
    const c = contorno(w, h, r), n = c.length, m = perfil.length, pos = [], uv = [], id = []; let largo = 0;
    for (let i = 0; i <= n; i++) { const a = c[(i + n - 1) % n], b = c[i % n], d = c[(i + 1) % n]; let nx = d[1] - a[1], ny = a[0] - d[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; if (i) largo += Math.hypot(b[0] - a[0], b[1] - a[1]); perfil.forEach(([o, z], j) => { pos.push(b[0] + nx * o, b[1] + ny * o, z); uv.push(largo / 6, j / (m - 1)); }); }
    for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; id.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals();
    const N = g.attributes.normal; for (let j = 0; j < m; j++) { const a = j, b = n * m + j, v = new THREE.Vector3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } return g;
}
const curva = (o, z, r, a0, a1, n = 7) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [o + r * Math.cos(a), z + r * Math.sin(a)]; });
function textura(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), c); return new THREE.CanvasTexture(c); }

export async function motor() {
    await letras();
    const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .95; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.setClearColor(0, 0); R.setPixelRatio(1);
    let roto = false; R.domElement.addEventListener('webglcontextlost', () => { roto = true; vistas.forEach(v => v.falla()); });
    const es = new THREE.Scene(), cam = new THREE.PerspectiveCamera(22, 1, 5, 200), std = o => new THREE.MeshStandardMaterial(o), fis = o => new THREE.MeshPhysicalMaterial(o), pon = (p, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
    const vistas = [];

    // ---------- Mostrador ----------
    const mi = await foto(AQUI + 'madera.jpg'), mad = new THREE.Texture(mi || undefined); mad.colorSpace = THREE.SRGBColorSpace; mad.wrapS = mad.wrapT = THREE.RepeatWrapping; mad.repeat.set(3, 1); mad.anisotropy = 8; mad.needsUpdate = true;
    const borde = textura(4, 256, x => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#000'); g.addColorStop(.055, '#fff'); x.fillStyle = g; x.fillRect(0, 0, 4, 256); });
    const mesa = new THREE.Mesh(new THREE.PlaneGeometry(100, 38), fis({ map: mi ? mad : null, alphaMap: borde, transparent: true, color: '#94806f', roughness: .44, clearcoat: .4, clearcoatRoughness: .2 })); mesa.rotation.x = -PI / 2; mesa.position.set(0, 0, 4); mesa.receiveShadow = true; es.add(mesa);
    const roce = new THREE.Mesh(new THREE.PlaneGeometry(12.8, 12.8), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: textura(128, 128, x => { const g = x.createRadialGradient(64, 64, 20, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(.7, 'rgba(0,0,0,.55)'); g.addColorStop(.82, 'rgba(0,0,0,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }) })); roce.rotation.x = -PI / 2; roce.position.y = .02; es.add(roce);
    const sol = new THREE.DirectionalLight('#fff1dc', 1.7); sol.position.set(-14, 26, 16); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -14, right: 14, top: 18, bottom: -8, near: 5, far: 60 }); sol.shadow.radius = 6; sol.shadow.bias = -.0004; sol.shadow.normalBias = .03; es.add(sol);

    // ---------- Materiales ----------
    // Cepillado: rayitas finísimas a lo largo del marco
    const cepillo = textura(512, 128, x => { x.fillStyle = '#808080'; x.fillRect(0, 0, 512, 128); for (let i = 0; i < 2600; i++) { const v = 90 + Math.random() * 90 | 0; x.fillStyle = `rgba(${v},${v},${v},.35)`; x.fillRect(Math.random() * 512, Math.random() * 128, 30 + Math.random() * 180, .7); } }); cepillo.wrapS = cepillo.wrapT = THREE.RepeatWrapping; cepillo.anisotropy = 8;
    const grano = textura(256, 256, (x, c) => { const d = x.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = 118 + Math.random() * 40; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }); grano.wrapS = grano.wrapT = THREE.RepeatWrapping; grano.repeat.set(5, 10);
    const titanio = fis({ color: '#766c60', metalness: 1, roughness: .56, roughnessMap: cepillo, bumpMap: cepillo, bumpScale: .1 }), aroM = std({ color: '#6a6157', metalness: 1, roughness: .24 }), junta = std({ color: '#1b1815', metalness: .6, roughness: .6 }), pulido = std({ color: '#8f8474', metalness: 1, roughness: .2 }), hueco = std({ color: '#040404', roughness: .9 }), linea = std({ color: '#5b534a', metalness: .1, roughness: .55 });
    const negroVidrio = fis({ color: '#030303', roughness: .045, clearcoat: 1, clearcoatRoughness: .015, ior: 1.52 }), negro = fis({ color: '#191817', metalness: .75, roughness: .46, bumpMap: grano, bumpScale: .1 }), oro = std({ color: '#d9b36c', metalness: 1, roughness: .24 });

    // ---------- Peana ----------
    const todo = new THREE.Group(); es.add(todo);
    const pe = pon(todo, toCreasedNormals(new THREE.LatheGeometry([[0, 0], [4.72, 0], [4.86, .05], [4.94, .18], [4.95, .74], [4.92, .83], [4.85, .89], [4.75, .92], [0, .92]].map(p => new THREE.Vector2(...p)), 128), .5), negro); pe.receiveShadow = true;
    pon(todo, new THREE.TorusGeometry(4.952, .032, 10, 160), oro, 0, .3).rotation.x = PI / 2; pon(todo, new THREE.RingGeometry(4.28, 4.31, 128), oro, 0, .923).rotation.x = -PI / 2;
    const eje = new THREE.Group(); eje.position.set(0, TAPA, .35); eje.rotation.x = -.16; todo.add(eje);
    pon(eje, bloque(3.2, 4, .3, .5, .1), negro, 0, 1.85, -D / 2 - .2); pon(eje, bloque(3.2, .34, 1.7, .1, .08), negro, 0, -.04, -.02); pon(eje, bloque(3.0, .5, .16, .08, .05), negro, 0, .1, D / 2 + .16);

    // ---------- Teléfono ----------
    const tel = new THREE.Group(); tel.position.y = .16 + H / 2; eje.add(tel); const z0 = D / 2;
    // marco: labio, chaflán pulido, costado apenas abombado y lo mismo por detrás
    const r = .15, costado = [...curva(-r, z0 - r, r, PI * .5, .12, 8), [.004, z0 * .4], [.008, 0], [.004, -z0 * .4], ...curva(-r, -z0 + r, r, -.12, -PI * .5, 8)];
    pon(tel, barre(W, H, 1.2, costado), titanio); titanio.side = THREE.DoubleSide;
    pon(tel, barre(W, H, 1.2, [[-.17, z0 - .06], [-.17, z0 - .008], [-.158, z0 + .003], [-.14, z0 + .001]]), pulido); pon(tel, barre(W, H, 1.2, [[-.14, -z0 - .001], [-.158, -z0 - .003], [-.17, -z0 + .008], [-.17, -z0 + .06]]), pulido);
    const fondoJ = plano(W - .3, H - .3, 1.05); pon(tel, fondoJ, hueco, 0, 0, z0 - .05); const fj = pon(tel, fondoJ, hueco, 0, 0, -z0 + .05); fj.rotation.y = PI;
    // botones encajados en su hueco
    [[1, 2.35, 2.05], [-1, 3.55, 1.12], [-1, 2.1, 1.12], [-1, 4.85, .62]].forEach(([l, y, a]) => { const h = pon(tel, bloque(.305, a + .035, .02, .148, .006), junta, l * (W / 2 + .006), y, 0), b = pon(tel, bloque(.27, a, .13, .13, .045), titanio, l * (W / 2 + .022), y, 0); h.rotation.y = b.rotation.y = PI / 2; });
    // bandas de antena
    [[5.35, 1], [-5.35, 1], [5.35, -1], [-5.35, -1]].forEach(([y, l]) => pon(tel, new THREE.BoxGeometry(.02, .085, D - .3), linea, l * (W / 2 - .001), y, 0)); [[-2.05, 1], [2.05, -1]].forEach(([x, l]) => pon(tel, new THREE.BoxGeometry(.085, .02, D - .3), linea, x, l * (H / 2 - .001), 0));
    // cristal delantero con canto curvo
    const GI = .205; pon(tel, barre(W, H, 1.2, [[-.185, z0 - .05], [-.185, z0 + .004], ...curva(-.185 - .06, z0 + .004, .06, .25, PI / 2, 6)]), negroVidrio); pon(tel, plano(W - .49, H - .49, .96), negroVidrio, 0, 0, z0 + .0635);
    pon(tel, bloque(1.25, .05, .012, .024, .004), hueco, 0, H / 2 - .26, z0 + .066);
    const vacio = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); vacio.needsUpdate = true;
    const U = { tP: { value: vacio }, tF: { value: vacio }, tH: { value: vacio }, tA: { value: vacio }, y: { value: 0 }, largo: { value: 1880 }, h: { value: 0 }, a: { value: 0 } };
    const pant = new THREE.Mesh(plano(W - .62, H - .62, .9), new THREE.ShaderMaterial({ uniforms: U, toneMapped: false, vertexShader: 'varying vec2 v; varying vec3 n, o; void main(){ v = uv; vec4 m = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; o = -m.xyz; gl_Position = projectionMatrix * m; }',
        fragmentShader: `varying vec2 v; varying vec3 n, o; uniform sampler2D tP, tF, tH, tA; uniform float y, largo, h, a;
        vec3 capa(vec3 c, vec4 t, float k) { return mix(c, t.rgb, t.a * k); }
        void main() { vec2 p = vec2(v.x, (1. - v.y) * ${AL}.); vec3 c = texture2D(tP, vec2(p.x, 1. - (p.y + y) / largo)).rgb; c = capa(c, texture2D(tF, v), 1.); c *= 1. - .5 * h;
        float q = (p.y - ${AL}. + 300. * h) / 300.; c = capa(c, texture2D(tH, vec2(p.x, 1. - q)), step(0., q) * step(q, 1.) * step(.001, h));
        float s = (p.y - mix(-100., 54., a)) / 92.; c = capa(c, texture2D(tA, vec2(p.x, 1. - s)), step(0., s) * step(s, 1.));
        float k = max(0., dot(normalize(n), normalize(o))); gl_FragColor = vec4(c * mix(.5, .97, smoothstep(0., .75, k)), 1.); }` })); pant.position.z = z0 + .066; tel.add(pant);
    const brillo = new THREE.Mesh(plano(W - .49, H - .49, .96), fis({ color: '#000', roughness: .035, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); brillo.position.z = z0 + .07; tel.add(brillo);
    // trasera: cristal mate con canto, módulo de cámaras fundido y lentes por capas
    const tr = new THREE.Group(); tr.rotation.y = PI; tr.position.z = -z0; tel.add(tr);
    const mate = fis({ color: '#4b463f', metalness: .72, roughness: .62, roughnessMap: grano, bumpMap: grano, bumpScale: .04, clearcoat: .3, clearcoatRoughness: .42 }), canto = fis({ color: '#6d655a', metalness: .8, roughness: .3, clearcoat: 1, clearcoatRoughness: .1 });
    pon(tr, barre(W, H, 1.2, [[-.185, -.05], [-.185, .004], ...curva(-.245, .004, .06, .25, PI / 2, 6)]), mate); pon(tr, plano(W - .49, H - .49, .96), mate, 0, 0, .0635);
    const marca = new THREE.Mesh(new THREE.PlaneGeometry(4.4, .69), std({ transparent: true, metalness: 1, roughness: .2, color: '#e9d8b4', depthWrite: false })); marca.position.set(0, -.6, .069); tr.add(marca);
    const cx = W / 2 - 2.2, cy = H / 2 - 2.25, mod = 3.75, base = .064; const mg = new THREE.Group(); mg.position.set(cx, cy, 0); tr.add(mg);
    pon(mg, barre(mod, mod, 1.12, [[.1, base], [.045, base + .012], [.012, base + .05], [0, base + .1], [-.012, base + .15], ...curva(-.1, base + .15, .088, .1, PI / 2, 6)]), canto); pon(mg, plano(mod - .2, mod - .2, 1.02), fis({ color: '#4a443d', metalness: .5, roughness: .2, clearcoat: 1, clearcoatRoughness: .04 }), 0, 0, base + .238);
    const som = new THREE.Mesh(new THREE.PlaneGeometry(mod + .7, mod + .7), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: textura(128, 128, x => { x.filter = 'blur(6px)'; x.fillStyle = 'rgba(0,0,0,.75)'; x.beginPath(); x.roundRect(12, 13, 104, 104, 32); x.fill(); }) })); som.position.set(0, -.05, .068); mg.add(som);
    const zl = base + .238, iris = textura(256, 256, x => { x.fillStyle = '#050507'; x.fillRect(0, 0, 256, 256); const an = (r, c, l) => { x.strokeStyle = c; x.lineWidth = l; x.beginPath(); x.arc(128, 128, r, 0, 7); x.stroke(); }; for (let i = 0; i < 16; i++) an(124 - i * 3.6, i % 2 ? '#1b1b1e' : '#0a0a0c', 3.6); let g = x.createRadialGradient(128, 128, 8, 128, 128, 66); g.addColorStop(0, '#010103'); g.addColorStop(.36, '#050613'); g.addColorStop(.6, '#0b1026'); g.addColorStop(.82, '#150e24'); g.addColorStop(1, '#08080b'); x.fillStyle = g; x.beginPath(); x.arc(128, 128, 66, 0, 7); x.fill(); an(66, '#2e2e33', 2); an(40, 'rgba(90,110,160,.14)', 1.5);
        [[104, 100, 17, 'rgba(120,165,235,.5)'], [150, 154, 11, 'rgba(120,220,170,.22)'], [140, 104, 7, 'rgba(190,140,240,.25)']].forEach(([a, b, r2, c]) => { g = x.createRadialGradient(a, b, 0, a, b, r2); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(a - r2, b - r2, r2 * 2, r2 * 2); }); }); iris.colorSpace = THREE.SRGBColorSpace; iris.anisotropy = 8;
    const aro = new THREE.LatheGeometry([[.88, 0], [.875, .15], [.86, .21], [.83, .24], [.79, .245], [.765, .23], [.755, .2], [.75, .1]].map(p => new THREE.Vector2(...p)), 72), zafiro = fis({ color: '#000', roughness: .02, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, iridescence: .2, iridescenceIOR: 1.6, iridescenceThicknessRange: [260, 260] });
    [[.84, .86], [.84, -.86], [-.88, 0]].forEach(([x, y]) => { const g = new THREE.Group(); g.position.set(x, y, zl); mg.add(g); pon(g, aro, aroM).rotation.x = PI / 2; const i = pon(g, new THREE.CircleGeometry(.76, 56), std({ map: iris, roughness: .5 }), 0, 0, .1); i.castShadow = false; const l = new THREE.Mesh(new THREE.SphereGeometry(1.9, 40, 12, 0, 2 * PI, 0, .41), zafiro); l.rotation.x = PI / 2; l.position.z = .2 - 1.9 * Math.cos(.41) + .005; g.add(l); });
    const flash = textura(64, 64, x => { x.fillStyle = '#e9dcb8'; x.fillRect(0, 0, 64, 64); for (let r2 = 30; r2 > 0; r2 -= 4) { x.fillStyle = r2 % 8 ? '#fff6dc' : '#cdbb8c'; x.beginPath(); x.arc(32, 32, r2, 0, 7); x.fill(); } }); flash.colorSpace = THREE.SRGBColorSpace;
    [[-.9, 1.27, .25, fis({ map: flash, roughness: .25, clearcoat: 1 })], [-.9, -1.27, .22, negroVidrio], [-.28, 1.33, .045, hueco]].forEach(([x, y, r2, m]) => pon(mg, new THREE.CircleGeometry(r2, 36), m, x, y, zl + .004)); pon(mg, new THREE.TorusGeometry(.262, .014, 8, 40), pulido, -.9, 1.27, zl + .004);

    // ---------- Luz ----------
    // La imagen guarda c = x/(1+x), así conserva la fuerza de las lámparas. Se añaden dos ventanas de luz como en un estudio.
    const luces = new Map(), pm = new THREE.PMREMGenerator(R);
    function luz(k) { if (!luces.has(k)) luces.set(k, (async () => { let i = null; for (let n = 0; n < 3 && !i; n++) { if (n) await new Promise(r2 => setTimeout(r2, 900 * n)); i = await foto(AQUI + k + '-luz.jpg' + (n ? '?r=' + n : '')); } if (!i) { luces.delete(k); return null; }
        const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); const w = c.width, h = c.height, p = x.getImageData(0, 0, w, h).data, f = new Float32Array(w * h * 4), s1 = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
        for (let y = 0; y < h; y++) for (let z = 0; z < w; z++) { const a = (y * w + z) * 4, b = ((h - 1 - y) * w + z) * 4; for (let q = 0; q < 3; q++) { const v = Math.min(p[a + q] / 255, .968); f[b + q] = v / (1 - v); } const m = f[b] * .3 + f[b + 1] * .55 + f[b + 2] * .15, u = z / w, v = y / h; const alto = s1(v, .16, .2) * (1 - s1(v, .6, .66)), foco = alto * Math.max(s1(u, .565, .575) * (1 - s1(u, .605, .615)) * 9, s1(u, .9, .908) * (1 - s1(u, .925, .933)) * 6); for (let q = 0; q < 3; q++) f[b + q] = m + (f[b + q] - m) * .45 + foco * [1, .95, .87][q]; f[b + 3] = 1; }
        const t = new THREE.DataTexture(f, w, h, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; const r2 = pm.fromEquirectangular(t).texture; t.dispose(); return r2; })()); return luces.get(k); }
    const propios = [[brillo, .13], [mesa, .4]];

    // ---------- Bucle común ----------
    let raf = 0, ult = 0, lento = 0, calidad = Math.min(2, Math.max(1.75, devicePixelRatio || 1)), malos = 0, bw = 0, bh = 0;
    function pide() { if (!raf && !roto) { ult = 0; raf = requestAnimationFrame(paso); } }
    function paso(t) { raf = 0; const dt = ult ? Math.min(.05, (t - ult) / 1000) : .016; if (ult) lento = lento * .92 + (t - ult) * .08; ult = t; let vivo = false; for (const v of vistas) if (v.visto && v.lista && v.paso(dt)) vivo = true; if (lento > 40 && calidad > 1 && ++malos > 40) { calidad = Math.max(1, calidad - .4); malos = 0; lento = 20; vistas.forEach(v => v.medir()); } if (vivo) raf = requestAnimationFrame(paso); }
    function dibuja(v) {
        const w = v.lienzo.width, h = v.lienzo.height; if (!w || !h) return; if (w > bw || h > bh) { bw = Math.max(bw, w); bh = Math.max(bh, h); R.setSize(bw, bh, false); } R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.setScissorTest(true);
        const dist = 17 / v.parte / (2 * Math.tan(cam.fov * PI / 360)), a = .115 + v.alza, y = 7.2; cam.aspect = w / h; cam.setViewOffset(w, h, 0, h * v.sube, w, h); cam.position.set(0, y + Math.sin(a) * dist, Math.cos(a) * dist); cam.lookAt(0, y, 0); cam.updateProjectionMatrix();
        for (const k in v.u) U[k].value = v.u[k].value; todo.rotation.y = v.giro; if (v.env) { es.environment = v.env; es.environmentIntensity = .9; propios.forEach(([o, f]) => { const n = !o.material.envMap; o.material.envMap = v.env; o.material.envMapIntensity = f; if (n) o.material.needsUpdate = true; }); } const n = !marca.material.map; marca.material.map = v.marca; if (n) marca.material.needsUpdate = true;
        R.render(es, cam); v.ctx.clearRect(0, 0, w, h); v.ctx.drawImage(R.domElement, 0, bh - h, w, h, 0, 0, w, h);
    }
    const suave = t => 1 - (1 - t) ** 4, rayo = new THREE.Raycaster();

    // ---------- Una tarjeta ----------
    function vista(caja, o) {
        const lienzo = document.createElement('canvas'); lienzo.className = 'm3d'; lienzo.setAttribute('aria-hidden', 'true'); caja.appendChild(lienzo);
        const val = v => ({ value: v }), v = { lienzo, ctx: lienzo.getContext('2d'), visto: false, lista: false, giro: quieto ? 0 : -2.2, alza: 0, parte: .8, sube: .045, env: null, u: { tP: val(vacio), tF: val(vacio), tH: val(vacio), tA: val(vacio), y: val(0), largo: val(1880), h: val(0), a: val(0) } };
        let meta = 0, vel = 0, alzaM = 0, arr = null, libre = 0, sucio = true, cambio = null, relojes = [], pidiendo = false, turno = 0, cerca = false, k = o.sector || o.k, nombre = o.nombre || '', esperaN = 0; const an = [], u = v.u;
        const anima = () => { sucio = true; if (v.visto && v.lista) pide(); }, nom = () => nombre || 'Tu negocio';
        const ma = document.createElement('canvas'); ma.width = 1024; ma.height = 160; v.marca = new THREE.CanvasTexture(ma); v.marca.colorSpace = THREE.SRGBColorSpace; v.marca.anisotropy = 8;
        function graba() { const x = ma.getContext('2d'); x.clearRect(0, 0, 1024, 160); x.fillStyle = '#fff'; x.textAlign = 'center'; let t = 104; do x.font = `600 ${t}px "Inter Tight", sans-serif`; while (x.measureText(nom()).width > 1000 && (t -= 4)); x.fillText(nom(), 512, 115); v.marca.needsUpdate = true; }
        function cambia(n, c) { const a = u[n].value; if (c) { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace; u[n].value = t; } else u[n].value = vacio; if (a !== vacio) a.dispose(); anima(); }
        function mueve(q, a, s, f) { for (let i = an.length; i--;) if (an[i].q === q) an.splice(i, 1); if (quieto) q.value = a; else an.push({ q, de: q.value, a, t: 0, s, f }); anima(); }
        const luego = (f, ms) => relojes.push(setTimeout(f, ms)), limpia = () => { relojes.forEach(clearTimeout); relojes = []; pidiendo = false; mueve(u.h, 0, .4); mueve(u.a, 0, .4); };
        function pasea() { if (quieto || !v.visto) return; mueve(u.y, Math.min(1000, u.largo.value - AL), 9, t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2); luego(() => mueve(u.y, 0, 1.6), 9800); }
        v.paso = dt => {
            let vivo = false;
            if (arr) { v.giro += (arr.g - v.giro) * Math.min(1, dt * 22); vivo = true; } else if (libre > 0) { v.giro += vel * dt; vel *= Math.exp(-2.6 * dt); if (Math.abs(vel) < .05) { libre -= dt; if (libre <= 0) meta = 2 * PI * Math.round(v.giro / (2 * PI)); } vivo = true; if (Math.abs(vel) < .002 && libre > 0 && !sucio && !an.length) { vivo = false; const q = libre; libre = 0; setTimeout(() => { if (!arr) { meta = 2 * PI * Math.round(v.giro / (2 * PI)); anima(); } }, q * 1000); meta = v.giro; } } else { const d = meta - v.giro; vel += (d * 26 - vel * 8.6) * dt; v.giro += vel * dt; if (Math.abs(d) > .0008 || Math.abs(vel) > .002) vivo = true; else { v.giro = meta; vel = 0; } }
            const da = alzaM - v.alza; if (Math.abs(da) > .001) { v.alza += da * Math.min(1, dt * 7); vivo = true; } else v.alza = alzaM;
            for (let i = an.length; i--;) { const x = an[i]; x.t += dt / x.s; const q = Math.min(1, x.t); x.q.value = x.de + (x.a - x.de) * (x.f || suave)(q); if (q >= 1) an.splice(i, 1); vivo = true; }
            if (cambio && Math.cos(v.giro) < -.15) { const c = cambio; cambio = null; c(); }
            if (vivo || sucio) { dibuja(v); sucio = false; } return vivo;
        };
        v.medir = () => { const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return; lienzo.width = Math.round(w * calidad); lienzo.height = Math.round(h * calidad); anima(); };
        v.falla = () => { v.lista = false; caja.classList.remove('listo'); };
        async function carga() {
            const m = ++turno; let p, f, b; if (o.sector) p = await pagina(k, nom()); else { [p, b] = await Promise.all([foto(AQUI + 'w-' + o.k + '.webp'), o.barra ? foto(AQUI + 'b-' + o.k + '.webp') : null]); if (!p) return; const c = document.createElement('canvas'), top = Math.round(47 * p.width / AN); c.width = p.width; c.height = p.height + top; const x = c.getContext('2d'); f = fijaReal(p, b); x.drawImage(p, 0, top); p = c; }
            const e = await luz(o.sector ? k : o.lugar); if (m !== turno || (!cerca && !o.sector)) return;
            cambia('tP', p); u.largo.value = p.height / p.width * AN; if (o.sector) pinta(); else { cambia('tF', f); cambia('tA', aviso(o.tema, nom())); } cambia('tH', hoja(o.sector ? k : o.tema)); graba(); v.env = e; const nueva = !v.lista; v.lista = true; v.medir(); dibuja(v); caja.classList.add('listo'); if (nueva && v.visto) entra(); return true;
        }
        function pinta() { cambia('tF', fija(k, nom())); cambia('tA', aviso(k, nom())); graba(); }
        let entrado = false; function entra() { if (!entrado) { entrado = true; meta = 0; } anima(); clearTimeout(v.rp); v.rp = setTimeout(() => { if (!pidiendo && !arr && v.visto) pasea(); }, 2600); }
        function frente() { arr = null; libre = 0; meta = 2 * PI * Math.round(v.giro / (2 * PI)); alzaM = 0; if (quieto) v.giro = meta; anima(); }
        v.vuelta = () => { arr = null; libre = 0; const m = Math.round(v.giro / PI) + 1; meta = m * PI; if (quieto) v.giro = meta; anima(); return m % 2 !== 0; };
        v.reserva = () => { if (!v.lista || pidiendo) return; limpia(); pidiendo = true; frente(); mueve(u.y, 0, .5); luego(() => mueve(u.h, 1, .7), 450); luego(() => { mueve(u.a, 1, .8); if (o.alAvisar) o.alAvisar(); }, 1900); luego(() => mueve(u.h, 0, .6), 5200); luego(() => { mueve(u.a, 0, .6); pidiendo = false; }, 7600); };
        v.llama = n => { nombre = n.trim(); if (!v.lista) return; if (!cambio) pinta(); clearTimeout(esperaN); esperaN = setTimeout(async () => { const m = turno, p = await pagina(k, nom()); if (m === turno && !cambio) cambia('tP', p); }, 350); };
        v.elige = async n => { if (n === k) return; k = n; if (!v.lista) return; const m = ++turno; limpia(); const [p, e] = await Promise.all([pagina(k, nom()), luz(k)]); if (m !== turno) return; const ya = () => { if (m !== turno) return; cambia('tP', p); pinta(); cambia('tH', hoja(k)); u.y.value = 0; if (e) v.env = e; luego(pasea, 2600); }; if (quieto) ya(); else { cambio = ya; arr = null; libre = 0; vel += 7; meta = 2 * PI * (Math.round(v.giro / (2 * PI)) + 1); anima(); } };
        v.mira = (g, a = 0) => { v.giro = meta = g; v.alza = alzaM = a; vel = 0; anima(); };
        // Dedo o ratón
        lienzo.addEventListener('pointerdown', e => { if (e.button) return; arr = { x: e.clientX, y: e.clientY, g0: v.giro, g: v.giro, a: v.alza, m: 0, ux: e.clientX, ut: e.timeStamp, id: e.pointerId, raton: e.pointerType === 'mouse' }; vel = 0; if (cambio) { cambio(); cambio = null; } lienzo.setPointerCapture(e.pointerId); lienzo.classList.add('coge'); anima(); });
        lienzo.addEventListener('pointermove', e => { if (!arr || e.pointerId !== arr.id) return; const dx = e.clientX - arr.x, dy = e.clientY - arr.y; arr.m = Math.max(arr.m, Math.hypot(dx, dy)); arr.g = arr.g0 + dx * .0115; const dt = Math.max(1, e.timeStamp - arr.ut); vel = vel * .6 + (e.clientX - arr.ux) * .0115 / dt * 1000 * .4; arr.ux = e.clientX; arr.ut = e.timeStamp; if (arr.raton) alzaM = Math.min(.75, Math.max(-.07, arr.a + dy * .004)); });
        const fin = e => { if (!arr || e.pointerId !== arr.id) return; const a = arr; arr = null; lienzo.classList.remove('coge'); if (e.type === 'pointerup' && a.m < 7) { const q = lienzo.getBoundingClientRect(); dibuja(v); rayo.setFromCamera(new THREE.Vector2((e.clientX - q.left) / q.width * 2 - 1, 1 - (e.clientY - q.top) / q.height * 2), cam); vel = 0; if (rayo.intersectObject(pant)[0] && Math.cos(v.giro) > 0) v.reserva(); else frente(); } else { if (e.timeStamp - a.ut > 90) vel = 0; vel = Math.max(-14, Math.min(14, vel)); meta = v.giro; libre = 4; } anima(); };
        lienzo.addEventListener('pointerup', fin); lienzo.addEventListener('pointercancel', fin);
        new ResizeObserver(() => v.medir()).observe(caja);
        // Carga al acercarse y suelta la memoria al alejarse
v.repasa = () => { const q = caja.getBoundingClientRect(), d = Math.max(q.top - innerHeight, -q.bottom, q.left - innerWidth, -q.right); if (d < 900 && !cerca) { cerca = true; if (!v.lista) carga(); } else if (d > 2400 && cerca) { cerca = false; if (!o.sector && v.lista) { turno++; limpia(); v.lista = false; ['tP', 'tF', 'tH', 'tA'].forEach(n => cambia(n, null)); caja.classList.remove('listo'); } } };
        new IntersectionObserver(e => { v.visto = e[e.length - 1].intersectionRatio > .05; if (v.visto && v.lista) entra(); else if (!v.visto) { relojes.forEach(clearTimeout); relojes = []; pidiendo = false; clearTimeout(v.rp); an.length = 0; u.y.value = u.h.value = u.a.value = 0; sucio = true; } }, { threshold: [0, .1, .4] }).observe(caja);
        vistas.push(v); v.repasa(); return v;
    }
    // Se carga lo que está cerca. Se mira al desplazarse y un poco después, porque el carrusel sigue moviéndose.
    let espera = 0, cola = 0; const mirar = () => vistas.forEach(v => v.repasa()); addEventListener('scroll', () => { if (!espera) espera = setTimeout(() => { espera = 0; mirar(); }, 200); clearTimeout(cola); cola = setTimeout(mirar, 1300); }, { passive: true }); addEventListener('resize', mirar);
    return { vista, vistas };
}
