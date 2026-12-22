// Las webs que se ven en la pantalla del móvil: una por sector, dibujadas con el nombre que escribe el visitante.
export const AN = 390, AL = 844, E = 2;
const F = new URL('../ejemplos/img/', import.meta.url).href, A = new URL('./', import.meta.url).href;
const T = 'Inter Tight', I = 'Inter', S = 'Instrument Serif', G = 'Anton';

export const SECTORES = {
    restaurante: { uno: 'un restaurante', fondo: '#14110E', tinta: '#F6EFE4', gris: '#B7AA98', marca: '#C4522B', sobre: '#fff', tarjeta: '#211C17', fina: S, boton: 'Reservar mesa',
        titulo: ['Cocina de brasa,', 'mesa sin prisa.'], sub: 'Carne madurada, verdura de temporada y pan de horno de leña.', foto: F + 'r-hero.jpg',
        hoja: ['Mesa reservada', 'Viernes, 21:00 · 4 personas'], aviso: ['Nueva reserva', 'Marta · viernes 21:00 · 4 personas'] },
    tienda: { uno: 'una tienda', fondo: '#F5F1EA', tinta: '#23201C', gris: '#7C746A', marca: '#2F4A3C', sobre: '#fff', tarjeta: '#fff', fina: S, boton: 'Ver la cesta (1)',
        titulo: ['Piezas con alma', 'para tu casa.'], sub: 'Cerámica, luz y muebles elegidos uno a uno. Envío en 48 horas.', foto: null,
        hoja: ['Pedido confirmado', 'Jarrón Lino · 34 €'], aviso: ['Nuevo pedido', 'Lucía · Jarrón Lino · 34 €'] },
    gimnasio: { uno: 'un gimnasio', fondo: '#101112', tinta: '#F4F4F2', gris: '#A0A3A6', marca: '#E2412E', sobre: '#fff', tarjeta: '#1B1D1F', fina: G, boton: 'Clase de prueba',
        titulo: ['ENTRENA', 'CON UN PLAN.'], sub: 'Grupos de doce personas y un entrenador que te corrige.', foto: F + 'g-hero.jpg',
        hoja: ['Plaza reservada', 'Fuerza · mañana, 19:00'], aviso: ['Nueva clase de prueba', 'Iván · Fuerza · mañana 19:00'] },
    hotel: { uno: 'un hotel', fondo: '#FBF8F3', tinta: '#1F2A33', gris: '#75808A', marca: '#1E5A6E', sobre: '#fff', tarjeta: '#fff', fina: S, boton: 'Ver disponibilidad',
        titulo: ['Despierta', 'frente al mar.'], sub: 'Doce habitaciones y una terraza donde el desayuno no tiene hora.', foto: F + 'h-exterior.jpg',
        hoja: ['Habitación reservada', 'Doble Mar · 2 noches · 236 €'], aviso: ['Nueva reserva directa', 'Carmen · 2 noches · 236 €'] },
    clinica: { uno: 'una clínica', fondo: '#F7F6F2', tinta: '#22302B', gris: '#6F7B75', marca: '#4C7364', sobre: '#fff', tarjeta: '#fff', fina: S, boton: 'Pedir cita',
        titulo: ['Tu piel, en', 'buenas manos.'], sub: 'Te explicamos cada tratamiento, cuánto dura y cuánto cuesta.', foto: F + 'c-facial.jpg',
        hoja: ['Cita confirmada', 'Limpieza facial · martes, 17:30'], aviso: ['Nueva cita', 'Elena · martes 17:30'] },
    taller: { uno: 'un taller', fondo: '#F2F4F6', tinta: '#17212B', gris: '#66717C', marca: '#1F4E8C', sobre: '#fff', tarjeta: '#fff', fina: T, boton: 'Pedir presupuesto',
        titulo: ['Tu coche listo,', 'sin sorpresas.'], sub: 'Presupuesto cerrado antes de tocar nada. Te avisamos al terminar.', foto: F + 't-hero.jpg',
        hoja: ['Presupuesto pedido', 'Revisión completa · te llamamos mañana'], aviso: ['Nuevo presupuesto', 'Andrés · revisión · Seat León'] },
};

