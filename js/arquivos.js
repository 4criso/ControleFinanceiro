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
    let hi = rows.findIndex(r => r.some(c => /^(data|date|dt\b)/.test(semAcento(c).trim()))); if (hi < 0) hi = 0;   // Nubank: date,title,amount
    const h = rows[hi].map(semAcento), col = re => h.findIndex(c => re.test(c));
    const cData = col(/^\s*(data|date|dt\b)/), cDesc = col(/descri|historico|lancamento|estabelecimento|titulo|title|detalhe|memo|loja/), cVal = col(/^\s*(valor|quantia|montante|amount|vlr)/);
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
  /* ---------- FATURA DO CARTÃO (OFX ou CSV): compras, parcelas, pagamento e estornos ---------- */
  /* prefixos de maquininha/intermediário que não fazem parte do nome da loja */
  const PREFIXOS = /^(ifd|ifood|mp|mercadopago|pg|pag|pags|pagseguro|ebw|ebn|dl|dm|pp|ppro|paypal|sumup|stone|ec|zp|zig|smp|htm|sq|ame|picpay|pic|iz|ton|cielo|getnet|bc|mlp|amz|apl)\s*\*\s*/i;
  /* nome curto da loja, para caber na coluna Item: tira códigos com número, siglas de empresa e pedaços cortados no fim */
  const SOBRA = /^(ltda|me|epp|eireli|sa|s\/a|as|cia|com|comercio|comercial|servicos|serv|industria|ind|distribuidora|dist|filial|loja|lj|br|bra|brasil|de|da|do|das|dos|e|lo|ct|sp|rj)$/i;
  /* cidade grudada no fim (fatura do Itaú e outros): "PADARIA PAOSAO PAUL", "LOJA MODASAO PAULOBRA", "FLORICULTURACAMPINASBRA" */
  const CIDADE = /\s*(?:s[aã]o[ -]?pa(?:u(?:l(?:o)?)?)?|s[aã]o[ -]?p|s[aã]o-\w{1,3}|s[aã]o|rio de j(?:an(?:eiro)?)?|rio de|osasco|osasc|barueri|carapicuiba|guarulhos|campinas|santo andre|sto andre|s[aã]o bernardo|diadema|cotia|jundiai|taboao|itapevi|mogi)\s*(?:bra?|br)?\s*$/i;
  function encurtar(n) {
    let r = String(n || '').replace(/\s+/g, ' ').trim();
    // códigos com número: "1269SA", "138S", "2IWLBTSAO", "006" saem inteiros; número no meio de palavras separa ("SILVA1SAO" → "SILVA SAO")
    r = r.split(' ').map(w => /\d/.test(w) ? (/^\p{L}{3,}\d+\p{L}+$/u.test(w) ? w.replace(/\d+/g, ' ') : '') : w).join(' ').replace(/\s+/g, ' ').trim();
    for (let k = 0; k < 6; k++) {
      const antes = r, p = r.split(' ');
      while (p.length > 1 && (SOBRA.test(p[p.length - 1].replace(/[.,]/g, '')) || p[p.length - 1].replace(/[^\p{L}]/gu, '').length <= 1)) p.pop();
      r = p.join(' ');
      const semC = r.replace(CIDADE, '').trim(); if (semC.replace(/[^\p{L}]/gu, '').length >= 3) r = semC;
      if (r === antes) break;
    }
    if (/[a-z][A-Z]/.test(r)) r = r.replace(/([a-z])([A-Z])/g, '$1 $2');                       // "PadariaBomPao" → "Padaria Bom Pao"
    const p2 = r.split(' '); while (p2.length > 1 && SOBRA.test(p2[p2.length - 1])) p2.pop(); r = p2.join(' ');
    if (r.length > 26) { r = r.slice(0, 26); const k = r.lastIndexOf(' '); if (k > 12) r = r.slice(0, k); }
    return r.trim();
  }
  const GENERICO = /^(compra|compras)(\s+(parcelada|a vista|à vista|nacional|internacional|no cr[eé]dito))?(\s+(sem|com)\s+juros)?\s*$/i;
  function partesDaCompra(desc) {
    let n = String(desc || '').replace(/\s+/g, ' ').trim(), k = 0, tot = 0, m;
    // parcela: "Loja - Parcela 2/10", "LOJA PARC 02/10", "Loja 2 de 10", "LOJA 02/10"
    if ((m = n.match(/[\s-]*\bparc(?:ela)?\.?\s*(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})\b.*$/i)) || (m = n.match(/\s*\(\s*(\d{1,2})\s*\/\s*(\d{1,2})\s*\).*$/)) || (m = n.match(/\s+-?\s*(\d{1,2})\s*de\s*(\d{1,2})\s*$/i)) || (m = n.match(/\s+(0\d|1\d|2[0-4])\/(0[2-9]|1\d|2[0-4])\s*$/))) {
      const a = +m[1], b = +m[2]; if (b >= 2 && b <= 48 && a >= 1 && a <= b) {
        k = a; tot = b; const antes = n.slice(0, m.index).trim(), depois = m[0].replace(/^[\s-]*(parc(?:ela)?\.?\s*\d{1,2}\s*(?:\/|de)\s*\d{1,2}|\(\s*\d{1,2}\s*\/\s*\d{1,2}\s*\))/i, '').replace(/^[\s-]+/, '').trim();
        n = !GENERICO.test(antes) ? antes : depois || antes;   // "Compra Parcelada sem Juros Parc.2/5 C&A - LOJA" → a loja vem depois
      }
    }
    n = n.replace(/^compras?\s+(parcelada|[aà] vista|nacional|internacional)(\s+(sem|com)\s+juros)?\s+(?=\S)/i, '');   // "Compra Parcelada sem Juros LOJA" → "LOJA"
    n = n.replace(/^[•·*]{2,}\s*\d{4}\s+/, '');   // Nubank: "•••• 1234 Loja" (final do cartão antes do nome)
    const pre = (n.match(PREFIXOS) || [''])[0].replace(/[\s*]/g, '').toLowerCase();
    n = n.replace(PREFIXOS, '').replace(/\s*-\s*nupay\s*$/i, '').replace(/\*/g, ' ').replace(/\s+-\s*$/, '').replace(/\s+/g, ' ').trim();
    if (n === n.toUpperCase() && /[A-Z]/.test(n)) n = n.toLowerCase().replace(/(^|[\s.-])(\p{L})/gu, (x, a, b) => a + b.toUpperCase());
    n = encurtar(n.replace(/\.com(\.br)?\b/ig, ''));
    if (n === n.toUpperCase() && /[A-Z]/.test(n)) n = n.toLowerCase().replace(/(^|[\s.-])(\p{L})/gu, (x, a, b) => a + b.toUpperCase());
    n = n.replace(/\b(\p{L})&(\p{L})\b/gu, (x, a, b) => (a + '&' + b).toUpperCase());   // "C&a" → "C&A"
    if (pre === 'ifd' || pre === 'ifood') n = 'iFood — ' + n;
    if (/^mercado ?livre\b/i.test(n)) { const r = n.replace(/^mercado ?livre\s*/i, '').trim(); n = 'Mercado Livre' + (r && !/^mercado ?l/i.test(r) ? ' — ' + r : ''); }
    return { nome: n || String(desc || '').trim(), k, tot, pre };
  }
  function lerFatura(nome, buf) {
    const txt = decodificar(buf), ehOfx = /\.ofx$/i.test(nome) || /<OFX>|OFXHEADER/i.test(txt);
    let lista, ini = null, fim = null, banco = '', total = null, fechOk = false;
    if (ehOfx) {
      const tg = t => { const m = txt.match(new RegExp('<' + t + '>([^<\\r\\n]*)', 'i')); return m ? m[1].trim() : ''; };
      if (/^9{6,}$/.test(tg('ACCTID'))) throw new Error('Este OFX foi feito por um site de conversão, não pelo banco, e pode vir incompleto. Use o PDF original da fatura (o app lê direto) ou o OFX baixado do aplicativo do banco.');
      ini = lerData(tg('DTSTART')); fim = lerData(tg('DTEND')); banco = tg('ORG');
      const bal = parseFloat((tg('BALAMT') || '').replace(',', '.')); if (isFinite(bal) && Math.abs(bal) > 0.005) total = CF.fixo(Math.abs(bal));   // 0,00 = arquivo sem o total
      lista = lerOFX(txt).map(t => Object.assign({}, t, { valor: CF.fixo(-t.valor) }));   // no OFX do cartão, compra vem negativa
      // o fim do período é o dia do fechamento quando o OFX é de cartão (Nubank: DTEND); se for só a data da última compra, não serve
      const ultima = lista.map(t => t.data).sort().pop();
      fechOk = !!fim && /<CCSTMTRS>/i.test(txt) && fim !== ultima;
    } else {
      lista = lerExtratoCSV(txt);
      const pos = lista.filter(t => t.valor > 0).length;                       // no CSV (ex.: Nubank) a compra costuma vir positiva
      if (pos < lista.length / 2) lista = lista.map(t => Object.assign({}, t, { valor: CF.fixo(-t.valor) }));
      const ds = lista.map(t => t.data).sort(); ini = ds[0] || null; fim = ds[ds.length - 1] || null;
    }
    const ok = (a, m, d) => +m >= 1 && +m <= 12 && +d >= 1 && +d <= 31 ? a + '-' + m + '-' + d : null;
    let mArq = String(nome).match(/(?:^|[^\d])(20\d\d)[-_.](\d\d)[-_.](\d\d)(?:[^\d]|$)/), dataArq = mArq ? ok(mArq[1], mArq[2], mArq[3]) : null;
    if (!dataArq && (mArq = String(nome).match(/(?:^|[^\d])(\d\d)[-_.](\d\d)[-_.](20\d\d)(?:[^\d]|$)/))) dataArq = ok(mArq[3], mArq[2], mArq[1]);
    const trans = lista.map(t => {
      const p = partesDaCompra(t.desc), d = semAcento(t.desc);
      const tipo = t.valor > 0 ? 'compra' : /pagamento|pgto|pag fatura|recebido/.test(d) ? 'pagamento' : 'estorno';
      return Object.assign({}, t, p, { tipo, valor: CF.fixo(Math.abs(t.valor)) });
    });
    if (!trans.some(t => t.tipo === 'compra')) throw new Error('Não encontrei compras neste arquivo. Ele é mesmo a fatura do cartão?');
    return { trans, ini, fim, banco, total, dataArq, ofx: ehOfx, fechOk };
  }
  /* ---------- FATURA EM PDF (lida aqui mesmo, sem internet: pdf.js da Mozilla embutido) ---------- */
  let pdfjs = null;
  function carregarScript(src) { return new Promise((ok, er) => { const el = document.createElement('script'); el.src = src; el.onload = ok; el.onerror = () => er(new Error('Não consegui carregar o leitor de PDF.')); document.head.appendChild(el); }); }
  async function leitorPdf() {
    if (pdfjs) return pdfjs;
    if (!window.CF_PDFJS) await carregarScript('js/pdfjs-embutido.js');
    const url = t => URL.createObjectURL(new Blob([t], { type: 'text/javascript' }));
    let lib, wk;
    try { lib = await import(url(window.CF_PDFJS.lib)); wk = url(window.CF_PDFJS.worker); globalThis.pdfjsWorker = await import(wk); }
    catch (e) { throw new Error('Este navegador não conseguiu abrir o leitor de PDF (pode estar desatualizado). Atualize o navegador ou use o arquivo OFX/CSV do banco.'); }
    lib.GlobalWorkerOptions.workerSrc = wk;   // roda na própria página (funciona aberto do arquivo, sem servidor)
    return (pdfjs = lib);
  }
  /* linhas do PDF: cada pedaço de texto com sua posição; agrupa pela altura (y) e ordena da esquerda para a direita */
  async function linhasDoPdf(buf) {
    const lib = await leitorPdf(), linhas = [];
    let doc; try { doc = await lib.getDocument({ data: buf, isEvalSupported: false }).promise; }
    catch (e) { if (e && (e.name === 'PasswordException' || /password/i.test(e.message))) throw new Error('Este PDF está protegido por senha. Abra o PDF, use Imprimir → Salvar como PDF (o novo arquivo fica sem senha) e importe esse. Ou use o arquivo OFX/CSV do banco.'); throw new Error('Este PDF não abriu (arquivo danificado?). Tente baixar de novo, ou use o arquivo OFX/CSV do banco.'); }
    for (let p = 1; p <= doc.numPages; p++) {
      const tc = await (await doc.getPage(p)).getTextContent(), its = tc.items.filter(i => i.str && i.str.trim()).map(i => ({ s: i.str.replace(/[\u2212\u2013]/g, '-').replace(/\s+/g, ' ').trim(), x: i.transform[4], y: i.transform[5], w: i.width || 0, p }));
      its.sort((a, b) => b.y - a.y || a.x - b.x);
      for (const it of its) { const l = linhas.find(r => r.p === p && Math.abs(r.y - it.y) <= 2.5); if (l) l.its.push(it); else linhas.push({ p, y: it.y, its: [it] }); }
    }
    linhas.forEach(l => l.its.sort((a, b) => a.x - b.x));
    return linhas.sort((a, b) => a.p - b.p || b.y - a.y);
  }
  const MESES_ABR = { jan: 1, fev: 2, mar: 3, abr: 4, mai: 5, jun: 6, jul: 7, ago: 8, set: 9, out: 10, nov: 11, dez: 12 };
  const DINHEIRO = /^-?\s*(R\$\s*)?-?\s*\d{1,3}(\.\d{3})*,\d{2}\s?-?$/;
  /* categoria que o próprio banco escreve embaixo da compra (Itaú: "restaurante SAO PAULO") → categoria do app */
  const CAT_BANCO = { restaurante: 'alimentacao', restaurantes: 'alimentacao', supermercado: 'mercado', supermercados: 'mercado', 'saude': 'saude', 'vestuario': 'roupas', eletronicos: 'tecnologia', casa: 'utilidades', transporte: 'carro', 'educacao': 'educacao', lazer: 'lazer', turismo: 'viagens', viagem: 'viagens', 'hospedagem': 'viagens', farmacia: 'saude', 'drogaria': 'saude', 'combustivel': 'carro', 'beleza': 'beleza', pet: 'pets', 'esporte': 'esporte' };
  async function lerFaturaPDF(nome, buf) {
    const L = await linhasDoPdf(buf), tudo = L.map(l => l.its.map(i => i.s).join(' ')).join('\n'), ts = semAcento(tudo);
    if (!tudo.replace(/\s/g, '')) throw new Error('Este PDF não tem texto (parece uma foto ou digitalização). Use o PDF original do banco ou o arquivo OFX/CSV.');
    if (/saldo inicial|saldo final do per[ií]odo|total de entradas|extrato (da conta|gerado)/i.test(tudo) && !/total (desta|da) fatura|vencimento/i.test(tudo)) throw new Error('Este PDF é o extrato da conta corrente, não a fatura do cartão. A importação do extrato da conta é a próxima etapa do app.');
    if (!/fatura|cartao|cart[aã]o de cr[eé]dito|lancamentos|lançamentos/i.test(tudo)) throw new Error('Este PDF não parece ser uma fatura de cartão. Se for, tente o arquivo OFX ou CSV do banco.');
    const dmy = t => { let m = String(t).match(/(\d{2})\/(\d{2})\/(\d{4})/); if (m) return m[3] + '-' + m[2] + '-' + m[1];
      m = String(t).match(/(\d{2}) (jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)\w*\.? (\d{4})/i); return m ? m[3] + '-' + String(MESES_ABR[m[2].toLowerCase()]).padStart(2, '0') + '-' + m[1] : null; };
    const DT = '(\\d{2}\\/\\d{2}\\/\\d{4}|\\d{2} (?:jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)\\w*\\.? \\d{4})', rx = t => new RegExp(t.replace('@', DT), 'i');
    const achar = re => { const m = tudo.match(re); return m ? m[1] : null; };
    // rótulo com o valor embaixo (Bradesco/C&A/Mercado Pago: "Total da fatura" e, na linha de baixo, "R$ 123,45")
    const sob = (reRot, reVal) => { for (const l of L) for (const it of l.its) if (reRot.test(it.s)) {
        const lado = l.its.find(z => z.x > it.x && reVal.test(z.s)); if (lado && lado.x - (it.x + it.w) < 60) return lado.s;
        const c = L.filter(m => m.p === l.p && m.y < l.y && l.y - m.y <= 62).flatMap(m => m.its).filter(z => reVal.test(z.s) && z.x > it.x - 30 && z.x < it.x + 60);
        if (c.length) return c.sort((a, b) => b.y - a.y)[0].s; } return null; };
    const R_DIN = /^R[S$]?\s*\d{1,3}(\.\d{3})*,\d{2}$/, R_DATA = /^\d{2}\/\d{2}\/\d{4}$/;
    const venc = dmy(achar(rx('Vencimento:?\\s*@')) || sob(/^(vencimento|vence em|data de vencimento):?$/i, R_DATA) || achar(/vencimento em:?\s*(\d{2}\/\d{2}\/\d{4})/i) || achar(/Data de vencimento\D{0,40}(\d{2}\/\d{2}\/\d{4})/i) || '');
    const emis = dmy(achar(rx('Emiss[aã]o(?: e envio)?:?\\s*@')) || achar(/Fechamento da fatura:?\s*(\d{2}\/\d{2}\/\d{4})/i) || achar(/(?:^|[^o] )Fechamento:?\s*(\d{2}\/\d{2}\/\d{4})/i) || achar(/Emitida em:?\s*(\d{2}\/\d{2}\/\d{4})/i) || '');
    const num = t => t ? lerValor(String(t).replace(/R[S$]\s*/, '')) : null;
    // total: junta todos os candidatos (o "Total a pagar" também aparece nas simulações de parcelamento) e, no fim, fica com o que confere
    const cands = [];
    [/Total desta fatura\s*(?:R\$)?\s*([\d.]+,\d{2})/gi, /O total da sua fatura [eé]:?\s*R\$\s*([\d.]+,\d{2})/gi, /fatura de \p{L}+,?\s*no valor de\s*R\$\s*([\d.]+,\d{2})/giu, /(^|\n|[^r] )Total a pagar:?\s*R\$?\s*([\d.]+,\d{2})/gi].forEach(re => { for (const m of tudo.matchAll(re)) cands.push(num(m[m.length - 1])); });
    const tSob = sob(/^(total a pagar|total da fatura|valor total|total desta fatura):?$/i, R_DIN); if (tSob) cands.push(num(tSob));
    const encargos = num(achar(/Total de encargos em R\$\s*([\d.]+,\d{2})/i) || achar(/Encargos \(Financiamento[^)]*\)\s*([\d.]+,\d{2})/i));
    const final = achar(/Cart[aã]o\s*\d{4}[.\s]?X{4}[.\s]?X{4}[.\s]?(\d{4})/i) || achar(/final\s*(\d{4})/i) || achar(/(?:^|[\s.\[])[*•]{4,}[.\s]?(\d{4})(?!\d)/);   // "1234.56**.****.7890", "[************1234]"
    const banco = /c&a pay|cea pay/i.test(tudo) ? 'C&A Pay' : /amazon (mastercard|visa|card|platinum)/i.test(tudo) ? 'Amazon (Bradescard)' : (/ita[uú]/i.test(tudo) ? 'Itaú' : /nu pagamentos|nubank/i.test(tudo) ? 'Nubank' : /bradesco/i.test(tudo) ? 'Bradesco' : /mercado ?pago/i.test(tudo) ? 'Mercado Pago' : /santander/i.test(tudo) ? 'Santander' : /\binter\b/i.test(tudo) ? 'Inter' : /c6 bank/i.test(tudo) ? 'C6' : 'Cartão') + (/luiza|magalu/i.test(tudo) ? ' Luiza' : '');
    const anoRef = venc ? +venc.slice(0, 4) : new Date().getFullYear(), vRef = venc || (anoRef + '-12-31');
    const dataDe = (d, m) => { let a = anoRef, iso = a + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0'); if (iso > vRef) iso = (a - 1) + iso.slice(4); return iso; };
    // trechos que NÃO são lançamentos desta fatura: "Compras parceladas - próximas faturas" (até o total delas) e limites/simulações
    const pular = []; L.forEach((l, k) => l.its.forEach(i => { if (/pr[oó]ximas faturas/i.test(i.s) && !/total/i.test(i.s)) { const fim = L.findIndex((m, j) => j > k && m.p === l.p && m.its.some(z => /total para pr[oó]ximas|demais faturas/i.test(z.s))); pular.push({ p: l.p, y1: l.y + 1, y2: fim >= 0 ? L[fim].y - 1 : -1e9, x1: i.x - 40, x2: i.x + 420 }); } }));
    const pulado = (l, it) => pular.some(z => z.p === l.p && l.y <= z.y1 && l.y >= z.y2 && it.x >= z.x1 && it.x <= z.x2);
    const trans = [];
    L.forEach((l, k) => {
      const its = l.its;
      for (let a = 0; a < its.length; a++) {
        const d3 = its[a].s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/), d1 = its[a].s.match(/^(\d{2})\/(\d{2})$/) || (d3 && Math.abs(+d3[3] - anoRef) <= 1 ? d3 : null), d2 = its[a].s.match(/^(\d{2}) ?(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)\.?$/i);
        if (!d1 && !d2) continue;
        let b = a + 1, desc = []; while (b < its.length && !DINHEIRO.test(its[b].s) && b - a <= 6 && !(/^\d{2}\/\d{2}$/.test(its[b].s) && !(its[b + 1] && DINHEIRO.test(its[b + 1].s)))) { desc.push(its[b].s); b++; }   // "03/05" logo antes do valor é a parcela, não outra data
        if (b >= its.length || !DINHEIRO.test(its[b].s) || !desc.length || !/\p{L}/u.test(desc.join(''))) continue;
        if (pulado(l, its[a])) { a = b; continue; }
        const dia = +(d1 ? d1[1] : d2[1]), mes = d1 ? +d1[2] : MESES_ABR[d2[2].toLowerCase()];
        if (!(mes >= 1 && mes <= 12 && dia >= 1 && dia <= 31)) continue;
        const sv = its[b].s, neg = /-/.test(sv), v = lerValor(sv.replace(/[R$\s-]/g, '')), dsc = desc.join(' ').replace(/\s+/g, ' ').trim();
        // categoria do banco: linha logo abaixo, alinhada com o nome da loja, começando em minúscula ("restaurante SAO PAULO")
        let catBanco = ''; const xDesc = its[a + 1].x, abaixo = L[k + 1] && L[k + 1].p === l.p && l.y - L[k + 1].y < 16 ? L[k + 1].its.find(z => Math.abs(z.x - xDesc) < 6 && /^\p{Ll}/u.test(z.s)) : null;
        if (abaixo) catBanco = CAT_BANCO[semAcento(abaixo.s.split(' ')[0])] || '';
        trans.push({ id: 'pdf' + trans.length, data: d1 && d1[3] ? d1[3] + '-' + d1[2] + '-' + d1[1] : dataDe(dia, mes), desc: dsc, valor: neg ? -v : v, catBanco });
        a = b;
      }
    });
    if (encargos && encargos > 0.005) trans.push({ id: 'pdf-enc', data: emis || vRef, desc: 'Encargos da fatura (IOF/juros)', valor: encargos, catBanco: 'impostos' });
    const lista = trans.map(t => {
      const p = partesDaCompra(t.desc), d = semAcento(t.desc);
      const pg = /^(pagamento|pagto|pgto)\b|pagamento (recebido|efetuado|da fatura)|pag fatura/.test(d);
      const tipo = pg ? 'pagamento' : t.valor > 0 ? 'compra' : 'estorno';
      return Object.assign({}, t, p, { tipo, valor: CF.fixo(Math.abs(t.valor)) });
    });
    if (!lista.some(t => t.tipo === 'compra')) throw new Error(L.length ? 'Não encontrei compras neste PDF. Se ele é mesmo a fatura do cartão, tente o arquivo OFX ou CSV do banco.' : 'Este PDF não tem texto (parece uma foto ou digitalização). Use o PDF original do banco ou o arquivo OFX/CSV.');
    const soma = CF.fixo(lista.reduce((x, t) => x + (t.tipo === 'compra' ? t.valor : t.tipo === 'estorno' ? -t.valor : 0), 0));
    const total = cands.find(v => v !== null && Math.abs(v - soma) < 0.05) ?? cands.find(v => v !== null) ?? null;
    // dia do fechamento escrito na fatura (o desta fatura; senão o "próximo fechamento", que cai no mesmo dia)
    const fAt = dmy(achar(rx('Fechamento da fatura:?\\s*@')) || achar(rx('(?:^|\\n|\\| )Fechamento:?\\s*@')) || (/ita[uú]|nubank|nu pagamentos/i.test(banco) ? achar(rx('Emiss[aã]o(?: e envio)?:?\\s*@')) : null) || sob(/^fechamento( da fatura)?:?$/i, R_DATA) || '');
    const fPx = dmy(achar(rx('Pr[oó]ximo fechamento:?\\s*@')) || achar(rx('Fechamento da pr[oó]xima fatura:?\\s*@')) || achar(rx('fechamento da sua pr[oó]xima fatura [eé] dia\\s*@')) || achar(rx('Previs[aã]o pr[oó]x\\.? ?Fechamento:?\\s*@')) || '');
    const fechDia = fAt && fPx ? Math.max(+fAt.slice(8), +fPx.slice(8)) : fAt ? +fAt.slice(8) : fPx ? +fPx.slice(8) : null;   // Itaú: 30/11 e 31/12 → 31 (= último dia do mês)
    const ds = lista.map(t => t.data).sort();
    return { fechDia, fechData: fAt || null, trans: lista, ini: ds[0] || null, fim: emis || ds[ds.length - 1] || null, banco, total, dataArq: venc, ofx: false, pdf: true, final };
  }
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

  /* ---------- EXTRATO DA CONTA CORRENTE (PDF do Nubank/Itaú, OFX, CSV) ----------
     cada movimento: { id, data, valor (+ entrada / − saída), desc (texto do banco), tipo (o que o banco diz: Pix, boleto…), nome (de quem/para quem) } */
  const TIPOS_MOV = /^(transfer[eê]ncia (?:enviada|recebida)(?: pelo pix)?|pagamento de boleto efetuado|pagamento de fatura|compra no d[eé]bito|d[eé]bito em conta|valor adicionado na conta por cart[aã]o de cr[eé]dito|pix transf|pix qrs|pix|ted|doc|rscss|dep din(?: bco24h| atm(?: n\.)?)?|saque din(?: atm(?: biome)?)?|saque|rend pago aplic aut mais|fatura paga|pagto|pagamento|tarifa)\b[\s.-]*/i;
  function partesDoMov(desc) {
    let d = String(desc || '').replace(/\s+/g, ' ').trim(), tipo = '', m = d.match(TIPOS_MOV);
    if (/pix no cr[eé]dito/i.test(d) && /adicionad/i.test(d)) return { tipo: 'pix no crédito', nome: 'Pix no Crédito' };   // dinheiro que entra do cartão para um Pix: vai para a fatura
    if (m) { tipo = m[1]; d = d.slice(m[0].length); }
    // "LOJA X - 12.345.678/0001-90 - BANCO Y Agência…" / "FULANO DE TAL - •••.123.456-•• - BANCO Z…" → só o nome
    let nome = d.split(/\s+-\s+|\s+•{2,}|\s+\d{2}\.\d{3}\.\d{3}\/|\s+(?:ag[eê]ncia|conta|cpf|cnpj)\b/i)[0].replace(/\(transfer[eê]ncia enviada\)/i, '').trim();
    nome = nome.replace(/(\d{2}\/\d{2}|\d{4})$/, '').replace(/\s+\d{6,}$/, '').trim();   // Itaú: "Fulano08/10", "LOJA ATACADO1611", "BCO24H 123456789"
    if (/^dep din/i.test(tipo)) nome = 'Depósito em dinheiro'; else if (/^saque/i.test(tipo)) nome = 'Saque em dinheiro'; else if (/^rend/i.test(tipo)) nome = 'Rendimento da conta';
    else if (/^pagamento de fatura$/i.test(tipo) && !nome) nome = 'Pagamento de fatura';
    else if (/^ted\b/i.test(tipo)) nome = nome.replace(/^\d{3}\.\d{4}\.?/, '');   // "TED 237.0889.EMPRESA X"
    if (nome && nome === nome.toUpperCase() && /\p{Lu}{3}/u.test(nome)) nome = nome.toLowerCase().replace(/(^|[\s(/-])(\p{L})/gu, (x, a, b) => a + b.toUpperCase()).replace(/\b(De|Da|Do|Das|Dos|E)\b/g, w => w.toLowerCase()).replace(/\b(Ltda|S\.a\.?|Sa)$/i, m => m.toUpperCase());
    return { tipo: tipo.toLowerCase(), nome: nome || d || desc };
  }
  function ehExtratoTexto(t) { return /saldo inicial|saldo final do per[ií]odo|total de (entradas|sa[ií]das)|extrato conta corrente|saldo anterior|movimenta[cç][oõ]es/i.test(t) && !/total (desta|da) fatura|limite de cr[eé]dito|pagamento m[ií]nimo/i.test(t); }
  async function lerExtratoPDF(nome, buf) {
    const L = await linhasDoPdf(buf), tudo = L.map(l => l.its.map(i => i.s).join(' ')).join('\n');
    if (!tudo.replace(/\s/g, '')) throw new Error('Este PDF não tem texto (parece uma foto). Use o PDF original do banco ou o arquivo OFX/CSV.');
    const banco = /nu pagamentos|nubank|nu financeira/i.test(tudo) ? 'Nubank' : /ita[uú]/i.test(tudo) ? 'Itaú' : /bradesco/i.test(tudo) ? 'Bradesco' : /santander/i.test(tudo) ? 'Santander' : /caixa/i.test(tudo) ? 'Caixa' : /banco do brasil/i.test(tudo) ? 'Banco do Brasil' : /\binter\b/i.test(tudo) ? 'Inter' : /mercado ?pago/i.test(tudo) ? 'Mercado Pago' : '';
    const titular = (L[0] && L.slice(0, 4).flatMap(l => l.its).map(i => i.s).find(s => /^[A-ZÀ-Úa-zà-ú]+( [A-ZÀ-Úa-zà-ú]+){1,6}$/.test(s) && !/extrato|lan[cç]amentos|conta|saldo/i.test(s))) || '';
    const mov = []; let data = null, sinal = -1, ultimo = null, check = null;
    const DIN = /^[+-]?\s*(R\$\s*)?[+-]?\s*\d{1,3}(\.\d{3})*,\d{2}$/;
    const NUM_MES = { jan: 1, fev: 2, mar: 3, abr: 4, mai: 5, jun: 6, jul: 7, ago: 8, set: 9, out: 10, nov: 11, dez: 12 };
    const iso = (d, m, a) => a + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    if (/saldo inicial|total de entradas/i.test(tudo) && banco === 'Nubank' || /^\d{2} [A-Z]{3} \d{4}$/m.test(L.map(l => l.its[0] && l.its[0].s).join('\n'))) {
      // Nubank: "02 NOV 2026 | Total de entradas | + 8,98", depois um movimento por linha (o nome pode continuar nas linhas de baixo)
      const tEnt = (tudo.match(/Total de entradas\s*\+?\s*([\d.]+,\d{2})/) || [])[1], tSai = (tudo.match(/Total de sa[ií]das\s*-?\s*([\d.]+,\d{2})/) || [])[1];
      let dentro = false;
      for (const l of L) {
        const its = l.its, t0 = its[0] ? its[0].s : '';
        if (/^Movimenta[cç][oõ]es$/i.test(t0)) { dentro = true; continue; }
        if (!dentro) continue;
        if (/^(Tem alguma d[uú]vida|O saldo l[ií]quido|Extrato gerado|Caso a solu|metropolitanas|dispon[ií]veis em|N[aã]o nos respons|Asseguramos|Nu Financeira|Nu Pagamentos|CNPJ|Investimento|Pagamento$)/i.test(t0) || its.some(i => /^\d+ de \d+$/.test(i.s))) { ultimo = null; continue; }
        const md = t0.match(/^(\d{2}) ([A-Za-z]{3}) (\d{4})$/);
        if (md && NUM_MES[md[2].toLowerCase()]) { data = iso(+md[1], NUM_MES[md[2].toLowerCase()], +md[3]); its.shift(); ultimo = null; }
        const tx = its.map(i => i.s).join(' ');
        if (/Total de entradas/i.test(tx)) { sinal = 1; ultimo = null; continue; }
        if (/Total de sa[ií]das/i.test(tx)) { sinal = -1; ultimo = null; continue; }
        const vi = its.findIndex(i => DIN.test(i.s) && i.x > 400);
        if (vi >= 0 && data) {
          const valor = CF.fixo(sinal * Math.abs(lerValor(its[vi].s)));
          const desc = its.filter((_, k) => k !== vi).map(i => i.s).join(' - ');
          ultimo = { data, valor, desc }; mov.push(ultimo); continue;
        }
        if (ultimo && its.length && its[0].x > 115 && its[0].x < 320) ultimo.desc += ' ' + its.map(i => i.s).join(' ');
      }
      if (tEnt || tSai) { const e = mov.filter(m => m.valor > 0).reduce((a, m) => a + m.valor, 0), s = mov.filter(m => m.valor < 0).reduce((a, m) => a - m.valor, 0);
        check = Math.abs(e - lerValor(tEnt || '0')) < 0.05 && Math.abs(s - lerValor(tSai || '0')) < 0.05; }
    } else {
      // Itaú e parecidos: "05/10/2026 | PIX TRANSF FRANCIS04/10 | 374,02 | saldo"
      let saldoIni = null, saldoFim = null;
      for (const l of L) {
        const its = l.its, md = its[0] && its[0].s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/); if (!md) continue;
        const vals = its.filter(i => DIN.test(i.s)), desc = its.slice(1).filter(i => !DIN.test(i.s)).map(i => i.s).join(' ');
        if (!vals.length || !desc) continue;
        if (/saldo anterior/i.test(desc)) { saldoIni = lerValor(vals[vals.length - 1].s); continue; }
        if (/^saldo|saldo (total|do dia|dispon)/i.test(desc)) { saldoFim = lerValor(vals[vals.length - 1].s); continue; }
        mov.push({ data: iso(+md[1], +md[2], +md[3]), valor: CF.fixo(lerValor(vals[0].s)), desc });
      }
      if (saldoIni !== null && saldoFim !== null) check = Math.abs(saldoIni + mov.reduce((a, m) => a + m.valor, 0) - saldoFim) < 0.05;
    }
    if (!mov.length) throw new Error('Não encontrei movimentos neste extrato. Tente o arquivo OFX ou CSV do banco.');
    return fecharExtrato(mov, { banco, titular, check, pdf: true });
  }
  function fecharExtrato(mov, extra) {
    const n = {};
    const lista = mov.map(m => { const p = partesDoMov(m.desc), base = 'ext:' + m.data + '|' + m.valor.toFixed(2) + '|' + CF.chave(p.nome).slice(0, 30); n[base] = (n[base] || 0) + 1;
      return Object.assign({}, m, p, { id: base + (n[base] > 1 ? '#' + n[base] : '') }); }).sort((a, b) => a.data < b.data ? -1 : a.data > b.data ? 1 : 0);
    const ds = lista.map(m => m.data);
    return Object.assign({ mov: lista, ini: ds[0], fim: ds[ds.length - 1] }, extra);
  }
  /* fatura do cartão ou extrato da conta? (um botão só serve os dois) */
  async function qualArquivo(nome, buf) {
    const pdf = /\.pdf$/i.test(nome) || (buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46);
    if (pdf) { const L = await linhasDoPdf(buf.slice(0)), t = L.map(l => l.its.map(i => i.s).join(' ')).join('\n'); return { pdf: true, tipo: ehExtratoTexto(t) ? 'extrato' : 'fatura' }; }
    const txt = decodificar(buf);
    if (/<OFX>|OFXHEADER/i.test(txt)) return { pdf: false, tipo: /<CCSTMTRS>|<CCACCTFROM>/i.test(txt) ? 'fatura' : /^9{6,}$/.test((txt.match(/<ACCTID>([^<\r\n]*)/i) || [])[1] || '') ? 'fatura' : 'extrato' };
    const h = semAcento(txt.split(/\r?\n/).slice(0, 5).join(' '));
    return { pdf: false, tipo: /identificador/.test(h) || /extrato|conta.?corrente|^nu_\d/i.test(nome) ? 'extrato' : 'fatura' };
  }
  async function lerExtratoConta(nome, buf) {
    if (/\.pdf$/i.test(nome) || (buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46)) return lerExtratoPDF(nome, buf);
    const txt = decodificar(buf);
    if (/<OFX>|OFXHEADER/i.test(txt)) {
      const tg = t => (txt.match(new RegExp('<' + t + '>([^<\\r\\n]*)', 'i')) || [])[1] || '';
      const org = tg('ORG'), banco = /nu pagamentos/i.test(org) ? 'Nubank' : /ita/i.test(org) ? 'Itaú' : org.replace(/\s+s\.?\/?a\.?$/i, '');
      const mov = lerOFX(txt).map(t => ({ data: t.data, valor: t.valor, desc: t.desc.replace(/\s+-\s+/, ' - ') }));
      const bal = parseFloat((tg('BALAMT') || '').replace(',', '.'));
      return fecharExtrato(mov, { banco, titular: '', check: null, saldo: isFinite(bal) ? bal : null });
    }
    const mov = lerExtratoCSV(txt).map(t => ({ data: t.data, valor: t.valor, desc: t.desc }));
    return fecharExtrato(mov, { banco: /^nu_/i.test(nome) ? 'Nubank' : '', titular: '', check: null });
  }
  Object.assign(CF, { lerExtratoConta, qualArquivo, partesDoMov, ehExtratoTexto });
  Object.assign(CF, { lerFaturaPDF, leitorPdf, linhasDoPdf, lerFatura, partesDaCompra, decodificar, parseCSV, lerData, lerValor, lerExtratoCSV, lerOFX, lerExtrato, compDaData, chave, semAcento, gerarXLSX, gerarICS, crc32 });
})(window.CF);
