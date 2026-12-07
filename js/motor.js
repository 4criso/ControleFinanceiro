/* Controle Financeiro — motor de cálculo (não conhece a tela; é o que o testes.html confere).
   Tudo em CENTAVOS inteiros por dentro; devolve reais com 2 casas.
   Fila da sobra: 1) carro  2) consignado  3) negativados (ordem da lista)  — depois metas. */
(function (CF) {
  'use strict';
  const C = CF.centavos, R$ = c => c / 100;
  const AUTO = ['parcela', 'amort', 'cons', 'neg', 'emp'];
  /* Empréstimos e financiamentos: o financiamento principal (st.car), o consignado (st.cons) e quantos mais vocês tiverem (st.emps).
     tipos de st.emps: fin (financiamento), cons (consignado), pes (pessoal / cartão / cheque especial), acp (acordo parcelado de negativado).
     Ordem da sobra: st.ordemDiv (ids; 'car' e 'cons' são os dois fixos); sem ordem salva, maior juros primeiro. */
  const TIPOS_EMP = { fin: 'Financiamento', cons: 'Consignado', pes: 'Empréstimo pessoal / cartão / cheque especial', acp: 'Acordo parcelado (negativado)' };
  function empsAtivos(st) {
    const L = [];
    if (st.car && st.car.tem !== false && (+(st.car.saldoBanco || st.car.saldoBase) > 0 || +st.car.parcela > 0)) L.push({ id: 'car', n: st.car.nome || 'Financiamento', tipo: 'fin', taxa: +st.car.taxa || 0, fixo: true });
    if (st.cons && st.cons.tem !== false && (+st.cons.saldo > 0 || +st.cons.parcela > 0)) L.push({ id: 'cons', n: st.cons.nome || 'Consignado', tipo: 'cons', taxa: +st.cons.taxa || 0, fixo: true });
    for (const e of st.emps || []) L.push({ id: e.id, n: e.n, tipo: e.tipo, taxa: +e.taxa || 0, e });
    return L;
  }
  /* dívida pausada num mês: st.pausa = { id: true (até mudar) | 'AAAA-MM' (volta nesse mês) } */
  function pausada(st, id, ym) { const p = st.pausa && st.pausa[id]; return !!p && (p === true || ym < p); }
  /* fila completa da sobra: os empréstimos na ordem e os negativados ('neg') no lugar escolhido (padrão: por último) */
  function ordemFila(st) {
    const ids = ordemEmps(st).map(x => x.id); if (!(st.dividas || []).some(d => d.st !== 'quitada' && !d.prio)) return ids;
    const o = st.ordemDiv || [], k = o.indexOf('neg'); if (k < 0) return ids.concat('neg');
    const antes = o.slice(0, k).filter(id => ids.includes(id)), i = antes.length ? ids.indexOf(antes[antes.length - 1]) + 1 : 0;
    return ids.slice(0, i).concat('neg', ids.slice(i));
  }
  function ordemEmps(st) {
    const L = empsAtivos(st), por = new Map(L.map(x => [x.id, x])), o = (st.ordemDiv || []).filter(id => por.has(id));
    const resto = L.filter(x => !o.includes(x.id)).sort((a, b) => b.taxa - a.taxa);
    if (!st.ordemDiv) return L.filter(x => x.fixo).concat(resto.filter(x => !x.fixo));   // sem ordem salva: como sempre foi (financiamento, consignado) e os outros por juros
    // item novo sem lugar na ordem: entra antes do primeiro de juros menor
    const out = o.map(id => por.get(id)); for (const x of resto) { const i = out.findIndex(y => y.taxa < x.taxa); if (i < 0) out.push(x); else out.splice(i, 0, x); }
    return out;
  }

  /* valor digitado/parcelado de uma linha comum no mês (em reais) */
  /* PREVISTO de uma linha comum no mês: parcelado > valor digitado no mês > repetição */
  function valorLinha(l, ym) {
    if (l.pc) { const k = CF.entreMeses(l.pc.ini, ym); return k >= 0 && k < l.pc.n ? +l.pc.valor : 0; }
    if (l.v[ym] !== undefined) return +l.v[ym] || 0;
    if (l.ano) return anoValor(l.ano, ym);
    if (l.rec) { const k = CF.entreMeses(l.rec.ini, ym); return k >= 0 && k % l.rec.cada === 0 && (!l.rec.fim || ym <= l.rec.fim) ? +l.rec.valor : 0; }
    return 0;
  }
  /* CONTA DO ANO: a conta vence uma vez por ano (mês a.mes) e é paga com o que foi separado nos meses ANTES do vencimento.
     modo 'igual': divide em partes iguais nos meses que faltam até o vencimento (na 1ª vez pode ser menos de 12; depois, 12 avos).
     modo 'livre': na 1ª vez vocês digitam quanto separar em cada mês; dali em diante, 12 avos. */
  function proxVenc(a, ym) { let d = CF.nextYm(ym), n = 0; while (+d.slice(5) !== +a.mes && n++ < 13) d = CF.nextYm(d); return d; }
  function anoValor(a, ym) {
    if ((a.ini && ym < a.ini) || (a.fim && ym > a.fim)) return 0;
    const D = proxVenc(a, ym), ini = a.ini || '0000-01', D1 = a.ini ? proxVenc(a, a.ini) : '0000-01';   // sem início: sempre 12 avos
    if (a.modo === 'livre' && ym < D1) return 0;
    let s0 = D; for (let i = 0; i < 12; i++) s0 = CF.prevYm(s0); if (ini > s0) s0 = ini;
    return Math.round(+a.total / Math.max(1, CF.entreMeses(s0, D)) * 100) / 100;
  }
  /* 1ª vez de uma conta do ano: os meses em que se separa (do início até o mês antes do vencimento) */
  function anoJanela(a) { const ini = a.ini, D1 = proxVenc(a, ini), L = []; for (let y = ini; y < D1; y = CF.nextYm(y)) L.push(y); return { meses: L, venc: D1 }; }
  /* REALIZADO: soma dos pagamentos (v:null = pagou exatamente o previsto) */
  function situacao(st, l, ym, prev) {
    if (prev === undefined) prev = valorLinha(l, ym);
    const r = st.real && st.real[ym + '|' + l.id];
    if (!r) return { prev, pago: 0, falta: prev, estado: prev > 0.005 ? 'aberto' : 'nada', fim: false, pg: [] };
    const pago = CF.fixo(r.pg.reduce((a, p) => a + (p.v === null ? prev : p.v), 0));
    const fim = r.fim || pago >= prev - 0.005;
    return { prev, pago, falta: fim ? 0 : CF.fixo(prev - pago), estado: fim ? 'pago' : 'parcial', fim, pg: r.pg, dif: CF.fixo(pago - prev) };
  }
  /* valor que entra no cálculo: o realizado quando a conta está encerrada; senão o maior entre previsto e já pago */
  function efetivo(st, l, ym) { const s = situacao(st, l, ym); return s.estado === 'pago' ? s.pago : s.estado === 'parcial' ? Math.max(s.prev, s.pago) : s.prev; }
  /* "3/10" para parcelamentos */
  function parcelaDe(l, ym) { if (!l.pc) return ''; const k = CF.entreMeses(l.pc.ini, ym); return k >= 0 && k < l.pc.n ? (k + 1) + '/' + l.pc.n : ''; }
  function findLine(st, tipo) { for (const g of st.groups) for (const l of g.lines) if (l.car === tipo) return l; return null; }

  /* Financiamento "como o banco": cada parcela tem vencimento (dia + mês da última). Adiantar = antecipar parcelas
     DO FIM, cada uma com desconto pelos juros do contrato, proporcional aos dias (parcela ÷ (1 + juros)^(dias/30)).
     É o mesmo cálculo da planilha de amortização do banco (função VP). Sem esses dados, vale o cálculo antigo pelo saldo. */
  // vale para qualquer financiamento/empréstimo "o" com parcela, juros, dia do vencimento e mês da última parcela
  const temParcelas = o => !!o && /^\d{4}-\d{2}$/.test(o.ultima || '') && +o.diaVenc >= 1 && +o.diaVenc <= 31 && +o.parcela > 0;
  function parcelasDe(st, o, desde) {
    if (!temParcelas(o)) return null; const M = st.months, ini = desde || M[0];
    const vir = +st.virada || 20, comp = iso => +iso.slice(8) >= vir ? iso.slice(0, 7) : CF.prevYm(iso.slice(0, 7));
    const dia = ym => { const [y, m] = ym.split('-').map(Number), ult = new Date(y, m, 0).getDate(); return ym + '-' + String(Math.min(+o.diaVenc, ult)).padStart(2, '0'); };
    const L = []; let ym = CF.prevYm(CF.prevYm(ini));
    for (let k = 0; k < 900 && ym <= o.ultima; k++, ym = CF.nextYm(ym)) { const d = dia(ym); if (comp(d) >= ini) L.push({ venc: d, comp: comp(d) }); }
    // valor de cada parcela: Price/sem juros = a parcela informada; SAC = amortização constante A + juros sobre o saldo (A × (1 + j × i), j = posição contada do fim)
    const i = (+o.taxa || 0) / 100, A = o.sist === 'sac' ? C(o.amort || 0) : 0;
    L.forEach((x, k) => { const j = L.length - k; x.v = o.sist === 'sac' && A > 0 ? Math.round(A * (1 + j * i)) : C(o.parcela); });
    return L;
  }
  const parcelasDoFin = st => st.car && st.car.tem !== false ? parcelasDe(st, st.car) : null;
  const diaPagto = (st, ym) => { const [y, m] = ym.split('-').map(Number); return new Date(y, m - 1, (+st.virada || 20) + 11); };   // ~ quando o dinheiro do mês está na conta
  /* valor presente de uma parcela na data "quando", como o banco: dias corridos inteiros (de data a data, sem a hora do dia) e (1 + taxa)^(dias/30) */
  const vpParcela = (P, i, venc, quando) => { const [y, m, d] = venc.split('-').map(Number), dias = Math.max(0, Math.round((Date.UTC(y, m - 1, d) - Date.UTC(quando.getFullYear(), quando.getMonth(), quando.getDate())) / 864e5)); return P / Math.pow(1 + i, dias / 30); };
  const saldoDe = (o, L, quando) => L.reduce((t, x) => t + vpParcela(x.v, (+o.taxa || 0) / 100, x.venc, quando), 0);
  const somaV = L => L.reduce((t, x) => t + x.v, 0);
  function saldoFin(st, L, ym, o) { return saldoDe(o || st.car, L, diaPagto(st, ym)); }
  /* Para quitar HOJE (o número que o banco informa): parcelas ainda não pagas, trazidas a valor presente até hoje.
     A parcela do mês atual só entra se ainda não foi marcada como paga. */
  function quitarHoje(st, o, pagoAtual, hoje) {
    const A = CF.hoje(st.virada).ativa, L = parcelasDe(st, o, A); if (!L) return null;
    const resto = L.filter(x => x.comp > A || !pagoAtual); const d = hoje ? new Date(hoje + 'T12:00:00') : new Date();
    return { n: resto.length, proxima: resto[0] ? resto[0].venc : null, valor: R$(Math.round(saldoDe(o, resto, d))), soma: R$(somaV(resto)), parcela: resto[0] ? R$(resto[0].v) : 0 };
  }

  /* MÊS ATUAL: o dinheiro extra para as dívidas (adiantar, acordos à vista) é SUGESTÃO até ser marcado como pago.
     1ª conta = o plano (a sugestão); se algo sugerido ainda não foi pago (ou foi pago um valor diferente), refaz com o que
     foi pago de verdade — o que não foi usado fica no Guardado. */
  function calc(st) {
    const r1 = calcBase(st), A = CF.hoje(st.virada).ativa;
    if (st._semConf || CF._semConf || !st.months.includes(A)) return r1;
    const lin = car => { for (const g of st.groups) for (const l of g.lines) if (l.car === car) return l; return null; };
    const pagoDe = (l, prev) => { if (!l) return prev; const x = situacao(st, l, A, prev); return x.estado === 'pago' ? x.pago : x.estado === 'parcial' ? x.pago : 0; };
    const sug = { ym: A, car: r1.car[A].amo, cons: r1.cons[A].amo, emp: {}, neg: r1.neg[A].pagas.filter(d => !(d.st === 'quitada' && d.pago && d.pago.ym === A)), negTot: 0, carAntec: r1.car[A].antec || null, carParc: r1.car[A].parc, consParc: r1.cons[A].parc };
    sug.negTot = R$(sug.neg.reduce((t, d) => t + C(d.oferta), 0));
    const lEmp = id => { for (const g of st.groups) for (const l of g.lines) if (l.car === 'emp' && l.emp === id) return l; return null; };
    const CO = { ym: A, car: pagoDe(lin('amort'), sug.car), emp: {} };   // pago a mais (antecipou além do sugerido) também vale
    if (sug.car > 0.005 && !lin('amort')) CO.car = sug.car;
    { const l = lin('cons'), pv = sug.consParc + sug.cons, pg = pagoDe(l, pv); CO.cons = Math.max(0, R$(pg - sug.consParc)); }
    for (const id in r1.emp) { const x = r1.emp[id][A]; if (!x) continue; sug.emp[id] = x.amo; const l = lEmp(id), pg = pagoDe(l, x.parc + x.amo); CO.emp[id] = Math.max(0, R$(pg - x.parc)); }
    { const l = lin('neg'); CO.neg = !sug.neg.length || !l || pagoDe(l, R$(r1.neg[A].tot)) >= R$(r1.neg[A].tot) - 0.005; }
    const dif = [sug.car - CO.car, sug.cons - CO.cons, ...Object.keys(sug.emp).map(id => sug.emp[id] - CO.emp[id])];
    const falta = dif.reduce((t, d) => t + Math.max(0, R$(d)), 0) + (CO.neg ? 0 : sug.negTot);
    r1.sug = sug; r1.sugFalta = 0;
    if (dif.every(d => Math.abs(d) < 0.005) && CO.neg) return r1;
    const CC = { ym: A, neg: CO.neg, car: C(CO.car), cons: C(CO.cons), emp: {} }; for (const id in CO.emp) CC.emp[id] = C(CO.emp[id]);   // o motor conta em centavos
    const r2 = calcBase(st, CC); r2.sug = sug; r2.sugFalta = R$(falta); r2.plano = r1; return r2;
  }
  function calcBase(st, CO) {
    const r = { ent: {}, sai: {}, saldo: {}, acum: {}, g: {}, car: {}, cons: {}, emp: {}, quitEmp: {}, neg: {}, fundo: {}, quit: null, quitCons: null, pagaEm: {}, fimNeg: null };
    const c = st.car, k = st.cons, M = st.months;
    const ic = (+c.taxa || 0) / 100, ik = (+k.taxa || 0) / 100, pct = Math.max(0, Math.min(100, +c.pct || 0));
    const PL = parcelasDoFin(st);   // financiamento por parcelas (null = cálculo pelo saldo)
    let ac = C(st.saldoInicial), B = c.tem === false ? 0 : PL ? Math.round(saldoFin(st, PL, M[0])) : C(c.saldoBanco || c.saldoBase), Bc = k.tem === false ? 0 : C(k.saldo), fundo = 0, fundoCar = 0, fundoK = 0;
    // consignado com dia e parcelas: parcela por parcela, como o banco (valor presente de cada uma até a data dela)
    let KL = k.tem !== false && temParcelas(k) ? parcelasDe(st, k) : null; if (KL) Bc = Math.round(saldoFin(st, KL, M[0], k));
    r.porParcelas = !!PL; if (PL) r.parcelasIni = PL.length;
    const am = findLine(st, 'amort'), guard = st.reservaPrimeiro ? C(st.reserva) : 0;
    // ⚡ oportunidades (desconto bom com prazo): vocês escolhem pagar antes do carro e do consignado, até com o guardado
    const filaP = st.dividas.filter(d => d.st !== 'quitada' && d.prio), fila = st.dividas.filter(d => d.st !== 'quitada' && !d.prio); let qi = 0, pi = 0;
    r.prioEm = {};
    const B0 = B, Bc0 = Bc;
    // os outros empréstimos (st.emps) e a ordem de todos na fila da sobra
    const EXT = {}; for (const x of st._extra || []) { const k = x.id + '|' + x.ym; EXT[k] = x.v === 'tudo' ? Infinity : (EXT[k] || 0) + C(x.v); }
    const ORD = ordemFila(st), EX = (st.emps || []).map(e => { const L = parcelasDe(st, e); return { e, i: (+e.taxa || 0) / 100, L, fundo: 0, B: L ? Math.round(saldoFin(st, L, M[0], e)) : C(e.saldo) }; });
    r.ordem = ORD.slice(); for (const x of EX) r.emp[x.e.id] = {};
    const venda = c.venda && c.venda.ym ? c.venda : null; let vendido = false; r.venda = null;
    for (const ym of M) {
      let e = 0, s0 = 0;
      if (venda && ym === venda.ym) vendido = true;
      for (const g of st.groups) {
        let t = 0; for (const l of g.lines) if (!AUTO.includes(l.car) && !(vendido && g.id === 'avos' && (l.cat || 'carro') === 'carro')) t += C(efetivo(st, l, ym));
        r.g[g.id + '|' + ym] = t; if (g.tipo === 'in') e += t; else s0 += t;
      }
      // juros do mês e parcelas fixas (centavos arredondados como no banco)
      let jc, Bj, parc, antec = null;
      if (PL) {   // parcelas que vencem nesta competência são pagas; o saldo é o valor presente das que faltam
        const devidas = PL.filter(x => x.comp <= ym); parc = somaV(devidas);
        for (const x of devidas) PL.splice(PL.indexOf(x), 1);
        Bj = PL.length ? Math.round(saldoFin(st, PL, ym)) : 0; jc = 0;   // (juros do mês: acertados no fim do mês)
      } else { jc = B > 0 ? Math.round(B * ic) : 0; Bj = B + jc; parc = B > 0 ? Math.min(C(c.parcela), Bj) : 0; Bj -= parc; }
      if (venda && ym === venda.ym) {   // venda: entra o valor, quita o que falta do financiamento (sem a parcela do mês)
        if (PL) PL.splice(0); Bj += parc; parc = 0; const quita = Bj; e += C(venda.valor); s0 += quita; r.venda = { ym, valor: venda.valor, quitou: R$(quita), liquido: R$(C(venda.valor) - quita) }; Bj = 0;
      }
      let jk, Bk, pk, antecK = null;
      if (KL) { const dev = KL.filter(z => z.comp <= ym); KL = KL.filter(z => z.comp > ym); pk = somaV(dev); Bk = KL.length ? Math.round(saldoFin(st, KL, ym, k)) : 0; jk = 0; }
      else { jk = Bc > 0 ? Math.round(Bc * ik) : 0; Bk = Bc + jk; pk = Bc > 0 ? Math.min(C(k.parcela), Bk) : 0; Bk -= pk; }
      // outros empréstimos: juros e parcela do mês (o acordo parcelado começa no mês da 1ª parcela)
      let pe = 0; const ME = {};
      for (const x of EX) {
        if (x.L) { const dev = x.L.filter(z => z.comp <= ym); x.L = x.L.filter(z => z.comp > ym); const p = somaV(dev); ME[x.e.id] = { x, j: 0, p, Bx: x.L.length ? Math.round(saldoFin(st, x.L, ym, x.e)) : 0, a: 0 }; pe += p; continue; }
        const ini = x.e.ini && ym < x.e.ini; const j = x.B > 0 && !ini ? Math.round(x.B * x.i) : 0, Bj2 = x.B + j, p = x.B > 0 && !ini ? Math.min(C(x.e.parcela), Bj2) : 0; ME[x.e.id] = { x, j, p, Bx: Bj2 - p, a: 0 }; pe += p; }
      const antes = e - s0 - parc - pk - pe;
      // quanto da sobra pode ir para a fila: % escolhido, sem deixar o guardado abaixo da reserva (se marcada)
      const co = CO && CO.ym === ym ? CO : null;   // mês atual refeito com o que foi pago de verdade
      let livre = Math.max(0, Math.min(Math.floor(antes * pct / 100), ac + antes - guard));
      let np = 0; const pagas = [];
      // acordos já pagos de verdade (vindos do extrato): a saída entra no mês em que foi paga
      for (const d of st.dividas) if (d.st === 'quitada' && d.pago && d.pago.ym === ym) { const v = C(d.pago.v); np += v; pagas.push(d); r.pagaEm[d.id] = ym; }
      // oportunidades primeiro: pagas assim que o dinheiro em conta (guardado + sobra do mês) cobre, sem passar da reserva
      while (!(co && !co.neg) && pi < filaP.length && C(filaP[pi].oferta) <= ac + antes - np - guard) { const d = filaP[pi], v = C(d.oferta); np += v; pagas.push(d); r.pagaEm[d.id] = ym; r.prioEm[d.id] = ym; pi++; }
      livre = Math.max(0, Math.min(livre, ac + antes - np - guard));
      // oportunidade ainda não coberta: a sobra fica guardada juntando para ela (o carro e o consignado só pagam a parcela)
      const segura = pi < filaP.length; if (segura || co) livre = 0;   // mês atual refeito: o que não foi pago fica guardado (não vira "juntando")
      // 1) empréstimos na ordem escolhida: o próximo só recebe a sobra quando os anteriores estão quitados.
      //    O financiamento principal pode ter o adiantamento digitado à mão (modo manual); quem tem "só parcelas" não recebe sobra.
      let amo = 0, ak = 0, ae = 0, livresAte = true;
      for (const id of ORD) {
        if (pausada(st, id, ym)) continue;   // pausada: fica fora da fila (só as parcelas, se houver) e não segura as de trás
        if (id === 'neg') {   // negativados: à vista, juntando o que sobra (o "fundo") até dar o próximo acordo
          if (!livresAte) continue;
          if (qi < fila.length) { fundo += livre; livre = 0; }
          const caixa = () => Math.min(fundo, ac + antes - amo - ak - ae - np - guard);
          while (!(co && !co.neg) && qi < fila.length && C(fila[qi].oferta) <= caixa()) { const d = fila[qi], v = C(d.oferta); fundo -= v; np += v; pagas.push(d); r.pagaEm[d.id] = ym; qi++; }
          if (qi >= fila.length && pi >= filaP.length) { livre += fundo; fundo = 0; if (!r.fimNeg) r.fimNeg = ym; }   // fila acabou: o que sobrou do fundo segue para a próxima
          else livresAte = false;
          continue;
        }
        if (id === 'car' && PL) {   // antecipa parcelas inteiras do fim enquanto o dinheiro juntado cobre
          if (Bj > 0) {
            const q = diaPagto(st, ym), custo = x => Math.round(vpParcela(x.v, ic, x.venc, q)), caixa = ac + antes - np - ak - ae - guard;
            let teto;
            if (c.auto) { if (livresAte) { fundoCar += livre; livre = 0; } teto = Math.min(fundoCar, caixa); }
            else { teto = Math.min(C(am ? am.v[ym] : 0), Math.max(0, caixa)); livre = Math.max(0, livre - teto); }
            if (co) teto = co.car;   // mês atual: só o que foi pago
            const xt = EXT['car|' + ym] || 0; teto += xt;   // simulador: dinheiro extra para antecipar ("tudo" = quitar)
            const fora = [];
            let faceA = 0; while (PL.length && custo(PL[PL.length - 1]) <= teto - amo) { const x = PL.pop(); amo += custo(x); faceA += x.v; fora.push(x.venc); }
            if (c.auto) fundoCar = Math.max(0, fundoCar - Math.max(0, amo - xt));
            if (fora.length) antec = { n: fora.length, de: fora[fora.length - 1], ate: fora[0], face: R$(faceA), custo: R$(amo) };
            Bj = PL.length ? Math.round(saldoFin(st, PL, ym)) : 0;
          }
          if (Bj > 0) livresAte = false; else if (fundoCar > 0) { livre += c.auto ? fundoCar : 0; fundoCar = 0; }
        }
        else if (id === 'car') { if (Bj > 0) amo = co ? Math.min(Bj, co.car) : c.auto ? (livresAte ? Math.min(livre, Bj) : 0) : Math.min(Bj, C(am ? am.v[ym] : 0)); if (c.auto && !co) livre -= amo; else livre = Math.max(0, livre - amo); Bj -= amo; { const xt = Math.min(EXT['car|' + ym] || 0, Bj); amo += xt; Bj -= xt; } if (Bj > 0) livresAte = false; }
        else if (id === 'cons' && KL) {   // como o banco: parcelas inteiras do fim, pelo valor presente
          if (Bk <= 0) continue; const xt = EXT['cons|' + ym] || 0; if (livresAte && !co) { fundoK += livre; livre = 0; }
          const q = diaPagto(st, ym), custo = z => Math.round(vpParcela(z.v, ik, z.venc, q)), teto = (co ? co.cons : Math.min(fundoK, ac + antes - np - amo - ae - guard)) + xt, fora = []; let face = 0;
          while (KL.length && custo(KL[KL.length - 1]) <= teto - ak) { const z = KL.pop(); ak += custo(z); face += z.v; fora.push(z.venc); }
          if (!co) fundoK = Math.max(0, fundoK - Math.max(0, ak - xt)); Bk = KL.length ? Math.round(saldoFin(st, KL, ym, k)) : 0;
          if (fora.length) antecK = { n: fora.length, de: fora[fora.length - 1], ate: fora[0], face: R$(face), custo: R$(ak) };
          if (Bk > 0) livresAte = false; else if (fundoK > 0) { livre += fundoK; fundoK = 0; }
        }
        else if (id === 'cons') { if (co) ak = Math.min(Bk, co.cons); else if (Bk > 0 && livresAte) ak = Math.min(livre, Bk); livre = Math.max(0, livre - ak); Bk -= ak; { const xt = Math.min(EXT['cons|' + ym] || 0, Bk); ak += xt; Bk -= xt; } if (Bk > 0) livresAte = false; }
        else { const m = ME[id]; if (!m || m.Bx <= 0) continue; const xt = EXT[id + '|' + ym] || 0; if (m.x.e.adiantar === false && !xt) continue;
          if (m.x.L) {   // como o banco: parcelas inteiras do fim, com desconto
            const x = m.x, usa = m.x.e.adiantar !== false; if (livresAte && usa) { x.fundo += livre; livre = 0; }
            const q = diaPagto(st, ym), custo = z => Math.round(vpParcela(z.v, x.i, z.venc, q)), teto = (co ? (co.emp[id] || 0) : usa ? Math.min(x.fundo, ac + antes - np - amo - ak - ae - guard) : 0) + xt, fora = [];
            let faceE = 0; while (x.L.length && custo(x.L[x.L.length - 1]) <= teto - m.a) { const z = x.L.pop(); m.a += custo(z); faceE += z.v; fora.push(z.venc); }
            x.fundo = Math.max(0, x.fundo - Math.max(0, m.a - xt)); ae += m.a; m.Bx = x.L.length ? Math.round(saldoFin(st, x.L, ym, x.e)) : 0;
            if (fora.length) m.antec = { n: fora.length, de: fora[fora.length - 1], ate: fora[0], face: R$(faceE), custo: R$(m.a) };
            if (m.Bx > 0) { if (usa) livresAte = false; } else if (x.fundo > 0) { livre += x.fundo; x.fundo = 0; }
            continue; }
          if (co) { m.a = Math.min(co.emp[id] || 0, m.Bx); livre = Math.max(0, livre - m.a); m.Bx -= m.a; ae += m.a; }
          else if (livresAte && m.x.e.adiantar !== false) { m.a = Math.min(livre, m.Bx); livre -= m.a; m.Bx -= m.a; ae += m.a; }
          if (xt) { const a2 = Math.min(xt, m.Bx); m.a += a2; m.Bx -= a2; ae += a2; }
          if (m.Bx > 0 && m.x.e.adiantar !== false) livresAte = false; }
      }
      const amoOutros = ae;
      r.fundo[ym] = R$(segura && pi < filaP.length ? Math.max(0, ac + antes - amo - ak - amoOutros - np) : fundo);
      for (const x of EX) { const m = ME[x.e.id]; if (x.L) m.j = Math.max(0, m.Bx + m.p + m.a - x.B); r.emp[x.e.id][ym] = { juros: R$(m.j), parc: R$(m.p), amo: R$(m.a), B: R$(m.Bx) }; if (m.antec) r.emp[x.e.id][ym].antec = m.antec; if (x.L) { r.emp[x.e.id][ym].faltam = x.L.length; if (x.fundo > 0) r.emp[x.e.id][ym].juntando = R$(x.fundo); } if (x.B > 0 && m.Bx === 0 && !r.quitEmp[x.e.id]) r.quitEmp[x.e.id] = ym; x.B = m.Bx; }   // dinheiro do guardado que está juntando para o próximo acordo
      if (B > 0 && Bj === 0 && !r.quit) r.quit = ym;
      if (Bc > 0 && Bk === 0 && !r.quitCons) r.quitCons = ym;
      if (PL) jc = Math.max(0, Bj + parc + amo - B);   // juros do mês = quanto a dívida cresceu com o tempo
      r.car[ym] = { juros: R$(jc), parc: R$(parc), amo: R$(amo), B: R$(Bj) }; if (antec) r.car[ym].antec = antec; if (PL) { r.car[ym].faltam = PL.length; if (fundoCar > 0) r.car[ym].juntando = R$(fundoCar); }
      if (KL || antecK) jk = Math.max(0, Bk + pk + ak - Bc);   // juros do mês = quanto a dívida cresceu com o tempo
      r.cons[ym] = { juros: R$(jk), parc: R$(pk), amo: R$(ak), B: R$(Bk) }; if (antecK) r.cons[ym].antec = antecK; if (KL) { r.cons[ym].faltam = KL.length; if (fundoK > 0) r.cons[ym].juntando = R$(fundoK); }
      r.neg[ym] = { tot: R$(np), pagas };
      B = Bj; Bc = Bk;
      const s = s0 + parc + amo + pk + ak + pe + amoOutros + np;
      r.g['div|' + ym] = (r.g['div|' + ym] || 0) + parc + amo + pk + ak + pe + amoOutros + np;
      r.ent[ym] = R$(e); r.sai[ym] = R$(s); r.saldo[ym] = R$(e - s); ac += e - s; r.acum[ym] = R$(ac);
    }
    for (const key in r.g) r.g[key] = R$(r.g[key]);
    if (B0 === 0) r.quit = r.quit || M[0];
    if (Bc0 === 0) r.quitCons = r.quitCons || M[0];
    for (const x of EX) if (!(C(x.e.saldo) > 0)) r.quitEmp[x.e.id] = M[0];
    r.Bfim = R$(B); r.Bcfim = R$(Bc); r.negAbertas = filaP.slice(pi).concat(fila.slice(qi));
    return r;
  }

  /* valor de uma linha no mês já com os automáticos */
  function valor(R, l, ym) {
    switch (l.car) {
      case 'parcela': return R.car[ym].parc; case 'amort': return R.car[ym].amo;
      case 'cons': return CF.fixo(R.cons[ym].parc + R.cons[ym].amo); case 'neg': return R.neg[ym].tot;
      case 'emp': { const x = R.emp[l.emp] && R.emp[l.emp][ym]; return x ? CF.fixo(x.parc + x.amo) : 0; }
      default: return valorLinha(l, ym);
    }
  }
  /* mês atual: quanto o app SUGERE pagar numa linha automática (o plano), mesmo que ainda não conte no resumo */
  function sugerido(R, l, ym) {
    const v = valor(R, l, ym), sg = R.sug && R.sug.ym === ym && R.plano ? R.plano : null; if (!sg) return v;
    const p = valor(sg, l, ym); return p > v ? p : v;
  }
  /* valor usado no saldo (realizado quando houver) */
  function valorEfetivo(st, R, l, ym) { return AUTO.includes(l.car) ? valor(R, l, ym) : efetivo(st, l, ym); }
  function jurosSoParcelas(st) {
    const PL = parcelasDoFin(st); if (PL) return R$(Math.max(0, somaV(PL) - Math.round(saldoFin(st, PL, st.months[0]))));
    const c = st.car, i = (+c.taxa || 0) / 100; let B = C(c.saldoBanco || c.saldoBase), t = 0, n = 0;
    while (B > 0 && n < 400) { const j = Math.round(B * i); t += j; B = B + j - Math.min(C(c.parcela), B + j); n++; }
    return R$(t);
  }
  /* Em que competência cai uma compra no cartão.
     Fatura fecha no dia `fech`; compra NO dia do fechamento ou depois vai para a fatura seguinte.
     A fatura vence no dia `venc` (no mesmo mês do fechamento se venc > fech; senão no mês seguinte)
     e é paga com o salário daquele mês → competência = mês anterior ao vencimento. */
  function faturaDe(cartao, iso) {
    const y = +iso.slice(0, 4), mo = +iso.slice(5, 7), d = +iso.slice(8, 10), ymCompra = iso.slice(0, 7);
    if (!cartao || !cartao.fech || !cartao.venc) return { comp: ymCompra, venc: null, aproximado: true };
    let fecha = ymCompra; if (d >= cartao.fech) fecha = CF.nextYm(fecha);
    const vence = cartao.venc > cartao.fech ? fecha : CF.nextYm(fecha);
    return { comp: CF.prevYm(vence), venc: vence + '-' + String(cartao.venc).padStart(2, '0'), aproximado: false };
  }
  /* Resumo do cartão a partir da competência `desde`: limite comprometido e próximas faturas */
  function resumoCartao(st, g, desde, nFat) {
    nFat = nFat || 6; let comp = 0; const fat = [], compras = [];
    let ym = desde; for (let i = 0; i < nFat; i++) { fat.push({ ym, valor: CF.fixo(g.lines.reduce((a, l) => a + efetivo(st, l, ym), 0)) }); ym = CF.nextYm(ym); }
    for (const l of g.lines) {
      if (l.pc) {
        for (let k = 0; k < l.pc.n; k++) { let m = l.pc.ini; for (let j = 0; j < k; j++) m = CF.nextYm(m); if (m < desde) continue; const s = situacao(st, l, m); comp += s.falta; }
        const feitas = Math.max(0, Math.min(l.pc.n, CF.entreMeses(l.pc.ini, desde)));
        if (feitas < l.pc.n) compras.push({ l, feitas, restam: l.pc.n - feitas, falta: CF.fixo((l.pc.n - feitas) * l.pc.valor) });
      } else comp += situacao(st, l, desde).falta;
    }
    comp = CF.fixo(comp);
    const lim = g.cartao && g.cartao.limite;
    return { comprometido: comp, limite: lim, livre: lim != null ? CF.fixo(lim - comp) : null, faturas: fat, compras };
  }
  /* Saídas do mês por categoria (valores efetivos), da maior para a menor */
  function porCategoria(st, R, ym) {
    const t = {};
    for (const g of st.groups) if (g.tipo === 'out') for (const l of g.lines) {
      const v = l.car === 'neg' ? R.neg[ym].tot : valorEfetivo(st, R, l, ym); if (v > 0.005) t[l.cat || 'outros'] = (t[l.cat || 'outros'] || 0) + v;
    }
    return Object.entries(t).map(([id, v]) => ({ id, n: (st.cats.find(c => c.id === id) || { n: id }).n, v: CF.fixo(v) })).sort((a, b) => b.v - a.v);
  }
  /* valor estimado do carro no mês (perde `deprec`% ao mês a partir do 1º mês da tabela) */
  function valorCarro(st, ym, R) {
    if (R && R.venda && ym >= R.venda.ym) return 0;
    const k = Math.max(0, st.months.indexOf(ym)); return CF.fixo((+st.car.vendaHoje || 0) * Math.pow(1 - (+st.car.deprec || 0) / 100, k));
  }
  /* Indicadores de saúde financeira de um mês */
  function indicadores(st, R, ym) {
    const ent = R.ent[ym], cr = R.car[ym], co = R.cons[ym], ng = R.neg[ym], ex = Object.values(R.emp || {}).map(x => x[ym]).filter(Boolean);
    const fixasDivida = cr.parc + co.parc + ex.reduce((a, x) => a + x.parc, 0), extras = cr.amo + co.amo + ex.reduce((a, x) => a + x.amo, 0) + ng.tot;
    const gastos = CF.fixo(R.sai[ym] - fixasDivida - extras);
    const sobraAntes = CF.fixo(ent - gastos - fixasDivida);
    const negAbertas = st.dividas.filter(d => d.st !== 'quitada' && !(R.pagaEm[d.id] && R.pagaEm[d.id] <= ym)).reduce((a, d) => a + (+d.oferta || 0), 0);
    const bens = (st.emps || []).reduce((a, e) => a + (e.tipo === 'fin' ? +e.valorBem || 0 : 0), 0);
    const dividas = CF.fixo(cr.B + co.B + ex.reduce((a, x) => a + x.B, 0) + negAbertas), carro = CF.fixo(valorCarro(st, ym, R) + bens), guardado = R.acum[ym];
    const custoMes = gastos + fixasDivida;
    return {
      ent, gastos, fixasDivida, extras, sobraAntes, dividas, carro, guardado,
      poupanca: ent > 0 ? sobraAntes / ent : 0,
      comprometido: ent > 0 ? fixasDivida / ent : 0,
      mesesReserva: custoMes > 0 ? Math.max(0, guardado) / custoMes : 0,
      patrimonio: CF.fixo(guardado + carro - dividas)
    };
  }
  /* Simulador "E se…": devolve uma CÓPIA dos dados com as mudanças do cenário (os dados reais não mudam) */
  function aplicarCenario(st, cen) {
    const s = JSON.parse(JSON.stringify(st)), rec = s.groups.find(g => g.tipo === 'in'), out = s.groups.find(g => g.id === 'fix') || s.groups.find(g => g.tipo === 'out');
    for (const m of (cen.mudancas || [])) {
      if (m.tipo === 'renda') rec.lines.push({ id: 'sim' + Math.random(), n: m.n || 'Renda extra', v: {}, rec: { valor: +m.valor, ini: m.de, cada: 1, fim: m.ate || null } });
      if (m.tipo === 'corte') rec.lines.push({ id: 'sim' + Math.random(), n: m.n || 'Corte de gastos', v: {}, rec: { valor: +m.valor, ini: m.de, cada: 1, fim: m.ate || null } });
      if (m.tipo === 'gasto') out.lines.push({ id: 'sim' + Math.random(), n: m.n || 'Gasto único', v: { [m.de]: +m.valor }, cat: 'outros' });
      if (m.tipo === 'venda') { s.car.venda = { ym: m.de, valor: +m.valor }; if (+m.uber > 0) out.lines.push({ id: 'sim' + Math.random(), n: 'Transporte sem carro', v: {}, cat: 'carro', rec: { valor: +m.uber, ini: CF.nextYm(m.de), cada: 1, fim: null } }); }
      if (m.tipo === 'prio') { const d = s.dividas.find(x => x.id === m.divida); if (d && d.st !== 'quitada') { d.prio = m.liga !== false; if (+m.valor > 0) d.oferta = +m.valor; } }
      // dívidas com juros: antecipar um valor num mês, quitar de uma vez, ou trocar por um empréstimo mais barato
      if (m.tipo === 'antec' && m.divida && m.de && +m.valor > 0) (s._extra = s._extra || []).push({ id: m.divida, ym: m.de, v: +m.valor });
      if (m.tipo === 'quitar' && m.divida && m.de) (s._extra = s._extra || []).push({ id: m.divida, ym: m.de, v: 'tudo' });
      if (m.tipo === 'troca' && m.de && +m.valor > 0 && +m.parcela > 0 && +m.n > 0) {
        const id = 'sim' + Math.random().toString(36).slice(2, 8); let ult = m.de; for (let k = 0; k < +m.n; k++) ult = CF.nextYm(ult);
        s.emps = s.emps || []; s.emps.push({ id, tipo: 'pes', n: m.nome || 'Novo empréstimo', saldo: +m.valor, parcela: +m.parcela, taxa: +m.taxa || 0, diaVenc: 10, ultima: ult, adiantar: false });
        (s.groups.find(g => g.id === 'div') || out).lines.push({ id: 'emp_' + id, n: m.nome || 'Novo empréstimo', v: {}, d: 10, car: 'emp', emp: id, cat: 'dividas' });
        rec.lines.push({ id: 'sim' + Math.random(), n: 'Dinheiro do novo empréstimo', v: { [m.de]: +m.valor } });
        if (m.divida) (s._extra = s._extra || []).push({ id: m.divida, ym: m.de, v: 'tudo' });
      }
      if (m.tipo === 'reneg') { const d = s.dividas.find(x => x.id === m.divida); if (d) d.oferta = +m.valor; }
      if (m.tipo === 'pausa' && m.divida) { s.pausa = s.pausa || {}; if (m.liga === false) delete s.pausa[m.divida]; else s.pausa[m.divida] = m.ate || true; }
      if (m.tipo === 'regra') { if (m.pct != null) s.car.pct = +m.pct; if (m.reserva != null) s.reservaPrimeiro = !!m.reserva; }
      if (m.tipo === 'salario') { const l = rec.lines.find(x => x.id === m.linha); if (l) { let ym = m.de; for (let i = 0; i < 60 && (!m.ate || ym <= m.ate); i++) { if (s.months.includes(ym)) l.v[ym] = +m.valor; else if (ym > s.months[s.months.length - 1]) break; ym = CF.nextYm(ym); } } }
    }
    return s;
  }
  function resumoCenario(st) {
    const R = calc(st), M = st.months, fim = M[M.length - 1];
    const minAc = Math.min(...M.map(ym => R.acum[ym])), mesMin = M.find(ym => R.acum[ym] === minAc);
    const juros = CF.fixo(M.reduce((a, ym) => a + R.car[ym].juros + R.cons[ym].juros + Object.values(R.emp).reduce((b, x) => b + (x[ym] ? x[ym].juros : 0), 0), 0));
    const qs = [R.quit, R.quitCons, ...Object.values(R.quitEmp || {}), (st.dividas || []).some(d => d.st !== 'quitada') ? R.fimNeg : M[0]], semFim = qs.some(x => !x);
    return { R, juros, semDividas: semFim ? null : qs.filter(Boolean).sort().pop(), quit: R.quit, quitCons: R.quitCons, fimNeg: R.fimNeg, guardadoFim: R.acum[fim], patrimonioFim: indicadores(st, R, fim).patrimonio, minAc, mesMin, reserva: M.find(ym => R.acum[ym] >= st.reserva) || null, venda: R.venda };
  }
  /* ---------- PLANEJADOR DE COMPRA GRANDE (imóvel, terreno, carro) ----------
     c = { preco, guardado, aporte, rend (% a.a. líquido), valoriza (% a.a.), entrada (%), juros (% a.a.), prazo (meses), sistema ('price'|'sac'), aluguel (R$/mês, opcional) }
     Devolve 3 caminhos: juntar e pagar À VISTA · juntar a ENTRADA e financiar · FINANCIAR JÁ com o que tem. */
  const mensal = aa => Math.pow(1 + (+aa || 0) / 100, 1 / 12) - 1;
  function financiar(pv, jurosAA, n, sistema) {
    const i = mensal(jurosAA); n = Math.max(1, Math.round(n));
    if (pv <= 0) return { pv: 0, p1: 0, pn: 0, total: 0, juros: 0 };
    if (sistema === 'sac') { const a = pv / n, p1 = a + pv * i, pn = a * (1 + i), juros = i * pv * (n + 1) / 2; return { pv, p1: CF.fixo(p1), pn: CF.fixo(pn), total: CF.fixo(pv + juros), juros: CF.fixo(juros) }; }
    const pmt = i ? pv * i / (1 - Math.pow(1 + i, -n)) : pv / n; return { pv, p1: CF.fixo(pmt), pn: CF.fixo(pmt), total: CF.fixo(pmt * n), juros: CF.fixo(pmt * n - pv) };
  }
  function planejarCompra(c) {
    const rm = mensal(c.rend), gm = mensal(c.valoriza), ent = Math.max(0, Math.min(100, +c.entrada || 0)) / 100, A = +c.aporte || 0, P = +c.preco || 0, alug = +c.aluguel || 0;
    let S = +c.guardado || 0, tEnt = null, tVista = null; const serie = [];
    for (let t = 0; t <= 600; t++) {
      const preco = P * Math.pow(1 + gm, t); serie.push({ t, guardado: CF.fixo(S), preco: CF.fixo(preco) });
      if (tEnt === null && S >= ent * preco - 0.005) tEnt = { t, preco: CF.fixo(preco), guardado: CF.fixo(S) };
      if (S >= preco - 0.005) { tVista = { t, preco: CF.fixo(preco), guardado: CF.fixo(S) }; break; }
      if (A <= 0 && rm <= gm) break;
      S = S * (1 + rm) + A;
    }
    const caminho = (t, preco, entradaVal) => {
      const f = financiar(Math.max(0, preco - entradaVal), c.juros, c.prazo, c.sistema);
      return { t, preco, entrada: CF.fixo(entradaVal), fin: f, total: CF.fixo(entradaVal + f.total), espera: CF.fixo(alug * t) };
    };
    const vista = tVista ? { t: tVista.t, preco: tVista.preco, entrada: tVista.preco, fin: financiar(0), total: tVista.preco, espera: CF.fixo(alug * tVista.t) } : null;
    const comEntrada = tEnt ? caminho(tEnt.t, tEnt.preco, Math.min(tEnt.preco, Math.max(ent * tEnt.preco, Math.min(tEnt.guardado, tEnt.preco)))) : null;
    const g0 = +c.guardado || 0, ja = caminho(0, P, Math.min(g0, P)); ja.faltaEntrada = CF.fixo(Math.max(0, ent * P - g0));
    return { vista, comEntrada, ja, serie: serie.slice(0, (tVista ? tVista.t : Math.min(serie.length - 1, 240)) + 1) };
  }
  /* ---------- CONTAS DO ANO (12 avos): IPVA, seguro, IPTU, material escolar…
     item = { id, n, mes (1-12, mês REAL em que vence), ultimo (valor pago da última vez), reaj (% de aumento), linha (id da linha da planilha) }
     agoraYm = mês real de hoje; A = competência ativa. Devolve vencimento, estimativa, separado e quanto separar por mês. */
  // folga(ym): opcional — quanto sobra no mês ym ANTES dos adiantamentos de dívida (já descontada a própria conta). Se o mês paga sozinho, nada a separar antes.
  function contaDoAno(st, it, agoraYm, A, folga) {
    const saldo = CF.fixo((st.envelopes && st.envelopes[it.id] || []).reduce((s, x) => s + x.v, 0));
    if (!(it.mes >= 1 && it.mes <= 12)) return { semMes: true, saldo, est: 0, porMes: 0 };
    let real = agoraYm; while (+real.slice(5) !== it.mes) real = CF.nextYm(real);
    const cv = CF.prevYm(real), menos = (y, k) => { for (let i = 0; i < k; i++) y = CF.prevYm(y); return y; }, dif = (a, b) => { let n = 0; while (a < b && n < 40) { a = CF.nextYm(a); n++; } return n; };
    let linha = null; if (it.linha) for (const g of st.groups || []) for (const l of g.lines) if (l.id === it.linha) linha = l;
    const somaJanela = fim => { const p = []; if (linha) for (let y = menos(fim, 11); y <= fim; y = CF.nextYm(y)) { const v = efetivo(st, linha, y); if (v > 0) p.push({ ym: y, v }); } return p; };
    let parcelas = somaJanela(cv); const naPlanilha = CF.fixo(parcelas.reduce((a, x) => a + x.v, 0));
    const anterior = linha ? CF.fixo(somaJanela(menos(cv, 12)).reduce((a, x) => a + x.v, 0)) : 0;
    const pelaUltima = CF.fixo(((+it.ultimo || 0) || anterior) * (1 + (+it.reaj || 0) / 100));
    const est = naPlanilha > 0 ? naPlanilha : pelaUltima;
    if (!(naPlanilha > 0)) parcelas = est > 0 ? [{ ym: cv, v: est }] : [];
    // parcelas do mês ativo (ou anteriores) já são contas a pagar agora: não entram no "separar"
    const fl = ym => { const v = naPlanilha > 0 && typeof folga === 'function' ? folga(ym) : null; return typeof v === 'number' && isFinite(v) ? v : null; };
    const cobertas = [];
    const futuras = parcelas.filter(x => x.ym > A).sort((a, b) => a.ym < b.ym ? -1 : 1).map(x => { const f = fl(x.ym); if (f == null) return x; const precisa = CF.fixo(Math.max(0, Math.min(x.v, -f))); if (precisa < x.v - 0.005) cobertas.push({ ym: x.ym, v: CF.fixo(x.v - precisa) }); return { ym: x.ym, v: precisa, total: x.v }; }).filter(x => x.v > 0.005), jaNoMes = CF.fixo(parcelas.filter(x => x.ym <= A).reduce((a, x) => a + x.v, 0));
    let acum = 0, porMes = 0; for (const x of futuras) { acum += x.v; porMes = Math.max(porMes, (acum - saldo) / (dif(A, x.ym) + 1)); }
    const totalFut = CF.fixo(futuras.reduce((a, x) => a + x.v, 0)), falta = Math.max(0, CF.fixo(totalFut - saldo));
    return { real, cv, n: futuras.length ? dif(A, futuras[0].ym) + 1 : 1, est, base: naPlanilha > 0 ? 'planilha' : 'ultima', naPlanilha, pelaUltima, anterior, saldo, falta, jaNoMes, parcelas, cobertas, porMes: falta > 0 ? CF.fixo(Math.ceil(Math.max(0, porMes) * 100) / 100) : 0, ideal: CF.fixo(est / 12), linha };
  }
  /* ---------- EMPRÉSTIMOS: descobrir o que falta (juros ao mês, saldo, nº de parcelas) ---------- */
  const pvDe = (pmt, i, n) => i ? pmt * (1 - Math.pow(1 + i, -n)) / i : pmt * n;
  function taxaImplicita(pv, pmt, n) { // juros ao mês (%) que fazem n parcelas de pmt valerem pv hoje
    if (!(pv > 0 && pmt > 0 && n > 0) || pmt * n <= pv) return pmt * n <= pv && pv > 0 ? 0 : null;
    let a = 0, b = 1; for (let k = 0; k < 200; k++) { const m = (a + b) / 2; if (pvDe(pmt, m, n) > pv) a = m; else b = m; } return Math.round((a + b) / 2 * 1e6) / 1e4;
  }
  const saldoPorParcelas = (pmt, taxa, n) => CF.fixo(pvDe(pmt, (+taxa || 0) / 100, n));
  function parcelasRestantes(pv, pmt, taxa) { const i = (+taxa || 0) / 100; if (!(pv > 0 && pmt > 0)) return 0; if (!i) return Math.ceil(pv / pmt - 1e-9); if (pmt <= pv * i) return null; return Math.ceil(-Math.log(1 - pv * i / pmt) / Math.log(1 + i) - 1e-9); }
  /* ---------- PLANO DA SOBRA: reserva → metas (na ordem) → investimentos ----------
     metas = [{ id, n, alvo, saldo, rend (% a.a. líquido), limite (R$/mês, opcional) }]
     sobras = [{ ym, v }] em ordem; depois do último mês repete a média dos 3 últimos (até 10 anos) só para estimar datas. */
  function planoSobra(metas, sobras, extra) {
    const out = metas.map(m => ({ id: m.id, n: m.n, alvo: +m.alvo || 0, saldo: +m.saldo || 0, r: CF.mensal(m.rend != null ? m.rend : 11), limite: +m.limite || 0, porMes: {}, conclui: null, estimado: false }));
    const inv = { porMes: {}, total: 0 }, ult = sobras.slice(-3).map(x => Math.max(0, x.v)), media = ult.length ? ult.reduce((a, b) => a + b, 0) / ult.length : 0;
    let ym = sobras.length ? sobras[0].ym : null; const N = sobras.length + (extra == null ? 120 : extra);
    out.forEach(m => { if (m.alvo > 0 && m.saldo >= m.alvo - 0.005) m.conclui = 'já'; });
    for (let k = 0; k < N && ym; k++) {
      const real = k < sobras.length; let d = real ? Math.max(0, sobras[k].v) : media;
      for (const m of out) { m.saldo *= 1 + m.r; if (!m.conclui && m.alvo > 0 && m.saldo >= m.alvo - 0.005) { m.conclui = ym; m.estimado = !real; } }
      for (const m of out) {
        if (d <= 0.004) break; if (m.conclui || !(m.alvo > 0)) continue;
        let x = Math.min(d, Math.max(0, m.alvo - m.saldo)); if (m.limite > 0) x = Math.min(x, m.limite); x = CF.fixo(x);
        if (x > 0) { m.saldo += x; d -= x; if (real) m.porMes[ym] = x; if (m.saldo >= m.alvo - 0.005) { m.conclui = ym; m.estimado = !real; } }
      }
      if (d > 0.004 && real) { inv.porMes[ym] = CF.fixo(d); inv.total = CF.fixo(inv.total + d); }
      if (!real && out.every(m => m.conclui || !(m.alvo > 0) || (m.limite > 0 && false))) break;
      ym = CF.nextYm(ym);
    }
    const somaLimites = out.filter(m => !m.conclui && m.alvo > 0 && m.limite > 0).reduce((a, m) => a + m.limite, 0);
    return { metas: out.map(m => ({ id: m.id, n: m.n, alvo: m.alvo, porMes: m.porMes, conclui: m.conclui, estimado: m.estimado })), invest: inv, media: CF.fixo(media), somaLimites: CF.fixo(somaLimites) };
  }
  Object.assign(CF, { planoSobra, taxaImplicita, saldoPorParcelas, parcelasRestantes, faturaDe, resumoCartao, porCategoria, valorCarro, indicadores, aplicarCenario, resumoCenario, financiar, planejarCompra, mensal, contaDoAno });
  Object.assign(CF, { AUTO, TIPOS_EMP, empsAtivos, ordemEmps, ordemFila, pausada, sugerido, anoJanela, proxVenc, parcelasDoFin, parcelasDe, temParcelas, quitarHoje, calc, valor, valorLinha, valorEfetivo, situacao, efetivo, parcelaDe, findLine, jurosSoParcelas });
})(window.CF);