const fotos = new Map();
export function foto(u) { if (!fotos.has(u)) fotos.set(u, new Promise(ok => { let n = 0; const pide = () => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { if (++n < 4) setTimeout(pide, 700 * n); else { fotos.delete(u); ok(null); } }; i.src = u + (n ? (u.includes('?') ? '&' : '?') + 'v=' + n : ''); }; pide(); })); return fotos.get(u); }
function lienzo(h) { const c = document.createElement('canvas'); c.width = AN * E; c.height = Math.round(h * E); const x = c.getContext('2d'); x.scale(E, E); x.textBaseline = 'alphabetic'; return [c, x]; }
const letra = (x, t, f, p = 400) => { x.font = `${p} ${t}px "${f}", sans-serif`; };
function caja(x, a, b, w, h, r) { x.beginPath(); x.roundRect(a, b, w, h, r); }
function pon(x, im, a, b, w, h, r = 0, fy = .5) { x.save(); caja(x, a, b, w, h, r); x.clip(); if (im) { const k = Math.max(w / im.width, h / im.height), sw = w / k, sh = h / k; x.drawImage(im, (im.width - sw) / 2, (im.height - sh) * fy, sw, sh, a, b, w, h); } else { x.fillStyle = 'rgba(128,128,128,.25)'; x.fillRect(a, b, w, h); } x.restore(); }
function parrafo(x, t, a, y, w, alto) { let l = ''; for (const p of t.split(' ')) { if (l && x.measureText(l + ' ' + p).width > w) { x.fillText(l, a, y); y += alto; l = p; } else l = l ? l + ' ' + p : p; } x.fillText(l, a, y); return y + alto; }
function ajusta(x, t, max, tam, f, p) { do letra(x, tam, f, p); while (x.measureText(t).width > max && --tam > 11); }
function boton(x, s, t, a, y, w, h = 50) { x.fillStyle = s.marca; caja(x, a, y, w, h, s.fina === G || s.fina === T ? 10 : 25); x.fill(); x.fillStyle = s.sobre; letra(x, 16, I, 600); x.textAlign = 'center'; x.fillText(t, a + w / 2, y + h / 2 + 5.5); x.textAlign = 'left'; }
function titular(x, s, l, a, y, tam, col = s.tinta) { x.fillStyle = col; letra(x, tam, s.fina, s.fina === T ? 700 : 400); l.forEach((t, i) => x.fillText(t, a, y + i * tam * (s.fina === G ? 1.12 : 1.02))); return y + (l.length - 1) * tam * 1.05; }

