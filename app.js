'use strict';
{
/* ---------- Categorías ---------- */
const deInicio = () => [
  ['super', 'Supermercado', '#00b08a'], ['domicilio', 'A domicilio', '#f2a600'], ['transporte', 'Transporte', '#4a96ec'], ['ocio', 'Ocio', '#cf3f7f'],
  ['restaurantes', 'Restaurantes', '#e2673f'], ['ropa', 'Ropa', '#1f6f9c'], ['vivienda', 'Vivienda', '#6a50c4'], ['suscrip', 'Suscripciones', '#a8581a'],
  ['salud', 'Salud', '#e58aa8'], ['regalos', 'Regalos', '#8a8f1d'], ['mascotas', 'Mascotas', '#8c6a4f'], ['viajes', 'Viajes', '#127d6c'], ['otros', 'Otros', '#7d7894'],
  ['nomina', 'Nómina', '#3f9a72', 1], ['extras', 'Extras', '#3f9a72', 1], ['otrosing', 'Otros ingresos', '#3f9a72', 1]
].map(([id, n, col, ing = 0]) => ({ id, n, col, ing: !!ing, ic: id === 'otrosing' ? 'otros' : id }));
const cat = (c) => datos.cats.find((x) => x.id === c) || { id: c, n: 'Otros', col: '#7d7894', ing: false, ic: 'otros' };
const nombre = (c) => cat(c).n, color = (c) => tonoDe(cat(c))[1], palo = (c) => ` style="--palo:${tonoDe(c)[0]}"`, esIngreso = (c) => cat(c).ing;
const catsDe = (ing) => datos.cats.filter((c) => c.ing === ing);
const esBase = (c) => c === 'otros' || c === 'otrosing';   // aquí va lo que se apunta sin categoría
const DIBUJOS = ['super', 'domicilio', 'restaurantes', 'cafe', 'vivienda', 'luz', 'transporte', 'coche', 'viajes', 'suscrip', 'movil', 'ocio', 'libro', 'deporte', 'salud', 'belleza', 'ropa', 'bebe', 'mascotas', 'regalos', 'nomina', 'hucha', 'gasolina', 'copas', 'muebles', 'limpieza', 'plantas', 'farmacia', 'juegos', 'tecno', 'estudios', 'seguros', 'impuestos', 'extras', 'otros'];
const RESTO = '#b9b2cf';

/* ---------- Fechas y dinero (céntimos enteros: las sumas son exactas) ---------- */
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const dos = (n) => String(n).padStart(2, '0');
const iso = (d) => d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate());
const hoy = () => iso(new Date());
const ayer = () => { const d = new Date(); d.setDate(d.getDate() - 1); return iso(d); };
const mesDe = (f) => f.slice(0, 7);
const suma1 = (m, n) => { const [a, b] = m.split('-').map(Number), t = a * 12 + b - 1 + n; return Math.floor(t / 12) + '-' + dos(t % 12 + 1); };
const nomMes = (m) => MESES[+m.slice(5) - 1];
const May = (t) => t[0].toUpperCase() + t.slice(1);
const ultimoDia = (m) => new Date(+m.slice(0, 4), +m.slice(5), 0).getDate();
const eur = (c) => String(Math.floor(c / 100)).replace(/\B(?=(\d{3})+$)/g, '.') + ',' + dos(c % 100) + '\u00a0€';
const total = (l) => l.reduce((a, t) => a + t.c, 0);
function leeImporte(t) {
  t = t.replace(/[\s€]/g, '');
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  if (!/^\d{1,7}(\.\d{0,2})?$/.test(t)) return 0;
  const [e, d = ''] = t.split('.');
  return +e * 100 + +(d + '00').slice(0, 2);
}

/* ---------- Guardado en este dispositivo ---------- */
let ultimo = 0;
const nuevoId = () => 'n' + (++ultimo) + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
const vacios = () => ({ cats: deInicio(), movs: [], fijos: [] });
const K = { datos: 'tique-datos', previo: 'tique-previo', ajustes: 'tique-ajustes', roto: 'tique-roto', base: 'tique-base', marca: 'tique-marca' };
const PRUEBA = new URLSearchParams(location.search).has('prueba'), papel = {};   // ?prueba: para enseñarla; empieza de cero y no guarda nada
const lee = (k) => { if (PRUEBA) return papel[k] ?? null; try { return localStorage.getItem(k); } catch { return null; } };
const escribe = (k, v) => { if (PRUEBA) { papel[k] = v; return true; } try { localStorage.setItem(k, v); return localStorage.getItem(k) === v; } catch { return false; } };

