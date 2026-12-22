// Ramo en 3D: flores de limpiapipas modeladas tira a tira, con pelusa, que se giran, se tocan y se cambian.
// crear(contenedor, { alTocar, alMover, alCargar }) devuelve { poner(estado), elegir(id), mini(tipo, color, borde), cerca(si), foto() }
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const COL = { rosa: '#F57FA8', rosaclaro: '#FBBACB', blanco: '#F6F3F4', lila: '#AE8CE6', morado: '#5B35B0', rojo: '#C8101F', amarillo: '#FFB90F', azul: '#5B9BE4', melocoton: '#FF9A5E' };
const VERDE = '#5E9A2A', OSCURO = '#2F5A2C', YEMA = '#F4B21C', CHOCO = '#3B2013';
export const FLORES = { lirio: .6, tulipan: .33, rosa: .4, gerbera: .5, girasol: .54, lavanda: .2, florecita: .25 };
const suave = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const ruido = (x, y) => Math.sin(x * 1.7 + y * 2.3) * .5 + Math.sin(x * 3.9 - y * 3.1 + 1.3) * .3 + Math.sin(x * 7.3 + y * 6.1 + 4) * .2;

// ---------- Geometría ----------
class Pieza {
    constructor() { this.p = []; this.n = []; this.st = []; this.k = []; this.i = []; }
    // Superficie de M x N puntos; fn(a, b) da { p, s, t, ao, pal, mix, pelo }. cerrada: la vuelta M se une consigo misma
    malla(M, N, cerrada, fn) {
        const g = [], base = this.p.length / 3, W = M + 1;
        for (let j = 0; j <= N; j++) for (let i = 0; i <= M; i++) g.push(fn(i / M, j / N));
        const en = (i, j) => g[j * W + (cerrada ? (i + M) % M : Math.min(M, Math.max(0, i)))].p;
        const du = V(), dv = V(), n = V();
        for (let j = 0; j <= N; j++) for (let i = 0; i <= M; i++) {
            const q = g[j * W + i], j0 = j === 0 ? 1 : j === N ? N - 1 : j;
            du.subVectors(en(i + 1, j0), en(i - 1, j0)); dv.subVectors(en(i, Math.min(N, j + 1)), en(i, Math.max(0, j - 1)));
            n.crossVectors(du, dv).normalize(); if (!(n.lengthSq() > .5)) n.set(0, 1, 0);
            this.p.push(q.p.x, q.p.y, q.p.z); this.n.push(n.x, n.y, n.z); this.st.push(q.s, q.t); this.k.push(q.pal || 0, q.mix || 0, q.ao === undefined ? 1 : q.ao, q.pelo === undefined ? 1 : q.pelo);
        }
        for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) { const a = base + j * W + i, b = a + 1, c = a + W, d = c + 1; this.i.push(a, b, c, b, d, c); }
    }
    // Pétalo: n tiras de limpiapipas una junto a otra que se juntan en la punta
    petalo(o) {
        const n = o.tiras, top = n * 5, bot = Math.max(6, n * 2), M = top + bot, r = o.ancho / n, eje = V(0, 1, 0);
        this.malla(M, o.N || 20, true, (a, v) => {
            const q = (a * M) % M, arriba = q <= top, u = arriba ? -1 + 2 * q / top : 1 - 2 * (q - top) / bot;
            const w = Math.max(.03, o.forma(v)) * o.ancho, e = .004, c = o.curva(v), c2 = o.curva(Math.min(1, v + e)), c1 = o.curva(Math.max(0, v - e));
            let tx = c2[0] - c1[0], ty = c2[1] - c1[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
            const x = (u + 1) / 2 * n, f = x - Math.floor(Math.min(x, n - 1e-4)) - .5, prof = Math.sqrt(Math.max(0, 1 - 4 * f * f));
            const gr = r * (.35 + .65 * Math.sqrt(Math.min(1, w / o.ancho))) * (arriba ? .15 + .85 * prof : -(.15 + .7 * Math.min(1, 3 * (1 - Math.abs(u)))));
            const cup = (o.copa || 0) * u * u * w + (o.onda || 0) * Math.sin(v * 13 + (o.az || 0) * 5) * u * u * w + (o.nervio || 0) * Math.abs(u) * w;
            const h = gr + cup;
            const ro = c[0] - ty * h, p = o.envuelve ? V(ro, c[1] + tx * h, 0) : V(ro, c[1] + tx * h, -u * w); p.applyAxisAngle(eje, (o.az || 0) + (o.envuelve ? u * w / Math.max(.06, c[0]) : 0));
            if (o.mover) p.add(o.mover);
            const borde = Math.max(suave(1 - 2 / n - .02, 1 - 2 / n + .06, Math.abs(u)), suave(.93, .97, v));
            return { p, s: u * o.ancho, t: v * (o.largo || .55), ao: arriba ? .32 + .68 * prof : .75, pal: o.pal || 0, mix: o.borde === false ? 0 : borde };
        });
    }
    tubo(curva, r, o = {}) {
        const N = o.N || 24, M = o.M || 8, T = V(), A = V(), B = V(), ref = V(.13, .2, .97);
        this.malla(M, N, true, (a, v) => {
            const c = curva(v); T.subVectors(curva(Math.min(1, v + .01)), curva(Math.max(0, v - .01))).normalize();
            A.crossVectors(ref, T).normalize(); B.crossVectors(T, A);
            const R = (typeof r === 'function' ? r(v) : r), g = -a * 2 * PI;
            return { p: c.clone().addScaledVector(A, Math.cos(g) * R).addScaledVector(B, Math.sin(g) * R), s: a * 2 * PI * R, t: v * (o.largo || 1), pal: o.pal || 0, mix: o.mix || 0, pelo: o.pelo === undefined ? 1 : o.pelo, ao: o.ao || 1 };
        });
    }
    bola(c, r, o = {}) {
        this.malla(o.M || 10, o.N || 7, true, (a, v) => {
            const f = v * PI, g = a * 2 * PI;
            return { p: V(Math.sin(f) * Math.cos(g) * r, -Math.cos(f) * r * (o.alto || 1), Math.sin(f) * Math.sin(g) * r).applyEuler(o.giro || new THREE.Euler()).add(c), s: a * 2 * PI * r, t: v * PI * r, pal: o.pal || 0, mix: o.mix || 0, pelo: o.pelo === undefined ? 1 : o.pelo, ao: o.ao || 1 };
        });
    }
    // Disco de una tira enrollada en espiral (el centro de las gerberas y los girasoles)
    espiral(R, vueltas, alto, y, pal) {
        this.malla(40, vueltas * 6, true, (a, v) => {
            const g = -a * 2 * PI, f = v * vueltas + a, k = f - Math.floor(f) - .5, prof = Math.sqrt(Math.max(0, 1 - 4 * k * k)), rr = (1 - v) * R;
            return { p: V(Math.cos(g) * rr, y + alto * Math.sqrt(Math.max(0, 1 - (1 - v) * (1 - v))) + prof * R / vueltas * .55, Math.sin(g) * rr), s: (1 - v) * R, t: a * 2 * PI * rr, pal, ao: .3 + .7 * prof };
        });
    }
    // Pétalo redondo hecho con aros, uno dentro de otro, y curvado alrededor de la flor (la rosa)
    aros(o) {
        for (const cara of [1, -1]) this.malla(34, o.n * 5, true, (a, v) => {
            const g = -a * 2 * PI * cara, rr = 1 - v * .97, f = rr * o.n, k = f - Math.floor(Math.min(f, o.n - 1e-4)) - .5, prof = Math.sqrt(Math.max(0, 1 - 4 * k * k)), x = Math.cos(g) * rr, y = (Math.sin(g) * rr + 1) / 2;
            const R = o.r * Math.pow(Math.sin(PI / 2 * (.12 + .88 * y)), .75) + o.abre * Math.pow(y, 4) + .02 * x * x, h = (.12 + .88 * prof) * o.ancho / o.n * .62 * cara, an = o.az + x * o.ancho * (.62 + .38 * Math.sin(PI * Math.min(1, y + .1))) / Math.max(.07, o.r);
            return { p: V(Math.cos(an) * (R + h), o.y + o.alto * (y - o.abre * 1.1 * Math.pow(y, 6)) - .05 * x * x, -Math.sin(an) * (R + h)), s: rr * o.ancho, t: a * 6.28 * rr * o.ancho, ao: .3 + .7 * prof, mix: rr > 1 - 1 / o.n ? 1 : 0 };
        });
    }
    geo(capas) {
        const g = new THREE.InstancedBufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
        g.setAttribute('aST', new THREE.Float32BufferAttribute(this.st, 2)); g.setAttribute('aK', new THREE.Float32BufferAttribute(this.k, 4)); g.setIndex(this.i);
        g.setAttribute('aCapa', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: capas }, (_, i) => i / Math.max(1, capas - 1))), 1)); g.instanceCount = capas;
        g.computeBoundingSphere();
        const s = new THREE.BufferGeometry(); s.setAttribute('position', g.attributes.position); s.setIndex(g.index); g.userData.sombra = s; return g;
    }
}
const hoja = v => Math.pow(Math.sin(PI * Math.min(1, .06 + .94 * v)), .75);          // estrecha, ancha y en punta
const lagrima = v => Math.pow(Math.sin(PI * Math.pow(v * .97 + .015, 1.35)), .6);     // más ancha hacia la punta
const HACER = {
    lirio(q) {
        for (let i = 0; i < 6; i++) {
            const dentro = i % 2, z = Math.sin(i * 7.7) * .05;
            q.petalo({ az: i * PI / 3 + z * .6, tiras: 7, ancho: dentro ? .168 : .19, forma: hoja, copa: -.16, nervio: .3, largo: .62, N: 24, curva: v => [.03 + .6 * Math.pow(v, .94) * (dentro ? 1 : .96), .02 + (.3 + z) * Math.sin(v * PI * .72) + (dentro ? -.012 : .022) - .13 * v * v * v] });
        }
        for (let i = 0; i < 6; i++) {
            const a = i * PI / 3 + .4, d = .1 + .035 * Math.sin(i * 5), f = v => V(Math.cos(a) * d * v * (.6 + .5 * v), .05 + v * (.27 + .03 * Math.sin(i * 3)), Math.sin(a) * d * v * (.6 + .5 * v));
            q.tubo(f, .0065, { N: 6, M: 5, pal: 4, pelo: 0 }); q.bola(f(1.04), .0165, { M: 8, N: 6, alto: 1.75, pal: 4, pelo: 0, giro: new THREE.Euler(Math.sin(a) * .5, 0, -Math.cos(a) * .5) });
        }
        q.tubo(v => V(0, -.12 + v * .15, 0), v => .035 + .03 * v, { N: 4, pal: 3 });
    },
    tulipan(q) {
        for (let i = 0; i < 6; i++) {
            const f = i % 2 ? 1 : .86;
            q.petalo({ az: i * PI / 3, tiras: 6, ancho: .2, envuelve: true, forma: v => Math.pow(Math.sin(PI * Math.min(1, .16 + .84 * v)), .7), largo: .6, N: 20, curva: v => [f * (.03 + .235 * Math.pow(Math.sin(PI * Math.min(1, v * .86 + .02)), .8)), .02 + .62 * v] });
        }
        q.tubo(v => V(0, -.12 + v * .16, 0), v => .035 + .04 * v, { N: 4, pal: 3 });
    },
    rosa(q) {
        // capas de fuera adentro: abiertas por el borde y cada vez más cerradas
        [[5, .34, .25, .27, .13, .3, -.07], [5, .26, .31, .24, .085, .95, -.04], [4, .185, .345, .2, .05, .2, -.02], [3, .12, .36, .16, .025, .8, 0]].forEach(([n, r, alto, ancho, abre, g, y], k) => {
            for (let i = 0; i < n; i++) q.aros({ az: g + i * 2 * PI / n + Math.sin(i * 5 + k) * .1, r: r * (1 + .05 * Math.sin(i * 7)), alto: alto * (1 + .05 * Math.cos(i * 4 + k)), ancho, abre, y, n: k < 2 ? 5 : 4 });
        });
        q.tubo(v => { const a = v * 11, r = .01 + .05 * v; return V(Math.cos(a) * r, .345 - .03 * v, Math.sin(a) * r); }, .024, { N: 40, M: 7, largo: .5 });
        for (let i = 0; i < 5; i++) q.petalo({ az: i * 2 * PI / 5, tiras: 3, ancho: .07, pal: 3, borde: false, forma: hoja, largo: .3, N: 8, curva: v => [.03 + .3 * v, -.05 + .05 * Math.sin(v * PI)] });
    },
    gerbera(q) {
        for (let i = 0; i < 22; i++) q.petalo({ az: i * 2 * PI / 22 + Math.sin(i * 9) * .03, tiras: 3, ancho: .066, forma: lagrima, largo: .4, N: 11, borde: false, curva: v => [.12 + .39 * v, (i % 2 ? .012 : .045) + .06 * Math.sin(v * PI * .8) - .04 * v * v] });
        for (let i = 0; i < 20; i++) q.petalo({ az: i * 2 * PI / 20, tiras: 2, ancho: .036, forma: lagrima, largo: .14, N: 6, curva: v => [.11 + .13 * v, .07 + .06 * Math.sin(v * PI * .75)], pal: 1, borde: false });
        q.espiral(.135, 5, .05, .07, 2); q.tubo(v => V(0, -.12 + v * .15, 0), v => .03 + .06 * v, { N: 4, pal: 3 });
    },
    girasol(q) {
        for (let k = 0; k < 2; k++) for (let i = 0; i < 16; i++) q.petalo({ az: (i + k * .5) * 2 * PI / 16, tiras: 4, ancho: .082, forma: lagrima, largo: .4, N: 11, curva: v => [.14 + (k ? .4 : .36) * v, (k ? .0 : .05) + .07 * Math.sin(v * PI * .8) - .05 * v * v] });
        q.espiral(.2, 7, .055, .06, 5); q.tubo(v => V(0, -.12 + v * .14, 0), v => .03 + .08 * v, { N: 4, pal: 3 });
    },
    lavanda(q) {
        for (let j = 0; j < 9; j++) { const n = j > 7 ? 3 : 5, r = .085 * (1 - j * .055);
            for (let i = 0; i < n; i++) { const a = (i + (j % 2) * .5) * 2 * PI / n; q.bola(V(Math.cos(a) * r * .72, -.3 + j * .088, Math.sin(a) * r * .72), .052 - j * .0016, { M: 10, N: 7, alto: 1.25, giro: new THREE.Euler(Math.sin(a) * .7, 0, -Math.cos(a) * .7), mix: 0, ao: .92 }); } }
        q.bola(V(0, .5, 0), .04, { alto: 1.4 }); q.tubo(v => V(0, -.42 + v * .8, 0), .026, { N: 6, pal: 3 });
    },
    florecita(q) {
        for (let i = 0; i < 5; i++) q.petalo({ az: i * 2 * PI / 5, tiras: 4, ancho: .098, forma: v => Math.pow(Math.sin(PI * Math.min(.94, .1 + .84 * v)), .55), largo: .22, N: 10, curva: v => [.03 + .21 * v, .01 + .07 * Math.sin(v * PI * .7)] });
        q.espiral(.07, 3, .04, .04, 2); q.tubo(v => V(0, -.1 + v * .12, 0), .024, { N: 3, pal: 3 });
    },
    hoja(q) { q.petalo({ tiras: 5, ancho: .13, forma: hoja, copa: .3, nervio: .35, largo: .95, N: 22, pal: 3, borde: false, curva: v => [.95 * v * (.55 + .25 * v), .72 * Math.sin(v * PI * .55)] }); },
    rizo(q) { q.tubo(v => { const a = v * PI * 11, r = .085; return V(Math.cos(a) * r, v * .8, Math.sin(a) * r); }, .036, { N: 150, M: 7, largo: 3, pal: 3 }); }
};

