import {zipSync, strToU8} from './vendor/fflate.js';

export function rowsFromText(items) {
  const lines = [];
  const parts = items.filter(t => t.str?.trim()).sort((a,b) => b.transform[5]-a.transform[5]);
  for (const t of parts) {
    const y = t.transform[5];
    if (!lines.length || Math.abs(lines.at(-1).y-y) > Math.max(2,t.height*.32)) {
      lines.push({y, cells:[]});
    }
    lines.at(-1).cells.push(t);
  }
  return lines.map(line => {
    const cells = [];
    let end = -Infinity;
    for (const t of line.cells.sort((a,b) => a.transform[4]-b.transform[4])) {
      const x = t.transform[4];
      const gap = x-end;
      if (!cells.length || gap > Math.max(4,t.height*.68)) cells.push(t.str.trim());
      else cells[cells.length-1] += (gap>1 ? ' ' : '') + t.str.trim();
      end = x+t.width;
    }
    return cells;
  });
}

// Use inline strings so untrusted PDF text can never become a spreadsheet formula.
const xml = s => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'')
  .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function workbook(rows) {
  const ns = 'http://schemas.openxmlformats.org/';
  const rel = ns+'officeDocument/2006/relationships';
  const sheet = ns+'spreadsheetml/2006/main';
  const types = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
  const link = (kind,path) => '<Relationships xmlns="'+ns+'package/2006/relationships"><Relationship Id="rId1" Type="'+rel+'/'+kind+'" Target="'+path+'"/></Relationships>';
  const content = rows.map(row=>'<row>'+row.map(value=>{
    if (/^-?(0|[1-9]\d{0,11})([.,]\d{1,2})?$/.test(value)) return '<c><v>'+value.replace(',','.')+'</v></c>';
    return '<c t="inlineStr"><is><t>'+xml(value.slice(0,32767))+'</t></is></c>';
  }).join('')+'</row>').join('');
  return zipSync({
    '[Content_Types].xml': strToU8('<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="'+types+'sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="'+types+'worksheet+xml"/></Types>'),
    '_rels/.rels':strToU8(link('officeDocument','xl/workbook.xml')),
    'xl/workbook.xml':strToU8('<workbook xmlns="'+sheet+'" xmlns:r="'+rel+'"><sheets><sheet name="Price" sheetId="1" r:id="rId1"/></sheets></workbook>'),
    'xl/_rels/workbook.xml.rels':strToU8(link('worksheet','worksheets/sheet1.xml')),
    'xl/worksheets/sheet1.xml':strToU8('<worksheet xmlns="'+sheet+'"><cols><col min="1" max="256" width="24" customWidth="1"/></cols><sheetData>'+content+'</sheetData></worksheet>')
  });
}
