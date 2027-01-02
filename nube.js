'use strict';
/* Entrar con Google y guardar la copia en la cuenta. Sin librerías: habla directamente con Google y Firebase.
   La copia sale del móvil cifrada. La llave está en este dispositivo y en la carpeta oculta que Tique tiene en el
   Drive de cada persona, así que quien administra Firebase no puede leer los gastos de nadie. */
const nube = (() => {
  const K_SESION = 'tique-sesion', K_ENTRADA = 'tique-entrada', K_LLAVE = 'tique-llave', K_MEDIAS = 'tique-a-medias', PERMISO = 'https://www.googleapis.com/auth/drive.appdata';
  const activa = !new URLSearchParams(location.search).has('prueba') && !!(NUBE.apiKey && NUBE.projectId && NUBE.clientId);
  const lee = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const casa = () => location.origin + location.pathname.replace(/index\.html$/, '');
  const azar = () => [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, '0')).join('');
  const resumen = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, '0')).join('');
  class Fallo extends Error { constructor(tipo, detalle = '') { super(tipo + ' ' + detalle); this.tipo = tipo; } }   // red, caducada, cambio, permiso, apagado, cuenta, llave, otro

  let pase = null;                 // permiso de una hora, solo en memoria
  const sesion = () => activa ? lee(K_SESION) : null;
  function guardaSesion(o) { try { localStorage.setItem(K_SESION, JSON.stringify(o)); localStorage.setItem(K_LLAVE, JSON.stringify({ uid: o.uid, llave: o.llave })); } catch { throw new Fallo('otro', 'sin sitio'); } }
  function salir() { pase = null; localStorage.removeItem(K_SESION); }

  async function pide(url, opciones) {
    const corta = new AbortController(), reloj = setTimeout(() => corta.abort(), 20000);
    try {
      const r = await fetch(url, { ...opciones, signal: corta.signal, cache: 'no-store', referrerPolicy: 'strict-origin-when-cross-origin' });
      return { ok: r.ok, estado: r.status, d: await r.json().catch(() => ({})) };
    } catch { throw new Fallo('red'); } finally { clearTimeout(reloj); }
  }

  /* Entrar son dos preguntas de Google seguidas, en esta misma ventana: primero quién eres y después el permiso para la
     llave. Van separadas porque así Google no pone casillas que marcar: solo «Continuar». */
  async function aGoogle(paso, mas, fin = '') {
    const crudo = azar(), estado = azar();
    localStorage.setItem(K_ENTRADA, JSON.stringify({ paso, crudo, estado, fin, t: Date.now() }));
    location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: NUBE.clientId, redirect_uri: casa(), state: estado, hl: 'es', ...await mas(crudo) });
  }
  const pideQuien = () => aGoogle(1, async (crudo) => ({ response_type: 'id_token', scope: 'openid email', nonce: await resumen(crudo), prompt: 'select_account' }));
  // Borrar la cuenta pide volver a decir quién eres: lo exige Firebase y evita sustos
  const borrar = () => aGoogle(1, async (crudo) => ({ response_type: 'id_token', scope: 'openid email', nonce: await resumen(crudo), login_hint: sesion().correo }), 'borrar');
  const pideLlave = (correo) => aGoogle(2, () => ({ response_type: 'token', scope: PERMISO, login_hint: correo }));
  const aMedias = () => { const m = activa && !sesion() ? lee(K_MEDIAS) : null; return m && Date.now() - m.t < 864e5 ? m : null; };   // dijo quién es, falta la llave
  const entrar = () => { const m = aMedias(); return m ? pideLlave(m.correo) : pideQuien(); };
  const otraCuenta = () => { localStorage.removeItem(K_MEDIAS); return pideQuien(); };

  // Al volver de Google: null si no se venía de allí, { sigue } si va a la segunda pregunta, { cancelado } o la sesión
  async function vuelta() {
    const v = new URLSearchParams(location.hash.slice(1));
    if (!v.has('state')) return null;
    history.replaceState(null, '', casa());
    const e = lee(K_ENTRADA);
    localStorage.removeItem(K_ENTRADA);
    if (!e || e.estado !== v.get('state') || Date.now() - e.t > 9e5) throw new Fallo('otro', 'vuelta');
    if (v.has('error') && e.fin === 'borrar') return { cancelado: true };
    if (v.get('error') === 'access_denied') { if (e.paso === 2) throw new Fallo('permiso'); return { cancelado: true }; }
    if (e.paso === 1) {
      const { ficha, ...m } = await quienEs(v.get('id_token') || '', e);
      if (e.fin === 'borrar') { await borraCuenta(m.uid, ficha); return { borrado: true }; }
      localStorage.setItem(K_MEDIAS, JSON.stringify({ ...m, t: Date.now() }));
      await pideLlave(m.correo);
      return { sigue: true };
    }
    const m = aMedias(), drive = v.get('access_token');
    if (!m) throw new Fallo('otro', 'a medias');
    if (!drive || (v.has('scope') && !v.get('scope').split(/[ +]/).includes(PERMISO))) throw new Fallo('permiso');
    const llave = await llaveDe(drive, m);
    localStorage.removeItem(K_MEDIAS);
    return { uid: m.uid, correo: m.correo, renueva: m.renueva, llave };
  }
  async function quienEs(ficha, e) {
    let dentro;
    try { dentro = JSON.parse(atob(ficha.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch { throw new Fallo('otro', 'ficha'); }
    if (dentro.nonce !== await resumen(e.crudo) || dentro.aud !== NUBE.clientId) throw new Fallo('otro', 'ficha');
    const manda = (extra) => pide('https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=' + NUBE.apiKey, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postBody: new URLSearchParams({ id_token: ficha, providerId: 'google.com', ...extra }).toString(), requestUri: 'http://localhost', returnSecureToken: true })
    });
    let r = await manda({ nonce: e.crudo });
    if (!r.ok && /NONCE/.test(r.d.error?.message || '')) r = await manda({});
    if (!r.ok || !r.d.refreshToken) throw new Fallo('otro', r.d.error?.message);
    return { uid: r.d.localId, correo: r.d.email || dentro.email || '', renueva: r.d.refreshToken, ficha: r.d.idToken };
  }
  async function borraCuenta(uid, ficha) {
    if (sesion()?.uid !== uid) throw new Fallo('cuenta');
    let r = await pide(BASE + copia(uid), { method: 'DELETE', headers: { Authorization: 'Bearer ' + ficha } });
    if (!r.ok && r.estado !== 404) throw new Fallo('otro', 'borrar copia ' + r.estado);
    r = await pide('https://identitytoolkit.googleapis.com/v1/accounts:delete?key=' + NUBE.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: ficha }) });
    if (!r.ok) throw new Fallo('otro', r.d.error?.message);
  }

  async function permiso() {
    const s = sesion();
    if (!s) throw new Fallo('caducada');
    if (pase && pase.uid === s.uid && pase.hasta > Date.now()) return pase;
    const r = await pide('https://securetoken.googleapis.com/v1/token?key=' + NUBE.apiKey, { method: 'POST', body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: s.renueva }) });
    if (!r.ok) throw new Fallo(/TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN/.test(r.d.error?.message || '') ? 'caducada' : 'otro', r.d.error?.message);
    if (r.d.refresh_token !== s.renueva && sesion()?.uid === s.uid) guardaSesion({ ...s, renueva: r.d.refresh_token });
    return pase = { uid: s.uid, ficha: r.d.id_token, hasta: Date.now() + (r.d.expires_in - 120) * 1000 };
  }
  const BASE = 'https://firestore.googleapis.com/v1/', DOCS = `projects/${NUBE.projectId}/databases/(default)/documents`, copia = (uid) => `${DOCS}/copias/${uid}`;
  const pasa = async (datos, tubo) => new Uint8Array(await new Response(new Blob([datos]).stream().pipeThrough(tubo)).arrayBuffer());
  const aB64 = (b) => { let t = ''; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(t); };
  const deB64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));

  /* La llave: 32 bytes al azar, en la carpeta oculta de Tique en el Drive de la persona. Solo se pide al entrar. */
  async function llaveDe(drive, { uid, correo }) {
    const headers = { Authorization: 'Bearer ' + drive }, API = 'https://www.googleapis.com/';
    const mira = (r) => {
      const causa = JSON.stringify(r.d.error || '');
      if (r.estado === 403 && /SERVICE_DISABLED|accessNotConfigured/.test(causa)) throw new Fallo('apagado');   // la API de Drive no está activada en el proyecto
      if (r.estado === 401 || (r.estado === 403 && /insufficient|SCOPE/i.test(causa))) throw new Fallo('permiso');
      if (!r.ok) throw new Fallo('otro', 'drive ' + r.estado);
      return r.d;
    };
    const dueno = mira(await pide(API + 'drive/v3/about?fields=user(emailAddress)', { headers })).user?.emailAddress || '';
    if (dueno && correo && dueno.toLowerCase() !== correo.toLowerCase()) throw new Fallo('cuenta');   // eligió otra cuenta en la segunda pregunta
    const busca = async () => {      // la más antigua manda, por si dos móviles entran a la vez
      const { files = [] } = mira(await pide(API + 'drive/v3/files?' + new URLSearchParams({ spaces: 'appDataFolder', q: "name = 'tique-llave.json' and trashed = false", orderBy: 'createdTime', fields: 'files(id)' }), { headers }));
      if (!files.length) return null;
      const { llave } = mira(await pide(API + 'drive/v3/files/' + encodeURIComponent(files[0].id) + '?alt=media', { headers }));
      if (typeof llave !== 'string' || deB64(llave).length !== 32) throw new Fallo('llave');
      return llave;
    };
    const hay = await busca();
    if (hay) return hay;
    const mia = lee(K_LLAVE);        // si borró la carpeta de Drive, este móvil la repone
    const nueva = mia?.uid === uid ? mia.llave : aB64(crypto.getRandomValues(new Uint8Array(32))), corte = 'tique' + azar();
    mira(await pide(API + 'upload/drive/v3/files?uploadType=multipart&fields=id', {
      method: 'POST', headers: { ...headers, 'Content-Type': 'multipart/related; boundary=' + corte },
      body: `--${corte}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name: 'tique-llave.json', parents: ['appDataFolder'] })}\r\n--${corte}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify({ llave: nueva })}\r\n--${corte}--`
    }));
    return await busca() || nueva;
  }
  const abreLlave = () => crypto.subtle.importKey('raw', deB64(sesion().llave), 'AES-GCM', false, ['encrypt', 'decrypt']);
  const ajuste = (iv, uid) => ({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode('tique:' + uid) });
  async function cierra(texto, uid) {
    const cabe = typeof CompressionStream !== 'function' || texto.length < 2000;
    const claro = cabe ? new TextEncoder().encode(texto) : await pasa(texto, new CompressionStream('gzip'));
    const iv = crypto.getRandomValues(new Uint8Array(12)), sobre = new Uint8Array(1 + claro.length);
    sobre[0] = cabe ? 0 : 1; sobre.set(claro, 1);
    const cerrado = new Uint8Array(await crypto.subtle.encrypt(ajuste(iv, uid), await abreLlave(), sobre)), todo = new Uint8Array(12 + cerrado.length);
    todo.set(iv); todo.set(cerrado, 12);
    return aB64(todo);
  }
  async function abre(b64, uid) {
    try {
      const b = deB64(b64), sobre = new Uint8Array(await crypto.subtle.decrypt(ajuste(b.slice(0, 12), uid), await abreLlave(), b.slice(12))), dentro = sobre.slice(1);
      return new TextDecoder().decode(sobre[0] ? await pasa(dentro, new DecompressionStream('gzip')) : dentro);
    } catch { throw new Fallo('llave'); }
  }

  // Primero pregunta solo si ha cambiado algo desde «vista»: así casi nunca hay que bajar la copia entera
  async function baja(vista) {
    const p = await permiso();
    if (vista) {
      const q = await pide(BASE + copia(p.uid) + '?mask.fieldPaths=hora', { headers: { Authorization: 'Bearer ' + p.ficha } });
      if (q.ok && q.d.updateTime === vista) return { igual: true, marca: vista };
    }
    const r = await pide(BASE + copia(p.uid), { headers: { Authorization: 'Bearer ' + p.ficha } });
    if (r.estado === 404) return null;
    if (!r.ok) { if (r.estado === 401) pase = null; throw new Fallo('otro', 'leer ' + r.estado); }
    return { texto: await abre(r.d.fields?.c?.bytesValue || '', p.uid), marca: r.d.updateTime };
  }
  // Solo escribe si nadie ha tocado la copia desde que se leyó
  async function sube(texto, marca) {
    const p = await permiso();
    const r = await pide(BASE + DOCS + ':commit', {
      method: 'POST', headers: { Authorization: 'Bearer ' + p.ficha, 'Content-Type': 'application/json' },
      body: JSON.stringify({ writes: [{
        update: { name: copia(p.uid), fields: { c: { bytesValue: await cierra(texto, p.uid) }, hora: { timestampValue: new Date().toISOString() } } },
        currentDocument: marca ? { updateTime: marca } : { exists: false }
      }] })
    });
    if (r.ok) return r.d.writeResults?.[0]?.updateTime || '';
    if (r.estado === 401) pase = null;
    throw new Fallo(r.estado === 409 || r.estado === 412 || r.d.error?.status === 'FAILED_PRECONDITION' ? 'cambio' : 'otro', 'guardar ' + r.estado);
  }
  return { activa, sesion, guardaSesion, aMedias, entrar, otraCuenta, borrar, vuelta, salir, baja, sube };
})();