// Página larga (se desplaza)
export async function pagina(k, nombre) {
    const s = SECTORES[k], prod = [['ceramic_vase_01', 'Jarrón Lino', '34 €'], ['desk_lamp_arm_01', 'Flexo Taller', '59 €'], ['mid_century_lounge_chair', 'Butaca Olmo', '420 €'], ['modern_ceiling_lamp_01', 'Lámpara Luna', '89 €'], ['brass_vase_03', 'Ánfora Cobre', '72 €'], ['potted_plant_04', 'Maceta Áloe', '19 €']];
    const urls = { restaurante: ['r-plato', 'r-costillar', 'r-ensalada', 'r-sala'], gimnasio: ['g-clase', 'g-entrenador'], hotel: ['h-habitacion', 'h-desayuno'], clinica: ['c-mascarilla', 'c-masaje', 'c-sala'], taller: [] }[k];
    const im = await Promise.all(k === 'tienda' ? prod.map(p => foto(`${A}p-${p[0]}.jpg`)) : [s.foto, ...urls.map(u => F + u + '.jpg')].map(foto));
    const alto = 1880, [c, x] = lienzo(alto); x.fillStyle = s.fondo; x.fillRect(0, 0, AN, alto); let y;
    if (k === 'tienda') {
        titular(x, s, s.titulo, 24, 168, 47); x.fillStyle = s.gris; letra(x, 16, I); parrafo(x, s.sub, 24, 250, 330, 24);
        ['Todo', 'Cerámica', 'Luz', 'Muebles'].reduce((a, t, i) => { letra(x, 14, I, 500); const w = x.measureText(t).width + 30; x.fillStyle = i ? '#EAE4DA' : s.marca; caja(x, a, 304, w, 38, 19); x.fill(); x.fillStyle = i ? s.tinta : '#fff'; x.fillText(t, a + 15, 328); return a + w + 8; }, 24);
        prod.forEach((p, i) => { const a = 24 + i % 2 * 175, b = 366 + Math.floor(i / 2) * 246; pon(x, im[i], a, b, 167, 180, 14); x.fillStyle = s.tinta; letra(x, 15.5, I, 500); x.fillText(p[1], a + 2, b + 205); x.fillStyle = s.gris; letra(x, 15, I); x.fillText(p[2], a + 2, b + 225); });
        x.fillStyle = '#E6DFD3'; caja(x, 24, 1130, 342, 230, 20); x.fill(); titular(x, s, ['Hecho para', 'durar años.'], 48, 1195, 40); x.fillStyle = s.gris; letra(x, 16, I); parrafo(x, 'Trabajamos con talleres pequeños que firman cada pieza.', 48, 1274, 290, 24); y = 1420;
        [['Envío en 48 horas', 'Gratis a partir de 60 €'], ['Cambios sencillos', 'Tienes 30 días'], ['Te ayudamos a elegir', 'Escríbenos y te aconsejamos']].forEach(f => { x.fillStyle = s.tinta; letra(x, 17, I, 600); x.fillText(f[0], 24, y); x.fillStyle = s.gris; letra(x, 15, I); x.fillText(f[1], 24, y + 23); x.fillStyle = '#DDD5C8'; x.fillRect(24, y + 44, 342, 1); y += 76; });
    } else {
        const H = k === 'hotel' ? 520 : k === 'clinica' ? 470 : 560; pon(x, im[0], 0, 0, AN, H, 0, .4);
        const oscuro = k === 'restaurante' || k === 'gimnasio', g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(.3, 'rgba(0,0,0,.05)'); g.addColorStop(.5, 'rgba(0,0,0,.12)'); g.addColorStop(1, oscuro ? s.fondo : 'rgba(0,0,0,.72)'); x.fillStyle = g; x.fillRect(0, 0, AN, H);
        const tam = k === 'gimnasio' ? 58 : k === 'taller' ? 41 : 52; let b = titular(x, s, s.titulo, 24, H - (k === 'gimnasio' ? 150 : 135), tam, '#fff'); x.fillStyle = 'rgba(255,255,255,.88)'; letra(x, 16, I); parrafo(x, s.sub, 24, b + 34, 336, 24); y = H + 50;
        const fila = (t, d, p, nota) => { x.fillStyle = s.tinta; letra(x, 17.5, k === 'restaurante' ? I : I, 600); x.fillText(t, 24, y); x.fillStyle = s.gris; letra(x, 14.5, I); x.fillText(d, 24, y + 23); x.textAlign = 'right'; x.fillStyle = nota ? s.gris : s.marca; if (oscuro && !nota) x.fillStyle = k === 'gimnasio' ? '#FF6A57' : '#E8865F'; letra(x, 17, I, 600); x.fillText(p, 366, y + 8); x.textAlign = 'left'; x.fillStyle = oscuro ? 'rgba(255,255,255,.1)' : 'rgba(20,30,40,.1)'; x.fillRect(24, y + 44, 342, 1); y += 78; };
        if (k === 'restaurante') {
            titular(x, s, ['De la brasa'], 24, y + 14, 38); y += 62; fila('Entraña con patatas', 'A la leña de encina', '18 €'); fila('Costillar glaseado', 'Ocho horas a fuego lento', '21 €'); fila('Ensalada de la huerta', 'Queso fresco y nueces', '11 €');
            pon(x, im[1], 24, y - 14, 342, 230, 16); y += 232; pon(x, im[2], 24, y, 167, 150, 16); pon(x, im[3], 199, y, 167, 150, 16); y += 210; titular(x, s, ['Ven a vernos'], 24, y, 38); y += 40; pon(x, im[4], 24, y, 342, 190, 16); y += 232; fila('Martes a domingo', 'Comidas y cenas', '13:00–00:00', 1);
        }
        if (k === 'gimnasio') {
            titular(x, s, ['HOY EN LA SALA'], 24, y + 14, 32); y += 40;
            [['07:00', 'Fuerza', 'Quedan 3 plazas', '#E2412E'], ['09:30', 'Movilidad', 'Quedan 6 plazas', '#3E8ED0'], ['18:00', 'Metabólico', 'Quedan 2 plazas', '#E0A030'], ['19:00', 'Fuerza', 'Quedan 5 plazas', '#E2412E']].forEach(f => { x.fillStyle = s.tarjeta; caja(x, 24, y, 342, 72, 12); x.fill(); x.fillStyle = f[3]; caja(x, 24, y, 5, 72, 3); x.fill(); x.fillStyle = s.tinta; letra(x, 21, G); x.fillText(f[0], 46, y + 44); letra(x, 17, I, 600); x.fillText(f[1], 116, y + 32); x.fillStyle = s.gris; letra(x, 14, I); x.fillText(f[2], 116, y + 53); x.fillStyle = '#fff'; caja(x, 268, y + 18, 84, 36, 18); x.fill(); x.fillStyle = '#111'; letra(x, 13.5, I, 600); x.fillText('Reservar', 281, y + 41); y += 82; });
            y += 14; pon(x, im[1], 24, y, 342, 210, 14); y += 262; titular(x, s, ['SIN PERMANENCIA'], 24, y, 32); y += 48; fila('Dos días por semana', 'Clases en grupo', '39 €'); fila('Sin límite', 'Todas las clases y sala', '55 €'); pon(x, im[2], 24, y, 342, 200, 14);
        }
        if (k === 'hotel') {
            x.save(); x.shadowColor = 'rgba(20,40,60,.22)'; x.shadowBlur = 30; x.shadowOffsetY = 10; x.fillStyle = '#fff'; caja(x, 20, y - 32, 350, 84, 18); x.fill(); x.restore();
            [['Entrada', 'vie 12'], ['Salida', 'dom 14'], ['Personas', '2']].forEach((f, i) => { x.fillStyle = s.gris; letra(x, 13, I); x.fillText(f[0], 42 + i * 114, y); x.fillStyle = s.tinta; letra(x, 18, I, 600); x.fillText(f[1], 42 + i * 114, y + 26); }); y += 112;
            titular(x, s, ['Habitaciones'], 24, y, 40); y += 28; [[1, 'Doble Mar', 'Cama de 180 · balcón', '118 €'], [2, 'Con desayuno', 'En la terraza, sin horario', '+12 €']].forEach(f => { pon(x, im[f[0]], 24, y, 342, 220, 18); y += 254; fila(f[1], f[2], f[3]); y -= 6; }); titular(x, s, ['Reserva directa,', 'mejor precio.'], 24, y + 36, 40); y += 120; x.fillStyle = s.gris; letra(x, 16, I); parrafo(x, 'Sin comisiones de plataformas y con cancelación gratis hasta 48 horas antes.', 24, y, 330, 24);
        }
        if (k === 'clinica') {
            titular(x, s, ['Tratamientos'], 24, y + 10, 40); y += 60; fila('Limpieza facial', '50 minutos', '45 €'); fila('Peeling suave', '30 minutos', '60 €'); fila('Masaje descontracturante', '45 minutos', '40 €'); fila('Primera valoración', '20 minutos', 'Gratis');
            y -= 10; pon(x, im[1], 24, y, 167, 200, 18); pon(x, im[2], 199, y, 167, 200, 18); y += 262; titular(x, s, ['Un sitio tranquilo'], 24, y, 40); y += 26; pon(x, im[3], 24, y, 342, 270, 18, .8); y += 320; fila('Lunes a viernes', 'Con cita previa', '9:30–20:00', 1);
        }
        if (k === 'taller') {
            titular(x, s, ['¿Qué necesita', 'tu coche?'], 24, y + 10, 32); y += 74;
            [['Cambio de aceite y filtros', 'Mientras tomas un café', '69 €', 1], ['Pastillas de freno', 'Mano de obra incluida', '79 €', 0], ['Revisión pre-ITV', 'Con informe por escrito', '25 €', 1], ['Diagnosis electrónica', 'Lectura de averías', '39 €', 0]].forEach(f => { x.fillStyle = '#fff'; caja(x, 24, y, 342, 78, 12); x.fill(); x.strokeStyle = f[3] ? s.marca : '#D5DBE1'; x.lineWidth = f[3] ? 2 : 1; x.stroke(); x.fillStyle = f[3] ? s.marca : '#fff'; caja(x, 40, y + 27, 24, 24, 6); x.fill(); x.stroke(); if (f[3]) { x.strokeStyle = '#fff'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(46, y + 39); x.lineTo(50.5, y + 44); x.lineTo(58, y + 34); x.stroke(); } x.fillStyle = s.tinta; letra(x, 16, I, 600); x.fillText(f[0], 78, y + 34); x.fillStyle = s.gris; letra(x, 14, I); x.fillText(f[1], 78, y + 56); x.textAlign = 'right'; x.fillStyle = s.tinta; letra(x, 17, I, 600); x.fillText(f[2], 350, y + 45); x.textAlign = 'left'; y += 88; });
            x.fillStyle = s.marca; caja(x, 24, y + 8, 342, 84, 12); x.fill(); x.fillStyle = 'rgba(255,255,255,.8)'; letra(x, 14, I); x.fillText('Total orientativo, con IVA', 44, y + 44); x.fillStyle = '#fff'; letra(x, 15, I, 500); x.fillText('Aceite y pre-ITV', 44, y + 67); x.textAlign = 'right'; letra(x, 32, T, 700); x.fillText('94 €', 346, y + 62); x.textAlign = 'left'; y += 150; titular(x, s, ['Así trabajamos'], 24, y, 32); y += 48; fila('Te damos un precio cerrado', 'Antes de empezar', '1', 1); fila('Te mandamos fotos', 'De lo que cambiamos', '2', 1); fila('Te avisamos', 'Cuando está listo', '3', 1); y += 6; fila('Lunes a viernes', 'Recogida sin cita', '8:00–19:00', 1);
        }
    }
    x.fillStyle = k === 'restaurante' || k === 'gimnasio' ? '#0A0908' : s.tinta; x.fillRect(0, 1700, AN, 180); x.fillStyle = '#fff'; ajusta(x, nombre, 330, s.fina === G ? 30 : 36, s.fina, s.fina === T ? 700 : 400); x.fillText(nombre, 24, 1756); return c;
}

