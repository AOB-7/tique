'use strict';
/* Hace un .xlsx de verdad, sin librerías: una hoja de resumen por año y otra con todos los apuntes. */
function excelDeTique(apuntes, cats) {
  const x = (t) => String(t).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ud800-\udfff]/gu, '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const col = (n) => String.fromCharCode(65 + n);
  const serie = (f) => { const [a, m, d] = f.split('-').map(Number); return (Date.UTC(a, m - 1, d) - Date.UTC(1899, 11, 30)) / 864e5; };
  const de = Object.fromEntries(cats.map((c) => [c.id, c])), euros = (c) => String(c / 100);
  const suma = (l) => l.reduce((a, t) => a + t.c, 0);
  // Estilos, por su posición en cellXfs
  const E = { normal: 0, titulo: 1, cabeza: 2, mes: 3, grupo: 4, dinero: 5, total: 6, totalD: 7, fecha: 8, resta: 9, restaD: 10, texto: 11, cabezaD: 12, dinero2: 13 };
  const T = (r, v, e) => `<c r="${r}" s="${e}" t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`;
  const N = (r, v, e) => `<c r="${r}" s="${e}"><v>${v}</v></c>`;
  const F = (r, f, v, e) => `<c r="${r}" s="${e}"><f>${x(f)}</f><v>${v}</v></c>`;
  const vacia = (r, e) => `<c r="${r}" s="${e}"/>`;
  const fila = (n, celdas, alto) => `<row r="${n}"${alto ? ` ht="${alto}" customHeight="1"` : ''}>${celdas.join('')}</row>`;
  const M = [...Array(12).keys()];
  const hoja = (cols, vista, filas, extra, pagina) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><tabColor rgb="FF6A50C4"/><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0">${vista}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="18" customHeight="1"/><cols>${cols.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${filas.join('')}</sheetData>${extra}<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="${pagina}" fitToWidth="1" fitToHeight="0"/></worksheet>`;

  function resumen(ano) {
    const suyos = apuntes.filter((t) => t.fecha.slice(0, 4) === ano), filas = [], totales = {};
    filas.push(fila(1, [T('A1', 'Mis gastos de ' + ano, E.titulo)], 32));
    filas.push(fila(3, [T('A3', 'Categoría', E.cabeza), ...M.map((m) => N(col(m + 1) + 3, serie(`${ano}-${String(m + 1).padStart(2, '0')}-01`), E.mes)), T('N3', 'Total', E.cabezaD)], 24));
    let n = 4;
    for (const ing of [false, true]) {
      const grupo = suyos.filter((t) => de[t.cat].ing === ing), tipo = ing ? 'Ingreso' : 'Gasto';
      const usadas = cats.filter((c) => c.ing === ing && grupo.some((t) => t.cat === c.id)).sort((a, b) => suma(grupo.filter((t) => t.cat === b.id)) - suma(grupo.filter((t) => t.cat === a.id)));
      filas.push(fila(n, [T('A' + n, ing ? 'Ingresos' : 'Gastos', E.grupo), ...M.concat(12).map((m) => vacia(col(m + 1) + n, E.grupo))], 24)); n++;
      const desde = n;
      for (const c of usadas) {
        const suyo = grupo.filter((t) => t.cat === c.id), sinFormula = /[*?~]/.test(c.n);   // Excel los toma por comodines
        filas.push(fila(n, [T('A' + n, c.n, E.texto), ...M.map((m) => {
          const l = col(m + 1), v = euros(suma(suyo.filter((t) => +t.fecha.slice(5, 7) === m + 1)));
          return sinFormula ? N(l + n, v, E.dinero) : F(l + n, `SUMIFS(Movimientos!$E:$E,Movimientos!$B:$B,"${tipo}",Movimientos!$C:$C,"="&$A${n},Movimientos!$A:$A,">="&${l}$3,Movimientos!$A:$A,"<"&EDATE(${l}$3,1))`, v, E.dinero);
        }), F('N' + n, `SUM(B${n}:M${n})`, euros(suma(suyo)), E.dinero2)])); n++;
      }
      const suman = (l, v) => usadas.length ? F(l + n, `SUM(${l}${desde}:${l}${n - 1})`, euros(v), E.totalD) : N(l + n, 0, E.totalD);
      filas.push(fila(n, [T('A' + n, ing ? 'Total ingresos' : 'Total gastos', E.total), ...M.map((m) => suman(col(m + 1), suma(grupo.filter((t) => +t.fecha.slice(5, 7) === m + 1)))), suman('N', suma(grupo))], 22));
      totales[ing] = { n, grupo }; n += 2;
    }
    const dif = (l, m) => F(l + n, `ROUND(${l}${totales[true].n}-${l}${totales[false].n},2)`, euros([true, false].reduce((a, k) => a + (k ? 1 : -1) * suma(totales[k].grupo.filter((t) => m === null || +t.fecha.slice(5, 7) === m + 1)), 0)), E.restaD);
    filas.push(fila(n, [T('A' + n, 'Ingresos menos gastos', E.resta), ...M.map((m) => dif(col(m + 1), m)), dif('N', null)], 24));
    return hoja([25, ...M.map(() => 12.5), 14], '<pane xSplit="1" ySplit="3" topLeftCell="B4" activePane="bottomRight" state="frozen"/>', filas, '', 'landscape');
  }
  function movimientos() {
    const l = [...apuntes].sort((a, b) => a.fecha.localeCompare(b.fecha));
    const filas = [fila(1, ['Fecha', 'Tipo', 'Categoría', 'Comentario', 'Importe', 'Fijo'].map((t, i) => T(col(i) + 1, t, i === 4 ? E.cabezaD : E.cabeza)), 24)];
    l.forEach((t, i) => { const n = i + 2; filas.push(fila(n, [N('A' + n, serie(t.fecha), E.fecha), T('B' + n, de[t.cat].ing ? 'Ingreso' : 'Gasto', E.texto), T('C' + n, de[t.cat].n, E.texto), t.nota ? T('D' + n, t.nota, E.texto) : vacia('D' + n, E.texto), N('E' + n, euros(t.c), E.dinero), t.fijo ? T('F' + n, 'Sí', E.texto) : vacia('F' + n, E.texto)])); });
    return hoja([13, 11, 20, 36, 14, 8], '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>', filas, `<autoFilter ref="A1:F${l.length + 1}"/>`, 'portrait');
  }

  const anos = [...new Set(apuntes.map((t) => t.fecha.slice(0, 4)))].sort().reverse();
  const hojas = [...anos.map((a) => ['Resumen ' + a, resumen(a)]), ['Movimientos', movimientos()]];
  const fuente = (extra, color = 'FF43336B', z = 11) => `<font>${extra}<sz val="${z}"/><color rgb="${color}"/><name val="Calibri"/><family val="2"/></font>`;
  const relleno = (c) => `<fill><patternFill patternType="solid"><fgColor rgb="${c}"/><bgColor indexed="64"/></patternFill></fill>`;
  const xf = (num, f, r, b, al = '') => `<xf numFmtId="${num}" fontId="${f}" fillId="${r}" borderId="${b}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"${al}/></xf>`;
  const D = ' horizontal="right"', I = ' horizontal="left" indent="1"';
  const estilos = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="3"><numFmt numFmtId="164" formatCode="#,##0.00\\ &quot;€&quot;;\\-#,##0.00\\ &quot;€&quot;;&quot;–&quot;"/><numFmt numFmtId="165" formatCode="mmm"/><numFmt numFmtId="166" formatCode="dd/mm/yyyy"/></numFmts>
