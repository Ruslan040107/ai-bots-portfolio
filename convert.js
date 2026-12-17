import {rowsFromText,workbook} from './sheet.js';
const $ = id => document.getElementById(id);
const en = document.documentElement.lang === 'en';
const msg = (ru,eng) => en ? eng : ru;
const table = document.querySelector('.rows table');
const download = $('download');
$('pick').onclick = () => $('upload').click();
$('upload').onchange = e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (file) convert(file);
};
$('sample').onclick = () => convert();
async function convert(file) {
  $('pick').disabled = $('sample').disabled = true;
  table.replaceChildren();
  if (download.href) URL.revokeObjectURL(download.href);
  download.hidden = true;
  $('progress').textContent = msg('Читаю PDF…','Reading PDF…');
  let task;
  const limit = msg('Выберите PDF до 10 МБ и 30 страниц.','Choose a PDF up to 10 MB and 30 pages.');
  try {
    if (file?.size > 10485760) throw limit;
    const pdfjs = await import('./vendor/pdf.min.js');
    pdfjs.GlobalWorkerOptions.workerSrc = new URL('./vendor/pdf.worker.min.js',import.meta.url).href;
    const data = await (file || await fetch('./sample.pdf')).arrayBuffer();
    task = pdfjs.getDocument({data,isEvalSupported:false,useSystemFonts:true,disableFontFace:true});
    task.onPassword = () => {
      task.destroy();
      $('progress').textContent = msg('Выберите PDF без пароля.','Choose an unlocked PDF.');
    };
    const pdf = await task.promise;
    if (pdf.numPages > 30) throw limit;
    const rows = [];
    for (let n=1;n<=pdf.numPages;n++) {
      const page = await pdf.getPage(n);
      const text = await page.getTextContent();
      const pageRows = rowsFromText(text.items);
      if (!pageRows.length) throw msg('На одной из страниц нет текста. Для сканов требуется распознавание.','A page has no selectable text. Scans require OCR.');
      if (rows.length+pageRows.length>10000 || pageRows.some(r=>r.length>256)) throw msg('Слишком большая таблица. Разделите документ.','The table is too large. Split the document.');
      rows.push(...pageRows);
    }
    for (const row of rows.slice(0,10)) {
      const tr = table.insertRow();
      for (const value of row) tr.insertCell().textContent = value;
    }
    const blob = new Blob([workbook(rows)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
    download.href = URL.createObjectURL(blob);
    download.hidden = false;
    $('progress').textContent = msg('Всего строк — ','Total rows — ')+rows.length+(rows.length>10?msg('. Показаны первые 10.','. Showing the first 10.'):'');
  } catch (error) {
    if (!task?.destroyed) $('progress').textContent = typeof error === 'string' ? error : msg('Не удалось прочитать PDF. Проверьте файл или попробуйте пример.','Unable to read the PDF. Check your file or try the sample.');
  } finally {
    $('pick').disabled = $('sample').disabled = false;
    await task?.destroy();
  }
}