// Revisa unos datos venidos de fuera y devuelve una copia limpia. Si algo no cuadra, falla.
function revisa(d) {
  const mal = (q) => { throw new Error(q); };
  const id = (x) => typeof x === 'string' && /^[\w-]{1,60}$/.test(x) && x !== '__proto__' ? x : mal('id');
  const mes = (x) => typeof x === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(x) ? x : mal('mes');
  const fecha = (x) => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) && mes(x.slice(0, 7)) && +x.slice(8) >= 1 && +x.slice(8) <= ultimoDia(x.slice(0, 7)) ? x : mal('fecha');
  const imp = (x) => Number.isSafeInteger(x) && x > 0 && x < 1e10 ? x : mal('importe');
  const txt = (x, n) => typeof x === 'string' ? x.slice(0, n) : mal('texto');
  const lista = (x) => Array.isArray(x) ? x : mal('lista');
  const unicos = (l) => new Set(l.map((x) => x.id)).size === l.length ? l : mal('repetidos');
  const cats = unicos(lista(d.cats).map((c) => ({ id: id(c.id), n: txt(c.n, 30) || mal('nombre'), col: /^#[0-9a-f]{6}$/i.test(c.col) ? c.col : mal('color'), ing: c.ing === true, ic: DIBUJOS.includes(c.ic) ? c.ic : 'otros' })));
  const ids = cats.map((c) => c.id), deCat = (x) => ids.includes(x) ? x : mal('categoría');
  if (!ids.includes('otros') || !ids.includes('otrosing')) mal('faltan categorías');
  const movs = unicos(lista(d.movs).map((m) => ({ id: id(m.id), fecha: fecha(m.fecha), cat: deCat(m.cat), c: imp(m.c), nota: txt(m.nota, 60) })));
  const fijos = unicos(lista(d.fijos).map((f) => {
    const v = lista(f.v).map((x) => ({ desde: mes(x.desde), ancla: mes(x.ancla), cada: [1, 3, 12].includes(x.cada) ? x.cada : mal('cada'), c: imp(x.c), cat: deCat(x.cat), nota: txt(x.nota, 60), dia: Number.isInteger(x.dia) && x.dia >= 1 && x.dia <= 31 ? x.dia : mal('día') }));
    if (!v.length || v.some((x, i) => i && x.desde <= v[i - 1].desde)) mal('orden');
    const exc = {};
    for (const [m, x] of Object.entries(f.exc || {})) exc[mes(m)] = x.quitado ? { quitado: true } : { fecha: fecha(x.fecha), cat: deCat(x.cat), c: imp(x.c), nota: txt(x.nota, 60) };
    return { id: id(f.id), hasta: f.hasta === null ? null : mes(f.hasta), exc, v };
  }));
  return { cats, movs, fijos };
}
const abreTexto = (x) => { try { const o = JSON.parse(x); return o.app === 'tique' ? { ...o, datos: revisa(o.datos) } : null; } catch { return null; } };
const enTexto = () => JSON.stringify({ app: 'tique', version: 1, guardado: new Date().toISOString(), datos });

let datos = vacios(), sucio = false, ajustes = { inicio: '', copia: '', luego: '', cambios: false, dia: '', uid: '', hola: false, elegidas: false }, avisoInicial = '';
const guardaAjustes = () => escribe(K.ajustes, JSON.stringify(ajustes));
function carga() {
  try { Object.assign(ajustes, JSON.parse(lee(K.ajustes)) || {}); } catch { /* se quedan los de fábrica */ }
  const crudo = lee(K.datos);
  if (crudo === null) { datos = vacios(); return; }
  const bien = abreTexto(crudo);
  if (bien) {
    datos = bien.datos;
    if (hayAlgo() && !ajustes.elegidas) { ajustes.elegidas = true; guardaAjustes(); }   // ya la usaba: no se le pregunta nunca a mitad
    if (ajustes.dia !== hoy() && escribe(K.previo, crudo)) { ajustes.dia = hoy(); guardaAjustes(); }   // copia interna del día anterior
    return;
  }
  escribe(K.roto, crudo);
  const previo = abreTexto(lee(K.previo));
  datos = previo ? previo.datos : vacios();
  avisoInicial = previo ? 'Algo se estropeó. He recuperado lo guardado al empezar el último día.' : 'No puedo leer lo guardado. Recupera una copia en Mis datos.';
}
function guarda() {
  if (!escribe(K.datos, enTexto())) {
    try { localStorage.removeItem(K.previo); } catch { /* nada que soltar */ }   // no cabe: la copia de ayer deja sitio a lo de hoy
    if (!escribe(K.datos, enTexto())) return false;
  }
  sucio = false; ajustes.cambios = true; if (hayAlgo()) ajustes.elegidas = true; ajustes.inicio ||= hoy(); guardaAjustes();
  prontoSube();
  return true;
}
const diasDesde = (f) => Math.round((new Date(hoy() + 'T12:00') - new Date(f + 'T12:00')) / 864e5);
const hayAlgo = () => datos.movs.length + datos.fijos.length > 0;
const tocaCopia = () => PRUEBA ? false : nube.activa ? !nube.sesion() && hayAlgo() && !(ajustes.luego && hoy() < ajustes.luego) : ajustes.cambios && !!ajustes.inicio && (datos.movs.length + datos.fijos.length > 0) && diasDesde(ajustes.copia || ajustes.inicio) >= 14 && !(ajustes.luego && hoy() < ajustes.luego);

/* ---------- Gastos fijos: cada uno guarda desde qué mes vale cada cambio ---------- */
const version = (f, m) => f.v.filter((x) => x.desde <= m).pop();
const cuenta = (m) => +m.slice(0, 4) * 12 + +m.slice(5) - 1;
const cae = (v, m) => m >= v.desde && m >= v.ancla && (cuenta(m) - cuenta(v.ancla)) % v.cada === 0;
const diaEn = (v, m) => m + '-' + dos(Math.min(v.dia, ultimoDia(m)));
function proxima(f) {             // la siguiente fecha en que se apuntará
  for (let m = mesDe(hoy()), i = 0; i < 26; i++, m = suma1(m, 1)) { const v = version(f, m); if (v && cae(v, m) && diaEn(v, m) > hoy() && !f.exc[m]) return diaEn(v, m); }
  return '';
}
function vezDe(f, m) {            // el apunte de un gasto fijo en un mes, o null
  const v = version(f, m), e = f.exc[m];
  if (!v || (f.hasta && m > f.hasta) || (e ? e.quitado : !cae(v, m))) return null;
  const x = e || { ...v, fecha: diaEn(v, m) };
  return x.fecha > hoy() ? null : { id: f.id, mes: m, fijo: true, fecha: x.fecha, cat: x.cat, c: x.c, nota: x.nota };
}
function delMes(m) {
  return [...datos.movs.filter((t) => mesDe(t.fecha) === m), ...datos.fijos.map((f) => vezDe(f, m)).filter(Boolean)]
    .map((t, i) => [t, i]).sort((a, b) => b[0].fecha.localeCompare(a[0].fecha) || a[1] - b[1]).map((p) => p[0]);
}
const primerMes = () => [mesDe(hoy()), ...datos.movs.map((t) => mesDe(t.fecha)), ...datos.fijos.map((f) => f.v[0].desde)].sort()[0];
const mesesDe = (a) => Array.from({ length: 12 }, (_, i) => a + '-' + dos(i + 1)).filter((m) => m >= primerMes() && m <= mesDe(hoy()));

/* ---------- Pantalla ---------- */
const $ = (id) => document.getElementById(id);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const dibujo = (d, z, extra = '') => `<svg width="${z}" height="${z}" viewBox="0 0 48 48" aria-hidden="true"${extra}><use href="#c-${d}"/></svg>`;
const icono = (c, z, extra) => dibujo(cat(c).ic, z, extra);
const flecha = (d) => `<svg class="linea" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const limpio = () => ({ cat: '', amt: '', nota: '', rep: false, cada: 1, ing: false, fecha: '' });
let s = { vista: 'apuntar', teclas: true, escribe: false, ...limpio(), msg: '', hecho: false, ver: 'mes', mes: mesDe(hoy()), ano: hoy().slice(0, 4), sector: '', aviso: '' };
let antes = null;                 // copia para «Deshacer»
const guardaAntes = () => { antes = JSON.stringify(datos); sucio = true; };

const LAPIZ = '<svg class="linea" width="30" height="38" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/></svg>';
let puestas = '';                 // solo se vuelven a dibujar si cambian
function ponCats() {
  const l = catsDe(s.ing), firma = JSON.stringify(l);
  if (firma === puestas) return;
  puestas = firma;
  $('cats').innerHTML = l.map((c) => `<button type="button" data-c="${c.id}"${palo(c)}>${dibujo(c.ic, 38)}${esc(c.n)}<svg class="ok" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#6a50c4"/><path d="M7 12.5l3.5 3.5 6.5-7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join('') + `<button type="button" class="editar" data-editar>${LAPIZ}Editar</button>`;
}
const dentroDeUnAno = () => suma1(mesDe(hoy()), 11) + '-28';
const conAno = (m) => nomMes(m) + (m.slice(0, 4) === hoy().slice(0, 4) ? '' : ' de ' + m.slice(0, 4));
const fechaLarga = (f) => +f.slice(8) + ' de ' + conAno(mesDe(f));
const textoFecha = (f) => !f || f === hoy() ? 'Hoy' : f === ayer() ? 'Ayer' : +f.slice(8) + ' ' + nomMes(mesDe(f)).slice(0, 3);

// las casillas crecen hasta llenar el sitio que haya, para que no quede un hueco debajo
function ajustaCasillas() {
  const caja = $('cats'), min = innerHeight <= 700 ? 64 : 74, filas = Math.ceil(caja.children.length / 3);
  const hueco = innerHeight <= 560 ? 0 : caja.clientHeight - 20 - 8 * (filas - 1);
  caja.style.setProperty('--fila', Math.max(min, Math.min(112, Math.floor(hueco / filas))) + 'px');
}
addEventListener('resize', () => { if (s.vista === 'apuntar') ajustaCasillas(); });
function pintaApuntar() {
  ponCats();
  $('titulo').textContent = s.hecho ? '¡Apuntado!\n' + s.msg : s.msg || (s.ing ? '¿Cuánto entra?' : '¿Cuánto ha sido?');
  $('importe').innerHTML = esc(s.amt || '0') + '<i></i> €'; $('importe').classList.toggle('largo', s.amt.length > 6);
  $('aceptar').classList.toggle('luego', !leeImporte(s.amt) && !s.hecho);
  $('teclas').hidden = !s.teclas; $('importe').setAttribute('aria-expanded', s.teclas);
  $('importe').hidden = $('tipo').hidden = s.hecho;
  $('deshacer').hidden = !s.hecho;
  $('ojos').style.display = s.hecho ? 'none' : ''; $('contento').style.display = s.hecho ? '' : 'none';
  $('tipo').setAttribute('aria-pressed', s.ing);
  $('repite').setAttribute('aria-checked', s.rep);
  $('cada').hidden = !s.rep;
  for (const b of $('cada').querySelectorAll('button')) b.setAttribute('aria-pressed', +b.dataset.cada === s.cada);
  for (const b of $('cats').querySelectorAll('[data-c]')) b.setAttribute('aria-pressed', b.dataset.c === s.cat);
  if ($('comentario').value !== s.nota) $('comentario').value = s.nota;
  $('comentario').hidden = !s.escribe; $('abreComentario').hidden = s.escribe;
  $('abreComentario').textContent = s.nota.trim() || 'Comentario opcional'; $('abreComentario').classList.toggle('puesto', !!s.nota.trim());
  $('cuando').textContent = textoFecha(s.fecha);
  ajustaCasillas();
  $('fecha').max = s.rep ? dentroDeUnAno() : hoy(); $('fecha').value = s.fecha || hoy();
}

function rueda(partes, tot) {
  const P = (r, a) => (130 + r * Math.sin(a)).toFixed(2) + ' ' + (130 - r * Math.cos(a)).toFixed(2);
  let a = 0, arcos = '', dibujos = '';
  for (const p of partes) {
    const f = p.c / tot, b = a + f * 2 * Math.PI, largo = f > .5 ? 1 : 0, q = (a + b) / 2;
    const d = partes.length === 1 ? 'M130 6A124 124 0 11129.9 6ZM130 60A70 70 0 10130.1 60Z' : `M${P(124, a)}A124 124 0 ${largo} 1 ${P(124, b)}L${P(70, b)}A70 70 0 ${largo} 0 ${P(70, a)}Z`;
    arcos += `<path role="button" tabindex="0" data-s="${p.id}" aria-label="${esc(p.n)}, ${eur(p.c)}, ${pct(p.c, tot)}" d="${d}" fill="${p.col}" fill-rule="evenodd" stroke="#e6defb" stroke-width="3" stroke-linejoin="round"${s.sector && s.sector !== p.id ? ' opacity=".35"' : ''}/>`;
    if (f > .065 && p.id !== 'resto') { const [x, y] = P(97, q).split(' ').map(Number); dibujos += `<g pointer-events="none"><circle cx="${x}" cy="${y}" r="17" fill="#fff"/>${icono(p.id, 24, ` x="${x - 12}" y="${y - 12}"`)}</g>`; }
    a = b;
  }
  const e = partes.find((p) => p.id === s.sector);
  const centro = e ? `<span>${esc(e.n)}</span><strong>${eur(e.c)}</strong><span>${pct(e.c, tot)}</span>`
    : '<svg width="92" height="54" viewBox="14 30 72 36" aria-hidden="true"><circle cx="34" cy="40" r="5.5" fill="#43336b"/><circle cx="66" cy="40" r="5.5" fill="#43336b"/><path d="M40 49q10 12 20 0" fill="none" stroke="#43336b" stroke-width="4" stroke-linecap="round"/><ellipse cx="24" cy="52" rx="7" ry="4.5" fill="#ffb3c2"/><ellipse cx="76" cy="52" rx="7" ry="4.5" fill="#ffb3c2"/></svg>';
  return `<div class="rueda"><svg viewBox="0 0 260 260" role="group" aria-label="Gasto por categorías">${arcos}${dibujos}</svg><div class="centro" role="status">${centro}</div></div>`;
}
function pct(c, tot) { const p = c / tot * 100; return p < 1 ? 'menos del 1 %' : Math.round(p) + ' %'; }

const filaMov = (t, sub, i) => `<button type="button" class="mov" data-i="${i}"${palo(cat(t.cat))}>${icono(t.cat, 34)}<b>${esc(t.nota || nombre(t.cat))}${sub ? sub.split('\n').map((l) => `<small>${esc(l)}</small>`).join('') : ''}</b><strong>${esIngreso(t.cat) ? '+' : ''}${eur(t.c)}</strong><svg class="linea ir" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`;
let filas = [];

function pintaMes() {
  const ano = s.ver === 'ano', actual = mesDe(hoy());
  const lista = ano ? mesesDe(s.ano).flatMap(delMes) : delMes(s.mes);
  const gastos = lista.filter((t) => !esIngreso(t.cat)), ingresos = lista.filter((t) => esIngreso(t.cat)), tot = total(gastos);
  const porCat = Object.values(gastos.reduce((o, t) => { (o[t.cat] ||= { id: t.cat, n: nombre(t.cat), col: color(t.cat), c: 0 }).c += t.c; return o; }, {})).sort((a, b) => b.c - a.c);
  const partes = porCat.length > 6 ? [...porCat.slice(0, 5), { id: 'resto', n: 'Las demás', col: RESTO, c: total(porCat.slice(5)) }] : porCat;
  const hayAntes = ano ? s.ano > primerMes().slice(0, 4) : s.mes > primerMes(), hayDespues = ano ? s.ano < actual.slice(0, 4) : s.mes < actual;
  let h = `<div class="arriba"><div class="partes" role="group" aria-label="Qué ver"><button type="button" data-ver="mes" aria-pressed="${!ano}">Mes</button><button type="button" data-ver="ano" aria-pressed="${ano}">Año</button></div><button type="button" class="redondo" data-datos aria-label="Mis datos, copia y Excel"><svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7a3 3 0 013-3h3l2 2h5a3 3 0 013 3v8a3 3 0 01-3 3H7a3 3 0 01-3-3z" fill="#cdbffa"/><path d="M12 10v6M9 13.500l3 3 3-3" fill="none" stroke="#43336b" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>${tocaCopia() ? '<div class="caja recuerda">' + (nube.activa ? '<p>Entra con Google y no perderás nada, aunque cambies de móvil.</p><div class="fila"><button type="button" data-entrar>Entrar</button>' : '<p>¿Guardamos una copia? Así no pierdes nada si le pasa algo al móvil.</p><div class="fila"><button type="button" data-copia>Guardar copia</button>') + '<button type="button" data-luego>Ahora no</button></div></div>' : ''}
    <div class="mover"><button type="button" data-paso="-1" aria-label="${ano ? 'Año' : 'Mes'} anterior"${hayAntes ? '' : ' disabled'}>${flecha('M15 5l-7 7 7 7')}</button><h1>${ano ? s.ano : May(nomMes(s.mes))}${ano ? '' : `<small>${s.mes.slice(0, 4)}</small>`}</h1><button type="button" data-paso="1" aria-label="${ano ? 'Año' : 'Mes'} siguiente"${hayDespues ? '' : ' disabled'}>${flecha('M9 5l7 7-7 7')}</button></div>`;
  h += tot ? rueda(partes, tot) + '<p class="pista">Toca un color para ver cuánto es</p>' : `<p class="caja vacio">Aún no hay gastos aquí.<br>Cuando apuntes uno, saldrá el gráfico.</p>`;
  h += `<div class="caja total"><p>Has gastado<big>${eur(tot)}</big></p><p><span>Ha entrado</span><strong>${eur(total(ingresos))}</strong></p></div>`;
  if (tot) h += `<h2>Por categorías</h2><div class="caja">${porCat.map((p) => `<div class="cat"${palo(cat(p.id))}>${icono(p.id, 34)}<span>${esc(p.n)}</span><strong>${eur(p.c)}</strong><div class="barra"><i style="width:${p.c / porCat[0].c * 100}%;background:${p.col}"></i></div><small>${pct(p.c, tot)}</small></div>`).join('')}</div>`;
  filas = [];
  if (ano) {
    h += `<h2>Mes a mes</h2><div class="caja">${mesesDe(s.ano).reverse().map((m) => `<button type="button" class="mov" data-mes="${m}"><b>${May(nomMes(m))}</b><strong>${eur(total(delMes(m).filter((t) => !esIngreso(t.cat))))}</strong><svg class="linea ir" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`).join('')}</div>`;
  } else if (lista.length) {
    filas = lista;
    h += '<h2>Todo lo apuntado</h2><p class="pista">Toca uno para cambiarlo o eliminarlo</p>';
    for (const f of new Set(lista.map((t) => t.fecha))) h += `<h3>${f === hoy() ? 'Hoy' : f === ayer() ? 'Ayer' : 'Día ' + +f.slice(8)}</h3><div class="caja">${lista.map((t, i) => t.fecha === f ? filaMov(t, [t.nota && nombre(t.cat), t.fijo && 'Fijo'].filter(Boolean).join(' · '), i) : '').join('')}</div>`;
  }
  $('mes').innerHTML = h;
}

let listaFijos = [];
function cuandoCae(x) {
  const p = proxima(x.f);
  if (x.cada === 1) return 'Cada mes, el día ' + x.dia + (x.desde > mesDe(hoy()) && p ? '\nEmpieza el ' + fechaLarga(p) : '');
  return (x.cada === 12 ? 'Cada año' : 'Cada tres meses') + (p ? '\nEl próximo, el ' + fechaLarga(p) : '');
}
function pintaFijos() {
  const m = mesDe(hoy());
  listaFijos = datos.fijos.filter((f) => !f.hasta).map((f) => { const luego = f.v[f.v.length - 1], v = version(f, m) || luego; return { f, ...v, luego: luego !== v ? luego : null }; });
  const grupo = (ing, tit) => {
    const l = listaFijos.filter((x) => esIngreso(x.cat) === ing).sort((a, b) => a.cada - b.cada || a.dia - b.dia);
    return l.length ? `<h2>${tit}</h2><div class="caja">${l.map((x) => filaMov(x, cuandoCae(x) + (x.luego ? '\nDesde ' + conAno(x.luego.desde) + (x.luego.c !== x.c ? ', ' + eur(x.luego.c) : ', con cambios') : ''), listaFijos.indexOf(x))).join('')}</div>` : '';
  };
  const gastos = listaFijos.filter((x) => !esIngreso(x.cat)), raros = gastos.some((x) => x.cada > 1);
  $('fijos').innerHTML = `<h1 style="margin:8px 6px 0">Se apuntan solos</h1><div class="caja total"><p>Gastos fijos al mes<big>${eur(total(gastos.filter((x) => x.cada === 1)))}</big></p>${raros ? `<p><span>Todos los fijos, al año</span><strong>${eur(gastos.reduce((a, x) => a + x.c * 12 / x.cada, 0))}</strong></p>` : ''}</div>
    ${listaFijos.length ? '<p class="pista">Toca uno para cambiarlo o eliminarlo</p>' : '<p class="caja vacio">No tienes nada fijo.<br>Añade el alquiler o una suscripción y se apuntará solo.</p>'}
    ${grupo(false, 'Gastos')}${grupo(true, 'Ingresos')}<button type="button" class="otro" data-otro>Añadir ${listaFijos.length ? 'otro' : 'un'} fijo</button>`;
}

function pinta() {
  if (sucio && !guarda()) {        // no se pudo guardar: se vuelve atrás y se dice
    datos = JSON.parse(antes); antes = null; sucio = false;
    Object.assign(s, { hecho: false, msg: 'No se ha guardado', aviso: 'No se ha podido guardar. Puede que no quede sitio en el móvil.' });
  }
  for (const v of ['apuntar', 'categorias', 'mes', 'fijos', 'misdatos']) $(v).hidden = s.vista !== v;
  document.querySelectorAll('nav button').forEach((b) => b.dataset.ir === ({ categorias: 'apuntar', misdatos: 'mes' }[s.vista] || s.vista) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  ({ apuntar: pintaApuntar, categorias: pintaCategorias, mes: pintaMes, fijos: pintaFijos, misdatos: pintaDatos })[s.vista]();
  $('aviso').hidden = !s.aviso; $('aviso').firstElementChild.textContent = s.aviso; $('aviso').lastElementChild.hidden = !antes || s.info;
  $('punto').hidden = !tocaCopia();
}
const pon = (o) => { if ('aviso' in o) s.info = false; Object.assign(s, o); pinta(); };
const deshaz = () => { const v = antes; if (!v) return; guardaAntes(); datos = JSON.parse(v); pinta(); antes = null; pon({ msg: '', hecho: false, aviso: '', sector: '' }); };

/* ---------- Apuntar ---------- */
function tecla(k) {
  let a = s.amt;
  if (k === '←') a = a.slice(0, -1);
  else if (k === ',') { if (!a.includes(',')) a = (a || '0') + ','; }
  else {
    const [e, d] = a.split(',');
    if (d !== undefined ? d.length < 2 : e.length < 5 || a === '0') a = a === '0' ? k : a + k;
  }
  pon({ amt: a, msg: '', hecho: false });
}
$('teclas').innerHTML = [...'123456789,0←'].map((k) => `<button type="button" data-k="${k}"${k === '←' ? ' aria-label="Borrar"' : k === ',' ? ' aria-label="Coma"' : ''}>${k}</button>`).join('');
$('teclas').onclick = (e) => { const b = e.target.closest('button'); if (b) tecla(b.dataset.k); };
$('cats').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if ('editar' in b.dataset) { pon({ vista: 'categorias', msg: '', hecho: false }); $('categorias').scrollTop = 0; } else pon({ cat: s.cat === b.dataset.c ? '' : b.dataset.c, msg: '', hecho: false, teclas: !leeImporte(s.amt) }); };
// el teclado está abierto al entrar; se esconde al elegir categoría y vuelve al tocar el importe
document.querySelector('.tique').onclick = (e) => { if (!e.target.closest('#tipo,#deshacer')) pon(s.hecho ? { msg: '', hecho: false, teclas: true } : { teclas: !s.teclas }); };
// primero el importe: sin él, el comentario lleva a los números, igual que tocar el importe
function pideImporte() {
  pon({ msg: 'Dime antes cuánto', hecho: false, teclas: true });
  const i = $('importe'); i.classList.remove('mira'); void i.offsetWidth; i.classList.add('mira');
}
$('abreComentario').onclick = () => {
  if (!leeImporte(s.amt)) { pideImporte(); return; }
  pon({ escribe: true, teclas: false, msg: '' });
  hazSitio();
  const c = $('comentario'); c.focus({ preventScroll: true }); c.setSelectionRange(c.value.length, c.value.length);
};
// El iPhone sube toda la pantalla si el teclado va a tapar lo que escribes. Para que no lo haga, la pantalla
// se encoge antes de que salga, y luego se ajusta a lo que ocupa de verdad: el importe no se mueve.
const vv = window.visualViewport;
let altoTeclado = 0, plazo = 0;
function encoge(alto, top = 0) { const a = $('app'); a.classList.toggle('tecleando', !!alto); a.style.height = alto ? alto + 'px' : ''; a.style.top = top ? top + 'px' : ''; ajustaCasillas(); }
function hazSitio() {
  if (!vv || !matchMedia('(pointer:coarse)').matches) return;
  encoge(innerHeight - (altoTeclado || Math.round(innerHeight * .48)));
  clearTimeout(plazo); plazo = setTimeout(() => { if (innerHeight - vv.height < 120) encoge(0); }, 900);   // teclado externo: no sale nada
}
function encaja() {
  if (!s.escribe) return;
  const tapa = innerHeight - vv.height;
  if (tapa < 120 || vv.scale > 1.05) return;
  altoTeclado = tapa; scrollTo(0, 0); encoge(vv.height, vv.offsetTop);
}
if (vv) { vv.addEventListener('resize', encaja); vv.addEventListener('scroll', encaja); }
// al tocar otra cosa se guarda lo escrito y se esconde el teclado, sin que el toque se pierda
$('apuntar').addEventListener('mousedown', (e) => { if (s.escribe && !e.target.closest('#comentario')) e.preventDefault(); });
$('apuntar').addEventListener('click', (e) => { if (s.escribe && !e.target.closest('#comentario,#abreComentario')) $('comentario').blur(); }, true);
$('tipo').onclick = () => { pon({ ing: !s.ing, cat: '', msg: '' }); $('cats').scrollTop = 0; };
$('comentario').oninput = (e) => { s.nota = e.target.value; };
$('comentario').onkeydown = (e) => { if (e.key === 'Enter') e.target.blur(); };
$('fecha').onclick = (e) => { try { e.target.showPicker(); } catch { /* el iPhone lo abre solo */ } };
$('fecha').onchange = (e) => { const f = e.target.value; pon({ fecha: f && (s.rep ? f !== hoy() && f <= dentroDeUnAno() : f < hoy()) ? f : '' }); };
$('repite').onclick = () => pon({ rep: !s.rep, cada: 1, msg: '', hecho: false, fecha: s.rep && s.fecha > hoy() ? '' : s.fecha });
$('cada').onclick = (e) => { const b = e.target.closest('button'); if (b) pon({ cada: +b.dataset.cada }); };
$('fecha').addEventListener('blur', () => scrollTo(0, 0));
$('comentario').addEventListener('blur', () => { clearTimeout(plazo); encoge(0); scrollTo(0, 0); if (s.escribe) pon({ escribe: false }); });
$('deshacer').onclick = deshaz;
$('aceptar').onclick = () => {
  const c = leeImporte(s.amt), cat = s.cat || (s.ing ? 'otrosing' : 'otros'), fecha = s.fecha || hoy(), nota = s.nota.trim();
  if (!c) { pideImporte(); return; }
  guardaAntes();
  if (s.rep) datos.fijos.push({ id: nuevoId(), hasta: null, exc: {}, v: [{ desde: mesDe(fecha), ancla: mesDe(fecha), cada: s.cada, c, cat, nota, dia: +fecha.slice(8) }] });
  else datos.movs.unshift({ id: nuevoId(), fecha, cat, c, nota });
  pon({ ...limpio(), teclas: true, hecho: true, msg: eur(c) + (fecha > hoy() ? ' para el ' + fechaLarga(fecha) : ' en ' + nombre(cat)) });
  $('cats').scrollTop = 0; $('cats').parentNode.scrollTop = 0;
};

/* ---------- Editar categorías ---------- */
const CRUZ = '<svg class="linea" width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
function pintaCategorias() {
  $('categorias').innerHTML = `<div class="cabeza"><h1>${s.ing ? 'Ingresos' : 'Categorías'}</h1><button type="button" class="fuerte" data-listo>Listo</button></div>
    <p class="pista" style="text-align:left">Mantén pulsada una y arrástrala para moverla.<br>Tócala para cambiar el nombre o el dibujo.</p>
    <div id="ordenar" class="rejilla">${catsDe(s.ing).map((c) => `<div class="tarjeta" role="button" tabindex="0" data-c="${c.id}"${palo(c)} aria-label="Cambiar ${esc(c.n)}">${dibujo(c.ic, 40)}${esc(c.n)}${esBase(c.id) ? '' : `<button type="button" class="quitar" data-quita="${c.id}" aria-label="Borrar ${esc(c.n)}"><span>${CRUZ}</span></button>`}</div>`).join('')}<div class="tarjeta nueva" role="button" tabindex="0" data-nueva>${'<svg class="linea" width="34" height="40" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'}Nueva</div></div>
    ${!s.ing && CATALOGO.some(([, l]) => l.some(([id]) => !datos.cats.some((c) => c.id === id))) ? '<button type="button" class="otro" data-mascats>Ver más categorías</button>' : ''}
    <p class="nota">«${esc(nombre(s.ing ? 'otrosing' : 'otros'))}» no se puede borrar: ahí va lo que apuntas sin categoría.</p>`;
}
function guardaOrden(ids) {
  const otras = datos.cats.filter((c) => c.ing !== s.ing), estas = ids.map(cat);
  datos.cats = s.ing ? [...otras, ...estas] : [...estas, ...otras];
}
let coge = null, recien = 0;      // arrastre en marcha
function empiezaArrastre() {
  coge.activo = true; coge.el.classList.add('cogida'); sigue();
}
function sigue() {
  const { el, x, y, dx, dy } = coge, caja = $('ordenar');
  el.style.transform = '';
  const otro = [...caja.querySelectorAll('.tarjeta[data-c]')].find((t) => { const q = t.getBoundingClientRect(); return t !== el && x > q.left && x < q.right && y > q.top && y < q.bottom; });
  if (otro) { const l = [...caja.children]; caja.insertBefore(el, l.indexOf(el) < l.indexOf(otro) ? otro.nextSibling : otro); }
  const q = el.getBoundingClientRect();
  el.style.transform = `translate(${x - dx - q.left}px,${y - dy - q.top}px) scale(1.06)`;
}
function rueda1() {               // si llegas al borde, la lista se desplaza sola
  if (!coge) return;
  if (coge.activo) {
    const v = $('categorias'), q = v.getBoundingClientRect(), p = coge.y < q.top + 60 ? -6 : coge.y > q.bottom - 60 ? 6 : 0, antesTop = v.scrollTop;
    if (p) { v.scrollTop += p; if (v.scrollTop !== antesTop) sigue(); }
  }
  requestAnimationFrame(rueda1);
}
function suelta(vale) {
  if (!coge) return;
  clearTimeout(coge.reloj);
  const { activo } = coge; coge = null;
  if (!activo) return;
  recien = Date.now();
  if (vale) {
    const ids = [...$('ordenar').querySelectorAll('[data-c]')].map((t) => t.dataset.c);
    if (ids.join() !== catsDe(s.ing).map((c) => c.id).join()) { guardaAntes(); guardaOrden(ids); s.aviso = ''; }
  }
  pinta();
}
$('categorias').addEventListener('pointerdown', (e) => {
  const el = e.target.closest('.tarjeta[data-c]');
  if (!el || coge || e.button || e.target.closest('.quitar')) return;
  const q = el.getBoundingClientRect();
  coge = { el, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, dx: e.clientX - q.left, dy: e.clientY - q.top, raton: e.pointerType === 'mouse' };
  if (!coge.raton) coge.reloj = setTimeout(() => coge && empiezaArrastre(), 170);
  requestAnimationFrame(rueda1);
});
addEventListener('pointermove', (e) => {
  if (!coge || e.pointerId !== coge.id) return;
  coge.x = e.clientX; coge.y = e.clientY;
  if (coge.activo) sigue();
  else if (Math.hypot(coge.x - coge.x0, coge.y - coge.y0) > (coge.raton ? 5 : 10)) coge.raton ? empiezaArrastre() : suelta(false);
});
addEventListener('pointerup', (e) => { if (coge && e.pointerId === coge.id) suelta(true); });
addEventListener('pointercancel', (e) => { if (coge && e.pointerId === coge.id) suelta(false); });
$('categorias').addEventListener('touchmove', (e) => { if (coge && coge.activo) e.preventDefault(); }, { passive: false });
$('categorias').addEventListener('contextmenu', (e) => { if (e.target.closest('.tarjeta')) e.preventDefault(); });
$('categorias').onclick = (e) => {
  if (Date.now() - recien < 300) return;
  const t = e.target;
  if (t.closest('[data-listo]')) { pon({ vista: 'apuntar', aviso: '', cat: datos.cats.some((c) => c.id === s.cat) ? s.cat : '' }); $('cats').scrollTop = 0; }
  else if (t.closest('.quitar')) borraCat(t.closest('.quitar').dataset.quita);
  else if (t.closest('[data-nueva]')) abreCat('');
  else if (t.closest('[data-mascats]')) { anadiendo = true; elegidas = new Set(); pintaElige(); $('elige').hidden = false; $('elige').scrollTop = 0; }
  else if (t.closest('.tarjeta')) abreCat(t.closest('.tarjeta').dataset.c);
};
$('categorias').onkeydown = (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.tarjeta')) { e.preventDefault(); e.target.click(); } };

let catAbierta = '', dibujoElegido = '';
function pintaDibujos() { $('hcDibujos').innerHTML = DIBUJOS.map((d) => `<button type="button" data-d="${d}" aria-pressed="${d === dibujoElegido}" aria-label="Dibujo ${d}">${dibujo(d, 34)}</button>`).join(''); }
function abreCat(id) {
  catAbierta = id; dibujoElegido = id ? cat(id).ic : 'extras';
  $('hcTitulo').textContent = id ? 'Cambiar categoría' : 'Nueva categoría';
  $('hcNombre').value = id ? cat(id).n : ''; $('hcNombre').placeholder = s.ing ? 'Por ejemplo, Alquileres' : 'Por ejemplo, Gimnasio';
  $('hcMover').hidden = !id; $('hcError').hidden = true;
  pintaDibujos(); $('hojaCat').showModal(); $('hcTitulo').focus({ preventScroll: true });
}
$('hcDibujos').onclick = (e) => { const b = e.target.closest('button'); if (b) { dibujoElegido = b.dataset.d; pintaDibujos(); } };
$('hcNombre').oninput = () => { $('hcError').hidden = true; };
$('hcMover').onclick = (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const ids = catsDe(s.ing).map((c) => c.id), i = ids.indexOf(catAbierta), j = i + +b.dataset.mueve;
  if (j < 0 || j >= ids.length) return;
  guardaAntes(); [ids[i], ids[j]] = [ids[j], ids[i]]; guardaOrden(ids); pon({ aviso: '' });
};
$('hojaCat').querySelector('form').onsubmit = (e) => {
  e.preventDefault();
  const n = $('hcNombre').value.trim(), igual = (a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' }) === 0;
  const error = !n ? 'Ponle un nombre' : catsDe(s.ing).some((c) => c.id !== catAbierta && igual(c.n, n)) ? 'Ya tienes una con ese nombre' : '';
  if (error) { $('hcError').textContent = error; $('hcError').hidden = false; $('hcNombre').focus(); return; }
  guardaAntes();
  if (catAbierta) Object.assign(cat(catAbierta), { n, ic: dibujoElegido });
  else {
    const base = datos.cats.findIndex((c) => c.id === (s.ing ? 'otrosing' : 'otros'));
    // el primer color que no esté cogido; si no queda ninguno, el que menos se repite
    const veces = (t) => catsDe(s.ing).filter((c) => tonoDe(c) === t).length;
    const col = Object.values(TONOS).filter((t) => t !== TONOS.gris).sort((x, y) => veces(x) - veces(y))[0][1];
    datos.cats.splice(base, 0, { id: nuevoId(), n, col, ing: s.ing, ic: dibujoElegido });
  }
  $('hojaCat').close(); pon({ aviso: catAbierta ? 'Categoría cambiada' : `«${n}» añadida` });
};

function usoDe(id) {
  const veces = [...new Set([...datos.movs.map((t) => mesDe(t.fecha)), ...mesesTodos()])].flatMap(delMes).filter((t) => t.cat === id);
  const fijos = datos.fijos.filter((f) => f.v.some((v) => v.cat === id) || Object.values(f.exc).some((x) => x.cat === id));
  return { veces, fijos, vivos: fijos.filter((f) => !f.hasta && f.v[f.v.length - 1].cat === id) };
}
function mesesTodos() { const l = []; for (let m = primerMes(); m <= mesDe(hoy()); m = suma1(m, 1)) l.push(m); return l; }
function quitaCat(id, destino) {
  guardaAntes();
  if (destino) {
    for (const t of datos.movs) if (t.cat === id) t.cat = destino;
    for (const f of datos.fijos) { for (const v of f.v) if (v.cat === id) v.cat = destino; for (const x of Object.values(f.exc)) if (x.cat === id) x.cat = destino; }
  }
  const n = nombre(id);
  datos.cats = datos.cats.filter((c) => c.id !== id);
  if (s.cat === id) s.cat = '';
  pon({ aviso: destino ? `«${n}» borrada. Lo suyo está en «${nombre(destino)}».` : `«${n}» borrada` });
}
let borrando = '', destino = '';
function borraCat(id) {
  const u = usoDe(id);
  if (!u.veces.length && !u.fijos.length) { quitaCat(id); return; }
  borrando = id; destino = '';
  $('hbTitulo').textContent = `¿Dónde pongo lo de «${nombre(id).replace(/ /g, ' ')}»?`;
  const n = u.veces.length, k = u.vivos.length;
  $('hbTexto').textContent = `Tiene ${n === 1 ? '1 apunte' : n + ' apuntes'}, ${eur(total(u.veces))} en total${k ? `, y ${k === 1 ? '1 fijo' : k + ' fijos'}` : ''}. Pasarán a la que elijas, también en los meses anteriores.`;
  pintaDestino(); $('hojaBorrar').showModal(); $('hbTitulo').focus({ preventScroll: true });
}
function pintaDestino() {
  $('hbCats').innerHTML = catsDe(s.ing).filter((c) => c.id !== borrando).map((c) => `<button type="button" data-c="${c.id}"${palo(c)} aria-pressed="${c.id === destino}">${dibujo(c.ic, 38)}${esc(c.n)}</button>`).join('');
  const b = $('hojaBorrar').querySelector('.fuerte');
  b.disabled = !destino; b.textContent = destino ? `Pasar a «${nombre(destino)}» y borrar` : 'Elige una categoría';
}
$('hbCats').onclick = (e) => { const b = e.target.closest('button'); if (b) { destino = b.dataset.c; pintaDestino(); $('hbCats').querySelector(`[data-c="${destino}"]`).focus({ preventScroll: true }); } };
$('hojaBorrar').querySelector('form').onsubmit = (e) => { e.preventDefault(); if (destino) { $('hojaBorrar').close(); quitaCat(borrando, destino); } };
for (const h of ['hojaCat', 'hojaBorrar']) { $(h).querySelector('.cerrar').onclick = () => $(h).close(); $(h).onclick = (e) => { if (e.target === $(h)) $(h).close(); }; }

/* ---------- Mi mes ---------- */
$('mes').onclick = (e) => {
  const d = (e.target.closest('[data-datos],[data-entrar],[data-copia],[data-luego],[data-ver],[data-paso],[data-s],[data-mes],[data-i]') || {}).dataset;
  if (!d) return;
  if ('datos' in d) { pon({ vista: 'misdatos', aviso: '' }); $('misdatos').scrollTop = 0; }
  else if ('entrar' in d) nube.entrar();
  else if ('copia' in d) sacaCopia();
  else if ('luego' in d) { const f = new Date(); f.setDate(f.getDate() + 7); ajustes.luego = iso(f); guardaAjustes(); pinta(); }
  else if (d.ver) pon({ ver: d.ver, sector: '', ano: s.mes.slice(0, 4) });
  else if (d.paso) pon(s.ver === 'ano' ? { ano: String(+s.ano + +d.paso), sector: '' } : { mes: suma1(s.mes, +d.paso), sector: '' });
  else if (d.s) pon({ sector: s.sector === d.s ? '' : d.s });
  else if (d.mes) { pon({ ver: 'mes', mes: d.mes, sector: '' }); $('mes').scrollTop = 0; }
  else abre(filas[+d.i], false);
};
$('mes').onkeydown = (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.s) { e.preventDefault(); const k = e.target.dataset.s; pon({ sector: s.sector === k ? '' : k }); $('mes').querySelector(`[data-s="${k}"]`)?.focus(); }
};

/* ---------- Fijos ---------- */
$('fijos').onclick = (e) => {
  if (e.target.closest('[data-otro]')) { pon({ vista: 'apuntar', ...limpio(), teclas: true, rep: true, msg: '', hecho: false, aviso: '' }); return; }
  const b = e.target.closest('[data-i]');
  if (b) abre(listaFijos[+b.dataset.i], true);
};

/* ---------- Hoja para cambiar o eliminar ---------- */
let editando = null;
$('hDia').innerHTML = Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('');
function abre(x, serie) {
  const t = serie ? x.f.v[x.f.v.length - 1] : x, m = mesDe(hoy());
  editando = { serie, x, t, desde: serie && t.desde > m && x.f.v[0].desde <= m ? 1 : 0 };
  const que = esIngreso(t.cat) ? 'ingreso' : 'gasto';
  $('hojaTitulo').textContent = 'Cambiar ' + que + (serie ? ' fijo' : '');
  $('hImporte').value = Math.floor(t.c / 100) + ',' + dos(t.c % 100);
  anchoImporte();
  $('hNota').value = t.nota;
  $('hCat').innerHTML = catsDe(esIngreso(t.cat)).map((c) => `<option value="${c.id}">${esc(c.n)}</option>`).join('');
  $('hCat').value = t.cat;
  $('hCadaCampo').hidden = $('hDiaCampo').hidden = !serie; $('hFechaCampo').hidden = serie;
  if (serie) { $('hDia').value = t.dia; $('hCada').value = t.cada; $('hMes').value = +t.ancla.slice(5) - 1; }
  else { $('hFecha').value = t.fecha; $('hFecha').max = hoy(); }
  $('error').hidden = true;
  $('hoja').querySelector('.eliminar span').textContent = 'Eliminar ' + que + (serie ? ' fijo' : '');
  pintaDesde();
  $('hoja').showModal();
  $('hojaTitulo').tabIndex = -1; $('hojaTitulo').focus({ preventScroll: true });
}
const anchoImporte = () => { $('hImporte').style.width = Math.max(2, $('hImporte').value.length) * .56 + 'em'; };
$('hImporte').oninput = anchoImporte;
// Lo que dice la hoja sobre cada cuánto se repite, y desde cuándo puede valer el cambio
function plan() {
  const { x, t } = editando, m = mesDe(hoy()), cada = +$('hCada').value, dia = +$('hDia').value;
  const igual = cada === t.cada && (cada === 1 || +$('hMes').value % cada === (+t.ancla.slice(5) - 1) % cada);
  if (igual && x.f.v[0].desde > m) return { cada, dia, ancla: t.ancla, desde: x.f.v[0].desde, sinEmpezar: true };
  let ancla = m;
  if (cada > 1) while ((+ancla.slice(5) - 1 - +$('hMes').value) % cada) ancla = suma1(ancla, 1);
  const elige = ancla === m;       // este mes toca: se puede elegir si el cambio vale ya o la próxima vez
  const yaApuntado = !!vezDe(x.f, m);
  return { cada, dia, ancla, elige, luego: suma1(m, cada), desde: elige ? suma1(m, editando.desde) : suma1(m, yaApuntado ? 1 : 0) };
}
function pintaDesde() {
  const { serie, x } = editando, m = mesDe(hoy()), p = serie && plan();
  $('hDesde').hidden = !(serie && p.elige); $('hMesCampo').hidden = !serie || p.cada === 1;
  if (serie && p.elige) for (const b of $('hDesde').querySelectorAll('button')) { b.textContent = May(+b.dataset.desde ? conAno(p.luego) : nomMes(m)); b.setAttribute('aria-pressed', +b.dataset.desde === editando.desde); }
  $('hAyuda').textContent = !serie ? (x.fijo ? `Es un fijo: aquí cambias solo ${nomMes(x.mes)}. Para todas las veces, ve a Fijos.` : '')
    : p.sinEmpezar ? `Empieza en ${conAno(p.ancla >= p.desde ? p.ancla : p.desde)}.` : (p.elige ? '' : `Desde ${conAno(p.ancla)}. `) + 'Lo de antes no cambia.';
  $('hAyuda').hidden = !$('hAyuda').textContent;
}
$('hMes').innerHTML = MESES.map((n, i) => `<option value="${i}">${May(n)}</option>`).join('');
for (const id of ['hCada', 'hMes', 'hDia']) $(id).onchange = pintaDesde;
$('hDesde').onclick = (e) => { const b = e.target.closest('button'); if (b) { editando.desde = +b.dataset.desde; pintaDesde(); } };
const cierra = () => $('hoja').close();
$('hoja').querySelector('.cerrar').onclick = cierra;
$('hoja').onclick = (e) => { if (e.target === $('hoja')) cierra(); };
$('hoja').querySelector('form').onsubmit = (e) => {
  e.preventDefault();
  const c = leeImporte($('hImporte').value), cat = $('hCat').value, nota = $('hNota').value.trim(), { x, serie } = editando;
  if (!c) { $('error').hidden = false; $('hImporte').focus(); return; }
  guardaAntes();
  let aviso = 'Cambio guardado';
  if (serie) {
    const p = plan(), f = datos.fijos.find((g) => g.id === x.f.id), { desde, ancla, cada, dia } = p;
    f.v = [...f.v.filter((v) => v.desde < desde), { desde, ancla, cada, c, cat, nota, dia }];
    for (const k in f.exc) if (k >= desde) delete f.exc[k];
    aviso = `${nota || nombre(cat)}: ${eur(c)} desde ${conAno(p.elige && editando.desde ? p.luego : ancla > desde ? ancla : desde)}`;
  } else {
    let fecha = $('hFecha').value || x.fecha;
    if (fecha > hoy()) fecha = hoy();
    if (x.fijo && mesDe(fecha) === x.mes) datos.fijos.find((g) => g.id === x.id).exc[x.mes] = { fecha, cat, c, nota };
    else {
      if (x.fijo) { datos.fijos.find((g) => g.id === x.id).exc[x.mes] = { quitado: true }; datos.movs.unshift({ id: nuevoId(), fecha, cat, c, nota }); }
      else Object.assign(datos.movs.find((t) => t.id === x.id), { fecha, cat, c, nota });
    }
  }
  cierra(); pon({ aviso });
};
$('hoja').querySelector('.eliminar').onclick = () => {
  const { x, serie } = editando;
  guardaAntes();
  let aviso = 'Eliminado';
  if (serie) {
    const f = datos.fijos.find((g) => g.id === x.f.id), m = mesDe(hoy());
    f.hasta = vezDe(f, m) ? m : suma1(m, -1);
    if (f.v[0].desde > f.hasta) datos.fijos = datos.fijos.filter((g) => g !== f);
    aviso = `${x.nota || nombre(x.cat)} ya no se repetirá. Lo ya apuntado se queda.`;
  } else if (x.fijo) datos.fijos.find((g) => g.id === x.id).exc[x.mes] = { quitado: true };
  else datos.movs = datos.movs.filter((t) => t.id !== x.id);
  cierra(); pon({ aviso });
};

$('aviso').lastElementChild.onclick = deshaz;
document.querySelector('nav').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  pon({ vista: b.dataset.ir, msg: '', hecho: false, aviso: '', sector: '', ...(b.dataset.ir === 'mes' ? { ver: 'mes', mes: mesDe(hoy()) } : {}) });
  if (s.vista !== 'apuntar') $(s.vista).scrollTop = 0;
};

/* ---------- Mis datos: copia de seguridad y Excel ---------- */
const nVeces = () => [...new Set([...datos.movs.map((t) => mesDe(t.fecha)), ...mesesTodos()])].flatMap(delMes);
const hace = (f) => { const d = diasDesde(f); return d <= 0 ? 'hoy' : d === 1 ? 'ayer' : `hace ${d} días`; };
const cuantos = (n) => n === 1 ? '1 apunte' : n + ' apuntes';
const cajaArchivo = () => `<div class="caja tema"><h2>Copia de seguridad</h2><p>${ajustes.copia ? `La última, ${hace(ajustes.copia)}.` : 'Todavía no tienes ninguna.'} Es un archivo con todo. Guárdalo fuera del móvil, por ejemplo en iCloud Drive.</p>
    <button type="button" class="fuerte" data-copia>Guardar una copia</button><button type="button" class="otro" data-recupera>Recuperar una copia</button></div>`;
let nubeEstado = '';               // '', 'guardando', 'red', 'caducada', 'otro'
function cajaCuenta() {
  const c = nube.sesion(), m = nube.aMedias();
  if (!c && m) return `<div class="caja tema"><h2>Ya casi está</h2><p>Falta que Google te pregunte si Tique puede guardar la llave de tu copia. Di que sí y listo.<br><small>${esc(m.correo)}</small></p><button type="button" class="fuerte" data-entrar>Terminar</button><button type="button" class="otro" data-otra>Usar otra cuenta</button></div>`;
  if (!c) return `<div class="caja tema"><h2>Copia automática</h2><p>${nubeEstado === 'caducada' ? 'Tienes que volver a entrar para seguir guardando en tu cuenta.' : 'Entra una vez con Google y todo se guardará solo. Si cambias de móvil, entras y ahí está.'}</p><button type="button" class="fuerte" data-entrar>Entrar con Google</button></div>`;
  const como = { guardando: 'Guardando…', red: 'Sin conexión. Se guardará solo cuando vuelva.', llave: 'No puedo abrir la copia de tu cuenta: la llave no es la misma. No he tocado nada.', otro: 'Ahora no se ha podido guardar en tu cuenta. Lo volveré a intentar.' }[nubeEstado] || 'Todo guardado en tu cuenta.';
  return `<div class="caja tema"><h2>Copia automática</h2><p role="status">${como}<br><small>${esc(c.correo)}</small></p><button type="button" class="otro" data-salir>Salir de la cuenta</button></div>`;
}
function pintaDatos() {
  const n = nVeces().length;
  $('misdatos').innerHTML = `<div class="cabeza"><h1>Mis datos</h1><button type="button" class="fuerte" data-listo>Listo</button></div>
    <p style="margin-inline:6px">${nube.sesion() ? 'Lo que apuntas se guarda en este dispositivo y en tu cuenta. A tu cuenta llega cerrado con llave: solo lo ves tú.' : 'Lo que apuntas se guarda solo en este dispositivo. Nadie más lo ve.'}</p>
    ${nube.activa ? cajaCuenta() : ''}
    <div class="caja tema"><h2>Excel</h2><p>${n ? `Un resumen por meses de cada año y la lista con ${n === 1 ? 'tu apunte' : `tus ${n} apuntes`}.` : 'Cuando apuntes algo, podrás sacarlo aquí.'}</p><button type="button" class="fuerte" data-excel${n ? '' : ' disabled'}>Sacar el Excel</button></div>
    ${nube.activa || PRUEBA ? '' : cajaArchivo()}
    <p class="nota">${nube.sesion() ? 'El Excel no lleva contraseña: mándalo solo a quien quieras.' : 'Si borras la app del móvil, se borra lo apuntado.<br>Los archivos no llevan contraseña: mándalos solo a quien quieras.'}</p>
    <p class="nota"><a href="privacidad.html">Qué pasa con tus datos</a></p>
    <button type="button" class="enlace" data-borratodo>Borrar todos mis datos</button>
    <input type="file" id="archivo" accept=".json,application/json" hidden>`;
}
// En el móvil abre el menú de compartir; en el ordenador, descarga. Devuelve si ha salido.
async function entrega(contenido, nombreArchivo, tipo) {
  const archivo = new File([contenido], nombreArchivo, { type: tipo });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [archivo] })) {
    try { await navigator.share({ files: [archivo] }); return true; } catch (e) { if (e.name === 'AbortError') return false; }
  }
  const url = URL.createObjectURL(archivo), a = Object.assign(document.createElement('a'), { href: url, download: nombreArchivo });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  return true;
}
const informa = (aviso) => { pon({ aviso }); s.info = true; pinta(); };
async function sacaCopia() {
  if (!await entrega(enTexto(), `Tique copia ${hoy()}.json`, 'application/json')) return;
  Object.assign(ajustes, { copia: hoy(), cambios: false, luego: '' }); guardaAjustes();
  informa('Copia guardada');
}
async function sacaExcel() {
  const bytes = excelDeTique(nVeces(), datos.cats);
  if (await entrega(bytes, `Tique ${hoy()}.xlsx`, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')) informa('Excel listo');
}
let porRecuperar = null;
$('misdatos').onclick = (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if ('listo' in b.dataset) pon({ vista: 'mes', aviso: '' });
  else if ('excel' in b.dataset) sacaExcel();
  else if ('entrar' in b.dataset) nube.entrar();
  else if ('otra' in b.dataset) nube.otraCuenta();
  else if ('salir' in b.dataset) { nube.salir(); nubeEstado = ''; informa('Has salido. Lo apuntado sigue en este móvil.'); }
  else if ('borratodo' in b.dataset) {
    $('htTexto').textContent = nube.sesion() ? 'Se borrarán tus gastos de este móvil, la copia y tu cuenta de Tique. No se puede deshacer. Google te preguntará quién eres para confirmarlo.' : 'Se borrará todo lo apuntado en este móvil. No se puede deshacer.';
    $('hojaTodo').showModal(); $('htTitulo').focus({ preventScroll: true });
  }
  else if ('copia' in b.dataset) sacaCopia();
  else if ('recupera' in b.dataset) $('archivo').click();
};
$('misdatos').onchange = async (e) => {
  const a = e.target.files?.[0]; if (!a) return;
  const c = abreTexto(await a.text().catch(() => ''));
  e.target.value = '';
  if (!c) { informa('Ese archivo no es una copia de Tique, o está dañado. No he cambiado nada.'); return; }
  porRecuperar = c.datos;
  const f = String(c.guardado || '').slice(0, 10), n = nVeces().length;
  $('hpTexto').textContent = `${/^\d{4}-\d\d-\d\d$/.test(f) ? `Es del ${fechaLarga(iso(new Date(c.guardado)))}` : 'No sé de qué día es'} y tiene ${cuantos(c.datos.movs.length)} y ${((k) => k === 1 ? '1 fijo' : k + ' fijos')(c.datos.fijos.filter((x) => !x.hasta).length)}. ${n ? `Sustituirá todo lo que hay ahora: ${cuantos(n)}.` : ''}`;
  $('hojaCopia').showModal(); $('hpTitulo').focus({ preventScroll: true });
};
$('hojaTodo').querySelector('.cerrar').onclick = $('hojaTodo').querySelector('.otro').onclick = () => $('hojaTodo').close();
$('hojaTodo').querySelector('form').onsubmit = (e) => { e.preventDefault(); $('hojaTodo').close(); if (nube.sesion()) nube.borrar(); else limpiaMovil(); };
$('hojaCopia').querySelector('.cerrar').onclick = () => $('hojaCopia').close();
$('hojaCopia').querySelector('form').onsubmit = (e) => {
  e.preventDefault(); $('hojaCopia').close();
  if (!porRecuperar) return;
  guardaAntes(); datos = porRecuperar; porRecuperar = null;
  pon({ ...limpio(), mes: mesDe(hoy()), ver: 'mes', sector: '', aviso: 'Copia recuperada' });
};

/* ---------- Copia automática en la cuenta ---------- */
const canon = (d) => JSON.stringify(revisa(d));
// Borrar todo: la copia, la cuenta de Tique y lo de este móvil
function limpiaMovil() {
  try { for (const k of Object.keys(localStorage)) if (k.startsWith('tique-')) localStorage.removeItem(k); } catch { /* nada que borrar */ }
  location.replace(location.pathname);
}
const ocupado = () => !!coge || !!document.querySelector('dialog[open]');
let relojNube = 0, subiendo = false, otraVez = false;
function prontoSube(ms = 1200) { if (nube.sesion()) { clearTimeout(relojNube); relojNube = setTimeout(sincroniza, ms); } }
function ponNube(e) { nubeEstado = e; if (s.vista === 'misdatos' && !ocupado()) pintaDatos(); }
async function sincroniza() {
  clearTimeout(relojNube); relojNube = 0;
  const c = nube.sesion();
  if (!c) return;
  if (subiendo) { otraVez = true; return; }
  subiendo = true; ponNube('guardando');
  let fin = '';
  try {
    for (let i = 0; ; i++) {
      const comun = lee(K.base), lejos = await nube.baja(comun && lee(K.marca));
      const suyo = lejos && (lejos.igual ? { datos: JSON.parse(comun) } : abreTexto(lejos.texto));
      if (lejos && !suyo) throw new Error('copia ilegible');      // nunca se pisa algo que no se entiende
      if (nube.sesion()?.uid !== c.uid) break;
      if (ocupado()) { otraVez = true; break; }                  // está cambiando algo: se espera
      const base = lee(K.base), mio = canon(datos), sy = suyo && canon(suyo.datos);
      let nuevo = mio;
      if (sy && sy !== mio) {
        if (base === null) nuevo = hayAlgo() ? canon(fusiona({ cats: [], movs: [], fijos: [] }, suyo.datos, datos)) : sy;   // primera vez en este móvil: manda la cuenta
        else nuevo = mio === base ? sy : sy === base ? mio : canon(fusiona(JSON.parse(base), datos, suyo.datos));
      }
      if (nuevo !== mio) {
        datos = JSON.parse(nuevo); antes = null; s.aviso = '';
        if (!escribe(K.datos, enTexto())) { carga(); throw new Error('sin sitio'); }
        if (!datos.cats.some((x) => x.id === s.cat)) s.cat = '';
        if (hayAlgo() && !ajustes.elegidas) { ajustes.elegidas = true; guardaAjustes(); }
        if (!debeElegir() && !anadiendo && !$('elige').hidden) { $('elige').hidden = true; informa('He encontrado tu copia. Ya lo tienes todo.'); }
        pinta();
      }
      let marca = lejos?.marca || '';
      try { if (nuevo !== sy) marca = await nube.sube(JSON.stringify({ app: 'tique', version: 1, guardado: new Date().toISOString(), datos: JSON.parse(nuevo) }), lejos?.marca); } catch (e) {
        if (e.tipo === 'cambio' && i < 4) continue;               // otro dispositivo ha guardado a la vez
        throw e;
      }
      escribe(K.marca, ''); escribe(K.base, nuevo); escribe(K.marca, marca);   // en este orden: si se corta a la mitad, se baja entera
      break;
    }
  } catch (e) {
    fin = e.tipo || 'otro';
    if (fin === 'caducada') { nube.salir(); ajustes.luego = ''; guardaAjustes(); }
  }
  subiendo = false; ponNube(fin);
  acabaEntrada();
  $('punto').hidden = !tocaCopia();
  if (otraVez) { otraVez = false; prontoSube(3000); } else if (fin === 'otro' || fin === 'cambio') prontoSube(60000);
}
async function vuelveDeGoogle() {
  let v;
  $('espera').hidden = false;
  const borraba = /"fin":"borrar"/.test(lee('tique-entrada') || '');
  try { v = await nube.vuelta(); } catch (e) { {
    $('espera').hidden = true;
    if (borraba) { informa(e.tipo === 'cuenta' ? 'Esa no es la cuenta de este móvil. No he borrado nada.' : 'No se ha podido borrar todo. Vuelve a intentarlo.'); return; }
    const texto = {
      red: nube.aMedias() ? 'Sin conexión. Toca «Terminar» cuando vuelva.' : 'Sin conexión. Vuelve a intentarlo.',
      permiso: 'Falta un sí para guardar tu copia. Toca «Terminar».',
      cuenta: 'Has elegido dos cuentas distintas. Toca «Terminar» y elige la misma.',
      apagado: 'Falta un ajuste de Tique en Google. No es cosa tuya.'
    }[e.tipo] || 'No se ha podido entrar con Google. Vuelve a intentarlo.';
    if (otraVezHola(texto.replaceAll('«Terminar»', '«Conectar con Google»'))) return;
    informa(texto);
    if (nube.aMedias()) pon({ vista: 'misdatos' });
  }; return; }
  if (v?.borrado) { limpiaMovil(); return; }
  if (v?.sigue) return;              // va a la segunda pregunta
  if (!v || v.cancelado) { $('espera').hidden = true; otraVezHola(''); return; }
  if (ajustes.uid && ajustes.uid !== v.uid && hayAlgo()) { $('espera').hidden = true; informa('En este móvil hay gastos de otra cuenta. Entra con la misma de antes.'); return; }
  if (ajustes.uid !== v.uid) { try { localStorage.removeItem(K.base); } catch { /* no pasa nada */ } }
  nube.guardaSesion(v);
  ajustes.uid = v.uid; ajustes.hola = true; ajustes.luego = ''; guardaAjustes();
  $('hola').hidden = true;
  esperaCopia();
  await sincroniza();                // «Un segundo…» sigue puesto hasta saber si la cuenta ya trae algo
  acabaEntrada();
  if (!nubeEstado) informa('Ya está. Todo se guarda solo en tu cuenta.');
}

/* ---------- Elegir categorías la primera vez ---------- */
const debeElegir = () => !ajustes.elegidas && !hayAlgo() && canon(datos) === canon(vacios());
// mientras se mira si la cuenta ya trae algo; con muy mala conexión no se espera para siempre
let entrando = false;              // solo al entrar se puede preguntar por las categorías; después, nunca
function esperaCopia() { entrando = true; $('espera').hidden = false; setTimeout(acabaEntrada, 8000); }
function acabaEntrada() { if (!entrando) return; entrando = false; $('espera').hidden = true; muestraElige(); }
// Si Google falla o se cancela y aún no ha empezado, se vuelve a la bienvenida con la explicación
function otraVezHola(texto) {
  if (ajustes.hola || hayAlgo()) return false;
  $('holaAviso').textContent = texto; $('holaAviso').hidden = !texto; $('hola').hidden = false; $('hola').scrollTop = 0;
  return true;
}
let elegidas = new Set(MARCADAS), anadiendo = false;   // anadiendo: abierta desde «Editar», solo enseña las que aún no tienes
function pintaElige() {
  $('eligeTitulo').textContent = anadiendo ? '¿Cuáles quieres añadir?' : '¿Qué categorías encajan más contigo?';
  $('eligeTexto').textContent = anadiendo ? 'Las que ya tienes no se tocan.' : 'Toca las que vayan contigo. Después podrás añadir más, cambiarlas o crear las tuyas.';
  $('elige').querySelector('[data-dejalo]').hidden = !anadiendo;
  $('eligeCats').innerHTML = CATALOGO.map(([g, l]) => [g, anadiendo ? l.filter(([id]) => !datos.cats.some((c) => c.id === id)) : l]).filter(([, l]) => l.length).map(([grupo, l]) => `<h2>${grupo}</h2><div class="rejilla">${l.map(([id, n, , ic]) => `<button type="button" class="tarjeta" data-c="${id}"${palo({ id })} aria-pressed="${elegidas.has(id)}">${dibujo(ic || id, 40)}${n}<svg class="ok" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#6a50c4"/><path d="M7 12.5l3.5 3.5 6.5-7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join('')}</div>`).join('');
  cuentaElige();
}
function cuentaElige() {
  const b = $('elige').querySelector('.fuerte'), n = elegidas.size;
  b.disabled = !n; b.textContent = !n ? 'Elige al menos una' : anadiendo ? `Añadir ${n}` : `Empezar con ${n}`;
}
function muestraElige() {
  if (!debeElegir() || !$('elige').hidden || !$('hola').hidden || !$('poner').hidden || !$('espera').hidden || ocupado()) return;
  anadiendo = false; elegidas = new Set(MARCADAS); pintaElige(); $('elige').hidden = false; $('elige').scrollTop = 0; $('eligeTitulo').focus({ preventScroll: true });
}
$('elige').onclick = (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.c) {
    elegidas.has(b.dataset.c) ? elegidas.delete(b.dataset.c) : elegidas.add(b.dataset.c);
    b.setAttribute('aria-pressed', elegidas.has(b.dataset.c)); cuentaElige(); return;
  }
  if ('dejalo' in b.dataset) { $('elige').hidden = true; anadiendo = false; return; }
  const nuevas = CATALOGO.flatMap(([, l]) => l).filter(([id]) => elegidas.has(id)).map(([id, n, col, ic]) => ({ id, n, col, ing: false, ic: ic || id }));
  if (anadiendo && nuevas.length) {
    guardaAntes(); anadiendo = false; $('elige').hidden = true;
    datos.cats.splice(datos.cats.findIndex((c) => c.id === 'otros'), 0, ...nuevas.filter((c) => !datos.cats.some((x) => x.id === c.id)));
    pon({ aviso: nuevas.length === 1 ? `«${nuevas[0].n}» añadida` : `${nuevas.length} categorías añadidas` }); return;
  }
  if (!elegidas.size || !debeElegir()) return;
  guardaAntes();
  datos.cats = [...nuevas, ...datos.cats.filter((c) => c.ing || c.id === 'otros')];
  $('elige').hidden = true;
  pon({ vista: 'apuntar', cat: '', aviso: '' });
  antes = null;
  if (!sucio && !s.aviso) { ajustes.elegidas = true; guardaAjustes(); }
};

/* ---------- Arranque ---------- */
const enIcono = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const UA = navigator.userAgent;
const esIphone = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), esAndroid = /Android/.test(UA);
// el navegador que llevan dentro Instagram y compañía no deja poner nada en la pantalla de inicio
const dentroDeOtra = /Instagram|FBAN|FBAV|FB_IAB|musical_ly|BytedanceWebview|TikTok|Snapchat|LinkedInApp|WhatsApp|Twitter|Line\/|MicroMessenger|GSA\//i.test(UA) || (/iPhone|iPad|iPod/.test(UA) && !/Safari\//.test(UA)) || /; wv\)/.test(UA);
let instala = null;               // en Android, el propio navegador puede ponerla con un toque
function pintaPoner() {
  const movil = esIphone ? 'iPhone' : 'móvil', nav = esIphone ? 'Safari' : 'Chrome';
  $('ponerTitulo').textContent = dentroDeOtra ? `Ábrela en ${nav}` : `Pon Tique en tu ${movil}`;
  $('ponerTexto').textContent = dentroDeOtra ? 'Desde aquí no se puede poner en tu pantalla de inicio. Es un momento.' : 'Así la tienes siempre a mano, como cualquier app. Es gratis.';
  for (const l of $('poner').querySelectorAll('ol')) l.hidden = l.dataset.para !== (dentroDeOtra ? 'dentro' : esIphone ? 'iphone' : instala ? '' : 'android');
  for (const n of $('poner').querySelectorAll('[data-nav]')) n.textContent = nav;
  $('instalar').hidden = dentroDeOtra || !instala;
  $('copiaEnlace').hidden = !dentroDeOtra;
  $('sinPoner').hidden = !hayAlgo();   // solo si ya tenía cosas apuntadas aquí
}
addEventListener('beforeinstallprompt', (e) => { if (!esAndroid) return; e.preventDefault(); instala = e; pintaPoner(); });
addEventListener('appinstalled', () => { instala = null; pintaPoner(); $('ponerTitulo').textContent = '¡Ya la tienes!'; $('ponerTexto').textContent = 'Cierra esto y ábrela desde su icono.'; for (const l of $('poner').querySelectorAll('ol')) l.hidden = true; });
$('instalar').onclick = async () => { const e = instala; instala = null; if (e) { e.prompt(); await e.userChoice.catch(() => {}); } if ($('ponerTitulo').textContent[0] !== '¡') pintaPoner(); };
$('copiaEnlace').onclick = async () => {
  const url = location.origin + location.pathname;
  try { await navigator.clipboard.writeText(url); $('copiaEnlace').textContent = '¡Copiado!'; } catch { $('copiaEnlace').textContent = url.replace('https://', ''); }
};
$('sinPoner').onclick = () => { $('poner').hidden = true; muestraElige(); };
// Si está abierta dos veces, la otra se entera; y al volver otro día se pone en la fecha buena
addEventListener('storage', (e) => { if (e.key === K.datos || e.key === K.ajustes) { antes = null; carga(); pinta(); } });
let diaVisto = hoy();
addEventListener('online', () => prontoSube(500));
document.addEventListener('visibilitychange', () => {
  if (nube.sesion() && (!document.hidden || relojNube)) sincroniza();   // al salir, solo si quedaba algo por subir
  if (document.hidden || coge || document.querySelector('dialog[open]')) return;
  if (diaVisto !== hoy()) { diaVisto = hoy(); s.mes = mesDe(hoy()); s.ano = hoy().slice(0, 4); }
  if (s.vista !== 'apuntar') { pinta(); return; }
  pon(s.hecho ? { hecho: false, msg: '' } : {});
});
carga();
pinta();
// en el móvil hay que abrirla desde su icono; en el ordenador, no hace falta
$('poner').hidden = PRUEBA || enIcono || !(esIphone || esAndroid) || !!nube.sesion() || location.hash.includes('state=');
pintaPoner();
$('hola').hidden = !(!PRUEBA && nube.activa && !nube.sesion() && !ajustes.hola && !hayAlgo() && $('poner').hidden && !location.hash.includes('state='));
$('hola').onclick = (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if ('entrar' in b.dataset) nube.entrar();
  else { $('hola').hidden = true; ajustes.hola = true; guardaAjustes(); muestraElige(); }
};
if (!PRUEBA && nube.activa) { if (location.hash.includes('state=')) vuelveDeGoogle(); else { if (nube.sesion() && debeElegir()) esperaCopia(); sincroniza(); } }
if (PRUEBA || (!nube.sesion() && !location.hash.includes('state='))) muestraElige();
if (avisoInicial) informa(avisoInicial);
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // Si llega una versión nueva y no hay nada a medias, se pone sola
  const habia = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia && $('elige').hidden && $('espera').hidden && !s.amt && !s.nota && !ocupado() && !subiendo && !location.hash) location.reload(); });
  navigator.serviceWorker.register('sw.js').then((r) => document.addEventListener('visibilitychange', () => { if (!document.hidden) r?.update().catch(() => {}); })).catch(() => {});
}
}
