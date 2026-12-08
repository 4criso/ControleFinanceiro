/* Controle Financeiro — núcleo (sem tela): formatação, datas, digitação, validação e migração dos dados.
   Scripts clássicos (funcionam em file://). Tudo fica dentro do objeto global CF. */
window.CF = window.CF || {};
(function (CF) {
  'use strict';
  const VERSAO = 20;
  /* categorias padrão (dá para renomear e criar outras na tela Visão geral) */
  const CATS = [['moradia', 'Moradia'], ['casa', 'Contas da casa'], ['mercado', 'Mercado'], ['alimentacao', 'Comer fora'], ['saude', 'Saúde'], ['carro', 'Carro e transporte'], ['roupas', 'Roupas'], ['beleza', 'Beleza'], ['utilidades', 'Utilidades'], ['eletro', 'Eletrodomésticos'], ['tecnologia', 'Tecnologia'], ['moveis', 'Móveis e decoração'], ['reformas', 'Obras e consertos'], ['educacao', 'Educação'], ['streaming', 'Streaming'], ['assinaturas', 'Assinaturas'], ['esporte', 'Esporte'], ['lazer', 'Lazer'], ['viagens', 'Viagens'], ['pets', 'Pets'], ['filhos', 'Filhos'], ['presentes', 'Presentes'], ['doacoes', 'Igreja e doações'], ['impostos', 'Taxas e tarifas'], ['seguros', 'Seguros'], ['dividas', 'Dívidas'], ['outros', 'Outros']];
  // a ordem importa: a primeira regra que combinar decide
  const REGRAS_CAT = [
    [/drogasil|droga ?raia|pague ?menos|panvel|drog[aã]o|ultrafarma|drogaria s[aã]o paulo|onofre/i, 'saude'], [/secretaria (municipal )?d[ae] fazenda|sefaz|prefeitura|receita federal|\bipva\b|\bdetran\b/i, 'impostos'],
    [/consignado|acordo|negativad|financiamento|parcela do carro|amortiza|empr[eé]stimo|carn[eê]/i, 'dividas'],
    [/netflix|spotify|prime video|amazon prime|disney|globoplay|max\b|hbo|paramount|youtube|deezer|apple tv|crunchyroll|star\+|streaming|telecine|premiere/i, 'streaming'],
    [/geladeira|refrigerador|fog[aã]o|cooktop|forno el|micro-?ondas|m[aá]quina de lavar|lava-?lou[cç]a|lavadora|secadora|tanquinho|climatiz|ar[- ]condicionado|ventilador|liquidific|batedeira|air ?fryer|fritadeira|cafeteira|aspirador|ferro de passar|purificador|freezer|exaustor|depurador|eletrodom|panela el[eé]trica|sanduicheira|torradeira/i, 'eletro'],
    [/smartphone|aparelho (de )?celular|celular novo|iphone|galaxy|xiaomi|motorola|notebook|computador|\bpc\b|tablet|ipad|fone de ouvido|airpods|headset|carregador|mouse|teclado|monitor|impressora|smartwatch|rel[oó]gio inteligente|alexa|echo dot|kindle|smart ?tv|televis(or|[aã]o)|videogame|console|hd externo|pen ?drive|cabo usb|roteador|caixa de som|tecnologia/i, 'tecnologia'],
    [/mesa de jantar|m[oó]vel|m[oó]veis|sof[aá]|colch[aã]o|cama\b|guarda-?roupa|arm[aá]rio|mesa\b|cadeira|estante|rack\b|cortina|tapete|decora|lumin[aá]ria|travesseiro|len[cç]ol|edredom|tok ?stok|mobly|madeira ?madeira/i, 'moveis'],
    [/reforma|pedreiro|pintor|encanador|eletricista|conserto|material de constru|leroy|telhanorte|tinta\b|cimento|marido de aluguel|chaveiro|dedetiz|vidraceiro|marceneiro/i, 'reformas'],
    [/fralda|beb[eê]|creche|escola infantil|brinquedo|ber[cç]o|carrinho de beb|mamadeira|leite em p[oó]|bab[aá]\b|mesada/i, 'filhos'],
    [/shell|shellbox|ipiranga|petrobras|\bposto\b|\bbr mania|ale combust|combust[ií]vel|gasolina|\bzul\b|zona azul|estapar|estacionamento|sem parar|conectcar|veloe|ped[aá]gio/i, 'carro'],
    [/\btim\b|\bvivo\b|\bclaro\b(?! ?(net|tv))|\boi\b/i, 'casa'],
    [/picanha|churrasc|pizzaria|pizza|lanchonete|restaurante|hamburg|burger|sushi|confeit|cakes?\b|doceria|sorveteria|cafeteria|bar e|boteco|padoca/i, 'alimentacao'],
    [/sacol[aã]o|hortifruti|feira|quitanda|a[cç]ougue|atacad|assai|supermerc|mercad(o|inho)\b/i, 'mercado'],
    [/decathlon|centauro|netshoes|academia|smart ?fit|bluefit|crossfit|pilates/i, 'esporte'],
    [/avicultura|pet ?shop|petz|cobasi|ra[cç][aã]o|veterin|pet\b/i, 'pets'],
    [/anthropic|claude|chatgpt|openai|google ?one|icloud|apple\.com|microsoft|office 365|dropbox|adobe|canva|kaspersky|norton/i, 'assinaturas'],
    [/^ifd\b|ifd\*/i, 'alimentacao'],
    [/ifood|rappi|delivery|restaurante|lanche|lanchonete|pizza|hamburg|a[cç]a[ií]|sorvete|cafeteria|caf[eé] |almo[cç]o|jantar|marmita|refei[cç][aã]o/i, 'alimentacao'],
    [/academia|smart ?fit|bluefit|crossfit|futebol|nata[cç][aã]o|pilates|muscula|esporte|personal|corrida|bike|bicicleta|t[eê]nis de/i, 'esporte'],
    [/seguro (de )?vida|seguro residencial|seguro do cart|seguro celular|seguros?\b(?!.*carro)/i, 'seguros'],
    [/condom|aluguel|iptu/i, 'moradia'],
    [/luz|energia|internet|iptv|celular|telefone|[aá]gua|g[aá]s\b|sabesp|enel|\b(claro|vivo|tim|oi) ?(celular|internet|fibra|tv|fixo|m[oó]vel|controle|p[oó]s)/i, 'casa'],
    [/mercado|supermerc|padaria|a[cç]ougue|feira|hortifr|atacad|assa[ií]|carrefour|p[aã]o de a[cç]/i, 'mercado'],
    [/drogaria|farm[aá]cia|rem[eé]dio|m[eé]dic|exame|dentista|odonto|sa[uú]de|psic[oó]|terapia|[oó]culos|hospital|conv[eê]nio/i, 'saude'],
    [/ipva|seguro|manuten|licenc|combust|gasolina|etanol|posto|uber|99\b|[oô]nibus|metr[oô]|bilhete|estaciona|ped[aá]gio|sem parar|oficina|pneu|revis[aã]o|carro|moto\b|car\b/i, 'carro'],
    [/vestido|t[eê]nis|roupa|cal[cç]a|camis|sapato|bolsa|c&a|renner|riachuelo|marisa|pernambucanas|hering|zara|shein|lingerie|uniforme/i, 'roupas'],
    [/sal[aã]o|cabelo|cabeleir|manicure|unha|barbe|perfum|cosm[eé]t|maquiagem|botic[aá]rio|natura|avon|depila|est[eé]tica/i, 'beleza'],
    [/armarinho|utens[ií]lio|panela|lou[cç]a|copos?\b|talher|organizador|limpeza|vassoura|ferramenta|utilidade/i, 'utilidades'],
    [/p[oó]s-?gradua|curso|faculdade|escola|livro|mensalidade|material escolar|idioma|ingl[eê]s/i, 'educacao'],
    [/assinatura|icloud|google one|microsoft|office|chatgpt|app\b|clube/i, 'assinaturas'],
    [/viagem|passagem|hotel|pousada|airbnb|excurs/i, 'viagens'],
    [/pet|ra[cç][aã]o|veterin|banho e tosa|cachorro|gato/i, 'pets'],
    [/presente|anivers[aá]rio|festa|natal|casamento|ch[aá] de/i, 'presentes'],
    [/d[ií]zimo|igreja|oferta|doa[cç][aã]o|vaquinha/i, 'doacoes'],
    [/imposto|taxa|tarifa|anuidade|iof|juros do cart|cart[oó]rio|multa|irpf|darf/i, 'impostos'],
    [/xbox|playstation|jogo|cinema|teatro|show|ingresso|passeio|lazer|bar\b|balada|parque/i, 'lazer']];
  const sugerirCategoria = nome => { for (const [re, c] of REGRAS_CAT) if (re.test(nome)) return c; return 'outros'; };

  /* ---------- texto e números ---------- */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const BR0 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const NUM = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fixo = n => Math.round((+n || 0) * 100) / 100;           // corta resíduos de ponto flutuante
  const f = n => BRL.format(fixo(n)).replace('-R$', '−R$');
  const f0 = n => BR0.format(fixo(n)).replace('-R$', '−R$');
  const fs = n => (fixo(n) > 0 ? '+' : '') + f(n);              // com sinal: + / −
  const centavos = x => Math.round((+x || 0) * 100);

  /* ---------- meses ---------- */
  const MN = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const MNL = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const okYm = ym => /^\d{4}-(0[1-9]|1[0-2])$/.test(ym);
  const ml = ym => { const [y, m] = String(ym).split('-'); return MN[+m - 1] + '/' + y.slice(2); };
  const nomeMes = ym => MNL[+String(ym).slice(5) - 1];
  const nextYm = ym => { let [y, m] = ym.split('-').map(Number); m++; if (m > 12) { m = 1; y++ } return y + '-' + String(m).padStart(2, '0'); };
  const prevYm = ym => { let [y, m] = ym.split('-').map(Number); m--; if (m < 1) { m = 12; y-- } return y + '-' + String(m).padStart(2, '0'); };
  const entreMeses = (a, b) => { const [y1, m1] = a.split('-').map(Number), [y2, m2] = b.split('-').map(Number); return (y2 - y1) * 12 + (m2 - m1); };
  const pagoEm = (ym, dia) => String(dia || 5).padStart(2, '0') + '/' + nextYm(ym).slice(5);
  /* ---------- DIA DE RECEBIMENTO: 5º dia útil, dia fixo, último dia do mês ----------
     Pela CLT, para pagar salário o sábado conta como dia útil; domingos e feriados nacionais não. */
  function pascoa(a) { const b = a % 19, c = Math.floor(a / 100), d = a % 100, e = Math.floor(c / 4), f = c % 4, g = Math.floor((c + 8) / 25), h = Math.floor((c - g + 1) / 3), i = (19 * b + c - e - h + 15) % 30, k = Math.floor(d / 4), l = d % 4, m = (32 + 2 * f + 2 * k - i - l) % 7, n = Math.floor((b + 11 * i + 22 * m) / 451), mes = Math.floor((i + m - 7 * n + 114) / 31), dia = ((i + m - 7 * n + 114) % 31) + 1; return new Date(a, mes - 1, dia); }
  const FERIADOS_FIXOS = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'];
  function ehFeriado(dt) { const md = String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0'); if (FERIADOS_FIXOS.includes(md)) return true; const p = pascoa(dt.getFullYear()), sx = new Date(p); sx.setDate(p.getDate() - 2); return dt.getMonth() === sx.getMonth() && dt.getDate() === sx.getDate(); }
  function diaUtil(ym, n) { const [a, m] = ym.split('-').map(Number); let c = 0; for (let d = 1; d <= 31; d++) { const dt = new Date(a, m - 1, d); if (dt.getMonth() !== m - 1) break; if (dt.getDay() === 0 || ehFeriado(dt)) continue; if (++c === n) return dt; } return new Date(a, m, 0); }
  // l.receb = { tipo: 'util' | 'dia' | 'diaMesmo' | 'ultimo' | 'semana' | 'varia', n }   (ym = mês de competência)
  // semana: n = dia da semana (0 domingo … 6 sábado), cai toda semana no próprio mês · varia: sem data certa (bicos)
  const DIAS_SEM = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  function datasReceb(l, ym, diaPadrao) {
    const r = l && l.receb;
    if (r && r.tipo === 'semana') { const [a, m] = ym.split('-').map(Number), out = []; for (let d = 1; d <= 31; d++) { const dt = new Date(a, m - 1, d); if (dt.getMonth() !== m - 1) break; if (dt.getDay() === +r.n) out.push(dt); } return out; }
    if (r && r.tipo === 'varia') return [];
    return [dataReceb(l, ym, diaPadrao)];
  }
  function dataReceb(l, ym, diaPadrao) {
    const r = l && l.receb || { tipo: 'dia', n: diaPadrao || 5 }, seg = nextYm(ym), [a, m] = ym.split('-').map(Number), [a2, m2] = seg.split('-').map(Number);
    if (r.tipo === 'ultimo' || r.tipo === 'varia') return new Date(a, m, 0);
    if (r.tipo === 'semana') { for (let d = 1; d <= 7; d++) { const dt = new Date(a, m - 1, d); if (dt.getDay() === +r.n) return dt; } }
    if (r.tipo === 'util') return diaUtil(seg, Math.max(1, Math.min(22, +r.n || 5)));
    if (r.tipo === 'diaMesmo') return new Date(a, m - 1, Math.min(+r.n || 1, new Date(a, m, 0).getDate()));
    return new Date(a2, m2 - 1, Math.min(+r.n || diaPadrao || 5, new Date(a2, m2, 0).getDate()));
  }
  const textoReceb = (r, diaPadrao) => { r = r || { tipo: 'dia', n: diaPadrao || 5 }; return r.tipo === 'semana' ? 'toda ' + DIAS_SEM[+r.n] + ' (por semana)' : r.tipo === 'varia' ? 'sem data certa (varia)' : r.tipo === 'ultimo' ? 'último dia do próprio mês' : r.tipo === 'util' ? (r.n || 5) + 'º dia útil do mês seguinte' : r.tipo === 'diaMesmo' ? 'dia ' + r.n + ' do próprio mês' : 'dia ' + (r.n || diaPadrao || 5) + ' do mês seguinte'; };
  const ddmm = dt => String(dt.getDate()).padStart(2, '0') + '/' + String(dt.getMonth() + 1).padStart(2, '0');
  /* competência "ativa" = a que está sendo paga agora; a partir do dia `virada` já olhamos o mês corrente */
  function hoje(virada, agora) {
    const d = agora || new Date(), ym = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    return { ym, dia: d.getDate(), ativa: d.getDate() >= (virada || 20) ? ym : prevYm(ym) };
  }

  /* ---------- digitação ----------
     Aceita 1500 · 1.500 · 1.500,50 · 1500,5 · R$ 1.500 · 100+43 · 200-15,5 · =100+43
     "1.5" e "1.50" = decimal; "1.500" = milhar. Devolve {valor, ok, conta} */
  function lerNumero(txt) {
    let s = String(txt ?? '').replace(/R\$|\s/g, '').replace(/^=/, '');
    if (!s) return { valor: 0, ok: true, conta: false };
    const partes = s.match(/[+-]?[^+-]+/g);
    if (!partes || partes.join('') !== s) return { valor: 0, ok: false };
    let total = 0;
    for (let p of partes) {
      let sinal = 1; if (p[0] === '+') p = p.slice(1); else if (p[0] === '-') { sinal = -1; p = p.slice(1); }
      if (p.includes(',')) p = p.replace(/\./g, '').replace(',', '.');
      else if (/^\d{1,3}(\.\d{3})+$/.test(p)) p = p.replace(/\./g, '');
      if (!/^\d*\.?\d*$/.test(p) || p === '' || p === '.') return { valor: 0, ok: false };
      total += sinal * parseFloat(p);
    }
    return { valor: fixo(total), ok: isFinite(total), conta: partes.length > 1 };
  }
  const parseNum = s => { const r = lerNumero(s); return r.ok ? r.valor : 0; };
  const diaValido = d => { d = parseInt(d, 10); return d >= 1 && d <= 31 ? d : null; };
  const hojeISO = (d) => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const dataBR = iso => iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) : '';
  const uid = () => Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 7);

  /* ---------- validação (esquema) ----------
     Conserta o que dá para consertar e conta o que foi consertado. Lança erro se faltar o essencial. */
  /* limpeza de entrada: cada parte do arquivo no formato certo (o que vier estragado é descartado ou volta ao padrão, sem travar o app) */
  function saneia(st) {
    if (!st || typeof st !== 'object' || Array.isArray(st)) throw new Error('Arquivo sem dados.');
    const obj = v => !!v && typeof v === 'object' && !Array.isArray(v);
    if (!Array.isArray(st.months) || !st.months.length) throw new Error('Arquivo sem a lista de meses.');
    if (!Array.isArray(st.groups) || !st.groups.length) throw new Error('Arquivo sem os grupos de contas.');
    for (const k of ['car', 'cons', 'real', 'envelopes', 'mercado', 'ir', 'pagos', 'memoCat', 'memoExt']) if (st[k] !== undefined && !obj(st[k])) st[k] = {};
    for (const k of ['groups', 'dividas', 'pend', 'metas', 'cats', 'cenarios', 'anuais']) if (st[k] !== undefined) st[k] = Array.isArray(st[k]) ? st[k].filter(obj) : [];
    for (const k of ['arquivo', 'diario', 'regras', 'importados', 'compras', 'confBanco']) if (st[k] !== undefined) st[k] = Array.isArray(st[k]) ? st[k].filter(x => x != null) : [];
    for (const k of ['nomes', 'months']) if (st[k] !== undefined) st[k] = Array.isArray(st[k]) ? st[k].filter(x => typeof x === 'string') : [];
    for (const g of st.groups || []) {
      g.lines = Array.isArray(g.lines) ? g.lines.filter(obj) : [];
      if (g.cartao !== undefined && !obj(g.cartao)) delete g.cartao;
      for (const l of g.lines) { if (!obj(l.v)) l.v = {}; for (const k of ['rec', 'pc']) if (l[k] !== undefined && !obj(l[k])) delete l[k]; }
    }
    for (const [k, v] of Object.entries(st.real || {})) if (!obj(v) || !Array.isArray(v.pg)) delete st.real[k]; else v.pg = v.pg.filter(obj);
    return st;
  }
  function validar(st) {
    const avisos = [];
    saneia(st);
    if (!Array.isArray(st.months) || !st.months.length) throw new Error('Arquivo sem a lista de meses.');
    if (!Array.isArray(st.groups) || !st.groups.length) throw new Error('Arquivo sem os grupos de contas.');
    const num = (o, k, def, onde) => { const v = o[k]; if (v === null && def === null) return; if (typeof v !== 'number' || !isFinite(v)) { if (v !== undefined) avisos.push(onde + ': valor inválido trocado por ' + (def ?? 'vazio')); o[k] = def; } };
    const meses = [...new Set(st.months.filter(okYm))].sort();
    if (meses.length !== st.months.length) avisos.push('Meses repetidos ou inválidos foram removidos');
    st.months = meses;
    const ids = new Set();
    for (const g of st.groups) {
      if (!g.id) g.id = uid(); if (g.tipo !== 'in' && g.tipo !== 'out') g.tipo = 'out'; g.n = String(g.n || 'Grupo'); if (g.cor !== undefined && !/^#[0-9a-f]{6}$/i.test(String(g.cor))) delete g.cor;
      if (!Array.isArray(g.lines)) g.lines = [];
      for (const l of g.lines) {
        if (!l.id || ids.has(l.id)) l.id = uid(); ids.add(l.id); l.n = String(l.n ?? 'Sem nome');
        if (!l.v || typeof l.v !== 'object') l.v = {};
        for (const [ym, v] of Object.entries(l.v)) {
          if (!okYm(ym)) { delete l.v[ym]; continue; }
          if (typeof v !== 'number' || !isFinite(v)) { const n = parseNum(v); if (n) l.v[ym] = n; else delete l.v[ym]; avisos.push(l.n + ' ' + ml(ym) + ': valor inválido corrigido'); }
          else l.v[ym] = fixo(v);
        }
        l.d = diaValido(l.d);
        if (l.pc) { const p = l.pc; if (!okYm(p.ini) || !(p.n >= 1) || !(+p.valor >= 0)) { delete l.pc; avisos.push(l.n + ': parcelamento inválido removido'); } }
        if (l.ano) { const p = l.ano; if (typeof p !== 'object' || !(+p.total >= 0) || !(+p.mes >= 1 && +p.mes <= 12) || (p.ini && !okYm(p.ini)) || (p.fim && !okYm(p.fim))) { delete l.ano; avisos.push(l.n + ': conta do ano inválida removida'); } else { p.total = +p.total; p.mes = +p.mes; if (p.modo !== 'livre') p.modo = 'igual'; } }
        if (l.rec) { const p = l.rec; if (!okYm(p.ini) || ![1, 2, 3, 4, 6, 12].includes(+p.cada) || !(+p.valor >= 0) || (p.fim && !okYm(p.fim))) { delete l.rec; avisos.push(l.n + ': repetição inválida removida'); } else { p.cada = +p.cada; p.valor = fixo(p.valor); if (!p.fim) p.fim = null; } }
      }
    }
    st.car = st.car || {}; const c = st.car;
    num(c, 'saldoBase', 0, 'Carro'); if (c.diaVenc != null && !(Number.isInteger(+c.diaVenc) && +c.diaVenc >= 1 && +c.diaVenc <= 31)) delete c.diaVenc; if (c.ultima != null && !/^\d{4}-\d{2}$/.test(c.ultima)) delete c.ultima; if (c.saldoBanco !== null) num(c, 'saldoBanco', null, 'Carro'); num(c, 'taxa', 0, 'Carro'); num(c, 'parcela', 0, 'Carro');
    num(c, 'pct', 100, 'Carro'); num(c, 'vendaHoje', 0, 'Carro'); num(c, 'deprec', 0, 'Carro'); c.auto = c.auto !== false;
    c.pct = Math.max(0, Math.min(100, c.pct));
    st.cons = st.cons || { saldo: 0, taxa: 0, parcela: 0 }; num(st.cons, 'saldo', 0, 'Consignado'); num(st.cons, 'taxa', 0, 'Consignado'); num(st.cons, 'parcela', 0, 'Consignado'); { const k = st.cons; if (k.diaVenc != null && !(Number.isInteger(+k.diaVenc) && +k.diaVenc >= 1 && +k.diaVenc <= 31)) delete k.diaVenc; if (k.ultima != null && !/^\d{4}-\d{2}$/.test(k.ultima)) delete k.ultima; if (k.sist && !['price', 'sac', 'zero'].includes(k.sist)) delete k.sist; if (k.total != null && !(+k.total > 0)) delete k.total; }
    // outros empréstimos e financiamentos (lista livre) e a ordem da fila da sobra
    if (!Array.isArray(st.emps)) st.emps = [];
    st.emps = st.emps.filter(e => !!e && typeof e === 'object' && !Array.isArray(e) && typeof e.id === 'string');
    for (const e of st.emps) { if (!['fin', 'cons', 'pes', 'acp'].includes(e.tipo)) e.tipo = 'pes'; e.n = String(e.n || 'Empréstimo'); num(e, 'saldo', 0, e.n); num(e, 'taxa', 0, e.n); num(e, 'parcela', 0, e.n); if (e.valorBem != null) num(e, 'valorBem', 0, e.n); if (e.ini && !/^\d{4}-\d{2}$/.test(e.ini)) delete e.ini; if (e.diaVenc != null && !(Number.isInteger(+e.diaVenc) && +e.diaVenc >= 1 && +e.diaVenc <= 31)) delete e.diaVenc; if (e.ultima != null && !/^\d{4}-\d{2}$/.test(e.ultima)) delete e.ultima; if (e.saldoBanco != null) num(e, 'saldoBanco', 0, e.n); }
    { const ids = new Set(st.emps.map(e => e.id)); for (const g of st.groups) g.lines = g.lines.filter(l => l.car !== 'emp' || ids.has(l.emp)); }
    if (st.pausa != null) { if (typeof st.pausa !== 'object' || Array.isArray(st.pausa)) delete st.pausa; else for (const k in st.pausa) { const v = st.pausa[k]; if (!(v === true || (typeof v === 'string' && /^\d{4}-\d{2}$/.test(v)))) delete st.pausa[k]; } }
    if (st.ordemDiv != null && !Array.isArray(st.ordemDiv)) delete st.ordemDiv; else if (st.ordemDiv) st.ordemDiv = st.ordemDiv.filter(x => typeof x === 'string');
    num(st, 'saldoInicial', 0, 'Dinheiro em conta'); num(st, 'reserva', 0, 'Reserva'); num(st, 'diaPgto', 5, 'Dia do pagamento'); num(st, 'virada', 20, 'Virada do mês');
    if (!Array.isArray(st.dividas)) st.dividas = [];
    for (const d of st.dividas) { if (!d.id) d.id = uid(); num(d, 'devido', 0, d.n); num(d, 'oferta', 0, d.n); if (!['aberta', 'negociando', 'quitada'].includes(d.st)) d.st = 'aberta'; d.n = String(d.n || 'Dívida'); d.obs = String(d.obs || ''); }
    if (!Array.isArray(st.metas)) st.metas = []; for (const m of st.metas) { if (!m.id) m.id = uid(); num(m, 'alvo', 0, m.n); }
    if (!Array.isArray(st.pend)) st.pend = []; st.pend = st.pend.filter(p => p && typeof p.t === 'string');
    if (!st.real || typeof st.real !== 'object') st.real = {};
    for (const [k, r] of Object.entries(st.real)) {
      const [ym, id] = k.split('|');
      if (!okYm(ym) || !id || !r || !Array.isArray(r.pg)) { delete st.real[k]; continue; }
      r.pg = r.pg.filter(p => p && (p.v === null || (typeof p.v === 'number' && isFinite(p.v) && p.v >= 0))).map(p => Object.assign({ v: p.v === null ? null : fixo(p.v), d: typeof p.d === 'string' ? p.d : null }, typeof p.imp === 'string' ? { imp: p.imp.slice(0, 200) } : {}));   // imp = etiqueta do extrato importado
      r.fim = !!r.fim; if (!r.pg.length) delete st.real[k];
    }
    delete st.pagos;
    if (!Array.isArray(st.arquivo)) st.arquivo = [];
    if (!Array.isArray(st.cats) || !st.cats.length) st.cats = CATS.map(([id, n]) => ({ id, n }));
    const catIds = new Set(st.cats.map(c => c.id));
    for (const g of st.groups) {
      if (g.cartao) { const c = g.cartao; ['fech', 'venc'].forEach(k => { c[k] = diaValido(c[k]); }); if (c.final !== undefined && !/^\d{4}$/.test(String(c.final))) delete c.final; if (c.cancelado && !/^\d{4}-\d{2}-\d{2}$/.test(c.cancelado)) delete c.cancelado; c.limite = typeof c.limite === 'number' && isFinite(c.limite) && c.limite >= 0 ? fixo(c.limite) : null; c.dono = String(c.dono || ''); if (c.previa != null && !(c.previa && typeof c.previa === 'object' && !Array.isArray(c.previa) && /^\d{4}-\d{2}$/.test(c.previa.ym) && typeof c.previa.v === 'number' && isFinite(c.previa.v) && c.previa.v >= 0)) delete c.previa; }
      for (const l of g.lines) { if (g.tipo === 'out' && (!l.cat || !catIds.has(l.cat))) l.cat = l.car ? 'dividas' : 'outros'; if (l.pc && l.pc.compra && !/^\d{4}-\d{2}-\d{2}$/.test(l.pc.compra)) delete l.pc.compra; }
    }
    if (!Array.isArray(st.cenarios)) st.cenarios = [];
    st.cenarios = st.cenarios.filter(c => c && typeof c === 'object').slice(0, 3); for (const c of st.cenarios) { if (!c.id) c.id = uid(); c.n = String(c.n || 'Cenário'); if (!Array.isArray(c.mudancas)) c.mudancas = []; }
    if (!st.envelopes || typeof st.envelopes !== 'object') st.envelopes = {};
    for (const [k, l] of Object.entries(st.envelopes)) { if (!Array.isArray(l)) { delete st.envelopes[k]; continue; } st.envelopes[k] = l.filter(x => x && typeof x.v === 'number' && isFinite(x.v)).map(x => ({ v: fixo(x.v), d: typeof x.d === 'string' ? x.d : null, obs: String(x.obs || '') })); }
    for (const g of st.groups || []) for (const l of g.lines || []) if (l.receb) { if (!['util', 'dia', 'diaMesmo', 'ultimo', 'semana', 'varia'].includes(l.receb.tipo)) delete l.receb; else if (l.receb.tipo === 'semana') l.receb.n = Math.max(0, Math.min(6, parseInt(l.receb.n, 10) || 5)); else l.receb.n = Math.max(1, Math.min(31, parseInt(l.receb.n, 10) || 5)); }
    if (!Array.isArray(st.anuais)) { st.anuais = []; const av = (st.groups || []).find(g => g.id === 'avos'); if (av) for (const l of av.lines) { let ult = null; for (const k of Object.keys(l.v || {}).sort()) if (+l.v[k]) ult = k; st.anuais.push({ id: uid(), n: l.n, cat: 'carro', mes: ult ? +nextYm(ult).slice(5) : null, ultimo: 0, reaj: 5, linha: l.id }); } }
    st.anuais = st.anuais.filter(x => x && typeof x === 'object'); for (const x of st.anuais) { if (!x.id) x.id = uid(); x.n = String(x.n || 'Conta do ano'); x.mes = +x.mes >= 1 && +x.mes <= 12 ? +x.mes : null; x.ultimo = typeof x.ultimo === 'number' && isFinite(x.ultimo) ? x.ultimo : 0; x.reaj = typeof x.reaj === 'number' && isFinite(x.reaj) ? x.reaj : 0; if (x.linha && typeof x.linha !== 'string') x.linha = null; }
    if (!st.mercado || typeof st.mercado !== 'object' || !Array.isArray(st.mercado.itens)) st.mercado = { itens: [], va: 0 };
    st.mercado.url = typeof st.mercado.url === 'string' && /^https:\/\//.test(st.mercado.url) ? st.mercado.url : '';
    st.mercado.va = typeof st.mercado.va === 'number' && isFinite(st.mercado.va) ? st.mercado.va : 0;
    st.mercado.itens = st.mercado.itens.filter(x => x && typeof x === 'object').map(x => ({ id: x.id || uid(), n: String(x.n || 'Item'), setor: String(x.setor || 'outros'), emoji: String(x.emoji || '🛒'), un: String(x.un || 'un'), qtd: typeof x.qtd === 'number' && x.qtd > 0 ? x.qtd : 0, preco: typeof x.preco === 'number' && x.preco > 0 ? x.preco : 0, ok: !!x.ok, ...(x.gramas ? { gramas: 1 } : {}), ...(typeof x.foto === 'string' && x.foto.startsWith('data:image/') ? { foto: x.foto } : {}) }));
    for (const x of st.mercado.itens) if (x.un === 'kg' && /^(queijo|presunto|salame|mortadela|peito de peru)/i.test(x.n.normalize('NFD').replace(/[\u0300-\u036f]/g, '')) && !x.gramas) { x.un = 'g'; x.qtd = x.qtd ? Math.round(x.qtd * 1000) : 0; x.gramas = 1; }
    if (!st.ir || typeof st.ir !== 'object') st.ir = { docs: {} }; if (!st.ir.docs || typeof st.ir.docs !== 'object') st.ir.docs = {};
    if (!Array.isArray(st.compras)) st.compras = []; for (const c of st.compras) { if (!c.id) c.id = uid(); c.n = String(c.n || 'Compra'); ['preco', 'guardado', 'aporte', 'rend', 'valoriza', 'entrada', 'juros', 'prazo', 'aluguel'].forEach(k => { c[k] = typeof c[k] === 'number' && isFinite(c[k]) ? c[k] : 0; }); if (c.sistema !== 'sac') c.sistema = 'price'; }
    if (!Array.isArray(st.nomes)) st.nomes = []; st.nomes = st.nomes.map(n => String(n || '').trim()).filter(Boolean).slice(0, 6);
    if (!Array.isArray(st.regras)) st.regras = []; st.regras = st.regras.filter(r => r && typeof r.txt === 'string' && r.txt.trim() && r.linha).map(r => ({ id: r.id || uid(), txt: r.txt.trim().toLowerCase(), linha: String(r.linha) }));
    if (!Array.isArray(st.importados)) st.importados = []; st.importados = st.importados.filter(x => typeof x === 'string').slice(-5000);
    if (!Array.isArray(st.confBanco)) st.confBanco = []; st.confBanco = st.confBanco.filter(c => c && typeof c.banco === 'number' && isFinite(c.banco) && typeof c.esperado === 'number' && isFinite(c.esperado) && typeof c.d === 'string').map(c => ({ d: c.d.slice(0, 10), ym: String(c.ym || ''), banco: c.banco, esperado: c.esperado, acao: String(c.acao || '') })).slice(-36);
    if (!Array.isArray(st.diario)) st.diario = []; st.diario = st.diario.filter(d => d && typeof d.t === 'string').slice(-300);
    return { st, avisos };
  }

  /* ---------- migração de versões ---------- */
  /* cartões em ordem: 1º compras parceladas, 2º recorrentes (assinaturas, contas fixas), 3º à vista — sem mudar a ordem dentro de cada grupo */
  function tipoNoCartao(l, months) {
    if (l.pc) return 0;
    if (l.rec) return 1;
    const M = months || [], vs = M.map(m => +((l.v || {})[m]) || 0), com = vs.filter(v => v > 0.005);
    return M.length && com.length >= Math.max(2, Math.ceil(M.length * 0.75)) ? 1 : 2;
  }
  function ordenarCartao(g, months) {
    if (!g || !g.cartao || !Array.isArray(g.lines)) return;
    const auto = g.lines.filter(l => l.car), resto = g.lines.filter(l => !l.car).map((l, i) => ({ l, i, t: tipoNoCartao(l, months) }));
    resto.sort((a, b) => a.t - b.t || a.i - b.i); g.lines = resto.map(x => x.l).concat(auto);
  }
  function migrar(st) {
    saneia(st);
    const antes = (typeof st.ver === 'number' && st.ver >= 1) ? st.ver : 1;
    if (!st.pagos) st.pagos = {}; if (!st.pend) st.pend = []; if (!st.dividas) st.dividas = [];
    if (antes < 2) {
      const c = st.car || (st.car = {}); c.auto = true; if (c.pct == null) c.pct = 100; st.diaPgto = st.diaPgto || 5;
      for (const g of st.groups) { for (const l of g.lines) if (l.car) l.v = {}; if (c.aplicado) g.lines = g.lines.filter(l => !['venda_carro', 'uso_carro', 'uber'].includes(l.id)); }
      ['aplicado', 'custoCarro', 'uber', 'horizonte', 'mesVenda'].forEach(k => delete c[k]); st.pend = st.pend.filter(p => !/cenário de venda/i.test(p.t));
    }
    if (antes < 3) {
      const c = st.car; st.reservaPrimeiro = +c.reservaMin > 0; delete c.reservaMin;
      if (!st.cons) st.cons = { saldo: 0, taxa: 0, parcela: 0 };
      const div = st.groups.find(g => g.id === 'div') || st.groups.find(g => g.tipo === 'out');
      for (const g of st.groups) g.lines = g.lines.filter(l => !String(l.id).startsWith('ac_'));
      const dg = div.lines.find(l => l.id === 'digio'); if (dg) { dg.car = 'cons'; dg.v = {}; dg.n = 'Consignado'; dg.d = null } else div.lines.unshift({ id: 'digio', n: 'Consignado', v: {}, d: null, car: 'cons' });
      if (!div.lines.find(l => l.car === 'neg')) div.lines.push({ id: 'neg', n: 'Acordos negativados', v: {}, d: null, car: 'neg' });
      const ord = [];
      st.dividas.sort((a, b) => { const ia = ord.indexOf(a.n.toLowerCase()), ib = ord.indexOf(b.n.toLowerCase()); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
      if (!st.metas) st.metas = [{ id: uid(), n: 'Viagem', alvo: 10000 }, { id: uid(), n: 'Investimento', alvo: 20000 }];
      
    }
    if (antes < 4) {
      /* v4: "parc" antigo (só impedia a cópia ao incluir mês) vira naoRepetir; valores ficam como estão */
      for (const g of st.groups) for (const l of g.lines) { if (l.parc) { l.naoRepetir = true; delete l.parc; } }
      st.virada = st.virada || 20; st.arquivo = st.arquivo || [];
    }
    if (antes < 5) {
      /* v5: "pago" (só marcado) vira registro de pagamento: valor = o previsto (v:null), conta encerrada */
      st.real = st.real || {};
      for (const k of Object.keys(st.pagos || {})) if (st.pagos[k]) st.real[k] = { pg: [{ v: null, d: null }], fim: true };
      delete st.pagos;
    }
    if (antes < 6) {
      /* v6: cartões (os dois grupos de cartão viram cartões, com fechamento/vencimento/limite em branco) e categorias */
      for (const g of st.groups) if (/cart[aã]o/i.test(g.n) && g.tipo === 'out' && !g.cartao) g.cartao = { fech: null, venc: null, limite: null, dono: (g.n.split('—')[1] || '').trim() };
      st.cats = CATS.map(([id, n]) => ({ id, n }));
      for (const g of st.groups) if (g.tipo === 'out') for (const l of g.lines) if (!l.cat) l.cat = l.car ? 'dividas' : (g.id === 'avos' ? 'carro' : sugerirCategoria(l.n));
      if (!st.pend.some(p => /fechamento/i.test(p.t))) st.pend.push({ t: 'Informar fechamento, vencimento e limite de cada cartão (tela Cartões)', ok: false });
    }
    if (antes < 7) {
      /* v7: simulador com 2 cenários de exemplo e diário de decisões */
      const M = st.months, m2 = M[Math.min(2, M.length - 1)];
      st.cenarios = st.cenarios || [
        { id: uid(), n: 'Exemplo: vender o carro já', mudancas: [{ tipo: 'venda', valor: 78500, de: m2, uber: 300 }] },
        { id: uid(), n: 'Exemplo: reserva antes das dívidas', mudancas: [{ tipo: 'regra', pct: 100, reserva: true }] }
      ];
      st.diario = st.diario || [];
    }
    if (antes < 8) { st.regras = st.regras || []; st.importados = st.importados || []; }
    if (antes < 10) { st.envelopes = st.envelopes || {}; st.compras = st.compras || []; }
    if (antes < 9) {
      /* v9: nomes da família (título do app) e dono de cada cartão */
      const donos = st.groups.filter(g => g.cartao).map(g => (g.cartao.dono || (g.n.split('—')[1] || '')).trim()).filter(Boolean);
      st.nomes = st.nomes && st.nomes.length ? st.nomes : [...new Set(donos)];
      st.groups.forEach(g => { if (g.cartao && !g.cartao.dono) g.cartao.dono = (g.n.split('—')[1] || '').trim(); });
    }
    if (antes < 13) {
      /* v13: mais categorias (streaming, comer fora, esporte, beleza, pets…). Contas em "Outros" — ou streaming que estava em
         "Assinaturas", e restaurante/delivery que estava em "Lazer" — passam para a categoria nova. O que a pessoa escolheu à mão fica. */
      st.cats = Array.isArray(st.cats) ? st.cats : [];
      for (const [id, n] of CATS) { const c = st.cats.find(x => x.id === id); if (!c) st.cats.push({ id, n }); else if (['casa', 'saude', 'roupas', 'assinaturas', 'lazer'].includes(id) && c.n === { casa: 'Contas da casa', saude: 'Saúde', roupas: 'Roupas', assinaturas: 'Assinaturas', lazer: 'Lazer' }[id]) c.n = n; }
      const ordem = CATS.map(c => c[0]); st.cats.sort((a, b) => (ordem.indexOf(a.id) + 1 || 99) - (ordem.indexOf(b.id) + 1 || 99));
      for (const g of st.groups || []) if (g.tipo === 'out') for (const l of g.lines) {
        if (l.car) continue; const nova = sugerirCategoria(l.n);
        if (!l.cat || l.cat === 'outros' || (l.cat === 'assinaturas' && nova === 'streaming') || (l.cat === 'lazer' && nova === 'alimentacao')) if (nova !== 'outros') l.cat = nova;
      }
    }
    if (antes < 14) {
      /* v14: nomes de categoria curtos (cabem numa linha). Só troca os que ainda estão com o nome longo padrão. */
      const LONGO = {casa: 'Contas da casa (luz, água, internet)', streaming: 'Streaming (filmes, séries, música)', alimentacao: 'Comer fora e delivery', roupas: 'Roupas e calçados', utilidades: 'Casa e utilidades', assinaturas: 'Assinaturas e apps', esporte: 'Esporte e academia', lazer: 'Lazer e passeios', pets: 'Animais de estimação', presentes: 'Presentes e festas', doacoes: 'Igreja e doações', impostos: 'Impostos, taxas e tarifas', saude: 'Saúde e farmácia', beleza: 'Beleza e cuidados'};
      for (const c of st.cats || []) if (LONGO[c.id] && c.n === LONGO[c.id]) c.n = (CATS.find(x => x[0] === c.id) || [, c.n])[1];
    }
    /* v15/v16 (VA/VR dentro da tabela) foram aposentadas na v20: o VA/VR fica só na aba Mercado */
    if (antes < 17) {
      /* v17: categorias novas (Eletrodomésticos, Tecnologia, Móveis e decoração, Obras e consertos, Filhos).
         Só mudam de categoria as contas que estavam em "Outros" ou "Utilidades" e cujo nome combina com uma nova. */
      st.cats = Array.isArray(st.cats) ? st.cats : []; const NOVAS = ['eletro', 'tecnologia', 'moveis', 'reformas', 'filhos'];
      for (const [id, n] of CATS) if (NOVAS.includes(id) && !st.cats.some(x => x.id === id)) { const k = CATS.findIndex(c => c[0] === id), ant = CATS.slice(0, k).map(c => c[0]).reverse().find(a => st.cats.some(x => x.id === a)), i = ant ? st.cats.findIndex(x => x.id === ant) + 1 : st.cats.length; st.cats.splice(i, 0, { id, n }); }
      for (const g of st.groups || []) if (g.tipo === 'out') for (const l of g.lines || []) { if (l.car) continue; const nova = sugerirCategoria(l.n); if ((l.cat === 'outros' || l.cat === 'utilidades' || !l.cat) && NOVAS.includes(nova)) l.cat = nova; }
    }
    if (antes < 18 && Array.isArray(st.months) && st.months.length > 2) {
      /* v18: nos cartões, parcelas que vieram da planilha como valores soltos (mesmo valor por alguns meses seguidos, terminando antes do fim)
         viram parcelamento de verdade: entram no "comprometido" do cartão e a importação da fatura reconhece. */
      const M = st.months;
      for (const g of st.groups || []) if (g.cartao) for (const l of g.lines || []) {
        if (l.pc || l.rec || l.car || l.imp || /diferen[cç]a/i.test(l.n || '')) continue;
        const vs = M.map(m => +((l.v || {})[m]) || 0), com = vs.map((v, i) => v > 0.005 ? i : -1).filter(i => i >= 0);
        if (com.length < 2) continue;
        const a = com[0], b = com[com.length - 1], v0 = vs[a];
        if (b - a + 1 !== com.length || b >= M.length - 1) continue;                 // seguido e terminando antes do último mês
        if (!com.every(i => Math.abs(vs[i] - v0) <= 0.011)) continue;                 // mesmo valor
        if (Object.keys(l.v).some(m => !M.includes(m) && +l.v[m] > 0.005)) continue;  // tem valor fora da tabela: deixa como está
        l.pc = { n: com.length, ini: M[a], valor: fixo(v0), daPlanilha: true }; l.v = {};
      }
    }
    if (antes < 19) for (const g of st.groups || []) ordenarCartao(g, st.months);   // v19: cartões em ordem (parceladas, recorrentes, à vista)
    if (antes < 20) {
      /* v20: VA/VR sai da tabela (Receitas/Despesas) e fica só na aba Mercado ("Saldo do VA/VR").
         Sai: receita de VA/VR e a despesa "… (VA/VR)" criada pelo app. Conta de vocês só marcada "paga com o vale" fica (perde só a marca).
         O saldo que sobrava no cartão do VA até o mês atual vai para o Mercado, se lá ainda não houver saldo digitado. */
      const RX_IN = /^\s*(VA|VR|VA\/VR|vale[- ](alimenta|refei))/i, RX_OUT = /\((VA|VR|VA\/VR)\)/i;
      const ins = [], outs = []; for (const g of st.groups || []) for (const l of g.lines || []) { if (g.tipo === 'in' && (l.va || RX_IN.test(l.n || ''))) ins.push(l); if (g.tipo === 'out' && (l.pagaVa || RX_OUT.test(l.n || ''))) outs.push(l); }
      if (ins.length || outs.length) {
        const vl = (l, ym) => typeof CF.valorLinha === 'function' ? (+CF.valorLinha(l, ym) || 0) : 0, d = new Date(), ymHoje = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), ativa = d.getDate() >= (st.virada || 20) ? ymHoje : prevYm(ymHoje);
        let carry = 0; for (const ym of (st.months || []).filter(m => m <= ativa)) { const disp = carry + ins.reduce((a, l) => a + vl(l, ym), 0), gasto = outs.reduce((a, l) => a + vl(l, ym), 0); carry = Math.max(0, disp - gasto); }
        const saiu = [], marca = [];
        for (const g of st.groups || []) g.lines = (g.lines || []).filter(l => {
          if (g.tipo === 'in' && ins.includes(l)) { saiu.push(l.n); return false; }
          if (g.tipo === 'out' && outs.includes(l)) { if (RX_OUT.test(l.n || '')) { saiu.push(l.n); return false; } delete l.pagaVa; marca.push(l.n); }
          return true;
        });
        st.mercado = st.mercado && typeof st.mercado === 'object' ? st.mercado : { itens: [], va: 0 };
        const saldo = fixo(carry); let foiSaldo = false; if (saldo > 0.005 && !(+st.mercado.va > 0.005)) { st.mercado.va = saldo; foiSaldo = true; }
        st.avisoVA = { saiu, marca, saldo: foiSaldo ? saldo : 0 };
      }
    }
    for (const g of st.groups || []) for (const l of g.lines || []) { delete l.va; delete l.pagaVa; }
    st.ver = VERSAO;
    return validar(st).st;
  }

  Object.assign(CF, { ordenarCartao, tipoNoCartao, dataReceb, datasReceb, DIAS_SEM, textoReceb, diaUtil, ehFeriado, ddmm, VERSAO, esc, f, f0, fs, fixo, centavos, NUM, MN, MNL, ml, nomeMes, okYm, nextYm, prevYm, entreMeses, pagoEm, hoje, hojeISO, dataBR, lerNumero, CATS, sugerirCategoria, parseNum, diaValido, uid, validar, migrar });
})(window.CF);
