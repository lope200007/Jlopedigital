// Móvil 3D de la portada: se gira, enseña la web del sector elegido y simula una reserva.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { SECTORES, AN, AL, letras, pagina, fija, hoja, aviso } from './pantallas.js';

const AQUI = new URL('./', import.meta.url).href, PI = Math.PI, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const W = 7.15, H = 14.96, D = .82, TAPA = .95;
// Esquina continua, como la de un móvil de verdad (no un cuarto de círculo)
function forma(w, h, r, C = THREE.Shape) { const s = new C(), n = 14, k = 2 / 2.5, x = w / 2 - r, y = h / 2 - r, p = []; [[1, 1, 0], [-1, 1, 1], [-1, -1, 0], [1, -1, 1]].forEach(([a, b, inv]) => { for (let i = 0; i <= n; i++) { const t = (inv ? n - i : i) / n * PI / 2; p.push([a * (x + r * Math.cos(t) ** k), b * (y + r * Math.sin(t) ** k)]); } }); p.forEach((q, i) => i ? s.lineTo(...q) : s.moveTo(...q)); s.closePath(); return s; }
function plano(w, h, r) { const g = new THREE.ShapeGeometry(forma(w, h, r)), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; }
function bloque(w, h, d, r, b = .1) { const g = new THREE.ExtrudeGeometry(forma(w - 2 * b, h - 2 * b, Math.max(.02, r - b)), { depth: d - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 5, curveSegments: 4 }); g.translate(0, 0, -(d - 2 * b) / 2); return toCreasedNormals(g, .7); }