// Capa fija: hora, cabecera con el nombre y botón de abajo
export function fija(k, nombre) {
    const s = SECTORES[k], [c, x] = lienzo(AL), claro = k === 'tienda'; x.fillStyle = s.fondo; x.fillRect(0, 0, AN, 106); x.fillStyle = 'rgba(128,128,128,.18)'; x.fillRect(0, 105, AN, 1);
    x.fillStyle = s.tinta; letra(x, 16, T, 600); x.fillText('23:47', 44, 33); estado(x, s.tinta);
    const n = s.fina === G ? nombre.toUpperCase() : nombre; ajusta(x, n, 255, s.fina === S ? 29 : 23, s.fina, s.fina === T ? 700 : 400); x.fillStyle = s.tinta; x.fillText(n, 24, 85); x.strokeStyle = s.tinta; x.lineWidth = 2; x.lineCap = 'round'; [73, 81].forEach(y => { x.beginPath(); x.moveTo(342, y); x.lineTo(364, y); x.stroke(); });
    const g = x.createLinearGradient(0, 730, 0, 765), h = s.fondo; g.addColorStop(0, h + '00'); g.addColorStop(1, h); x.fillStyle = g; x.fillRect(0, 730, AN, 114); boton(x, s, s.boton, 24, 760, 342, 52); x.fillStyle = s.tinta; caja(x, 128, 829, 134, 5, 3); x.fill();
    isla(x); return c;
}
function estado(x, col) {
    [0, 1, 2, 3].forEach(i => { caja(x, 292 + i * 5, 31 - i * 2.6 - 2, 3.4, 4 + i * 2.6, 1); x.fill(); }); x.lineWidth = 1.2; x.strokeStyle = col; caja(x, 322, 20.5, 25, 12, 3.6); x.globalAlpha = .5; x.stroke(); x.globalAlpha = 1; caja(x, 324, 22.5, 17, 8, 2); x.fill(); caja(x, 348.5, 24.5, 1.8, 4, 1); x.fill();
}
function isla(x) { x.fillStyle = '#000'; caja(x, 134, 11, 122, 35, 18); x.fill(); const g = x.createRadialGradient(236, 26, 1, 238, 28.5, 9); g.addColorStop(0, '#2c3a63'); g.addColorStop(.35, '#111a33'); g.addColorStop(.75, '#06070c'); g.addColorStop(1, '#0d0d0f'); x.fillStyle = g; x.beginPath(); x.arc(238, 28.5, 8.5, 0, 7); x.fill(); }
// Capa fija de un trabajo real: hora arriba y la barra de botones de esa web abajo
export function fijaReal(pag, barra) {
    const [c, x] = lienzo(AL), m = document.createElement('canvas'); m.width = m.height = 1; const y = m.getContext('2d'); y.drawImage(pag, 4, 4, 1, 1, 0, 0, 1, 1); const [r, g, b] = y.getImageData(0, 0, 1, 1).data, col = r * .3 + g * .59 + b * .11 > 140 ? '#111' : '#fff';
    x.fillStyle = `rgb(${r},${g},${b})`; x.fillRect(0, 0, AN, 48); x.fillStyle = col; letra(x, 16, T, 600); x.fillText('23:47', 44, 33); estado(x, col); if (barra) { const h = barra.height / barra.width * AN; x.drawImage(barra, 0, AL - h, AN, h); } isla(x); return c;
}
// Colores y textos de la simulación en cada trabajo
export const TEMAS = {
    petalo: { tarjeta: '#FFF7F9', tinta: '#3A1A25', gris: '#8A6A74', marca: '#D9648A', sobre: '#fff', fina: S, hoja: ['Ramo listo', 'El pedido se abre escrito en WhatsApp'], aviso: ['Nuevo pedido', 'Ramo mediano · tarjeta «Para Lucía»'] },
    patitas: { tarjeta: '#FFFBF4', tinta: '#1E2B24', gris: '#6C756E', marca: '#1F5A43', sobre: '#fff', fina: T, hoja: ['Pedido hecho', 'Cama en dónut · envío a casa'], aviso: ['Nuevo pedido', 'Cama en dónut · envío a casa'] },
    restaurante: { tarjeta: '#211A15', tinta: '#F6EFE4', gris: '#B7AA98', marca: '#B4401F', sobre: '#fff', fina: S, hoja: ['Mesa reservada', 'Viernes, 21:00 · 4 personas'], aviso: ['Nueva reserva', 'Marta · viernes 21:00 · 4 personas'] },
    clinica: { tarjeta: '#FFFDF9', tinta: '#22302A', gris: '#6F7A74', marca: '#4F7159', sobre: '#fff', fina: S, hoja: ['Cita pedida', 'Higiene facial · jueves, 17:30'], aviso: ['Nueva cita', 'Laura · higiene facial · jueves 17:30'] },
    gimnasio: { tarjeta: '#1A1C21', tinta: '#fff', gris: '#A9ACB4', marca: '#F2B90F', sobre: '#141414', fina: T, hoja: ['Plaza reservada', 'Boxeo fitness · hoy, 18:00'], aviso: ['Nueva reserva', 'Iván · boxeo fitness · hoy 18:00'] },
    hotel: { tarjeta: '#fff', tinta: '#10304A', gris: '#6A7A86', marca: '#123B4F', sobre: '#fff', fina: S, hoja: ['Habitación reservada', 'Doble Vista Mar · 3 noches'], aviso: ['Reserva directa', 'Carmen · Doble Vista Mar · 3 noches'] },
    taller: { tarjeta: '#fff', tinta: '#141414', gris: '#6B6F75', marca: '#F2C300', sobre: '#141414', fina: T, hoja: ['Presupuesto pedido', 'Pastillas de freno y aceite'], aviso: ['Nuevo presupuesto', 'Andrés · pastillas de freno y aceite'] },
    galindo: { tarjeta: '#171717', tinta: '#fff', gris: '#A5A5A5', marca: '#F2B90F', sobre: '#141414', fina: T, hoja: ['Reserva escrita', 'Se abre en WhatsApp, lista para enviar'], aviso: ['Nuevo WhatsApp', '«Hola, quiero reservar corte con barba»'] }
};
// Lo que pasa al pulsar: el cliente ve la confirmación…
export function hoja(k) {
    const s = SECTORES[k] || k, [c, x] = lienzo(300); x.fillStyle = s.tarjeta; caja(x, 0, 0, AN, 340, 30); x.fill(); x.fillStyle = 'rgba(128,128,128,.4)'; caja(x, 173, 12, 44, 5, 3); x.fill(); x.fillStyle = '#2E9E5B'; x.beginPath(); x.arc(195, 78, 31, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 5; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(182, 79); x.lineTo(191, 88); x.lineTo(209, 68); x.stroke();
    x.textAlign = 'center'; x.fillStyle = s.tinta; letra(x, s.fina === S ? 35 : 28, s.fina, s.fina === T ? 700 : 400); x.fillText(s.fina === G ? s.hoja[0].toUpperCase() : s.hoja[0], 195, 158); x.fillStyle = s.gris; letra(x, 17, I); x.fillText(s.hoja[1], 195, 190); boton(x, s, 'Hecho', 24, 222, 342, 52); return c;
}
// …y al dueño le llega el aviso
export function aviso(k, nombre) {
    const s = SECTORES[k] || k, [c, x] = lienzo(92); x.fillStyle = 'rgba(38,37,36,.97)'; caja(x, 10, 4, 370, 82, 24); x.fill(); x.fillStyle = s.marca; caja(x, 24, 22, 46, 46, 12); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; letra(x, 25, T, 700); x.fillText((nombre.trim()[0] || 'T').toUpperCase(), 47, 54); x.textAlign = 'left'; letra(x, 16, I, 600); x.fillText(s.aviso[0], 84, 40); x.fillStyle = 'rgba(255,255,255,.78)'; ajusta(x, s.aviso[1], 280, 15, I, 400); x.fillText(s.aviso[1], 84, 63); x.fillStyle = 'rgba(255,255,255,.55)'; letra(x, 13, I); x.textAlign = 'right'; x.fillText('ahora', 364, 39); return c;
}
export const letras = () => Promise.all([`400 30px "${S}"`, `400 30px "${G}"`, `700 30px "${T}"`, `600 16px "${T}"`, `400 16px "${I}"`, `500 16px "${I}"`, `600 16px "${I}"`].map(f => document.fonts.load(f, 'aáñ€').catch(() => 0)));
