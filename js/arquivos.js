/* Controle Financeiro — arquivos (sem internet, sem bibliotecas):
   - ler extrato CSV (qualquer banco) e OFX (Itaú, Inter, Nubank, Mercado Pago…)
   - gerar planilha .xlsx de verdade (zip + XML escritos aqui)
   - gerar lembretes de calendário .ics (Outlook, Google, celular) */
(function (CF) {
  'use strict';

  /* ---------- texto do arquivo: UTF-8; se falhar, Windows-1252 (CSV salvo pelo Excel) ---------- */
  function decodificar(buf) {
    try { return new TextDecoder('utf-8', { fatal: true }).decode(buf).replace(/^﻿/, ''); }
    catch (e) { return new TextDecoder('windows-1252').decode(buf); }
  }

  /* ---------- CSV ---------- */
  function parseCSV(txt) {
    txt = txt.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
    const linha1 = txt.split('\n').find(l => l.trim()) || '';
    const sep = [';', ',', '\t'].map(s => [s, (linha1.match(new RegExp(s === '\t' ? '\t' : '\\' + s, 'g')) || []).length]).sort((a, b) => b[1] - a[1])[0][0];
    const rows = []; let row = [], cel = '', q = false;
    for (let i = 0; i < txt.length; i++) {
      const ch = txt[i];
      if (q) { if (ch === '"') { if (txt[i + 1] === '"') { cel += '"'; i++; } else q = false; } else cel += ch; continue; }
      if (ch === '"') q = true; else if (ch === sep) { row.push(cel); cel = ''; } else if (ch === '\n') { row.push(cel); rows.push(row); row = []; cel = ''; } else cel += ch;
    }
    if (cel !== '' || row.length) { row.push(cel); rows.push(row); }
    return rows.filter(r => r.some(c => c.trim()));
  }
  const semAcento = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  /* data em 28/11/2026, 28/11/26, 2026-11-28 ou 20261128 → '2026-11-28' */
  function lerData(s) {
    s = String(s || '').trim(); let m;
    if ((m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/))) { let y = +m[3]; if (y < 100) y += 2000; return y + '-' + String(m[2]).padStart(2, '0') + '-' + String(m[1]).padStart(2, '0'); }
    if ((m = s.match(/^(\d{4})-?(\d{2})-?(\d{2})/))) return m[1] + '-' + m[2] + '-' + m[3];
    return null;
  }
  /* valor: "-1.234,56", "1234.56", "R$ 50,00", "(50,00)" → número (negativo = saída) */
  function lerValor(s) {
    s = String(s || '').trim(); if (!s) return null;
    let neg = /^\(.*\)$/.test(s) || /-/.test(s) || /\bD\b|déb|deb/i.test(s);
    s = s.replace(/[^\d.,]/g, '');
    if (!s) return null;
    if (s.includes(',') && s.lastIndexOf(',') > s.lastIndexOf('.')) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(/,/g, '');
    const v = parseFloat(s); if (!isFinite(v)) return null;
    return CF.fixo(neg ? -v : v);
  }
  function lerExtratoCSV(txt) {
    const rows = parseCSV(txt); if (rows.length < 2) throw new Error('O arquivo CSV está vazio.');
    // acha a linha de cabeçalho (a que tem "data")
    let hi = rows.findIndex(r => r.some(c => /^data/.test(semAcento(c)))); if (hi < 0) hi = 0;
    const h = rows[hi].map(semAcento), col = re => h.findIndex(c => re.test(c));
    const cData = col(/^data/), cDesc = col(/descri|historico|lancamento|estabelecimento|titulo|detalhe/), cVal = col(/^valor|quantia|montante|amount/);
    const cDeb = col(/debito|saida/), cCred = col(/credito|entrada/);
    if (cData < 0 || (cVal < 0 && cDeb < 0)) throw new Error('Não achei as colunas de data e valor. O CSV precisa ter cabeçalho com "Data" e "Valor".');
    const out = [];
    rows.slice(hi + 1).forEach((r, i) => {
      const data = lerData(r[cData]); if (!data) return;
      let v = cVal >= 0 ? lerValor(r[cVal]) : null;
      if (v === null && cDeb >= 0) { const d = lerValor(r[cDeb]), c = cCred >= 0 ? lerValor(r[cCred]) : null; v = d ? -Math.abs(d) : c ? Math.abs(c) : null; }
      if (v === null || v === 0) return;
      const desc = String(cDesc >= 0 ? r[cDesc] : r.filter((x, k) => k !== cData && k !== cVal).join(' ')).trim().replace(/\s+/g, ' ');
      if (/saldo/i.test(desc) && !/pag/i.test(desc)) return;   // linhas de "saldo do dia"
      out.push({ id: 'csv:' + data + ':' + v + ':' + semAcento(desc).slice(0, 40), data, desc, valor: v });
    });
    return dedup(out);
  }
  /* ---------- OFX ---------- */
  function lerOFX(txt) {
    const blocos = txt.split(/<STMTTRN>/i).slice(1), out = [];
    const tag = (b, t) => { const m = b.match(new RegExp('<' + t + '>([^<\\r\\n]*)', 'i')); return m ? m[1].trim() : ''; };
    for (const b of blocos) {
      const data = lerData(tag(b, 'DTPOSTED')), v = parseFloat(tag(b, 'TRNAMT').replace(',', '.'));
      if (!data || !isFinite(v) || !v) continue;
      const desc = (tag(b, 'MEMO') || tag(b, 'NAME') || tag(b, 'TRNTYPE')).replace(/\s+/g, ' ');
      out.push({ id: 'ofx:' + (tag(b, 'FITID') || data + ':' + v + ':' + semAcento(desc).slice(0, 40)), data, desc, valor: CF.fixo(v) });
    }
    if (!out.length) throw new Error('Não encontrei lançamentos neste OFX.');
    return dedup(out);
  }
  /* mesmo lançamento repetido no mesmo dia (ex.: 2 cafés iguais) ganha sufixo, para não sumir */
  function dedup(l) { const n = {}; return l.map(t => { n[t.id] = (n[t.id] || 0) + 1; return n[t.id] > 1 ? Object.assign({}, t, { id: t.id + '#' + n[t.id] }) : t; }); }
  function lerExtrato(nome, buf) { const txt = decodificar(buf); return /\.ofx$/i.test(nome) || /<OFX>|OFXHEADER/i.test(txt) ? lerOFX(txt) : lerExtratoCSV(txt); }
    /* conta paga em dezembro é de novembro (paga com o salário de dezembro) → competência = mês anterior ao da data */
  function compDaData(iso) { return CF.prevYm(iso.slice(0, 7)); }
  /* palavra-chave de uma descrição de extrato (para regras): tira datas, números e palavras genéricas */
  function chave(desc) {
    const lixo = /^(compra|pagamento|pag|pgto|pix|ted|doc|debito|credito|cartao|cart|elo|visa|master|enviado|recebido|transf|transferencia|boleto|de|da|do|em|para|no|na|com|sa|ltda|me|eireli|\d.*)$/;
    const p = semAcento(desc).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !lixo.test(w));
    return p.slice(0, 2).join(' ');
  }

  /* ---------- XLSX (planilha do Excel) ----------
     folhas: [{ nome, linhas: [[célula…]…], larguras?: [n…] }]; célula = número | texto | {v, b:true (negrito)} */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(arquivos) {   // método "store" (sem compressão): simples e aceito pelo Excel
    const enc = new TextEncoder(), partes = [], central = []; let off = 0;
    for (const [nome, txt] of arquivos) {
      const nb = enc.encode(nome), dados = enc.encode(txt), crc = crc32(dados);
      const lh = new DataView(new ArrayBuffer(30)); lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(8, 0, true); lh.setUint32(14, crc, true); lh.setUint32(18, dados.length, true); lh.setUint32(22, dados.length, true); lh.setUint16(26, nb.length, true);
      partes.push(new Uint8Array(lh.buffer), nb, dados);
      const ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint32(16, crc, true); ch.setUint32(20, dados.length, true); ch.setUint32(24, dados.length, true); ch.setUint16(28, nb.length, true); ch.setUint32(42, off, true);
      central.push(new Uint8Array(ch.buffer), nb); off += 30 + nb.length + dados.length;
    }
    const tamC = central.reduce((a, p) => a + p.length, 0), fim = new DataView(new ArrayBuffer(22));
    fim.setUint32(0, 0x06054b50, true); fim.setUint16(8, arquivos.length, true); fim.setUint16(10, arquivos.length, true); fim.setUint32(12, tamC, true); fim.setUint32(16, off, true);
    const tudo = [...partes, ...central, new Uint8Array(fim.buffer)], total = tudo.reduce((a, p) => a + p.length, 0), out = new Uint8Array(total); let p = 0;
    for (const x of tudo) { out.set(x, p); p += x.length; } return out;
  }
  const xesc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  const colL = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  function gerarXLSX(folhas) {
    const arq = [];
    arq.push(['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + folhas.map((f, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('') + '</Types>']);
    arq.push(['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>']);
    arq.push(['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + folhas.map((f, i) => `<sheet name="${xesc(f.nome.slice(0, 31))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('') + '</sheets></workbook>']);
    arq.push(['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + folhas.map((f, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('') + `<Relationship Id="rId${folhas.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`]);
    // estilos: 0 normal · 1 dinheiro · 2 negrito · 3 negrito dinheiro · 4 cabeçalho (negrito, fundo)
    arq.push(['xl/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;R$&quot; #,##0.00;[Red]&quot;-R$&quot; #,##0.00"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><name val="Calibri"/><family val="2"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDDE5FF"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="164" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>']);
    folhas.forEach((f, i) => {
      const cols = f.larguras ? '<cols>' + f.larguras.map((w, k) => `<col min="${k + 1}" max="${k + 1}" width="${w}" customWidth="1"/>`).join('') + '</cols>' : '';
      const linhas = f.linhas.map((r, ri) => `<row r="${ri + 1}">` + r.map((c, ci) => {
        if (c === null || c === undefined || c === '') return '';
        const ref = colL(ci) + (ri + 1), o = typeof c === 'object' ? c : { v: c }, cab = ri === 0 && f.cabecalho !== false;
        if (typeof o.v === 'number') return `<c r="${ref}" s="${o.b ? 3 : 1}"><v>${o.v}</v></c>`;
        return `<c r="${ref}" t="inlineStr" s="${cab ? 4 : o.b ? 2 : 0}"><is><t xml:space="preserve">${xesc(o.v)}</t></is></c>`;
      }).join('') + '</row>').join('');
      arq.push([`xl/worksheets/sheet${i + 1}.xml`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" xSplit="${f.congelaColuna ? 1 : 0}" topLeftCell="${f.congelaColuna ? 'B2' : 'A2'}" activePane="bottomRight" state="frozen"/></sheetView></sheetViews>${cols}<sheetData>${linhas}</sheetData></worksheet>`]);
    });
    return zip(arq);
  }

  /* ---------- ICS (lembretes de vencimento) ---------- */
  function gerarICS(eventos) {
    const dt = iso => iso.replace(/-/g, ''), agora = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    const dobra = l => l.length <= 74 ? l : l.match(/.{1,74}/g).join('\r\n ');
    const esc = s => String(s).replace(/\\/g, '\\\\').replace(/[,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Controle Financeiro CM//PT-BR', 'CALSCALE:GREGORIAN'];
    for (const e of eventos) {
      const fim = new Date(e.data + 'T12:00:00'); fim.setDate(fim.getDate() + 1);
      L.push('BEGIN:VEVENT', 'UID:' + e.uid + '@controle-financeiro', 'DTSTAMP:' + agora, 'DTSTART;VALUE=DATE:' + dt(e.data), 'DTEND;VALUE=DATE:' + dt(fim.toISOString().slice(0, 10)), dobra('SUMMARY:' + esc(e.titulo)), dobra('DESCRIPTION:' + esc(e.desc || '')),
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(e.titulo), 'TRIGGER:-PT15H', 'END:VALARM', 'END:VEVENT');
    }
    L.push('END:VCALENDAR'); return L.join('\r\n') + '\r\n';
  }

  Object.assign(CF, { decodificar, parseCSV, lerData, lerValor, lerExtratoCSV, lerOFX, lerExtrato, compDaData, chave, semAcento, gerarXLSX, gerarICS, crc32 });
})(window.CF);