// ---------- Pelusa ----------
const VERT = `attribute vec2 aST; attribute vec4 aK; attribute float aCapa; uniform vec3 uPal[6]; uniform float uLargo;
varying vec2 vST; varying vec3 vCol; varying vec3 vD;`;
const MOVER = `
    vST = aST; int ip = int(aK.x + .5); vCol = mix(uPal[ip], uPal[1], aK.y); vD = vec3(aCapa, aK.z, aK.w);
    if (aCapa > 0. && aK.w < .01) transformed = vec3(0.);
    else transformed += normal * (uLargo * aCapa * aK.w * (.55 + .45 * aK.z)) - vec3(0., .1, 0.) * uLargo * aCapa * aCapa;`;
const FRAG = `varying vec2 vST; varying vec3 vCol; varying vec3 vD; uniform float uLuz;
float hh(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`;
const PELO = `
    float capa = vD.x, aa = vD.y, h1 = .5; vec3 tono = vCol;
    if (vD.z > .01) {
        vec2 q = vST * vec2(62., 118.); q += capa * vec2(sin(vST.y * 47. + vST.x * 31.), cos(vST.x * 53. - vST.y * 29.)) * 1.1;
        vec2 id = floor(q), f = fract(q) - .5; h1 = hh(id); float largo = .3 + .7 * hh(id + 17.3);
        if (capa > 0.) { float rad = .62 * (1. - capa / largo * .8); if (capa > largo || length(f * vec2(.75, 1.)) > rad) discard; }
        float claro = dot(tono, vec3(.3, .59, .11));
        tono *= mix(.32 + .42 * claro, 1., aa) * mix(.56 + .34 * claro, 1.1, capa) * (.86 + .28 * h1);
        tono = mix(tono, vec3(1.), .1 * capa * capa);
    }
    diffuseColor.rgb = tono * uLuz;`;