/* Junta lo de este dispositivo y lo de la cuenta, partiendo de lo último que tuvieron en común. */
function fusiona(base, mio, suyo) {
  const j = JSON.stringify, porId = (l) => new Map(l.map((x) => [x.id, x]));
  const lista = (b, m, y) => {
    const B = porId(b), M = porId(m), Y = porId(y), ids = (l) => j(l.map((x) => x.id));
    const orden = [...new Set(ids(m) === ids(b) ? [...Y.keys(), ...M.keys()] : [...M.keys(), ...Y.keys()])];
    return orden.map((id) => {
      const x = M.get(id), z = Y.get(id), a = B.has(id) ? j(B.get(id)) : null;
      if (x && z) return j(x) === a ? z : x;
      return j(x || z) === a ? null : x || z;      // si uno lo borró y el otro no lo tocó, se queda borrado
    }).filter(Boolean);
  };
  const r = JSON.parse(j({ cats: lista(base.cats, mio.cats, suyo.cats), movs: lista(base.movs, mio.movs, suyo.movs), fijos: lista(base.fijos, mio.fijos, suyo.fijos) }));
  const usos = [...r.movs, ...r.fijos.flatMap((f) => [...f.v, ...Object.values(f.exc).filter((x) => !x.quitado)])];
  // una categoría borrada en un sitio y usada en el otro vuelve; dos con el mismo nombre se quedan en una
  const todas = porId([...base.cats, ...suyo.cats, ...mio.cats]);
  for (const id of new Set(usos.map((u) => u.cat))) if (!r.cats.some((c) => c.id === id) && todas.has(id)) r.cats.push(JSON.parse(j(todas.get(id))));
  const vistas = [], cambia = {};
  r.cats = r.cats.filter((c) => {
    const igual = vistas.find((v) => v.ing === c.ing && v.n.localeCompare(c.n, 'es', { sensitivity: 'base' }) === 0);
    if (!igual || c.id === 'otros' || c.id === 'otrosing') { vistas.push(c); return true; }
    cambia[c.id] = igual.id; return false;
  });
  for (const u of usos) if (cambia[u.cat]) u.cat = cambia[u.cat];
  return r;
}