<fonts count="4">${fuente('')}${fuente('<b/>')}${fuente('<b/>', 'FFFFFFFF')}${fuente('<b/>', 'FF6A50C4', 20)}</fonts>
<fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${relleno('FF6A50C4')}${relleno('FFE6DEFB')}${relleno('FFF1ECFD')}${relleno('FFC9EFDC')}</fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFE6DEFB"/></bottom><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="14">${[xf(0, 0, 0, 0), xf(0, 3, 0, 0), xf(0, 2, 2, 0, I), xf(165, 2, 2, 0, D), xf(0, 1, 3, 0, I), xf(164, 0, 0, 1, D), xf(0, 1, 4, 0, I), xf(164, 1, 4, 0, D), xf(166, 0, 0, 1, I), xf(0, 1, 5, 0, I), xf(164, 1, 5, 0, D), xf(0, 0, 0, 1, I), xf(0, 2, 2, 0, D), xf(164, 1, 0, 1, D)].join('')}</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', cab = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', P = 'http://schemas.openxmlformats.org/package/2006/';
  return comprime([
    ['[Content_Types].xml', `${cab}<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${hojas.map((h, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${cab}<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${cab}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${R}"><sheets>${hojas.map((h, i) => `<sheet name="${h[0]}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="${hojas.length - 1}" hidden="1">Movimientos!$A$1:$F$${apuntes.length + 1}</definedName></definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${cab}<Relationships xmlns="${P}relationships">${hojas.map((h, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${hojas.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', estilos],
    ...hojas.map((h, i) => [`xl/worksheets/sheet${i + 1}.xml`, h[1]])
  ]);
}

/* Un .xlsx es un .zip: aquí se monta sin comprimir. */
function comprime(archivos) {
  const tabla = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = (b) => { let c = ~0; for (const v of b) c = tabla[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const cod = new TextEncoder(), partes = [], indice = [];
  const bloque = (campos) => { const b = new DataView(new ArrayBuffer(campos.reduce((a, c) => a + c[0], 0))); let p = 0; for (const [t, v] of campos) { t === 2 ? b.setUint16(p, v, true) : b.setUint32(p, v, true); p += t; } return new Uint8Array(b.buffer); };
  let sitio = 0;
  for (const [nombre, texto] of archivos) {
    const n = cod.encode(nombre), d = cod.encode(texto), comun = [[2, 20], [2, 2048], [2, 0], [2, 0], [2, 33], [4, crc(d)], [4, d.length], [4, d.length], [2, n.length], [2, 0]];
    const cabeza = bloque([[4, 0x04034b50], ...comun]);
    partes.push(cabeza, n, d);
    indice.push(bloque([[4, 0x02014b50], [2, 20], ...comun, [2, 0], [2, 0], [2, 0], [4, 0], [4, sitio]]), n);
    sitio += cabeza.length + n.length + d.length;
  }
  const largo = indice.reduce((a, b) => a + b.length, 0);
  const todo = [...partes, ...indice, bloque([[4, 0x06054b50], [2, 0], [2, 0], [2, archivos.length], [2, archivos.length], [4, largo], [4, sitio], [2, 0]])];
  const fin = new Uint8Array(todo.reduce((a, b) => a + b.length, 0));
  let p = 0; for (const b of todo) { fin.set(b, p); p += b.length; }
  return fin;
}