function material(pal) {
    const m = new THREE.MeshStandardMaterial({ roughness: .92, metalness: 0 });
    m.userData.u = { uPal: { value: pal.map(c => new THREE.Color(c)) }, uLargo: { value: .036 }, uLuz: { value: 1 } };
    m.onBeforeCompile = s => {
        Object.assign(s.uniforms, m.userData.u);
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + MOVER);
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG).replace('#include <color_fragment>', PELO)
            .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vD.z > .01 ? roughness : .3;')
            .replace('#include <normal_fragment_maps>', 'if (vD.z > .01) normal = normalize(normal + (vec3(h1, hh(vST * 91.), hh(vST * 57.)) - .5) * .55);')
            .replace('#include <opaque_fragment>', 'if (vD.z > .01) { float bor = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.5); outgoingLight += diffuseColor.rgb * bor * (.25 + .55 * capa) * .8; }\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'pelusa'; return m;
}
const SOMBRA = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

const paleta = (t, c, b) => { const A = COL[c] || COL.rosa, B = b && b !== 'ninguno' ? COL[b] : A; return [A, B, YEMA, t === 'lavanda' || t === 'lirio' ? OSCURO : VERDE, '#FBFAF6', CHOCO]; };

// ---------- Papel, lazo y tarjeta ----------
const PAPEL = { blanco: '#F7F4F2', rosa: '#F3A9C4', crema: '#C39A6B', lila: '#CDB2EC', negro: '#2B2627', panal: '#F3BFCE', periodico: '#EFE8DB' };
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
function dibujoPapel(k) {
    if (k === 'periodico') return lienzo(512, 512, (x, w, h) => {
        x.fillStyle = '#EFE8DB'; x.fillRect(0, 0, w, h); x.fillStyle = '#2B2723'; x.font = '700 58px Georgia, serif'; x.fillText('El Jardín', 24, 64); x.fillRect(24, 82, 464, 3);
        for (let c = 0; c < 3; c++) for (let r = 0; r < 34; r++) { x.fillStyle = 'rgba(43,39,35,.5)'; x.fillRect(24 + c * 160, 100 + r * 12, r % 7 === 6 ? 80 : 134 + (r * 37 % 10), 4.5); }
        x.fillStyle = '#B9AF9F'; x.fillRect(184, 220, 134, 110);
    });
    if (k === 'panal') return lienzo(224, 194, (x, w, h) => {
        x.fillStyle = '#F8CCD8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#DE8CA6'; x.lineWidth = 5; const r = 32.3;
        for (let i = -1; i < 6; i++) for (let j = -1; j < 5; j++) { const cx = i * 56 + (j % 2 ? 28 : 0), cy = j * 48.5; x.beginPath(); for (let a = 0; a < 7; a++) x.lineTo(cx + r * Math.sin(a * PI / 3), cy + r * Math.cos(a * PI / 3)); x.stroke(); }
    });
    if (k === 'crema') return lienzo(512, 512, (x, w, h) => { x.fillStyle = '#C39A6B'; x.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(${Math.random() > .5 ? '95,62,30' : '240,214,170'},.16)`; x.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 16, 1.2); } });
    return null;
}
const arruga = lienzo(256, 256, (x, w, h) => { const d = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = i / w * 2 * PI, b = j / h * 2 * PI, r = 1 - Math.abs(Math.sin(a * 2 + 2 * Math.sin(b)) * .5 + Math.sin(b * 3 + 1.7 * Math.cos(a)) * .3 + Math.sin(a * 5 - b * 4) * .2), v = 110 + 110 * r + Math.random() * 14; d.data.set([v, v, v, 255], (j * w + i) * 4); } x.putImageData(d, 0, 0); });
arruga.colorSpace = THREE.NoColorSpace;
function superficie(M, N, fn) {
    const p = [], uv = [], ix = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= M; i++) { const q = fn(i / M, j / N); p.push(q.x, q.y, q.z); uv.push(i / M, j / N); }
    for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) { const a = j * (M + 1) + i, c = a + M + 1; ix.push(a, a + 1, c, a + 1, c + 1, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const ATADO = 1.12;                                     // altura del lazo sobre la mesa
function hojaPapel(az, alto, abre, semilla) {           // una hoja de papel doblada alrededor del ramo
    return superficie(56, 40, (a, v) => {
        const u = a * 2 - 1, g = az + u * abre, frente = Math.cos(g), H = alto * (1 - .2 * Math.pow(Math.abs(u), 1.3) + .035 * Math.sin(u * 7 + semilla * 3));
        if (v < .3) { const k = 1 - v / .3, r = .13 + .3 * Math.pow(k, 1.25) * (1 + .16 * Math.sin(g * 7 + semilla)); return V(Math.sin(g) * r, -ATADO * .97 * k, Math.cos(g) * r); }
        const k = (v - .3) / .7, al = (.3 + suave(0, .55, k) * (.52 + .03 * frente)) + .05 * k * Math.sin(u * 8 + semilla * 5) + .028 * k * ruido(u * 5 + semilla, k * 5), l = k * H;
        return V(Math.sin(g) * (.13 + Math.sin(al) * l), Math.cos(al) * l + .05 * k * k * ruido(u * 3, semilla), Math.cos(g) * (.13 + Math.sin(al) * l));
    });
}
function cinta(puntos, ancho, ladeo) {
    const c = new THREE.CatmullRomCurve3(puntos.map(p => V(...p)));
    return superficie(6, 48, (a, v) => { const p = c.getPoint(v), t = c.getTangent(v), l = V(...ladeo).addScaledVector(t, -V(...ladeo).dot(t)).normalize(), w = ancho * (typeof puntos.w === 'function' ? puntos.w(v) : 1); return p.addScaledVector(l, (a - .5) * w).add(V(0, 0, .012 * Math.sin(a * PI))); });
}

// ---------- Escena ----------
export function crear(caja, avisos) {
    const movil = matchMedia('(pointer: coarse)').matches, quieto = matchMedia('(prefers-reduced-motion: reduce)').matches; let CAPAS = movil ? 9 : 13;
    const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    R.setPixelRatio(Math.min(devicePixelRatio, movil ? 2 : 2)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.5;
    const lz = R.domElement; caja.appendChild(lz); lz.style.touchAction = 'pan-y';
    const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .1, 60), ramo = new THREE.Group(); escena.add(ramo);
    const sol = new THREE.DirectionalLight('#ffffff', 2.7); sol.position.set(3.4, 6.2, 4.2); sol.castShadow = true; sol.shadow.mapSize.set(movil ? 1024 : 2048, movil ? 1024 : 2048);
    Object.assign(sol.shadow.camera, { left: -3.4, right: 3.4, top: 3.8, bottom: -3.4, near: 1, far: 16 }); sol.shadow.bias = -.0012; sol.shadow.normalBias = .03; sol.shadow.radius = 5; sol.target.position.set(0, 1.5, 0); escena.add(sol, sol.target);
    const relleno = new THREE.DirectionalLight('#dfe6ff', .9); relleno.position.set(-4, 2.5, 3); escena.add(relleno);
    const cargar = new THREE.TextureLoader();
    // Si una imagen falla se reintenta; y si no llega, el ramo sale igual con luz de estudio
    function imagen(url, bien, mal, n = 0) { cargar.load(url + (n ? '?r=' + n : ''), bien, undefined, () => n < 2 ? setTimeout(() => imagen(url, bien, mal, n + 1), 900 * (n + 1)) : mal && mal()); }
    function empieza() { listo.luz = true; anima(); if (avisos.alCargar) avisos.alCargar(); }
    imagen('img/r3-luz.jpg', t => { t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.PMREMGenerator(R); escena.environment = g.fromEquirectangular(t).texture; escena.environmentIntensity = 1.1; g.dispose(); t.dispose(); empieza(); },
        () => { const h = new THREE.HemisphereLight('#ffffff', '#c9b3a6', 2.2); escena.add(h); me.add(h.clone()); empieza(); });
    const listo = {};

    // La mesa, con el borde del fondo desenfocado como en una foto
    const madera = new THREE.Texture(); imagen('img/r3-mesa.jpg', t => { madera.image = t.image; madera.needsUpdate = true; mm.color.set('#ffffff'); mm.map = madera; mm.needsUpdate = true; anima(); }); madera.colorSpace = THREE.SRGBColorSpace; madera.wrapS = madera.wrapT = THREE.RepeatWrapping; madera.repeat.set(5, 3.4); madera.rotation = PI / 2; madera.anisotropy = 8;
    const mm = new THREE.MeshStandardMaterial({ color: '#D3BFA8', roughness: .55, transparent: true });
    const borde = { value: 0 }; mm.onBeforeCompile = s => { s.uniforms.uBorde = borde; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = position.xy;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uBorde; varying vec2 vQ;').replace('#include <opaque_fragment>', 'diffuseColor.a *= 1. - smoothstep(2.3 + uBorde, 4.6 + uBorde * 1.4, vQ.y);\n#include <opaque_fragment>'); };
    const mesa = new THREE.Mesh(new THREE.PlaneGeometry(26, 26, 40, 40), mm); mesa.rotation.x = -PI / 2; mesa.position.z = 0; mesa.receiveShadow = true; escena.add(mesa);

    const GEO = {}, geo = t => GEO[t] || (GEO[t] = (() => { const q = new Pieza(); HACER[t](q); return q.geo(CAPAS); })());
    function planta(t, c, b) { const m = new THREE.Mesh(geo(t), material(paleta(t, c, b))); m.receiveShadow = true; const s = new THREE.Mesh(geo(t).userData.sombra, SOMBRA); s.castShadow = true; m.add(s); return m; }
    const TALLO = new THREE.CylinderGeometry(.022, .022, 1, 7), VTALLO = new THREE.MeshStandardMaterial({ color: '#3E6B34', roughness: 1 });
    TALLO.translate(0, .5, 0);

    // ---------- Colocar las flores: se reparten solas en una cúpula ----------
    const vivas = new Map(), eje = V(0, Math.cos(.17), Math.sin(.17)); let Rd = 1.6, Rv = 1.6, elegida = null, arrastre = null;
    const ALTA = { tulipan: 1, lavanda: 1 };
    function sitio(f, i) {
        const g = i * 2.4 + .6, a = ALTA[f.t] ? .5 : .22 + .1 * (i % 4), d = V(Math.sin(a) * Math.cos(g), 0, Math.sin(a) * Math.sin(g));
        return eje.clone().add(d).add(ALTA[f.t] ? V(0, .5, -.12) : V(0, 0, 0)).normalize();
    }
    function repartir() {
        const L = [...vivas.values()].filter(f => !f.fuera); let area = 0; L.forEach(f => area += FLORES[f.t] ** 2);
        Rd = Math.min(2.5, Math.max(1.42, Math.sqrt(area * .96)));
        const e = V();
        for (let k = 0; k < 160; k++) {
            for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
                const a = L[i], b = L[j], min = (FLORES[a.t] + FLORES[b.t]) * .93 / Rd; e.subVectors(a.d, b.d); let l = e.length();
                if (l < 1e-3) { e.set(.01 * (i + 1), 0, .01 * (j + 1)); l = e.length(); }
                if (l < min) { e.multiplyScalar((min - l) / l * .5); a.d.addScaledVector(e, a.fijo ? .25 : 1); b.d.addScaledVector(e, b.fijo ? -.25 : -1); }
            }
            // que el conjunto quede centrado, para verse lleno desde cualquier lado
            let mx = 0, mz = 0; L.forEach(f => { const w = FLORES[f.t] ** 2 / area; mx += f.d.x * w; mz += f.d.z * w; }); L.forEach(f => { if (!f.fijo && k < 140) { f.d.x -= mx * .06; f.d.z -= (mz - .07) * .06; } });
            L.forEach(f => { if (!f.fijo) f.d.addScaledVector(ALTA[f.t] ? V(0, 1, -.06) : eje, .009); f.d.normalize(); if (f.d.y < .5) { const h = Math.hypot(f.d.x, f.d.z) || 1, q = .866 / h; f.d.set(f.d.x * q, .5, f.d.z * q); } });
        }
    }
    const UP = V(0, 1, 0), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), va = V();
    function coloca(f) {
        const alza = (ALTA[f.t] ? .16 : 0) + f.extra + f.sube * .42, l = Rv + alza;
        f.g.quaternion.setFromUnitVectors(UP, va.copy(f.dv).normalize()); qa.setFromEuler(new THREE.Euler(f.bx, 0, f.bz)); f.g.quaternion.premultiply(qa);
        f.g.scale.setScalar(Math.max(.001, f.s)); f.tallo.scale.y = l; f.cab.position.y = l;
        va.copy(f.dv).multiplyScalar(ALTA[f.t] ? 1.6 : .75).add(V(0, .06, ALTA[f.t] ? .04 : .2)).normalize(); qb.setFromUnitVectors(UP, va); qa.setFromUnitVectors(UP, f.dv.clone().normalize()).invert();
        f.cab.quaternion.copy(qa).multiply(qb).multiply(qa.setFromAxisAngle(UP, f.giro));
        f.m.material.userData.u.uLuz.value = f.luz;
    }
    const verdes = new THREE.Group(), perlas = new THREE.Group(), papel = new THREE.Group(), tarjeta = new THREE.Group(); ramo.position.y = ATADO; ramo.add(verdes, perlas, papel, tarjeta);
    // Los huecos más libres entre las flores, para que un rizo o una perla no tape ninguna
    function huecos(n, max, min) {
        const C = [], O = [...vivas.values()].filter(f => !f.fuera).map(f => [f.d, FLORES[f.t] * .85 / Rd]), S = [];
        for (let i = 0; i < 260; i++) { const g = i * 2.39996, a = min + (max - min) * Math.sqrt((i + .5) / 260); C.push(V(Math.sin(a) * Math.sin(g), Math.cos(a), Math.sin(a) * Math.cos(g))); }
        for (let k = 0; k < n; k++) { let m = null, mejor = -9; C.forEach(c => { let q = 9; O.forEach(([d, r]) => { q = Math.min(q, c.distanceTo(d) - r); }); S.forEach(d => { q = Math.min(q, c.distanceTo(d) - .16); }); if (q > mejor) { mejor = q; m = c; } }); if (mejor < .015) break; S.push(m); }
        return S;
    }
    function hacerVerdes() {
        verdes.children.forEach(o => o.children[0].material.dispose()); verdes.clear();
        // corona de hojas por todo el borde, relleno entre las flores y tres rizos
        const L = []; for (let i = 0; i < 9; i++) L.push([.35 + i * 2 * PI / 9, .98 + .1 * Math.sin(i * 4), 'hoja', .9 + .1 * Math.sin(i * 7)]); for (let i = 0; i < 6; i++) L.push([i * PI / 3, .42 + .12 * (i % 2), 'hoja', .62]);
        huecos(3, .8, .5).forEach(d => L.push([Math.atan2(d.x, d.z), Math.acos(d.y), 'rizo', .9]));
        L.forEach(([g, a, t, e]) => {
            const o = new THREE.Group(), m = planta(t, 'rosa'); m.scale.setScalar(e); m.position.y = t === 'rizo' ? Rd * .82 : e < .7 ? Rd * .6 : Rd * .68; m.rotation.y = -PI / 2; o.add(m); const k = t === 'rizo' ? a : a * (.68 + .12 * Rd);
            o.quaternion.setFromUnitVectors(UP, V(Math.sin(g) * Math.sin(k), Math.cos(k), Math.cos(g) * Math.sin(k))); if (t === 'hoja') m.rotation.y = -g + PI / 2 + Math.sin(g * 9) * .3; o.userData.b = o.quaternion.clone(); verdes.add(o);
        });
    }
    const PERLA = new THREE.MeshPhysicalMaterial({ color: '#F6EEE6', roughness: .22, clearcoat: .8, sheen: .4 }), HILO = new THREE.MeshStandardMaterial({ color: '#DDD3C4', roughness: .6 });
    function hacerPerlas() {
        perlas.clear(); const bg = new THREE.SphereGeometry(.052, 20, 14), hg = new THREE.CylinderGeometry(.006, .006, 1, 5); hg.translate(0, .5, 0);
        huecos(11, .95, 0).forEach((d, i) => { const l = Rd + .16 + .08 * Math.sin(i * 4), b = new THREE.Mesh(bg, PERLA), h = new THREE.Mesh(hg, HILO); b.position.copy(d).multiplyScalar(l); h.quaternion.setFromUnitVectors(UP, d); h.scale.y = l; b.castShadow = true; perlas.add(b, h); });
    }
    let RP = 0;
    function hacerPapel(k, lazo) {
        papel.traverse(o => { if (o.geometry) o.geometry.dispose(); }); papel.clear(); const map = dibujoPapel(k); if (map) map.repeat.set(k === 'panal' ? 9 : 2, k === 'panal' ? 10 : 2);
        const am = arruga.clone(); am.repeat.set(2, 2); am.needsUpdate = true;
        const fino = k === 'blanco' || k === 'rosa' || k === 'lila';
        const m = new THREE.MeshPhysicalMaterial({ color: map ? '#ffffff' : PAPEL[k], map, bumpMap: am, bumpScale: 1.6, roughness: .78, side: THREE.DoubleSide, sheen: fino ? .3 : 0, emissive: fino ? PAPEL[k] : '#000', emissiveIntensity: fino ? .1 : 0 });
        RP = Rd; const e = .62 + Rd * .3;
[[PI, 1.86, 1, 1], [PI - 1.1, 1.72, .95, 2], [PI + 1.1, 1.74, .95, 3], [1.2, 1.56, .9, 4], [-1.2, 1.58, .9, 5], [.42, 1.4, .85, 6], [-.45, 1.36, .9, 7]].forEach(([az, H, ab, s], i) => { const h = new THREE.Mesh(hojaPapel(az, H * e, ab, s), m); h.castShadow = h.receiveShadow = true; h.scale.setScalar(1 + i * .012); papel.add(h); });
        const c = new THREE.Color(COL[lazo] || COL.rosa), raso = new THREE.MeshPhysicalMaterial({ color: c, roughness: .34, sheen: 1, sheenColor: c.clone().lerp(new THREE.Color('#fff'), .5), sheenRoughness: .4, side: THREE.DoubleSide });
        const b = new THREE.Mesh(superficie(40, 4, (a, v) => { const g = a * 2 * PI, r = .185 + .012 * Math.sin(v * PI); return V(Math.sin(g) * r, (v - .5) * .17, Math.cos(g) * r); }), raso), L = [];
        const an = x => { x.w = v => .36 + .64 * Math.sqrt(Math.sin(PI * Math.min(1, Math.max(0, v)))) - .3 * Math.exp(-Math.pow((v - .5) / .12, 2)); return x; };
        [1, -1].forEach(s => {
            L.push(cinta(an([[0, 0, .25], [.2 * s, .07, .42], [.46 * s, .13, .42], [.6 * s, .12, .3], [.46 * s, .07, .2], [.2 * s, .01, .2], [0, 0, .22]]), .27, [.12 * s, 1, 0]));
            L.push(cinta([[0, 0, .23], [.1 * s, -.16, .36], [.15 * s, -.42, .47], [.25 * s, -.72, .53], [.27 * s, -.98, .62]], .15, [1, 0, .25 * s]));
        });
        const nudo = new THREE.Mesh(new THREE.SphereGeometry(.075, 18, 14), raso); nudo.position.z = .25; nudo.scale.set(.85, 1, .7);
        [b, nudo, ...L.map(g => new THREE.Mesh(g, raso))].forEach(x => { x.castShadow = x.receiveShadow = true; papel.add(x); });
    }
    let textoT = null;
    function hacerTarjeta(si, para) {
        const k = si ? 'T' + para : ''; if (k === textoT) return; textoT = k; tarjeta.traverse(o => { if (o.material && o.material.map) o.material.map.dispose(); }); tarjeta.clear(); if (!si) return;
        const t = lienzo(720, 460, (x, w, h) => {
            x.fillStyle = '#FFFDFB'; x.fillRect(0, 0, w, h); x.strokeStyle = '#E9A3B7'; x.lineWidth = 5; x.strokeRect(24, 24, w - 48, h - 48); x.textAlign = 'center'; x.fillStyle = '#3A2229';
            if (para) { x.font = '600 62px Caveat, cursive'; x.fillText('Para', w / 2, 158); let s = 148; do { x.font = '600 ' + s + 'px Caveat, cursive'; s -= 6; } while (x.measureText(para).width > w - 110 && s > 40); x.fillStyle = '#C4506E'; x.fillText(para, w / 2, 296); } else { x.font = '600 100px Caveat, cursive'; x.fillText('Tu mensaje', w / 2, 255); }
            x.fillStyle = '#7A5F66'; x.font = '500 30px Fraunces, Georgia, serif'; x.fillText('Pétalo Eterno', w / 2, 390);
        }); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
        const p = new THREE.Mesh(superficie(12, 8, (a, v) => V((a - .5) * .92, (v - .5) * .59, .03 * Math.sin(a * PI))), new THREE.MeshStandardMaterial({ map: t, roughness: .7, side: THREE.DoubleSide }));
        p.castShadow = true; p.position.set(.62, .62, 1.2); p.rotation.set(-.3, .16, -.09); tarjeta.add(p);
    }

    // ---------- Estado ----------
    let ant = {};
    function poner(e) {
        const ids = new Set(e.flores.map(f => f.i));
        vivas.forEach((f, i) => { if (!ids.has(i)) f.fuera = true; });
        let cambia = e.flores.length !== ant.n, n = 0;
        e.flores.forEach((f, i) => {
            let v = vivas.get(f.i);
            if (v && v.t !== f.t) { ramo.remove(v.g); v.m.material.dispose(); vivas.delete(f.i); f.d = f.d || v.d.toArray(); v = null; }
            if (!v) {
                const g = new THREE.Group(), cab = new THREE.Group(), m = planta(f.t, f.c, f.b), tallo = new THREE.Mesh(TALLO, VTALLO); cab.add(m); g.add(tallo, cab); ramo.add(g);
                const d = f.d ? V(...f.d) : sitio(f, i);
                v = { id: f.i, t: f.t, g, cab, m, tallo, d, dv: d.clone(), fijo: !!f.fijo, s: quieto ? 1 : 0, vs: 0, espera: quieto ? 0 : n++ * .06, bx: 0, bz: 0, vx: 0, vz: 0, sube: 0, luz: 1, giro: (f.i * 1.9) % 6.28, extra: ((f.i * 37) % 10) / 10 * .12, k: '' }; vivas.set(f.i, v); cambia = true;
            }
            const k = f.c + f.b; if (v.k !== k) { v.k = k; paleta(f.t, f.c, f.b).forEach((c, j) => v.m.material.userData.u.uPal.value[j].set(c)); if (v.s > .5) v.vs += 2.2; }
        });
        if (cambia) repartir(); ant.n = e.flores.length;
        if (e.papel !== ant.papel || e.lazo !== ant.lazo || Math.abs(RP - Rd) > .12) { hacerPapel(e.papel, e.lazo); ant.papel = e.papel; ant.lazo = e.lazo; }
        if (cambia) { hacerVerdes(); hacerPerlas(); }
        verdes.visible = !!e.verde; perlas.visible = !!e.perlas; hacerTarjeta(e.tarjeta, e.para || ''); if (!vivas.has(elegida) || vivas.get(elegida).fuera) elegida = null; sombras = true; anima();
    }
    function sitios() { const o = {}; vivas.forEach(f => { if (!f.fuera) o[f.id] = { d: f.d.toArray(), fijo: f.fijo }; }); return o; }

    // ---------- Movimiento: solo se dibuja cuando algo cambia ----------
    const FRENTE = .4; let alza = FRENTE, alzaM = FRENTE, giro = quieto ? 0 : -1.1, vg = 0, meta = 0, libre = false, cerca = 0, cercaM = 0, raf = 0, t0 = 0, visible = false, sombras = true, A = 1;
    function encuadre() {
        const alto = Rv + 1.05, dist = (A > .95 ? 1 : .95 / A) * (6.1 + Rv * 2.3) * (1 - .42 * cerca), y = 1.06 + Rv * .52 + cerca * .85;
        const d = dist * 1.035, arr = suave(.4, 1.3, alza), ty = y - .05 * (1 - arr), k = .16 * arr; borde.value = 6 * suave(.3, .75, alza);
        // desde arriba se centra en las flores, que miran un poco hacia delante
        const cx = Math.sin(giro) * k, cz = Math.cos(giro) * k; cam.position.set(cx, Math.max(.25, ty + Math.sin(alza) * d), cz + Math.cos(alza) * d); cam.lookAt(cx, ty, cz); cam.updateProjectionMatrix();
    }
    // Si el aparato va justo, menos nitidez y menos capas de pelusa antes que ir a tirones
    let lentos = 0, nivel = 0;
    function afloja() {
        lentos = 0; nivel++; if (nivel === 1) { R.setPixelRatio(Math.min(devicePixelRatio, 1.35)); medir(); return; } if (nivel > 3) return;
        CAPAS = nivel === 2 ? 7 : 5; Object.values(GEO).forEach(g => { const a = g.attributes.aCapa; for (let i = 0; i < CAPAS; i++) a.array[i] = i / (CAPAS - 1); a.needsUpdate = true; g.instanceCount = CAPAS; });
    }
    function paso(t) {
        raf = 0; const real = t - t0; if (real > 34 && real < 400) { if (++lentos > 14) afloja(); } else if (lentos) lentos -= .5; const dt = Math.min(.033, (t - t0) / 1000 || .016); t0 = t; let mueve = false; const amort = Math.exp(-dt * 5);
        const g0 = giro;
        if (arrastre && arrastre.modo === 'girar') { giro += (arrastre.meta - giro) * Math.min(1, dt * 22); vg = (giro - g0) / dt; }
        else if (!libre) { giro += (meta - giro) * Math.min(1, dt * 2.4); if (Math.abs(meta - giro) < .001) giro = meta; vg = (giro - g0) / dt; }
        else { giro += vg * dt; vg *= Math.exp(-dt * 2.6); }
        if (Math.abs(vg) > .004) mueve = true;
        ramo.rotation.y = giro; const tiron = -vg * .5;
        const pa = alza; alza += (alzaM - alza) * Math.min(1, dt * (arrastre ? 18 : 5)); if (quieto && !arrastre) alza = alzaM; if (Math.abs(alzaM - alza) > .0015) mueve = true; else alza = alzaM;
        const pr = Rv; Rv += (Rd - Rv) * Math.min(1, dt * 7); if (Math.abs(Rd - Rv) > .002) mueve = true; else Rv = Rd;
        const pc = cerca; cerca += (cercaM - cerca) * Math.min(1, dt * 6); if (Math.abs(cercaM - cerca) > .002) mueve = true; else cerca = cercaM;
        vivas.forEach(f => {
            if (f.espera > 0) { f.espera -= dt; mueve = true; coloca(f); return; }
            const ms = f.fuera ? 0 : 1; if (quieto) { f.s = ms; f.vs = 0; } else { f.vs += ((ms - f.s) * 130 - f.vs * 13) * dt; f.s += f.vs * dt; }
            if (Math.abs(ms - f.s) > .003 || Math.abs(f.vs) > .02) mueve = true; else f.s = ms;
            if (f.fuera && f.s < .04) { ramo.remove(f.g); f.m.material.dispose(); vivas.delete(f.id); return; }
            const el = f.id === elegida ? 1 : 0; f.sube += (el - f.sube) * Math.min(1, dt * 9); f.luz += ((elegida === null || el ? 1 : .62) - f.luz) * Math.min(1, dt * 9); if (Math.abs(el - f.sube) > .003) mueve = true;
            if (f.dv.distanceTo(f.d) > .002) { f.dv.lerp(f.d, Math.min(1, dt * 9)); mueve = true; }
            const blando = 1 + .35 * Math.sin(f.id * 3); f.vz += ((tiron * f.d.z * .05 * blando - f.bz) * 90 - f.vz * 6.5) * dt; f.vx += ((-tiron * f.d.x * .05 * blando - f.bx) * 90 - f.vx * 6.5) * dt; f.bx += f.vx * dt; f.bz += f.vz * dt;
            if (quieto) f.bx = f.bz = f.vx = f.vz = 0; if (Math.abs(f.vx) + Math.abs(f.vz) > .006) mueve = true;
            coloca(f);
        });
        encuadre(); R.render(escena, cam);
        if (mueve || arrastre) anima();
    }
    function anima() { if (!raf && visible && listo.luz) raf = requestAnimationFrame(paso); }
    function medir() { const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return; A = w / h; cam.aspect = A; R.setSize(w, h, false); if (visible && listo.luz) { encuadre(); R.render(escena, cam); } anima(); }
    new ResizeObserver(medir).observe(caja);
    new IntersectionObserver(e => { visible = e[0].isIntersecting; if (!visible) lz.style.touchAction = 'pan-y'; t0 = performance.now(); anima(); }, { rootMargin: '120px' }).observe(caja);

    // ---------- Tocar, girar y mover ----------
    const rayo = new THREE.Raycaster(), pt = new THREE.Vector2(), bola = new THREE.Sphere(), pos = V();
    function apunta(e) { const r = lz.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); rayo.setFromCamera(pt, cam); }
    function bajo(e) {
        apunta(e); let mejor = null, dm = 1e9; const o = V();
        vivas.forEach(f => { if (f.fuera) return; f.cab.getWorldPosition(pos); const alta = f.t === 'tulipan' || f.t === 'lavanda'; if (f.t === 'tulipan') pos.y += .28; bola.set(pos, Math.max(.24, FLORES[f.t] * (alta ? 1.25 : .82))); if (rayo.ray.intersectSphere(bola, o)) { const d = o.distanceTo(cam.position) + rayo.ray.distanceToPoint(pos) * 1.4; if (d < dm) { dm = d; mejor = f; } } });
        return mejor;
    }
    lz.addEventListener('touchstart', e => { const f = elegida !== null && e.touches.length === 1 && bajo(e.touches[0]); if (f && f.id === elegida) e.preventDefault(); }, { passive: false });
    lz.addEventListener('pointerdown', e => {
        if (e.button) return; const f = bajo(e); arrastre = { x: e.clientX, y: e.clientY, g: giro, meta: giro, a: alza, f, modo: f && f.id === elegida ? 'mover' : 'girar', n: 0 }; try { lz.setPointerCapture(e.pointerId); } catch (_) {} anima();
    });
    lz.addEventListener('pointermove', e => {
        if (!arrastre) { if (e.pointerType === 'mouse') { const f = bajo(e); lz.style.cursor = f ? 'pointer' : 'grab'; if (f && f !== lz._f && !quieto) { f.vx += .55; f.vz += (e.movementX || 1) > 0 ? -.75 : .75; anima(); } lz._f = f; } return; }
        const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y; arrastre.n = Math.max(arrastre.n, Math.hypot(dx, dy)); if (arrastre.n < 6) return;
        if (arrastre.modo === 'girar') { libre = true; toma(true); arrastre.meta = arrastre.g + dx * .0085; alzaM = Math.min(1.5, Math.max(-.08, arrastre.a + dy * .0075)); if (avisos.alGirar) avisos.alGirar(); }
        else {
            const f = arrastre.f, o = V(); apunta(e); ramo.getWorldPosition(pos); bola.set(pos, Rd + .3);
            if (!rayo.ray.intersectSphere(bola, o)) { rayo.ray.closestPointToPoint(pos, o); }
            o.sub(pos).applyAxisAngle(UP, -giro).normalize(); if (o.y < .5) o.y = .5; f.d.copy(o.normalize()); f.fijo = true; repartir(); arrastre.movida = true;
        }
        anima();
    });
    // En el móvil, el primer gesto vertical mueve la página; al empezar a girar el ramo, el dedo ya lo mueve en todas direcciones
    function toma(si) { lz.style.touchAction = si ? 'none' : 'pan-y'; }
    function suelta(e) {
        const a = arrastre; if (!a) return; arrastre = null; if (e.type === 'pointerup' && a.n < 6) { toma(true); elegida = a.f && a.f.id !== elegida ? a.f.id : null; if (a.f && !quieto) a.f.vx += 1.1; avisos.alTocar(elegida); }
        if (a.movida) { hacerVerdes(); hacerPerlas(); if (avisos.alMover) avisos.alMover(); } anima();
    }
    lz.addEventListener('pointerup', suelta); lz.addEventListener('pointercancel', suelta);

    // ---------- Miniaturas de cada flor, con las mismas piezas ----------
    const me = new THREE.Scene(), mc = new THREE.PerspectiveCamera(24, 1, .1, 20), ml = new THREE.DirectionalLight('#fff3e2', 2.6); ml.position.set(2, 4, 3); me.add(ml);
    function mini(t, c, b, destino) {
        const m = planta(t, c, b); me.environment = escena.environment; me.environmentIntensity = 1.25; me.add(m); const alta = ALTA[t]; m.rotation.set(alta ? .12 : .95, alta ? .3 : 0, 0); const esc = { tulipan: .92, lavanda: .78, florecita: 1.5, rosa: 1.12 }[t] || .9; m.scale.setScalar(esc); m.position.y = { tulipan: -.3, lavanda: -.03, florecita: -.02, rosa: -.1 }[t] || 0;
        mc.position.set(0, 0, 3.1); mc.lookAt(0, 0, 0); const px = Math.min(destino.width, lz.width, lz.height), pr = R.getPixelRatio(), s = px / pr;
        R.setViewport(0, 0, s, s); R.setScissor(0, 0, s, s); R.setScissorTest(true); R.clear(); R.render(me, mc);
        const x = destino.getContext('2d'); x.clearRect(0, 0, destino.width, destino.height); x.drawImage(lz, 0, lz.height - px, px, px, 0, 0, destino.width, destino.height);
        R.setScissorTest(false); R.setViewport(0, 0, lz.width / pr, lz.height / pr); me.remove(m); m.material.dispose();
    }
    function repinta() { encuadre(); R.render(escena, cam); anima(); }
    function foto(fondo) {
        const c = document.createElement('canvas'); c.width = lz.width; c.height = lz.height; const x = c.getContext('2d'); encuadre(); R.render(escena, cam);
        const k = Math.max(c.width / fondo.naturalWidth, c.height / fondo.naturalHeight), w = fondo.naturalWidth * k, h = fondo.naturalHeight * k; x.drawImage(fondo, (c.width - w) / 2, 0, w, h); x.drawImage(lz, 0, 0); return c;
    }
    medir();
    return { poner, sitios, mini, repinta, foto, elegir(i) { elegida = i; anima(); }, cerca(si) { cercaM = si ? 1 : 0; anima(); }, vista(n) { const [g, a] = { frente: [0, FRENTE], arriba: [0, 1.45], lado: [-PI / 2, FRENTE], detras: [PI, FRENTE] }[n], v = 2 * PI; libre = false; meta = g + v * Math.round((giro - g) / v); if (quieto) giro = meta; alzaM = a; anima(); }, soltar() { vivas.forEach(f => { f.fijo = false; }); } };
}