export function crear(caja, av = {}) {
    const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .92; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.setClearColor(0, 0); caja.appendChild(R.domElement);
    const es = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 5, 200), carga = new THREE.TextureLoader();
    const std = o => new THREE.MeshStandardMaterial(o), fis = o => new THREE.MeshPhysicalMaterial(o), pon = (p, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };

    // Mostrador de nogal
    const mad = carga.load(AQUI + 'madera.jpg', () => anima()); mad.colorSpace = THREE.SRGBColorSpace; mad.wrapS = mad.wrapT = THREE.RepeatWrapping; mad.repeat.set(4, 1.3); mad.anisotropy = 8;
    const mesa = new THREE.Mesh(new THREE.BoxGeometry(130, 3, 40), fis({ map: mad, color: '#94806f', roughness: .46, clearcoat: .35, clearcoatRoughness: .22 })); mesa.position.set(0, -1.5, 4); mesa.receiveShadow = true; es.add(mesa);
    const sc = document.createElement('canvas'); sc.width = sc.height = 128; { const x = sc.getContext('2d'), g = x.createRadialGradient(64, 64, 20, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(.62, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
    const roce = new THREE.Mesh(new THREE.PlaneGeometry(12.6, 12.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false })); roce.rotation.x = -PI / 2; roce.position.y = .02; es.add(roce);
    const sol = new THREE.DirectionalLight('#fff1dc', 1.6); sol.position.set(-14, 26, 16); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -16, right: 16, top: 20, bottom: -10, near: 5, far: 70 }); sol.shadow.radius = 7; sol.shadow.bias = -.0006; sol.shadow.normalBias = .04; es.add(sol);

    // Peana giratoria
    const todo = new THREE.Group(); es.add(todo);
    const negro = std({ color: '#1b1a19', metalness: .85, roughness: .42 }), oro = std({ color: '#d9b36c', metalness: 1, roughness: .28 });
    const perfil = [[0, 0], [4.75, 0], [4.9, .06], [4.95, .2], [4.95, .72], [4.88, .86], [4.72, .92], [0, .92]].map(p => new THREE.Vector2(...p)); const pe = pon(todo, toCreasedNormals(new THREE.LatheGeometry(perfil, 96), .6), negro); pe.receiveShadow = true;
    pon(todo, new THREE.TorusGeometry(4.955, .035, 8, 128), oro, 0, .3).rotation.x = PI / 2;
    const eje = new THREE.Group(); eje.position.set(0, TAPA, .35); eje.rotation.x = -.16; todo.add(eje);
    pon(eje, bloque(3.4, 4.2, .34, .5, .08), negro, 0, 1.9, -D / 2 - .19); pon(eje, bloque(3.4, .5, 1.75, .12, .08), negro, 0, -.1, -.02);

    // Teléfono
    const tel = new THREE.Group(); tel.position.y = .16 + H / 2; eje.add(tel);
    const titanio = std({ color: '#a89a86', metalness: 1, roughness: .33 }), linea = std({ color: '#6f665a', metalness: .3, roughness: .6 }), vidrioNegro = fis({ color: '#050505', roughness: .12, clearcoat: 1, clearcoatRoughness: .03 });
    pon(tel, bloque(W, H, D, 1.18, .13), titanio);
    [[W / 2 + .03, 2.3, 2.1], [-W / 2 - .03, 3.6, 1.05], [-W / 2 - .03, 2.2, 1.05], [-W / 2 - .03, 4.8, .6]].forEach(([x, y, l]) => { const b = pon(tel, bloque(.24, l, .12, .11, .035), titanio, x, y, 0); b.rotation.y = PI / 2; });
    [[5.2, 1], [-5.2, 1], [5.2, -1], [-5.2, -1]].forEach(([y, l]) => pon(tel, new THREE.BoxGeometry(.012, .1, D - .27), linea, l * W / 2, y, 0));
    pon(tel, plano(W - .24, H - .24, 1.07), vidrioNegro, 0, 0, D / 2 + .004);
    // Pantalla: página + capa fija + confirmación + aviso, en un solo material
    const vacio = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); vacio.needsUpdate = true;
    const U = { tP: { value: vacio }, tF: { value: vacio }, tH: { value: vacio }, tA: { value: vacio }, y: { value: 0 }, largo: { value: 1880 }, h: { value: 0 }, a: { value: 0 }, luz: { value: 1 } };
    const pant = new THREE.Mesh(plano(W - .46, H - .46, .97), new THREE.ShaderMaterial({ uniforms: U, toneMapped: false, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `varying vec2 v; uniform sampler2D tP, tF, tH, tA; uniform float y, largo, h, a, luz;
        vec3 capa(vec3 c, vec4 t, float k) { return mix(c, t.rgb, t.a * k); }
        void main() { vec2 p = vec2(v.x, (1. - v.y) * ${AL}.); vec3 c = texture2D(tP, vec2(p.x, 1. - (p.y + y) / largo)).rgb; c = capa(c, texture2D(tF, v), 1.); c *= 1. - .5 * h;
        float q = (p.y - ${AL}. + 300. * h) / 300.; c = capa(c, texture2D(tH, vec2(p.x, 1. - q)), step(0., q) * step(q, 1.) * step(.001, h));
        float s = (p.y - mix(-100., 54., a)) / 92.; c = capa(c, texture2D(tA, vec2(p.x, 1. - s)), step(0., s) * step(s, 1.)); gl_FragColor = vec4(c * luz, 1.); }` })); pant.position.z = D / 2 + .012; tel.add(pant);
    const brillo = new THREE.Mesh(plano(W - .24, H - .24, 1.07), fis({ color: '#000', roughness: .06, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, envMapIntensity: .13 })); brillo.position.z = D / 2 + .02; tel.add(brillo);
    // Trasera: cristal mate y cámaras
    const tr = new THREE.Group(); tr.rotation.y = PI; tr.position.z = -D / 2; tel.add(tr);
    pon(tr, plano(W - .24, H - .24, 1.07), fis({ color: '#3b3630', metalness: .35, roughness: .48, clearcoat: .25, clearcoatRoughness: .45 }), 0, 0, .004);
    const ma = document.createElement('canvas'); ma.width = 1024; ma.height = 160; const mt = new THREE.CanvasTexture(ma); mt.colorSpace = THREE.SRGBColorSpace; mt.anisotropy = 8;
    const marca = new THREE.Mesh(new THREE.PlaneGeometry(4.6, .72), std({ map: mt, transparent: true, metalness: 1, roughness: .3, depthWrite: false })); marca.position.set(0, -.4, .012); tr.add(marca);
    const cx = W / 2 - 2.15, cy = H / 2 - 2.2; pon(tr, bloque(3.6, 3.7, .3, 1.05, .1), fis({ color: '#39342f', metalness: .3, roughness: .22, clearcoat: 1, clearcoatRoughness: .1 }), cx, cy, .1);
    const lente = fis({ color: '#07080c', roughness: .05, clearcoat: 1, clearcoatRoughness: .02, iridescence: .3, iridescenceIOR: 1.9, iridescenceThicknessRange: [180, 420] }), aro = new THREE.LatheGeometry([[.62, 0], [.8, 0], [.82, .04], [.82, .26], [.78, .31], [.7, .31], [.66, .27], [.64, .12]].map(p => new THREE.Vector2(...p)), 56);
    [[-.82, .84], [-.82, -.84], [.84, 0]].forEach(([x, y]) => { const g = new THREE.Group(); g.position.set(cx - x, cy + y, .24); g.rotation.x = PI / 2; tr.add(g); pon(g, aro, titanio); pon(g, new THREE.CylinderGeometry(.66, .66, .02, 48), vidrioNegro, 0, .14); pon(g, new THREE.CylinderGeometry(.42, .48, .06, 40), std({ color: '#15161a', metalness: .7, roughness: .35 }), 0, .15); const l = pon(g, new THREE.SphereGeometry(.36, 32, 16, 0, 2 * PI, 0, PI / 2), lente, 0, .16); l.scale.y = .35; pon(g, new THREE.CylinderGeometry(.655, .655, .012, 48), fis({ color: '#000', roughness: .03, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 0, .27); });
    [[.84, 1.2, .24, '#f4ead2'], [.84, -1.2, .2, '#0a0a0c']].forEach(([x, y, r, c]) => { const o = pon(tr, new THREE.CylinderGeometry(r, r, .03, 32), fis({ color: c, roughness: .2, clearcoat: 1 }), cx - x, cy + y, .255); o.rotation.x = PI / 2; });

    // Estado y movimiento
    let sector = null, nombre = '', giro = quieto ? 0 : -2.4, meta = 0, vel = 0, alza = 0, alzaM = 0, arr = null, sucio = true, raf = 0, ult = 0, visto = true, paseo = 0, relojes = [], vez = 0, lento = 0, factor = Math.min(devicePixelRatio || 1, 2), pidiendo = false, libre = 0;
    const an = []; // transiciones sueltas
    function mueve(o, a, s, f) { for (let i = an.length; i--;) if (an[i].o === o) an.splice(i, 1); if (quieto) { o.value = a; anima(); return; } an.push({ o, de: o.value, a, t: 0, s, f }); anima(); }
    const suave = t => 1 - (1 - t) ** 4;
    function anima() { sucio = true; if (!raf && visto) { ult = 0; raf = requestAnimationFrame(paso); } }
    function paso(t) {
        raf = 0; const dt = ult ? Math.min(.05, (t - ult) / 1000) : .016; if (ult) { lento = lento * .92 + (t - ult) * .08; } ult = t; let vivo = false;
        if (!arr) { if (libre > 0) { giro += vel * dt; vel *= Math.exp(-2.6 * dt); if (Math.abs(vel) < .05) { libre -= dt; if (libre <= 0) meta = 2 * PI * Math.round(giro / (2 * PI)); } vivo = true; } else { const d = meta - giro; vel += (d * 26 - vel * 8.6) * dt; giro += vel * dt; if (Math.abs(d) > .0008 || Math.abs(vel) > .002) vivo = true; else { giro = meta; vel = 0; } } } else { giro += (arr.g - giro) * Math.min(1, dt * 22); vivo = true; }
        const da = alzaM - alza; alza += da * Math.min(1, dt * 7); if (Math.abs(da) > .001) vivo = true;
        for (let i = an.length; i--;) { const x = an[i]; x.t += dt / x.s; const k = Math.min(1, x.t); x.o.value = x.de + (x.a - x.de) * (x.f || suave)(k); if (k >= 1) an.splice(i, 1); vivo = true; }
        if (cambio && Math.cos(giro) < -.15) { const c = cambio; cambio = null; c(); }
        todo.rotation.y = giro; camara(); if (vivo || sucio) { R.render(es, cam); sucio = false; } if (lento > 42 && factor > 1 && ++vez > 40) { factor = Math.max(1, factor - .5); vez = 0; lento = 20; medir(); }
        if (vivo) raf = requestAnimationFrame(paso);
    }
    let ancho = 0, alto = 0, centro = .5, dist = 60, cambio = null;
    function camara() { const a = .115 + alza, y = 7.3; cam.position.set(0, y + Math.sin(a) * dist, Math.cos(a) * dist); cam.lookAt(0, y, 0); }
    function medir() {
        const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return; ancho = w; alto = h; R.setPixelRatio(factor); R.setSize(w, h); const esc = w > 999; centro = esc ? .735 : .5;
        // el móvil ocupa la misma parte del alto en cualquier pantalla
        const parte = esc ? Math.min(.735, 640 / h) : .8; dist = 17 / parte / (2 * Math.tan(cam.fov * PI / 360)); cam.aspect = w / h; cam.setViewOffset(w, h, (.5 - centro) * w, esc ? h * .02 : h * .055, w, h); cam.updateProjectionMatrix(); anima();
    }
    function tex(c) { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace; return t; }
    function cambia(n, c) { const v = U[n].value; U[n].value = tex(c); if (v !== vacio) v.dispose(); anima(); }

    // Luz de cada local: la imagen guarda c = x/(1+x), así conserva la fuerza de las lámparas
    const luces = new Map(), pm = new THREE.PMREMGenerator(R);
    function luz(k) { if (!luces.has(k)) luces.set(k, new Promise(ok => { let n = 0; const ve = () => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); const p = x.getImageData(0, 0, c.width, c.height).data, f = new Float32Array(c.width * c.height * 4); for (let y = 0; y < c.height; y++) for (let z = 0; z < c.width; z++) { const a = (y * c.width + z) * 4, b = ((c.height - 1 - y) * c.width + z) * 4; for (let q = 0; q < 3; q++) { const v = Math.min(p[a + q] / 255, .968); f[b + q] = v / (1 - v); } const m = f[b] * .3 + f[b + 1] * .55 + f[b + 2] * .15; for (let q = 0; q < 3; q++) f[b + q] = m + (f[b + q] - m) * .45; /* balance de blancos, como haría la cámara */ f[b + 3] = 1; } const t = new THREE.DataTexture(f, c.width, c.height, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; const r = pm.fromEquirectangular(t).texture; t.dispose(); ok(r); }; i.onerror = () => { if (++n < 3) setTimeout(ve, 900 * n); else { luces.delete(k); ok(null); } }; i.src = AQUI + k + '-luz.jpg' + (n ? '?r=' + n : ''); }; ve(); })); return luces.get(k); }
    function limpia() { relojes.forEach(clearTimeout); relojes = []; mueve(U.h, 0, .4); mueve(U.a, 0, .4); }
    const luego = (f, ms) => relojes.push(setTimeout(f, ms));
    function pasea() { if (quieto) return; mueve(U.y, 900, 9, t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2); luego(() => mueve(U.y, 0, 1.6), 9800); }
    const nom = () => nombre || 'Tu negocio';

    let turno = 0;
    async function elige(k, dar = true) {
        if (k === sector) return; sector = k; const mio = ++turno; limpia(); const [p, e] = await Promise.all([pagina(k, nom()), luz(k)]); if (mio !== turno) return;
        const s = SECTORES[k], ya = () => { if (mio !== turno) return; pintaFija(); cambia('tP', p); cambia('tH', hoja(k)); U.y.value = 0; if (e) { es.environment = e; es.environmentIntensity = .85; [[brillo, .1], [mesa, .42]].forEach(([o, f]) => { const nuevo = !o.material.envMap; o.material.envMap = e; o.material.envMapIntensity = f; if (nuevo) o.material.needsUpdate = true; }); } anima(); luego(pasea, 2600); if (av.alCambiar) av.alCambiar(k); };
        if (!dar || quieto) ya(); else { cambio = ya; arr = null; libre = 0; vel += 7; meta = 2 * PI * (Math.round(giro / (2 * PI)) + 1); anima(); }
    }
    function pintaFija() { cambia('tF', fija(sector, nom())); cambia('tA', aviso(sector, nom())); const x = ma.getContext('2d'); x.clearRect(0, 0, 1024, 160); x.fillStyle = '#d9c39a'; x.textAlign = 'center'; let t = 104; do x.font = `600 ${t}px "Inter Tight", sans-serif`; while (x.measureText(nom()).width > 1000 && (t -= 4)); x.fillText(nom(), 512, 115); mt.needsUpdate = true; }
    let esperaN = 0;
    function llama(n) { nombre = n.trim(); if (!sector) return; clearTimeout(esperaN); if (!cambio) pintaFija(); esperaN = setTimeout(async () => { const k = sector, m = turno, p = await pagina(k, nom()); if (m === turno && !cambio) cambia('tP', p); }, 350); }
    function frente() { arr = null; libre = 0; meta = 2 * PI * Math.round(giro / (2 * PI)); alzaM = 0; anima(); }
    function vuelta() { arr = null; libre = 0; const m = Math.round(giro / PI) + 1; meta = m * PI; anima(); return m % 2 !== 0; }
    function reserva() { if (!sector || pidiendo) return; pidiendo = true; limpia(); frente(); mueve(U.y, 0, .5); luego(() => mueve(U.h, 1, .7), 450); luego(() => { mueve(U.a, 1, .8); if (av.alAvisar) av.alAvisar(sector); }, 1900); luego(() => { mueve(U.h, 0, .6); }, 5200); luego(() => { mueve(U.a, 0, .6); pidiendo = false; }, 7600); }

    // Dedo o ratón
    const zona = av.zona || caja, rayo = new THREE.Raycaster();
    zona.addEventListener('pointerdown', e => { if (e.button) return; arr = { x: e.clientX, y: e.clientY, g0: giro, g: giro, a: alza, m: 0, ux: e.clientX, ut: e.timeStamp, id: e.pointerId, raton: e.pointerType === 'mouse' }; vel = 0; cambio && (cambio(), cambio = null); zona.setPointerCapture(e.pointerId); zona.classList.add('coge'); anima(); });
    zona.addEventListener('pointermove', e => { if (!arr || e.pointerId !== arr.id) return; const dx = e.clientX - arr.x, dy = e.clientY - arr.y; arr.m = Math.max(arr.m, Math.hypot(dx, dy)); arr.g = arr.g0 + dx * .0095; const dt = Math.max(1, e.timeStamp - arr.ut); vel = vel * .6 + (e.clientX - arr.ux) * .0095 / dt * 1000 * .4; arr.ux = e.clientX; arr.ut = e.timeStamp; if (arr.raton) alzaM = Math.min(.75, Math.max(-.07, arr.a + dy * .004)); if (arr.m > 6 && av.alGirar) av.alGirar(); });
    const fin = e => { if (!arr || e.pointerId !== arr.id) return; const a = arr; arr = null; zona.classList.remove('coge'); if (e.type === 'pointerup' && a.m < 7) { const r = caja.getBoundingClientRect(); rayo.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); const t = rayo.intersectObject(pant)[0]; vel = 0; if (t) reserva(); else frente(); } else { if (e.timeStamp - a.ut > 90) vel = 0; vel = Math.max(-14, Math.min(14, vel)); meta = giro; libre = 5; } anima(); };
    zona.addEventListener('pointerup', fin); zona.addEventListener('pointercancel', fin);
    R.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); visto = false; if (av.alFallar) av.alFallar(); });
    new ResizeObserver(medir).observe(caja); new IntersectionObserver(e => { visto = e[0].isIntersecting; if (visto) anima(); else { cancelAnimationFrame(raf); raf = 0; } }).observe(caja); medir();
    return { elige, llama, vuelta, frente, reserva, letras, foto() { R.render(es, cam); return R.domElement.toDataURL('image/webp', .86); }, mira(g, a = 0) { giro = meta = g; alza = alzaM = a; vel = 0; anima(); } };
}
