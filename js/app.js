/* Controle Financeiro — telas (v9) *
   Usa CF (nucleo.js), CF.calc (motor.js) e CF.dados (dados.js). */
(function (CF) {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const { esc, f, f0, fs, ml, nomeMes, nextYm, pagoEm, NUM, uid } = CF;
  const D = CF.dados;
  const cls = n => n < -0.005 ? 'neg' : n > 0.005 ? 'pos' : '';
  const ICON_TELA = {
    mercado: '<path d="M3 4h2l2.4 11h11l2-8H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    mes: '<path d="M4 6h16v14H4z"/><path d="M4 10h16M9 3v4M15 3v4M8.5 15l2 2 4-4"/>',
    painel: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    meses: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 4v16M15 4v16"/>',
    cartoes: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    quitacao: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    dividas: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    metas: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    ir: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
    pendencias: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
    simulador: '<path d="M6 3v6a6 6 0 0 0 12 0V3M6 21h12M12 15v6"/>'
  };
  { const mb = document.getElementById('mais-b'), mm = document.getElementById('mais-m'); if (mb) { mb.onclick = e => { e.stopPropagation(); const on = !mm.classList.contains('on'); mm.classList.toggle('on', on); mb.setAttribute('aria-expanded', on); if (on) mm.querySelector('a').focus(); }; document.addEventListener('click', e => { if (!e.target.closest('.mais-w')) { mm.classList.remove('on'); mb.setAttribute('aria-expanded', 'false'); } }); mm.addEventListener('keydown', e => { if (e.key === 'Escape') { mm.classList.remove('on'); mb.setAttribute('aria-expanded', 'false'); mb.focus(); } }); } }
  $$('#tabs a[data-v]').forEach(a => { const p = ICON_TELA[a.dataset.v]; if (p) a.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg><span>' + a.textContent + '</span>'; });
  const ICON = {
    info: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
    ok: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/></svg>',
    lixo: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>',
    lapis: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4"/></svg>',
    auto: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>',
    mais: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>',
    escudo: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/></svg>',
    lua: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
    sol: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    contraste: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>',
    menu: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    ajuda: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17v.5"/></svg>',
    mover: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    alerta: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l10 18H2L12 3z"/><path d="M12 10v5M12 18v.5"/></svg>'
  };

  let S = null, R = null, sel = null, view = 'mes', salvando = false, denovo = false, avisosValid = [], verArq = false;
  let H = CF.hoje(20);
  const estreito = () => window.innerWidth < 700;
  let eraEstreito = estreito();
  window.addEventListener('resize', () => { if (estreito() !== eraEstreito) { eraEstreito = estreito(); if (S) render(); } });

  /* ---------- estado ---------- */
  function commit(fn, msg) {
    if (D.soLeitura()) { toast('Esta janela está só para leitura (o app está aberto em outra janela).'); render(); return; }
    D.antesDeMudar(S); fn(S); S.groups.forEach(g => { if (g.cartao) CF.ordenarCartao(g, S.months); });   // cartões sempre em ordem: parceladas, recorrentes, à vista
    if (msg && !/^(Pago|Recebido|Lançado|Linha criada|Alteração|Refeito|Pendência)/.test(msg)) { S.diario.push({ em: Date.now(), t: msg }); if (S.diario.length > 300) S.diario.shift(); }
    salvar(); render(); if (msg) toast(msg);
  }
  function trocarEstado(novo, msg) { S = CF.migrar(novo); salvar(); render(); if (msg) toast(msg); }
  $('#undo').onclick = () => { if (D.soLeitura()) return; const v = D.desfazer(S); if (!v) return toast('Nada para desfazer'); trocarEstado(v, 'Alteração desfeita'); };
  $('#redo').onclick = () => { if (D.soLeitura()) return; const v = D.refazer(S); if (!v) return toast('Nada para refazer'); trocarEstado(v, 'Refeito'); };
  document.addEventListener('keydown', e => {
    const tipo = (e.target.tagName || '').toLowerCase(), editando = tipo === 'input' || tipo === 'textarea' || tipo === 'select';
    if (!editando && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); $('#undo').click(); }
    if (!editando && (e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) { e.preventDefault(); $('#redo').click(); }
  });
  function setSt(t, ruim) { const s = $('#st'); s.textContent = t; s.classList.toggle('ruim', !!ruim); }
  async function salvar() {
    if (D.soLeitura()) return;
    if (D.foiApagado()) { D.gravarLocal(S); return; }   // dispara o recomeço; não grava
    const r = await D.gravarLocal(S); if (!r.ok) setSt('Não salvou no navegador', true);
    const a = D.arquivo();
    if (!a.tem || !a.ok) { if (r.ok) setSt(a.tem ? 'Salvo no navegador · arquivo desconectado' : 'Salvo ✓', a.tem); faixa(); return; }
    if (salvando) { denovo = true; return; } salvando = true; setSt('Salvando…');
    try { await D.arquivoGravar(S); setSt('Salvo no navegador e no arquivo ✓'); } catch (e) { setSt('Não salvou no arquivo — faça um Backup', true); console.warn(e); }
    salvando = false; if (denovo) { denovo = false; salvar(); }
  }
  /* aviso de um botão que deixa a janela aberta (faltou preencher algo): aparece dentro dela, perto do botão, e não lá embaixo da tela */
  let avisoModal = null;
  function avisoNaJanela(o, t) {
    const md = o.querySelector('.md'); if (!md || !md.isConnected) return toast(t);
    let av = md.querySelector('.md-aviso'); if (!av) { av = document.createElement('p'); av.className = 'md-aviso'; av.setAttribute('role', 'alert'); md.querySelector('.acts').before(av); }
    av.textContent = '⚠ ' + t; av.classList.remove('pisca'); void av.offsetWidth; av.classList.add('pisca');
    if (/^(Diga|Informe|Preencha|Digite|Coloque|Escreva)/.test(t)) { const vazio = [...md.querySelectorAll('input[type=text],input:not([type]),input[type=number],input[type=password],textarea')].find(i => i.offsetParent && !i.value.trim()); if (vazio) { vazio.classList.add('erro'); vazio.focus(); vazio.addEventListener('input', () => vazio.classList.remove('erro'), { once: true }); } }
    md.addEventListener('input', () => { const x = md.querySelector('.md-aviso'); if (x) x.remove(); }, { once: true });
  }
  function toast(t) {
    if (avisoModal) { avisoModal.msg = t; return; }
    $$('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 3500); }
  function modal(title, body, acts, onOpen) {
    const volta = document.activeElement, o = document.createElement('div'); o.className = 'ov';
    o.innerHTML = '<div class="md" role="dialog" aria-modal="true" aria-labelledby="mdt"><h3 id="mdt">' + esc(title) + '</h3><div class="mb">' + body + '</div><div class="acts"></div></div>';
    const a = o.querySelector('.acts'); const fechar = () => { document.removeEventListener('keydown', k); const sai = o.classList.contains('lado'); if (sai && !o.classList.contains('saindo')) { o.classList.add('saindo'); setTimeout(() => o.remove(), 500); } else o.remove(); if (volta && document.contains(volta)) volta.focus(); };
    function k(e) { if (e.key === 'Escape') fechar(); }
    (acts || [{ t: 'Fechar' }]).forEach(b => { const x = document.createElement('button'); x.textContent = b.t; if (b.c) x.className = b.c; x.onclick = () => { avisoModal = { o, msg: null }; let r; try { r = b.fn ? b.fn(o) : undefined; } finally { const av = avisoModal; avisoModal = null; if (r === false && av.msg) avisoNaJanela(o, av.msg); else if (av.msg) toast(av.msg); } if (r === false) return; fechar(); }; a.appendChild(x); });
    let comecouFora = false; o.addEventListener('pointerdown', e => { comecouFora = e.target === o; }); o.addEventListener('click', e => { if (e.target === o && comecouFora) fechar(); comecouFora = false; }); /* só fecha se o clique começou E terminou fora da janela (arrastar/selecionar texto não fecha) */ document.addEventListener('keydown', k);
    document.body.appendChild(o); if (onOpen) onOpen(o, fechar);
    const fi = o.querySelector('input:not([type=checkbox]),select') || o.querySelector('.acts button:last-child'); if (fi) fi.focus(); return o;
  }
  const confirma = (t, txt, ok, fn) => modal(t, '<p>' + txt + '</p><p class="small mute">Dá para desfazer com ↶ Desfazer (Ctrl+Z).</p>', [{ t: 'Cancelar' }, { t: ok, c: 'pri', fn }]);
  const opts = (M, v) => M.map(ym => `<option value="${ym}" ${ym === v ? 'selected' : ''}>${ml(ym)}</option>`).join('');
  /* lê um número digitado; avisa se não entendeu ou se fez conta */
  function lerCampo(inp, permitirNeg) {
    const r = CF.lerNumero(inp.value);
    if (!r.ok) { toast('Não entendi "' + inp.value + '". Use, por exemplo, 1.500,00 ou 100+43.'); return null; }
    if (r.valor < 0 && !permitirNeg) { toast('Valor negativo não é aceito aqui.'); return null; }
    if (r.conta) toast('Entendi: ' + f(r.valor));
    return r.valor;
  }

  $('#busca').onclick = () => S && buscar();
  $('#ajuda').onclick = () => { location.hash = 'ajuda'; };
  $('#bloq').onclick = () => { if (D.protegido()) bloquearAgora(); else if (S) configurarProtecao(); };
  /* ---------- tema: lua escurece, sol clareia; botão ◐ liga/desliga o alto contraste ---------- */
  let tema = D.lsGet('cfcm:tema') || 'auto', antesContraste = D.lsGet('cfcm:tema0') || 'auto';
  const escuroSistema = () => matchMedia('(prefers-color-scheme: dark)').matches;
  function aplicaTema() {
    if (tema === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme = tema;
    const escuro = tema === 'escuro' || tema === 'contraste' || (tema === 'auto' && escuroSistema());
    const bt = $('#tema'); bt.innerHTML = escuro ? ICON.sol : ICON.lua; bt.title = escuro ? 'Clarear (tema claro)' : 'Escurecer (tema escuro)'; bt.setAttribute('aria-label', bt.title); bt.disabled = tema === 'contraste';
    const bc = $('#contraste'); bc.innerHTML = ICON.contraste; bc.setAttribute('aria-pressed', tema === 'contraste'); bc.title = tema === 'contraste' ? 'Desligar o alto contraste' : 'Ligar o alto contraste (fundo preto, letras brancas e amarelas)'; bc.setAttribute('aria-label', bc.title);
    D.lsSet('cfcm:tema', tema);
  }
  $('#tema').onclick = () => { const escuro = tema === 'escuro' || (tema === 'auto' && escuroSistema()); tema = escuro ? 'claro' : 'escuro'; aplicaTema(); toast(escuro ? 'Tema claro' : 'Tema escuro'); };
  $('#contraste').onclick = () => { if (tema === 'contraste') tema = antesContraste; else { antesContraste = tema; D.lsSet('cfcm:tema0', tema); tema = 'contraste'; } aplicaTema(); toast(tema === 'contraste' ? 'Alto contraste ligado' : 'Alto contraste desligado'); };
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', aplicaTema);
  aplicaTema();

  /* ---------- botão "voltar" do celular: fecha a gaveta ou a janela aberta, em vez de sair do app ----------
     Enquanto há algo aberto, fica um passo "guarda" no histórico; o voltar consome esse passo e fecha o que estiver por cima. */
  const temCamada = () => document.body.classList.contains('gaveta') || !!document.querySelector('.ov:not(.saindo)');
  const ehGuarda = () => !!(history.state && history.state.cfGuarda);
  const guardar = () => { try { if (!ehGuarda()) history.pushState({ cfGuarda: 1 }, ''); } catch (e) { } };
  let tGuarda = 0;
  const soltarGuarda = () => { clearTimeout(tGuarda); tGuarda = setTimeout(() => { if (!temCamada() && ehGuarda()) { try { history.back(); } catch (e) { } } }, 350); };
  window.addEventListener('popstate', () => {
    if (document.body.classList.contains('gaveta')) gaveta(false, true);
    else { const ovs = $$('.ov:not(.saindo)'); if (ovs.length) { const o = ovs[ovs.length - 1], bt = [...o.querySelectorAll('.acts button')].find(b => /^(cancelar|fechar|agora não)$/i.test(b.textContent.trim())); if (bt) bt.click(); else o.remove(); } }
    if (temCamada()) guardar();
  });
  new MutationObserver(ms => { if (ms.some(m => [...m.removedNodes].some(n => n.classList && n.classList.contains('ov')))) soltarGuarda(); if (ms.some(m => [...m.addedNodes].some(n => n.classList && n.classList.contains('ov')))) guardar(); }).observe(document.body, { childList: true });
  /* ---------- menu em gaveta (celular / tela estreita) ---------- */
  const gaveta = (abrir, peloVoltar) => { document.body.classList.toggle('gaveta', abrir); $('#menu').setAttribute('aria-expanded', abrir); if (abrir) { guardar(); const a = $('#tabs a.on') || $('#tabs a'); a && a.focus(); } else if (!peloVoltar) soltarGuarda(); };
  $('#menu').onclick = () => gaveta(!document.body.classList.contains('gaveta'));
  $('#veu').onclick = () => gaveta(false);
  $('#tabs').addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    // trocar de aba pela gaveta: o passo "guarda" vira a aba nova (o voltar depois leva à aba anterior)
    if (a && ehGuarda() && document.body.classList.contains('gaveta')) { e.preventDefault(); document.body.classList.remove('gaveta'); $('#menu').setAttribute('aria-expanded', false); try { history.replaceState(null, '', a.getAttribute('href')); } catch (er) { } window.dispatchEvent(new HashChangeEvent('hashchange')); return; }
    if (e.target.closest('a,button')) gaveta(false);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('gaveta')) gaveta(false); });
  $$('[data-dup]').forEach(b => b.onclick = () => { gaveta(false); $('#' + b.dataset.dup).click(); });

  /* ---------- faixa de avisos fixa (só leitura, arquivo, dados corrigidos) ---------- */
  function faixa() {
    const a = D.arquivo(), itens = [];
    if (D.soLeitura()) itens.push(`<div class="fx bad">${ICON.alerta}<span>O app está aberto em <b>outra janela</b>. Esta fica só para leitura, para uma não apagar o que a outra gravou.</span><button id="fx-assumir" class="pri">Usar esta janela</button></div>`);
    if (a.tem && !a.ok) itens.push(`<div class="fx">${ICON.alerta}<span>O arquivo <b>${esc(a.nome)}</b> está desconectado: as mudanças estão indo só para o navegador.</span><button id="fx-rcn" class="pri">Reconectar arquivo</button></div>`);
    if (avisosValid.length) itens.push(`<div class="fx">${ICON.escudo}<span>Corrigi ${avisosValid.length} dado(s) inválido(s) ao abrir: ${esc(avisosValid.slice(0, 3).join('; '))}${avisosValid.length > 3 ? '…' : ''}</span><button id="fx-ok">Entendi</button></div>`);
    $('#faixa').innerHTML = itens.join('');
    const b1 = $('#fx-assumir'); if (b1) b1.onclick = async () => { D.assumir(); const c = await D.carregar(); if (c) S = CF.migrar(c.st); faixa(); render(); toast('Agora esta janela grava; a outra ficou só para leitura.'); };
    const b2 = $('#fx-rcn'); if (b2) b2.onclick = reconectar;
    const b3 = $('#fx-ok'); if (b3) b3.onclick = () => { avisosValid = []; faixa(); };
  }
  async function reconectar() {
    try {
      if (await D.arquivoReconectar() !== 'granted') return;
      const d = await D.arquivoLer(), c = await D.carregar();
      if (d && (d.savedAt || 0) > ((c && c.em) || 0)) { await D.copia(S, 'antes de carregar do arquivo'); S = CF.migrar(d.state); D.gravarLocal(S); toast('Dados carregados do arquivo (o arquivo era mais novo).'); }
      else await salvar();
      faixa(); render();
    } catch (e) { toast('Não consegui abrir o arquivo.'); }
  }

  /* ---------- etapas da fila ---------- */
  function etapas() {
    const E = [], ab = S.dividas.filter(d => d.st !== 'quitada');
    ab.filter(d => d.prio).forEach(d => E.push({ n: '⚡ ' + d.n, q: R.pagaEm[d.id], neg: 1 }));   // oportunidades vêm antes
    const qd = { car: () => ({ n: NF(), q: R.quit }), cons: () => ({ n: 'Consignado', q: R.quitCons }) };
    ['car', 'cons'].filter(id => S[id].tem !== false && !R.ordem.includes(id)).forEach(id => E.push(qd[id]()));   // já quitados
    R.ordem.forEach(id => E.push(qd[id] ? qd[id]() : { n: nomeEmp(id), q: R.quitEmp[id] }));   // na ordem da sobra
    ab.filter(d => !d.prio).forEach(d => E.push({ n: d.n, q: R.pagaEm[d.id], neg: 1 })); return E;
  }
  function trilha() {
    const M = S.months;
    return `<ol class="trilha">${etapas().map((x, i) => `<li class="${x.q ? (x.q <= sel ? 'feito' : 'prev') : 'longe'} ${x.neg ? 'tn' : ''}"><span class="pt">${x.q && x.q <= sel ? '✓' : i + 1}</span><b>${esc(x.n)}</b><small>${x.q ? (x.q <= sel ? 'quitado em ' : 'previsto ') + ml(x.q) : 'depois de ' + ml(M[M.length - 1])}</small></li>`).join('')}<li class="${R.fimNeg ? 'meta' : 'longe'}"><span class="pt">★</span><b>Livres!</b><small>${R.fimNeg ? 'a partir de ' + ml(nextYm(R.fimNeg)) + ': metas' : 'depois do período'}</small></li></ol>`;
  }

  /* ---------- ESTE MÊS (tela principal do dia a dia) ---------- */
  function itensDoMes(ym) {
    const out = [], ent = [];
    S.groups.forEach(g => g.lines.forEach(l => {
      if (l.car === 'neg') {
        R.neg[ym].pagas.forEach(d => { const p = +d.oferta || 0, pl = { id: 'neg_' + d.id, v: {} }; out.push({ key: pl.id, n: (p ? 'Acordo ' : 'Pedir baixa: ') + d.n, g, d: null, auto: true, sit: CF.situacao(S, pl, ym, p) }); });
        return;
      }
      const auto = CF.AUTO.includes(l.car), prev = auto ? CF.valor(R, l, ym) : CF.valorLinha(l, ym);
      const sit = CF.situacao(S, l, ym, prev);
      if (prev < 0.005 && sit.estado === 'nada') return;
      const it = { key: l.id, n: l.n, xn: CF.parcelaDe(l, ym), g, d: l.d, l, auto, rec: !!l.rec, sit };
      (g.tipo === 'in' ? ent : out).push(it);
    }));
    return { out, ent };
  }
  const RECEB_OPC = [['util', 'Nº dia útil do mês seguinte'], ['dia', 'Dia fixo do mês seguinte'], ['diaMesmo', 'Dia fixo do próprio mês'], ['ultimo', 'Último dia do próprio mês'], ['semana', 'Toda semana (apps de entrega e corrida)'], ['varia', 'Varia, sem data certa (bicos)']];
  const SEM_OPC = (n) => CF.DIAS_SEM.map((d, i) => `<option value="${i}" ${+n === i ? 'selected' : ''}>${d}</option>`).join('');
  const htmlReceb = (r, pre) => { r = r || { tipo: 'dia', n: S ? S.diaPgto : 5 }; return `<label>Quando o dinheiro cai<select id="${pre}rt">${RECEB_OPC.map(([k, t]) => `<option value="${k}" ${k === r.tipo ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label id="${pre}rnl" ${r.tipo === 'ultimo' || r.tipo === 'varia' || r.tipo === 'semana' ? 'hidden' : ''}><span>${r.tipo === 'util' ? 'Qual dia útil (ex.: 5)' : 'Dia'}</span><input type="text" class="in" id="${pre}rn" inputmode="numeric" value="${r.tipo === 'semana' ? 5 : r.n || 5}"></label><label id="${pre}rwl" ${r.tipo === 'semana' ? '' : 'hidden'}>Dia da semana<select id="${pre}rw">${SEM_OPC(r.tipo === 'semana' ? r.n : 5)}</select></label>`; };
  const ligarReceb = (o, pre) => { const t = o.querySelector('#' + pre + 'rt'), l = o.querySelector('#' + pre + 'rnl'), w = o.querySelector('#' + pre + 'rwl'); if (t) t.addEventListener('change', () => { l.hidden = ['ultimo', 'varia', 'semana'].includes(t.value); if (w) w.hidden = t.value !== 'semana'; l.firstElementChild.textContent = t.value === 'util' ? 'Qual dia útil (ex.: 5)' : 'Dia'; }); };
  const lerReceb = (o, pre) => { const t = o.querySelector('#' + pre + 'rt'); if (!t) return null; if (t.value === 'semana') return { tipo: 'semana', n: +o.querySelector('#' + pre + 'rw').value }; return { tipo: t.value, n: Math.max(1, Math.min(31, parseInt(o.querySelector('#' + pre + 'rn').value, 10) || 5)) }; };
  const recebeFixo = l => !(l.receb && (l.receb.tipo === 'semana' || l.receb.tipo === 'varia'));
  // texto "com os salários de 30/11 e 05/12" para uma competência
  function salariosDe(ym) {
    const ls = S.groups.filter(g => g.tipo === 'in').flatMap(g => g.lines).filter(l => !/extra|eventual/i.test(l.n) && recebeFixo(l) && (CF.valorLinha(l, ym) > 0)), ds = [...new Set(ls.map(l => CF.dataReceb(l, ym, S.diaPgto)).sort((a, b) => a - b).map(CF.ddmm))];
    return ds.length ? ds.join(' e ') : CF.pagoEm(ym, S.diaPgto);
  }
  function vencimento(it, ym) {
    if (it.g.tipo === 'in' && it.l && it.l.receb && it.l.receb.tipo === 'varia') return { txt: 'sem data certa', atras: false, dias: null };
    if (it.g.tipo === 'in' && it.l && it.l.receb && it.l.receb.tipo === 'semana') return { txt: 'toda ' + CF.DIAS_SEM[+it.l.receb.n].replace('-feira', ''), atras: false, dias: null };
    if (it.g.tipo === 'in' && it.l) { const dt = CF.dataReceb(it.l, ym, S.diaPgto), hj = new Date(); hj.setHours(0, 0, 0, 0); const dias = Math.round((dt - hj) / 864e5); return { txt: 'cai em ' + CF.ddmm(dt), atras: dias < -2, dias }; }
    const pay = nextYm(ym), dia = (it.g.cartao && it.g.cartao.venc) || it.d;
    if (!dia) return { txt: 'sem vencimento', atras: false, dias: null };
    const venc = new Date(+pay.slice(0, 4), +pay.slice(5) - 1, dia), hj = new Date(); hj.setHours(0, 0, 0, 0);
    const dias = Math.round((venc - hj) / 864e5);
    return { txt: (it.g.cartao ? 'fatura vence ' : 'vence ') + String(dia).padStart(2, '0') + '/' + pay.slice(5), atras: dias < 0, dias };
  }
  /* compras no cartão não vencem uma a uma: viram um item só, "Fatura <cartão>", com o vencimento do cartão e o total em aberto */
  function porFatura(lista) {
    const fora = [], fat = {};
    lista.forEach(x => { if (!x.g.cartao) return fora.push(x); const f_ = fat[x.g.id] || (fat[x.g.id] = { key: 'fat_' + x.g.id, n: 'Fatura ' + x.g.n.replace(/^Cart[aã]o\s*—\s*/i, ''), g: x.g, d: null, sit: { estado: 'aberto', falta: 0, prev: 0, pago: 0 } }); f_.sit.falta += x.sit.falta || 0; f_.sit.prev += x.sit.prev || 0; });
    return fora.concat(Object.values(fat));
  }
  function alertasMes(ym, it) {
    const a = [], aberto = x => x.sit.estado !== 'pago';
    const abertas = porFatura(it.out.filter(aberto));
    const atras = abertas.filter(x => vencimento(x, ym).atras);
    if (atras.length) a.push({ n: 'urg', t: `<b>${atras.length} conta(s) com vencimento passado</b>: ${atras.map(x => esc(x.n)).join(', ')}. Se já pagou, toque em <b>Paguei</b>.` });
    abertas.filter(x => { const v = vencimento(x, ym); return v.dias !== null && v.dias >= 0 && v.dias <= 3; }).forEach(x => { const v = vencimento(x, ym); a.push({ n: v.dias <= 1 ? 'urg' : 'ate', t: `<b>${esc(x.n)}</b> vence ${v.dias === 0 ? '<b>hoje</b>' : v.dias === 1 ? '<b>amanhã</b>' : 'em ' + v.dias + ' dias'} (${f(x.sit.falta)}).` }); });
    const pay = nextYm(ym);
    { const nr = it.ent.filter(x => aberto(x) && x.l && vencimento(x, ym).atras); if (nr.length) a.push({ n: 'ate', t: `Ainda não marcado como recebido: <b>${nr.map(x => esc(x.n) + ' (' + vencimento(x, ym).txt + ')').join(', ')}</b>. Se já caiu, toque em <b>Recebi</b>.` }); }
    it.out.filter(x => x.sit.estado === 'pago' && x.sit.prev > 0 && x.sit.dif > Math.max(1, x.sit.prev * 0.05)).forEach(x => a.push({ n: 'inf', t: `${esc(x.n)}: pago <b>${f(x.sit.dif)} a mais</b> que o previsto.` }));
    const lb = +D.lsGet('cf_backup') || 0; if (!D.arquivo().tem && Date.now() - lb > 14 * 864e5) a.push({ n: 'ate', ic: 'escudo', t: `Seus dados estão <b>só no navegador</b>. Se ele for limpo, perde tudo. Leva 1 minuto para guardar uma cópia na pasta do app.`, b: ['Proteger agora', 'guia-arq'] });
    const pagos = it.out.filter(x => x.sit.estado === 'pago' && !x.auto), dif = pagos.reduce((s, x) => s + x.sit.dif, 0);
    if (pagos.length && Math.abs(dif) >= 1) a.push({ n: dif < 0 ? 'ok' : 'inf', t: `Nas contas já pagas, saiu <b>${f(Math.abs(dif))} ${dif > 0 ? 'a mais' : 'a menos'}</b> do que o previsto.` });
    return a;
  }
  const NIVEIS = { urg: ['Urgente', 'alerta', 0], ate: ['Atenção', 'alerta', 1], inf: ['Informação', 'info', 2], ok: ['Boa notícia', 'ok', 3] };
  /* sanfona do Este mês: mesma cara da aba Meses e do Painel; cada bloco abre/fecha sozinho e o app lembra */
  const emEstado = () => { try { return JSON.parse(D.lsGet('cfcm:emsec') || '{}'); } catch (e) { return {}; } };
  function secEm(k, cor, titulo, direita, corpo, padrao) {
    const st = emEstado(), aberto = k in st ? st[k] : padrao;
    return `<details class="pn-sec em-sec" data-em="${k}" style="--pc:${cor}" ${aberto ? 'open' : ''}><summary class="pn-h"><i class="chev" aria-hidden="true"></i><span><h2>${titulo}</h2></span>${direita ? `<span class="em-dir">${direita}</span>` : ''}</summary><div class="pn-c">${corpo}</div></details>`;
  }
  document.addEventListener('toggle', e => { const d = e.target; if (!d.matches || !d.matches('details[data-em]')) return; const st = emEstado(); if (st[d.dataset.em] === d.open) return; st[d.dataset.em] = d.open; D.lsSet('cfcm:emsec', JSON.stringify(st)); }, true);
  function quadroAvisos(lista) {
    if (!lista.length) return '';
    lista = lista.slice().sort((x, y) => NIVEIS[x.n][2] - NIVEIS[y.n][2]);
    const cont = Object.keys(NIVEIS).map(k => [k, lista.filter(x => x.n === k).length]).filter(([, c]) => c);
    const MAX = 4, item = (x, i) => `<li class="avq av-${x.n}" ${i >= MAX ? 'data-extra hidden' : ''}><span class="avq-ic">${ICON[x.ic || NIVEIS[x.n][1]] || ICON.alerta}</span><div class="avq-t"><span class="avq-n">${NIVEIS[x.n][0]}</span><p>${x.t}</p></div>${x.b ? `<button class="${x.n === 'urg' || x.n === 'ate' ? 'pri' : ''}" data-avq="${x.b[1]}">${x.b[0]}</button>` : ''}</li>`;
    return secEm('avisos', '#d97706', `Avisos <span class="cont">${lista.length}</span>`, `<span class="row avq-cont">${cont.map(([k, c]) => `<span class="chip av-${k}">${c} ${NIVEIS[k][0].toLowerCase()}</span>`).join('')}</span>`,
      `<div class="quadro-av"><ul class="avq-l">${lista.map(item).join('')}</ul>${lista.length > MAX ? `<button class="lnk" id="avq-mais">Ver mais ${lista.length - MAX} aviso(s)</button>` : ''}</div>`, true);
  }
  function ligarAvisos() {
    $$('[data-avq]').forEach(b => b.onclick = () => { const a = b.dataset.avq; if (a === 'guia-arq') guiaArquivo(); else if (a === 'plano') separarPlano(); else if (a.startsWith('#')) location.hash = a.slice(1); });
    const m = $('#avq-mais'); if (m) m.onclick = () => { $$('.avq[data-extra]').forEach(e => e.hidden = false); m.remove(); };
  }
  CF.guiaArquivo = () => guiaArquivo();
  function guiaArquivo() {
    const sup = D.arquivo().suportado;
    modal('Guardar os dados num arquivo seguro', `<div class="passos">
      <p><b>Por que isso é importante?</b> Hoje tudo fica guardado <b>dentro do navegador</b>. Se alguém limpar o histórico ("cookies e dados de sites"), usar um programa de limpeza ou trocar de computador, os dados <b>somem</b>. Com o arquivo <b>meus-dados.json</b>, o app grava uma cópia sozinho, a cada mudança, numa pasta que vocês escolhem. Se o navegador for limpo, é só abrir o app e restaurar desse arquivo.</p>
      ${sup ? `<ol class="passo-l">
        <li><b>Clique em "Escolher onde salvar"</b> aqui embaixo. Vai abrir a janela do Windows para salvar um arquivo.</li>
        <li><b>Vá até a pasta do app</b>: no lado esquerdo clique em <b>Documentos</b> e depois abra a pasta <b>ControleFinanceiro</b> (a mesma onde está o index.html). <span class="mute">Não deixe em Downloads: essa pasta costuma ser limpa.</span></li>
        <li><b>Mantenha o nome</b> <code>meus-dados.json</code> e clique em <b>Salvar</b>.</li>
        <li>Se o navegador perguntar se o site pode <b>editar o arquivo</b>, clique em <b>Permitir</b> (ou "Editar arquivos").</li>
        <li>Pronto: no topo vai aparecer "Salvo ✓" e o aviso some. Se usar OneDrive, a pasta Documentos já vai para a nuvem junto.</li></ol>
        <p class="small mute">Abrindo o app pelo endereço da internet (GitHub), o caminho é o mesmo: o arquivo fica no <b>computador</b>, na pasta que vocês escolherem; nada vai para a internet.</p>`
      : `<p class="av">Este navegador não deixa gravar direto num arquivo. Use o <b>Edge</b> ou o <b>Chrome</b> (o atalho da área de trabalho já abre no Edge). Enquanto isso, em <b>Backup</b>, use "Baixar cópia" de vez em quando e mova o arquivo de Downloads para Documentos\\ControleFinanceiro.</p>`}</div>`,
      sup ? [{ t: 'Agora não' }, { t: 'Escolher onde salvar', c: 'pri', fn: () => { escolherArquivo(); } }] : [{ t: 'Entendi' }]);
  }
  function rMes() {
    const M = S.months, A = H.ativa; if (!M.includes(sel)) sel = M.includes(A) ? A : M[0];
    const k = M.indexOf(sel), it = itensDoMes(sel), pay = nextYm(sel);
    const ord = (a, b) => (a.d || 99) - (b.d || 99);
    const abertos = it.out.filter(x => x.sit.estado !== 'pago').sort(ord), pagas = it.out.filter(x => x.sit.estado === 'pago');
    const atras = abertos.filter(x => vencimento(x, sel).atras), aPagar = abertos.filter(x => !vencimento(x, sel).atras);
    const falta = abertos.reduce((s, x) => s + x.sit.falta, 0), jaPago = it.out.reduce((s, x) => s + x.sit.pago, 0);
    const entPrev = it.ent.reduce((s, x) => s + x.sit.prev, 0), entRec = it.ent.reduce((s, x) => s + x.sit.pago, 0);
    const total = falta + jaPago, pct = total ? jaPago / total * 100 : 0;
    const linhaConta = (x, tipo) => {
      const v = vencimento(x, sel), s = x.sit, entrada = tipo === 'ent';
      const info = s.estado === 'pago'
        ? `<span class="pos">✓ ${entrada ? 'Recebido' : 'Pago'}${s.pg.length && s.pg[s.pg.length - 1].d ? ' em ' + CF.dataBR(s.pg[s.pg.length - 1].d) : ''}</span>${Math.abs(s.dif || 0) > 0.005 ? ' · ' + f(s.pago) + ' (' + (s.dif > 0 ? '+' : '−') + f(Math.abs(s.dif)).replace('−', '') + ' do previsto)' : ''}`
        : s.estado === 'parcial' ? `<span class="warn">Parcial: ${f(s.pago)} de ${f(s.prev)} · falta ${f(s.falta)}</span>`
          : `<span class="${v.atras ? 'neg' : 'mute'}">${esc(v.txt)}${v.atras ? ' · venceu' : ''}</span>`;
      const botoes = s.estado === 'pago'
        ? `<button class="sec2" data-des="${esc(x.key)}" aria-label="Desmarcar ${esc(x.n)}">Desmarcar</button>`
        : `<button class="pri big" data-pag="${esc(x.key)}">${entrada ? 'Recebi' : 'Paguei'} ${f(s.falta)}</button><button class="sec2" data-out="${esc(x.key)}" aria-label="Outro valor para ${esc(x.n)}">Outro valor</button>`;
      return `<li class="cnt g-${esc(x.g.id)} ${s.estado}"><div class="cn"><b>${esc(x.n)}${x.xn ? ' <span class="xn">' + x.xn + '</span>' : ''}${x.rec ? ' <span class="xn" title="repete sozinho">↻</span>' : ''}</b>${tipo === 'grp' ? (x.auto ? '<small>calculado pela fila de quitação</small>' : '') : '<small>' + esc(x.g.n) + (x.auto ? ' · calculado' : '') + '</small>'}<small>${info}</small></div><div class="cv">${f(s.estado === 'pago' ? s.pago : s.prev)}</div><div class="cb">${botoes}</div></li>`;
    };
    const bloco = (titulo, lista, tipo, extra) => lista.length ? secEm('atrasadas', '#dc2626', `${titulo} <span class="cont">${lista.length}</span>`, `<b class="neg">${f(lista.reduce((a, x) => a + x.sit.falta, 0))}</b>`, `<ul class="contas">${lista.map(x => linhaConta(x, tipo)).join('')}</ul>`, true) : '';
    /* "A pagar" agrupado: cartões viram uma fatura com "Paguei a fatura toda"; o resto aberto */
    const blocoGrupos = (titulo, lista) => {
      if (!lista.length) return '';
      const grupos = S.groups.filter(g => lista.some(x => x.g === g));
      return secEm('apagar', '#ea580c', `${titulo} <span class="cont">${lista.length}</span>`, `<b>${f(lista.reduce((a, x) => a + x.sit.falta, 0))}</b>`, grupos.map(g => {
        const its = lista.filter(x => x.g === g), tot = its.reduce((a, x) => a + x.sit.falta, 0), cartao = /cart[aã]o/i.test(g.n), aberto = !cartao || its.length <= 2;
        return `<details class="gpm g-${esc(g.id)}" data-sf="em:${esc(g.id)}"><summary><span class="gn">${esc(g.n)}<small>${its.length} ${its.length > 1 ? 'itens' : 'item'}${g.cartao && g.cartao.venc ? ' · fatura vence ' + String(g.cartao.venc).padStart(2, '0') + '/' + nextYm(sel).slice(5) : ''}${cartao ? ' · toque para ver as compras' : ''}</small></span><span class="gt">${f(tot)}</span>${its.length > 1 ? `<button class="pri big" data-pgg="${esc(g.id)}">${cartao ? 'Paguei a fatura' : 'Paguei tudo'} ${f(tot)}</button>` : ''}</summary><ul class="contas">${its.map(x => linhaConta(x, 'grp')).join('')}</ul></details>`;
      }).join(''), true);
    };
    $('#v-mes').innerHTML = `
  <div class="hero"><div style="flex:1">
   <div class="row"><div class="mp"><button class="ico" id="em-p" aria-label="Mês anterior">◀</button><b>${esc(ml(sel))}</b><button class="ico" id="em-n" aria-label="Próximo mês">▶</button></div>
   <span class="tag">Contas de ${esc(nomeMes(sel))} · pagar com os salários de ${salariosDe(sel)}</span>${sel !== A && M.includes(A) ? '<button id="em-h">Ir para o mês atual</button>' : ''}</div>
   <h1 style="margin-top:12px">${abertos.length ? 'Falta pagar <span class="neg">' + f(falta) + '</span>' : it.out.length ? 'Tudo pago neste mês <span class="pos">✓</span>' : 'Nenhuma conta neste mês'}</h1>
   <p style="margin:6px 0 0">${abertos.length ? abertos.length + ' conta(s) em aberto · ' : ''}já pago: <b class="num">${f(jaPago)}</b>${entPrev ? ' · entradas recebidas: <b class="num">' + f(entRec) + '</b> de ' + f(entPrev) : ''}</p>
   <div class="bar big" style="margin-top:12px" role="progressbar" aria-label="Quanto já foi pago" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div></div>
   </div>
  ${quadrosResumo(sel)}
  ${sel === A ? linhaConferencia() : ''}
  ${primeirosPassos()}
  ${quadroAvisos([...alertaAnuais(sel), ...alertaPlano(sel), ...alertasMes(sel, it)])}
  ${secEm('cal', '#2440d8', `Calendário de ${esc(nomeMes(pay))}`, '<span class="small">vencimentos dia a dia</span>', `${calendarioHTML(sel)}<div class="row" style="margin-top:10px"><button id="em-ics">Lembretes no Outlook / celular (.ics)</button><span class="small mute">Avisa às 9h do dia anterior a cada vencimento em aberto.</span></div>`, false)}
  ${bloco('Atrasadas', atras, 'out', 'ruim')}
  ${blocoGrupos('A pagar', aPagar)}
  ${it.ent.length ? secEm('ent', '#13753f', `Entradas <span class="cont">${it.ent.length}</span>`, `<span class="small">${it.ent.filter(x => x.sit.estado !== 'pago').length ? it.ent.filter(x => x.sit.estado !== 'pago').length + ' a receber · ' : 'tudo recebido ✓ · '}</span><b>${f(entRec)}</b> <span class="small">de ${f(entPrev)}</span>`, `<ul class="contas">${it.ent.sort(ord).map(x => linhaConta(x, 'ent')).join('')}</ul>`, false) : ''}
  ${pagas.length ? secEm('pagas', '#0e7490', `Pagas <span class="cont">${pagas.length}</span>`, `<b>${f(pagas.reduce((s, x) => s + x.sit.pago, 0))}</b>`, `<ul class="contas">${pagas.map(x => linhaConta(x, 'out')).join('')}</ul>`, false) : ''}`;
    ligarAvisos();
    { const g1 = $('details.gpm[data-sf]'); sanfona('em', g1 ? g1.dataset.sf : null); }
    $('#em-p').onclick = () => { if (k > 0) { sel = M[k - 1]; render(); } }; $('#em-n').onclick = () => { if (k < M.length - 1) { sel = M[k + 1]; render(); } };
    if ($('#em-h')) $('#em-h').onclick = () => { sel = A; render(); };
    ligarDeslizeMeses($('#v-mes'));
    const achar = key => [...it.out, ...it.ent].find(x => x.key === key);
    $$('[data-pag]').forEach(b => b.onclick = () => { const x = achar(b.dataset.pag); pagar(x, x.sit.pg.length ? x.sit.falta : null, CF.hojeISO(), true); });
    $$('[data-out]').forEach(b => b.onclick = () => outroValor(achar(b.dataset.out)));
    $$('[data-pgg]').forEach(b => b.onclick = e => {
      e.preventDefault(); const g = S.groups.find(x => x.id === b.dataset.pgg), its = aPagar.filter(x => x.g === g), d = CF.hojeISO();
      commit(s => its.forEach(x => { const k = sel + '|' + x.key, r = s.real[k] || (s.real[k] = { pg: [], fim: false }); r.pg.push({ v: r.pg.length ? x.sit.falta : null, d }); r.fim = true; }), 'Pago: ' + g.n + ' (' + its.length + ' itens)');
    });
    $$('[data-des]').forEach(b => b.onclick = () => { const x = achar(b.dataset.des); commit(s => { delete s.real[sel + '|' + x.key]; }, '"' + x.n + '" voltou para em aberto'); });
    if ($('#em-ics')) $('#em-ics').onclick = () => exportarICS(sel);
    if ($('#em-conf')) $('#em-conf').onclick = () => conferirBanco(it);
    if ($('#em-conf2')) $('#em-conf2').onclick = () => conferirBanco(it);
  }
  /* primeiros passos: aparece para quem está começando e some quando tudo estiver feito (ou quando esconderem) */
  function primeirosPassos() {
    if (D.lsGet('cfcm:passos') === 'ok') return '';
    const temV = g => g.lines.some(l => S.months.some(m => valorDoMes(l, m) > 0.005));
    const p = [
      { ok: S.groups.some(g => g.tipo === 'in' && temV(g)), t: 'Colocar os salários e as outras entradas', ir: '#meses', b: 'Abrir Meses' },
      { ok: S.groups.filter(g => g.tipo === 'out' && !g.cartao).reduce((a, g) => a + g.lines.filter(l => S.months.some(m => valorDoMes(l, m) > 0.005)).length, 0) >= 3, t: 'Colocar as contas fixas (luz, água, internet…)', ir: '#meses', b: 'Abrir Meses' },
      { ok: S.groups.some(g => g.cartao) || D.lsGet('cfcm:semcartao') === '1', t: 'Cadastrar os cartões de crédito', ir: '#cartoes', b: 'Abrir Cartões', alt: 'Não uso cartão' },
      { ok: S.importados.length > 0, t: 'Importar a primeira fatura ou o extrato do banco (PDF)', ir: '#importar', b: 'Importar' }
    ], feitos = p.filter(x => x.ok).length;
    if (feitos === p.length) return '';
    return `<section class="card sec passos"><div class="row" style="justify-content:space-between"><h2>Primeiros passos <span class="cont">${feitos} de ${p.length}</span></h2><button class="lnk" id="ps-x">Esconder</button></div>
      <div class="bar" style="margin:6px 0 12px"><i style="width:${feitos / p.length * 100}%"></i></div>
      <ol class="passos-l">${p.map((x, i) => `<li class="${x.ok ? 'ok' : ''}"><span class="ps-n" aria-hidden="true">${x.ok ? '✓' : i + 1}</span><span class="ps-t">${x.t}${x.ok ? ' <small class="pos">feito</small>' : ''}</span>${x.ok ? '' : `${x.ir === '#importar' ? `<button data-ar="importar">${x.b}</button>` : `<a class="btn" href="${x.ir}">${x.b}</a>`}${x.alt ? `<button class="lnk" data-ps-alt="${i}">${x.alt}</button>` : ''}`}</li>`).join('')}</ol></section>`;
  }
  document.addEventListener('click', e => { if (e.target.closest('#ps-x')) { D.lsSet('cfcm:passos', 'ok'); render(); toast('Primeiros passos escondidos'); } else if (e.target.closest('[data-ps-alt]')) { D.lsSet('cfcm:semcartao', '1'); render(); } });
  /* Meses no computador: a tabela ocupa exatamente o resto da tela — a página não rola, só a tabela */
  function ajustarAlturaMeses() { const tw = $('#v-meses .tw'); if (!tw || view !== 'meses' || estreito()) return; const topo = tw.getBoundingClientRect().top + window.scrollY; let h = Math.max(320, innerHeight - topo - 10); tw.style.maxHeight = h + 'px'; const sobra = document.documentElement.scrollHeight - innerHeight; if (sobra > 0) tw.style.maxHeight = Math.max(320, h - sobra) + 'px'; }
  window.addEventListener('resize', () => ajustarAlturaMeses());
  /* navegação pelo teclado (Tab): só então a grade da linha acende com o foco */
  document.addEventListener('keydown', e => { if (e.key === 'Tab') document.body.classList.add('teclado'); });
  document.addEventListener('pointerdown', () => document.body.classList.remove('teclado'));
  /* ---------- CONFERIR COM O BANCO: o dinheiro de verdade bate com o do app? ---------- */
  function esperadoAgora(it) {
    const M = S.months, k = M.indexOf(sel), base = k > 0 ? R.acum[M[k - 1]] : (+S.saldoInicial || 0);
    const rec = it.ent.reduce((s, x) => s + x.sit.pago, 0), pago = it.out.reduce((s, x) => s + x.sit.pago, 0);
    return { base: CF.fixo(base), rec: CF.fixo(rec), pago: CF.fixo(pago), v: CF.fixo(base + rec - pago), mesAnt: k > 0 ? M[k - 1] : null };
  }
  function linhaConferencia() {
    const c = (S.confBanco || []).slice(-1)[0];
    if (!c) return '';
    const dias = Math.round((Date.now() - new Date(c.d + 'T12:00').getTime()) / 864e5), dif = CF.fixo(c.banco - c.esperado);
    return `<p class="small conf-l">🏦 Última conferência com o banco: <b>${CF.dataBR(c.d)}</b>${dias > 0 ? ' (há ' + dias + (dias > 1 ? ' dias)' : ' dia)') : ' (hoje)'} · ${Math.abs(dif) < 1 ? '<span class="pos">batia ✓</span>' : 'diferença de <b>' + fs(dif) + '</b>' + (c.acao ? ' → ' + esc(c.acao) : '')}${dias >= 15 ? ' · <button class="lnk" id="em-conf2">conferir de novo</button>' : ''}</p>`;
  }
  /* os 4 quadros de resumo do mês (Entradas, Saídas, Dívidas, Reserva) */
  function quadrosResumo(m) {
    const ac = R.acum[m], res = +S.reserva || 0, pr = res ? Math.max(0, Math.min(1, ac / res)) : 0, cb = R.car[m], ck = R.cons[m];
    const falta = (cb ? cb.B : 0) + (ck ? ck.B : 0) + S.dividas.filter(d => d.st !== 'quitada' && !(R.pagaEm[d.id] && R.pagaEm[d.id] <= m)).reduce((a, d) => a + (+d.oferta || 0), 0);
    const prox = etapas().find(x => !(x.q && x.q <= m));
    return `<div class="kpis em-kpis">
   <div class="kpi k-in"><span>Entradas</span><b>${f(R.ent[m])}</b><small>previstas no mês</small></div>
   <div class="kpi k-out"><span>Saídas</span><b>${f(R.sai[m])}</b><small>dívidas no mês: ${f(R.g['div|' + m] || 0)}</small></div>
   <div class="kpi k-div"><span>Dívidas: falta quitar</span><b>${f(falta)}</b><small>${falta > 0.005 && prox ? 'agora: ' + esc(prox.n) + (prox.q ? ' · quitado em ' + ml(prox.q) : '') : 'tudo quitado ✓'}</small></div>
   <div class="kpi k-res"><span>Reserva${res ? ' (meta ' + f0(res) + ')' : ''}</span>${res ? `<b>${Math.round(pr * 100)}%</b><div class="bar" style="margin-top:8px" role="progressbar" aria-label="Reserva juntada" aria-valuenow="${Math.round(pr * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pr * 100}%"></i></div>` : `<b>${f(Math.max(0, ac))}</b><small>guardado · <a href="#metas">definir a meta</a></small>`}</div>
  </div>`;
  }
  /* ações de lançar: no botão + (todas as telas) e lado a lado no Meses */
  const ACOES_RAPIDAS = [['importar', '📥 Importar fatura ou extrato', 'ar1'], ['entrada', '💰 Entrada', 'ar2'], ['compra', '💳 Compra no cartão', 'ar3'], ['gasto', '🧾 Gasto não previsto', 'ar4'], ['conferir', '🏦 Conferir com o banco', 'ar5']];
  function acaoRapida(a) {
    const A = H.ativa;
    if (a === 'gasto') lancarAvulso('out'); else if (a === 'entrada') lancarAvulso('in'); else if (a === 'compra') { if (location.hash !== '#cartoes') location.hash = 'cartoes'; setTimeout(() => compraCartao(), 150); }
    else if (a === 'importar') janelaImportar();
    else if (a === 'conferir') { if (S.months.includes(A)) sel = A; conferirBanco(itensDoMes(sel)); }
  }
  /* janela de importar (igual às outras ações); depois de escolher o arquivo, abre a tela de conferência */
  function janelaImportar() {
    const cs = cartoesAtivos();
    modal('Importar fatura ou extrato', `<p style="margin-top:0">Escolha o arquivo baixado do banco. O app reconhece sozinho se é a <b>fatura do cartão</b> ou o <b>extrato da conta corrente</b>, e mostra tudo para você conferir antes de gravar.</p>
      ${cs.length ? `<label>Se for fatura, de qual cartão?<select id="ji-c"><option value="">Descobrir sozinho (pelo banco e final do cartão)</option>${cs.map(g => `<option value="${esc(g.id)}" ${g.id === impCartao ? 'selected' : ''}>${esc(g.n)}</option>`).join('')}</select></label>` : ''}
      <label class="arquivo" style="margin-top:14px"><input type="file" id="ji-f" accept=".ofx,.csv,.txt,.pdf,application/pdf"><span>📥 Escolher o arquivo (PDF, OFX ou CSV)</span></label>
      <p class="small mute" style="margin:10px 0 0">O PDF precisa estar <b>sem senha</b>. Se der erro, tente o arquivo OFX ou CSV do mesmo banco.</p>`, [{ t: 'Cancelar' }], (o, fechar) => {
      o.querySelector('#ji-f').onchange = e => { const fl = e.target.files[0]; if (!fl) return; const c = o.querySelector('#ji-c'); if (c) impCartao = c.value || null; fechar(); abrirFatura(fl); };
    });
  }
  const botoesAcoes = cls => `<div class="acoes-r ${cls || ''}">${ACOES_RAPIDAS.map(([a, t, c]) => `<button class="${c}" data-ar="${a}">${t}</button>`).join('')}</div>`;
  function ligarAcoes(raiz) { (raiz || document).querySelectorAll('[data-ar]').forEach(b => b.onclick = () => acaoRapida(b.dataset.ar)); }
  function conferirBanco(it) {
    const e = esperadoAgora(it);
    modal('🏦 Conferir com o banco', `<p>Abra o app do banco e some <b>o saldo de todas as contas e aplicações</b> de vocês (conta corrente, poupança, caixinhas, onde estão a reserva e as metas). <b>Não</b> conte o limite do cartão nem o cheque especial.</p>
      <div class="form"><label>Quanto tem hoje, somando tudo (R$)<input type="text" class="in" id="cb-v" inputmode="decimal" placeholder="0,00"></label></div>
      <details class="small"><summary>Como o app chega no valor esperado</summary><ul class="list">
        <li><span>${e.mesAnt ? 'Guardado ao fim de ' + ml(e.mesAnt) + ' (pela planilha)' : 'Dinheiro em conta antes de ' + ml(sel)}</span><b>${f(e.base)}</b></li>
        <li><span>+ Entradas marcadas como recebidas em ${ml(sel)}</span><b>${f(e.rec)}</b></li>
        <li><span>− Contas marcadas como pagas em ${ml(sel)}</span><b>${f(e.pago)}</b></li>
        <li><span><b>= O app espera</b></span><b>${f(e.v)}</b></li></ul>
        <p class="mute">É uma estimativa: conta que foi paga mas não foi marcada como paga (ou o contrário) também gera diferença.</p></details>
      <div id="cb-r" aria-live="polite"></div>`, [{ t: 'Fechar' }], (o, fecharMd) => {
      const out = o.querySelector('#cb-r'), inp = o.querySelector('#cb-v');
      const anotar = (banco, acao) => commit(s => { s.confBanco.push({ d: CF.hojeISO(), ym: sel, banco, esperado: e.v, acao }); s.confBanco = s.confBanco.slice(-36); }, 'Conferência anotada');
      const ver = () => {
        const r = CF.lerNumero(inp.value); if (!inp.value.trim()) { out.innerHTML = ''; return; } if (!r.ok) { out.innerHTML = '<p class="neg small">Não entendi o valor.</p>'; return; }
        const banco = r.valor, dif = CF.fixo(banco - e.v);
        if (Math.abs(dif) < 1) out.innerHTML = `<p class="av ok">✓ <b>Bate!</b> O banco tem ${f(banco)} e o app esperava ${f(e.v)}.</p><div class="row"><button class="pri" id="cb-ok">Anotar conferência</button></div>`;
        else if (dif < 0) out.innerHTML = `<p class="av">No banco há <b>${f(-dif)} a menos</b> do que o app espera. Quase sempre é um gasto que não foi lançado (cartão de débito, Pix, saque) ou uma conta paga com valor diferente do previsto.</p>
          <div class="row"><button class="pri" id="cb-g">Lançar ${f(-dif)} como gasto não previsto</button><button id="cb-a">Ajustar o ponto de partida</button><button class="lnk" id="cb-n">Só anotar</button></div>
          <p class="small mute">"Ajustar o ponto de partida" corrige o dinheiro em conta do começo da planilha. Use quando a diferença é antiga e vocês não sabem de onde veio.</p>`;
        else out.innerHTML = `<p class="av">No banco há <b>${f(dif)} a mais</b> do que o app espera. Pode ser uma entrada que não foi lançada (Pix recebido, reembolso, freela) ou uma conta marcada como paga que ainda não saiu.</p>
          <div class="row"><button class="pri" id="cb-e">Lançar ${f(dif)} como entrada</button><button id="cb-a">Ajustar o ponto de partida</button><button class="lnk" id="cb-n">Só anotar</button></div>
          <p class="small mute">"Ajustar o ponto de partida" corrige o dinheiro em conta do começo da planilha. Use quando a diferença é antiga e vocês não sabem de onde veio.</p>`;
        const fechar = fecharMd;
        const b = id => out.querySelector(id);
        if (b('#cb-ok')) b('#cb-ok').onclick = () => { fechar(); anotar(banco, ''); };
        if (b('#cb-n')) b('#cb-n').onclick = () => { fechar(); anotar(banco, 'só anotado'); };
        if (b('#cb-g')) b('#cb-g').onclick = () => { fechar(); anotar(banco, 'lançado como gasto'); lancarAvulso('out', { v: -dif, msg: 'Diferença encontrada na conferência com o banco. Escolha onde ela entra (ou crie uma linha com o nome do gasto).' }); };
        if (b('#cb-e')) b('#cb-e').onclick = () => { fechar(); anotar(banco, 'lançado como entrada'); lancarAvulso('in', { v: dif, msg: 'Diferença encontrada na conferência com o banco.' }); };
        if (b('#cb-a')) b('#cb-a').onclick = () => { fechar(); commit(s => { s.saldoInicial = CF.fixo((+s.saldoInicial || 0) + dif); s.confBanco.push({ d: CF.hojeISO(), ym: sel, banco, esperado: e.v, acao: 'ponto de partida ajustado' }); }, 'Dinheiro em conta do início ajustado em ' + fs(dif)); };
      };
      inp.addEventListener('input', ver);
    });
  }
  /* grava um pagamento: v=null significa "exatamente o previsto" */
  function pagar(x, v, d, encerra) {
    commit(s => { const k = sel + '|' + x.key, r = s.real[k] || (s.real[k] = { pg: [], fim: false }); r.pg.push({ v, d }); r.fim = r.fim || encerra; },
      (x.g.tipo === 'in' ? 'Recebido: ' : 'Pago: ') + x.n);
  }
  function outroValor(x) {
    const s = x.sit, entrada = x.g.tipo === 'in';
    modal((entrada ? 'Recebimento: ' : 'Pagamento: ') + x.n, `<p>Previsto: <b>${f(s.prev)}</b>${s.pago ? ' · já ' + (entrada ? 'recebido' : 'pago') + ': <b>' + f(s.pago) + '</b>' : ''}</p>
     <div class="form"><label>Valor ${entrada ? 'recebido' : 'pago'} agora<input type="text" class="in" id="ov-v" inputmode="decimal" value="${NUM.format(s.falta || s.prev)}"></label><label>Data<input type="date" class="in" id="ov-d" value="${CF.hojeISO()}"></label></div>
     <fieldset class="opc"><legend class="small mute">Depois deste ${entrada ? 'recebimento' : 'pagamento'}:</legend>
      <label class="chk"><input type="radio" name="ov-f" value="1" checked><span>A conta está <b>encerrada</b> (o valor final foi este)</span></label>
      <label class="chk"><input type="radio" name="ov-f" value="0"><span><b>Pagamento parcial</b>: ainda falta pagar o resto</span></label></fieldset>
     ${s.pg.length ? '<h4>Já registrado</h4><ul class="list">' + s.pg.map(p => `<li><span style="flex:1">${p.d ? CF.dataBR(p.d) : 'sem data'}</span><b>${f(p.v === null ? s.prev : p.v)}</b></li>`).join('') + '</ul>' : ''}`,
      [{ t: 'Cancelar' }, {
        t: 'Salvar', c: 'pri', fn: o => {
          const v = CF.lerNumero(o.querySelector('#ov-v').value); if (!v.ok || v.valor < 0) { toast('Confira o valor.'); return false; }
          pagar(x, v.valor, o.querySelector('#ov-d').value || CF.hojeISO(), o.querySelector('input[name=ov-f]:checked').value === '1');
        }
      }]);
  }
  function lancarAvulso(tipo, pre) {
    const gs = S.groups.filter(g => g.tipo === tipo), extra = gs.flatMap(g => g.lines).find(l => /extra|eventual/i.test(l.n) && !l.car);
    modal(tipo === 'in' ? 'Lançar entrada' : 'Lançar gasto não previsto', `<div class="form">
      <label>Onde entra<select id="la-l">${gs.map(g => `<optgroup label="${esc(g.n)}">${g.lines.filter(l => !l.car).map(l => `<option value="${esc(l.id)}" ${extra && l.id === extra.id ? 'selected' : ''}>${esc(l.n)}</option>`).join('')}<option value="novo|${esc(g.id)}">+ Nova linha em ${esc(g.n)}</option></optgroup>`).join('')}</select></label>
      <label id="la-nl" hidden>Nome da nova linha<input type="text" id="la-n" placeholder="${tipo === 'in' ? 'Ex.: Freela, reembolso, venda' : 'Ex.: Farmácia, presente, conserto'}"></label>
      <label>Valor<input type="text" class="in" id="la-v" inputmode="decimal" placeholder="0,00" value="${pre && pre.v ? NUM.format(pre.v) : ''}"></label><label>Data<input type="date" class="in" id="la-d" value="${CF.hojeISO()}"></label></div>
      ${pre && pre.msg ? '<p class="small">' + pre.msg + '</p>' : ''}<p class="small mute">Entra em ${ml(sel)} como já ${tipo === 'in' ? 'recebido' : 'pago'} e soma no previsto × realizado.</p>`,
      [{ t: 'Cancelar' }, {
        t: 'Lançar', c: 'pri', fn: o => {
          const v = CF.lerNumero(o.querySelector('#la-v').value); if (!v.ok || v.valor <= 0) { toast('Informe o valor.'); return false; }
          let alvo = o.querySelector('#la-l').value; const nome = o.querySelector('#la-n').value.trim(), d = o.querySelector('#la-d').value || CF.hojeISO();
          if (alvo.startsWith('novo|') && !nome) { toast('Dê um nome para a nova linha.'); return false; }
          commit(s => {
            if (alvo.startsWith('novo|')) { const l = { id: uid(), n: nome, v: {}, d: null, cat: CF.sugerirCategoria(nome) }; s.groups.find(g => g.id === alvo.split('|')[1]).lines.push(l); alvo = l.id; }
            const [, l] = linha(alvo), prev = CF.valorLinha(l, sel), k = sel + '|' + alvo, r = s.real[k] || (s.real[k] = { pg: [], fim: false });
            r.pg.push({ v: v.valor, d }); if (prev < 0.005) r.fim = true;
          }, 'Lançado em ' + ml(sel));
        }
      }], o => { o.querySelector('#la-l').onchange = e => { o.querySelector('#la-nl').hidden = !e.target.value.startsWith('novo|'); }; });
  }

  /* ---------- gráficos interativos (SVG próprio, sem internet) ----------
     mouse: dica com os valores · teclado: Tab até o gráfico, ← → percorre os meses, Enter escolhe · tabela com os números logo abaixo */
  const fk = v => { const a = Math.abs(v); if (a >= 1e6) return (v < 0 ? '−' : '') + 'R$ ' + (a / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mi'; return a >= 1000 ? (v < 0 ? '−' : '') + 'R$ ' + (a / 1000).toLocaleString('pt-BR', { maximumFractionDigits: a >= 10000 ? 0 : 1 }) + ' mil' : f0(v); };
  let observadores = [];
  function grafico(box, cfg) {
    const rot = cfg.rot || ml, L = cfg.labels, SR = cfg.series, fmt = cfg.fmt || f;
    box.innerHTML = `<div class="gx"><svg tabindex="0" role="img" aria-label="${esc(cfg.titulo)}. Use as setas para ver cada mês."></svg><div class="tip" role="status" hidden></div></div>
      ${SR.length > 1 ? `<div class="leg">${SR.map(s => `<span><i style="background:${s.cor}"></i>${esc(s.n)}</span>`).join('')}${cfg.ref ? `<span><i class="tr"></i>${esc(cfg.refN || '')}</span>` : ''}</div>` : ''}
      <details class="tabg"><summary>Ver os números em tabela</summary><div class="scroll"><table class="tbl"><thead><tr><th scope="col">Mês</th>${SR.map(s => `<th scope="col">${esc(s.n)}</th>`).join('')}</tr></thead><tbody>${L.map((l, i) => `<tr><th scope="row">${rot(l)}</th>${SR.map(s => `<td>${fmt(s.v[i])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
    const svg = box.querySelector('svg'), tip = box.querySelector('.tip'); let foco = cfg.sel ? L.indexOf(cfg.sel) : -1, ativo = false;
    const draw = () => {
      const W = svg.clientWidth, Ht = svg.clientHeight; if (!W) return;
      const todos = SR.flatMap(s => s.v).concat(cfg.ref != null ? [cfg.ref] : []), bruto = (Math.max(0, ...todos) - Math.min(0, ...todos)) || 1;
      const p10 = Math.pow(10, Math.floor(Math.log10(bruto / 4))), passo = p10 * [1, 2, 2.5, 5, 10].find(k => bruto / 4 <= p10 * k);
      const mn = Math.floor(Math.min(0, ...todos) / passo) * passo, mx = Math.ceil(Math.max(0, ...todos) / passo) * passo, rg = (mx - mn) || 1;
      const pl = 70, pr = 12, pt = 16, pb = 30, cw = (W - pl - pr) / L.length, y = v => pt + (mx - v) / rg * (Ht - pt - pb), xc = i => pl + cw * i + cw / 2;
      let h = '';
      for (let v = mn; v <= mx + passo / 2; v += passo) { h += `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-width="1"/><text x="${pl - 8}" y="${y(v) + 4}" text-anchor="end" font-size="12" fill="var(--mute)">${fk(v)}</text>`; }
      if (mn < 0) h += `<line x1="${pl}" x2="${W - pr}" y1="${y(0)}" y2="${y(0)}" stroke="var(--ink)" stroke-width="1.5"/>`;
      if (foco >= 0) h += `<rect x="${pl + cw * foco}" y="${pt}" width="${cw}" height="${Ht - pt - pb}" fill="var(--blueBg)" opacity=".7"/>`;
      const step = W < 560 ? 3 : W < 860 ? 2 : 1;
      L.forEach((l, i) => { if (i === foco || (i % step === 0 && (foco < 0 || step === 1 || Math.abs(i - foco) > 1))) h += `<text x="${xc(i)}" y="${Ht - 10}" text-anchor="middle" font-size="12.5" font-weight="${i === foco ? 700 : 500}" fill="${i === foco ? 'var(--ink)' : 'var(--mute)'}">${rot(l)}</text>`; });
      if (cfg.tipo === 'barras') {
        const bw = Math.max(3, cw * 0.72 / SR.length);
        SR.forEach((s, j) => s.v.forEach((v, i) => { const x = pl + cw * i + cw * 0.14 + bw * j, y0 = y(0), y1 = y(v); h += `<rect x="${x}" y="${Math.min(y0, y1)}" width="${bw - 1}" height="${Math.max(1.5, Math.abs(y1 - y0))}" rx="3" fill="${v < 0 && cfg.negVermelho ? 'var(--neg)' : s.cor}" opacity="${foco < 0 || i === foco ? 1 : .55}"/>`; }));
      } else {
        SR.forEach(s => { h += `<path d="${s.v.map((v, i) => (i ? 'L' : 'M') + xc(i) + ' ' + y(v)).join('')}" fill="none" stroke="${s.cor}" stroke-width="3" stroke-linejoin="round" ${s.tracejado ? 'stroke-dasharray="7 5"' : ''}/>`; s.v.forEach((v, i) => { h += `<circle cx="${xc(i)}" cy="${y(v)}" r="${i === foco ? 6 : 3.5}" fill="${i === foco ? s.cor : 'var(--card)'}" stroke="${s.cor}" stroke-width="2.5"/>`; }); });
      }
      if (cfg.ref != null) h += `<line x1="${pl}" x2="${W - pr}" y1="${y(cfg.ref)}" y2="${y(cfg.ref)}" stroke="var(--warn)" stroke-dasharray="8 6" stroke-width="2.5"/><text x="${W - pr - 4}" y="${y(cfg.ref) - 7}" text-anchor="end" font-size="12.5" font-weight="700" fill="var(--warn)">${esc(cfg.refN || '')}</text>`;
      svg.innerHTML = h;
      if (ativo && foco >= 0) {
        tip.hidden = false; tip.innerHTML = `<b>${rot(L[foco])}</b>` + SR.map(s => `<div><i style="background:${s.cor}"></i>${esc(s.n)}: <b>${fmt(s.v[foco])}</b></div>`).join('') + (cfg.extraTip ? cfg.extraTip(foco) : '');
        const x = xc(foco), tw = tip.offsetWidth; tip.style.left = Math.max(0, Math.min(W - tw, x - tw / 2)) + 'px'; tip.style.top = '4px';
      } else tip.hidden = true;
    };
    const idx = e => { const r = svg.getBoundingClientRect(), W = r.width, cw = (W - 82) / L.length; return Math.max(0, Math.min(L.length - 1, Math.floor((e.clientX - r.left - 70) / cw))); };
    svg.addEventListener('pointermove', e => { ativo = true; foco = idx(e); draw(); });
    svg.addEventListener('pointerleave', () => { ativo = false; foco = cfg.sel ? L.indexOf(cfg.sel) : -1; draw(); });
    svg.addEventListener('click', e => { if (cfg.onClick) cfg.onClick(L[idx(e)]); });
    svg.addEventListener('focus', () => { ativo = true; if (foco < 0) foco = 0; draw(); });
    svg.addEventListener('blur', () => { ativo = false; draw(); });
    svg.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); foco = Math.max(0, Math.min(L.length - 1, foco + (e.key === 'ArrowRight' ? 1 : -1))); ativo = true; draw(); } if (e.key === 'Enter' && cfg.onClick && foco >= 0) cfg.onClick(L[foco]); });
    const ro = new ResizeObserver(draw); ro.observe(svg); observadores.push(ro); draw();
  }

  /* ---------- indicadores ---------- */
  function semaforo(n, bom, atencao, maiorMelhor) {
    const ok = maiorMelhor ? n >= bom : n <= bom, med = maiorMelhor ? n >= atencao : n <= atencao;
    return ok ? ['bom', 'Bom'] : med ? ['atencao', 'Atenção'] : ['critico', 'Crítico'];
  }
  function desenharGraficosPainel() {
    observadores.forEach(o => o.disconnect()); observadores = [];
    const M = S.months, ir = ym => { sel = ym; render(); };
    const box = id => document.getElementById(id);
    if (box('g-guard')) grafico(box('g-guard'), { titulo: 'Guardado acumulado por mês', tipo: 'barras', labels: M, sel, onClick: ir, negVermelho: true, series: [{ n: 'Guardado', cor: 'var(--pos)', v: M.map(m => R.acum[m]) }], ref: +S.reserva || null, refN: 'reserva ' + f0(S.reserva) });
    if (box('g-patr')) grafico(box('g-patr'), { titulo: 'Patrimônio líquido por mês', tipo: 'linha', labels: M, sel, onClick: ir, series: [{ n: 'Patrimônio líquido', cor: 'var(--blue)', v: M.map(m => CF.indicadores(S, R, m).patrimonio) }, { n: 'Dívidas', cor: 'var(--neg)', tracejado: true, v: M.map(m => CF.indicadores(S, R, m).dividas) }] });
    if (box('g-fluxo')) grafico(box('g-fluxo'), { titulo: 'Entradas e saídas por mês', tipo: 'barras', labels: M, sel, onClick: ir, series: [{ n: 'Entradas', cor: 'var(--c-rec)', v: M.map(m => R.ent[m]) }, { n: 'Contas do mês', cor: 'var(--c-fix)', v: M.map(m => CF.indicadores(S, R, m).gastos) }, { n: 'Dívidas (parcelas + adiantamentos)', cor: 'var(--c-div)', v: M.map(m => R.g['div|' + m]) }] });
    if (box('g-div')) grafico(box('g-div'), { titulo: 'Quanto falta das dívidas', tipo: 'linha', labels: M, sel, onClick: ir, series: [{ n: NF(), cor: 'var(--c-avos)', v: M.map(m => R.car[m].B) }, { n: 'Consignado', cor: 'var(--c-cc)', v: M.map(m => R.cons[m].B) }, { n: 'Negativados (à vista)', cor: 'var(--c-div)', v: M.map(m => S.dividas.filter(d => d.st !== 'quitada' && !(R.pagaEm[d.id] && R.pagaEm[d.id] <= m)).reduce((a, d) => a + (+d.oferta || 0), 0)) }] });
  }

  /* ---------- SIMULADOR "E se…" ---------- */
  const TIPOS = { renda: 'Renda extra por mês', corte: 'Cortar gastos por mês', gasto: 'Gasto único (ex.: viagem)', venda: 'Vender o carro', reneg: 'Renegociar uma dívida', prio: '⚡ Furar a fila (antecipar um acordo)', salario: 'Mudar um salário', regra: 'Mudar a regra da sobra' };
  function rSim() {
    const M = S.months, fim = M[M.length - 1], base = CF.resumoCenario(S);
    const res = S.cenarios.map(c => CF.resumoCenario(CF.aplicarCenario(S, c)));
    const cols = [{ n: 'Plano atual', r: base, cor: 'var(--ink)' }, ...S.cenarios.map((c, i) => ({ n: c.n, r: res[i], cor: ['var(--blue)', 'var(--c-cm)', 'var(--c-avos)'][i] }))];
    const linhaT = (rot, fn, melhor) => { const vals = cols.map(c => fn(c.r)); const best = melhor ? melhor(vals) : null; return `<tr><th scope="row">${rot}</th>${vals.map((v, i) => `<td class="${best !== null && v.k === best ? 'melhor' : ''}">${v.t}</td>`).join('')}</tr>`; };
    const mes = x => ({ t: x ? ml(x) : '<span class="mute">depois de ' + ml(fim) + '</span>', k: x || '9999' }), din = x => ({ t: f0(x), k: x });
    const menorMes = vals => vals.map(v => v.k).sort()[0], maior = vals => Math.max(...vals.map(v => v.k));
    const inp = (ci, mi, k, v, tipo, lab, extra) => `<label>${lab}${tipo === 'mes' ? `<select data-sim="${ci}|${mi}|${k}"><option value="">${extra || '—'}</option>${opts(M, v)}</select>` : tipo === 'num' ? `<input type="text" class="in" data-sim="${ci}|${mi}|${k}" inputmode="decimal" value="${v != null && v !== '' ? NUM.format(v) : ''}">` : `<input type="text" data-sim="${ci}|${mi}|${k}" value="${esc(v || '')}">`}</label>`;
    const formMud = (m, ci, mi) => {
      switch (m.tipo) {
        case 'renda': case 'corte': return inp(ci, mi, 'valor', m.valor, 'num', 'Valor por mês (R$)') + inp(ci, mi, 'de', m.de, 'mes', 'A partir de') + inp(ci, mi, 'ate', m.ate, 'mes', 'Até', 'sem fim');
        case 'gasto': return inp(ci, mi, 'n', m.n, 'txt', 'O quê') + inp(ci, mi, 'valor', m.valor, 'num', 'Valor (R$)') + inp(ci, mi, 'de', m.de, 'mes', 'Em');
        case 'venda': return inp(ci, mi, 'valor', m.valor, 'num', 'Vendido por (R$)') + inp(ci, mi, 'de', m.de, 'mes', 'Em') + inp(ci, mi, 'uber', m.uber, 'num', 'Transporte sem carro (R$/mês)');
        case 'prio': { const d = S.dividas.find(x => x.id === m.divida); return `<label>Dívida<select data-sim="${ci}|${mi}|divida">${S.dividas.filter(x => x.st !== 'quitada').map(x => `<option value="${esc(x.id)}" ${x.id === m.divida ? 'selected' : ''}>${esc(x.n)} (à vista ${f0(x.oferta)}${x.prio ? ' · já é ⚡' : ''})</option>`).join('')}</select></label>`
          + `<label class="chk"><input type="checkbox" data-simp="${ci}|${mi}" ${m.liga !== false ? 'checked' : ''}><span>Passa à frente do carro e do consignado <small class="mute">(desmarque para ver como fica <b>sem</b> furar a fila)</small></span></label>` + inp(ci, mi, 'valor', m.valor, 'num', 'Valor do acordo (R$, vazio = o anotado' + (d ? ': ' + f0(d.oferta) : '') + ')'); }
        case 'reneg': return `<label>Dívida<select data-sim="${ci}|${mi}|divida">${S.dividas.filter(d => d.st !== 'quitada' || d.id === m.divida).map(d => `<option value="${esc(d.id)}" ${d.id === m.divida ? 'selected' : ''}>${esc(d.n)} (hoje ${f0(d.oferta)})</option>`).join('')}</select></label>` + inp(ci, mi, 'valor', m.valor, 'num', 'Novo valor à vista (R$)');
        case 'salario': return `<label>Qual<select data-sim="${ci}|${mi}|linha">${S.groups.filter(g => g.tipo === 'in').flatMap(g => g.lines).map(l => `<option value="${esc(l.id)}" ${l.id === m.linha ? 'selected' : ''}>${esc(l.n)}</option>`).join('')}</select></label>` + inp(ci, mi, 'valor', m.valor, 'num', 'Novo valor (R$)') + inp(ci, mi, 'de', m.de, 'mes', 'A partir de') + inp(ci, mi, 'ate', m.ate, 'mes', 'Até', 'sem fim');
        case 'regra': return inp(ci, mi, 'pct', m.pct, 'num', '% da sobra para dívidas') + `<label class="chk"><input type="checkbox" data-simc="${ci}|${mi}" ${m.reserva ? 'checked' : ''}><span>Reserva de ${f0(S.reserva)} antes das dívidas</span></label>`;
      }
      return '';
    };
    $('#v-simulador').innerHTML = `<div class="hero"><div style="flex:1"><span class="tag">Nada aqui muda os seus dados</span><h1 style="margin-top:12px">E se…?</h1>
     <p style="margin:8px 0 0"><button class="lnk" id="sim-ajuda">${ICON.ajuda} Como usar o simulador</button></p></div>
     <div class="col">${S.cenarios.length < 3 ? '<button class="pri" id="sim-novo">+ Novo cenário</button>' : '<span class="small mute">Máximo de 3 cenários</span>'}</div></div>
    <section class="card sec"><h2>Comparação</h2><div class="scroll"><table class="tbl sim"><caption class="sr">Comparação entre o plano atual e os cenários</caption><thead><tr><th scope="col"></th>${cols.map(c => `<th scope="col"><i class="dot" style="background:${c.cor}"></i>${esc(c.n)}</th>`).join('')}</tr></thead><tbody>
      ${linhaT('Carro quitado', r => mes(r.quit), menorMes)}${linhaT('Consignado quitado', r => mes(r.quitCons), menorMes)}${linhaT('Sem nenhuma dívida', r => mes(r.fimNeg), menorMes)}
      ${linhaT('Reserva de ' + f0(S.reserva) + ' pronta', r => mes(r.reserva), menorMes)}${linhaT('Guardado em ' + ml(fim), r => din(r.guardadoFim), maior)}${linhaT('Patrimônio em ' + ml(fim), r => din(r.patrimonioFim), maior)}
      ${linhaT('Juros pagos (carro + consignado)', r => din(r.juros), vals => Math.min(...vals.map(v => v.k)))}${linhaT('Mês mais apertado', r => ({ t: ml(r.mesMin) + ' (' + f0(r.minAc) + ')', k: r.minAc }), maior)}
      ${cols.some(c => c.r.venda) ? linhaT('Venda do carro: sobra na mão', r => r.venda ? { t: f0(r.venda.liquido) + ' <small class="mute">(quitou ' + f0(r.venda.quitou) + ')</small>', k: r.venda.liquido } : { t: '—', k: -1e9 }, null) : ''}
    </tbody></table></div><p class="small mute">Em verde, o melhor resultado de cada linha.</p>
    <h3 style="margin-top:16px">Guardado mês a mês</h3><div id="g-sim" class="gbox"></div></section>
    ${S.cenarios.map((c, ci) => `<section class="card sec cen"><div class="row" style="justify-content:space-between"><input type="text" class="tit" data-simn="${ci}" value="${esc(c.n)}" aria-label="Nome do cenário"><button class="lixo" data-simx="${ci}" aria-label="Excluir cenário ${esc(c.n)}" title="Excluir cenário">${ICON.lixo}</button></div>
      ${c.mudancas.map((m, mi) => `<div class="mud"><div class="row" style="justify-content:space-between"><b>${TIPOS[m.tipo] || m.tipo}</b><button class="lixo" data-simmx="${ci}|${mi}" aria-label="Excluir mudança">${ICON.lixo}</button></div><div class="form">${formMud(m, ci, mi)}</div></div>`).join('') || '<p class="mute">Nenhuma mudança ainda.</p>'}
      <div class="row" style="margin-top:12px"><select data-simt="${ci}" aria-label="Tipo de mudança">${Object.entries(TIPOS).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select><button data-sima="${ci}">+ Adicionar mudança</button></div></section>`).join('')}`;
    observadores.forEach(o => o.disconnect()); observadores = [];
    grafico($('#g-sim'), { titulo: 'Guardado acumulado: plano atual e cenários', tipo: 'linha', labels: M, series: cols.map((c, i) => ({ n: c.n, cor: c.cor, tracejado: i === 0, v: M.map(m => c.r.R.acum[m]) })) });
    const dflt = t => { const A = M.includes(H.ativa) ? H.ativa : M[0]; return { renda: { tipo: t, valor: 500, de: A }, corte: { tipo: t, valor: 200, de: A }, gasto: { tipo: t, n: 'Viagem', valor: 3000, de: M[Math.min(6, M.length - 1)] }, venda: { tipo: t, valor: CF.valorCarro(S, A), de: A, uber: 300 }, prio: (() => { const ab = S.dividas.filter(d => d.st !== 'quitada'), d = ab.filter(x => !x.prio && +x.oferta > 0).sort((a, b) => (b.devido ? 1 - b.oferta / b.devido : 0) - (a.devido ? 1 - a.oferta / a.devido : 0))[0] || ab[0] || {}; return { tipo: t, divida: d.id, liga: !d.prio }; })(), reneg: (() => { const d = S.dividas.find(x => x.st !== 'quitada') || S.dividas[0] || {}; return { tipo: t, divida: d.id, valor: Math.round((+d.oferta || 0) * 0.8) }; })(), salario: { tipo: t, linha: 'sal_m', valor: 3500, de: A }, regra: { tipo: t, pct: 100, reserva: true } }[t]; };
    $('#sim-ajuda').onclick = () => irAjuda('ese');
    if ($('#sim-novo')) $('#sim-novo').onclick = () => commit(s => { s.cenarios.push({ id: uid(), n: 'Cenário ' + (s.cenarios.length + 1), mudancas: [] }); });
    $$('[data-simn]').forEach(e => e.onchange = () => commit(s => { s.cenarios[+e.dataset.simn].n = e.value.trim() || 'Cenário'; }));
    $$('[data-simx]').forEach(b => b.onclick = () => confirma('Excluir o cenário "' + S.cenarios[+b.dataset.simx].n + '"?', 'Só o cenário sai; seus dados não mudam.', 'Excluir', () => commit(s => { s.cenarios.splice(+b.dataset.simx, 1); })));
    $$('[data-sima]').forEach(b => b.onclick = () => { const ci = +b.dataset.sima, t = $(`[data-simt="${ci}"]`).value; commit(s => { s.cenarios[ci].mudancas.push(dflt(t)); }); });
    $$('[data-simmx]').forEach(b => b.onclick = () => { const [ci, mi] = b.dataset.simmx.split('|').map(Number); commit(s => { s.cenarios[ci].mudancas.splice(mi, 1); }); });
    $$('[data-simp]').forEach(e => e.onchange = () => { const [ci, mi] = e.dataset.simp.split('|').map(Number); commit(s => { s.cenarios[ci].mudancas[mi].liga = e.checked; }); });
    $$('[data-simc]').forEach(e => e.onchange = () => { const [ci, mi] = e.dataset.simc.split('|').map(Number); commit(s => { s.cenarios[ci].mudancas[mi].reserva = e.checked; }); });
    $$('[data-sim]').forEach(e => e.onchange = () => {
      const [ci, mi, k] = e.dataset.sim.split('|'); let v = e.value;
      if (e.classList.contains('in')) { const n = lerCampo(e); if (n === null) return render(); v = n; }
      commit(s => { const m = s.cenarios[+ci].mudancas[+mi]; if (v === '' && k === 'ate') delete m.ate; else m[k] = v; if (k === 'pct') m.pct = Math.max(0, Math.min(100, +v)); });
    });
  }

  /* ---------- diário de decisões ---------- */
  function diarioHTML() {
    const d = S.diario.slice(-12).reverse();
    return d.length ? `<ul class="list diario">${d.map(x => `<li><small class="mute">${new Date(x.em).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} ${new Date(x.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</small><span>${esc(x.t)}</span></li>`).join('')}</ul>` : '<p class="mute">As decisões que vocês tomarem no app (ordem das dívidas, regra da sobra, cartões, metas, meses arquivados…) aparecem aqui, com data.</p>';
  }

  /* ---------- PAINEL ---------- */
  function contar(el, v) { if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = f(v); return; } const t0 = performance.now(); const step = t => { const p = Math.min(1, (t - t0) / 600), e = 1 - Math.pow(1 - p, 3); el.textContent = f(v * e); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
  /* ===================== PAINEL: Presente · Passado · Futuro =====================
     Presente = o mês de hoje em 5 segundos (semáforos + radar de riscos); Passado = padrões (fluxo, categorias que subiram, os "vilões");
     Futuro = curto (parcelas já travadas, guardado), médio (metas, dívidas) e longo prazo (projeção do patrimônio). */
  const semaf = (v, ruimSe, ateSe) => ruimSe(v) ? 'ruim' : ateSe(v) ? 'ate' : 'bom';
  const pct0 = x => Math.round(x * 100) + '%';
  function catsDe(ym) {   // gastos por categoria de um mês: do controle (meses abertos) ou do arquivo (meses arquivados)
    if (S.months.includes(ym)) { const o = {}; CF.porCategoria(S, R, ym).forEach(c => { o[c.id] = c.v; }); return o; }
    const a = S.arquivo.find(x => x.ym === ym); return a && a.cats ? a.cats : null;
  }
  function mesesPassados(ate, n) {   // até n meses antes de "ate" que têm dados de categoria
    const todos = [...S.arquivo.map(a => a.ym), ...S.months].filter((m, i, a) => a.indexOf(m) === i && m < ate).sort();
    return todos.filter(m => catsDe(m)).slice(-n);
  }
  function rPainel() {
    const M = S.months, A = H.ativa; if (!M.includes(sel)) sel = M.includes(A) ? A : M[0];
    const k = M.indexOf(sel), sm = R.saldo[sel], ac = R.acum[sel], ind = CF.indicadores(S, R, sel);
    const cb = R.car[sel], ck = R.cons[sel], extra = cb.amo + ck.amo + R.neg[sel].tot, ent = R.ent[sel] || 0;
    const nomeC = id => (S.cats.find(c => c.id === id) || { n: id === 'outros' ? 'Outros' : id }).n;
    /* ---- PRESENTE ---- */
    let prevT = 0, realT = 0; const acima = [];
    S.groups.filter(g => g.tipo === 'out').forEach(g => g.lines.forEach(l => {
      const p = valorDoMes(l, sel), s = CF.situacao(S, l, sel, p); if (p < 0.005 && !(s.pago > 0.005)) return;
      prevT += p; if (s.estado === 'pago' || s.estado === 'parcial') { realT += s.pago || 0; if (s.estado === 'pago' && (s.pago || 0) - p > Math.max(5, p * 0.1)) acima.push({ n: l.n, d: (s.pago || 0) - p }); }
    }));
    const recorrente = S.groups.filter(g => g.tipo === 'out').flatMap(g => g.lines).filter(l => (l.rec || l.pc) && !l.car).reduce((a, l) => a + valorDoMes(l, sel), 0);
    const compromet = ent > 0 ? (recorrente + ind.fixasDivida) / ent : 0;
    const tiles = [
      { t: 'Termômetro do mês', v: prevT ? pct0(realT / prevT) : '—', c: acima.length ? 'ate' : 'bom', s: `pago ${f(realT)} de ${f(prevT)} previsto${acima.length ? ` · <b>${acima.length} conta(s) acima do previsto</b> (+${f(acima.reduce((a, x) => a + x.d, 0))})` : ' · nada acima do previsto'}`, bar: prevT ? realT / prevT : 0 },
      { t: 'Quanto sobra da renda', v: ent ? pct0(ind.poupanca) : '—', c: semaf(ind.poupanca, x => x < 0, x => x < 0.10), s: ent ? `de cada R$ 100 que entram, sobram R$ ${Math.max(-999, Math.round(ind.poupanca * 100))} antes dos adiantamentos · ideal: 10% ou mais` : 'sem entradas neste mês' },
      { t: 'Renda já comprometida', v: ent ? pct0(compromet) : '—', c: semaf(compromet, x => x > 0.6, x => x > 0.5), s: `contas que se repetem, parcelas e dívidas levam ${f(recorrente + ind.fixasDivida)} por mês · acima de 50% sobra pouca margem para imprevistos` },
      { t: 'Reserva de emergência', v: ind.mesesReserva >= 0.05 ? ind.mesesReserva.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + (ind.mesesReserva < 1.95 ? ' mês' : ' meses') : '0 meses', c: semaf(ind.mesesReserva, x => x < 1, x => x < 3), s: `quanto tempo o guardado (${f(Math.max(0, ind.guardado))}) paga o custo do mês sem renda · ideal: 6 meses` }
    ];
    /* categorias: este mês × média dos meses anteriores */
    const cur = catsDe(sel) || {}, ant = mesesPassados(sel, 3).map(catsDe), media = {};
    ant.forEach(o => Object.entries(o).forEach(([id, v]) => { media[id] = (media[id] || 0) + v / ant.length; }));
    const ids = [...new Set([...Object.keys(cur), ...Object.keys(media)])].filter(id => (cur[id] || 0) > 0.005 || (media[id] || 0) > 0.005).sort((a, b) => (cur[b] || 0) - (cur[a] || 0));
    const totCur = Object.values(cur).reduce((a, v) => a + v, 0), mx = Math.max(1, ...ids.map(id => cur[id] || 0));
    const subiu = ids.filter(id => ant.length && media[id] > 0.005 && (cur[id] || 0) > media[id] * 1.2 && (cur[id] || 0) - media[id] > 50);
    /* radar de riscos */
    const prox3 = M.slice(k + 1, k + 4), parc3 = prox3.reduce((a, m) => a + S.groups.filter(g => g.cartao).flatMap(g => g.lines).filter(l => l.pc).reduce((b, l) => b + valorDoMes(l, m), 0), 0);
    const radar = [];
    if (parc3 > 0.5) radar.push({ n: parc3 > ent * 0.15 ? 'ate' : 'info', t: `<b>${f(parc3)}</b> das faturas de ${ml(prox3[0])} a ${ml(prox3[prox3.length - 1])} já estão presos em parcelas de compras feitas (antes de qualquer compra nova).` });
    subiu.slice(0, 3).forEach(id => radar.push({ n: 'ate', t: `<b>${esc(nomeC(id))}</b> subiu: ${f(cur[id])} em ${ml(sel)}, contra ${f(media[id])} de média nos ${ant.length} mês(es) anteriores (+${Math.round(((cur[id] || 0) / media[id] - 1) * 100)}%).` }));
    acima.sort((a, b) => b.d - a.d).slice(0, 3).forEach(x => radar.push({ n: 'ate', t: `<b>${esc(x.n)}</b> veio ${f(x.d)} acima do previsto.` }));
    avisos().forEach(h => { const m = /^<div class="av ?(\w*)">([\s\S]*)<\/div>$/.exec(h) || [, '', h]; radar.push({ n: m[1] === 'bad' ? 'urg' : m[1] === 'ok' ? 'ok' : 'ate', t: m[2] }); });
    /* ---- PASSADO: os "vilões" (soma dos últimos até 6 meses) ---- */
    const ult6 = [...mesesPassados(sel, 5), sel].filter(m => catsDe(m)), vil = {};
    ult6.forEach(m => Object.entries(catsDe(m)).forEach(([id, v]) => { vil[id] = (vil[id] || 0) + v; }));
    const vilT = Object.values(vil).reduce((a, v) => a + v, 0), viloes = Object.entries(vil).filter(([id]) => id !== 'dividas').sort((a, b) => b[1] - a[1]).slice(0, 5);
    /* ---- FUTURO ---- */
    const plano = calcPlano(), metas = plano.lista.map(m => { const pm = plano.metas.find(x => x.id === m.id) || {}; return { n: m.n, alvo: +m.alvo || 0, tem: saldoEnv(m.id), conclui: pm.conclui, estimado: pm.estimado }; }).filter(m => m.alvo > 0);
    const fimM = M[M.length - 1], aporte = Math.max(0, R.saldo[fimM] || 0), base0 = Math.max(0, R.acum[fimM] || 0), rReal = Math.pow(1.04, 1 / 12) - 1;
    const anos = Array.from({ length: 21 }, (_, i) => i), proj = mult => anos.map(t => { let v = base0; for (let i = 0; i < t * 12; i++) v = v * (1 + rReal) + aporte * mult; return CF.fixo(v); });
    const pA = proj(1), pB = proj(1.2), ano0 = +fimM.slice(0, 4);
    const tile = x => `<div class="pn-t ${x.c}"><span>${x.t}</span><b>${x.v}</b>${x.bar != null ? `<div class="bar" role="progressbar" aria-valuenow="${Math.round(x.bar * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.min(100, x.bar * 100)}%"></i></div>` : ''}<small>${x.s}</small></div>`;
    const pnFech = (D.lsGet('cfcm:pnfech') || '').split(',');
    const sec = (id, titulo, sub, corpo) => { const k = id.split('"')[0]; return `<details class="pn-sec pn-${id}" data-pn="${k}" ${pnFech.includes(k) ? '' : 'open'}><summary class="pn-h"><i class="chev" aria-hidden="true"></i><span><h2>${titulo}</h2><p class="small">${sub}</p></span></summary><div class="pn-c">${corpo}</div></details>`; };
    $('#v-painel').innerHTML = `
  <div class="hero"><div style="flex:1">
   <div class="row"><div class="mp"><button class="ico" id="pm" aria-label="Mês anterior">◀</button><b>${esc(ml(sel))}</b><button class="ico" id="nm" aria-label="Próximo mês">▶</button></div>
   <span class="tag">Competência ${esc(nomeMes(sel))} · paga com os salários de ${salariosDe(sel)}</span>${sel !== A && M.includes(A) ? '<button id="hj">Ir para o mês atual</button>' : ''}<a class="btn" href="#relatorio">Relatório do mês (PDF)</a></div>
   <h1 style="margin-top:12px">${Math.abs(sm) < 0.5 ? (extra > 0.005 ? 'Toda a sobra do mês vai para as dívidas' : 'O mês fecha no zero') : sm > 0 ? 'Sobram <span class="pos" id="hv"></span>' : 'Faltam <span class="neg" id="hv"></span>'}</h1>
   <p style="margin:8px 0 0">Entram <b class="num">${f(ent)}</b> · saem <b class="num">${f(R.sai[sel])}</b>${extra > 0.005 ? ' (' + f(extra) + ' adiantados das dívidas)' : ''} · guardado ao fim do mês: <b class="num ${cls(ac)}">${f(ac)}</b> · ${comoF('visao')}</p></div></div>
  ${sec('agora" id="pn-agora', 'Agora: como está ' + esc(ml(sel)), 'O que dá para ver em 5 segundos. Verde = tudo bem · amarelo = atenção · vermelho = agir.', `<div class="pn-tiles">${tiles.map(tile).join('')}</div>
    <div class="card pn-radar"><h3>Radar de riscos</h3>${radar.length ? `<ul class="pn-rl">${radar.map(x => `<li class="${x.n}"><i aria-hidden="true"></i><span>${x.t}</span></li>`).join('')}</ul>` : '<p class="mute">Nada fora do normal neste mês. ✓</p>'}</div>`)}
  ${sec('passado" id="pn-passado', 'O que aconteceu', 'Padrões e hábitos: o que subiu, o que desceu e para onde o dinheiro mais foi.', `
    <div class="grid g2">
     <div class="card"><h3>Entradas × saídas mês a mês</h3><p class="small mute">Os meses já arquivados e os do controle até ${esc(ml(sel))}.</p><div id="g-hist" class="gbox"></div></div>
     <div class="card"><h3>Os "vilões" do orçamento</h3><p class="small mute">As 5 categorias que mais levaram dinheiro ${ult6.length > 1 ? 'nos últimos ' + ult6.length + ' meses' : 'neste mês'} (sem as dívidas).</p>
      ${viloes.length ? `<ol class="pn-vil">${viloes.map(([id, v]) => `<li><span>${esc(nomeC(id))}</span><b>${f(v)}</b><small>${pct0(v / (vilT || 1))} do total</small></li>`).join('')}</ol>` : '<p class="mute">Ainda sem gastos.</p>'}</div>
    </div>
    <div class="card"><div class="row" style="justify-content:space-between"><h3>Gastos por categoria em ${esc(ml(sel))}</h3><button class="lnk" id="cat-ed">Editar categorias</button></div>
     <p class="small mute">${ant.length ? `Comparado com a média de ${ant.map(ml).join(', ')}. ▲ vermelho = gastou mais que o normal · ▼ verde = gastou menos.` : 'Quando houver meses anteriores, aparece a comparação com a média.'}</p>
     ${ids.length ? `<ul class="cats pn-cats">${ids.map(id => { const v = cur[id] || 0, md = media[id], dif = ant.length && md > 0.005 ? v / md - 1 : null; return `<li><span class="cn">${esc(nomeC(id))}</span><span class="cb2"><i style="width:${v / mx * 100}%"></i></span><b>${f(v)}</b><small>${totCur ? pct0(v / totCur) : ''}</small><em class="${dif == null ? '' : dif > 0.1 ? 'neg' : dif < -0.1 ? 'pos' : 'mute'}">${dif == null ? (ant.length && v > 0.005 ? 'novo' : '') : (dif > 0 ? '▲ ' : dif < 0 ? '▼ ' : '') + Math.abs(Math.round(dif * 100)) + '%'}</em></li>`; }).join('')}</ul>` : '<p class="mute">Sem saídas neste mês.</p>'}</div>`)}
  ${sec('futuro" id="pn-futuro', 'Para onde vamos', 'O GPS: as consequências das escolhas de hoje no curto, médio e longo prazo.', `
    <h3 class="pn-sub">Curto prazo · próximos meses</h3>
    <div class="grid g2">
     <div class="card"><h3>O que já está travado</h3><p class="small mute">Parcelas de cartão e dívidas que já vão sair, mês a mês. Evita assumir dívida nova achando que o dinheiro está livre.</p><div id="g-trav" class="gbox"></div></div>
     <div class="card"><h3>Quanto teremos guardado</h3><p class="small mute">Seguindo o plano de cada mês.</p><div id="g-guard" class="gbox"></div></div>
    </div>
    <h3 class="pn-sub">Médio prazo · 1 a 5 anos</h3>
    <div class="card"><h3>Caminho para ficar sem dívidas</h3>${trilha()}</div>
    <div class="grid g2">
     <div class="card"><h3 style="margin-bottom:12px">Metas</h3>${metas.length ? `<ul class="pn-metas">${metas.map(m => `<li><div class="row" style="justify-content:space-between"><b>${esc(m.n)}</b><span class="small">${f(m.tem)} de ${f(m.alvo)}</span></div><div class="bar"><i style="width:${Math.min(100, m.tem / m.alvo * 100)}%"></i></div><small class="mute">${m.conclui === 'já' ? '✓ completa' : m.conclui ? 'completa em ' + mlLongo(m.conclui) + (m.estimado ? ' (estimado)' : '') : 'sem previsão no ritmo atual'}</small></li>`).join('')}</ul>` : '<p class="mute">Nenhuma meta com valor. Crie na aba Metas (menu Mais).</p>'}</div>
     <div class="card"><h3>Quanto falta das dívidas</h3><p class="small mute">A queda de cada dívida seguindo a fila.</p><div id="g-div" class="gbox"></div></div>
    </div>
    <h3 class="pn-sub">Longo prazo · 20 anos</h3>
    <div class="grid g2">
     <div class="card"><h3>Projeção do que dá para juntar</h3><p class="small mute">Guardando <b>${f(aporte)}</b> por mês (a sobra prevista depois das dívidas) × guardando <b>20% a mais</b> (${f(aporte * 1.2)}). Supõe rendimento de 4% ao ano acima da inflação; os valores são em dinheiro de hoje. É uma estimativa para comparar caminhos, não recomendação de investimento.</p>
      <div id="g-longo" class="gbox"></div>
      <p class="small">Em 10 anos: <b>${f(pA[10])}</b> × <b class="pos">${f(pB[10])}</b> · em 20 anos: <b>${f(pA[20])}</b> × <b class="pos">${f(pB[20])}</b> — os 20% a mais viram <b class="pos">${f(pB[20] - pA[20])}</b>.</p></div>
     <div class="card"><h3>Patrimônio líquido</h3><p class="small mute">Guardado + valor do carro − dívidas. Essa linha precisa subir com o tempo.</p><div id="g-patr" class="gbox"></div></div>
    </div>`)}`;
    if ($('#hv')) contar($('#hv'), Math.abs(sm));
    $('#pm').onclick = () => { if (k > 0) { sel = M[k - 1]; render(); } }; $('#nm').onclick = () => { if (k < M.length - 1) { sel = M[k + 1]; render(); } };
    if ($('#hj')) $('#hj').onclick = () => { sel = A; render(); };
    $('#cat-ed').onclick = editarCategorias;
    $$('#v-painel details[data-pn]').forEach(d => d.ontoggle = () => { const f = $$('#v-painel details[data-pn]').filter(x => !x.open).map(x => x.dataset.pn); if (f.join(',') === (D.lsGet('cfcm:pnfech') || '')) return; D.lsSet('cfcm:pnfech', f.join(',')); if (d.open) render(); });
    desenharGraficosPainel();
    const box = id => document.getElementById(id), ir = ym => { if (M.includes(ym)) { sel = ym; render(); } };
    const hist = [...S.arquivo.map(a => a.ym).filter(m => m < M[0]).sort().slice(-11), ...M.filter(m => m <= sel)];
    const deA = (m, c) => { const a = S.arquivo.find(x => x.ym === m); return a ? +a[c] || 0 : 0; };
    if (box('g-hist')) grafico(box('g-hist'), { titulo: 'Entradas e saídas mês a mês', tipo: 'barras', labels: hist, sel, onClick: ir, series: [{ n: 'Entradas', cor: 'var(--c-rec)', v: hist.map(m => M.includes(m) ? R.ent[m] : deA(m, 'ent')) }, { n: 'Saídas', cor: 'var(--neg)', v: hist.map(m => M.includes(m) ? R.sai[m] : deA(m, 'sai')) }] });
    const fut = M.slice(k, k + 6), parcM = m => S.groups.filter(g => g.cartao).flatMap(g => g.lines).filter(l => l.pc).reduce((b, l) => b + valorDoMes(l, m), 0);
    if (box('g-trav')) grafico(box('g-trav'), { titulo: 'Parcelas e dívidas já travadas', tipo: 'barras', labels: fut, sel, onClick: ir, series: [{ n: 'Parcelas no cartão', cor: 'var(--c-cm)', v: fut.map(parcM) }, { n: 'Dívidas (parcelas)', cor: 'var(--c-div)', v: fut.map(m => R.car[m].parc + R.cons[m].parc) }, { n: 'Entradas', cor: 'var(--c-rec)', v: fut.map(m => R.ent[m]) }] });
    if (box('g-longo')) grafico(box('g-longo'), { titulo: 'Projeção em 20 anos', tipo: 'linha', labels: anos.map(t => String(ano0 + t)), rot: x => x, series: [{ n: 'Guardando ' + f0(aporte) + '/mês', cor: 'var(--blue)', v: pA }, { n: 'Guardando 20% a mais', cor: 'var(--pos)', v: pB }] });
  }
  /* telas que saíram do painel: Imposto de Renda; Pendências e diário */
  function rIR() {
    $('#v-ir').innerHTML = `<div class="hero"><div style="flex:1"><h1>Imposto de Renda</h1><p style="margin:6px 0 0" class="small mute">Quem precisa declarar, o que guardar durante o ano e os links oficiais.</p></div></div>` + htmlIR();
    $$('[data-ird]').forEach(c => c.onchange = () => commit(s => { s.ir.docs[c.dataset.ird] = c.checked; }));
    const z = $('#ir-zera'); if (z) z.onclick = () => commit(s => { s.ir.docs = {}; }, 'Lista de documentos zerada');
  }
  function rPend() {
    $('#v-pendencias').innerHTML = `<div class="hero"><div style="flex:1"><h1>Pendências e diário</h1><p style="margin:6px 0 0" class="small mute">O que falta resolver, e as decisões que vocês tomaram (com data).</p></div></div>
    <div class="grid g2 sec"><div class="card"><h3>Pendências</h3><ul class="list">${S.pend.map((p, i) => `<li><input type="checkbox" id="pd-${i}" data-pd="${i}" ${p.ok ? 'checked' : ''}><label for="pd-${i}" class="${p.ok ? 'done' : ''}" style="flex:1">${esc(p.t)}</label><button class="lixo" data-pdx="${i}" aria-label="Excluir pendência: ${esc(p.t)}" title="Excluir">${ICON.lixo}</button></li>`).join('') || '<li class="mute">Nenhuma pendência.</li>'}</ul>
     <div class="row" style="margin-top:10px"><input type="text" id="pdn" placeholder="Nova pendência" style="flex:1" aria-label="Nova pendência"><button id="pda" class="pri">Adicionar</button></div></div>
     <div class="card"><h3>Diário de decisões</h3>${diarioHTML()}</div></div>`;
    $$('[data-pd]').forEach(c => c.onchange = () => commit(s => { s.pend[+c.dataset.pd].ok = c.checked; }));
    $$('[data-pdx]').forEach(c => c.onclick = () => commit(s => { s.pend.splice(+c.dataset.pdx, 1); }, 'Pendência excluída'));
    const add = () => { const t = $('#pdn').value.trim(); if (t) commit(s => { s.pend.push({ t, ok: false }); }); }; $('#pda').onclick = add; $('#pdn').onkeydown = e => { if (e.key === 'Enter') add(); };
  }
  function editarCategorias() {
    modal('Categorias', `<p class="small mute">Renomeie à vontade. Para excluir, as contas daquela categoria passam para "Outros".</p><ul class="list" id="ce-l">${S.cats.map(c => `<li><input type="text" data-ce="${esc(c.id)}" value="${esc(c.n)}" style="flex:1" aria-label="Nome da categoria">${c.id === 'outros' ? '' : `<button class="lixo" data-cx="${esc(c.id)}" aria-label="Excluir ${esc(c.n)}">${ICON.lixo}</button>`}</li>`).join('')}</ul><div class="row"><input type="text" id="ce-n" placeholder="Nova categoria" style="flex:1"><button id="ce-a">Adicionar</button></div>`,
      [{ t: 'Cancelar' }, { t: 'Salvar', c: 'pri', fn: o => { const nomes = [...o.querySelectorAll('[data-ce]')].map(i => [i.dataset.ce, i.value.trim()]), sai = [...o.querySelectorAll('li.sai')].map(li => li.dataset.id), novas = [...o.querySelectorAll('li.nova')].map(li => li.dataset.n);
        commit(s => { nomes.forEach(([id, n]) => { const c = s.cats.find(x => x.id === id); if (c && n) c.n = n; }); s.cats = s.cats.filter(c => !sai.includes(c.id)); s.groups.forEach(g => g.lines.forEach(l => { if (sai.includes(l.cat)) l.cat = 'outros'; })); novas.forEach(n => s.cats.push({ id: uid(), n })); }, 'Categorias salvas'); } }],
      o => {
        o.querySelectorAll('[data-cx]').forEach(b => b.onclick = () => { const li = b.closest('li'); li.classList.add('sai'); li.dataset.id = b.dataset.cx; li.style.display = 'none'; });
        o.querySelector('#ce-a').onclick = () => { const n = o.querySelector('#ce-n').value.trim(); if (!n) return; const li = document.createElement('li'); li.className = 'nova'; li.dataset.n = n; li.textContent = n + ' (nova)'; o.querySelector('#ce-l').appendChild(li); o.querySelector('#ce-n').value = ''; };
      });
  }
  function avisos() {
    const M = S.months, a = [];
    const accNeg = M.filter(ym => R.acum[ym] < -0.5);
    if (accNeg.length) a.push(`<div class="av bad">Em <b>${accNeg.map(ml).join(', ')}</b> o guardado fica negativo. Informe o dinheiro que já existe em conta (aba Meses) ou adie um pagamento.</div>`);
    // pagar um acordo com o dinheiro juntado nos meses anteriores não é "mês no vermelho"
    const negs = M.filter(ym => R.saldo[ym] + (R.neg[ym] ? R.neg[ym].tot : 0) < -0.5 && !accNeg.includes(ym));
    if (negs.length) a.push(`<div class="av">Meses em que sai mais do que entra: <b>${negs.map(ml).join(', ')}</b>. O guardado dos meses anteriores cobre.</div>`);
    const rg = S.groups.find(g => g.tipo === 'in'), fx = ym => rg ? rg.lines.filter(l => /sal/i.test(l.id + l.n)).reduce((x, l) => x + CF.valorLinha(l, ym), 0) : 0;
    for (let k = 1; k < M.length; k++) { const a0 = fx(M[k - 1]), a1 = fx(M[k]); if (a0 > 0 && a1 < a0 * 0.75) { a.push(`<div class="av">A partir de <b>${ml(M[k])}</b> os salários caem de ${f0(a0)} para ${f0(a1)} por mês.</div>`); break; } }
    a.push(R.fimNeg ? `<div class="av ok">Seguindo a fila, <b>todas as dívidas ficam quitadas em ${ml(R.fimNeg)}</b>.</div>` : `<div class="av">No período, ainda ficam abertas: <b>${etapas().filter(x => !x.q).map(x => esc(x.n)).join(', ')}</b>.</div>`);
    const rm = M.find(ym => R.acum[ym] - (R.fundo[ym] || 0) >= S.reserva);
    if (!S.reservaPrimeiro) a.push(rm ? `<div class="av ok">A reserva de ${f0(S.reserva)} fica pronta em <b>${ml(rm)}</b>.</div>` : `<div class="av bad">A reserva de ${f0(S.reserva)} não é atingida no período.</div>`);

    return a;
  }
  /* ---------- MESES ---------- */
  // grupos fechados na tabela (cada um abre/fecha sozinho; fica lembrado neste navegador)
  const gruposFechados = () => { try { const v = JSON.parse(localStorage.getItem('cfcm:mfech') || '[]'); return Array.isArray(v) ? v.filter(x => typeof x === 'string') : []; } catch (e) { return []; } };
  /* alavanca única: com algum bloco aberto mostra "Fechar todos"; com todos fechados, "Abrir todos" */
  const alavancaBlocos = id => { const fe = S.groups.length && S.groups.every(g => gruposFechados().includes(g.id)); return `<button id="${id}" class="alav${fe ? '' : ' ab'}" data-alav aria-pressed="${!fe}" title="${fe ? 'Mostrar as linhas de todos os blocos' : 'Mostrar só o total de cada bloco'}"><span class="alav-t" aria-hidden="true"><i></i></span>${fe ? 'Abrir todos' : 'Fechar todos'}</button>`; };
  document.addEventListener('click', e => { if (!e.target.closest('[data-alav]')) return; const fe = S.groups.every(g => gruposFechados().includes(g.id)); salvarFechados(fe ? [] : S.groups.map(g => g.id)); render(); });
  /* ✓ pago ao lado da conta (e da fatura toda, no cartão) */
  const botaoPago = (l, ym) => { const v = valorDoMes(l, ym); if (v < 0.005) return '<span class="pgb vz" aria-hidden="true"></span>'; const g = linha(l.id)[0], pago = CF.situacao(S, l, ym, v).estado === 'pago', rec = g && g.tipo === 'in'; return `<button class="pgb${pago ? ' on' : ''}" data-pgx="${esc(l.id)}|${ym}" title="${pago ? 'Desmarcar (' + (rec ? 'recebido' : 'pago') + ' em ' + ml(ym) + ')' : 'Marcar como ' + (rec ? 'recebido' : 'pago') + ' em ' + ml(ym)}" aria-label="${pago ? 'Desmarcar' : 'Marcar como ' + (rec ? 'recebido' : 'pago')}: ${esc(l.n)} em ${ml(ym)}" aria-pressed="${pago}">✓</button>`; };
  const botaoFatura = (g, ym) => { if (!g.cartao) return ''; const its = g.lines.map(l => ({ l, v: valorDoMes(l, ym) })).filter(x => x.v > 0.005); if (!its.length) return ''; const pago = its.every(x => CF.situacao(S, x.l, ym, x.v).estado === 'pago'); return `<button class="pgb pgf${pago ? ' on' : ''}" data-pgf="${esc(g.id)}|${ym}" title="${pago ? 'Fatura de ' + ml(ym) + ' paga — clique para desmarcar' : 'Marcar a fatura de ' + ml(ym) + ' como paga'}" aria-label="${pago ? 'Desmarcar a fatura' : 'Marcar a fatura toda como paga'}: ${esc(g.n)} em ${ml(ym)}" aria-pressed="${pago}">✓</button>`; };
  document.addEventListener('click', e => { const a = e.target.closest('[data-pgx],[data-pgf]'); if (!a) return; e.preventDefault(); e.stopPropagation(); const [id, ym] = (a.dataset.pgx || a.dataset.pgf).split('|'); if (a.dataset.pgx) alternarPago(id, ym); else alternarFatura(id, ym); });
  const salvarFechados = l => { try { localStorage.setItem('cfcm:mfech', JSON.stringify(l)); } catch (e) { } };
  let scrollX = null, scrollY = 0, entrouMeses = false;
  function rMeses() {
    if (estreito()) return rMesesLista();
    const M = S.months, A = H.ativa, dp = S.diaPgto; const tw0 = $('.tw'); if (entrouMeses) { scrollX = null; scrollY = 0; entrouMeses = false; } else if (tw0) { scrollX = tw0.scrollLeft; scrollY = tw0.scrollTop; }
    const ARQ = verArq ? S.arquivo.map(a => a.ym).filter(ym => !M.includes(ym)) : [];
    const isAuto = l => l.car === 'parcela' || l.car === 'cons' || l.car === 'neg' || l.car === 'emp' || (l.car === 'amort' && S.car.auto);
    const cell = (l, ym) => {
      const cur = ym === A ? ' cur' : '';
      if (isAuto(l)) { const v = CF.valor(R, l, ym), tt = l.car === 'neg' && R.neg[ym].pagas.length ? 'Pagos: ' + R.neg[ym].pagas.map(d => d.n).join(', ') : 'Calculado sozinho (aba Dívidas)', pg = l.car !== 'neg' && v > 0.005 && CF.situacao(S, l, ym, v).estado === 'pago'; return `<td class="auto${cur}${pg ? ' pg-ok' : ''}" data-t="cv|${esc(l.id)}|${ym}"${l.car !== 'neg' && v > 0.005 ? ` data-pg="${esc(l.id)}|${ym}"` : ''} title="${esc(tt)}">${v > 0.005 ? NUM.format(v) : '—'}${pg ? '' : ''}</td>`; }
      if (l.pc) { const v = CF.valorLinha(l, ym), p = CF.parcelaDe(l, ym), pg = v > 0.005 && CF.situacao(S, l, ym, v).estado === 'pago'; return `<td class="auto${cur}${pg ? ' pg-ok' : ''}"${v ? ` data-pg="${esc(l.id)}|${ym}"` : ''}>${v ? '<span class="pcx">' + NUM.format(v) + '<small class="xn">' + p + '</small></span>' : '—'}${pg ? '' : ''}</td>`; }
      const v = CF.valorLinha(l, ym), sit = CF.situacao(S, l, ym, v), sobre = l.rec && l.v[ym] !== undefined;
      const marca = sit.estado === 'pago' ? (Math.abs(sit.dif) > 0.005 ? `<small class="rl ok" title="Pago com valor diferente do previsto">pago ${NUM.format(sit.pago)}</small>` : '') : sit.estado === 'parcial' ? `<small class="rl" title="Pagamento parcial">pago ${NUM.format(sit.pago)}</small>` : '';
      return `<td class="${cur}${l.rec ? ' rec' : ''}${sit.estado === 'pago' ? ' pg-ok' : ''}"${v > 0.005 ? ` data-pg="${esc(l.id)}|${ym}"` : ''}><input class="in${sobre ? ' sobre' : ''}" inputmode="decimal" data-l="${esc(l.id)}" data-m="${ym}" value="${v || sobre ? NUM.format(v) : ''}" aria-label="${esc(l.n)} em ${ml(ym)}${l.rec ? ' (repete sozinho)' : ''}">${marca}</td>`;
    };
    const cArq = (l, ym) => { const v = l.car ? null : CF.valorLinha(l, ym); return `<td class="arq">${v ? NUM.format(v) : '—'}</td>`; };
    const a2 = ym => S.arquivo.find(a => a.ym === ym) || {};
    let rows = ''; const fech = gruposFechados();
    /* linhas que saíram da tabela (arquivar/excluir) e ficaram no histórico: voltam a aparecer nas colunas dos meses arquivados */
    const histDe = gid => { const mapa = new Map(); if (!ARQ.length) return []; S.arquivo.filter(a => ARQ.includes(a.ym)).forEach(a => (a.linhas || []).forEach(x => { const gg = S.groups.find(y => y.id === x.gid) || S.groups.find(y => y.n === x.g); const dono = gg ? gg.id : '__fora'; if (dono !== gid) return; const k = (gid === '__fora' ? x.g + ' · ' : '') + x.n; const r = mapa.get(k) || { n: k, cat: x.cat, v: {} }; r.v[a.ym] = CF.fixo((r.v[a.ym] || 0) + x.v); mapa.set(k, r); })); return [...mapa.values()]; };
    const linhaHist = (h, cls) => `<tr class="${cls} hist"><th scope="row"><div class="lcell"><span class="ln mute" title="Saiu da tabela; guardada no histórico">${esc(h.n)} <small>(histórico)</small></span></div></th>${ARQ.map(ym => `<td class="arq">${h.v[ym] ? NUM.format(h.v[ym]) : '—'}</td>`).join('')}${M.map(() => '<td class="hist-vazio"></td>').join('')}</tr>`;
    const totArq = (g, ym) => CF.fixo(g.lines.reduce((a, l) => a + (l.car ? 0 : CF.valorLinha(l, ym)), 0) + histDe(g.id).reduce((a, h) => a + (h.v[ym] || 0), 0));
    S.groups.forEach(g => {
      const fc = fech.includes(g.id), nl = g.lines.length;
      rows += `<tr class="gh g-${esc(g.id)}${fc ? ' fech' : ''}"><th scope="row"><div class="ghc"><button class="gtg" data-gtg="${esc(g.id)}" aria-expanded="${!fc}" title="${esc(dicaGrupo(g))}"><i class="chev" aria-hidden="true"></i><span class="gn">${esc(g.n)}</span></button>${botaoFatura(g, M.includes(A) ? A : M[0])}<button class="addb add2" data-add="${esc(g.id)}" data-dica="+ Adicionar em ${esc(g.n)}" aria-label="Adicionar em ${esc(g.n)}"><span aria-hidden="true">+</span></button></div></th>${ARQ.map(ym => `<td class="arq">${totArq(g, ym) ? f(totArq(g, ym)) : '—'}</td>`).join('')}${M.map(ym => `<td class="${ym === A ? 'cur' : ''}${Math.abs(R.g[g.id + '|' + ym]) < 0.005 ? ' zero' : ''}" data-t="g|${esc(g.id)}|${ym}"${g.cartao ? ` data-gpg="${esc(g.id)}|${ym}"` : ''}>${Math.abs(R.g[g.id + '|' + ym]) < 0.005 ? '—' : f(R.g[g.id + '|' + ym])}</td>`).join('')}</tr>`;
      if (fc) return;
      if (!g.lines.length) rows += `<tr class="g-${esc(g.id)} vazia"><th scope="row" colspan="1"><span class="mute small">${g.cartao ? 'Nenhuma compra ainda · use o <b>+</b> do cartão' : 'Nada aqui ainda.'}</span></th>${ARQ.map(() => '<td class="arq"></td>').join('')}${M.map(() => '<td></td>').join('')}</tr>`;
      g.lines.forEach(l => { rows += `<tr class="g-${esc(g.id)}"><th scope="row"><div class="lcell"><span class="ic3">${botaoPago(l, M.includes(A) ? A : M[0])}<button class="mv" data-up="${esc(l.id)}" title="Subir" aria-label="Subir ${esc(l.n)}">▲</button>${l.car ? `<span class="ico-auto" title="Calculado sozinho">${ICON.auto}</span>` : `<button class="lixo" data-del="${esc(l.id)}" title="Excluir linha" aria-label="Excluir ${esc(l.n)}">${ICON.lixo}</button>`}<button class="mv" data-dn="${esc(l.id)}" title="Descer" aria-label="Descer ${esc(l.n)}">▼</button></span><button class="ln" data-ed="${esc(l.id)}" title="${esc(dicaLinha(g, l))}">${esc(l.n)}${l.d ? ' <small>· dia ' + l.d + '</small>' : ''}${l.pc ? ' <small>· ' + l.pc.n + 'x</small>' : ''}${l.rec ? ' <small>· ↻ ' + (l.rec.cada === 1 ? 'todo mês' : 'a cada ' + l.rec.cada + ' meses') + '</small>' : ''}${isAuto(l) ? ' <small>· automático</small>' : ''}</button></div></th>${ARQ.map(ym => cArq(l, ym)).join('')}${M.map(ym => cell(l, ym)).join('')}</tr>`; });
      histDe(g.id).forEach(h => { rows += linhaHist(h, 'g-' + esc(g.id)); });
    });
    { const fora = histDe('__fora'); if (fora.length) { rows += `<tr class="gh hist"><th scope="row"><div class="ghc"><span class="gn">Blocos já excluídos</span></div></th>${ARQ.map(ym => { const t = CF.fixo(fora.reduce((a, h) => a + (h.v[ym] || 0), 0)); return `<td class="arq">${t ? f(t) : '—'}</td>`; }).join('')}${M.map(() => '<td></td>').join('')}</tr>`; fora.forEach(h => { rows += linhaHist(h, ''); }); } }
    // o que é adiantamento de dívida (dinheiro extra), separado das contas normais do mês
    const adiMes = ym => (R.car[ym] ? R.car[ym].amo : 0) + (R.cons[ym] ? R.cons[ym].amo : 0) + Object.values(R.emp).reduce((t, x) => t + (x[ym] ? x[ym].amo : 0), 0) + (R.neg[ym] ? R.neg[ym].tot : 0);
    const contasMes = ym => R.sai[ym] - adiMes(ym);
    /* detalhe de "Para as dívidas": só as partes que existem em algum mês; nos acordos, o nome de quem foi pago */
    const subDiv = () => [['car', '· ' + NF() + ' (adiantar)', ym => R.car[ym] ? R.car[ym].amo : 0], ['cons', '· consignado (adiantar)', ym => R.cons[ym] ? R.cons[ym].amo : 0], ...(S.emps || []).map(e => ['e', '· ' + e.n + ' (adiantar)', ym => R.emp[e.id] && R.emp[e.id][ym] ? R.emp[e.id][ym].amo : 0]), ['neg', '· acordos negativados', ym => R.neg[ym] ? R.neg[ym].tot : 0]]
      .filter(([, , fn]) => M.some(ym => fn(ym) > 0.005)).map(([k, lab, fn]) => `<tr class="tot t-sub"><th scope="row">${esc(lab)}</th>${ARQ.map(() => '<td class="arq"></td>').join('')}${M.map(ym => { const v = fn(ym), nm = k === 'neg' && R.neg[ym] ? R.neg[ym].pagas.map(d => d.n + (d.prio ? ' ⚡' : '')).join(', ') : ''; return `<td class="${ym === A ? 'cur' : ''}"${nm ? ` title="${esc(nm)}"` : ''}>${v > 0.005 ? f(v) + (nm ? `<small>${esc(nm)}</small>` : '') : '—'}</td>`; }).join('')}</tr>`).join('');
    const linhaR = (lab, key, fn, c2, colr, tit) => `<tr class="tot ${c2 || ''}"><th scope="row" title="${esc(tit || '')}">${lab}</th>${ARQ.map(() => '<td class="arq">—</td>').join('')}${M.map(ym => { const v = CF.fixo(fn(ym)); return `<td class="${colr ? (Math.abs(v) < 0.005 ? 'zero' : cls(v)) : ''}${ym === A ? ' cur' : ''}">${['adi', 'dog', 'fun'].includes(key) && v < 0.005 ? '—' : colr ? (Math.abs(v) < 0.005 ? 'R$ 0,00' : fs(v)) : f(v)}</td>`; }).join('')}</tr>`;
    const sumRow = (lab, key, colr, c2, arqKey) => `<tr class="tot ${c2 || ''}"><th scope="row">${lab}</th>${ARQ.map(ym => `<td class="arq">${a2(ym)[arqKey] != null ? f(a2(ym)[arqKey]) : '—'}</td>`).join('')}${M.map(ym => `<td data-t="${key}|${ym}" class="${colr ? cls(R[key][ym]) : ''}${ym === A ? ' cur' : ''}">${colr ? fs(R[key][ym]) : f(R[key][ym])}</td>`).join('')}</tr>`;
    const todosAb = !fech.length, todosFe = S.groups.every(g => fech.includes(g.id));
    const CURTO = { importar: ['📥', 'Importar'], entrada: ['💰', 'Entrada'], compra: ['💳', 'Compra'], gasto: ['🧾', 'Gasto'], conferir: ['🏦', 'Conferir'] };
    $('#v-meses').innerHTML = `
   <div class="twrap"><button class="fl l" id="fl" aria-label="Meses anteriores">◀</button>
   <div class="tcol"><div class="ms-strip">
    <div class="ms-sec ms-tit"><h1>Planejamento <span class="ms-mes">${esc(ml(M.includes(A) ? A : M[0]))}</span></h1><span class="ms-como">${comoF('meses')}</span></div><div class="ms-sec"><span class="ms-cap">Blocos</span>${alavancaBlocos('gtog')}
    </div><div class="ms-sec"><span class="ms-cap">Lançar</span><div class="ms-gp" role="group" aria-label="Lançar">${ACOES_RAPIDAS.map(([a, t]) => `<button data-ar="${a}" title="${esc(t.replace(/^\S+ /, ''))}"><span aria-hidden="true">${CURTO[a][0]}</span> ${CURTO[a][1]}</button>`).join('')}</div>
    </div><div class="ms-sec"><span class="ms-cap">Mês</span><div class="ms-gp" role="group" aria-label="O mês"><span class="ms-par"><button id="exm" title="O primeiro mês sai da tabela e vai para o histórico">${ICON.escudo} Arquivar ${esc(ml(M[0]))}</button><button id="inm" title="Acrescentar mais um mês no fim da tabela">${ICON.mais} Incluir ${esc(ml(nextYm(M[M.length - 1])))}</button></span>${S.arquivo.length ? `<label class="chk small"><input type="checkbox" id="varq" ${verArq ? 'checked' : ''}><span>Ver ${S.arquivo.length} arquivado(s)</span></label>` : ''}</div>
   </div></div>
   <div class="tw" tabindex="0" aria-label="Tabela de planejamento; role para os lados para ver mais meses"><table class="tg"><caption class="sr">Planejamento por mês de competência, de ${ml(M[0])} a ${ml(M[M.length - 1])}</caption><thead><tr><th scope="col" class="th-din"><span class="sr">Item</span><label class="ms-din" title="Quanto havia na conta antes do primeiro mês da tabela; é o ponto de partida do Guardado"><span class="ms-din-t">🏦 Em conta antes de ${esc(ml(M[0]))}</span><input type="text" class="in" id="sini" inputmode="decimal" value="${NUM.format(+S.saldoInicial || 0)}"></label></th>${ARQ.map(ym => `<th scope="col" class="arq">${ml(ym)}<small>arquivado</small></th>`).join('')}${M.map(ym => `<th scope="col" class="${ym === A ? 'cur' : ''}" data-h="${ym}">${ml(ym)}<small>salários ${salariosDe(ym)}</small></th>`).join('')}</tr></thead><tbody>${rows}
   <tr class="tot tsep"><th scope="row" colspan="1">Resumo do mês</th>${ARQ.map(() => '<td class="arq"></td>').join('')}${M.map(ym => `<td class="${ym === A ? 'cur' : ''}"></td>`).join('')}</tr>
   ${sumRow('Entradas', 'ent', 0, 't-in', 'ent')}${linhaR('− Contas do mês', 'contas', ym => contasMes(ym), 't-out', '', 'Tudo o que se paga no mês, sem o dinheiro extra que vai para adiantar dívidas')}${linhaR('= Sobra antes das dívidas', 'antes', ym => R.ent[ym] - contasMes(ym), '', 1, 'Quanto sobra depois de pagar as contas do mês')}${linhaR('− Para as dívidas', 'adi', ym => adiMes(ym), 't-adi', '', 'Dinheiro extra usado para quitar antes (carro, consignado, acordos). Veja a aba Dívidas.')}${subDiv()}${linhaR('= Sobra do mês', 'saldo', ym => R.saldo[ym], 't-sob', 1, 'O que fica livre depois de tudo')}${M.some(ym => R.saldo[ym] < -0.005) ? linhaR('↳ tirado do guardado', 'dog', ym => Math.max(0, -R.saldo[ym]), 't-sub', '', 'Quando a sobra do mês fica negativa (por exemplo, um acordo pago à vista), a diferença sai do dinheiro guardado — não é dívida nova.') : ''}${M.some(ym => R.fundo[ym] > 0.005) ? linhaR('↳ juntando p/ próximo acordo', 'fun', ym => R.fundo[ym] || 0, 't-sub', '', 'Parte do guardado reservada para o próximo acordo da fila (aba Dívidas)') : ''}${sumRow('Guardado (acumulado)', 'acum', 1, 't-acc', 'acum')}
   <tr class="tot t-div"><th scope="row">${esc(NF())}: falta quitar</th>${ARQ.map(ym => `<td class="arq">${a2(ym).carB != null ? f(a2(ym).carB) : '—'}</td>`).join('')}${M.map(ym => `<td data-t="carB|${ym}" class="${ym === A ? 'cur' : ''}">${f(R.car[ym].B)}</td>`).join('')}</tr>
   <tr class="tot t-div"><th scope="row">Consignado: falta quitar</th>${ARQ.map(ym => `<td class="arq">${a2(ym).consB != null ? f(a2(ym).consB) : '—'}</td>`).join('')}${M.map(ym => `<td data-t="consB|${ym}" class="${ym === A ? 'cur' : ''}">${f(R.cons[ym].B)}</td>`).join('')}</tr></tbody></table></div></div>
   <button class="fl r" id="fr" aria-label="Próximos meses">▶</button></div>`;
    const tw = $('.tw'), colW = () => { const th = $('.tg thead th:nth-child(2)'); return th ? th.offsetWidth : 130; };
    const go = n => tw.scrollBy({ left: n * colW() * 3 }); const toMes = ym => { const th = $(`.tg thead th[data-h="${ym}"]`), f1 = $('.tg thead th:first-child'); if (th) tw.scrollTo({ left: th.offsetLeft - f1.offsetWidth }); };
    $('#fl').onclick = () => go(-1); $('#fr').onclick = () => go(1);
    ajustarAlturaMeses(); requestAnimationFrame(ajustarAlturaMeses); setTimeout(ajustarAlturaMeses, 350); setTimeout(ajustarAlturaMeses, 1200);
    tw.onkeydown = e => { if (e.target !== tw) return; if (e.key === 'ArrowRight') { go(1); e.preventDefault(); } if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); } };
    if (scrollX != null) { tw.style.scrollBehavior = 'auto'; tw.scrollLeft = scrollX; tw.scrollTop = scrollY; tw.style.scrollBehavior = ''; } else setTimeout(() => { tw.style.scrollBehavior = 'auto'; toMes(A); tw.style.scrollBehavior = ''; }, 0);
    $$('.tg input.in').forEach(inp => {
      inp.onfocus = () => inp.select();
      inp.onchange = () => {
        const [, l] = linha(inp.dataset.l); if (!l) return; const ym = inp.dataset.m, volta = () => { const x = CF.valorLinha(l, ym); inp.value = x ? NUM.format(x) : ''; };
        if (D.soLeitura()) { volta(); return toast('Esta janela está só para leitura.'); }
        const vazio = !inp.value.trim(), v = vazio ? 0 : lerCampo(inp); if (v === null) return volta();
        D.antesDeMudar(S);
        if (l.rec) { if (vazio) delete l.v[ym]; else l.v[ym] = v; }   // na linha que repete, 0 digitado = "neste mês não tem"
        else if (v) l.v[ym] = v; else delete l.v[ym];
        volta(); inp.classList.toggle('sobre', !!(l.rec && l.v[ym] !== undefined)); salvar(); atualizarNumeros();
      };
      inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const all = $$('.tg input.in'); const me = all.indexOf(inp), col = inp.dataset.m; const n = all.slice(me + 1).find(x => x.dataset.m === col); if (n) n.focus(); else inp.blur(); } };
    });
    $$('[data-gtg]').forEach(b => b.onclick = () => { const id = b.dataset.gtg, l = gruposFechados(), i = l.indexOf(id); if (i < 0) l.push(id); else l.splice(i, 1); salvarFechados(l); render(); setTimeout(() => { const n = $('[data-gtg="' + CSS.escape(id) + '"]'); if (n) n.focus(); }, 30); });
    $$('[data-add]').forEach(b => b.onclick = () => novaLinha(b.dataset.add));
    $$('[data-ed]').forEach(b => b.onclick = () => editLinha(b.dataset.ed));
    const mexer = (id, d) => commit(st => { for (const g of st.groups) { const k = g.lines.findIndex(x => x.id === id); if (k < 0) continue; let j = k + d; while (j >= 0 && j < g.lines.length && g.lines[j].car) j += d; if (j < 0 || j >= g.lines.length) return; const [x] = g.lines.splice(k, 1); g.lines.splice(j, 0, x); return; } });
    $$('[data-up]').forEach(b => b.onclick = () => { const id = b.dataset.up; mexer(id, -1); setTimeout(() => { const n = $('[data-up="' + CSS.escape(id) + '"]'); if (n) n.focus(); }, 30); });
    $$('[data-dn]').forEach(b => b.onclick = () => { const id = b.dataset.dn; mexer(id, 1); setTimeout(() => { const n = $('[data-dn="' + CSS.escape(id) + '"]'); if (n) n.focus(); }, 30); });
    $$('[data-del]').forEach(b => b.onclick = () => excluirLinha(b.dataset.del));
    ligarMesesExtra();
    if ($('#varq')) $('#varq').onchange = e => { verArq = e.target.checked; scrollX = 0; render(); };
  }
  /* Meses no celular: um mês por vez, em lista */
  /* passar o dedo para o lado troca o mês (celular) */
  let mlDesliza = 0;
  function irMes(d) { const M = S.months, k = M.indexOf(sel), j = k + d; if (j < 0 || j >= M.length) { const r = $('#v-' + view); if (r) { r.style.transition = 'transform .2s'; r.style.transform = 'translateX(' + (d > 0 ? -24 : 24) + 'px)'; setTimeout(() => { r.style.transform = ''; }, 200); } return; } sel = M[j]; mlDesliza = d; render(); }
  function ligarDeslizeMeses(raiz) {
    const aba = raiz.id.replace(/^v-/, '');
    if (raiz.dataset.desliza) return; raiz.dataset.desliza = '1';
    let x0 = 0, y0 = 0, dx = 0, modo = '';
    raiz.addEventListener('touchstart', e => { if (!estreito() || view !== aba || e.touches.length > 1 || e.target.closest('select,textarea,.tw,input[type=range],.avq-l')) { modo = 'nao'; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; modo = ''; raiz.style.transition = 'none'; }, { passive: true });
    raiz.addEventListener('touchmove', e => {
      if (modo === 'nao') return; const t = e.touches[0], ax = t.clientX - x0, ay = t.clientY - y0;
      if (!modo) { if (Math.abs(ax) < 12 && Math.abs(ay) < 12) return; modo = Math.abs(ax) > Math.abs(ay) * 1.3 ? 'lado' : 'nao'; if (modo === 'nao') return; }
      dx = ax; raiz.style.transform = 'translateX(' + (dx * 0.45) + 'px)'; raiz.style.opacity = String(Math.max(.55, 1 - Math.abs(dx) / 700));
    }, { passive: true });
    const fim = () => { const era = modo; modo = ''; raiz.style.transition = 'transform .2s, opacity .2s'; raiz.style.transform = ''; raiz.style.opacity = ''; if (era === 'lado' && Math.abs(dx) > 60) irMes(dx < 0 ? 1 : -1); dx = 0; };
    raiz.addEventListener('touchend', fim); raiz.addEventListener('touchcancel', fim);
  }
  /* Meses no celular: mesma informação e as mesmas funções da tabela do computador, um mês por vez */
  let organizar = false, mlExtAberto = false;
  const valorDoMes = (l, ym) => CF.AUTO.includes(l.car) ? CF.valor(R, l, ym) : CF.valorLinha(l, ym);
  function alternarPago(lid, ym) {
    const [g, l] = linha(lid); if (!l) return; const v = valorDoMes(l, ym); if (v < 0.005) return toast('Nada previsto em ' + ml(ym) + ' para "' + l.n + '".');
    const sit = CF.situacao(S, l, ym, v), ok = g.tipo === 'in' ? 'recebido' : 'pago';
    commit(s => { const k = ym + '|' + lid; if (sit.estado === 'pago') delete s.real[k]; else { const r = s.real[k] || (s.real[k] = { pg: [], fim: false }); r.pg.push({ v: r.pg.length ? sit.falta : null, d: CF.hojeISO() }); r.fim = true; } },
      sit.estado === 'pago' ? '"' + l.n + '" voltou para em aberto' : '✓ ' + l.n + ' ' + ok + ' (' + ml(ym) + ')');
  }
  /* fatura inteira de um cartão num mês */
  function alternarFatura(gid, ym) {
    const g = S.groups.find(x => x.id === gid); if (!g) return;
    const its = g.lines.map(l => ({ l, v: valorDoMes(l, ym) })).filter(x => x.v > 0.005).map(x => ({ ...x, sit: CF.situacao(S, x.l, ym, x.v) }));
    if (!its.length) return toast('Fatura vazia em ' + ml(ym) + '.');
    const todas = its.every(x => x.sit.estado === 'pago');
    commit(s => its.forEach(x => { const k = ym + '|' + x.l.id; if (todas) delete s.real[k]; else if (x.sit.estado !== 'pago') { const r = s.real[k] || (s.real[k] = { pg: [], fim: false }); r.pg.push({ v: r.pg.length ? x.sit.falta : null, d: CF.hojeISO() }); r.fim = true; } }),
      todas ? 'Fatura ' + g.n + ' voltou para em aberto' : '✓ Fatura ' + g.n + ' paga (' + ml(ym) + ')');
  }
  /* incluir / arquivar mês e dinheiro inicial: iguais no computador e no celular */
  function ligarMesesExtra() {
    const M = S.months;
    $('#inm').onclick = () => commit(s => { const last = s.months[s.months.length - 1], nx = nextYm(last); s.months.push(nx); s.groups.forEach(g => g.lines.forEach(l => { if (l.v[last] && !l.car && !l.pc && !l.rec && !l.naoRepetir) l.v[nx] = l.v[last]; })); }, 'Mês ' + ml(nextYm(M[M.length - 1])) + ' incluído (copiei os valores fixos do mês anterior)');
    $('#exm').onclick = arquivarMes;
    $('#sini').onchange = e => { const v = lerCampo(e.target, true); if (v !== null) commit(s => { s.saldoInicial = v; }); };
  }
  function rMesesLista() {
    const M = S.months; if (!M.includes(sel)) sel = M.includes(H.ativa) ? H.ativa : M[0]; const k = M.indexOf(sel), A = H.ativa, fech = gruposFechados();
    const isAuto = l => l.car === 'parcela' || l.car === 'cons' || l.car === 'neg' || l.car === 'emp' || (l.car === 'amort' && S.car.auto);
    const valorCel = l => {
      if (isAuto(l)) { const v = CF.valorEfetivo(S, R, l, sel), pv = valorDoMes(l, sel), pg = l.car !== 'neg' && pv > 0.005 && CF.situacao(S, l, sel, pv).estado === 'pago'; return `<span class="mv-auto${pg ? ' pg-ok' : ''}"${l.car !== 'neg' && pv > 0.005 ? ` data-pg="${esc(l.id)}|${sel}"` : ''} title="Calculado sozinho (aba Dívidas)">${v > 0.005 ? f(v) : '—'}${pg ? '' : ''}</span>`; }
      if (l.pc) { const v = CF.valorLinha(l, sel), pg = v > 0.005 && CF.situacao(S, l, sel, v).estado === 'pago'; return v ? `<span class="mv-pc${pg ? ' pg-ok' : ''}" data-pg="${esc(l.id)}|${sel}"><span class="pcx">${NUM.format(v)}<small class="xn">${CF.parcelaDe(l, sel)}</small></span>${pg ? '' : ''}</span>` : '<span class="mv-auto">—</span>'; }
      const v = CF.valorLinha(l, sel), sit = CF.situacao(S, l, sel, v), sobre = l.rec && l.v[sel] !== undefined;
      const marca = sit.estado === 'pago' ? (Math.abs(sit.dif) > 0.005 ? `<small class="rl ok">pago ${NUM.format(sit.pago)}</small>` : '') : sit.estado === 'parcial' ? `<small class="rl">pago ${NUM.format(sit.pago)}</small>` : '';
      return `<span class="mv-in${l.rec ? ' rec' : ''}${sit.estado === 'pago' ? ' pg-ok' : ''}"${v > 0.005 ? ` data-pg="${esc(l.id)}|${sel}"` : ''}><input class="in${sobre ? ' sobre' : ''}" inputmode="decimal" data-l="${esc(l.id)}" data-m="${sel}" value="${v || sobre ? NUM.format(v) : ''}" placeholder="0,00" aria-label="${esc(l.n)} em ${ml(sel)}${l.rec ? ' (repete sozinho)' : ''}">${marca}</span>`;
    };
    const adi = (R.car[sel] ? R.car[sel].amo : 0) + (R.cons[sel] ? R.cons[sel].amo : 0) + (R.neg[sel] ? R.neg[sel].tot : 0), contas = R.sai[sel] - adi;
    // c: cor só do valor (pos/neg/mute); a classe da linha (t-adi, ml-sob) vai à parte
    const lin = (lab, v, c, tit) => { const cor = (c || '').split(' ').filter(x => ['pos', 'neg', 'mute'].includes(x)).join(' '), row = (c || '').split(' ').filter(x => !['pos', 'neg', 'mute'].includes(x)).join(' '); return `<li class="${row}"${tit ? ` title="${esc(tit)}"` : ''}><span>${lab}</span><b class="v ${cor}">${v}</b></li>`; };
    $('#v-meses').innerHTML = `<div class="hero"><div style="flex:1"><h1>Planejamento</h1>
        <div class="mp ml-mes" style="margin-top:10px"><b>${ml(sel)}${sel === A ? ' <small class="tag">mês atual</small>' : ''}</b><span class="ml-pts" aria-hidden="true">${M.map((m, i) => `<i class="${i === k ? 'on' : ''}"></i>`).join('')}</span></div>
        <p class="small" style="margin:8px 0 0">Salários: <b>${esc(salariosDe(sel))}</b> · ${comoF('meses')}</p>${botoesAcoes('cel')}
        <div class="row ml-acoes">${alavancaBlocos('gtog')}<button id="ml-org" aria-pressed="${organizar}">↕ ${organizar ? 'Pronto' : 'Organizar linhas'}</button></div></div></div>
      ${S.groups.map(g => { const fc = fech.includes(g.id), vis = g.lines; return `<section class="card sec g-${esc(g.id)} mlg${fc ? ' fech' : ''}${g.lines.length ? '' : ' vz'}">
        <div class="mlg-h"><button class="gtg" data-gtg="${esc(g.id)}" aria-expanded="${!fc}"><i class="chev" aria-hidden="true"></i><span class="gn">${esc(g.n)}</span></button>${botaoFatura(g, sel)}<b class="mlg-t">${R.g[g.id + '|' + sel] ? f(R.g[g.id + '|' + sel]) : g.lines.length ? '—' : '<small class="mute">vazio</small>'}</b></div>
        ${fc ? '' : `<ul class="list mlg-l">${vis.length ? vis.map(l => `<li><div class="ml-n">${botaoPago(l, sel)}${organizar && !l.car ? `<span class="ml-mv"><button class="ico" data-up="${esc(l.id)}" aria-label="Subir ${esc(l.n)}">▲</button><button class="ico" data-dn="${esc(l.id)}" aria-label="Descer ${esc(l.n)}">▼</button></span>` : ''}<button class="ln" data-ed="${esc(l.id)}">${esc(l.n)}${l.rec && !l.pc ? ' <small class="mute">↻</small>' : ''}${l.d && !g.cartao && g.tipo !== 'in' ? ` <small class="mute">· dia ${l.d}</small>` : ''}</button>${organizar && !l.car ? `<button class="lixo" data-del="${esc(l.id)}" aria-label="Excluir ${esc(l.n)}">${ICON.lixo}</button>` : ''}</div>${valorCel(l)}</li>`).join('') : `<li class="vazia small mute">${g.cartao ? 'Nenhuma compra neste cartão ainda.' : 'Nada aqui ainda.'}</li>`}</ul>
        <button class="addb add2" data-add="${esc(g.id)}">+ Adicionar</button>`}</section>`; }).join('')}
      <details class="card sec ml-ext"${mlExtAberto ? ' open' : ''}><summary><b>Incluir ou arquivar meses</b> <small class="mute">${ml(M[0])} a ${ml(M[M.length - 1])}</small></summary>
        <div class="col" style="margin-top:12px"><button id="inm" class="pri">+ Incluir ${esc(ml(nextYm(M[M.length - 1])))}</button><button id="exm">${ICON.escudo} Arquivar ${esc(ml(M[0]))}</button>
        <label class="small">Dinheiro em conta antes de ${esc(ml(M[0]))}<input type="text" class="in" id="sini" inputmode="decimal" value="${NUM.format(+S.saldoInicial || 0)}"></label></div></details>
      <section class="card sec ml-res"><h2>Resumo de ${ml(sel)}</h2><ul class="list">
        ${lin('Entradas', f(R.ent[sel]), 'pos')}${lin('− Contas do mês', f(contas))}${lin('= Sobra antes das dívidas', fs(R.ent[sel] - contas), cls(R.ent[sel] - contas))}
        ${adi > 0.005 ? lin('− Para as dívidas', f(adi), 't-adi', 'Dinheiro extra usado para quitar antes. Veja a aba Dívidas.') : ''}
        ${R.car[sel] && R.car[sel].amo > 0.005 ? lin('· ' + esc(NF()) + ' (adiantar)', f(R.car[sel].amo), 't-sub') : ''}${R.cons[sel] && R.cons[sel].amo > 0.005 ? lin('· consignado (adiantar)', f(R.cons[sel].amo), 't-sub') : ''}${(S.emps || []).map(e => R.emp[e.id] && R.emp[e.id][sel] && R.emp[e.id][sel].amo > 0.005 ? lin('· ' + esc(e.n) + ' (adiantar)', f(R.emp[e.id][sel].amo), 't-sub') : '').join('')}${R.neg[sel] && R.neg[sel].tot > 0.005 ? lin('· acordos: ' + esc(R.neg[sel].pagas.map(d => d.n + (d.prio ? ' ⚡' : '')).join(', ')), f(R.neg[sel].tot), 't-sub') : ''}
        ${lin('= Sobra do mês', Math.abs(R.saldo[sel]) < 0.005 ? 'R$ 0,00' : fs(R.saldo[sel]), 'ml-sob ' + (Math.abs(R.saldo[sel]) < 0.005 ? '' : cls(R.saldo[sel])))}
        ${R.saldo[sel] < -0.005 ? lin('↳ tirado do guardado', f(-R.saldo[sel]), 't-sub', 'A diferença sai do dinheiro guardado — não é dívida nova.') : ''}${R.fundo[sel] > 0.005 ? lin('↳ juntando p/ próximo acordo', f(R.fundo[sel]), 't-sub') : ''}
        ${lin('Guardado (acumulado)', fs(R.acum[sel]), cls(R.acum[sel]))}
        ${R.car[sel] && R.car[sel].B > 0.005 ? lin(esc(NF()) + ': falta quitar', f(R.car[sel].B), 'mute') : ''}${R.cons[sel] && R.cons[sel].B > 0.005 ? lin('Consignado: falta quitar', f(R.cons[sel].B), 'mute') : ''}
      </ul></section>`;
    const raiz = $('#v-meses');
    if (mlDesliza) { raiz.classList.remove('ml-ent-d', 'ml-ent-e'); void raiz.offsetWidth; raiz.classList.add(mlDesliza > 0 ? 'ml-ent-d' : 'ml-ent-e'); mlDesliza = 0; }
    ligarDeslizeMeses(raiz); ligarMesesExtra(); $('.ml-ext').addEventListener('toggle', e => { mlExtAberto = e.target.open; });
    if ($('#ml-a')) $('#ml-a').onclick = () => { sel = A; render(); };
    $('#ml-org').onclick = () => { organizar = !organizar; render(); };

    $$('#v-meses [data-gtg]').forEach(b => b.onclick = () => { const id = b.dataset.gtg, l = gruposFechados(), i = l.indexOf(id); if (i < 0) l.push(id); else l.splice(i, 1); salvarFechados(l); render(); });
    $$('#v-meses input.in[data-l]').forEach(inp => inp.onchange = () => {
      const [, l] = linha(inp.dataset.l); if (!l) return; const ym = inp.dataset.m;
      const vazio = !inp.value.trim(), v = vazio ? 0 : lerCampo(inp); if (v === null) return render();
      commit(s => { const [, x] = (() => { for (const g of s.groups) for (const y of g.lines) if (y.id === l.id) return [g, y]; return []; })(); if (!x) return; if (x.rec) { if (vazio) delete x.v[ym]; else x.v[ym] = v; } else if (v) x.v[ym] = v; else delete x.v[ym]; });
    });
    const mexer = (id, d) => commit(st => { for (const g of st.groups) { const kk = g.lines.findIndex(x => x.id === id); if (kk < 0) continue; let jj = kk + d; while (jj >= 0 && jj < g.lines.length && g.lines[jj].car) jj += d; if (jj < 0 || jj >= g.lines.length) return; const [x] = g.lines.splice(kk, 1); g.lines.splice(jj, 0, x); return; } });
    $$('#v-meses [data-up]').forEach(b => b.onclick = () => mexer(b.dataset.up, -1));
    $$('#v-meses [data-dn]').forEach(b => b.onclick = () => mexer(b.dataset.dn, 1));
    $$('#v-meses [data-del]').forEach(b => b.onclick = () => excluirLinha(b.dataset.del));
    $$('#v-meses [data-ed]').forEach(b => b.onclick = () => editLinha(b.dataset.ed));
    $$('#v-meses [data-add]').forEach(b => b.onclick = () => novaLinha(b.dataset.add));
  }
  function linha(id) { for (const g of S.groups) for (const l of g.lines) if (l.id === id) return [g, l]; return []; }
  function atualizarNumeros() {
    R = CF.calc(S);
    $$('[data-t]').forEach(td => {
      const p = td.dataset.t.split('|'); let v;
      if (p[0] === 'cv') { const [, l] = linha(p[1]); const x = l ? CF.valor(R, l, p[2]) : 0; td.textContent = x > 0.005 ? NUM.format(x) : '—'; return; }
      if (p[0] === 'g') v = R.g[p[1] + '|' + p[2]]; else if (p[0] === 'carB') v = R.car[p[1]].B; else if (p[0] === 'consB') v = R.cons[p[1]].B; else v = R[p[0]][p[1]];
      const sinal = p[0] === 'saldo' || p[0] === 'acum'; td.textContent = sinal ? fs(v) : f(v);
      if (sinal) td.className = cls(v) + (td.className.includes('cur') ? ' cur' : '');
    });
  }
  /* Arquivar o 1º mês: sai da tabela, mas os valores ficam guardados; nada vira "Quitada" sem confirmação */
  /* histórico: o que sai da tabela (arquivar, excluir linha/bloco/cartão) fica registrado nos meses já arquivados */
  function guardarNoHistorico(s, g, l, so) {
    (s.arquivo || []).forEach(a => { if (s.months.includes(a.ym) || (so && a.ym !== so)) return; const v = CF.valorLinha(l, a.ym); if (Math.abs(v) > 0.005 || (so && l.v && Object.prototype.hasOwnProperty.call(l.v, so))) (a.linhas = a.linhas || []).push({ gid: g.id, g: g.n, n: l.n, cat: l.cat || '', v: CF.fixo(v), imps: l.imps }); });
  }
  /* sai da tabela ao arquivar: teve valor só no mês arquivado e em nenhum mês seguinte, e é compra à vista, parcela que terminou, linha de cartão ou conta "só uma vez" */
  function linhaSaiAoArquivar(g, l, m0, resto) {
    if (l.car || l.rec) return false;
    const tinha = Math.abs(CF.valorLinha(l, m0)) > 0.005 || (!!l.v && Object.prototype.hasOwnProperty.call(l.v, m0));   // inclui estorno (negativo) e valor zerado na importação
    if (!tinha) return false;
    if (resto.some(m => Math.abs(CF.valorLinha(l, m)) > 0.005)) return false;
    return !!(l.imp || l.pc || g.cartao || l.naoRepetir);
  }
  function arquivarMes() {
    const M = S.months, m0 = M[0]; if (M.length < 2) return toast('Mantenha pelo menos 2 meses na tabela.');
    const pagas = R.neg[m0].pagas, resto = M.slice(1), listaSair = S.groups.flatMap(g => g.lines.filter(l => linhaSaiAoArquivar(g, l, m0, resto)).map(l => l.n)), aSair = listaSair.length;
    modal('Arquivar ' + ml(m0) + '?', `<p>O mês sai da tabela, mas os valores ficam guardados (dá para ver em "Mostrar meses arquivados"). Confira os números reais de hoje:</p>
     <div class="form"><label>Dinheiro em conta ao fim de ${ml(m0)} (R$)<input type="text" class="in" id="ar-din" inputmode="decimal" value="${NUM.format(R.acum[m0])}"></label>
     <label>Saldo do carro, segundo o banco (R$)<input type="text" class="in" id="ar-car" inputmode="decimal" value="${NUM.format(R.car[m0].B)}"></label>
     <label>Saldo do consignado (R$)<input type="text" class="in" id="ar-con" inputmode="decimal" value="${NUM.format(R.cons[m0].B)}"></label></div>
     <p class="small mute">Os valores sugeridos são os previstos pelo plano; troque pelos reais se forem diferentes.</p>
     ${aSair ? `<p class="small">🧹 <b>${aSair} linha(s)</b> de compras à vista e parcelas que terminaram em ${ml(m0)} saem da tabela (ficam guardadas no histórico do mês): ${esc(listaSair.slice(0, 8).join(', '))}${aSair > 8 ? '…' : ''}.</p>` : ''}
     ${pagas.length ? '<h4>Estes acordos estavam previstos para ' + ml(m0) + '. Quais foram pagos de verdade?</h4>' + pagas.map(d => `<label class="chk"><input type="checkbox" data-arpg="${esc(d.id)}"><span>${esc(d.n)} — ${f(d.oferta)}</span></label>`).join('') : ''}`,
      [{ t: 'Cancelar' }, {
        t: 'Arquivar', c: 'pri', fn: o => {
          const din = CF.lerNumero(o.querySelector('#ar-din').value), car = CF.lerNumero(o.querySelector('#ar-car').value), con = CF.lerNumero(o.querySelector('#ar-con').value);
          if (!din.ok || !car.ok || !con.ok) { toast('Confira os números digitados.'); return false; }
          const pagos = [...o.querySelectorAll('[data-arpg]')].filter(x => x.checked).map(x => x.dataset.arpg);
          D.copia(S, 'antes de arquivar ' + ml(m0)); let limpas = 0;
          commit(s => {
            s.arquivo.push({ ym: m0, ent: R.ent[m0], sai: R.sai[m0], saldo: R.saldo[m0], acum: din.valor, carB: car.valor, consB: con.valor, em: Date.now(), cats: Object.fromEntries(CF.porCategoria(S, R, m0).map(c => [c.id, c.v])) });
            s.saldoInicial = din.valor; s.car.saldoBase = car.valor; s.car.saldoBanco = null; s.cons.saldo = con.valor;
            pagos.forEach(id => { const x = s.dividas.find(y => y.id === id); if (x) { x.st = 'quitada'; x.obs = (x.obs ? x.obs + ' · ' : '') + 'paga em ' + ml(m0); } });
            s.months.shift();
            /* limpeza: compra à vista e parcela que terminou ficam só no histórico do mês arquivado (a tabela não cresce sem fim) */
            const saem = [];
            s.groups.forEach(g => { g.lines = g.lines.filter(l => { if (!linhaSaiAoArquivar(g, l, m0, s.months)) return true; saem.push(l.n); guardarNoHistorico(s, g, l, m0); return false; }); });
            limpas = saem.length;
          }, ml(m0) + ' arquivado' + (aSair ? ' · ' + aSair + ' linha(s) de compras à vista e parcelas encerradas saíram da tabela (ficam no histórico)' : ''));
        }
      }]);
  }
  /* exemplos que fazem sentido para cada cartão/grupo (antes de a pessoa digitar) */
  function exemplos(nome) {
    const n = String(nome || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    if (/c&a|cea\b|renner|riachuelo|marisa|pernambucanas|hering|zara|shein|youcom|torra/.test(n)) return { compra: 'Ex.: Calça jeans, tênis, roupa de cama', fixa: 'Ex.: Seguro do cartão' };
    if (/luiza|magalu|magazine|casas bahia|americanas|ponto|fast ?shop|carrefour|extra\b/.test(n)) return { compra: 'Ex.: Geladeira, TV, celular novo', fixa: 'Ex.: Garantia estendida' };
    if (/mercado ?(pago|livre)|amazon|shopee|aliexpress/.test(n)) return { compra: 'Ex.: Fone de ouvido, compra on-line', fixa: 'Ex.: Assinatura (Prime, Meli+)' };
    if (/posto|shell|ipiranga|br\b/.test(n)) return { compra: 'Ex.: Combustível', fixa: 'Ex.: Sem Parar' };
    if (/drogasil|raia|pague menos|farm/.test(n)) return { compra: 'Ex.: Remédios', fixa: 'Ex.: Remédio de uso contínuo' };
    if (/receit|entrada|renda/.test(n)) return { conta: 'Ex.: Salário, aposentadoria, aluguel recebido' };
    if (/fix|casa|moradia/.test(n)) return { conta: 'Ex.: Água, gás, plano de saúde' };
    if (/avos|carro|ipva/.test(n)) return { conta: 'Ex.: Licenciamento, revisão, pneus' };
    if (/divid/.test(n)) return { conta: 'Ex.: Empréstimo pessoal, acordo, carnê' };
    if (/var|eventu|extra/.test(n)) return { conta: 'Ex.: Farmácia, presente, conserto' };
    if (/cart|nubank|itau|bradesco|santander|inter\b|caixa|bb\b|banco|c6|next|neon|picpay|digio|pan\b|will|ourocard/.test(n)) return { compra: 'Ex.: Tênis, presente, conserto', fixa: 'Ex.: Netflix, Spotify, celular' };
    return { compra: 'Ex.: Tênis, presente, conserto', fixa: 'Ex.: Netflix, Spotify, celular', conta: 'Ex.: Água, farmácia, academia' };
  }
  const CADAS = [[1, 'Todo mês'], [2, 'A cada 2 meses'], [3, 'A cada 3 meses'], [6, 'A cada 6 meses'], [12, 'Uma vez por ano']];
  /* excluir uma linha */
  function excluirLinha(id) {
    const [, l] = linha(id); if (!l) return; const ids = [id];
    const txt = 'A linha e todos os valores dela saem do planejamento.';
    confirma('Excluir "' + l.n + '"?', txt, 'Excluir', () => commit(s => { for (const g of s.groups) { g.lines.filter(x => ids.includes(x.id)).forEach(x => guardarNoHistorico(s, g, x)); g.lines = g.lines.filter(x => !ids.includes(x.id)); } }, 'Linha excluída'));
  }

  /* nova receita: de quem, o que é, como recebe (1x, 2x, semanal, varia) */
  function novaReceita(gid) {
    const G = S.groups.find(g => g.id === gid), M = S.months, A = H.ativa, vis = G.lines.filter(l => !l.car);
    const x = [{ p: S.nomes[0] || '', t: 'sal', m: 'mes', v: '', rt: 'util', rn: 5, adD: 20, wd: 5 }];
    const corpo = () => `<datalist id="wz-pessoas">${S.nomes.map(n => `<option value="${esc(n)}">`).join('')}</datalist><div id="nr-campos">${camposRenda(x[0], 0, S.nomes, true)}</div>
      <div class="form"><label>Nome na tabela (opcional)<input type="text" id="nr-n" placeholder="${esc(nomeRenda(x[0]))}"></label><label>Começa em<select id="nr-m0">${opts(M, M.includes(A) ? A : M[0])}</select></label>
      ${vis.length ? `<label>Posição no grupo<select id="npos"><option value="">No fim do grupo</option><option value="^">No começo do grupo</option>${vis.map(l => `<option value="${esc(l.id)}">Logo abaixo de: ${esc(l.n)}</option>`).join('')}</select></label>` : ''}</div>
      <p class="small mute">Valor líquido: o que cai na conta, <b>sem</b> tirar o consignado nem descontos que variam. Ganho que aparece só uma vez (freela, venda, hora extra)? Digite direto no mês, na linha "Receita extra/eventual".</p>`;
    modal('Nova receita em ' + G.n, corpo(), [{ t: 'Cancelar' }, { t: 'Criar', c: 'pri', fn: o => {
      lerCamposRenda(o, x); const r = x[0];
      if (!(r.p || '').trim()) { toast('Diga de quem é.'); const e = o.querySelector('[data-rp]'); if (e) { e.classList.add('erro-in'); e.focus(); } return false; }
      const vr = CF.lerNumero(r.v || ''); if (!vr.ok) { toast('Confira o valor.'); return false; }
      const n = o.querySelector('#nr-n').value.trim(); if (n) r.n = n;
      const novas = linhasDeRenda(r, o.querySelector('#nr-m0').value), pos = (o.querySelector('#npos') || {}).value || '';
      commit(s => { const gg = s.groups.find(g => g.id === gid); if (!s.nomes.includes(r.p.trim())) s.nomes.push(r.p.trim()); if (pos === '^') gg.lines.unshift(...novas); else if (pos) { const k = gg.lines.findIndex(l => l.id === pos); gg.lines.splice(k + 1, 0, ...novas); } else gg.lines.push(...novas); }, novas.length > 1 ? 'Receita criada (2 linhas: adiantamento e o resto)' : 'Receita criada');
    } }], o => {
      const liga = () => { o.querySelectorAll('[data-rtp], [data-rmo], [data-rrt]').forEach(e => e.onchange = () => { lerCamposRenda(o, x); o.querySelector('#nr-campos').innerHTML = camposRenda(x[0], 0, S.nomes, true); o.querySelector('#nr-n').placeholder = nomeRenda(x[0]); liga(); }); o.querySelectorAll('[data-rp]').forEach(e => e.oninput = () => { x[0].p = e.value; o.querySelector('#nr-n').placeholder = nomeRenda(x[0]); }); };
      liga(); setTimeout(() => { const e = o.querySelector('[data-rv]'); if (e) e.focus(); }, 50);
    });
  }
  function novaLinha(gid, direto) {
    const G0 = S.groups.find(g => g.id === gid);
    if (G0 && G0.tipo === 'in' && !direto) return novaReceita(gid);
    if (G0 && G0.cartao && !direto) return modal('Adicionar no cartão ' + G0.n, '<p>O que vai entrar neste cartão?</p>', [{ t: 'Cancelar' }, { t: 'Conta fixa todo mês (assinatura, celular…)', fn: () => { setTimeout(() => novaLinha(gid, true), 0); } }, { t: 'Compra (à vista ou parcelada)', c: 'pri', fn: () => { setTimeout(() => compraCartao(gid), 0); } }]);
    const M = S.months, A = H.ativa, G = S.groups.find(g => g.id === gid), ent = G.tipo === 'in', card = !!G.cartao, div = gid === 'div';
    const ex = exemplos(G.n);
    const T = ent ? ['Nova entrada em ' + G.n, 'Ex.: Salário, aposentadoria, aluguel recebido', 'Todo mês (recorrente)'] : card ? ['Nova conta fixa no cartão ' + G.n, ex.fixa || 'Ex.: Netflix, Spotify, celular', 'Todo mês (recorrente)'] : div ? ['Nova dívida ou parcelamento', 'Ex.: Empréstimo pessoal, acordo, carnê', 'Parcelado'] : ['Nova conta em ' + G.n, ex.conta || 'Ex.: Água, farmácia, academia', 'Todo mês (recorrente)'];
    const padrao = T[2].startsWith('Parcelado') ? 'p' : 'r1', vis = G.lines.filter(l => !l.car);
    modal(T[0], `${card ? '<p class="small">Para uma <b>compra</b> (à vista ou parcelada), use o botão <b>+ Compra</b>: ele põe cada parcela na fatura certa. Aqui é para o que <b>cobra todo mês</b> no cartão.</p>' : ''}<div class="form"><label>Nome<input type="text" id="nn" placeholder="${ent ? 'Ex.: Freela, hora extra, venda, aluguel recebido' : T[1]}"></label>${ent && S.nomes.length ? `<label>De quem<select id="npes">${S.nomes.map(n => `<option>${esc(n)}</option>`).join('')}<option value="">Da casa (de ninguém específico)</option></select></label>` : ''}${ent ? htmlReceb(null, 'n') + '<input type="hidden" id="nd" value="">' : card ? '<input type="hidden" id="nd" value="">' : '<label>Dia de vencimento (1 a 31, opcional)<input type="text" id="nd" inputmode="numeric"></label>'}</div>
  <h4>Valor</h4><div class="form"><label>Como se repete<select id="nt"><option value="0">Só uma vez</option>${CADAS.map(([c, t]) => `<option value="r${c}" ${'r' + c === padrao ? 'selected' : ''}>${t} (recorrente)</option>`).join('')}<option value="p" ${padrao === 'p' ? 'selected' : ''}>Parcelado</option></select></label>
  <label>${ent ? 'Valor líquido (o que cai na conta)' : 'Valor'}<input type="text" id="nv" inputmode="decimal" placeholder="0,00"></label><label>Começa em<select id="nm0">${opts(M, M.includes(A) ? A : M[0])}</select></label>
  <label id="lnp" ${padrao === 'p' ? '' : 'hidden'}>${div ? 'Parcelas que faltam' : 'Nº de parcelas'}<input type="text" id="np" inputmode="numeric" placeholder="ex.: 10"></label>${!ent ? `<label>Categoria<select id="ncat">${catOpts(div ? 'dividas' : 'outros')}</select></label>` : ''}
  ${vis.length ? `<label>Posição no grupo<select id="npos"><option value="">No fim do grupo</option><option value="^">No começo do grupo</option>${vis.map(l => `<option value="${esc(l.id)}">Logo abaixo de: ${esc(l.n)}</option>`).join('')}</select></label>` : ''}</div>
  ${ent ? '<p class="small mute">Informe o <b>líquido</b> que cai na conta, mas <b>sem</b> tirar o consignado nem os descontos que variam (convênio médico quando usa): esses entram como despesas, para o app acompanhar. Valor que muda todo mês? Deixe em branco e digite mês a mês na tabela.</p>' : '<p class="small mute">Recorrente e parcelado aparecem sozinhos em todos os meses certos, inclusive nos meses que forem incluídos depois. Valor que muda todo mês? Escolha "Só uma vez", deixe em branco e digite mês a mês na tabela.</p>'}`,
      [{ t: 'Cancelar' }, {
        t: 'Criar', c: 'pri', fn: o => {
          let n = o.querySelector('#nn').value.trim(); if (!n) { toast('Digite um nome'); return false; }
          const pes = o.querySelector('#npes'); if (pes && pes.value && !n.toLowerCase().includes(pes.value.toLowerCase())) n += ' ' + pes.value;
          const dTxt = o.querySelector('#nd').value.trim(), d = CF.diaValido(dTxt); if (dTxt && !d) { toast('O dia de vencimento vai de 1 a 31.'); return false; }
          const vr = CF.lerNumero(o.querySelector('#nv').value); if (!vr.ok || vr.valor < 0) { toast('Confira o valor.'); return false; }
          const a = o.querySelector('#nm0').value, tipo = o.querySelector('#nt').value, np = parseInt(o.querySelector('#np').value, 10) || 0;
          if (tipo === 'p' && (!np || !vr.valor)) { toast('Informe o valor e o nº de parcelas.'); return false; }
          commit(s => {
            const l = { id: uid(), n, v: {}, d }; const cs = o.querySelector('#ncat'); if (cs) l.cat = cs.value; const rb = lerReceb(o, 'n'); if (rb) l.receb = rb;
            if (tipo === 'p') l.pc = { n: np, ini: a, valor: vr.valor };
            else if (tipo[0] === 'r') l.rec = { valor: vr.valor, ini: a, cada: +tipo.slice(1), fim: null };
            else if (vr.valor) l.v[a] = vr.valor;
            const gg = s.groups.find(g => g.id === gid), pos = (o.querySelector('#npos') || {}).value || ''; if (pos === '^') gg.lines.unshift(l); else if (pos) { const k = gg.lines.findIndex(x => x.id === pos); gg.lines.splice(k + 1, 0, l); } else gg.lines.push(l);
          }, 'Linha criada');
        }
      }], o => { ligarReceb(o, 'n'); o.querySelector('#nt').onchange = e => { o.querySelector('#lnp').hidden = e.target.value !== 'p'; }; const cs = o.querySelector('#ncat'); if (cs) o.querySelector('#nn').addEventListener('input', e => { if (!cs.dataset.mexeu) cs.value = CF.sugerirCategoria(e.target.value); }); if (cs) cs.addEventListener('change', () => { cs.dataset.mexeu = 1; }); });
  }
  function editLinha(id) {
    const [, l] = linha(id); if (!l) return; const M = S.months, A = H.ativa;
    if (l.car) { location.hash = 'dividas'; toast('Esta linha é calculada na aba Dívidas (plano de quitação)'); return; }
    const pc = l.pc;
    const gEd = S.groups.find(g => g.lines.includes(l)), outrosCartoes = gEd.cartao ? S.groups.filter(g => g.cartao && g !== gEd) : [];
    modal('Editar: ' + l.n, `<div class="form"><label>Nome<input type="text" id="en" value="${esc(l.n)}"></label>${gEd.tipo === 'in' ? htmlReceb(l.receb, 'e') + '<input type="hidden" id="ed" value="">' : `<label>Dia de vencimento (1 a 31)<input type="text" id="ed" inputmode="numeric" value="${l.d || ''}"></label>`}${gEd.tipo === 'out' ? `<label>Categoria<select id="ecat">${catOpts(l.cat)}</select></label>` : ''}${outrosCartoes.length ? `<label>Cartão<select id="ecart"><option value="">${esc(gEd.n)} (atual)</option>${outrosCartoes.map(g => `<option value="${esc(g.id)}">Mover para ${esc(g.n)}</option>`).join('')}</select></label>` : ''}</div>
   ${pc ? `<h4>Parcelamento</h4><div class="form"><label>Valor da parcela<input type="text" class="in" id="pv" inputmode="decimal" value="${NUM.format(pc.valor)}"></label><label>Nº de parcelas<input type="text" class="in" id="pn" inputmode="numeric" value="${pc.n}"></label><label>1ª parcela em<select id="pi">${opts([...new Set([pc.ini, ...M])].sort(), pc.ini)}</select></label></div>`
        : l.rec ? `<h4>Repete sozinho</h4><div class="form"><label>Valor<input type="text" class="in" id="rv" inputmode="decimal" value="${NUM.format(l.rec.valor)}"></label><label>Frequência<select id="rc">${CADAS.map(([c, t]) => `<option value="${c}" ${c === l.rec.cada ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label>Desde<select id="ri">${opts([...new Set([l.rec.ini, ...M])].sort(), l.rec.ini)}</select></label></div><p class="small mute">Um valor digitado direto num mês da tabela vale só para aquele mês.</p>`
        : `<h4>Repetir um valor em vários meses</h4><div class="form"><label>Valor<input type="text" id="fv" inputmode="decimal" placeholder="0,00"></label><label>De<select id="fa">${opts(M, M[0])}</select></label><label>Até<select id="fb">${opts(M, M[M.length - 1])}</select></label></div>
          <label class="chk"><input type="checkbox" id="vr"><span>Repetir sozinho daqui para frente (recorrente), inclusive nos meses que forem incluídos</span></label>`}
   <h4>Encerrar (acabou)</h4><div class="row"><label class="small">Zerar a partir de <select id="zz">${opts(M, M.includes(A) ? nextYm(A) : M[0])}</select></label><button id="zb" class="dang">Encerrar</button></div>`,
      [{ t: 'Excluir linha', c: 'dang', fn: () => { setTimeout(() => excluirLinha(id), 0); } },
      { t: 'Cancelar' }, {
        t: 'Salvar', c: 'pri', fn: o => {
          const n = o.querySelector('#en').value.trim() || l.n, dTxt = o.querySelector('#ed').value.trim(), d = CF.diaValido(dTxt);
          if (dTxt && !d) { toast('O dia de vencimento vai de 1 a 31.'); return false; }
          const ecat = o.querySelector('#ecat'); if (ecat && ecat.value !== l.cat) { D.antesDeMudar(S); l.cat = ecat.value; }
          const rb = lerReceb(o, 'e'); if (rb && JSON.stringify(rb) !== JSON.stringify(l.receb || null)) { D.antesDeMudar(S); l.receb = rb; }
          const ecart = o.querySelector('#ecart'); if (ecart && ecart.value) { const gd = S.groups.find(g => g.id === ecart.value); D.antesDeMudar(S); gEd.lines = gEd.lines.filter(x => x !== l); gd.lines.push(l); toast('Movido para ' + gd.n); }
          if (pc) {
            const v = CF.lerNumero(o.querySelector('#pv').value), nn = parseInt(o.querySelector('#pn').value, 10);
            if (!v.ok || v.valor <= 0 || !(nn >= 1)) { toast('Confira o valor e o nº de parcelas.'); return false; }
            commit(s => { const [, x] = linha(id); x.n = n; x.d = d; x.pc = Object.assign({}, x.pc, { n: nn, ini: o.querySelector('#pi').value, valor: v.valor }); }, 'Parcelamento atualizado');
          } else if (l.rec) {
            const v = CF.lerNumero(o.querySelector('#rv').value); if (!v.ok || v.valor < 0) { toast('Confira o valor.'); return false; }
            commit(s => { const [, x] = linha(id); x.n = n; x.d = d; x.rec = { valor: v.valor, cada: +o.querySelector('#rc').value, ini: o.querySelector('#ri').value, fim: x.rec.fim || null }; }, 'Linha atualizada');
          } else {
            const fvRaw = o.querySelector('#fv').value.trim(), fv = CF.lerNumero(fvRaw), a = o.querySelector('#fa').value, b = o.querySelector('#fb').value, vr = o.querySelector('#vr').checked;
            if (fvRaw && (!fv.ok || fv.valor < 0)) { toast('Confira o valor.'); return false; }
            if (vr && !fv.valor) { toast('Para repetir sozinho, informe o valor.'); return false; }
            commit(s => {
              const [, x] = linha(id); x.n = n; x.d = d;
              if (vr) { Object.keys(x.v).forEach(ym => { if (ym >= a) delete x.v[ym]; }); x.rec = { valor: fv.valor, cada: 1, ini: a, fim: null }; delete x.naoRepetir; }
              else if (fvRaw) s.months.forEach(ym => { if (ym >= a && ym <= b) { if (fv.valor) x.v[ym] = fv.valor; else delete x.v[ym]; } });
            }, vr ? '"' + n + '" agora repete sozinho' : 'Linha atualizada');
          }
        }
      }], (o, fechar) => {
        ligarReceb(o, 'e');
        o.querySelector('#zb').onclick = () => {
          const z = o.querySelector('#zz').value;
          commit(s => { const [, x] = linha(id); if (x.pc) { x.pc.n = Math.max(0, Math.min(x.pc.n, CF.entreMeses(x.pc.ini, z))); if (!x.pc.n) delete x.pc; } if (x.rec) { x.rec.fim = CF.prevYm(z); if (x.rec.fim < x.rec.ini) delete x.rec; } Object.keys(x.v).forEach(ym => { if (ym >= z) delete x.v[ym]; }); x.naoRepetir = true; }, '"' + l.n + '" encerrado a partir de ' + ml(z));
          fechar();
        };
      });
  }

  /* ---------- 📁 pasta do controle: onde o app salva backups e envios (no computador) ---------- */
  const temPastaApi = () => 'showDirectoryPicker' in window && !/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  let pastaH = null;
  async function pastaAtual(pedir) {
    if (!temPastaApi()) return null;
    if (!pastaH) pastaH = await D.pastaLer();
    if (!pastaH) return null;
    try { let p = await pastaH.queryPermission({ mode: 'readwrite' }); if (p !== 'granted' && pedir) p = await pastaH.requestPermission({ mode: 'readwrite' }); return p === 'granted' ? pastaH : null; } catch (e) { return null; }
  }
  async function escolherPasta() {
    try { const h = await window.showDirectoryPicker({ id: 'cf-pasta', mode: 'readwrite', startIn: 'documents' }); pastaH = h; await D.pastaGuardar(h); toast('Pasta do controle: ' + h.name + '. Os arquivos do app vão para lá.'); return h; }
    catch (e) { if (e && e.name !== 'AbortError') toast('Não consegui usar essa pasta: ' + (e.message || e)); return null; }
  }
  const htmlPasta = () => !temPastaApi() ? '' : `<div class="pasta-c"><p class="small">${pastaH ? `📁 Pasta do controle: <b>${esc(pastaH.name)}</b>. Backups e envios vão para lá.` : 'Escolha (ou crie) <b>uma pasta só para o controle</b>, por exemplo <b>Documentos → Controle Financeiro</b>. Backups, envios para o celular e a cópia antes de apagar vão sempre para lá, em vez de Downloads.'}</p>
    <div class="row"><button class="${pastaH ? '' : 'pri'}" data-pasta>📁 ${pastaH ? 'Trocar a pasta' : 'Escolher a pasta do controle'}</button></div>
    <details class="small"><summary>Dica: Google Drive no computador</summary><p>Se o <b>Google Drive para computador</b> estiver instalado, crie a pasta dentro de <b>Meu Drive</b> (ex.: <b>G:\\Meu Drive\\Controle Financeiro</b>). Assim, o que o app salvar aparece sozinho no <b>Drive do celular</b>, e lá é só usar <b>📥 Receber de outro aparelho</b> → <b>Drive</b>.</p></details></div>`;
  const ligarPasta = raiz => (raiz || document).querySelectorAll('[data-pasta]').forEach(b => b.onclick = async () => { const h = await escolherPasta(); if (h) { const c = b.closest('.pasta-c'); if (c) c.outerHTML = htmlPasta(); ligarPasta(raiz); } });
  /* salva um arquivo: na pasta do controle (se escolhida), senão pergunta onde (computador), senão Downloads (celular) */
  async function baixar(nome, dados, tipo) {
    const pasta = await pastaAtual(true);
    if (pasta) { try { const fh = await pasta.getFileHandle(nome, { create: true }), w = await fh.createWritable(); await w.write(dados); await w.close(); toast('Salvo na pasta ' + pasta.name + ': ' + nome); return pasta.name; } catch (e) { console.warn(e); } }
    if ('showSaveFilePicker' in window && temPastaApi()) {
      try { const ext = nome.slice(nome.lastIndexOf('.')), h = await window.showSaveFilePicker({ suggestedName: nome, id: 'cf-pasta', startIn: 'documents', types: [{ description: 'Arquivo do controle', accept: { [tipo || 'application/octet-stream']: [ext] } }] }), w = await h.createWritable(); await w.write(dados); await w.close(); toast('Salvo: ' + h.name + '. Dica: escolha uma pasta fixa em ⚙️ Configurações.'); return 'escolhida'; }
      catch (e) { if (e && e.name === 'AbortError') return null; }
    }
    const u = URL.createObjectURL(new Blob([dados], { type: tipo || 'application/octet-stream' })), a = document.createElement('a');
    a.href = u; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 3000);
    toast('Arquivo salvo em Downloads: ' + nome); return 'downloads';
  }

  /* ---------- IMPORTAR FATURA DO CARTÃO (OFX ou CSV) ---------- */
  let imp = null, impCartao = null, ext = null;
  const cartoesAtivos = () => S.groups.filter(g => g.cartao && !g.cartao.cancelado);
  const palavrasDe = x => CF.semAcento(x).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !/^(compra|compras|pagamento|parcela|loja|lojas|comercio|servicos|ltda|brasil|fatura|encargos|diferenca|cartao|credito|debito|mensal|conta)$/.test(w));
  const parecido = (a, b) => { const pb = palavrasDe(b); return palavrasDe(a).some(w => pb.includes(w)); };
  const chaveMemo = n => palavrasDe(n).slice(0, 2).join(' ');
  /* dicas da aba Meses: não repetem o nome (que já está à vista) — mostram o que não aparece */
  function dicaGrupo(g) {
    const ym = S.months.includes(H.ativa) ? H.ativa : S.months[0], nl = g.lines.length, tot = R && R.g ? R.g[g.id + '|' + ym] : null;
    const t = [g.cartao ? 'Cartão' + (g.cartao.dono ? ' de ' + g.cartao.dono : '') + (g.cartao.fech ? ' · fecha dia ' + g.cartao.fech : ' · fechamento não informado') + (g.cartao.venc ? ' · vence dia ' + g.cartao.venc : ' · vencimento não informado') : g.id === 'deb' ? 'Débito e Pix trazidos do extrato da conta, por categoria' : g.tipo === 'in' ? 'Entradas' : 'Saídas'];
    t.push(nl + (g.cartao ? (nl === 1 ? ' compra' : ' compras') : g.id === 'deb' ? (nl === 1 ? ' categoria' : ' categorias') : (nl === 1 ? ' linha' : ' linhas')));
    if (tot) t.push(f(tot) + ' em ' + ml(ym));
    return t.join(' · ');
  }
  function dicaLinha(g, l) {
    const t = [];
    if (CF.AUTO.includes(l.car)) t.push('Calculado sozinho pelo app');
    else if (g.tipo === 'in') { t.push('Entrada'); if (l.d) t.push('cai dia ' + l.d); }
    else { t.push('Categoria: ' + nomeCat(l.cat || 'outros') + ((l.cat || 'outros') === 'outros' ? ' (clique para trocar)' : '')); if (l.d && !g.cartao) t.push('vence dia ' + l.d); }
    if (l.pc && +l.pc.n > 1) t.push('parcelado em ' + l.pc.n + 'x'); else if (l.rec && (l.rec.cada || 1) === 1 && !l.car) t.push('↻ todo mês');
    if (!/clique para trocar/.test(t[0])) t.push('clique para editar');
    return t.join(' · ');
  }
  const nomeCat = id => (S.cats.find(c => c.id === id) || { n: 'Outros' }).n;
  const somaYm = (ym, n) => { let x = ym; for (let k = 0; k < Math.abs(n); k++) x = n > 0 ? nextYm(x) : CF.prevYm(x); return x; };
  const somaDias = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const dm = iso => iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) : '';
  function cartaoDoBanco(banco) {
    const b = CF.semAcento(banco || ''), mapa = [[/c&a|cea pay/, 'c&a'], [/c&a|cea pay/, 'cea'], [/amazon/, 'amazon'], [/nu pagamentos|nubank/, 'nubank'], [/itau/, 'itau'], [/bradesco|bradescard/, 'bradesco'], [/mercado ?pago?\b|mercado ?livre/, 'mercado'], [/\binter\b/, 'inter'], [/\bc6\b/, 'c6'], [/santander/, 'santander'], [/caixa/, 'caixa'], [/banco do brasil|\bbb\b/, 'brasil'], [/neon/, 'neon'], [/picpay/, 'picpay'], [/porto/, 'porto'], [/renner|realize/, 'renner'], [/riachuelo|midway/, 'riachuelo'], [/luiza|magalu/, 'luiza']];
    for (const [re, k] of mapa) if (re.test(b)) { const g = cartoesAtivos().find(g => CF.semAcento(g.n).includes(k)); if (g) return g; } return null;
  }
  /* vencimento da fatura: o nome do arquivo (Nubank: "Nubank_2026-12-13.ofx"), senão o dia de vencimento do cartão depois do fechamento */
  function vencDaFatura(r, g) {
    if (r.pdf && r.dataArq) return r.dataArq;   // o PDF traz o vencimento escrito
    if (r.dataArq && r.fim && r.dataArq >= r.fim && r.dataArq <= somaDias(r.fim, 25)) return r.dataArq;
    if (r.fim && g && g.cartao.venc) for (let k = 1; k <= 40; k++) { const d = somaDias(r.fim, k); if (+d.slice(8) === g.cartao.venc) return d; }
    return r.fim ? somaDias(r.fim, 7) : null;
  }
  /* categorias que vocês já usam no controle: o nome da linha ensina a categoria (ex.: uma linha "Mercado Bom Preço" em Mercado) */
  function catDasLinhas() { const m = {}; S.groups.forEach(g => { if (g.tipo !== 'out') return; g.lines.forEach(l => { if (l.car || l.imp || !l.cat || l.cat === 'outros') return; const k = chaveMemo(l.n); if (k) m[k] = l.cat; }); }); return m; }
  /* "já importado" só vale enquanto a compra continua no controle (ou no histórico de um mês arquivado).
     Se a linha foi apagada por engano, a compra pode ser importada de novo. */
  /* quantos meses seguidos, a partir deste, a linha tem esse mesmo valor (e depois para): é o "faltam N" de uma parcela vinda da planilha */
  function restamIguais(l, comp, v) { let n = 0; for (const m of S.months.filter(x => x >= comp)) { const x = CF.valorLinha(l, m); if (Math.abs(x - v) <= Math.max(0.10, v * 0.005)) n++; else { if (x > 0.005) return -1; break; } } return n; }
  /* "Postoabcsp" e "Postoabc" são a mesma loja (o "sp" é da cidade): usa o nome mais curto, ou o de uma loja que já existe no cartão */
  function unificarNomes(trans, g) {
    const lojas = g.lines.filter(l => l.imp === 'loja').map(l => l.n), todos = [...new Set(trans.map(t => t.nome).concat(lojas))].sort((a, b) => a.length - b.length);
    const curto = n => { const a = n.toLowerCase(); return todos.find(b => b !== n && b.length >= 5 && a.startsWith(b.toLowerCase()) && a.length - b.length <= 3) || null; };
    trans.forEach(t => { const c = curto(t.nome); if (c) t.nome = c; const igual = lojas.find(x => mesmoNome(x, t.nome)); if (igual) t.nome = igual; });
  }
  function aindaImportado(key, t, g, comp) {
    if (S.groups.some(gg => gg.lines.some(l => l.imps && l.imps.includes(key)))) return true;
    if ((S.arquivo || []).some(a => (a.linhas || []).some(x => x.imps && x.imps.includes(key)))) return true;
    // importações antigas (antes deste rastreio): conta como importado se ainda há a linha da loja (ou da categoria) com valor no mês
    return g.lines.some(l => l.imp && !l.imps && (l.imp !== 'loja' || mesmoNome(l.n, t.nome)) && Math.abs(CF.valorLinha(l, comp)) > 0.005);
  }
  function analisarFatura() {
    const g = S.groups.find(x => x.id === imp.gid), r = imp.r;
    imp.venc = vencDaFatura(r, g); if (!imp.compFixa) imp.comp = imp.venc ? CF.prevYm(imp.venc.slice(0, 7)) : H.ativa;
    const comp = imp.comp, usadas = new Set(), memo = Object.assign(catDasLinhas(), S.memoCat || {}), antes = imp.linhas ? Object.fromEntries(imp.linhas.map(x => [x.t.id, x])) : {};
    unificarNomes(r.trans, g);
    const vistas = {};
    imp.linhas = r.trans.filter(t => t.tipo !== 'pagamento').map(t => {
      /* a compra é identificada por data + valor + loja: o mesmo em qualquer arquivo da mesma fatura (OFX do banco, PDF, CSV) */
      const base = 'fat:' + g.id + ':' + t.data + '|' + t.valor.toFixed(2) + '|' + CF.chave(t.nome), n = (vistas[base] = (vistas[base] || 0) + 1);
      const key = base + (n > 1 ? '#' + n : ''), velha = 'fat:' + g.id + ':' + t.id; let st = 'novo', alvo = null;
      if ((S.importados.includes(key) && aindaImportado(key, t, g, comp)) || (S.importados.includes(velha) && aindaImportado(velha, t, g, comp))) st = 'dup';
      else if (t.tipo === 'compra' && t.tot) {
        /* parcela: o parcelamento com o mesmo valor neste mês (pelo número de parcelas ou pelo nome); senão uma linha com esse valor e nome parecido */
        const tol = Math.max(0.10, t.valor * 0.005);
        alvo = g.lines.find(l => l.pc && !usadas.has(l.id) && Math.abs(l.pc.valor - t.valor) <= tol && CF.valorLinha(l, comp) > 0.005 && (l.pc.n === t.tot || parecido(l.n, t.nome) || l.pc.n - CF.entreMeses(l.pc.ini, comp) === t.tot - t.k + 1))
          || g.lines.find(l => !l.pc && !l.car && !l.imp && !usadas.has(l.id) && Math.abs(CF.valorLinha(l, comp) - t.valor) <= tol && (parecido(l.n, t.nome) || restamIguais(l, comp, t.valor) === t.tot - t.k + 1));
      }
      else if (t.tipo === 'compra') alvo = g.lines.find(l => !l.pc && !l.car && !l.imp && !usadas.has(l.id) && Math.abs(CF.valorLinha(l, comp) - t.valor) <= 0.02 && (parecido(l.n, t.nome) || l.rec));
      if (!alvo && st === 'novo' && t.tipo === 'compra' && !t.tot) { const mesmo = g.lines.find(l => !l.pc && !l.car && !l.imp && !usadas.has(l.id) && CF.valorLinha(l, comp) > 0.005 && parecido(l.n, t.nome)); if (mesmo) { st = 'atualiza'; alvo = mesmo; usadas.add(mesmo.id); } }
      if (alvo && st !== 'atualiza') { st = 'ja'; usadas.add(alvo.id); }
      let ajusta = null;   // a fatura diz a contagem certa (ex.: 7/10): corrige o parcelamento que veio da planilha
      if (st === 'ja' && t.tot && alvo.pc) { const ini = somaYm(comp, -(t.k - 1)); if (alvo.pc.n !== t.tot || alvo.pc.ini !== ini) ajusta = { n: t.tot, ini }; }
      const a = antes[t.id];
      const sug = CF.sugerirCategoria(t.desc + ' ' + t.nome), cat = a ? a.cat : memo[chaveMemo(t.nome)] || (sug === 'outros' && t.catBanco && S.cats.some(c => c.id === t.catBanco) ? t.catBanco : sug);
      const podeRec = t.tipo === 'compra' && !t.tot && st === 'novo';
      return { t, key, st, alvo, ajusta, on: a && a.st === st ? a.on : st === 'novo' || st === 'atualiza', nome: a ? a.nome : t.nome, cat, catMao: a ? a.catMao : false,
        podeRec, rec: a ? a.rec : podeRec && (cat === 'streaming' || cat === 'assinaturas') };
    });
    const grupo = x => x.t.tot ? 0 : (x.rec || (x.alvo && (x.alvo.rec || CF.tipoNoCartao(x.alvo, S.months) === 1))) ? 1 : 2;
    imp.linhas.forEach(x => { x.ord = grupo(x); });
    imp.linhas.sort((a, b) => a.ord - b.ord || (a.t.tipo === 'estorno') - (b.t.tipo === 'estorno') || (b.t.data > a.t.data ? 1 : b.t.data < a.t.data ? -1 : 0));
    imp.previsto = g.lines.filter(l => !l.pc && !l.car && (!l.imp || l.imp === 'ext') && !usadas.has(l.id) && CF.valorLinha(l, comp) > 0.005);   // 'ext' = "Fatura paga (extrato)": o valor pago entra no lugar das compras de verdade
    const dF = r.ofx && r.fim && r.fechOk ? +r.fim.slice(8) : r.pdf && r.fechDia ? r.fechDia : null, dV = imp.venc && r.dataArq === imp.venc ? +imp.venc.slice(8) : null;
    imp.dias = dF && dV && (g.cartao.fech !== dF || g.cartao.venc !== dV) ? { f: dF, v: dV, marcar: !!r.pdf || !g.cartao.fech || !g.cartao.venc } : null;
  }
  /* com o arquivo já lido, abre a tela de conferência (fatura ou extrato) */
  function irConferencia() { if (location.hash !== '#importar') location.hash = 'importar'; else render(); }
  async function abrirFatura(fl) {
    if (!fl) return;
    try {
      const buf = new Uint8Array(await fl.arrayBuffer()), ehPdf = /\.pdf$/i.test(fl.name) || (buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46);
      if ((await CF.qualArquivo(fl.name, buf)).tipo === 'extrato') return await abrirExtrato(fl.name, buf);
      if (ehPdf) toast('Lendo o PDF da fatura…');
      const r = ehPdf ? await CF.lerFaturaPDF(fl.name, buf) : CF.lerFatura(fl.name, buf);
      const g = (r.final && cartoesAtivos().find(x => x.cartao.final === r.final)) || (impCartao && S.groups.find(x => x.id === impCartao && x.cartao)) || cartaoDoBanco(r.banco) || cartoesAtivos()[0];   // 1º o final do cartão, 2º o cartão que a pessoa escolheu, 3º o nome do banco
      if (!g) return toast('Cadastre o cartão primeiro (aba Cartões → + Novo cartão).');
      imp = { nome: fl.name, r, gid: g.id, modo: 'juntar', zerar: true }; analisarFatura(); irConferencia();
    } catch (e) { toast('Não consegui ler este arquivo: ' + (e.message || e)); }
  }
  /* ================= EXTRATO DA CONTA CORRENTE =================
     cada movimento vira uma sugestão: conta paga, fatura paga, entrada recebida, despesa do dia a dia (bloco "Despesas (débito e Pix)"),
     entrada extra — ou fica de fora (transferência entre as contas de vocês, Pix no Crédito, depósito do próprio dinheiro). Vocês conferem e lançam. */
  const isoDe = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const entreDias = (a, b) => Math.round((new Date(a + 'T12:00:00') - new Date(b + 'T12:00:00')) / 864e5);
  const diaEm = (ym, dia) => { const [a, m] = ym.split('-').map(Number), ult = new Date(a, m, 0).getDate(); return ym + '-' + String(Math.min(+dia, ult)).padStart(2, '0'); };
  const compDaData = iso => +iso.slice(8) >= (S.virada || 20) ? iso.slice(0, 7) : CF.prevYm(iso.slice(0, 7));   // o mesmo "virar do mês" do app (Configurações → Dia em que o mês vira)
  const totCartao = (g, ym) => CF.fixo(g.lines.reduce((a, l) => a + valorDoMes(l, ym), 0));
  /* nomes do banco × nomes das contas (a Enel é a conta de Luz…) */
  const SINONIMOS = [[/enel|eletropaulo|cpfl|light\b|cemig|copel|celesc|energisa|equatorial|coelba|celpe|neoenergia|\bedp\b/, /luz|energia/], [/sabesp|sanepar|copasa|cedae|embasa|compesa|saneago|corsan|casan|aegea|\bagua\b/, /agua|saneamento/],
    [/condomi/, /condom/], [/detran/, /licenc|ipva|detran|multa/], [/fazenda|prefeitura|iptu|municipal/, /iptu/], [/banco bv|votorantim|\bbv\b|financiamento/, /carro|financ/], [/digio|consign/, /consign|digio/],
    [/vivo|claro|\btim\b|\boi\b|\bnet\b|sky|algar|brisanet|desktop|fibra|telecom|internet/, /internet|celular|telefone|\btv\b|iptv|wi-?fi/], [/comgas|naturgy|\bgas\b|ultragaz|liquigas/, /\bgas\b/], [/escola|colegio|faculdade|universidade/, /escola|faculdade|curso|pos|mensalidade/]];
  const BONUS_L = /^13|13º|f[eé]rias e plr|\bplr\b/i;
  const BONUS = /13|f[eé]rias|plr|\bppr\b|participa[cç][aã]o nos lucros|b[oô]nus|reembols|devolu/i;
  /* credor de dívida: "99" casa com "99Pay", "Itaú" com "Itau Unibanco", "Mercado Pago" com "Mercadopago" */
  const credorBate = (nome, dn) => { const tk = x => CF.semAcento(x).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length >= 2 && !/^(de|da|do|das|dos|sa|banco|bco|cartao|credito|fatura|pagamento|pix|ltda|me|instituicao|pagamentos|financeira|divida|acordo|serasa)$/.test(w));
    const a = tk(nome), b = tk(dn), junto = a.join(''); return b.length > 0 && (b.some(w => a.some(z => z === w || (w.length >= 2 && z.startsWith(w) && (w.length >= 4 || /^\d/.test(w))))) || (b.join('').length >= 6 && junto.includes(b.join('')))); };
  const nomeBate = (nome, ln) => { const a = CF.semAcento(nome), b = CF.semAcento(ln); return parecido(nome, ln) || SINONIMOS.some(([x, y]) => x.test(a) && y.test(b)); };
  function familia() {
    const ns = (S.nomes || []).concat(ext && ext.r.titular ? [ext.r.titular] : []).map(n => CF.semAcento(n).split(/\s+/)[0]).filter(n => n && n.length >= 4);
    return nome => { const t = (CF.semAcento(nome).match(/[a-z]+/) || [''])[0]; return t.length >= 5 && ns.some(n => n.startsWith(t) || t.startsWith(n)); };
  }
  function analisarExtrato() {
    const r = ext.r, M = S.months, ehFam = familia(), memoE = S.memoExt || {}, memoC = Object.assign(catDasLinhas(), S.memoCat || {});
    const vivos = new Set(S.groups.flatMap(g => g.lines.map(l => l.id))), noReal = new Set(), naLinha = new Set();
    Object.entries(S.real).forEach(([k, x]) => { if (vivos.has(k.split('|')[1])) x.pg.forEach(p => { if (p.imp) noReal.add(p.imp); }); });
    S.groups.forEach(g => g.lines.forEach(l => (l.imps || []).forEach(k => naLinha.add(k))));
    const naDiv = new Map(); S.dividas.forEach(d => { if (d.st === 'quitada' && d.pago && d.pago.imp) naDiv.set(d.pago.imp, d); });
    // onde foi parar um movimento lançado antes (para mostrar esmaecido, com o destino)
    const ondeFoi = k => { for (const [kk, rr] of Object.entries(S.real)) { const [ym, lid] = kk.split('|'); if (vivos.has(lid) && rr.pg.some(p => p.imp === k)) { const [, l] = linha(lid); return (l ? l.n : '?') + ' · ' + ml(ym); } }
      for (const g of S.groups) for (const l of g.lines) if ((l.imps || []).includes(k)) return l.n; const d = naDiv.get(k); return d ? 'dívida ' + d.n + ' (quitada)' : ''; };
    const jaQual = k => S.importados.includes('tr:' + k) ? 'tr' : S.importados.includes(k) && (noReal.has(k) || naLinha.has(k) || naDiv.has(k)) ? 'dup' : S.importados.includes('ign:' + k) ? 'antes' : null;
    const contas = S.groups.filter(g => g.tipo === 'out' && !g.cartao).flatMap(g => g.lines.filter(l => !l.imp).map(l => ({ g, l })));
    const rendas = S.groups.filter(g => g.tipo === 'in').flatMap(g => g.lines.map(l => ({ g, l, extra: /extra|eventual/i.test(l.n) })));
    const yms = iso => [CF.prevYm(iso.slice(0, 7)), iso.slice(0, 7)].filter(m => M.includes(m));
    const pago = (l, ym) => CF.situacao(S, l, ym, valorDoMes(l, ym)).estado === 'pago';
    // Pix no Crédito: a entrada e o Pix que sai no mesmo dia, mesmo valor, já vão aparecer na fatura do cartão
    const pixCred = new Set(); r.mov.forEach(m => { if (m.tipo === 'pix no crédito') { pixCred.add(m.id); const par = r.mov.find(o => o.valor < 0 && o.data === m.data && Math.abs(o.valor + m.valor) < 0.01 && !pixCred.has(o.id)); if (par) pixCred.add(par.id); } });
    const usados = new Set();   // cada conta/entrada prevista só casa com um movimento
    ext.linhas = r.mov.map(m => {
      const v = Math.abs(m.valor), ent = m.valor > 0, x = { m, key: m.id, nome: m.nome, comp: compDaData(m.data), on: true, nota: '', st: 'novo' };
      const jq = jaQual(x.key);
      if (jq === 'dup') { x.st = 'dup'; x.on = false; x.nota = 'já lançado: ' + (ondeFoi(x.key) || 'no controle'); }
      else if (jq === 'tr') { x.st = 'dup'; x.on = false; x.dest = 't'; x.nota = 'transferência entre as contas de vocês (marcada antes)'; }
      else if (jq === 'antes') x.antes = true;   // ficou de fora da última vez: vem sugerido, mas desmarcado
      const ign = nota => { x.dest = ent ? 'x' : 'd|outros'; x.on = false; x.nota = nota; };
      // 1) o que fica de fora
      if (pixCred.has(m.id)) ign('Pix no Crédito: o valor já vai aparecer na fatura do cartão');
      else if (/^rend/.test(m.tipo) || /^rendimento/i.test(m.nome)) ign('rendimento da conta');
      // 1b) acordo de dívida negativada (Serasa/feirão): o nome do credor bate e o valor cabe num acordo
      //     (até 15% acima do anotado; abaixo vale — no feirão o desconto costuma ser maior). Pix pequeno (corrida, compra) não conta.
      let acordo = null;
      if (!x.dest && !ent && x.st !== 'dup') {
        acordo = S.dividas.filter(d => d.st !== 'quitada' || (d.pago && !d.pago.imp)).map(d => ({ d, of: +d.oferta || 0, dv: +d.devido || 0 }))
          .filter(z => credorBate(m.nome, z.d.n) && (z.of ? v <= z.of * 1.15 && v >= z.of * 0.3 : z.dv ? v <= z.dv * 1.05 && v >= z.dv * 0.2 : v >= 50)).sort((a, b) => Math.abs(v - a.of) - Math.abs(v - b.of))[0] || null;
      }
      // 2) pagamento de fatura de cartão
      if (!x.dest && !ent) {
        const temFat = /fatura/.test(CF.semAcento(m.tipo + ' ' + m.nome));
        let cands = cartoesAtivos(); const pelo = cartaoDoBanco(m.nome) || (temFat && /^pagamento de fatura/.test(m.tipo) ? cartaoDoBanco(r.banco) : null);
        if (pelo) cands = [pelo];
        let best = null;
        cands.forEach(g => [CF.prevYm(m.data.slice(0, 7)), m.data.slice(0, 7), CF.prevYm(CF.prevYm(m.data.slice(0, 7)))].forEach(ym => {
          const venc = diaEm(nextYm(ym), g.cartao.venc || 10), dist = Math.abs(entreDias(m.data, venc)); if (dist > 20) return;
          const tot = M.includes(ym) ? totCartao(g, ym) : null, bate = tot !== null && Math.abs(tot - v) <= Math.max(1, tot * 0.01);
          if (!(bate || (pelo && (temFat || tot === null || tot < 0.005 || Math.abs(tot - v) <= tot * 0.25 || dist <= 10)) || (temFat && cands.length === 1))) return;
          const sc = dist + (bate ? 0 : 30) + (M.includes(ym) ? 0 : 5); if (!best || sc < best.sc) best = { g, ym, sc, tot, bate };
        }));
        if (best) { x.dest = 'f|' + best.g.id + '|' + best.ym; x.comp = best.ym; x.bateFat = best.bate; x.nota = M.includes(best.ym) ? 'fatura do ' + best.g.n + (best.bate ? ' — valor confere' : best.tot ? ' — o app previa ' + f(best.tot) : ' — o cartão está vazio em ' + ml(best.ym) + ': entra uma linha com o valor pago') : ''; if (M.includes(best.ym) && best.g.lines.some(l => valorDoMes(l, best.ym) > 0.005) && best.g.lines.filter(l => valorDoMes(l, best.ym) > 0.005).every(l => pago(l, best.ym)) && x.st === 'novo') { x.st = 'pago'; x.on = false; x.nota = 'a fatura do ' + best.g.n + ' já estava marcada como paga'; } }
      }
      // acordo × fatura do mesmo banco: só fica fatura se o valor bater com a fatura
      if (acordo && !(x.dest && x.dest[0] === 'f' && x.bateFat)) { const dv = acordo;
        x.dest = 'q|' + dv.d.id; x.comp = compDaData(m.data); x.on = true; if (x.st === 'pago') x.st = 'novo';
        x.nota = 'acordo da dívida ' + dv.d.n + (dv.of ? (Math.abs(v - dv.of) < 0.011 ? ' — valor confere com o anotado' : v < dv.of ? ' — ' + f(dv.of - v) + ' abaixo do anotado (' + f(dv.of) + ')' : ' — o anotado era ' + f(dv.of)) : '') + ': marca como quitada na aba Dívidas. Se foi fatura do cartão, troque na lista.'; }
      else if (acordo && x.dest[0] === 'f') x.nota += ' — se foi o acordo da dívida ' + acordo.d.n + ', troque na lista';
      // 2b) 13º salário: entre 20/11 e 20/12, uma entrada de mais ou menos metade de um salário (1ª ou 2ª parcela)
      const md = m.data.slice(5);
      const jaAnotado = rendas.some(({ l, extra }) => extra && Math.abs(valorDoMes(l, compDaData(m.data)) - v) < 0.011);   // vocês já tinham planejado esse valor como extra
      if (!x.dest && ent && !jaAnotado && md >= '11-20' && md <= '12-20') {
        const sals = rendas.filter(({ l, extra }) => !extra && !BONUS.test(l.n)).map(({ l }) => ({ l, P: valorDoMes(l, compDaData(m.data)) || valorDoMes(l, CF.prevYm(compDaData(m.data))) })).filter(z => z.P >= 500 && v / z.P >= 0.35 && v / z.P <= 0.65)
          .sort((a, b) => (parecido(m.nome, b.l.n) ? 1 : 0) - (parecido(m.nome, a.l.n) ? 1 : 0) || Math.abs(v / a.P - 0.5) - Math.abs(v / b.P - 0.5));
        let cm = compDaData(m.data); const ex = [cm, nextYm(cm)].filter(ym => M.includes(ym)).flatMap(ym => rendas.filter(({ extra, l }) => extra || BONUS_L.test(l.n)).map(({ l }) => ({ l, ym, falta: CF.situacao(S, l, ym, valorDoMes(l, ym)).falta }))).find(z => z.falta >= v * 0.9);   // a 2ª parcela cai até 20/12: pode estar prevista em novembro ou dezembro
        if (ex) cm = ex.ym;
        if (sals.length && ex && M.includes(cm)) { const z = sals[0], daEmpresa = memoE[chaveMemo(m.nome)] === z.l.id;
          x.dest = 'r|' + ex.l.id + '|' + cm; x.comp = cm; x.parcial = true; x.on = daEmpresa;
          x.nota = (ehFam(m.nome) ? 'pode ser o 13º (mais ou menos metade do ' + z.l.n + '). Se for, marque: entra na ' + ex.l.n + ' de ' + ml(cm) + ', que vocês previram (falta receber ' + f(ex.falta) + '). Se for transferência entre vocês, deixe desmarcado.' : 'confira: parece o 13º — entra na ' + ex.l.n + ' de ' + ml(cm) + ', que vocês previram (falta receber ' + f(ex.falta) + ')' + (daEmpresa ? '' : '. Se for, marque.'));
        } else if (sals.length) { const z = sals[0], daEmpresa = memoE[chaveMemo(m.nome)] === z.l.id;
          x.dest = 'b'; x.on = daEmpresa; x.nota = (ehFam(m.nome) ? 'pode ser o 13º (1ª ou 2ª parcela) — mais ou menos metade do ' + z.l.n + ' (' + f(z.P) + '). Se for, marque; se for transferência entre vocês, deixe desmarcado.' : 'confira: parece o 13º (1ª ou 2ª parcela) — mais ou menos metade do ' + z.l.n + ' (' + f(z.P) + ')' + (daEmpresa ? '' : '. Se for, marque.')); }
      }
      // 3) entrada prevista (salário…): valor parecido perto da data, ou a mesma origem de uma vez anterior
      if (!x.dest && ent) {
        let best = null;
        rendas.forEach(({ l, extra }) => [CF.prevYm(m.data.slice(0, 7)), m.data.slice(0, 7), nextYm(m.data.slice(0, 7))].filter(ym => M.includes(ym)).forEach(ym => {
          const prev = valorDoMes(l, ym); if (prev < 0.005 || usados.has(l.id + ym) || pago(l, ym) || BONUS.test(l.n)) return;
          if (extra) { if (Math.abs(prev - v) < 0.011 && ym === compDaData(m.data) && (!best || best.sc > 5)) best = { l, ym, sc: 5, conf: false }; return; }   // a entrada que vocês já tinham anotado como extra
          const dist = Math.abs(entreDias(m.data, isoDe(CF.dataReceb(l, ym, S.diaPgto)))), ratio = v / prev, memo = memoE[chaveMemo(m.nome)] === l.id;
          let sc = null;
          if (memo && dist <= 20) sc = dist; else if (Math.abs(ratio - 1) <= 0.15 && dist <= 10) sc = 10 + dist; else if (!ehFam(m.nome) && prev >= 500 && v >= 500 && ratio >= 0.5 && ratio <= 2.5 && dist <= 7) sc = 40 + dist;   // salário que veio diferente (13º, férias): só valores grandes
          if (sc !== null && (!best || sc < best.sc)) best = { l, ym, sc, conf: sc >= 40 };
        }));
        if (best) { usados.add(best.l.id + best.ym); const P = valorDoMes(best.l, best.ym), aMais = CF.fixo(v - P), sep = !/extra|eventual/i.test(best.l.n) && aMais > Math.max(50, P * 0.15);
          x.dest = (sep ? 'rs|' : 'r|') + best.l.id + '|' + best.ym; x.comp = best.ym;
          // veio menos exatamente o valor do consignado (ou outro desconto em folha que está nas despesas): a empresa já pagou por vocês
          const folha = v < P - 0.005 ? contas.map(({ l }) => ({ l, fv: valorDoMes(l, best.ym) })).find(z => (z.l.car === 'cons' || /consign|em folha/i.test(z.l.n)) && z.fv > 0.005 && Math.abs(P - v - z.fv) <= 1 && !pago(z.l, best.ym)) : null;
          if (folha) { x.folha = { lid: folha.l.id, v: CF.fixo(P - v) }; usados.add(folha.l.id + best.ym); }
          const exL = sep ? rendas.find(({ extra, l }) => extra && CF.situacao(S, l, best.ym, valorDoMes(l, best.ym)).falta >= aMais * 0.9) : null;
          x.nota = sep ? 'confira: ' + f(P) + ' no ' + best.l.n + ' de ' + ml(best.ym) + ' + ' + f(aMais) + ' a mais ' + (exL ? 'na ' + exL.l.n + ' que vocês previram (13º, férias, PLR)' : 'em "13º, férias e PLR"') : folha ? best.l.n + ' de ' + ml(best.ym) + ': caiu ' + f(v) + ' porque ' + f(P - v) + ' do ' + folha.l.n + ' foi descontado em folha — o salário fica ' + f(P) + ' e o ' + folha.l.n + ' fica pago' : (best.conf ? 'confira: ' : '') + best.l.n + ' de ' + ml(best.ym) + ' (previsto ' + f(P) + ')' + (v < P - 0.005 ? ' — veio menos: fica encerrado com o valor real' : ''); }
      }
      // 4) transferência entre as contas de vocês
      if (!x.dest && ehFam(m.nome)) { x.dest = 't'; x.nota = 'transferência entre as contas de vocês: não entra (se for outra coisa, escolha na lista)'; }
      if (!x.dest && ent && /dep[oó]sito em dinheiro/i.test(m.nome)) ign('depósito de dinheiro vivo — se for renda, marque e escolha "Entrada extra"');
      // 5) conta do mês (luz, condomínio, internet…)
      if (!x.dest && !ent) {
        let best = null;
        contas.forEach(({ l }) => yms(m.data).forEach(ym => {
          const prev = valorDoMes(l, ym); if (prev < 0.005 || usados.has(l.id + ym)) return;
          const venc = diaEm(nextYm(ym), l.d || 10), dist = Math.abs(entreDias(m.data, venc)), nb = nomeBate(m.nome, l.n), ratio = v / prev;
          if (!((nb && ratio >= 0.4 && ratio <= 2.5 && dist <= 20) || (Math.abs(v - prev) <= Math.max(0.05, prev * 0.005) && dist <= 12))) return;
          const sc = (nb ? 0 : 100) + dist + Math.abs(1 - ratio) * 20; if (!best || sc < best.sc) best = { l, ym, sc };
        }));
        if (best) { usados.add(best.l.id + best.ym); x.dest = 'c|' + best.l.id + '|' + best.ym; x.comp = best.ym; x.nota = best.l.n + ' de ' + ml(best.ym) + ' (previsto ' + f(valorDoMes(best.l, best.ym)) + ')';
          if (pago(best.l, best.ym) && x.st === 'novo') { x.st = 'pago'; x.on = false; x.nota = best.l.n + ' já estava marcada como paga'; } }
      }
      // 5b) a mesma pessoa de outra vez: passagem, renda extra ou devolução (vocês ensinaram)
      const lem = memoE[chaveMemo(m.nome)];
      if (!x.dest && ['p', 'x', 'e'].includes(lem) && (lem !== 'e' || ent) && (lem !== 'x' || ent)) { x.dest = lem; x.nota = 'como da última vez com ' + m.nome; }
      // 6) o resto: despesa do dia a dia (saída) ou entrada que vocês dizem o que é
      if (!x.dest) { if (ent) { x.dest = 'x'; x.on = false; x.nota = 'O que é? Se for renda (bico, venda), marque. Se só passou pela conta, escolha "Dinheiro de passagem". Se alguém devolveu algo que vocês pagaram, escolha "Devolução".'; } else { const k = chaveMemo(m.nome); x.dest = 'd|' + (/saque/i.test(m.nome) ? 'outros' : (k && memoC[k]) || CF.sugerirCategoria(m.nome) || 'outros'); } }
      if (!['f', 'c', 'r'].includes(x.dest[0])) x.comp = compDaData(m.data);   // (rs começa com r)
      if (x.antes && x.st === 'novo') { x.on = false; x.nota = 'ficou de fora na importação anterior — para lançar agora, marque e confira onde entra' + (x.nota ? ' (sugestão: ' + x.nota + ')' : ''); }
      if (!M.includes(x.comp) && x.st !== 'dup') { x.st = 'fora'; x.on = false; }
      // lançado à mão antes? (mesmo valor, data próxima, sem etiqueta de extrato)
      if (x.st === 'novo' && x.on && (x.dest[0] === 'd' || x.dest === 'x' || x.dest === 'e')) {
        const mao = Object.entries(S.real).find(([k, rr]) => k.startsWith(x.comp + '|') && rr.pg.some(p => !p.imp && p.v !== null && Math.abs(p.v - v) < 0.011 && p.d && Math.abs(entreDias(p.d, m.data)) <= 3));
        if (mao) { const [, l] = linha(mao[0].split('|')[1]); x.on = false; x.nota = 'parece já lançado à mão em "' + (l ? l.n : '?') + '"'; }
      }
      return x;
    });
    /* dinheiro de passagem: entrou de alguém e saiu parecido em poucos dias (ou foi sacado) — não é de vocês.
       Ex.: pagou o imposto do pai e ele devolveu (às vezes um pouco a mais); recebeu o aluguel do pai e sacou para entregar. */
    const livre = x => x.st !== 'dup' && !x.par && !['f', 'c', 'r', 'b', 'q', 't'].includes(x.dest[0]) && !ehFam(x.m.nome) && !/pix no cr|rendimento/i.test(x.m.tipo + x.nota);
    ext.linhas.filter(x => x.m.valor > 0 && livre(x) && x.dest !== 'e' && memoE[chaveMemo(x.m.nome)] !== 'x').forEach(e => {
      const E = e.m.valor, perto = (o, ant, dep) => { const d = entreDias(o.m.data, e.m.data); return d >= -ant && d <= dep; };
      // 1 saída parecida (de 10 dias antes a 10 dias depois): de 90% a 115% do que entrou
      const um = ext.linhas.filter(o => o.m.valor < 0 && livre(o) && perto(o, 10, 10) && -o.m.valor >= E * 0.87 && -o.m.valor <= E * 1.11 && !/saque/i.test(o.m.nome))
        .sort((a, b) => Math.abs(a.m.valor + E) - Math.abs(b.m.valor + E))[0];
      // ou saques nos 5 dias seguintes que somam de 80% a 100% do que entrou (o resto pode ter sido entregue em dinheiro vivo)
      const saques = ext.linhas.filter(o => o.m.valor < 0 && livre(o) && /saque/i.test(o.m.nome) && perto(o, 0, 5)), somaS = saques.reduce((a, o) => a - o.m.valor, 0);
      const grupo = um ? [um] : saques.length && somaS >= E * 0.8 && somaS <= E + 0.01 ? saques : null;
      if (!grupo) return;
      const saiu = grupo.reduce((a, o) => a - o.m.valor, 0), dif = CF.fixo(E - saiu);
      e.par = grupo.map(o => o.key); grupo.forEach(o => { o.par = [e.key]; });
      [e, ...grupo].forEach(o => { o.dest = 'p'; o.on = o.st === 'novo'; });
      const txt = 'parece dinheiro de passagem: entrou ' + f(E) + ' de ' + e.m.nome + ' (' + dm(e.m.data) + ') e saiu ' + f(saiu) + (grupo.length > 1 ? ' em ' + grupo.length + ' saques' : ' (' + dm(grupo[0].m.data) + ')');
      e.dif = dif > 0.009 ? dif : 0;
      e.nota = txt + (dif > 0.009 ? ' — veio ' + f(dif) + ' a mais' + (grupo.some(o => /saque/i.test(o.m.nome)) ? ' (pode ter sido entregue em dinheiro vivo)' : '') : dif < -0.009 ? ' — saiu ' + f(-dif) + ' a mais' : '');
      grupo.forEach(o => { o.nota = txt; });
    });
    ext.linhas.forEach(x => { x.ord = x.st === 'dup' ? 10 : x.st === 'fora' ? 11 : x.dest === 'p' ? 6 : x.dest === 't' ? 7 : x.antes && !x.on ? 8 : !x.on ? 9 : { q: 0, f: 1, c: 2, r: 3, b: 3, d: 4, x: 5, e: 5 }[x.dest[0]]; });
    ext.linhas.sort((a, b) => a.ord - b.ord || (a.m.data < b.m.data ? -1 : a.m.data > b.m.data ? 1 : 0));
  }
  async function abrirExtrato(nome, buf) {
    toast('Lendo o extrato…');
    const r = await CF.lerExtratoConta(nome, buf);
    imp = null; ext = { nome, r }; analisarExtrato(); irConferencia();
  }
  const tipoBonito = (t, v) => { t = CF.semAcento(t || ''); const r_ = !t ? '' : /^pix qrs/.test(t) ? 'Pix (QR code)' : /pix transf|enviada pelo pix/.test(t) ? (/recebida/.test(t) ? 'Pix recebido' : 'Pix') : /recebida pelo pix/.test(t) ? 'Pix recebido' : /recebida/.test(t) ? 'Transferência recebida' : /enviada/.test(t) ? 'Transferência enviada' : /^ted/.test(t) ? 'TED' : /^doc/.test(t) ? 'DOC' : /rscss|compra no debito/.test(t) ? 'Compra no débito' : /debito em conta/.test(t) ? 'Débito automático' : /boleto/.test(t) ? 'Boleto' : /fatura/.test(t) ? 'Pagamento de fatura' : /^dep din/.test(t) ? 'Depósito em dinheiro' : /^saque/.test(t) ? 'Saque' : /^rend/.test(t) ? 'Rendimento' : /pix no credito/.test(t) ? 'Pix no Crédito' : t.charAt(0).toUpperCase() + t.slice(1); return r_ === 'Pix' && v > 0 ? 'Pix recebido' : r_; };
  function opcoesDestino(x) {
    const yy = [...new Set([CF.prevYm(x.m.data.slice(0, 7)), x.m.data.slice(0, 7), x.comp].filter(m => S.months.includes(m)))], o = [];
    const opt = (val, txt) => `<option value="${esc(val)}" ${x.dest === val ? 'selected' : ''}>${esc(txt)}</option>`;
    if (x.m.valor < 0) {
      const cs = []; yy.forEach(ym => S.groups.filter(g => g.tipo === 'out' && !g.cartao).forEach(g => g.lines.filter(l => !l.imp && valorDoMes(l, ym) > 0.005).forEach(l => cs.push(opt('c|' + l.id + '|' + ym, l.n + ' · ' + ml(ym) + ' (' + f(valorDoMes(l, ym)) + ')')))));
      const fs_ = []; yy.forEach(ym => cartoesAtivos().forEach(g => { const t = totCartao(g, ym), val = 'f|' + g.id + '|' + ym; if (t > 0.005 || x.dest === val) fs_.push(opt(val, 'Fatura ' + g.n + ' · ' + ml(ym) + (t > 0.005 ? ' (' + f(t) + ')' : ' (vazia: entra o valor pago)'))); }));
      o.push(opt('p', '↔ Dinheiro de passagem (não é de vocês: fica de fora)'), opt('t', '⇄ Transferência entre as contas de vocês (não entra)'));
      const dvs = S.dividas.filter(d => d.st !== 'quitada' || (d.pago && !d.pago.imp) || x.dest === 'q|' + d.id);
      if (dvs.length) o.push(`<optgroup label="Dívida negativada — acordo pago (marca como quitada)">${dvs.map(d => opt('q|' + d.id, 'Acordo ' + d.n + (+d.oferta ? ' (anotado ' + f(+d.oferta) + ')' : ''))).join('')}</optgroup>`);
      o.push(`<optgroup label="Despesa do dia a dia (bloco Despesas)">${S.cats.filter(c => c.id !== 'dividas').map(c => opt('d|' + c.id, c.n)).join('')}</optgroup>`);
      if (cs.length) o.push(`<optgroup label="Conta do mês — marca como paga">${cs.join('')}</optgroup>`);
      if (fs_.length) o.push(`<optgroup label="Fatura do cartão — marca como paga">${fs_.join('')}</optgroup>`);
    } else {
      const rs = []; yy.concat(yy.length ? [nextYm(yy[yy.length - 1])] : []).filter((m, i, a) => S.months.includes(m) && a.indexOf(m) === i).forEach(ym => S.groups.filter(g => g.tipo === 'in').forEach(g => g.lines.filter(l => valorDoMes(l, ym) > 0.005).forEach(l => rs.push(opt('r|' + l.id + '|' + ym, l.n + ' · ' + ml(ym) + ' (' + f(valorDoMes(l, ym)) + ')')))));
      const rss = []; yy.concat(yy.length ? [nextYm(yy[yy.length - 1])] : []).filter((m, i, a) => S.months.includes(m) && a.indexOf(m) === i).forEach(ym => S.groups.filter(g => g.tipo === 'in').forEach(g => g.lines.filter(l => !/extra|eventual/i.test(l.n) && !BONUS.test(l.n) && valorDoMes(l, ym) > 0.005 && Math.abs(x.m.valor) - valorDoMes(l, ym) > 0.009).forEach(l => rss.push(opt('rs|' + l.id + '|' + ym, l.n + ' ' + f(valorDoMes(l, ym)) + ' + ' + f(Math.abs(x.m.valor) - valorDoMes(l, ym)) + ' em 13º/férias/PLR · ' + ml(ym))))));
      o.push(opt('b', '13º, férias ou PLR'), opt('x', 'Entrada extra — renda (bico, venda…)'), opt('e', 'Devolução / reembolso de algo que vocês pagaram'), opt('p', '↔ Dinheiro de passagem (não é de vocês: fica de fora)'), opt('t', '⇄ Transferência entre as contas de vocês (não entra)'));
      if (x.par && x.dif > 0.009) o.push(opt('pd', '↔ Passagem, mas os ' + f(x.dif) + ' a mais ficam com vocês'));
      if (rs.length) o.push(`<optgroup label="Entrada prevista — marca como recebida">${rs.join('')}</optgroup>`);
      if (rss.length) o.push(`<optgroup label="Salário + o que veio a mais (13º, férias, PLR)">${rss.join('')}</optgroup>`);
    }
    return o.join('');
  }
  function rExtrato() {
    const r = ext.r, ls = ext.linhas, sel = ls.filter(x => x.on && x.dest !== 'p');
    const ent = r.mov.filter(m => m.valor > 0).reduce((a, m) => a + m.valor, 0), sai = r.mov.filter(m => m.valor < 0).reduce((a, m) => a - m.valor, 0);
    const conta = t => sel.filter(x => x.dest[0] === t), soma = a => a.reduce((s_, x) => s_ + Math.abs(x.m.valor), 0);
    const SEC = ['Acordos de dívidas negativadas (marcam a dívida como quitada)', 'Faturas de cartão pagas', 'Contas do mês pagas', 'Entradas previstas que caíram', 'Despesas do dia a dia (vão para o bloco "Despesas (débito e Pix)")', 'Outras entradas', 'Dinheiro de passagem — não é de vocês, fica de fora (confira)', 'Transferências entre as contas de vocês — não entram', 'Ficaram de fora na importação anterior (marque se quiser lançar agora)', 'Ficam de fora (marque se quiser lançar)', 'Já lançados antes', 'Fora do período do controle (antes de ' + ml(S.months[0]) + ' ou depois de ' + ml(S.months[S.months.length - 1]) + ')'];
    const fora = ls.filter(x => x.st === 'fora').length, dups = ls.filter(x => x.st === 'dup').length;
    $('#v-importar').innerHTML = `<div class="hero"><div style="flex:1"><h1>Importar extrato da conta</h1><p class="small" style="margin:2px 0 0">${comoF('extrato')}</p>
        <p style="margin:6px 0 0"><b>Extrato ${esc(r.banco || ext.nome)}</b>${r.titular ? ' · ' + esc(r.titular) : ''}${r.pdf ? ' · <span class="tag">PDF</span>' : ''} · de ${dm(r.ini)} a ${dm(r.fim)}/${r.fim.slice(0, 4)} · ${r.mov.length} movimentos · entradas <b class="pos">${f(ent)}</b> · saídas <b class="neg">${f(sai)}</b>${r.check === true ? ' · <span class="pos">✓ confere com o extrato</span>' : ''}</p>
        ${r.check === false ? '<p class="aviso-l" style="margin:6px 0 0;display:block">⚠ A soma dos movimentos não bateu com os totais do extrato — algum pode ter sido lido errado. Confira a lista ou use o arquivo <b>OFX ou CSV</b> do banco.</p>' : ''}</div></div>
      <section class="card sec"><p style="margin:0">${[['q', 'dívida(s) marcada(s) como quitada(s)'], ['f', 'fatura(s) marcada(s) como paga(s)'], ['c', 'conta(s) marcada(s) como paga(s)'], ['r', 'entrada(s) marcada(s) como recebida(s)'], ['d', 'despesa(s) no bloco Despesas'], ['b', '13º/férias/PLR'], ['x', 'entrada(s) extra(s)'], ['e', 'devolução(ões)']].filter(([t]) => conta(t).length).map(([t, n]) => `<b>${conta(t).length}</b> ${n} <span class="mute">(${f(soma(conta(t)))})</span>`).join(' · ') || 'Nada marcado para lançar.'}${sel.some(x => x.dest === 'pd') ? ` · <b>${sel.filter(x => x.dest === 'pd').length}</b> diferença(s) de passagem que ficam com vocês (${f(sel.filter(x => x.dest === 'pd').reduce((a, x) => a + (x.dif || 0), 0))})` : ''}${ls.some(x => x.dest === 'p' && x.st === 'novo') ? ` · <b>${ls.filter(x => x.dest === 'p' && x.st === 'novo').length}</b> de passagem (ficam de fora)` : ''}${fora || dups ? `<br><span class="small mute">${fora ? fora + ' movimento(s) de meses fora do controle' : ''}${fora && dups ? ' · ' : ''}${dups ? dups + ' já lançado(s) antes' : ''} — ficam de fora.</span>` : ''}</p>
        <p class="small mute" style="margin:6px 0 0">Confira cada linha: a caixinha diz se entra, e a lista ao lado diz <b>onde</b> entra. Transferências entre as contas de vocês e o Pix no Crédito já vêm desmarcados.</p></section>
      <section class="card sec"><ul class="fat-l ext-l">${ls.some(x => x.ord < 10) ? '' : '<li class="fat-sec">Nada novo neste extrato: tudo já foi importado antes ou é de meses fora do controle.</li>'}${ls.filter(x => x.ord < 11).map((x, i_, a_) => { const k = ls.indexOf(x); return `${i_ === 0 || a_[i_ - 1].ord !== x.ord ? `<li class="fat-sec">${SEC[x.ord]}</li>` : ''}<li class="${x.on || x.dest === 'p' || x.dest === 't' ? '' : 'off'}${x.dest === 'p' || x.dest === 'pd' || x.dest === 't' ? ' ext-pas' : ''}${x.dest[0] === 'q' ? ' ext-q' : ''}">${(x.dest === 'p' || x.dest === 't') && x.st !== 'dup' && x.st !== 'fora' ? `<span class="ext-p" title="${x.dest === 't' ? 'Transferência entre vocês' : 'Dinheiro de passagem'}: fica de fora" aria-label="fica de fora">${x.dest === 't' ? '⇄' : '↔'}</span>` : `<input type="checkbox" data-exk="${k}" ${x.on ? 'checked' : ''} ${x.st === 'fora' ? 'disabled' : ''} ${x.st === 'dup' ? 'title="Marque só se o lançamento foi apagado e você quer lançar de novo"' : ''} aria-label="Lançar ${esc(x.nome)}">`}<span class="fd">${dm(x.m.data)}</span>
          <span class="fn"><b>${esc(x.nome)}</b><small class="mute"><span class="fd-m">${dm(x.m.data)} · </span>${esc(tipoBonito(x.m.tipo, x.m.valor) || x.m.desc.slice(0, 40))}</small>${x.nota ? `<small class="${/^confira|^O que é|já estava|previa/.test(x.nota) ? 'neg' : /^parece dinheiro de passagem/.test(x.nota) ? 'pas' : /^parece/.test(x.nota) ? 'neg' : 'mute'}">${esc(x.nota)}</small>` : ''}</span>
          ${x.st === 'fora' || (x.st === 'dup' && !x.on) ? '<span></span>' : `<select data-exd="${k}" aria-label="Onde entra">${opcoesDestino(x)}</select>`}
          <b class="fv ${x.m.valor > 0 ? 'pos' : ''}">${x.m.valor > 0 ? '+' : '−'}${f(Math.abs(x.m.valor))}</b></li>`; }).join('')}</ul>
        ${ls.some(x => x.ord >= 11) ? `<details class="ext-fora"><summary class="small">${fora} movimento(s) de meses fora do controle (toque para ver)</summary><ul class="fat-l ext-l">${ls.filter(x => x.ord >= 11).map((x, i_, a_) => { const k = ls.indexOf(x); return `${i_ === 0 || a_[i_ - 1].ord !== x.ord ? `<li class="fat-sec">${SEC[x.ord]}</li>` : ''}<li class="${x.on || x.dest === 'p' || x.dest === 't' ? '' : 'off'}${x.dest === 'p' || x.dest === 'pd' || x.dest === 't' ? ' ext-pas' : ''}${x.dest[0] === 'q' ? ' ext-q' : ''}">${(x.dest === 'p' || x.dest === 't') && x.st !== 'dup' && x.st !== 'fora' ? `<span class="ext-p" title="${x.dest === 't' ? 'Transferência entre vocês' : 'Dinheiro de passagem'}: fica de fora" aria-label="fica de fora">${x.dest === 't' ? '⇄' : '↔'}</span>` : `<input type="checkbox" data-exk="${k}" ${x.on ? 'checked' : ''} ${x.st === 'fora' ? 'disabled' : ''} ${x.st === 'dup' ? 'title="Marque só se o lançamento foi apagado e você quer lançar de novo"' : ''} aria-label="Lançar ${esc(x.nome)}">`}<span class="fd">${dm(x.m.data)}</span>
          <span class="fn"><b>${esc(x.nome)}</b><small class="mute"><span class="fd-m">${dm(x.m.data)} · </span>${esc(tipoBonito(x.m.tipo, x.m.valor) || x.m.desc.slice(0, 40))}</small>${x.nota ? `<small class="${/^confira|^O que é|já estava|previa/.test(x.nota) ? 'neg' : /^parece dinheiro de passagem/.test(x.nota) ? 'pas' : /^parece/.test(x.nota) ? 'neg' : 'mute'}">${esc(x.nota)}</small>` : ''}</span>
          ${x.st === 'fora' || (x.st === 'dup' && !x.on) ? '<span></span>' : `<select data-exd="${k}" aria-label="Onde entra">${opcoesDestino(x)}</select>`}
          <b class="fv ${x.m.valor > 0 ? 'pos' : ''}">${x.m.valor > 0 ? '+' : '−'}${f(Math.abs(x.m.valor))}</b></li>`; }).join('')}</ul></details>` : ''}
        <div class="row" style="margin-top:14px">${(() => { const np = ls.filter(x => (x.dest === 'p' || x.dest === 't') && x.st === 'novo').length; return `<button class="pri big" id="ex-ok" ${sel.length || np ? '' : 'disabled'}>${sel.length ? `Lançar ${sel.length} movimento(s)` : np ? `Confirmar (${np} de passagem ou transferência, ficam de fora)` : 'Nada para lançar'}</button>`; })()}<button id="ex-cancel">Cancelar</button></div></section>`;
    const re = () => { const y = window.scrollY; render(); window.scrollTo({ top: y, behavior: "instant" }); };
    $$('[data-exk]').forEach(c => c.onchange = () => { const x = ls[+c.dataset.exk]; x.on = c.checked;
      if (x.st === 'dup' && x.on) { if (x.dest === 't') x.dest = x.m.valor > 0 ? 'x' : 'd|outros'; x.relanca = true; x.nota = 'vai ser lançado DE NOVO — confira onde entra (só faça isso se o lançamento anterior foi apagado)'; }
      re(); });
    $$('[data-exd]').forEach(c => c.onchange = () => { const x = ls[+c.dataset.exd]; x.dest = c.value; x.on = x.dest !== 't'; x.mao = true; if (['f', 'c', 'r'].includes(x.dest[0])) x.comp = x.dest.split('|')[2]; else x.comp = compDaData(x.m.data); re(); });
    $('#ex-cancel').onclick = () => { ext = null; location.hash = 'meses'; };
    $('#ex-ok').onclick = aplicarExtrato;
  }
  function aplicarExtrato() {
    const ls = ext.linhas, sel = ls.filter(x => x.on && x.dest !== 'p' && x.dest !== 't' && S.months.includes(x.comp));
    if (!sel.length && !ls.some(x => (x.dest === 'p' || x.dest === 't') && x.st === 'novo')) return;
    const ehFam = familia();
    commit(s => {
      const achaL = id => { for (const g of s.groups) for (const l of g.lines) if (l.id === id) return [g, l]; return [null, null]; };
      const pg = (ym, lid, v, d, key, fim) => { const k = ym + '|' + lid, rr = s.real[k] || (s.real[k] = { pg: [], fim: false }); rr.pg.push({ v, d, imp: key }); if (fim) rr.fim = true; };
      s.memoExt = s.memoExt || {}; s.memoCat = s.memoCat || {};
      ls.forEach(x => { if (x.dest === 't' && x.st === 'novo') s.importados.push('tr:' + x.key); else if ((!x.on || x.dest === 'p') && x.st === 'novo' && !x.antes) s.importados.push('ign:' + x.key); });   // o que ficou de fora não volta a aparecer como novo
      // a escolha fica lembrada por pessoa (entradas sempre; saídas só quando vocês escolheram à mão)
      ls.forEach(x => { if (x.st !== 'novo' || ehFam(x.nome)) return; const k = chaveMemo(x.nome), t = x.dest === 'pd' ? 'p' : x.dest; if (k && ['p', 'x', 'e'].includes(t) && (x.m.valor > 0 || x.mao) && (x.on || t === 'p')) s.memoExt[k] = t; });
      const linhaIn = (re, nome) => { const g = s.groups.find(z => z.tipo === 'in'); if (!g) return null; let l = g.lines.find(z => re.test(z.n) && !z.car); if (!l) { l = { id: uid(), n: nome, v: {}, d: null }; g.lines.push(l); } return l; };
      sel.forEach(x => {
        const v = CF.fixo(Math.abs(x.m.valor)), d = x.m.data, [t, a, ym] = x.dest.split('|');
        if (t === 'rs') {   // salário previsto + o resto em "13º, férias e PLR"
          const [, ls_] = achaL(a); const P = ls_ ? CF.fixo(CF.AUTO.includes(ls_.car) ? CF.valor(R, ls_, ym) : CF.valorLinha(ls_, ym)) : 0, resto = CF.fixo(v - P);
          pg(ym, a, Math.min(P, v), d, x.key, true);
          const gIn = s.groups.find(z => z.tipo === 'in'), lx = gIn && gIn.lines.find(z => /extra|eventual/i.test(z.n) && !z.car), fx = lx ? CF.situacao(s, lx, ym, CF.valorLinha(lx, ym)).falta : 0;
          if (resto > 0.005 && lx && fx >= resto * 0.9) pg(ym, lx.id, resto, d, x.key, false);   // vocês já tinham previsto esse extra (13º): abate de lá
          else if (resto > 0.005) { const lb = linhaIn(BONUS_L, '13º, férias e PLR'); lb.v[ym] = CF.fixo((+lb.v[ym] || 0) + resto); lb.imps = (lb.imps || []).concat(x.key).slice(-400); pg(ym, lb.id, resto, d, x.key, false); }
          const k = chaveMemo(x.nome); if (k && !ehFam(x.nome)) s.memoExt[k] = a;
        } else if (t === 'b') {
          const lb = linhaIn(BONUS_L, '13º, férias e PLR'); if (!lb) return; lb.v[x.comp] = CF.fixo((+lb.v[x.comp] || 0) + v); lb.imps = (lb.imps || []).concat(x.key).slice(-400); pg(x.comp, lb.id, v, d, x.key, false);
        } else if (t === 'r' && x.folha && x.dest === 'r|' + a + '|' + ym) {   // salário + desconto em folha (consignado): salário cheio e o consignado pago
          pg(ym, a, CF.fixo(v + x.folha.v), d, x.key, true); pg(ym, x.folha.lid, x.folha.v, d, x.key, true);
        } else if (t === 'r' && x.parcial && x.dest === 'r|' + a + '|' + ym) { pg(ym, a, v, d, x.key, false);   // abate da previsão; encerra sozinho quando completa
        } else if (t === 'c' || t === 'r') { pg(ym, a, v, d, x.key, true); if (t === 'r') { const k = chaveMemo(x.nome), [, ll] = achaL(a); if (k && ll && !/extra|eventual/i.test(ll.n) && !ehFam(x.nome)) s.memoExt[k] = a; } }
        else if (t === 'f') { const g = s.groups.find(z => z.id === a); if (!g) return;
          const com = g.lines.filter(l => (CF.AUTO.includes(l.car) ? CF.valor(R, l, ym) : CF.valorLinha(l, ym)) > 0.005);
          if (!com.length) { const l = { id: uid(), n: 'Fatura paga (extrato)', v: { [ym]: v }, d: null, cat: 'outros', imp: 'ext', imps: [x.key] }; g.lines.push(l); pg(ym, l.id, v, d, x.key, true); }
          else com.forEach(l => { const vv = CF.AUTO.includes(l.car) ? CF.valor(R, l, ym) : CF.valorLinha(l, ym); if (CF.situacao(s, l, ym, vv).estado !== 'pago') pg(ym, l.id, null, d, x.key, true); }); }
        else if (t === 'q') {   // acordo pago: a dívida fica quitada, com data e valor (o motor lança a saída no mês)
          const dv = s.dividas.find(z => z.id === a); if (!dv) return;
          dv.st = 'quitada'; dv.pago = { v, d, ym: x.comp, imp: x.key }; if (!(+dv.oferta)) dv.oferta = v;
        }
        else if (t === 'd') {
          let g = s.groups.find(z => z.id === 'deb');
          if (!g) { g = { id: 'deb', n: 'Despesas (débito e Pix)', tipo: 'out', lines: [] }; const i = s.groups.findIndex(z => z.tipo === 'out' && !z.cartao); s.groups.splice(i >= 0 ? i + 1 : s.groups.length, 0, g); }
          let l = g.lines.find(z => z.imp === 'ext' && z.cat === a); if (!l) { l = { id: uid(), n: nomeCat(a), v: {}, d: null, cat: a, imp: 'ext', imps: [] }; g.lines.push(l); }
          l.v[x.comp] = CF.fixo((+l.v[x.comp] || 0) + v); l.imps = (l.imps || []).concat(x.key).slice(-400); pg(x.comp, l.id, v, d, x.key, false);
          const k = chaveMemo(x.nome); if (k && !/saque/i.test(x.nome)) s.memoCat[k] = a;
        } else if (t === 'x' || t === 'e' || t === 'pd') {
          const l = t === 'e' ? linhaIn(/reembols|devolu/i, 'Reembolsos e devoluções') : linhaIn(/extra|eventual/i, 'Receita extra/eventual'); if (!l) return;
          const vv = t === 'pd' ? CF.fixo(x.dif || 0) : v; if (vv < 0.005) return;
          l.v[x.comp] = CF.fixo((+l.v[x.comp] || 0) + vv); l.imps = (l.imps || []).concat(x.key).slice(-400); pg(x.comp, l.id, vv, d, x.key, false);
        }
        s.importados.push(x.key);
      });
      if (s.importados.length > 5000) s.importados = s.importados.slice(-5000);
      const km = Object.keys(s.memoExt); if (km.length > 800) km.slice(0, km.length - 800).forEach(k => delete s.memoExt[k]);   // memória por pessoa com limite
    }, 'Extrato lançado: ' + sel.length + ' movimento(s)');
    ext = null; if (location.hash !== '#meses') location.hash = 'meses'; else render();
  }
  function rImportar() {
    if (ext) return rExtrato();
    /* sem arquivo aberto, não existe "tela de importar": vai para Meses e abre a janela */
    if (!imp) { location.hash = 'meses'; setTimeout(janelaImportar, 120); return; }
    const cs = cartoesAtivos();
    const g = S.groups.find(x => x.id === imp.gid), r = imp.r, ls = imp.linhas, sel = ls.filter(x => x.on);
    const tot = sel.reduce((a, x) => a + (x.t.tipo === 'estorno' ? -x.t.valor : x.t.valor), 0), compras = r.trans.filter(t => t.tipo === 'compra').reduce((a, t) => a + t.valor, 0), est = r.trans.filter(t => t.tipo === 'estorno').reduce((a, t) => a + t.valor, 0);
    const pag = r.trans.filter(t => t.tipo === 'pagamento'), confere = r.total !== null ? Math.abs(r.total - (compras - est)) < 0.05 : null;
    const nAj = ls.filter(x => x.ajusta).length, antigas = g.lines.filter(l => l.imp && l.imp !== 'loja' && l.imp !== 'ext' && CF.valorLinha(l, imp.comp) > 0.005);
    const prevTot = imp.previsto.reduce((a, l) => a + CF.valorLinha(l, imp.comp), 0);
    const estado = x => x.st === 'dup' ? '<small class="mute">já importado antes</small>' : x.st === 'ja' ? `<small class="mute">já está no controle: ${esc(x.alvo.n)}${x.ajusta ? ` — a contagem passa a ser ${x.t.k}/${x.t.tot}` : ''}</small>` : x.st === 'atualiza' ? `<small class="pos">atualiza "${esc(x.alvo.n)}": ${f(CF.valorLinha(x.alvo, imp.comp))} → ${f(x.t.valor)} daqui em diante</small>` : x.t.tipo === 'estorno' ? '<small class="pos">estorno (desconta)</small>' : '';
    $('#v-importar').innerHTML = `<div class="hero"><div style="flex:1"><h1>Importar fatura do cartão</h1>
        <p style="margin:6px 0 0"><b>${esc(r.banco || imp.nome)}</b>${r.final ? ' · cartão final ' + esc(r.final) : ''}${r.pdf ? ' · <span class="tag">PDF</span>' : ''}${r.ini ? ' · compras de ' + dm(r.ini) + ' a ' + dm(r.fim) : ''}${imp.venc ? ' · vence ' + dm(imp.venc) + '/' + imp.venc.slice(0, 4) : ''}${r.total !== null ? ` · total ${f(r.total)} ${confere ? '<span class="pos">✓ confere</span>' : '<span class="neg">(a soma deu ' + f(compras - est) + ')</span>'}` : ''}</p>${r.final && g.cartao && g.cartao.final && g.cartao.final !== r.final ? `<p class="aviso-l" style="margin:6px 0 0;display:block">⚠ Esta fatura é do cartão <b>final ${esc(r.final)}</b>, mas o cartão escolhido é o final ${esc(g.cartao.final)}. Confira o cartão acima antes de lançar.</p>` : ''}${r.pdf && confere !== true ? `<p class="aviso-l" style="margin:6px 0 0;display:block">⚠ ${confere === false ? 'A soma das compras não bateu com o total da fatura — alguma compra pode ter ficado de fora ou sido lida errado.' : 'Não achei o total neste PDF para conferir.'} Confira a lista com a fatura antes de lançar ou, se preferir, use o arquivo <b>OFX ou CSV</b> do banco.</p>` : ''}</div></div>
      <section class="card sec fat-cab">
        <label>Cartão<select id="if-c">${cs.map(x => `<option value="${esc(x.id)}" ${x.id === g.id ? 'selected' : ''}>${esc(x.n)}</option>`).join('')}</select></label>
        <label>Entra no planejamento em<select id="if-m">${S.months.map(m => `<option value="${m}" ${m === imp.comp ? 'selected' : ''}>${ml(m)}</option>`).join('')}${S.months.includes(imp.comp) ? '' : `<option value="${imp.comp}" selected>${ml(imp.comp)} (fora da tabela)</option>`}</select></label>
        ${imp.dias ? `<label class="chk"><input type="checkbox" id="if-dias" ${imp.dias.marcar ? 'checked' : ''}><span>Atualizar os dias do cartão: <b>fecha dia ${imp.dias.f}, vence dia ${imp.dias.v}</b>${g.cartao.fech || g.cartao.venc ? ` <small class="mute">(hoje: fecha ${g.cartao.fech || '—'}, vence ${g.cartao.venc || '—'})</small>` : ''}</span></label>` : ''}
        ${imp.previsto.length ? `<label class="chk"><input type="checkbox" id="if-zerar" ${imp.zerar ? 'checked' : ''}><span>Zerar em ${ml(imp.comp)} o que estava só previsto neste cartão (${imp.previsto.map(l => esc(l.n)).join(', ')}: ${f(prevTot)}) — o valor real da fatura entra no lugar</span></label>` : ''}
      </section>
      <section class="card sec"><div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">${ls.length} lançamento(s)</h2><span class="row"><button class="lnk" id="if-todas">Marcar todas</button><button class="lnk" id="if-nenhuma">Nenhuma</button></span></div>
        <ul class="fat-l">${ls.map((x, k) => `${k === 0 || ls[k - 1].ord !== x.ord ? `<li class="fat-sec">${['Compras parceladas', 'Cobranças de todo mês', 'Compras à vista'][x.ord]}</li>` : ''}<li class="${x.on ? '' : 'off'}"><input type="checkbox" data-ifk="${k}" ${x.on ? 'checked' : ''} aria-label="Lançar ${esc(x.nome)}"><span class="fd">${dm(x.t.data)}</span>
          <span class="fn"><input type="text" data-ifn="${k}" value="${esc(x.nome)}" aria-label="Nome">${x.t.tot ? `<small class="tag">${x.t.k}/${x.t.tot}</small>` : ''}${x.podeRec ? `<label class="fat-rec" title="Marque se esta cobrança vem todo mês (assinatura, mensalidade)"><input type="checkbox" data-ifr="${k}" ${x.rec ? 'checked' : ''}><span>↻ todo mês</span></label>` : ''}${estado(x)}</span>
          <select data-ifcat="${k}" aria-label="Categoria">${S.cats.filter(c => c.id !== 'dividas').map(c => `<option value="${c.id}" ${c.id === x.cat ? 'selected' : ''}>${esc(c.n)}</option>`).join('')}</select>
          <b class="fv${x.t.tipo === 'estorno' ? ' pos' : ''}">${x.t.tipo === 'estorno' ? '−' : ''}${f(x.t.valor)}</b></li>`).join('')}</ul>
        ${antigas.length && ls.some(x => x.st === 'dup') ? `<div class="aviso-l"><b>Esta fatura já foi importada no formato antigo</b> (linhas por categoria: ${antigas.map(l => esc(l.n)).join(', ')}). <button id="if-refazer">Refazer com o nome de cada loja</button></div>` : ''}
        ${pag.length ? `<p class="small mute">Ignorado: ${pag.map(t => esc(t.nome) + ' ' + f(t.valor)).join(', ')} (é o pagamento da fatura anterior).</p>` : ''}
        <div class="row" style="margin-top:14px"><button class="pri big" id="imp-ok" ${sel.length || nAj ? '' : 'disabled'}>${sel.length ? `Lançar ${sel.length} no ${esc(g.n)} (${f(tot)})` : nAj ? `Atualizar ${nAj} parcelamento(s)` : 'Nada novo nesta fatura'}</button><button id="imp-cancel">Cancelar</button></div></section>`;
    const re = () => { const y = window.scrollY; render(); window.scrollTo({ top: y, behavior: "instant" }); };
    $('#if-c').onchange = e => { imp.gid = e.target.value; impCartao = imp.gid; imp.linhas = null; analisarFatura(); re(); };
    $('#if-m').onchange = e => { imp.comp = e.target.value; imp.compFixa = true; analisarFatura(); re(); };
    if ($('#if-zerar')) $('#if-zerar').onchange = e => { imp.zerar = e.target.checked; };
    $$('[data-ifk]').forEach(x => x.onchange = () => { ls[+x.dataset.ifk].on = x.checked; re(); });
    $$('[data-ifn]').forEach(x => x.onchange = () => { ls[+x.dataset.ifn].nome = x.value.trim() || ls[+x.dataset.ifn].t.nome; });
    $$('[data-ifcat]').forEach(x => x.onchange = () => { const it = ls[+x.dataset.ifcat], k = chaveMemo(it.nome); it.cat = x.value; it.catMao = true;
      let n = 0; if (k) ls.forEach(o => { if (o !== it && !o.catMao && chaveMemo(o.nome) === k && o.cat !== x.value) { o.cat = x.value; n++; } });
      if (n) { toast('Também mudei ' + n + ' outra(s) compra(s) de "' + it.nome + '" para ' + nomeCat(x.value) + '.'); re(); } });
    $$('[data-ifr]').forEach(x => x.onchange = () => { ls[+x.dataset.ifr].rec = x.checked; analisarFatura(); re(); });
    $('#if-todas').onclick = () => { ls.forEach(x => { x.on = x.st !== 'dup'; }); re(); };
    $('#if-nenhuma').onclick = () => { ls.forEach(x => { x.on = false; }); re(); };
    $('#imp-cancel').onclick = () => { imp = null; location.hash = 'meses'; };
    if ($('#if-refazer')) $('#if-refazer').onclick = () => {
      const ids = new Set(antigas.map(l => l.id)), chaves = new Set(ls.map(x => x.key)), comp = imp.comp;
      commit(s => { const gg = s.groups.find(x => x.id === imp.gid);
        gg.lines.forEach(l => { if (ids.has(l.id)) delete l.v[comp]; });
        gg.lines = gg.lines.filter(l => !ids.has(l.id) || Object.values(l.v).some(v => +v > 0.005));
        s.importados = s.importados.filter(k => !chaves.has(k)); }, 'Linhas por categoria de ' + ml(comp) + ' desfeitas: confira e lance de novo');
      imp.linhas = null; analisarFatura(); render();
    };
    $('#imp-ok').onclick = aplicarFatura;
  }
  /* preço novo daqui em diante (assinatura que aumentou): o passado fica com o preço antigo */
  function mudarPreco(s, l, comp, v) {
    const velho = CF.valorLinha(l, comp), novo = CF.fixo(v);
    if (l.rec) {
      s.months.filter(m => m < comp).forEach(m => { if (l.v[m] === undefined) { const ov = CF.valorLinha(l, m); if (ov > 0.005) l.v[m] = ov; } });
      l.rec.valor = novo;
      s.months.filter(m => m >= comp).forEach(m => { if (l.v[m] !== undefined && Math.abs(+l.v[m] - velho) <= 0.011) delete l.v[m]; });
    } else {
      s.months.filter(m => m > comp).forEach(m => { if (l.v[m] !== undefined && Math.abs(+l.v[m] - velho) <= 0.011) l.v[m] = novo; });
      l.v[comp] = novo;
    }
  }
  function aplicarFatura() {
    const sel = imp.linhas.filter(x => x.on), comp = imp.comp, g0 = S.groups.find(x => x.id === imp.gid), dias = imp.dias && $('#if-dias') && $('#if-dias').checked ? imp.dias : null, zerar = imp.zerar && imp.previsto.length ? imp.previsto.map(l => l.id) : [];
    const nAj = imp.linhas.filter(x => x.ajusta).length;
    if (!sel.length && !nAj) return;
    const tot = sel.reduce((a, x) => a + (x.t.tipo === 'estorno' ? -x.t.valor : x.t.valor), 0);
    const ajustes = imp.linhas.filter(x => x.ajusta);
    commit(s => {
      const g = s.groups.find(x => x.id === imp.gid);
      ajustes.forEach(x => { const l = g.lines.find(y => y.id === x.alvo.id); if (l && l.pc) { l.pc.n = x.ajusta.n; l.pc.ini = x.ajusta.ini; delete l.pc.daPlanilha; } });
      s.memoCat = s.memoCat && typeof s.memoCat === 'object' ? s.memoCat : {};
      if (dias) { g.cartao.fech = dias.f; g.cartao.venc = dias.v; }
      if (imp.r.final && !g.cartao.final && !s.groups.some(y => y.cartao && y.cartao.final === imp.r.final)) g.cartao.final = imp.r.final;
      let pagaExt = null;   // o extrato já tinha pago esta fatura (linha provisória "Fatura paga (extrato)"): sai a linha, e as compras entram já pagas
      zerar.forEach(id => { const l = g.lines.find(y => y.id === id); if (!l) return;
        if (l.imp === 'ext') { const rr = s.real[comp + '|' + l.id]; if (rr && rr.pg.length) pagaExt = rr.pg[0]; delete s.real[comp + '|' + l.id]; g.lines = g.lines.filter(y => y !== l); }
        else l.v[comp] = 0; });
      if (!pagaExt) for (const l of g.lines) { const rr = s.real[comp + '|' + l.id], pe = rr && rr.pg.find(p => p.imp && p.imp.startsWith('ext:')); if (pe) { pagaExt = pe; break; } }   // o extrato já tinha pago esta fatura: o que entrar agora também está pago
      sel.forEach(x => {
        const v = x.t.tipo === 'estorno' ? -x.t.valor : x.t.valor;
        const antesIds = new Set(g.lines.map(y => y.id));
        const alvo = x.st === 'atualiza' && g.lines.find(y => y.id === x.alvo.id), jaFeito = alvo && (alvo._fat = (alvo._fat || 0) + 1) > 1;
        if (alvo && jaFeito) alvo.v[comp] = CF.fixo((+alvo.v[comp] || 0) + v);
        else if (alvo) mudarPreco(s, alvo, comp, v);
        else if (x.rec && x.podeRec) g.lines.push({ id: uid(), n: x.nome, v: {}, d: null, cat: x.cat, rec: { valor: CF.fixo(x.t.valor), ini: comp, cada: 1, fim: null } });
        else if (x.t.tot && x.t.tipo === 'compra') g.lines.push({ id: uid(), n: x.nome, v: {}, d: null, cat: x.cat, pc: { n: x.t.tot, ini: somaYm(comp, -(x.t.k - 1)), valor: x.t.valor, compra: x.t.data, total: CF.fixo(x.t.valor * x.t.tot) } });
        else { let l = g.lines.find(y => y.imp === 'loja' && mesmoNome(y.n, x.nome)); if (!l) { l = { id: uid(), n: x.nome, v: {}, d: null, cat: x.cat, imp: 'loja' }; g.lines.push(l); } l.cat = x.cat; l.v[comp] = CF.fixo((+l.v[comp] || 0) + v); }
        const dona = alvo || g.lines.find(y => !antesIds.has(y.id)) || g.lines.find(y => y.imp === 'loja' && mesmoNome(y.n, x.nome));
        if (dona) { dona.imps = (dona.imps || []).concat(x.key).slice(-80); }
        s.importados.push(x.key); const k = chaveMemo(x.nome); if (k) s.memoCat[k] = x.cat;
      });
      g.lines.forEach(l => { delete l._fat; });
      if (pagaExt) g.lines.forEach(l => { const vv = CF.valorLinha(l, comp); if (vv > 0.005 && CF.situacao(s, l, comp, vv).estado !== 'pago') { const k = comp + '|' + l.id, rr = s.real[k] || (s.real[k] = { pg: [], fim: false }); rr.pg.push({ v: null, d: pagaExt.d, imp: pagaExt.imp }); rr.fim = true; } });
      if (s.importados.length > 5000) s.importados = s.importados.slice(-5000);
      const km = Object.keys(s.memoCat); if (km.length > 800) km.slice(0, km.length - 800).forEach(k => delete s.memoCat[k]);
    }, (sel.length ? 'Fatura importada: ' + sel.length + ' lançamento(s), ' + f(tot) + ' no ' + g0.n + ' (' + ml(comp) + ')' : 'Fatura conferida') + (nAj ? ' · ' + nAj + ' parcelamento(s) com a contagem acertada' : ''));
    imp = null; sel_ym(comp); location.hash = 'meses';
  }
  function sel_ym(ym) { if (S.months.includes(ym)) sel = ym; }

  /* ---------- CALENDÁRIO e LEMBRETES ---------- */
  function eventosDoMes(ym) {
    const it = itensDoMes(ym), pay = nextYm(ym), ev = [];
    it.out.forEach(x => { const dia = (x.g.cartao && x.g.cartao.venc) || x.d; if (dia) ev.push({ x, dia: Math.min(dia, new Date(+pay.slice(0, 4), +pay.slice(5), 0).getDate()) }); });
    const cartoes = {}; ev.filter(e => e.x.g.cartao).forEach(e => { const k = e.x.g.id; (cartoes[k] = cartoes[k] || { g: e.x.g, dia: e.dia, tot: 0, aberto: false }); cartoes[k].tot += e.x.sit.estado === 'pago' ? 0 : e.x.sit.falta; if (e.x.sit.estado !== 'pago') cartoes[k].aberto = true; });
    const lista = ev.filter(e => !e.x.g.cartao).map(e => ({ dia: e.dia, n: e.x.n, v: e.x.sit.estado === 'pago' ? e.x.sit.pago : e.x.sit.falta, pago: e.x.sit.estado === 'pago', key: e.x.key }))
      .concat(Object.values(cartoes).map(c => ({ dia: c.dia, n: 'Fatura ' + c.g.n.replace(/^Cart[aã]o\s*—\s*/i, ''), v: c.tot, pago: !c.aberto, key: 'fat-' + c.g.id })));
    return { pay, lista: lista.sort((a, b) => a.dia - b.dia) };
  }
  function calendarioHTML(ym) {
    const { pay, lista } = eventosDoMes(ym), y = +pay.slice(0, 4), m = +pay.slice(5), dias = new Date(y, m, 0).getDate(), ini = new Date(y, m - 1, 1).getDay();
    const hj = H.ym === pay ? H.dia : 0; let h = '';
    const diasSal = S.groups.filter(g => g.tipo === 'in').flatMap(g => g.lines).filter(l => !/extra|eventual/i.test(l.n)).flatMap(l => [ym, CF.prevYm(ym)].flatMap(c => CF.datasReceb(l, c, S.diaPgto))).filter(dt => dt.getFullYear() === y && dt.getMonth() === m - 1).map(dt => dt.getDate());
    for (let i = 0; i < ini; i++) h += '<div class="cd vazio"></div>';
    for (let d = 1; d <= dias; d++) {
      const evs = lista.filter(e => e.dia === d), sal = diasSal.includes(d);
      h += `<div class="cd ${d === hj ? 'hoje' : ''} ${evs.length ? 'tem' : ''}"><span class="dn">${d}</span>${sal ? '<span class="ce sal">Salário</span>' : ''}${evs.map(e => `<span class="ce ${e.pago ? 'pago' : (hj && d < hj) || H.ym > pay ? 'atr' : ''}" title="${esc(e.n)}: ${f(e.v)}">${e.pago ? '✓ ' : ''}${esc(e.n)}<b>${f0(e.v)}</b></span>`).join('')}</div>`;
    }
    return `<div class="cal" role="grid" aria-label="Vencimentos de ${nomeMes(pay)}">${['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => `<div class="cw">${d}</div>`).join('')}${h}</div>
      `;
  }
  function exportarICS(ym) {
    const { pay, lista } = eventosDoMes(ym), abertos = lista.filter(e => !e.pago);
    if (!abertos.length) return toast('Não há contas em aberto com dia de vencimento neste mês.');
    const evs = abertos.map(e => ({ uid: pay + '-' + e.key, data: pay + '-' + String(e.dia).padStart(2, '0'), titulo: 'Vence: ' + e.n + ' ' + f(e.v), desc: 'Controle Financeiro · contas de ' + ml(ym) }));
    baixar('vencimentos-' + pay + '.ics', CF.gerarICS(evs), 'text/calendar');
  }

  /* ---------- RELATÓRIO DO MÊS (imprimir / salvar PDF) ---------- */
  function rRelatorio() {
    const M = S.months; if (!M.includes(sel)) sel = M[0];
    const ym = sel, it = itensDoMes(ym), I = CF.indicadores(S, R, ym), pc = CF.porCategoria(S, R, ym), tot = pc.reduce((a, c) => a + c.v, 0);
    const prevOut = it.out.reduce((a, x) => a + x.sit.prev, 0), pagoOut = it.out.reduce((a, x) => a + x.sit.pago, 0);
    const prox = M.slice(M.indexOf(ym) + 1, M.indexOf(ym) + 4);
    $('#v-relatorio').innerHTML = `<div class="noprint row" style="justify-content:space-between;margin-bottom:14px"><div class="mp"><button class="ico" id="rl-p" aria-label="Mês anterior">◀</button><b>${ml(ym)}</b><button class="ico" id="rl-n" aria-label="Próximo mês">▶</button></div><div class="row"><a href="#painel" class="btn">Voltar</a><button class="pri big" id="rl-print">Imprimir / Salvar em PDF</button></div></div>
    <article class="rel">
      <header><h1>Relatório de ${nomeMes(ym)} de ${ym.slice(0, 4)}</h1><p>Controle Financeiro · ${esc(S.nomes.join(' & '))} · contas pagas com os salários de ${salariosDe(ym)} · gerado em ${new Date().toLocaleDateString('pt-BR')}</p></header>
      <section><h2>Resumo</h2><table class="rt"><tbody>
        <tr><th>Entradas</th><td>${f(R.ent[ym])}</td><th>Saídas (com adiantamentos)</th><td>${f(R.sai[ym])}</td></tr>
        <tr><th>Sobra do mês</th><td class="${cls(R.saldo[ym])}">${fs(R.saldo[ym])}</td><th>Guardado ao fim do mês</th><td>${f(R.acum[ym])}</td></tr>
        <tr><th>Contas: previsto</th><td>${f(prevOut)}</td><th>Contas: já pago</th><td>${f(pagoOut)}</td></tr>
        <tr><th>Patrimônio líquido</th><td>${f(I.patrimonio)}</td><th>Dívidas restantes</th><td>${f(I.dividas)}</td></tr></tbody></table></section>
      <section><h2>Saúde financeira</h2><ul class="rl">
        <li>Sobra antes dos adiantamentos: <b>${Math.round(I.poupanca * 100)}%</b> da renda (${semaforo(I.poupanca, 0.2, 0.1, true)[1]})</li>
        <li>Renda presa em parcelas: <b>${Math.round(I.comprometido * 100)}%</b> (${semaforo(I.comprometido, 0.15, 0.3, false)[1]})</li>
        <li>A reserva cobre <b>${I.mesesReserva.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} meses</b> de contas (${semaforo(I.mesesReserva, 6, 3, true)[1]})</li>
        <li>Caminho das dívidas: carro ${R.quit ? 'quitado em ' + ml(R.quit) : 'em aberto'} · consignado ${R.quitCons ? 'quitado em ' + ml(R.quitCons) : 'em aberto'} · ${R.fimNeg ? 'sem nenhuma dívida em ' + ml(R.fimNeg) : 'negativados ainda em aberto no período'}</li></ul></section>
      <section><h2>Para onde foi o dinheiro</h2><table class="rt cat"><thead><tr><th>Categoria</th><th></th><th>Valor</th><th>%</th></tr></thead><tbody>${pc.map(c => `<tr><td>${esc(c.n)}</td><td class="rb"><i style="width:${c.v / (pc[0] ? pc[0].v : 1) * 100}%"></i></td><td>${f(c.v)}</td><td>${Math.round(c.v / tot * 100)}%</td></tr>`).join('')}</tbody></table></section>
      <section><h2>Contas do mês</h2><table class="rt"><thead><tr><th>Conta</th><th>Grupo</th><th>Previsto</th><th>Pago</th><th>Situação</th></tr></thead><tbody>${it.out.map(x => `<tr><td>${esc(x.n)}${x.xn ? ' (' + x.xn + ')' : ''}</td><td>${esc(x.g.n)}</td><td>${f(x.sit.prev)}</td><td>${x.sit.pago ? f(x.sit.pago) : '—'}</td><td>${x.sit.estado === 'pago' ? '✓ pago' + (x.sit.pg.length && x.sit.pg[x.sit.pg.length - 1].d ? ' ' + CF.dataBR(x.sit.pg[x.sit.pg.length - 1].d) : '') : x.sit.estado === 'parcial' ? 'parcial' : 'em aberto'}</td></tr>`).join('')}</tbody></table></section>
      ${prox.length ? `<section><h2>Próximos meses</h2><table class="rt"><thead><tr><th>Mês</th><th>Entradas</th><th>Saídas</th><th>Sobra</th><th>Guardado</th></tr></thead><tbody>${prox.map(m => `<tr><td>${ml(m)}</td><td>${f(R.ent[m])}</td><td>${f(R.sai[m])}</td><td>${fs(R.saldo[m])}</td><td>${f(R.acum[m])}</td></tr>`).join('')}</tbody></table></section>` : ''}
    </article>`;
    const k = M.indexOf(ym);
    $('#rl-p').onclick = () => { if (k > 0) { sel = M[k - 1]; render(); } }; $('#rl-n').onclick = () => { if (k < M.length - 1) { sel = M[k + 1]; render(); } };
    $('#rl-print').onclick = () => window.print();
  }

  /* ---------- EXCEL (.xlsx) ---------- */
  function exportarXLSX() {
    const M = S.months, n = v => CF.fixo(v || 0), cab = ['Item', ...M.map(ml)];
    const meses = [cab];
    S.groups.forEach(g => { meses.push([{ v: g.n.toUpperCase(), b: true }, ...M.map(ym => ({ v: n(R.g[g.id + '|' + ym]), b: true }))]); g.lines.forEach(l => meses.push([l.n, ...M.map(ym => n(CF.valorEfetivo(S, R, l, ym)))])); });
    meses.push([]); [['Entradas', 'ent'], ['Saídas', 'sai'], ['Sobra do mês', 'saldo'], ['Guardado (acumulado)', 'acum']].forEach(([t, k]) => meses.push([{ v: t, b: true }, ...M.map(ym => ({ v: n(R[k][ym]), b: true }))]));
    meses.push(['Carro: falta quitar', ...M.map(ym => n(R.car[ym].B))]); meses.push(['Consignado: falta quitar', ...M.map(ym => n(R.cons[ym].B))]);
    const pag = [['Mês', 'Conta', 'Grupo', 'Categoria', 'Previsto', 'Pago', 'Data', 'Situação']];
    M.forEach(ym => { const it = itensDoMes(ym); [...it.ent, ...it.out].forEach(x => { const l = linha(x.key)[1]; pag.push([ml(ym), x.n, x.g.n, l && l.cat ? (S.cats.find(c => c.id === l.cat) || {}).n || '' : '', n(x.sit.prev), n(x.sit.pago), x.sit.pg.filter(p => p.d).map(p => CF.dataBR(p.d)).join(' '), x.sit.estado === 'pago' ? 'pago' : x.sit.estado === 'parcial' ? 'parcial' : 'em aberto']); }); });
    const div = [['Ordem', 'Instituição', 'Devido', 'À vista', 'Desconto', 'Previsão', 'Situação', 'Anotação']].concat(S.dividas.map((d, i) => [i + 1, d.n, n(d.devido), n(d.oferta), d.devido ? Math.round((1 - d.oferta / d.devido) * 100) + '%' : '', R.pagaEm[d.id] ? ml(R.pagaEm[d.id]) : '', d.st, d.obs]));
    const comp = [['Cartão', 'Compra', 'Data', 'Total', 'Parcelas', 'Parcela', '1ª fatura', 'Categoria']];
    S.groups.filter(g => g.cartao).forEach(g => g.lines.filter(l => l.pc).forEach(l => comp.push([g.n, l.n, l.pc.compra ? CF.dataBR(l.pc.compra) + '/' + l.pc.compra.slice(0, 4) : '', n(l.pc.total || l.pc.n * l.pc.valor), l.pc.n, n(l.pc.valor), ml(l.pc.ini), (S.cats.find(c => c.id === l.cat) || {}).n || ''])));
    const cats = [['Categoria', ...M.map(ml)]].concat(S.cats.map(c => [c.n, ...M.map(ym => { const x = CF.porCategoria(S, R, ym).find(y => y.id === c.id); return x ? x.v : 0; })]));
    const xl = CF.gerarXLSX([
      { nome: 'Meses', linhas: meses, larguras: [32, ...M.map(() => 13)], congelaColuna: true },
      { nome: 'Pagamentos', linhas: pag, larguras: [9, 30, 22, 18, 13, 13, 16, 11] },
      { nome: 'Categorias', linhas: cats, larguras: [22, ...M.map(() => 13)], congelaColuna: true },
      { nome: 'Dívidas', linhas: div, larguras: [7, 20, 13, 13, 10, 10, 12, 30] },
      { nome: 'Compras no cartão', linhas: comp, larguras: [22, 26, 12, 13, 9, 13, 10, 18] }]);
    baixar('controle-financeiro-' + CF.hojeISO() + '.xlsx', xl, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  }

  /* ---------- PIN / SENHA ---------- */
  const ICON_CADEADO = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
  let tBloq = 0;
  const minutosBloqueio = () => { const v = D.lsGet('cfcm:bloqueio'); return v === null ? 10 : +v; };
  function armarBloqueio() { clearTimeout(tBloq); const m = minutosBloqueio(); if (D.protegido() && S && m > 0) tBloq = setTimeout(bloquearAgora, m * 60000); }
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => document.addEventListener(ev, () => { if (S) armarBloqueio(); }, { passive: true }));
  function bloquearAgora() {
    if (!D.protegido()) return; clearTimeout(tBloq); $$('.ov').forEach(o => o.remove());
    D.bloquear(); S = null; R = null; $$('.view').forEach(v => { v.classList.remove('on'); v.innerHTML = ''; });
    telaBloqueio().then(async () => { await D.histCarregar(); const c = await D.carregar(); if (c) { S = CF.migrar(c.st); render(); armarBloqueio(); } });
  }
  function telaBloqueio() {
    return new Promise(resolve => {
      const pin = D.tipoSegredo() !== 'senha'; let erros = +(D.lsGet('cfcm:erros') || 0), espera = 0;
      const o = document.createElement('div'); o.id = 'cadeado'; o.className = 'cadeado'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-labelledby', 'cd-t');
      const tela = modo => {
        o.innerHTML = `<div class="cd-caixa"><img src="img/icone-192.png" alt=""><h1 id="cd-t">Controle Financeiro</h1>
          ${modo === 'cod' ? `<p>Digite o <b>código de recuperação</b> (o que foi anotado quando a proteção foi criada).</p><input type="text" id="cd-in" autocomplete="off" placeholder="XXXX-XXXX-XXXX-XXXX" aria-label="Código de recuperação">`
            : `<p>${ICON_CADEADO} Os dados estão protegidos. Digite ${pin ? 'o seu <b>PIN</b>' : 'a sua <b>senha</b>'}.</p><input type="password" id="cd-in" autocomplete="current-password" ${pin ? 'inputmode="numeric"' : ''} aria-label="${pin ? 'PIN' : 'Senha'}">`}
          <p class="cd-msg" id="cd-msg" role="alert"></p><button class="pri big" id="cd-ok">${modo === 'cod' ? 'Usar o código' : 'Entrar'}</button>
          <div class="cd-links">${modo === 'cod' ? '<button class="lnk" id="cd-volta">Voltar para o PIN</button>' : '<button class="lnk" id="cd-esq">Esqueci ' + (pin ? 'o PIN' : 'a senha') + '</button>'}<button class="lnk dang" id="cd-apaga">Apagar tudo deste aparelho</button></div></div>`;
        const inp = o.querySelector('#cd-in'), msg = o.querySelector('#cd-msg'), ok = o.querySelector('#cd-ok'); inp.focus();
        const tentar = async () => {
          if (Date.now() < espera) { msg.textContent = 'Muitas tentativas. Aguarde ' + Math.ceil((espera - Date.now()) / 1000) + ' segundos.'; return; }
          if (!inp.value.trim()) return; ok.disabled = true; msg.textContent = 'Abrindo…';
          try {
            if (modo === 'cod') await D.desbloquearComCodigo(inp.value); else await D.desbloquear(inp.value);
            D.lsSet('cfcm:erros', '0'); o.remove(); document.body.classList.remove('travado'); resolve(modo);
            if (modo === 'cod') setTimeout(() => { toast('Entrou com o código de recuperação. Crie um PIN novo agora.'); trocarSegredo(true); }, 400);
          } catch (e) {
            erros++; D.lsSet('cfcm:erros', String(erros)); ok.disabled = false; inp.value = ''; inp.focus();
            if (erros >= 5) { espera = Date.now() + 30000 * Math.min(10, erros - 4); msg.textContent = e.message + ' Aguarde ' + 30 * Math.min(10, erros - 4) + ' segundos para tentar de novo.'; } else msg.textContent = e.message + (erros >= 3 ? ' Se esqueceu, use "Esqueci".' : '');
          }
        };
        ok.onclick = tentar; inp.onkeydown = e => { if (e.key === 'Enter') tentar(); };
        if (o.querySelector('#cd-esq')) o.querySelector('#cd-esq').onclick = () => tela('cod');
        if (o.querySelector('#cd-volta')) o.querySelector('#cd-volta').onclick = () => tela('pin');
        o.querySelector('#cd-apaga').onclick = () => {
          o.innerHTML = `<div class="cd-caixa"><h1>Apagar tudo deste aparelho?</h1><p>Sem o ${pin ? 'PIN' : 'senha'} e sem o código de recuperação, os dados não podem ser abertos. Apagar deixa o app vazio para começar de novo.</p><p><b>Isso não tem volta.</b> Se você tiver um backup baixado, poderá restaurá-lo depois (com a senha dele).</p><p>Para confirmar, escreva <b>APAGAR</b>:</p><input type="text" id="cd-conf" aria-label="Escreva APAGAR para confirmar"><div class="row" style="justify-content:center;margin-top:14px"><button id="cd-nao">Cancelar</button><button class="pri dang-bg" id="cd-sim">Apagar tudo</button></div></div>`;
          o.querySelector('#cd-conf').focus(); o.querySelector('#cd-nao').onclick = () => tela('pin');
          o.querySelector('#cd-sim').onclick = async () => { if (o.querySelector('#cd-conf').value.trim().toUpperCase() !== 'APAGAR') return toast('Escreva APAGAR para confirmar.'); await D.apagarTudo(); D.lsSet('cfcm:zerado', '1'); location.reload(); };
        };
      };
      document.body.classList.add('travado'); document.body.appendChild(o); tela('pin');
    });
  }
  const validarSegredo = (v, tipo) => tipo === 'pin' ? (/^\d{4,8}$/.test(v) ? '' : 'O PIN deve ter de 4 a 8 números.') : (v.length >= 6 ? '' : 'A senha deve ter pelo menos 6 caracteres.');
  const formSegredo = (titulo) => `<fieldset class="opc"><legend class="small mute">Tipo</legend><label class="chk"><input type="radio" name="sg-t" value="pin" checked><span><b>PIN</b>: só números, de 4 a 8 (mais fácil no celular)</span></label><label class="chk"><input type="radio" name="sg-t" value="senha"><span><b>Senha</b>: letras e números, 6 ou mais (mais forte)</span></label></fieldset>
    <div class="form sg-form"><label>${titulo}<span class="sg-cx"><input type="password" id="sg-a" inputmode="numeric" autocomplete="new-password" aria-describedby="sg-ma"><span class="sg-ok" aria-hidden="true">✓</span></span><small class="sg-m" id="sg-ma" aria-live="polite">PIN: de 4 a 8 números.</small></label>
      <label>Repita para confirmar<span class="sg-cx"><input type="password" id="sg-b" inputmode="numeric" autocomplete="new-password" aria-describedby="sg-mb"><span class="sg-ok" aria-hidden="true">✓</span></span><small class="sg-m" id="sg-mb" aria-live="polite">Digite de novo, igualzinho.</small></label></div>
    <label class="chk small"><input type="checkbox" id="sg-ver"><span>Mostrar o que estou digitando</span></label>`;
  // confere na hora: verde quando está certo, vermelho com o motivo quando não
  function conferirSegredo(o, forcar) {
    const tipo = o.querySelector('input[name=sg-t]:checked').value, A = o.querySelector('#sg-a'), B = o.querySelector('#sg-b'), a = A.value, b = B.value;
    const ma = o.querySelector('#sg-ma'), mb = o.querySelector('#sg-mb'), ea = validarSegredo(a, tipo);
    const marca = (inp, m, estado, txt) => { const lb = inp.closest('label'); lb.classList.toggle('sg-bom', estado === 'ok'); lb.classList.toggle('sg-ruim', estado === 'erro'); m.textContent = txt; };
    const fA = forcar === true;
    if (!a && !fA) marca(A, ma, '', tipo === 'pin' ? 'PIN: de 4 a 8 números.' : 'Senha: 6 ou mais letras e números.');
    else if (ea) marca(A, ma, fA || (tipo === 'pin' && (/\D/.test(a) || a.length > 8)) || (forcar === 'b' && a) ? 'erro' : '', ea + (tipo === 'pin' && a && !/\D/.test(a) ? ` (${a.length} digitado${a.length > 1 ? 's' : ''})` : ''));
    else marca(A, ma, 'ok', tipo === 'pin' ? 'PIN válido.' : 'Senha válida.');
    if (!b && !forcar) marca(B, mb, '', 'Digite de novo, igualzinho.');
    else if (!b) marca(B, mb, 'erro', 'Repita aqui o mesmo ' + (tipo === 'pin' ? 'PIN.' : 'senha.'));
    else if (a === b && !ea) marca(B, mb, 'ok', 'Os dois são iguais. ✓');
    else if (a === b) marca(B, mb, '', 'Iguais, mas veja o aviso acima.');
    else if (a.startsWith(b) && !forcar) marca(B, mb, '', 'Continue digitando…');
    else marca(B, mb, 'erro', 'Não é igual ao de cima. Confira e digite de novo.');
    return ea || (a !== b ? 'Os dois não são iguais.' : '');
  }
  const ligarTipo = o => {
    o.querySelectorAll('input[name=sg-t]').forEach(r => r.onchange = () => { ['#sg-a', '#sg-b'].forEach(id => { const i = o.querySelector(id); if (r.checked) { if (r.value === 'pin') i.setAttribute('inputmode', 'numeric'); else i.removeAttribute('inputmode'); } }); conferirSegredo(o); });
    ['#sg-a', '#sg-b'].forEach(id => o.querySelector(id).addEventListener('input', () => conferirSegredo(o)));
    o.querySelector('#sg-b').addEventListener('blur', () => { if (o.querySelector('#sg-b').value) conferirSegredo(o, 'b'); });
    const v = o.querySelector('#sg-ver'); if (v) v.onchange = () => ['#sg-a', '#sg-b'].forEach(id => { o.querySelector(id).type = v.checked ? 'text' : 'password'; });
    setTimeout(() => { const a = o.querySelector('#sg-a'); if (a) a.focus(); }, 50);
  };
  function lerSegredo(o) { const tipo = o.querySelector('input[name=sg-t]:checked').value, a = o.querySelector('#sg-a').value, e = conferirSegredo(o, true); if (e) { const el = o.querySelector(validarSegredo(a, tipo) ? '#sg-a' : '#sg-b'); if (el) { el.focus(); el.select(); } return null; } return { tipo, a }; }
  function configurarProtecao() {
    if (D.soLeitura()) return toast('Esta janela está só para leitura.');
    modal('Proteger com PIN ou senha', `<p>Os dados passam a ficar <b>criptografados</b> neste aparelho: sem o PIN ou a senha, ninguém consegue ler, nem mexendo no navegador. O app também bloqueia sozinho depois de alguns minutos sem uso.</p>${formSegredo('PIN ou senha')}
      <p class="small mute">Em seguida aparece um <b>código de recuperação</b>. Anote: é a única forma de abrir os dados se esquecer o PIN.</p>`,
      [{ t: 'Cancelar' }, { t: 'Proteger', c: 'pri', fn: o => { const s = lerSegredo(o); if (!s) return false; (async () => { try { const cod = await D.ativarProtecao(S, s.a, s.tipo); S.diario.push({ em: Date.now(), t: 'Proteção com ' + (s.tipo === 'pin' ? 'PIN' : 'senha') + ' ligada' }); salvar(); render(); mostrarCodigo(cod); armarBloqueio(); } catch (e) { toast(e.message); } })(); } }], o => ligarTipo(o));
  }
  function mostrarCodigo(cod) {
    const o = modal('Anote o código de recuperação', `<p>Se um dia esquecer o PIN ou a senha, este código abre os dados. <b>Ele aparece só agora.</b> Anote no papel ou guarde num lugar seguro, longe do computador.</p>
      <p class="codigo" aria-label="Código de recuperação">${esc(cod)}</p><div class="row"><button id="cg-cp">Copiar</button><button id="cg-tx">Baixar em arquivo (.txt)</button></div>
      <label class="chk"><input type="checkbox" id="cg-ok"><span>Anotei o código num lugar seguro</span></label>`,
      [{ t: 'Pronto', c: 'pri', fn: o => { if (!o.querySelector('#cg-ok').checked) { toast('Marque que anotou o código.'); return false; } toast('Proteção ligada. O cadeado no topo bloqueia na hora.'); } }]);
    o.querySelector('#cg-cp').onclick = async () => { try { await navigator.clipboard.writeText(cod); toast('Código copiado'); } catch (e) { toast('Não consegui copiar; anote à mão.'); } };
    o.querySelector('#cg-tx').onclick = () => baixar('codigo-recuperacao-controle-financeiro.txt', 'Código de recuperação do Controle Financeiro\r\n\r\n' + cod + '\r\n\r\nGuarde em lugar seguro. Com ele é possível abrir os dados se esquecer o PIN/senha.\r\n', 'text/plain');
  }
  function trocarSegredo(obrigatorio) {
    modal(obrigatorio ? 'Crie um PIN ou senha novo' : 'Trocar PIN ou senha', formSegredo('Novo PIN ou senha'), [...(obrigatorio ? [] : [{ t: 'Cancelar' }]), { t: 'Salvar', c: 'pri', fn: o => { const s = lerSegredo(o); if (!s) return false; D.trocarSegredo(s.a, s.tipo).then(() => toast('PIN/senha trocado. O código de recuperação continua o mesmo.')).catch(e => toast(e.message)); } }], o => ligarTipo(o));
  }
  function removerProtecao() {
    modal('Remover a proteção?', `<p>Os dados voltam a ficar <b>sem criptografia</b> neste aparelho: qualquer pessoa que abrir o app neste computador verá tudo.</p><div class="form"><label>Para confirmar, digite o PIN/senha atual<input type="password" id="rp-a"></label></div>`,
      [{ t: 'Cancelar' }, { t: 'Remover proteção', c: 'dang', fn: o => { const v = o.querySelector('#rp-a').value; (async () => { try { await CF.cofre.abrir(JSON.parse(D.lsGet('cfcm:cofre')), v); await D.removerProtecao(S); clearTimeout(tBloq); render(); toast('Proteção removida.'); } catch (e) { toast(e.message); } })(); } }]);
  }

  /* ---------- ÍCONE NA ÁREA DE TRABALHO / TELA INICIAL ---------- */
  let pedidoInstalar = null;
  const veioInstalar = location.hash === '#instalar';   // veio do botão Abrir no Edge
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedidoInstalar = e; if (!S && wz && wz.passo === -1 && view === 'inicio') { rInicio(); return; } $$('.atalho:not(.cfg-at)').forEach(el => { el.outerHTML = htmlAtalho(el.dataset.curto === '1'); }); ligarAtalho(); });
  window.addEventListener('appinstalled', () => { pedidoInstalar = null; D.lsSet('cfcm:instalado', '1'); if (!S && wz && wz.passo === -1 && view === 'inicio') { wz.instalou = true; rInicio(); } toast('Pronto: o ícone do Controle Financeiro foi criado.'); $$('.atalho').forEach(el => el.remove()); });
  function htmlAtalho(curto, forcar) {
    const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = /Android/.test(ua), cel = ios || android;
    const jaApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone || D.lsGet('cfcm:instalado') === '1';
    if (jaApp && !(forcar && !matchMedia('(display-mode: standalone)').matches)) return '';
    const arquivo = location.protocol === 'file:';
    const edge = /Edg(A|iOS)?\//.test(ua), windows = /Windows/.test(ua);
    // passo a passo do Edge (igual às telas dele)
    const passosEdge = `<ol class="passo-l"><li>${pedidoInstalar && edge ? 'Clique em <b>📌 Criar o ícone agora</b> (acima)' : 'Na barra de endereço, à direita, clique no ícone <b>⊞+</b> ("Aplicativo disponível"). Se não aparecer: menu <b>⋯</b> → <b>Aplicativos</b> → <b>Instalar este site como um aplicativo</b>'}.</li><li>Na janela <b>"Instalar Controle Financeiro app"</b>, clique em <b>Instalar</b>.</li><li>Na janela <b>"Aplicativo instalado"</b>, em "Permitir que este aplicativo", marque <b>Criar atalho na área de trabalho</b> (pode deixar marcados "Fixar na barra de tarefas" e "Fixar em Iniciar").</li><li>Clique em <b>Permitir</b>. Pronto: o ícone aparece na área de trabalho.</li></ol>`;
    const depois = '<details class="small"><summary>Já instalei, mas o ícone não está na área de trabalho</summary><ol class="passo-l"><li>No Edge, digite na barra de endereço <b>edge://apps</b> e aperte Enter.</li><li>No <b>Controle Financeiro</b>, clique em <b>⋯</b> → <b>Criar atalho na área de trabalho</b>.</li></ol></details>';
    let corpo;
    if (arquivo) corpo = `<p>Para abrir sempre pelo ícone, sem procurar a pasta:</p><ol class="passo-l"><li>Abra a pasta do app (<b>Documentos → ControleFinanceiro</b>, onde está o index.html).</li><li>Dê dois cliques em <b>CRIAR ATALHO NA AREA DE TRABALHO</b>.</li><li>Se o Windows mostrar "O Windows protegeu o computador", clique em <b>Mais informações</b> e depois em <b>Executar assim mesmo</b>. É o próprio arquivo do app, que só cria o atalho.</li><li>Pronto: o ícone <b>Controle Financeiro</b> aparece na área de trabalho e abre no Edge, como um aplicativo.</li></ol>`;
    else if (ios) corpo = `<ol class="passo-l"><li>No Safari, toque no botão <b>Compartilhar</b> (o quadrado com a seta para cima ⬆️).</li><li>Role e toque em <b>Adicionar à Tela de Início</b>.</li><li>Toque em <b>Adicionar</b>. O ícone aparece junto com os outros aplicativos.</li></ol>`;
    else if (android) corpo = pedidoInstalar ? `<p>Crie um ícone na tela inicial do celular.</p><button class="pri" id="at-inst">📌 Criar o ícone agora</button>` : `<ol class="passo-l"><li>No Chrome, toque no menu <b>⋮</b> (três pontinhos, no canto de cima).</li><li>Toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</li><li>Confirme. O ícone aparece na tela inicial.</li></ol>`;
    else if (edge) corpo = `<p>O Edge transforma o controle num <b>aplicativo</b>, com ícone na área de trabalho e janela própria. São 4 cliques:</p>${guiaEdge(!!pedidoInstalar)}${depois}`;
    else corpo = `<p>Para criar o ícone, use o <b>Microsoft Edge</b>${windows ? ' (já vem no Windows)' : ''}: ele instala o controle como aplicativo e cria o atalho na área de trabalho em 3 cliques.</p>
      ${windows ? `<div class="row"><a class="btn pri" id="at-edge" href="microsoft-edge:${esc(location.href.split('#')[0])}#instalar">🌐 ${S ? 'Baixar backup e abrir no Edge' : 'Abrir no Edge'}</a></div>
      <p class="small">${S ? '<b>Importante:</b> cada navegador guarda os dados separados. O botão baixa um <b>backup</b> (vai para Downloads) e abre o controle no Edge; lá, na primeira tela, use <b>Restaurar de um backup</b> e escolha esse arquivo. Depois continue usando só pelo Edge.' : 'Se o navegador perguntar "Abrir Microsoft Edge?", clique em <b>Abrir</b>. Lá, siga os passos abaixo.'}</p>` : '<p class="small">Abra este mesmo endereço no Edge e siga os passos abaixo.</p>'}
      <details class="small"${S ? '' : ' open'}><summary>Passo a passo no Edge</summary>${passosEdge}</details>`;
    return `<details class="card sec atalho" data-curto="${curto ? 1 : 0}" ${curto ? '' : 'open'}><summary class="sf-s"><span class="sf-t"><b>📌 Ícone ${cel ? 'na tela inicial' : 'na área de trabalho'}</b><small>${curto ? 'ainda dá tempo: crie o atalho para abrir com um clique' : 'opcional, leva 1 minuto'}</small></span><i class="chev" aria-hidden="true"></i></summary>${corpo}</details>`;
  }
  function ligarAtalho() {
    if (S) $$('[id="at-edge"]').forEach(ed => ed.onclick = async ev => { ev.preventDefault(); const destino = ed.getAttribute('href'); setTimeout(() => { location.href = destino; }, 900); try { const u = URL.createObjectURL(new Blob([await D.conteudoArquivo(S)], { type: 'application/octet-stream' })), x = document.createElement('a'); x.href = u; x.download = 'controle-financeiro-backup-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(x); x.click(); x.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); D.lsSet('cf_backup', String(Date.now())); toast('Backup salvo em Downloads. Abrindo o Edge…'); } catch (e) { } }); $$('[id="at-inst"], .atalho [data-inst], .md [data-inst]').forEach(b => b.onclick = async () => { if (!pedidoInstalar) return; pedidoInstalar.prompt(); const r = await pedidoInstalar.userChoice.catch(() => null); if (r && r.outcome === 'accepted') D.lsSet('cfcm:instalado', '1'); pedidoInstalar = null; }); }
  CF.atalho = () => modal('Ícone na área de trabalho', (htmlAtalho(false, true) || '<p>O controle já está aberto como aplicativo. ✓</p>').replace('<details', '<div').replace('</details>', '</div>').replace(/<summary[\s\S]*?<\/summary>/, ''), [{ t: 'Fechar', c: 'pri' }], () => ligarAtalho());

  /* ---------- ASSISTENTE: começar do zero ---------- */
  const CONTAS_COMUNS = [['Aluguel', 'moradia'], ['Condomínio', 'moradia'], ['Luz', 'casa'], ['Água', 'casa'], ['Gás', 'casa'], ['Internet', 'casa'], ['Celular', 'casa'], ['Plano de saúde', 'saude'], ['Mercado', 'mercado'], ['Escola / faculdade', 'educacao'], ['Streaming (Netflix etc.)', 'assinaturas'], ['Transporte', 'carro']];
  let wz = null;
  const TIPOS_RENDA = [['sal', 'Salário', 'Salário'], ['apo', 'Aposentadoria', 'Aposentadoria'], ['pen', 'Pensão', 'Pensão'], ['app', 'Entregas e corridas por app (iFood, Uber, 99, Shopee, Mercado Livre, Amazon…)', 'Apps'], ['aut', 'Bicos e serviços por conta (diarista, conserto, venda…)', 'Bicos'], ['alu', 'Aluguel recebido', 'Aluguel recebido'], ['out', 'Outra renda', 'Renda']];
  // como recebe: uma vez, duas vezes (adiantamento + resto), toda semana, varia
  const MODOS_RENDA = [['mes', 'Uma vez por mês'], ['2x', 'Duas vezes por mês (adiantamento + o resto)'], ['semana', 'Toda semana (apps)'], ['varia', 'Varia / de vez em quando']];
  const modoPadrao = t => t === 'app' ? 'semana' : t === 'aut' ? 'varia' : 'mes';
  const nomeRenda = x => { const t = (TIPOS_RENDA.find(r => r[0] === x.t) || TIPOS_RENDA[0])[2]; return (t + ' ' + (x.p || '').trim()).trim(); };
  /* uma renda vira 1 linha (ou 2, quando recebe em duas vezes). x = {p, t, m, v, rt, rn, adD, adV, wd} */
  function linhasDeRenda(x, ini) {
    const num = t => { const r = CF.lerNumero(t); return r.ok ? r.valor : 0; }, rec = v => v ? { rec: { valor: CF.fixo(v), ini, cada: 1, fim: null } } : {}, nome = x.n || nomeRenda(x), v = num(x.v), m = x.m || 'mes';
    const base = { v: {}, d: null };
    if (m === 'semana') return [{ id: uid(), n: nome, ...base, ...rec(v * 52 / 12), receb: { tipo: 'semana', n: x.wd === undefined || x.wd === '' ? 5 : +x.wd } }];
    if (m === 'varia') return [{ id: uid(), n: nome, ...base, ...rec(v), receb: { tipo: 'varia', n: 1 } }];
    if (m === '2x') { const ad = Math.min(num(x.adV), v); return [{ id: uid(), n: nome + ' (adiantamento)', ...base, ...rec(ad), receb: { tipo: 'diaMesmo', n: Math.max(1, Math.min(31, parseInt(x.adD, 10) || 20)) } }, { id: uid(), n: nome, ...base, ...rec(v - ad), receb: { tipo: x.rt || 'util', n: parseInt(x.rn, 10) || 5 } }]; }
    return [{ id: uid(), n: nome, ...base, ...rec(v), receb: { tipo: x.rt || 'util', n: parseInt(x.rn, 10) || 5 } }];
  }
  /* campos de uma renda (mesmo formulário no assistente e no + Adicionar) */
  function camposRenda(x, i, pessoas, comPessoa) {
    const m = x.m || modoPadrao(x.t), d = (k, v) => `data-${k}="${i}"`;
    const valLab = m === 'semana' ? 'Quanto, em média, por semana (R$)' : m === '2x' ? 'Total líquido no mês (R$)' : m === 'varia' ? 'Média por mês (R$), se souber' : 'Valor líquido por mês (R$)';
    return `<div class="form wl">${comPessoa ? `<label><span>De quem <b class="neg" aria-hidden="true">*</b></span><input type="text" ${d('rp')} list="wz-pessoas" value="${esc(x.p || '')}" placeholder="${i ? 'nome (pode repetir)' : 'seu nome'}" required></label>` : ''}
      <label>O que é<select ${d('rtp')}>${TIPOS_RENDA.map(([k, t]) => `<option value="${k}" ${k === (x.t || 'sal') ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Como recebe<select ${d('rmo')}>${MODOS_RENDA.map(([k, t]) => `<option value="${k}" ${k === m ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>${valLab}<input type="text" class="in" ${d('rv')} inputmode="decimal" value="${esc(x.v || '')}"></label>
      ${m === '2x' ? `<label>Adiantamento: quanto vem (R$)<input type="text" class="in" ${d('rav')} inputmode="decimal" value="${esc(x.adV || '')}" placeholder="ex.: 40% = 1.400"></label><label>Adiantamento: dia do próprio mês<input type="text" class="in" ${d('rad')} inputmode="numeric" value="${esc(x.adD || 20)}"></label>` : ''}
      ${m === 'semana' ? `<label>Cai toda<select ${d('rwd')}>${SEM_OPC(x.wd === undefined || x.wd === '' ? 5 : x.wd)}</select></label>` : ''}
      ${(m === 'mes' || m === '2x') ? `<label>${m === '2x' ? 'O resto cai' : 'Quando cai'}<select ${d('rrt')}>${RECEB_OPC.slice(0, 4).map(([k, t]) => `<option value="${k}" ${k === (x.rt || 'util') ? 'selected' : ''}>${t}</option>`).join('')}</select></label>${x.rt === 'ultimo' ? '' : `<label>${x.rt === 'util' || !x.rt ? 'Qual dia útil' : 'Dia'}<input type="text" class="in" ${d('rrn')} inputmode="numeric" value="${esc(x.rn || 5)}"></label>`}` : ''}</div>
      ${m === 'semana' ? `<p class="small mute">O app soma as semanas do mês (média de 4,33 semanas). O que entrar de verdade a mais ou a menos você ajusta no mês, na tabela.</p>` : m === 'varia' ? `<p class="small mute">Sem data certa: o app não cobra "não recebido". Digite no mês o que entrou; se deixar a média, ela entra como previsão.</p>` : m === '2x' ? `<p class="small mute">Vira duas linhas: <b>${esc(nomeRenda(x))} (adiantamento)</b> e <b>${esc(nomeRenda(x))}</b>, cada uma no seu dia. Assim o app sabe o que já caiu.</p>` : ''}`;
  }
  // lê os campos de renda de volta para o objeto
  function lerCamposRenda(raiz, lista) {
    const q = (k, f) => raiz.querySelectorAll('[data-' + k + ']').forEach(e => f(lista[+e.getAttribute('data-' + k)], e));
    q('rp', (x, e) => x.p = e.value); q('rtp', (x, e) => { if ((x.t || 'sal') !== e.value) { x.t = e.value; x.m = modoPadrao(e.value); x._tm = 1; } }); q('rmo', (x, e) => { if (!x._tm) x.m = e.value; }); lista.forEach(x => delete x._tm); q('rv', (x, e) => x.v = e.value);
    q('rav', (x, e) => x.adV = e.value); q('rad', (x, e) => x.adD = e.value); q('rwd', (x, e) => x.wd = e.value); q('rrt', (x, e) => x.rt = e.value); q('rrn', (x, e) => x.rn = e.value);
  }
  const pessoasWz = () => [...new Set(wz.salarios.map(x => (x.p || '').trim()).filter(Boolean))];
  function novoWizard() { const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone, jaApp = app || D.lsGet('cfcm:instalado') === '1'; wz = { passo: S ? 0 : -1, nomes: [], salarios: [{ p: '', t: 'sal', v: '', rt: 'util', rn: 5, temVa: false, va: '' }], descFolha: false, contas: {}, extras: [], cartoes: [], temCarro: false, carro: { nome: '', saldo: '', parcela: '', n: '', taxa: '', valor: '', vender: false }, temCons: false, cons: { nome: '', saldo: '', parcela: '', n: '', taxa: '' }, emprest: [], dividas: [], reserva: '', pin: true }; }
  const DICA = t => `<small class="dica">${t}</small>`;
  // completa o que falta num empréstimo: juros, saldo ou nº de parcelas (devolve textos para mostrar)
  function completarEmprestimo(x) {
    const num = v => { const r = CF.lerNumero(v); return r.ok ? r.valor : 0; }, pmt = num(x.parcela), n = parseInt(x.n, 10) || 0; let taxa = num(x.taxa), saldo = num(x.saldo), info = '';
    if (pmt && n && saldo && !taxa) { const t = CF.taxaImplicita(saldo, pmt, n); if (t != null) { taxa = t; info = `Juros calculados: <b>${String(t.toFixed(2)).replace('.', ',')}% ao mês</b> (confira no contrato: "taxa de juros mensal").`; } }
    else if (pmt && n && taxa && !saldo) { saldo = CF.saldoPorParcelas(pmt, taxa, n); info = `Saldo calculado para quitar hoje: <b>${f(saldo)}</b> (o banco pode dar desconto; o valor exato está no app dele, em "quitação antecipada").`; }
    else if (pmt && saldo && taxa && n) { const t = CF.taxaImplicita(saldo, pmt, n); if (t != null && Math.abs(t - taxa) > 0.5) info = `Atenção: com esses números os juros dariam <b>${String(t.toFixed(2)).replace('.', ',')}% ao mês</b>, diferente dos ${String(taxa).replace('.', ',')}% informados. Confira o saldo e as parcelas.`; else info = '✓ Os números batem.'; }
    else if (pmt && saldo && !n && !taxa) info = 'Informe também <b>quantas parcelas faltam</b> ou os <b>juros ao mês</b>, para o app calcular certo quando a dívida acaba.';
    return { pmt, n, taxa, saldo, info };
  }
  function rInicio() {
    if (!wz) novoWizard();
    if (wz.passo === -1) return rBoasVindas();
    const P = ['Quem traz dinheiro', 'Cartões', 'Contas do mês', 'Dívidas', 'Reserva e pronto'], p = wz.passo; wz.nomes = pessoasWz(); const nomes = wz.nomes;
    const cartoesOk = wz.cartoes.filter(c => (c.b || '').trim()), ondeOpts = sel => `<option value="">Boleto / Pix / débito</option>${wz.cartoes.map((c, k) => (c.b || '').trim() ? `<option value="${k}" ${String(sel) === String(k) ? 'selected' : ''}>Cartão ${esc(c.b)}${c.d ? ' (' + esc(c.d) + ')' : ''}</option>` : '').join('')}<option value="novo">Cartão que ainda não cadastrei…</option>`;
    const passo = () => {
      if (p === 0) return `<div class="av ok" style="margin-bottom:14px"><b>Já usava o controle?</b> (por exemplo, depois de limpar o navegador ou trocar de computador) <label class="arquivo mini"><input type="file" data-receber accept=".json,.txt,application/json,text/plain"><span>📥 Receber de outro aparelho / restaurar backup</span></label></div>
        <h2>Quem traz dinheiro para casa?</h2><p>Comece pelo que <b>entra</b>: cada salário, aposentadoria ou renda, e <b>de quem</b> é. Os nomes daqui viram os nomes do controle (no título, nos cartões e nas receitas).</p>
        <div class="av"><b>Qual valor colocar?</b> O <b>líquido</b>: o bruto menos os descontos que <b>sempre</b> vêm no holerite (INSS, imposto, convênio odontológico…). <b>Não</b> tire o consignado nem os descontos que variam (convênio médico quando usa, faltas): eles entram como despesas, para o app acompanhar. Use "Calcular pelo bruto" se ajudar.</div>
        <datalist id="wz-pessoas">${nomes.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
        ${wz.salarios.map((x, i) => `<div class="card sec wz-sal">${i ? `<button class="lixo wz-x" data-wsx="${i}" aria-label="Tirar esta renda">${ICON.lixo}</button>` : ''}${camposRenda(x, i, nomes, true)}
          <p class="small mute wz-ln">Vai aparecer como <b data-wsln="${i}">${esc(nomeRenda(x) || '—')}</b></p>
          <label class="chk"><input type="checkbox" data-wsva="${i}" ${x.temVa ? 'checked' : ''}><span>Recebe <b>vale-alimentação / refeição (VA/VR)</b></span></label>${x.temVa ? `<div class="form wl"><label>Saldo atual do cartão do VA/VR (R$)<input type="text" class="in" data-wsvv="${i}" inputmode="decimal" value="${esc(x.va || '')}"></label></div><p class="small mute">O VA/VR não entra em Receitas nem em Despesas: o saldo vai para a aba <b>Mercado</b>, para conferir se a lista cabe no vale.</p>` : ''}
          <details class="calc-bruto"><summary>Calcular pelo bruto</summary><div class="form wl"><label>Bruto (R$)<input type="text" class="in" data-wsb="${i}" inputmode="decimal" placeholder="ex.: 4.000,00"></label><label>Descontos que sempre vêm (R$)<input type="text" class="in" data-wsdc="${i}" inputmode="decimal" placeholder="ex.: 380 + 25"></label><button data-wscalc="${i}">Usar o líquido</button></div>${DICA('Some os descontos fixos com +. Ex.: INSS 380 + odontológico 25.')}</details></div>`).join('')}
        <button class="lnk" id="wz-maissal">+ Outra pessoa ou outra renda (2º salário, aposentadoria, apps, bicos…)</button>
        ${DICA('Mesma pessoa com duas rendas? Repita o nome. 5º dia útil: pela CLT, o sábado conta como dia útil; domingos e feriados não. "Último dia do próprio mês": o salário de novembro cai em 30/11. Ganhos que variam (freela, venda, hora extra) entram depois, mês a mês, em "Receita extra/eventual".')}
        <label class="chk" style="margin-top:12px"><input type="checkbox" id="wz-dfolha" ${wz.descFolha ? 'checked' : ''}><span>Às vezes vem <b>desconto extra no holerite</b> (convênio médico quando usa, faltas, adiantamento). O app cria a linha <b>"Descontos em folha"</b>, sem valor, para preencher só quando acontecer.</span></label>`;
      if (p === 1) return `<h2>Cartões de crédito</h2><p>Cadastre cada cartão de cada pessoa. O fechamento e o vencimento estão no aplicativo do banco ou na fatura (às vezes mudam 1 dia; o app avisa nas compras perto do fechamento).</p>
        ${wz.cartoes.map((c, i) => `<div class="card sec"><div class="form wl"><label>Banco / loja<input type="text" data-wkb="${i}" value="${esc(c.b)}" placeholder="ex.: Nubank"></label><label>De quem<select data-wkd="${i}">${(nomes.length ? nomes : ['Eu']).map(n => `<option ${n === c.d ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label><label>Vence dia<input type="text" class="in" data-wkv="${i}" inputmode="numeric" value="${esc(c.v)}"></label><label>Fecha dia<input type="text" class="in" data-wkf="${i}" inputmode="numeric" value="${esc(c.f)}" placeholder="ver na fatura" ${c.f ? 'data-auto="0"' : ''}></label><label>Limite (R$)<input type="text" class="in" data-wkl="${i}" inputmode="decimal" value="${esc(c.l)}"></label><button class="lixo" data-wkx="${i}" aria-label="Tirar este cartão">${ICON.lixo}</button></div>
          <h4 style="margin:10px 0 4px">Compras parceladas que ainda estão sendo pagas neste cartão</h4>${(c.pc || []).map((x, j) => `<div class="form wl"><label>O quê<input type="text" data-wkpn="${i}|${j}" value="${esc(x.n)}" placeholder="${esc((exemplos(c.b).compra || 'Ex.: Tênis, presente').replace('Ex.', 'ex.'))}"></label><label>Valor da parcela (R$)<input type="text" class="in" data-wkpv="${i}|${j}" inputmode="decimal" value="${esc(x.v)}"></label><label>Parcelas que faltam<input type="text" class="in" data-wkpq="${i}|${j}" inputmode="numeric" value="${esc(x.q)}"></label><label>Categoria<select data-wkpc="${i}|${j}"><option value="">Automática (pelo nome)</option>${CF.CATS.filter(c => c[0] !== 'dividas').map(([id, n]) => `<option value="${id}" ${x.c === id ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label></div>`).join('')}<button class="lnk" data-wkpadd="${i}">+ Compra parcelada</button></div>`).join('') || '<p class="mute">Nenhum cartão ainda. Se não usam cartão, é só continuar.</p>'}
        <button class="pri" id="wz-cartao">+ Adicionar cartão</button>${DICA('Assinaturas e contas que vêm na fatura (streaming, celular) ficam no próximo passo: lá dá para dizer que são pagas no cartão.')}`;
      if (p === 2) return `<h2>Quais contas vocês pagam todo mês?</h2><p>Marque, coloque o valor aproximado e diga <b>onde paga</b>. Não precisa ser exato: depois o app compara com o que foi pago de verdade.</p>
        <details class="small wz-onde"><summary>Como escolher "onde paga"</summary><ul class="list">
          <li><span><b>Boleto / Pix / débito</b>: sai direto da conta. Tem dia de vencimento.</span></li>
          <li><span><b>Cartão</b> (celular, streaming, compras pela carteira do celular): a conta entra na <b>fatura</b> daquele cartão e é paga junto com ela. Ainda não cadastrou o cartão? Escolha <b>"Cartão que ainda não cadastrei…"</b> e dê só o nome: o fechamento e o vencimento podem ser preenchidos depois.</span></li>
          <li><span><b>VA / VR</b> (mercado, refeição): não entra na tabela. O saldo do cartão fica na aba <b>Mercado</b>, para conferir se a lista de compras cabe no vale.</span></li></ul></details>
        <ul class="list wz-contas">${CONTAS_COMUNS.map(([n], i) => { const c = wz.contas[n] || {}; return `<li><label class="chk"><input type="checkbox" data-wc="${i}" ${c.on ? 'checked' : ''}><span>${esc(n)}</span></label><input type="text" class="in" data-wcv="${i}" inputmode="decimal" placeholder="R$" value="${esc(c.v || '')}" aria-label="Valor de ${esc(n)}"><select data-wco="${i}" aria-label="Onde paga ${esc(n)}">${ondeOpts(c.o)}</select><input type="text" class="in" data-wcd="${i}" inputmode="numeric" placeholder="dia" value="${esc(c.d || '')}" aria-label="Dia de vencimento de ${esc(n)}" ${c.o !== undefined && c.o !== '' ? 'hidden' : ''}></li>`; }).join('')}
        ${wz.extras.map((c, i) => `<li><label class="chk"><input type="checkbox" checked disabled><span><input type="text" data-wxn="${i}" value="${esc(c.n)}" placeholder="Nome da conta" aria-label="Nome da conta"></span></label><input type="text" class="in" data-wxv="${i}" inputmode="decimal" placeholder="R$" value="${esc(c.v || '')}" aria-label="Valor"><select data-wxo="${i}" aria-label="Onde paga">${ondeOpts(c.o)}</select><input type="text" class="in" data-wxd="${i}" inputmode="numeric" placeholder="dia" value="${esc(c.d || '')}" aria-label="Dia de vencimento" ${c.o ? 'hidden' : ''}></li>`).join('')}</ul>
        <button class="lnk" id="wz-maisconta">+ Outra conta</button>${DICA('Valor que muda todo mês: deixe em branco e preencha mês a mês depois.')}`;
      if (p === 3) {
        const car = completarEmprestimo(wz.carro), co = completarEmprestimo(wz.cons);
        return `<h2>Dívidas e empréstimos</h2><p>Tudo opcional. Com isso o app monta a <b>fila de quitação</b>: a sobra de cada mês vai primeiro para a dívida de <b>maior juros</b>, depois para a seguinte, e por fim para as dívidas negativadas (a ordem pode ser mudada na aba Dívidas). Os dados estão no <b>contrato</b> ou no <b>app do banco</b>.</p>
        <label class="chk"><input type="checkbox" id="wz-tc" ${wz.temCarro ? 'checked' : ''}><span>Temos um <b>financiamento</b> (carro, moto, imóvel…)</span></label>
        ${wz.temCarro ? `<div class="card sec"><div class="form wl"><label>O que é<input type="text" data-wcar="nome" value="${esc(wz.carro.nome)}" placeholder="ex.: Carro, moto, apartamento"></label><label>Valor da parcela (R$)<input type="text" class="in" data-wcar="parcela" inputmode="decimal" value="${esc(wz.carro.parcela)}"></label><label>Parcelas que faltam<input type="text" class="in" data-wcar="n" inputmode="numeric" value="${esc(wz.carro.n)}" placeholder="ex.: 24"></label>
          <label>Juros ao mês (%)<input type="text" class="in" data-wcar="taxa" inputmode="decimal" value="${esc(wz.carro.taxa)}" placeholder="ex.: 1,5">${DICA('No contrato: "Taxa de juros mensal". Não sabe? Deixe em branco e informe o saldo: o app calcula.')}</label>
          <label>Saldo para quitar hoje (R$)<input type="text" class="in" data-wcar="saldo" inputmode="decimal" value="${esc(wz.carro.saldo)}">${DICA('No app do banco: "quitar" ou "liquidação antecipada". Não sabe? Deixe em branco e informe os juros.')}</label>
          <label>Quanto o bem vale hoje (R$)<input type="text" class="in" data-wcar="valor" inputmode="decimal" value="${esc(wz.carro.valor)}" placeholder="opcional">${DICA('Carro: tabela FIPE (fipe.org.br). Entra no patrimônio e no simulador "E se vender".')}</label></div>
          <p class="calc-info" data-ci="car" ${car.info ? '' : 'hidden'}>${car.info}</p></div>` : ''}
        <label class="chk"><input type="checkbox" id="wz-tco" ${wz.temCons ? 'checked' : ''}><span>Temos um <b>empréstimo consignado</b> (descontado direto no salário)</span></label>
        ${wz.temCons ? `<div class="card sec"><div class="form wl"><label>Banco<input type="text" data-wcon="nome" value="${esc(wz.cons.nome)}" placeholder="ex.: nome do banco"></label><label>Desconto por mês (R$)<input type="text" class="in" data-wcon="parcela" inputmode="decimal" value="${esc(wz.cons.parcela)}"></label><label>Parcelas que faltam<input type="text" class="in" data-wcon="n" inputmode="numeric" value="${esc(wz.cons.n)}"></label>
          <label>Juros ao mês (%)<input type="text" class="in" data-wcon="taxa" inputmode="decimal" value="${esc(wz.cons.taxa)}" placeholder="ex.: 2,5">${DICA('No contrato: "Taxa de juros ... % ao mês".')}</label><label>Saldo para quitar hoje (R$)<input type="text" class="in" data-wcon="saldo" inputmode="decimal" value="${esc(wz.cons.saldo)}"></label></div>
          <p class="calc-info" data-ci="cons" ${co.info ? '' : 'hidden'}>${co.info}</p>${DICA('O consignado <b>não</b> deve ser tirado do salário no passo Renda: ele entra aqui, como despesa.')}</div>` : ''}
        <h3 style="margin-top:16px">Outros empréstimos e parcelamentos</h3><p class="small">Outro financiamento, empréstimo pessoal, cartão parcelado, cheque especial, carnê, acordo parcelado… quantos tiverem. Com os <b>juros</b>, o app põe na fila da sobra (o de maior juros primeiro); sem juros, entram só as parcelas até acabar. Dá para mudar tudo depois na aba <b>Dívidas</b>.</p>
        ${wz.emprest.map((x, i) => `<div class="form wl"><label>Tipo<select data-wet="${i}">${Object.entries(CF.TIPOS_EMP).filter(([k]) => k !== 'cons' || wz.temCons).map(([k, t]) => `<option value="${k}" ${k === (x.t || 'pes') ? 'selected' : ''}>${t}</option>`).join('')}</select></label><label>O quê<input type="text" data-wen="${i}" value="${esc(x.n)}" placeholder="ex.: Empréstimo pessoal"></label><label>Juros ao mês (%)<input type="text" class="in" data-wej="${i}" inputmode="decimal" value="${esc(x.j || '')}" placeholder="0 = sem juros">${DICA('No contrato. Cartão e cheque especial costumam passar de 8%.')}</label><label>Valor da parcela (R$)<input type="text" class="in" data-wev="${i}" inputmode="decimal" value="${esc(x.v)}"></label><label>Parcelas que faltam<input type="text" class="in" data-weq="${i}" inputmode="numeric" value="${esc(x.q)}"></label><label>Dia de vencimento<input type="text" class="in" data-wed="${i}" inputmode="numeric" value="${esc(x.d || '')}"></label></div>`).join('')}<button class="lnk" id="wz-emp">+ Empréstimo ou parcelamento</button>
        <h3 style="margin-top:16px">Dívidas negativadas (nome sujo, acordos)</h3><p class="small">Dívidas atrasadas que vocês querem quitar com desconto. "Proposta à vista" = o valor que a empresa aceita para quitar (veja no Serasa Limpa Nome ou no app da empresa).</p>
        ${wz.dividas.map((d, i) => `<div class="form wl"><label>Onde<input type="text" data-wdn="${i}" value="${esc(d.n)}" placeholder="ex.: Banco X"></label><label>Valor devido (R$)<input type="text" class="in" data-wdv="${i}" inputmode="decimal" value="${esc(d.v)}"></label><label>Proposta à vista (R$)<input type="text" class="in" data-wdo="${i}" inputmode="decimal" value="${esc(d.o)}"></label></div>`).join('')}<button class="lnk" id="wz-div">+ Dívida negativada</button>`;
      }
      const num = x => { const r = CF.lerNumero(x); return r.ok ? r.valor : 0; };
      const contasMes = Object.entries(wz.contas).filter(([, c]) => c.on).reduce((a, [, c]) => a + num(c.v), 0) + wz.extras.reduce((a, c) => a + num(c.v), 0) + (wz.temCarro ? num(wz.carro.parcela) : 0) + (wz.temCons ? num(wz.cons.parcela) : 0) + wz.emprest.reduce((a, x) => a + num(x.v), 0) + wz.cartoes.reduce((a, c) => a + (c.pc || []).reduce((b, x) => b + num(x.v), 0), 0);
      const sug = k => Math.round(contasMes * k / 100) * 100;
      return `<h2>Reserva de emergência</h2><p>É um dinheiro guardado <b>só para imprevistos</b> (perder o emprego, doença, conserto urgente), para não precisar fazer dívida. O costume é guardar o suficiente para pagar <b>de 3 a 6 meses das contas</b> da casa.</p>
        ${contasMes ? `<p>Pelo que vocês informaram, as contas somam cerca de <b>${f0(contasMes)} por mês</b>. Escolha uma meta:</p><div class="row"><button data-wres="${sug(3)}">3 meses: ${f0(sug(3))}</button><button data-wres="${sug(6)}">6 meses: ${f0(sug(6))}</button></div>` : '<p class="small mute">Ainda não há contas informadas para sugerir um valor; dá para definir depois na aba Metas.</p>'}
        <div class="form" style="margin-top:10px"><label>Meta da reserva (R$)<input type="text" class="in" id="wz-res" inputmode="decimal" value="${esc(wz.reserva)}" placeholder="ex.: ${contasMes ? NUM.format(sug(3)) : '10.000,00'}"></label></div>${DICA('Pode deixar em branco e decidir depois. Na aba Dívidas dá para escolher juntar a reserva antes ou depois de adiantar as dívidas.')}
        ${(() => { const sg = viradaSugerida(recebsDoAssistente(wz.salarios)), vd = +wz.virada || sg.dia, at = CF.hoje(vd).ativa; return `<h2 style="margin-top:18px">Quando o seu mês começa</h2><p>O mês do controle não precisa seguir o calendário: ele <b>vira</b> num dia, para cada conta ficar no mesmo mês do salário que paga por ela.</p>
        <div class="form"><label>O mês vira no<select id="wz-vir">${opcoesDia(vd)}</select></label></div>
        <p class="av" id="wz-vir-ex" style="margin:10px 0">Com isso, ${exemploVirada(vd, at)}.</p>
        <p class="small">💡 Sugerido: <b>dia ${sg.dia}</b>, porque ${sg.porque}. Dá para mudar depois em ⚙️ Configurações.</p>
        <h2 style="margin-top:18px">Tudo pronto!</h2><p>O controle de <b>${esc(nomes.join(' & ') || 'vocês')}</b> vai começar em <b>${ml(at)}</b>, com 12 meses à frente.</p>`; })()}
        <ul class="list"><li>${wz.salarios.filter(x => x.v).length} renda(s) por mês${wz.salarios.some(x => x.temVa && x.va) ? ' (saldo do VA/VR na aba Mercado)' : ''}</li><li>${Object.values(wz.contas).filter(c => c.on).length + wz.extras.filter(c => c.n).length} conta(s) do mês</li><li>${cartoesOk.length} cartão(ões), ${wz.cartoes.reduce((a, c) => a + (c.pc || []).filter(x => x.n).length, 0)} compra(s) parcelada(s)</li><li>${(wz.temCarro ? 1 : 0) + (wz.temCons ? 1 : 0) + wz.emprest.filter(x => x.n).length + wz.dividas.length} dívida(s) e empréstimo(s)</li></ul>
        <label class="chk"><input type="checkbox" id="wz-pin" ${wz.pin !== false ? 'checked' : ''}><span><b>Proteger com PIN ou senha</b> (recomendado): os dados ficam criptografados e ninguém que use este aparelho consegue ver.</span></label>
        ${htmlAtalho(true)}
        <p class="small mute">Depois, leia o <b>Manual</b> (botão amarelo no topo). Ele explica cada tela.</p>`;
    };
    $('#v-inicio').innerHTML = `<div class="hero"><div style="flex:1"><span class="tag">Começar do zero</span><h1 style="margin-top:10px">Vamos montar o seu controle</h1><p style="margin:6px 0 0">São 5 passos curtos. Tudo pode ser mudado depois.</p></div></div>
      <ol class="wz-passos">${P.map((t, i) => `<li class="${i < p ? 'feito' : i === p ? 'atual' : ''}" ${i === p ? 'aria-current="step"' : ''}><span>${i + 1}</span>${t}</li>`).join('')}</ol>
      <section class="card sec wz">${passo()}<div class="row wz-nav">${p ? '<button id="wz-v">◀ Voltar</button>' : (S ? '<a class="btn" href="#mes">Cancelar</a>' : '<button id="wz-v0">◀ Início</button>')}<span style="flex:1"></span>${p < 4 ? '<button class="pri big" id="wz-p">Continuar ▶</button>' : '<button class="pri big" id="wz-fim">Criar meu controle</button>'}</div></section>`;
    lerAssistente = () => { try { ler(); } catch (e) { } };
    const ler = () => {
      lerCamposRenda($('#v-inicio'), wz.salarios);
      $$('[data-wsva]').forEach(e => wz.salarios[+e.dataset.wsva].temVa = e.checked); $$('[data-wsvv]').forEach(e => wz.salarios[+e.dataset.wsvv].va = e.value);
      wz.nomes = pessoasWz();

      if ($('#wz-dfolha')) wz.descFolha = $('#wz-dfolha').checked;
      $$('[data-wc]').forEach(e => { const n = CONTAS_COMUNS[+e.dataset.wc][0]; wz.contas[n] = Object.assign(wz.contas[n] || {}, { on: e.checked }); });
      $$('[data-wcv]').forEach(e => { const n = CONTAS_COMUNS[+e.dataset.wcv][0]; wz.contas[n] = Object.assign(wz.contas[n] || {}, { v: e.value }); if (e.value.trim()) wz.contas[n].on = true; });
      $$('[data-wcd]').forEach(e => { const n = CONTAS_COMUNS[+e.dataset.wcd][0]; wz.contas[n] = Object.assign(wz.contas[n] || {}, { d: e.value }); });
      $$('[data-wco]').forEach(e => { const n = CONTAS_COMUNS[+e.dataset.wco][0]; wz.contas[n] = Object.assign(wz.contas[n] || {}, { o: e.value }); });
      [['wxn', 'n'], ['wxv', 'v'], ['wxd', 'd'], ['wxo', 'o']].forEach(([a, k]) => $$('[data-' + a + ']').forEach(e => wz.extras[+e.dataset[a]][k] = e.value));
      [['wkb', 'b'], ['wkd', 'd'], ['wkf', 'f'], ['wkv', 'v'], ['wkl', 'l']].forEach(([a, k]) => $$('[data-' + a + ']').forEach(e => wz.cartoes[+e.dataset[a]][k] = e.value));
      [['wkpn', 'n'], ['wkpv', 'v'], ['wkpq', 'q'], ['wkpc', 'c']].forEach(([a, k]) => $$('[data-' + a + ']').forEach(e => { const [i, j] = e.dataset[a].split('|').map(Number); wz.cartoes[i].pc[j][k] = e.value; }));
      if ($('#wz-tc')) wz.temCarro = $('#wz-tc').checked; if ($('#wz-tco')) wz.temCons = $('#wz-tco').checked;
      $$('[data-wcar]').forEach(e => wz.carro[e.dataset.wcar] = e.value); $$('[data-wcon]').forEach(e => wz.cons[e.dataset.wcon] = e.value);
      [['wen', 'n'], ['wev', 'v'], ['weq', 'q'], ['wed', 'd'], ['wet', 't'], ['wej', 'j']].forEach(([a, k]) => $$('[data-' + a + ']').forEach(e => wz.emprest[+e.dataset[a]][k] = e.value));
      [['wdn', 'n'], ['wdv', 'v'], ['wdo', 'o']].forEach(([a, k]) => $$('[data-' + a + ']').forEach(e => wz.dividas[+e.dataset[a]][k] = e.value));
      if ($('#wz-res')) wz.reserva = $('#wz-res').value; if ($('#wz-pin')) wz.pin = $('#wz-pin').checked; if ($('#wz-vir')) wz.virada = +$('#wz-vir').value;
    };
    const re = () => { ler(); render(); };
    const ir = n => { ler(); wz.passo = n; render(); window.scrollTo(0, 0); };
    if ($('#wz-v')) $('#wz-v').onclick = () => ir(p - 1);
    if ($('#wz-v0')) $('#wz-v0').onclick = () => ir(-1);
    if ($('#wz-p')) $('#wz-p').onclick = () => { ler(); if (p === 0) { const semNome = wz.salarios.findIndex(x => !(x.p || '').trim() && (x.v || x.temVa || wz.salarios.length === 1)); if (semNome >= 0 || !pessoasWz().length) { toast('Diga de quem é cada renda (o nome da pessoa).'); const el = $('[data-rp="' + Math.max(0, semNome) + '"]'); if (el) { el.focus(); el.classList.add('erro-in'); } return; } wz.salarios = wz.salarios.filter(x => (x.p || '').trim()); wz.cartoes.forEach(c => { if (!pessoasWz().includes(c.d)) c.d = pessoasWz()[0]; }); } ir(p + 1); };
    if ($('#wz-maissal')) $('#wz-maissal').onclick = () => { ler(); wz.salarios.push({ p: '', t: 'sal', v: '', rt: 'util', rn: 5, temVa: false, va: '' }); render(); setTimeout(() => { const el = $('[data-rp="' + (wz.salarios.length - 1) + '"]'); if (el) el.focus(); }, 30); };
    $$('[data-wsva]').forEach(e => e.onchange = re); $$('#v-inicio [data-rtp], #v-inicio [data-rmo], #v-inicio [data-rrt]').forEach(e => e.onchange = re);
    $$('#v-inicio [data-rp]').forEach(e => e.oninput = () => { e.classList.remove('erro-in'); const i = +e.getAttribute('data-rp'); wz.salarios[i].p = e.value; const b = $('[data-wsln="' + i + '"]'); if (b) b.textContent = nomeRenda(wz.salarios[i]) || '—'; });
    $$('[data-wsx]').forEach(b => b.onclick = () => { ler(); wz.salarios.splice(+b.dataset.wsx, 1); render(); });

    $$('[data-wscalc]').forEach(b => b.onclick = () => { const i = b.dataset.wscalc, br = CF.lerNumero($('[data-wsb="' + i + '"]').value), dc = CF.lerNumero($('[data-wsdc="' + i + '"]').value || '0'); if (!br.ok || !br.valor || !dc.ok) return toast('Informe o bruto e os descontos.'); ler(); wz.salarios[+i].v = NUM.format(CF.fixo(br.valor - dc.valor)); render(); toast('Líquido: ' + f(br.valor - dc.valor)); });
    if ($('#wz-cartao')) $('#wz-cartao').onclick = () => { ler(); wz.cartoes.push({ b: '', d: nomes[0] || '', f: '', v: '', l: '', pc: [] }); render(); };
    $$('[data-wkx]').forEach(b => b.onclick = () => { ler(); wz.cartoes.splice(+b.dataset.wkx, 1); render(); });
    $$('[data-wkv]').forEach(v => { const f_ = $('[data-wkf="' + v.dataset.wkv + '"]'); if (f_) sugerirFech(v, f_, $('[data-wkb="' + v.dataset.wkv + '"]')); });
    $$('[data-wkpadd]').forEach(b => b.onclick = () => { ler(); const c = wz.cartoes[+b.dataset.wkpadd]; (c.pc = c.pc || []).push({ n: '', v: '', q: '' }); render(); });
    $$('[data-wco],[data-wxo]').forEach(e => e.onchange = () => {
      if (e.value !== 'novo') return re();
      ler(); const qual = e.dataset.wco !== undefined ? { t: 'c', k: CONTAS_COMUNS[+e.dataset.wco][0] } : { t: 'x', k: +e.dataset.wxo };
      const pes = pessoasWz();
      modal('Cartão ainda não cadastrado', `<p>Só o nome do cartão e de quem é. Fechamento, vencimento e limite podem ser preenchidos depois (na aba <b>Cartões</b> ou voltando ao passo 2).</p><div class="form"><label>Banco / loja<input type="text" id="nc-b" placeholder="ex.: Nubank"></label><label>De quem<select id="nc-d">${pes.map(n => `<option>${esc(n)}</option>`).join('')}</select></label></div>`,
        [{ t: 'Cancelar' }, { t: 'Criar cartão', c: 'pri', fn: o => { const b = o.querySelector('#nc-b').value.trim(); if (!b) { toast('Digite o nome do cartão.'); return false; } const dn = o.querySelector('#nc-d').value, ja = wz.cartoes.findIndex(c => mesmoNome(c.b, b) && (c.d || '') === (dn || '')); if (ja < 0) wz.cartoes.push({ b, d: dn, f: '', v: '', l: '', pc: [] });  const k = String(ja >= 0 ? ja : wz.cartoes.length - 1); if (qual.t === 'c') wz.contas[qual.k] = Object.assign(wz.contas[qual.k] || {}, { o: k, on: true }); else wz.extras[qual.k].o = k; render(); toast(ja < 0 ? 'Cartão ' + b + ' criado.' : 'O cartão ' + wz.cartoes[ja].b + ' já estava cadastrado: usei o mesmo.'); } }],
        o => { o.querySelector('#nc-b').focus(); });
      // se cancelar, volta para o que estava
      if (qual.t === 'c') { if ((wz.contas[qual.k] || {}).o === 'novo') wz.contas[qual.k].o = ''; } else if (wz.extras[qual.k].o === 'novo') wz.extras[qual.k].o = '';
      e.value = qual.t === 'c' ? ((wz.contas[qual.k] || {}).o || '') : (wz.extras[qual.k].o || '');
    });
    if ($('#wz-maisconta')) $('#wz-maisconta').onclick = () => { ler(); wz.extras.push({ n: '', v: '', d: '', o: '' }); render(); };
    if ($('#wz-emp')) $('#wz-emp').onclick = () => { ler(); wz.emprest.push({ n: '', v: '', q: '', d: '', t: 'pes', j: '' }); render(); };
    if ($('#wz-div')) $('#wz-div').onclick = () => { ler(); wz.dividas.push({ n: '', v: '', o: '' }); render(); };
    ['#wz-tc', '#wz-tco'].forEach(id => { if ($(id)) $(id).onchange = re; });
    $$('[data-wcar],[data-wcon]').forEach(e => e.onchange = () => { ler(); [['car', wz.carro], ['cons', wz.cons]].forEach(([k, x]) => { const el = $('[data-ci="' + k + '"]'); if (el) { const r = completarEmprestimo(x); el.innerHTML = r.info; el.hidden = !r.info; } }); });
    $$('[data-wres]').forEach(b => b.onclick = () => { ler(); wz.reserva = NUM.format(+b.dataset.wres); render(); });
    if ($('#wz-vir')) $('#wz-vir').onchange = () => { ler(); render(); };
    if ($('#wz-fim')) $('#wz-fim').onclick = async () => { ler(); const st = montarDoZero(wz); if (S) { await D.copia(S, 'antes de começar um controle novo'); D.antesDeMudar(S); } S = CF.migrar(st); const querPin = wz.pin !== false && !D.protegido(); wz = null; await salvar(); faixa(); location.hash = 'mes'; render(); iniciarExtras(); toast('Controle criado. Bem-vindos!'); if (querPin) setTimeout(configurarProtecao, 300); };
    ligarAtalho();
    ligarReceber($('#v-inicio'));
    if (!p && !ehCelular() && $('[data-rp="0"]') && !$('[data-rp="0"]').value) $('[data-rp="0"]').focus({ preventScroll: true });
  }
  /* passo a passo ilustrado do Edge (prints reais das janelas, com os cliques marcados) */
  function guiaEdge(comBotao) {
    return `<div class="ge">${comBotao ? '<button class="pri big bv-inst" data-inst>📌 Instalar e criar o ícone</button><p class="small">Esse botão já abre a janela do passo 2. Depois é só seguir:</p>' : ''}
      <div class="ge-p"><div class="ge-t"><h4><span class="ge-n">1</span><span class="ge-n">2</span> Instalar</h4><p>Na barra de endereço, bem à direita, clique no ícone <img src="img/edge-icone.png" class="ge-ic" alt="ícone Aplicativo disponível"> (<b>"Aplicativo disponível"</b>). Na janela <b>"Instalar Controle Financeiro app"</b>, clique em <b>Instalar</b>.</p><p class="small mute">Não achou o ícone? Menu <b>⋯</b> (canto de cima) → <b>Aplicativos</b> → <b>Instalar este site como um aplicativo</b>.</p></div><img class="ge-img" src="img/edge-instalar.png" alt="Janela do Edge: Instalar Controle Financeiro app, com o botão Instalar"></div>
      <div class="ge-p"><div class="ge-t"><h4><span class="ge-n">3</span><span class="ge-n">4</span> Criar o atalho</h4><p>Na janela <b>"Aplicativo instalado"</b>, marque <b>Criar atalho na área de trabalho</b> e clique em <b>Permitir</b>.</p><p class="small mute">Pronto: o ícone aparece na área de trabalho, e o controle abre numa janela própria.</p></div><img class="ge-img" src="img/edge-permitir.png" alt="Janela do Edge: Aplicativo instalado, com Criar atalho na área de trabalho e Permitir"></div>
      <details class="ge-ja"><summary>O ícone <img src="img/edge-icone.png" class="ge-ic" alt=""> não aparece na barra de endereço?</summary><p>Então o Controle Financeiro <b>já está instalado</b> neste Edge (ele só oferece instalar uma vez). Para criar só o atalho:</p><ol class="passo-l"><li>Digite <b>edge://apps</b> na barra de endereço e aperte <b>Enter</b>.</li><li>No <b>Controle Financeiro</b>, clique em <b>⋯</b> → <b>Criar atalho na área de trabalho</b>.</li></ol><p class="small">Ele também está no <b>menu Iniciar</b>: procure "Controle Financeiro".</p></details></div>`;
  }
  /* tela 0: boas-vindas + ícone na área de trabalho (a pessoa decide se quer) */
  function rBoasVindas() {
    const ua = navigator.userAgent, edge = /Edg(A|iOS)?\//.test(ua), windows = /Windows/.test(ua), ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = /Android/.test(ua), cel = ios || android, arquivo = location.protocol === 'file:';
    const onde = cel ? 'na tela inicial do celular' : 'na área de trabalho';
    let icone;
    const comoApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    if (comoApp || (D.lsGet('cfcm:instalado') === '1' && !veioInstalar && !(cel && !edge))) icone = `<p class="av ok">✓ O controle já está ${comoApp ? 'aberto como aplicativo' : 'instalado neste aparelho'}.</p>`;
    else if (wz.instalou) icone = `<p class="av ok">✓ <b>Ícone criado!</b> Da próxima vez, abra o controle pelo ícone ${onde}. Pode continuar aqui mesmo.</p>`;
    else if (edge && !cel) icone = `<p>O controle vira um <b>aplicativo</b>: ícone na área de trabalho, janela própria, sem procurar endereço. São 4 cliques:</p>${guiaEdge(!!pedidoInstalar)}`;
    else if (cel && !edge) {
      // celular fora do Edge: abrir no Edge (ou baixar o Edge) — e só depois receber os dados, porque cada navegador guarda os seus
      const alvo = location.href.split('#')[0];
      const link = android ? `intent://${location.host}${location.pathname}#Intent;scheme=${location.protocol.replace(':', '')};package=com.microsoft.emmx;S.browser_fallback_url=${encodeURIComponent('https://play.google.com/store/apps/details?id=com.microsoft.emmx')};end` : 'microsoft-edge-' + alvo;
      const loja = android ? 'https://play.google.com/store/apps/details?id=com.microsoft.emmx' : 'https://apps.apple.com/br/app/microsoft-edge/id1288723196';
      icone = `<p>Use o controle no <b>Microsoft Edge</b>, como no computador. Se o Edge ainda não estiver no celular, o botão leva para a <b>${android ? 'Play Store' : 'App Store'}</b> para instalar (é grátis).</p>
        <div class="row"><a class="btn pri big" href="${esc(link)}">🌐 Abrir no Edge</a><a class="btn" href="${loja}" target="_blank" rel="noopener">⬇️ Baixar o Edge</a></div>
        <p class="small"><b>Importante:</b> cada navegador guarda os dados separados. Abra no Edge <b>antes</b> de receber os dados do computador. Se o Edge acabou de ser instalado, abra-o e digite (ou cole) este endereço: <b>${esc(alvo)}</b></p>
        <details class="small"><summary>Depois, no Edge: criar o ícone na tela</summary><ol class="passo-l"><li>Toque no menu <b>⋯</b> (embaixo, no meio).</li><li>Toque em <b>Adicionar ao telefone</b> (ou <b>Adicionar à tela inicial</b>) → <b>Instalar</b>/<b>Adicionar</b>.</li></ol></details>`;
    }
    else if (cel && edge) icone = `${pedidoInstalar ? '<button class="pri big bv-inst" data-inst>📌 Instalar e criar o ícone</button>' : ''}<ol class="passo-l"><li>Toque no menu <b>⋯</b> (embaixo, no meio).</li><li>Toque em <b>Adicionar ao telefone</b> (ou <b>Adicionar à tela inicial</b>) → <b>Instalar</b>/<b>Adicionar</b>.</li><li>O ícone <b>Controle Financeiro</b> aparece na tela do celular.</li></ol>`;
    else if (pedidoInstalar) icone = `<p>Com um clique, o controle vira um <b>aplicativo</b>: ícone ${onde}, janela própria, sem procurar endereço.</p>
      <button class="pri big bv-inst" id="bv-inst">📌 Instalar e criar o ícone</button>
      ${cel ? '' : `<ol class="passo-l small bv-p"><li>Na janela <b>"Instalar Controle Financeiro app"</b>, clique em <b>Instalar</b>.</li><li>Na janela <b>"Aplicativo instalado"</b>, marque <b>Criar atalho na área de trabalho</b> e clique em <b>Permitir</b>.</li></ol>`}`;
    else if (arquivo) icone = `<p>Feche esta janela, abra a pasta do app (<b>Documentos → ControleFinanceiro</b>) e dê dois cliques em <b>CRIAR ATALHO NA AREA DE TRABALHO</b>. Se o Windows avisar "O Windows protegeu o computador": <b>Mais informações</b> → <b>Executar assim mesmo</b>. O ícone abre o controle no Edge, como aplicativo.</p>`;
    else if (ios) icone = `<ol class="passo-l"><li>No Safari, toque em <b>Compartilhar</b> (quadrado com seta ⬆️).</li><li>Toque em <b>Adicionar à Tela de Início</b> → <b>Adicionar</b>.</li></ol>`;
    else if (!edge && windows) icone = `<p>O ícone ${onde} é criado pelo <b>Microsoft Edge</b> (já vem no Windows), em 3 cliques.</p><a class="btn pri big" id="at-edge" href="microsoft-edge:${esc(location.href.split('#')[0])}#instalar">🌐 Abrir no Edge para criar o ícone</a><p class="small">Se aparecer "Abrir Microsoft Edge?", clique em <b>Abrir</b>. No Edge abre o passo a passo com as telas (4 cliques).</p>`;
    else if (edge) icone = `<p>Clique no ícone <b>⊞+</b> ("Aplicativo disponível") no fim da barra de endereço (ou menu <b>⋯</b> → <b>Aplicativos</b> → <b>Instalar este site como um aplicativo</b>).</p><ol class="passo-l small bv-p"><li>Na janela <b>"Instalar Controle Financeiro app"</b>, clique em <b>Instalar</b>.</li><li>Na janela <b>"Aplicativo instalado"</b>, marque <b>Criar atalho na área de trabalho</b> e clique em <b>Permitir</b>.</li></ol><p class="small mute">O botão de instalar aparece aqui sozinho em alguns segundos, quando o Edge liberar.</p>`;
    else icone = `<p>Abra este endereço no <b>Microsoft Edge</b> para instalar o controle como aplicativo, com ícone ${onde}.</p>`;
    const qIcone = `<section class="card sec bv"><h2>📌 ${cel ? 'Ícone na tela do celular' : 'Primeiro: quer um ícone ' + onde + '?'}</h2>${icone}</section>`;
    const qPasta = !cel && temPastaApi() ? `<section class="card sec"><h2>📁 Pasta do controle</h2>${htmlPasta()}</section>` : '';
    $('#v-inicio').innerHTML = `<div class="hero"><div style="flex:1"><span class="tag">Bem-vindos</span><h1 style="margin-top:10px">Controle Financeiro</h1><p style="margin:6px 0 0">Contas, cartões, dívidas e metas da casa, num lugar só. Os dados ficam <b>só neste aparelho</b>.</p></div></div>
      ${!cel ? qIcone + qPasta : (!edge && !comoApp ? qIcone : '')}
      <section class="card sec${cel ? ' bv' : ''}"><h2>${cel ? '📥 Já usa no computador?' : 'Já usava o controle?'}</h2><p class="small">Enviou seus dados do outro aparelho para o <b>Google Drive</b> (botão <b>⇄ Celular e computador → Enviar</b>), ou tem um backup? Toque no botão e escolha o arquivo${ehCelular() ? `: no seletor, toque em <b>☰ → Drive</b>. <a href="${linkInstalarDrive()}" target="_blank" rel="noopener">Não tem o app Google Drive? Instale (grátis)</a>` : `: baixe-o do <a href="${DRIVE.web}" target="_blank" rel="noopener">Google Drive</a> e escolha em Downloads`}. Não precisa preencher nada antes.</p><label class="arquivo mini"><input type="file" data-receber accept=".json,.txt,application/json,text/plain"><span>📥 Receber do outro aparelho / restaurar backup</span></label></section>
      ${cel && (edge || comoApp) ? qIcone : ''}
      <div class="row wz-nav"><span style="flex:1"></span><button class="${wz.instalou ? 'pri ' : ''}big" id="bv-ir">${wz.instalou ? 'Começar o controle ▶' : 'Agora não, começar o controle ▶'}</button></div>`;
    const bi = $('#v-inicio [data-inst]') || $('#bv-inst'); if (bi) bi.onclick = async () => { if (!pedidoInstalar) return; const pe = pedidoInstalar; pe.prompt(); const r = await pe.userChoice.catch(() => null); pedidoInstalar = null; if (r && r.outcome === 'accepted') { D.lsSet('cfcm:instalado', '1'); wz.instalou = true; } rInicio(); };
    $('#bv-ir').onclick = () => { wz.passo = 0; rInicio(); window.scrollTo(0, 0); };
    // sem o botão do Edge depois de alguns segundos: provavelmente já está instalado — abre a explicação
    if (edge && !pedidoInstalar && !wz.instalou) setTimeout(() => { if (!pedidoInstalar) { const dj = $('#v-inicio .ge-ja'); if (dj) dj.open = true; } }, 3500);
    ligarReceber($('#v-inicio')); ligarPasta($('#v-inicio'));
    ligarAtalho();
    if (bi && !cel) bi.focus();
  }
  /* "virar do mês": o mês começa uns 10 dias antes do 1º dinheiro fixo do ciclo (ex.: salário em 30/11 → vira no dia 20).
     Sem data fixa (apps, bicos) ou salário logo no começo do próprio mês → dia 1 (mês do calendário). */
  function viradaSugerida(recebs) {
    const ref = CF.hoje(20).ativa, [a, m] = ref.split('-').map(Number), ini = new Date(a, m - 1, 1), fimRef = new Date(a, m, 0);
    let E = null; for (const r of recebs) { if (!r || r.tipo === 'semana' || r.tipo === 'varia') continue; const d = CF.dataReceb({ receb: r }, ref); if (!E || d < E) E = d; }
    if (!E) return { dia: 1, porque: 'não há salário com data fixa, então o mês segue o calendário (dia 1)' };
    const v = new Date(E); v.setDate(v.getDate() - 10);
    if (v < ini) return { dia: 1, porque: `o primeiro dinheiro do mês cai logo no começo (${CF.ddmm(E)}), então o mês segue o calendário (dia 1)` };
    const dia = v > fimRef ? 28 : Math.min(28, v.getDate());
    return { dia, porque: `o primeiro dinheiro do ciclo cai em ${CF.ddmm(E)}, e o mês começa uns 10 dias antes, para as contas desse período já contarem com ele` };
  }
  const recebsDoAssistente = sal => sal.filter(x => (x.p || '').trim() || x.v).flatMap(x => { const m = x.m || 'mes'; if (m === 'semana' || m === 'varia') return [{ tipo: m }]; const r = [{ tipo: x.rt || 'util', n: parseInt(x.rn, 10) || 5 }]; if (m === '2x') r.push({ tipo: 'diaMesmo', n: parseInt(x.adD, 10) || 20 }); return r; });
  const recebsDoControle = () => S.groups.filter(g => g.tipo === 'in').flatMap(g => g.lines).filter(l => l.receb && S.months.some(m => valorDoMes(l, m) > 0.005)).map(l => l.receb);
  const exemploVirada = (dia, ym) => { const [a, m] = ym.split('-').map(Number), seg = nextYm(ym), [a2, m2] = seg.split('-').map(Number), dd = (d, mm) => String(d).padStart(2, '0') + '/' + String(mm).padStart(2, '0');
    return dia <= 1 ? `o que acontecer de 01/${String(m).padStart(2, '0')} a ${dd(new Date(a, m, 0).getDate(), m)} conta como <b>${esc(nomeMes(ym))}</b> (mês do calendário)` : `o que acontecer de <b>${dd(dia, m)} a ${dd(dia - 1, m2)}</b> conta como <b>${esc(nomeMes(ym))}</b>`; };
  const opcoesDia = sel => Array.from({ length: 28 }, (_, i) => i + 1).map(d => `<option value="${d}" ${d === sel ? 'selected' : ''}>dia ${d}</option>`).join('');
  function ajustarVirada() {
    const sug = viradaSugerida(recebsDoControle()), atual = S.virada || 20;
    modal('Dia em que o mês vira', `<p style="margin-top:0">O app não segue o mês do calendário: o mês <b>vira</b> num dia escolhido, para cada conta ficar no mesmo mês do salário que paga por ela. Isso decide qual é o <b>mês atual</b> (Este mês e a coluna dourada da aba Meses), quando os avisos olham o mês seguinte e em que mês entra cada movimento do extrato importado.</p>
      <label>O mês vira no<select id="vr-d">${opcoesDia(atual)}</select></label>
      <p id="vr-ex" class="av" style="margin:10px 0">Com isso, ${exemploVirada(atual, H.ativa)}.</p>
      <p class="small">💡 <b>Sugestão pelos salários de vocês: dia ${sug.dia}</b> (${sug.porque}).${sug.dia !== atual ? ' <button class="lnk" id="vr-sug">Usar o dia ' + sug.dia + '</button>' : ''}</p>
      <p class="small mute">Trocar o dia não muda o mês do que já foi lançado; vale para o mês atual, os avisos e as próximas importações.</p>`,
      [{ t: 'Cancelar' }, { t: 'Salvar', c: 'pri', fn: o => { const n = +o.querySelector('#vr-d').value; if (n === atual) return; commit(s => { s.virada = n; }, 'O mês agora vira no dia ' + n); } }],
      (o) => { const sd = o.querySelector('#vr-d'), ex = o.querySelector('#vr-ex'); sd.onchange = () => { ex.innerHTML = 'Com isso, ' + exemploVirada(+sd.value, H.ativa) + '.'; }; const b = o.querySelector('#vr-sug'); if (b) b.onclick = () => { sd.value = sug.dia; sd.onchange(); }; });
  }
  function montarDoZero(w) {
    const vir = +w.virada || viradaSugerida(recebsDoAssistente(w.salarios)).dia, num = x => { const r = CF.lerNumero(x); return r.ok ? r.valor : 0; }, M = []; let ym = CF.hoje(vir).ativa; for (let k = 0; k < 12; k++) { M.push(ym); ym = nextYm(ym); }
    const nomes = [...new Set(w.salarios.map(x => (x.p || '').trim()).filter(Boolean))], rec = r => ({ valor: r, ini: M[0], cada: 1, fim: null });
    const cartoes0 = w.cartoes.map(c => (c.b || '').trim() ? c : null), cartoes = w.cartoes.filter(c => (c.b || '').trim()).map(c => ({ id: uid(), n: c.b.trim() + ' — ' + (c.d || nomes[0] || ''), tipo: 'out', lines: [], cartao: { fech: CF.diaValido(c.f), venc: CF.diaValido(c.v), limite: c.l ? num(c.l) : null, dono: c.d || nomes[0] || '', banco: c.b.trim() } }));
    w.cartoes.filter(c => (c.b || '').trim()).forEach((c, k) => (c.pc || []).filter(x => x.n.trim() && num(x.v) && parseInt(x.q, 10)).forEach(x => cartoes[k].lines.push({ id: uid(), n: x.n.trim(), v: {}, d: null, cat: x.c || CF.sugerirCategoria(x.n), pc: { n: parseInt(x.q, 10), ini: M[0], valor: num(x.v) } })));
    const fix = []; const cartaoDe = []; { let k = 0; cartoes0.forEach((c, i) => { if (c) cartaoDe[i] = cartoes[k++]; }); }
    const contaLinha = (n, c, cat) => { const l = { id: uid(), n, v: {}, d: CF.diaValido(c.d), cat: cat || CF.sugerirCategoria(n) }; if (num(c.v)) l.rec = rec(num(c.v)); if (c.o !== undefined && c.o !== '' && c.o !== 'novo' && cartaoDe[+c.o]) { l.d = null; cartaoDe[+c.o].lines.push(l); } else fix.push(l); };
    CONTAS_COMUNS.filter(([n]) => (w.contas[n] || {}).on).forEach(([n, cat]) => contaLinha(n, w.contas[n], cat));
    w.extras.filter(c => (c.n || '').trim()).forEach(c => contaLinha(c.n.trim(), c));
    if (w.descFolha) fix.push({ id: uid(), n: 'Descontos em folha', v: {}, d: null, cat: 'saude' });
    fix.push({ id: 'extra_d', n: 'Despesa extra/eventual', v: {}, d: null, cat: 'outros' });
    const car = w.temCarro ? completarEmprestimo(w.carro) : null, co = w.temCons ? completarEmprestimo(w.cons) : null;
    // outros empréstimos: saldo = valor presente das parcelas que faltam (com os juros, se informados)
    const emps = w.emprest.filter(x => x.n.trim() && num(x.v) && parseInt(x.q, 10)).map(x => { const pm = num(x.v), q = parseInt(x.q, 10), tx = num(x.j || '');
      const e = { id: 'e' + uid(), tipo: x.t || 'pes', n: x.n.trim(), parcela: pm, taxa: tx, saldo: tx > 0 ? CF.saldoPorParcelas(pm, tx, q) : CF.fixo(pm * q), _d: CF.diaValido(x.d) }; if (!(tx > 0)) e.adiantar = false; return e; });
    const nomeFin = w.temCarro && w.carro.nome.trim() ? w.carro.nome.trim() : 'financiamento', nomeCons = w.temCons && w.cons.nome.trim() ? 'Consignado ' + w.cons.nome.trim() : 'Consignado';
    const g = [
      { id: 'rec', n: 'Receitas', tipo: 'in', lines: w.salarios.filter(x => (x.p || '').trim() && (num(x.v) || x.m === 'varia' || !(x.temVa && num(x.va)))).flatMap(x => linhasDeRenda(x, M[0]))
        .concat([{ id: 'extra_r', n: 'Receita extra/eventual', v: {}, d: null }]) },
      { id: 'fix', n: 'Contas do mês', tipo: 'out', lines: fix },
      ...cartoes
    ];
    g.push({ id: 'div', n: 'Dívidas', tipo: 'out', lines: [{ id: 'digio', n: nomeCons, v: {}, d: null, car: 'cons', cat: 'dividas' }, { id: 'parcela', n: 'Parcela ' + nomeFin, v: {}, d: null, car: 'parcela', cat: 'dividas' }, { id: 'amort', n: 'Adiantamento ' + nomeFin, v: {}, d: null, car: 'amort', cat: 'dividas' }, { id: 'neg', n: 'Acordos de dívidas', v: {}, d: null, car: 'neg', cat: 'dividas' }]
.concat(emps.map(e => ({ id: 'emp_' + e.id, n: e.n, v: {}, d: e._d, car: 'emp', emp: e.id, cat: 'dividas' }))) });
    emps.forEach(e => delete e._d);
    if (w.temCarro) g.push({ id: 'avos', n: 'IPVA, seguro e manutenção', tipo: 'out', lines: ['IPVA', 'Seguro', 'Manutenção', 'Licenciamento'].map(n => ({ id: uid(), n, v: {}, d: null, cat: 'carro' })) });
    return {
      ver: 9, months: M, nomes, saldoInicial: 0, diaPgto: (w.salarios[0] && w.salarios[0].rt === 'dia' && w.salarios[0].rn) || 5, virada: vir, reserva: num(w.reserva), reservaPrimeiro: false, groups: g, real: {}, arquivo: [], regras: [], importados: [], diario: [{ em: Date.now(), t: 'Controle criado do zero' }], cenarios: [], metas: [], pend: [{ t: 'Ler o Manual (botão amarelo no topo)', ok: false }, { t: 'Conferir os valores na aba Meses', ok: false }],
      car: { tem: !!w.temCarro, nome: w.temCarro ? w.carro.nome.trim() : '', saldoBase: car ? car.saldo : 0, saldoBanco: null, taxa: car ? car.taxa : 0, parcela: car ? car.pmt : 0, auto: true, pct: 100, vendaHoje: w.temCarro ? num(w.carro.valor) : 0, deprec: 0.6 },
      cons: { tem: !!w.temCons, nome: w.temCons ? w.cons.nome.trim() : '', saldo: co ? co.saldo : 0, taxa: co ? co.taxa : 0, parcela: co ? co.pmt : 0 },
      emps, ordemDiv: [w.temCarro && car && { id: 'car', t: +car.taxa || 0 }, w.temCons && co && { id: 'cons', t: +co.taxa || 0 }, ...emps.map(e => ({ id: e.id, t: e.taxa }))].filter(Boolean).sort((a, b) => b.t - a.t).map(x => x.id),
      mercado: { itens: [], va: CF.fixo(w.salarios.filter(x => x.temVa).reduce((a, x) => a + num(x.va), 0)), url: '' },
      dividas: w.dividas.filter(d => d.n.trim()).map(d => ({ id: uid(), n: d.n.trim(), devido: num(d.v), oferta: num(d.o || d.v), st: 'aberta', obs: '' })),
      cats: CF.CATS.map(([id, n]) => ({ id, n }))
    };
  }

  /* ---------- MANUAL ---------- */
  let ajudaAlvo = null;
  const irAjuda = alvo => { ajudaAlvo = alvo; if (location.hash === '#ajuda') render(); else location.hash = 'ajuda'; };
  /* em vez de explicações em cada tela: um link discreto para a parte certa do manual */
  const comoF = id => `<button class="lnk man-l" data-man="${id}">${ICON.ajuda} Como funciona</button>`;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-bloco]'); if (b) { e.preventDefault(); editarBloco(b.dataset.bloco); } });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-man]'); if (b) { e.preventDefault(); irAjuda(b.dataset.man); } });
  function rAjuda() {
    const sec = [
      ['comecar', 'Primeiros passos', `<p><b>1. Boas-vindas e o ícone.</b> Na primeira vez, o app abre a tela <b>Bem-vindos</b> com o quadro <b>📌 Primeiro: quer um ícone na área de trabalho?</b> <button class="lnk" onclick="CF.atalho()">ver o passo a passo</button>. O ícone é criado pelo <b>Microsoft Edge</b>, em 4 cliques: (1) o ícone <b>⊞+</b> "Aplicativo disponível" na barra de endereço, ou o botão <b>📌 Instalar e criar o ícone</b>; (2) <b>Instalar</b>; (3) marcar <b>Criar atalho na área de trabalho</b>; (4) <b>Permitir</b>. Se o ⊞+ não aparecer, o app <b>já está instalado</b> nesse Edge: digite <b>edge://apps</b> na barra de endereço → no Controle Financeiro, <b>⋯</b> → <b>Criar atalho na área de trabalho</b>. Aberto em outro navegador (Chrome etc.), o app mostra o botão <b>Abrir no Edge</b>. Na versão da pasta Documentos, o ícone é criado pelo arquivo <b>CRIAR ATALHO NA AREA DE TRABALHO</b>. Pulou essa parte? Ela também fica em <b>⚙️ Configurações</b>. Já usa em outro aparelho? Na mesma tela, <b>📥 Receber</b> traz tudo de lá (pelo Google Drive), sem passar pelo assistente. No celular fora do Edge, o primeiro quadro é <b>Abrir no Edge</b> (ou baixar o Edge na loja): abra no Edge <b>antes</b> de receber, porque cada navegador guarda os dados separados. Lembre: <b>cada navegador guarda os dados separados</b>; para levar os dados de um para outro, baixe o backup e use <b>Restaurar</b>.</p>
      <p><b>2. O assistente "Vamos montar o seu controle"</b> tem 5 passos: <b>Quem traz dinheiro</b> (cada renda com <b>de quem</b> é, obrigatório: os nomes do controle saem daqui), <b>Cartões</b>, <b>Contas do mês</b>, <b>Dívidas</b> e <b>Reserva e pronto</b> (com a opção de proteger com PIN). Enquanto os passos não terminam, o menu fica escondido (só o Manual e a aparência ficam disponíveis). Nas contas, <b>"Onde paga"</b> pode ser: <b>Boleto / Pix / débito</b> (pede o dia de vencimento), um <b>cartão</b> já cadastrado (entra na fatura), ou <b>"Cartão que ainda não cadastrei…"</b> (cria o cartão ali mesmo, só com o nome e de quem é; fechamento e vencimento depois, na aba Cartões).</p>
      <p>O app guarda tudo <b>neste aparelho</b>. Os seus dados nunca vão para a internet (o app só busca lá as cotações públicas do letreiro). Cada coluna da aba Meses é um <b>mês de competência</b>: as contas de novembro são pagas com os salários que caem no fim de novembro ou no começo de dezembro. O dia em que cada salário cai (ex.: 5º dia útil, último dia do mês) se ajusta clicando no nome da entrada, na aba Meses.</p><p><b>Jeitos de receber</b> (no assistente e em <b>+ Adicionar</b> nas Receitas): <b>uma vez por mês</b>; <b>duas vezes por mês</b> (adiantamento no dia 20 e o resto no 5º dia útil, por exemplo: o app cria as duas linhas sozinho); <b>toda semana</b> (entregas e corridas por app, como iFood, Uber, 99, Shopee, Mercado Livre, Amazon: informe a média por semana e o dia em que cai); <b>varia</b> (bicos sem data certa: digite no mês o que entrou).</p><p><b>VA / VR (vale-alimentação ou refeição):</b> <b>não entra</b> em Receitas nem em Despesas, porque não é dinheiro na conta. O saldo do cartão do vale fica na aba <b>Mercado</b> (quadro <b>Saldo do VA/VR</b>), para conferir se a lista de compras cabe nele.</p><p><b>Receita nova depois</b> (freela, hora extra, venda): use <b>+ Adicionar</b> em Receitas e escolha <b>de quem</b> é; o nome da pessoa vai junto (ex.: "Freela Ana").</p>
        <p><b>Qual valor de salário colocar?</b> O <b>líquido</b>: bruto menos os descontos que <b>sempre</b> vêm (INSS, imposto, convênio odontológico). <b>Não</b> tire o consignado nem o que varia (convênio médico quando usa, faltas): o consignado entra em Dívidas e o que varia vai na linha <b>Descontos em folha</b>, preenchida só no mês em que acontece. Exemplo: bruto 4.000,00 − INSS 380,00 − odontológico 25,00 = <b>3.595,00</b>.</p>
        <p><b>Dívidas e empréstimos:</b> o que precisa está no contrato (valor da parcela, "taxa de juros mensal") e no app do banco (quantas parcelas faltam, valor para quitar). Se faltar um dado, o app calcula: com o saldo e as parcelas que faltam ele descobre os juros, e com os juros descobre o saldo. Na aba Dívidas também há o botão <b>Calcular pelas parcelas que faltam</b>. Outros empréstimos e carnês entram como <b>parcelas fixas</b> no grupo Dívidas (+ Dívida, "Parcelado").</p>
        <p><b>Reserva de emergência:</b> dinheiro guardado só para imprevistos. O costume é ter de 3 a 6 meses das contas da casa; o assistente sugere o valor somando as contas informadas.</p>
<ol><li>Na aba <b>Meses</b>, confira os valores previstos (células amarelas).</li><li>No dia a dia, use <b>Este mês</b> e toque em <b>Paguei</b> quando pagar cada conta. Para lançar algo (importar, entrada, compra no cartão, gasto, conferir com o banco), use os botões do topo da aba <b>Meses</b>.</li><li>O menu tem as abas do dia a dia (<b>Este mês, Meses, Cartões, Dívidas, Painel</b>); o resto (Metas, Mercado, E se…, Imposto de Renda, Pendências e diário) fica em <b>Mais ▾</b>. A aba Dívidas só aparece no menu principal se houver dívida, financiamento ou consignado.</li><li>Uma vez por mês, se quiser, importe o extrato do banco: o app marca sozinho o que foi pago.</li><li>De vez em quando, baixe um <b>backup</b> (⚙️ Configurações → <b>Backup e planilhas</b>).</li></ol>`],
      ['este-mes', 'Este mês', `<p><b>Trocar de mês:</b> use ◀ ▶ ao lado do mês; no celular, também dá para <b>passar o dedo para os lados</b> (como na aba Meses).</p><p><b>Blocos em sanfona:</b> Avisos, Calendário, Atrasadas, A pagar, Entradas e Pagas abrem e fecham tocando no título (como na aba Meses). Cada um mostra o resumo no próprio título (quantos são e o valor), e o app lembra quais vocês deixaram abertos.</p><p><b>Quadros do mês:</b> logo abaixo do "Falta pagar" ficam 4 quadros: <b>Entradas</b>, <b>Saídas</b> (e quanto delas é dívida), <b>Dívidas: falta quitar</b> (com a dívida da vez) e <b>Reserva</b> (quanto da meta já foi juntado).</p><p><b>Botões de lançar</b> (no topo da aba Meses), em ordem de importância: 📥 Importar fatura ou extrato · 💰 Entrada · 💳 Compra no cartão (abre a aba Cartões) · 🧾 Gasto não previsto · 🏦 Conferir com o banco.</p><p><b>Quadro de avisos:</b> os avisos vêm em ordem de urgência, com cor e etiqueta: <b style="color:var(--urg)">Urgente</b> (vermelho: conta atrasada, vence hoje ou amanhã), <b style="color:var(--ate)">Atenção</b> (amarelo: vence em poucos dias, dados sem cópia), <b style="color:var(--inf)">Informação</b> (azul: lembretes como os 12 avos) e <b style="color:var(--okc)">Boa notícia</b> (verde). No topo do quadro aparece quantos há de cada tipo, e muitos avisos têm um botão para resolver na hora.</p><p>Mostra o que falta pagar no mês, separado em <b>Atrasadas</b>, <b>A pagar</b> (por grupo) e <b>Entradas</b>.</p><p><b>🏦 Conferir com o banco</b> (de 15 em 15 dias, ou quando bater a dúvida): digite quanto vocês têm hoje somando todas as contas e aplicações (sem limite de cartão ou cheque especial). O app compara com o que ele espera (guardado do mês anterior + o que foi recebido − o que foi pago) e, se não bater, oferece <b>lançar a diferença</b> como gasto ou entrada, ou <b>ajustar o ponto de partida</b> (quando a diferença é antiga e ninguém sabe de onde veio). A última conferência fica anotada logo abaixo do topo.</p><p>Os grupos de <b>A pagar</b> (custos fixos, cada cartão, dívidas…), as <b>Entradas</b> e as <b>Pagas</b> funcionam como sanfona: abrir um fecha os outros. O título mostra o total e quantos itens há, e o app lembra qual estava aberto quando vocês marcam um pagamento. As <b>Atrasadas</b> ficam sempre abertas.</p><ul>
        <li><b>Paguei</b>: registra o valor previsto com a data de hoje. Nas entradas, o botão é <b>Recebi</b>.</li><li><b>Outro valor</b>: quando a conta veio diferente, ou para um <b>pagamento parcial</b> (a conta continua em aberto mostrando quanto falta).</li>
        <li><b>Paguei a fatura</b>: marca todas as compras de um cartão de uma vez.</li><li><b>+ Lançar gasto não previsto</b>: um gasto que não estava no plano (conserto, farmácia…).</li>
        <li><b>Calendário</b>: os vencimentos dia a dia. O botão <b>Lembretes (.ics)</b> gera um arquivo para o Outlook ou o celular avisarem no dia anterior.</li><li>Errou? <b>Desmarcar</b>, ou a seta ↶ (desfazer) no topo.</li></ul>`],
      ['visao', 'Painel (visão geral)', `<p>O <b>Painel</b> conta a história das finanças em três tempos. Cada parte abre e fecha tocando no título (como os blocos da aba Meses); o app lembra quais ficaram fechadas.</p>
<p><b>● Agora: como está o mês</b> (o que dá para ver em 5 segundos). Cada quadro tem um semáforo: <span class="pos">verde</span> = tudo bem, <span class="warn">amarelo</span> = atenção, <span class="neg">vermelho</span> = agir.</p><ul>
<li><b>Termômetro do mês</b>: quanto já foi pago do que estava previsto, e quantas contas vieram acima do previsto.</li>
<li><b>Quanto sobra da renda</b>: de cada R$ 100 que entram, quanto sobra depois das contas e parcelas. Amarelo abaixo de 10%, vermelho se faltar.</li>
<li><b>Renda já comprometida</b>: quanto do salário já "nasce" preso em contas que se repetem, parcelas e dívidas. Amarelo acima de 50%, vermelho acima de 60%.</li>
<li><b>Reserva de emergência</b>: quantos meses o guardado paga sem renda. Vermelho abaixo de 1, amarelo abaixo de 3; o ideal são 6.</li>
<li><b>Radar de riscos</b>: parcelas que já prendem as próximas faturas, categorias que subiram mais que o normal, contas acima do previsto e os avisos do plano.</li></ul>
<p><b>◀ O que aconteceu</b>: entradas × saídas mês a mês (inclui os meses arquivados), os 5 "vilões" do orçamento (as categorias que mais levaram dinheiro) e os gastos por categoria comparados com a média dos meses anteriores (▲ vermelho = gastou mais que o normal; ▼ verde = gastou menos). A categoria de uma conta se troca clicando no nome dela na aba Meses.</p>
<p><b>▶ Para onde vamos</b>: no <b>curto prazo</b>, o que já está travado em parcelas e dívidas nos próximos meses e quanto teremos guardado; no <b>médio prazo</b>, o caminho para ficar sem dívidas e as metas; no <b>longo prazo</b>, uma projeção de 20 anos comparando guardar a sobra prevista × guardar 20% a mais (estimativa com rendimento de 4% ao ano acima da inflação, só para comparar caminhos) e o patrimônio líquido.</p>
<ul><li><b>Gráficos</b>: passe o mouse para ver os valores; clique num mês para ir até ele. Pelo teclado: Tab até o gráfico e setas ← →. "Ver os números em tabela" mostra os mesmos dados em texto.</li><li><b>Relatório do mês (PDF)</b>: uma página para imprimir ou salvar.</li>
<li><b>Imposto de Renda</b> e <b>Pendências e diário</b> ficam no menu <b>Mais</b>.</li></ul>`],
      ['meses', 'Meses (planejamento)', `<p><b>✓ Marcar como pago:</b> no computador, passe o mouse no nome da conta: aparece uma grade com <b>✓</b> (pago), <b>▲ ▼</b> (subir e descer) e a <b>lixeira</b> (excluir). O ✓ marca a conta como paga no <b>mês atual</b> (a coluna dourada) e fica verde; clique de novo para desmarcar. No cartão, o <b>✓ ao lado do nome do cartão</b> marca a <b>fatura inteira</b>. No celular, o ✓ fica sempre à esquerda de cada conta (vale para o mês que está na tela). A conta paga <b>continua contando</b> no mês — ela é um gasto de verdade. Não coloque esses valores em "Dinheiro em conta antes de…": esse campo é só o dinheiro que vocês tinham <b>antes do primeiro mês</b> da tabela. No computador ele fica no <b>canto de cima, à esquerda, da própria tabela</b> (quadro azul com o campo amarelo), sempre visível.</p><p><b>Barra de cima da tabela</b> (no computador): <b>Blocos</b> (uma alavanca só: com blocos abertos mostra <b>Fechar todos</b>; com tudo fechado, <b>Abrir todos</b>), <b>Lançar</b> (📥 Importar · 💰 Entrada · 💳 Compra no cartão · 🧾 Gasto · 🏦 Conferir com o banco) e <b>Mês</b> (🛡 Arquivar o primeiro mês · ➕ Incluir mais um mês no fim) e o <b>?</b> no canto (Como funciona). A tabela abre sempre no mês atual; para andar pelos meses, use as setas grandes dos lados.</p><p><b>🎨 Cores</b> (em ⚙️ Configurações → Cores dos blocos): escolham a cor de cada bloco (cada cartão numa cor, por exemplo). <b>A</b> volta para a cor automática.</p><p><b>Legenda da tabela:</b> amarelo = previsto, para digitar (aceita <b>100+43</b> e <b>200-15</b>); ✓ = já pago (tela Este mês); ↻ = repete sozinho; engrenagem = calculado sozinho; lixeira exclui; clique no nome para editar, repetir valores ou encerrar. Na aba Este mês, o <b>Calendário</b> mostra só as contas que têm dia de vencimento.</p><ul><li>Amarelo = <b>previsto</b>, para digitar. Aceita contas: <b>100+43</b>, <b>200-15</b>.</li><li><b>Quadrinho azul</b> com "1/10" = <b>parcela</b> de uma compra parcelada: é calculada sozinha a partir da compra (para mudar, clique no nome da linha).</li><li>Cada <b>bloco</b> (grupo) fica separado do próximo por um espaço, e os valores vazios ficam bem clarinhos, para não pesar a tela.</li><li>✓ embaixo do valor = já pago. Engrenagem = calculado sozinho (carro, consignado, acordos). ↻ = repete sozinho.</li>
        <li>Clique no <b>nome</b> da linha para: mudar o nome, o dia de vencimento ou a categoria; repetir um valor em vários meses; tornar a conta <b>recorrente</b>; mover para outro cartão; <b>encerrar</b> (quando acaba um parcelamento).</li>
        <li><b>No celular</b>, a aba Meses mostra <b>um mês por vez</b>: <b>passe o dedo para o lado em qualquer parte da tela</b> para trocar de mês (para a esquerda vai para o próximo, para a direita volta); os pontinhos embaixo do nome mostram em que mês você está (a aba sempre abre no mês atual). Tem tudo o que o computador tem: grupos que abrem e fecham (com a alavanca <b>Abrir todos / Fechar todos</b>), o <b>✓</b> à esquerda de cada conta para marcar como paga (no cartão, o ✓ ao lado do total marca a fatura inteira), campos amarelos para digitar, quadrinho azul das parcelas, <b>+ Adicionar</b> em cada grupo e o <b>Resumo do mês</b> completo. Para mudar a ordem ou excluir linhas, toque em <b>↕ Organizar linhas</b> (aparecem ▲ ▼ e a lixeira) e depois em <b>Pronto</b>.</li><li><b>Clique no nome de um grupo</b> (a setinha ao lado) para esconder ou mostrar as linhas dele; fica só o total. Cada grupo abre e fecha sozinho, e o app lembra como vocês deixaram. Em cima da tabela, a alavanca <b>Abrir todos / Fechar todos</b> abre ou fecha todos de uma vez.</li><li>No fim da tabela, o <b>Resumo do mês</b> mostra a conta inteira: Entradas − Contas do mês = Sobra antes das dívidas − o que vai para as dívidas (adiantar e acordos) = Sobra do mês. Quando a sobra fica em zero, é porque toda ela foi para quitar dívidas mais cedo.</li><li>O botão <b>+ Adicionar</b> ao lado do nome de cada grupo acrescenta uma linha nele (entrada, conta ou dívida). Nos cartões, ele pergunta se é uma <b>compra</b> (à vista ou parcelada) ou uma <b>conta fixa</b> que cobra todo mês no cartão (streaming, celular). Nome comprido aparece cortado com "…": passe o mouse em cima para ver inteiro. Na janela dá para escolher a <b>posição</b> (ex.: logo abaixo do seu salário). <b>Lixeira</b>: excluir a linha.</li><li><b>▲▼</b> ao lado do nome (aparecem ao passar o mouse): sobem ou descem a linha dentro do grupo.</li><li>Nas <b>entradas</b>, clique no nome para dizer <b>quando o dinheiro cai</b>: Nº dia útil (ex.: 5º dia útil, contando sábado como manda a CLT), dia fixo, ou último dia do próprio mês.</li><li><b>Arquivar mês</b>: tira o primeiro mês da tabela sem perder nada. O app pergunta o dinheiro em conta e os saldos reais. Para a tabela não crescer sem fim, as linhas que só tinham valor naquele mês — <b>compras à vista, parcelas que terminaram, estornos e contas "só uma vez"</b> — também saem (ficam registradas no histórico do mês arquivado). Recorrentes, parcelas que continuam e linhas vazias de modelo ficam. Marque <b>Mostrar meses arquivados</b> para ver tudo: as linhas que saíram aparecem em itálico, com "(histórico)", só nas colunas arquivadas. Excluir uma linha, um bloco ou um cartão também não apaga o que já foi arquivado (blocos excluídos aparecem em "Blocos já excluídos").</li><li><b>Cores dos botões:</b> azul = navegar, organizar e importar; verde = dinheiro entrando ou pago; laranja = dinheiro saindo (compra, gasto); amarelo = atenção (arquivar).</li><li>No celular, a tabela vira <b>um mês por vez</b>.</li></ul>`],
      ['cartoes', 'Cartões', `<p>Cada pessoa pode ter vários cartões. Com o <b>fechamento</b> e o <b>vencimento</b> preenchidos, cada compra cai sozinha na fatura certa (1/10, 2/10…). Compra no cartão errado? Use <b>Mover para…</b>. Nos <b>avisos</b> e no <b>calendário</b>, as compras aparecem juntas como <b>Fatura do cartão</b>, no dia do vencimento dele.</p><ul><li>Cada cartão aparece fechado, como sanfona: no título já se vê o fechamento, o vencimento, a fatura do mês e quanto do limite está livre. Clique para abrir os detalhes; abrir um fecha os outros.</li><li>Cada pessoa pode ter vários cartões. Em <b>Dados do cartão</b>: banco, dono, dia de fechamento, dia de vencimento e limite.</li><li><b>+ Compra</b>: informe o total e em quantas vezes. O app põe cada parcela na fatura certa (compra no dia do fechamento ou depois vai para a fatura seguinte).</li>
        <li><b>Limite comprometido</b>: tudo o que ainda será cobrado, inclusive parcelas futuras. A barra fica vermelha acima de 80%.</li><li>Compra no cartão errado? Abra "Compras e contas deste cartão" e use <b>Mover para…</b>.</li></ul>`],
      ['quitacao', 'Dívidas (plano de quitação)', `<p>Fica tudo na aba <b>Dívidas</b>: em cima, o plano de quitação (a fila e a regra da sobra); embaixo, a lista das dívidas.</p><p><b>Empréstimos e financiamentos:</b> cada família tem a sua situação, então a lista é livre. Em <b>+ Adicionar</b> entram quantos tiverem: <b>🚗 financiamento</b> (carro, moto, imóvel — com o valor do bem, que entra no patrimônio), <b>🏦 consignado</b>, <b>💳 empréstimo pessoal / cartão parcelado / cheque especial</b> e <b>🤝 acordo parcelado</b> de negativado (com o mês da 1ª parcela). Para cada um: saldo para quitar, juros ao mês e parcela (sem saber os juros, informe quantas parcelas faltam e o app calcula). Cada um ganha sua linha no bloco Dívidas da aba Meses, calculada sozinha.</p>
        <p><b>Ordem da sobra:</b> a sobra vai inteira para o 1º da lista até quitar, depois para o 2º, e assim por diante. O que mais economiza é pagar primeiro o de <b>maior juros</b> (botão <b>Ordenar: maior juros primeiro</b>); mas a ordem é de vocês: use ▲▼. Desmarque <b>adiantar</b> num item para pagar só as parcelas (comum em acordo parcelado sem juros).</p>
        <p>As dívidas negativadas à vista entram na fila <b>depois de todos os empréstimos</b>, na ordem da lista de negativados (use ▲▼ para mudar). A previsão usa o valor <b>à vista</b>: quando o dinheiro juntado alcança o acordo da vez, ele é pago naquele mês. Marque <b>Quitada</b> quando pagar de verdade (ou importe o extrato: o Pix do acordo já marca a dívida como quitada, com a data e o valor pagos).</p><p><b>⚡ Oportunidade (furar a fila):</b> quando aparece um desconto muito bom com prazo (feirão Serasa, Desenrola), marque <b>Oportunidade</b> na dívida e, se quiser, o prazo da oferta. Ela passa à frente do carro e do consignado: a sobra fica guardada juntando para ela e o acordo é pago assim que o dinheiro em conta cobrir (sem passar da reserva, se a regra estiver marcada). O quadro <b>Para onde vai a sobra</b> mostra a ordem real e sugere oportunidades (desconto de 60% ou mais que o guardado já paga, ou prazo que a fila normal não alcança). Antecipar um acordo atrasa um pouco o carro e o consignado: compare o desconto com os juros deles.</p><p><b>No resumo do mês</b> (aba Meses), <b>Para as dívidas</b> mostra o detalhe (adiantamento do carro, do consignado e os acordos, com o nome de quem foi pago). Quando um acordo à vista deixa a sobra do mês negativa, a linha <b>↳ tirado do guardado</b> mostra que a diferença saiu do dinheiro guardado — não é dívida nova.</p><p>A sobra de cada mês segue uma <b>fila</b>: 1º o financiamento, 2º o consignado, 3º as dívidas negativadas, na ordem da aba Dívidas (▲▼ para mudar).</p><ul>
        <li><b>% da sobra</b>: quanto da sobra vai para as dívidas (100% = tudo).</li><li><b>Guardar a reserva antes</b>: o app só adianta dívidas depois de juntar a reserva.</li>
        <li>As dívidas negativadas são pagas <b>à vista</b>: o dinheiro vai juntando e, quando dá o valor do próximo acordo, ele é pago naquele mês.</li><li>Quando pagar de verdade, marque <b>Quitada</b> na aba Dívidas.</li></ul>`],
      ['ese', 'E se… (simulador)', `<p>O simulador responde perguntas como <i>"e se eu vender o carro agora?"</i> ou <i>"e se entrar uma renda extra?"</i> <b>sem mexer nos seus dados</b>. Ele faz uma cópia do plano, aplica as mudanças do cenário e compara com o plano atual.</p>
        <h3>Como usar, passo a passo</h3><ol><li>Clique em <b>+ Novo cenário</b> e dê um nome (ex.: "Freela de fim de ano").</li><li>Escolha o tipo de mudança na lista e clique em <b>+ Adicionar mudança</b>.</li><li>Ajuste os valores e meses da mudança. A comparação atualiza na hora.</li><li>Um cenário pode ter várias mudanças juntas (ex.: vender o carro <b>e</b> renegociar o Itaú).</li><li>Gostou do resultado? Faça a mudança de verdade nas outras telas. O simulador nunca muda nada sozinho.</li></ol>
        <h3>Os tipos de mudança</h3><table class="tbl ajt"><tbody>
        <tr><th scope="row">Renda extra por mês</th><td>Um valor que entra todo mês, de um mês até outro (ou sem fim). Ex.: freela de R$ 500.</td></tr>
        <tr><th scope="row">Cortar gastos por mês</th><td>Quanto a menos vocês gastariam por mês. Ex.: cancelar a IPTV e o streaming = R$ 110.</td></tr>
        <tr><th scope="row">Gasto único</th><td>Uma despesa num mês só. Ex.: viagem de R$ 3.000 em julho.</td></tr>
        <tr><th scope="row">Vender o carro</th><td>Valor da venda e mês. O app quita o que falta do financiamento, guarda a diferença, para de contar IPVA e seguro e soma o <b>transporte sem carro</b> (Uber etc.) por mês.</td></tr>
        <tr><th scope="row">Renegociar uma dívida</th><td>Um novo valor à vista para uma dívida negativada. Ex.: Mercado Pago por R$ 3.500.</td></tr>
        <tr><th scope="row">⚡ Furar a fila (antecipar um acordo)</th><td>Mostra como fica se uma dívida negativada passar à frente do carro e do consignado (a sobra junta para ela e o acordo é pago assim que o dinheiro cobrir). Dá para pôr o valor da oferta do feirão. Se a dívida já está marcada como ⚡ na aba Dívidas, desmarque a caixinha para ver como seria <b>sem</b> furar a fila. Compare a linha <b>Juros pagos (carro + consignado)</b>: é o preço de antecipar.</td></tr>
        <tr><th scope="row">Mudar um salário</th><td>Outro valor para uma entrada, a partir de um mês. Ex.: o salário que acaba em maio continuar até dezembro.</td></tr>
        <tr><th scope="row">Mudar a regra da sobra</th><td>Outro % para as dívidas, ou guardar a reserva antes.</td></tr></tbody></table>
        <h3>Como ler a comparação</h3><ul><li>Cada coluna é um cenário. A primeira é o <b>plano atual</b>.</li><li>Em <b style="color:var(--pos)">verde</b>, o melhor resultado de cada linha: a data mais cedo para quitar, o maior valor guardado.</li>
        <li><b>Mês mais apertado</b>: o mês em que o guardado fica mais baixo. Se for negativo, faltaria dinheiro.</li><li>O gráfico mostra o guardado mês a mês de cada cenário. Passe o mouse para comparar.</li></ul>
        <h3>Cuidados</h3><ul><li>O simulador só conta o que você colocar. Na venda do carro, por exemplo, lembre do transporte, e use "Cortar gastos" para a economia de combustível e manutenção.</li><li>Os valores futuros são estimativas, como o preço do carro, que perde um pouco a cada mês. Use para comparar caminhos, não como certeza.</li></ul>`],
      ['mercado', 'Mercado (lista de compras)', `<p>Lista das compras do mês, separada por setor do mercado. No quadro <b>Saldo do VA/VR</b>, digite quanto tem no cartão do vale (veja no app do cartão): o app compara com a estimativa da lista e mostra se <b class="pos">sobra</b> ou <b class="neg">falta</b>. O VA/VR não entra em Receitas nem em Despesas. <b>No celular</b>, a lista enviada pelo "Levar para o celular" marca um item por toque (se uma lista antiga marcava vários de uma vez, mande a lista de novo). Na primeira vez, use a <b>lista pronta</b> com os itens mais comuns, ou acrescente os seus.</p><p><b>Setores (categorias).</b> Ao acrescentar um item, o app tenta reconhecer o nome e já coloca no setor certo, com emoji (ex.: "detergente" vai para Limpeza 🧽). Quando não reconhece, o item vai para <b>🛒 Outros</b>, que abre sozinho para chamar atenção. Lá, escolha o setor certo na caixinha da direita, e o item muda de bloco na hora. Os setores funcionam como sanfona: abrir um fecha os outros, e cada título mostra quantos itens estão na lista.</p><p><b>Quantidade e unidade.</b> Escolha a unidade de cada item: un, kg, g, pct (pacote), cx, dz (dúzia), l ou fardo. <b>Frios</b> (muçarela, presunto, salame, mortadela, peito de peru) ficam em <b>gramas</b>: o + e o − andam de 100 em 100 g e o primeiro toque já põe 200 g. Em gramas e em kg, o <b>preço é sempre por kg</b>, como na etiqueta do mercado, e o app faz a conta (300 g de presunto a R$ 33,00 o kg ≈ R$ 9,90). Itens em kg andam de meio em meio quilo.</p><p> Use <b>+</b> e <b>−</b> para a quantidade do mês. Itens com zero ficam guardados para os próximos meses. O preço é opcional e serve para estimar o total e comparar com o <b>saldo do VA/VR</b>. Itens básicos já vêm com um <b>preço de referência</b> (marcado com ≈), que é a média da pesquisa da cesta básica do Procon-SP/DIEESE. O app não busca preços sozinho na internet: o 🔎 ao lado de cada preço abre uma busca com o preço de hoje. O preço que vocês digitarem sempre vale mais que a referência. Clique no emoji para trocar por outro ou por uma <b>foto</b> do produto.</p>
        <p>No mercado, toque em <b>Estou no mercado</b>: aparecem só os itens da lista, grandes, por setor, e cada toque marca o que já foi para o carrinho. No final, <b>Terminei a compra</b> zera o que foi comprado.</p>
        <p><b>Quantidade:</b> além do + e −, dá para <b>digitar</b> a quantidade (ex.: 1250 g de muçarela). No mercado, o ✏️ de cada item ajusta a quantidade e o preço que realmente pagou, e o preço fica guardado para as próximas listas.</p><p><b>Montar no computador e usar no celular:</b> o botão <b>Levar para o celular</b> oferece três jeitos. (1) <b>Arquivo da lista</b>: baixa um arquivo pequeno que funciona sozinho no celular, sem internet. Mande para você mesmo pelo WhatsApp Web (clipe → Documento) ou por e-mail e, no celular, abra com o Chrome. Dá para marcar os itens, ajustar quantidade e preço e, no fim, tocar em <b>Terminei</b> para mandar o resumo da compra de volta pelo WhatsApp. (2) <b>Link</b>: quando o app estiver publicado no GitHub, a lista vai dentro de um link de WhatsApp (nada fica gravado na internet). (3) <b>Texto</b>: mensagem simples, separada por setor. Também dá para imprimir.</p>`],
      ['cotacoes', 'Letreiro de cotações', `<p>Logo abaixo do menu passa um <b>letreiro</b>, correndo da direita para a esquerda, com: <b>Câmbio</b> (dólar comercial e euro, com a variação do dia), <b>Bolsa Brasil</b> (Ibovespa), <b>Bolsa EUA</b> (Nasdaq ou S&P 500), <b>Juros Brasil</b> (Selic, CDI, poupança), <b>Inflação</b> (IPCA 12 meses), <b>Cripto</b> (bitcoin em dólares) e <b>Commodities</b> (petróleo Brent). Cada item mostra o <b>valor</b> e, quando existe, a <b>variação do dia</b> (▲ subiu, ▼ caiu). O app busca em mais de uma fonte: se uma falhar, tenta a outra. Se nenhuma responder, mostra o último valor guardado com a <b>data entre parênteses</b>. Na janela das cotações (botão ⋯), cada item tem também o link <b>ver ao vivo ↗</b>. Ele se atualiza sozinho a cada 30 minutos quando há internet; sem internet, mostra a última cotação guardada e o horário dela.</p><ul><li>Passe o mouse em cima para <b>parar</b>; o botão ⏸ também pausa.</li><li>Clique em qualquer cotação (ou no ⋯) para ver todas com a explicação do que significa cada uma e links para o Banco Central e a B3.</li><li>Na mesma janela dá para <b>esconder</b> ou <b>mostrar</b> o letreiro.</li><li>Se o letreiro estiver parado, confira o botão ❚❚ / ▶ ao lado do horário.</li></ul><p class="small">Só números públicos são buscados na internet: nenhum dado de vocês sai do computador.</p><p><button class="pri" onclick="CF.painelCotacoes()">Abrir as cotações</button></p>`],
      ['metas', 'Metas e compras grandes', `<p>Cada meta tem o <b>próprio dinheiro</b>: use <b>Guardar</b> quando separar um valor de verdade (numa poupança, CDB, Tesouro…) e <b>Retirar</b> quando usar. No <b>Plano da sobra</b>, o "no máximo por mês" de cada meta limita quanto ela recebe; o resto segue para a próxima. A reserva fica numa aplicação que dá para resgatar a qualquer dia (Tesouro Selic, CDB de liquidez diária).</p><p><b>Plano da sobra.</b> Diz para onde vai o dinheiro que sobra no mês (depois das contas e, se houver, das dívidas): <b>1º reserva de emergência</b> → <b>as metas</b>, na ordem da lista (▲▼ para mudar) → <b>investimentos de longo prazo</b> (o que passar das metas). As contas do ano (12 avos) saem antes. A tabela mostra quanto vai para cada uma neste mês e quando cada meta completa; depois dos meses da planilha, a data é <i>estimada</i> pela média das últimas sobras.</p>
        <ul><li>Em cada meta, <b>No máximo por mês</b> (opcional) limita quanto ela recebe; o resto segue para a próxima. Útil para ir juntando para duas coisas ao mesmo tempo.</li><li><b>Separar o de [mês]</b> (também no aviso do Este mês): quando separarem o dinheiro de verdade, confirmem os valores e o app registra em cada meta. O que já foi separado no mês não é pedido de novo.</li><li>Prefere organizar sozinho? <b>Desligar</b> no canto do quadro; aí vale o "Guardo por mês" de cada meta.</li><li>São sugestões de organização, não recomendação de investimento: a reserva costuma ficar onde dá para resgatar a qualquer dia; para o longo prazo, vale conversar com o banco ou um especialista.</li></ul>
<p>As contas do ano, as metas e as compras grandes aparecem <b>fechadas, como sanfona</b>: no título já se vê o principal (quanto falta, a porcentagem guardada, o caminho mais barato). Clique para abrir e editar; abrir um fecha os outros do mesmo bloco.</p><p><b>Contas do ano (12 avos).</b> São as contas que chegam uma vez por ano: IPVA, licenciamento, seguro, revisão do carro, IPTU, material escolar, presentes de fim de ano… Para cada uma, informe <b>o mês em que vence</b> e <b>quanto pagou da última vez</b>, mais o aumento esperado (ex.: 5%). Se a conta já estiver lançada na planilha (escolha em <b>Linha da planilha</b>), o app usa esse valor. O app mostra quanto separar por mês até o vencimento, e o total aparece no <b>Este mês</b> como lembrete. Separou o dinheiro? Clique em <b>Separar</b>. Pagou a conta? Clique em <b>Paguei / retirar</b>. Se a conta ainda não está na planilha, o botão <b>Lançar</b> coloca o valor estimado no mês certo, para o plano já contar com ela. Se venderem o carro, é só excluir IPVA, seguro e manutenção daqui.</p>
        <p><b>Metas com dinheiro separado.</b> Cada meta (reserva de emergência, viagem, investimento…) tem o próprio saldo. Quando vocês separarem dinheiro de verdade (numa poupança, CDB, Tesouro, caixinha do banco), clique em <b>Guardar</b> e informe o valor; quando usarem, clique em <b>Retirar</b>. O app não mexe na conta do banco, só anota. O botão <b>Histórico</b> mostra cada entrada e saída, e dá para apagar um registro errado.</p>
        <p>Em <b>Guardo por mês</b> e <b>Rende</b>, o app calcula em que mês a meta fica completa. "Rende" é o rendimento <b>já sem o imposto</b>: aplicações seguras ligadas ao CDI rendem hoje por volta de 11% a 12% ao ano líquido; a poupança rende menos (cerca de 6% a 8%).</p>
        <p><b>Compras grandes (imóvel, terreno, carro novo).</b> Clique em <b>+ Planejar uma compra grande</b>, escolha o tipo (o app já preenche taxas típicas) e informe o preço de hoje, quanto já têm e quanto conseguem guardar por mês. Aparecem três caminhos lado a lado:</p>
        <ul><li><b>Juntar e pagar à vista</b>: demora mais, mas não paga juros. O dinheiro guardado rende enquanto isso, e o preço do bem também sobe.</li>
        <li><b>Juntar a entrada e financiar</b>: compra antes, mas paga juros sobre o resto. O banco costuma exigir 20% de entrada (imóvel) e a parcela não deve passar de 30% da renda.</li>
        <li><b>Financiar já</b>: só aparece se o que vocês já têm cobre a entrada.</li></ul>
        <p>O selo <b>Mais barato</b> marca o menor custo total, e <b>Mais rápido</b> marca quem compra primeiro. No imóvel, informe o <b>aluguel</b> que pagam: enquanto juntam dinheiro, o aluguel também é um custo, e às vezes isso muda a resposta. <b>SAC</b>: a parcela começa mais alta e vai caindo, e o total de juros é menor. <b>Price</b>: a parcela é sempre igual. O botão <b>Criar meta com a entrada</b> cria uma meta para começar a separar o dinheiro.</p>
        <p class="small">São estimativas para comparar caminhos, não recomendação financeira. Antes de assinar, peçam ao banco a simulação com o <b>CET</b> (custo efetivo total, com seguros e taxas) e comparem pelo menos dois bancos.</p>`],
      ['importar', 'Importar fatura do cartão', `<p>Em vez de digitar compra por compra, o app lê o arquivo da fatura e lança tudo no cartão certo.</p><ol><li>No app ou site do banco, abra a fatura e baixe em <b>OFX</b> (melhor) ou <b>CSV</b>. No Nubank, o arquivo vem com o dia do vencimento no nome (ex.: Nubank_2026-12-13.ofx).</li><li>Aqui, toque em <b>📥 Importar fatura</b> (aba Cartões, no cartão) ou em <b>📥 Importar</b> (barra de cima da aba Meses, ou tecla I) e escolha o arquivo na janela. Depois de lançar, o app volta para a aba Meses.</li><li>Confira a lista: o app mostra o total e diz se <b>confere</b> com a fatura, escolhe a categoria de cada compra (dá para trocar — ele lembra da próxima vez) e reconhece as <b>parcelas</b> (ex.: "Parcela 3/10" vira um parcelamento com as próximas parcelas já nos meses seguintes).</li><li>Toque em <b>Lançar</b>.</li></ol><p><b>PDF da fatura (o que chega por e-mail):</b> pode usar direto — o app lê o PDF aqui mesmo, sem internet e sem mandar para site nenhum. Ele separa as compras, ignora as "parcelas das próximas faturas" (o app já calcula essas sozinho) e o pagamento da fatura anterior, inclui os encargos (IOF/juros) e confere com o total da fatura. Reconhece o cartão pelo final (ex.: final 1234) e usa a categoria que o banco escreve (restaurante, saúde…) como pista. Já testado com as faturas do <b>Nubank</b>, <b>Itaú</b>, <b>Bradesco/Amazon</b>, <b>C&A Pay</b> e <b>Mercado Pago</b>; outros bancos costumam funcionar, porque quase toda fatura tem data, loja e valor na mesma linha. O PDF precisa estar <b>sem senha</b>: se tiver, abra e use <b>Imprimir → Salvar como PDF</b> e importe o arquivo novo. Não use sites de conversão: eles recebem a fatura inteira.</p><p><b>Se algo não bater:</b> quando a soma das compras não confere com o total da fatura (ou o app não acha o total), aparece um aviso amarelo: confira a lista antes de lançar ou use o arquivo <b>OFX ou CSV</b> do banco, que é sempre exato. O app também avisa se a fatura for de um cartão (final) diferente do escolhido.</p><p><b>Arquivos aceitos:</b> OFX (o melhor) ou CSV — inclusive o CSV do Nubank (date, title, amount). A compra é reconhecida por <b>data + valor + loja</b>, então a mesma fatura em arquivos diferentes (o PDF, o OFX ou o CSV do banco) não duplica. Arquivos feitos por <b>sites de conversão</b> não são aceitos: podem vir incompletos (um deles perdeu um pedágio) — use o PDF original. Nomes que vêm grudados com a cidade ("PADARIA PAOSAO PAUL") são limpos sozinhos, e o vencimento é lido do nome do arquivo (ex.: 2026-12-13).</p><p><b>O que o app faz sozinho:</b> ignora o <b>pagamento da fatura anterior</b>; desconta <b>estornos</b>; deixa desmarcado o que <b>já está no controle</b> (ex.: a linha da Netflix com o mesmo valor, ou a parcela de uma compra já lançada) e o que <b>já foi importado</b> antes — dá para importar o mesmo arquivo duas vezes sem duplicar. <b>Apagou as linhas por engano?</b> É só importar o arquivo de novo: o "já importado" só vale enquanto a compra continua no controle (não precisa excluir o cartão). A fatura entra no mês de planejamento em que ela é paga (fatura que vence em dezembro entra em novembro, como as outras contas). Se o arquivo trouxer o fechamento e o vencimento, o app oferece atualizar os dias do cartão.</p><p><b>Recorrentes e parcelas valem para o futuro:</b> marque <b>↻ Cobrança todo mês</b> nas assinaturas e mensalidades (streaming e assinaturas já vêm marcados): a compra vira uma linha que aparece em <b>todos os meses</b>, inclusive nos que forem incluídos depois. Se o preço mudar, a importação seguinte atualiza <b>daquele mês em diante</b> (os meses anteriores ficam com o preço antigo). Cada <b>parcela</b> (ex.: 3/10) vira um parcelamento que preenche os meses seguintes até a última, e entra no <b>comprometido</b> do cartão (aba Cartões). As parcelas que vieram da planilha original já foram convertidas em parcelamentos; quando a fatura mostrar a contagem certa (ex.: 7/10), o app acerta sozinho.</p><p><b>Nome e ordem:</b> cada compra vira uma linha com o <b>nome da loja</b> (encurtado para caber na coluna Item; dá para corrigir na lista). Compras na mesma loja no mesmo mês somam na mesma linha, e no mês seguinte a mesma linha é reaproveitada. A <b>categoria</b> fica guardada em cada linha e alimenta o "Para onde vai o dinheiro". A lista e os cartões ficam sempre nesta ordem: <b>1º parceladas, 2º cobranças de todo mês, 3º à vista</b>. <b>Previsto:</b> se o cartão tinha um valor só estimado naquele mês, marque "Zerar o que estava só previsto" para o valor real tomar o lugar (sem contar duas vezes). Fatura importada antes no formato antigo (linhas por categoria)? Ao abrir o mesmo arquivo, use <b>Refazer com o nome de cada loja</b>.</p>`],
      ['extrato', 'Importar o extrato da conta corrente', `<p>O extrato mostra o que saiu e entrou na conta (Pix, boletos, débito, salário). Em vez de marcar tudo à mão, importe o extrato do mês: o app faz o trabalho e vocês só conferem.</p>
<ol><li>Baixe o extrato no app do banco: <b>PDF</b> (Nubank, Itaú…) ou <b>OFX/CSV</b>. O PDF precisa estar sem senha.</li><li>Na aba <b>Meses</b>, toque em <b>📥 Importar</b> (barra de cima da tabela) e escolha o arquivo na janela. O app percebe sozinho que é um extrato.</li><li>Confira a lista e toque em <b>Lançar</b>.</li></ol>
<p><b>O que o app faz com cada movimento:</b></p><ul>
<li><b>Contas do mês</b> (luz, condomínio, internet, parcela do carro…): reconhece pelo valor, pela data e pelo nome (a Enel é a conta de Luz, a Sabesp é a Água…) e marca como <b>paga</b> com o valor de verdade.</li>
<li><b>Fatura do cartão</b>: o pagamento da fatura marca a fatura toda do cartão como paga.</li>
<li><b>Acordo de dívida negativada</b> (Serasa, feirão): um Pix para o credor de uma dívida da aba Dívidas (ex.: Itaú, Mercado Pago, 99Pay), num valor que cabe num acordo, vem como <b>"Acordo …"</b>. Ao lançar, a dívida fica <b>quitada</b> com a data e o valor pagos, sai da fila e a saída entra no resumo do mês. Se o valor bater certinho com a fatura do cartão do mesmo banco, o app sugere a fatura; troque na lista se for o acordo.</li>
<li><b>⇄ Transferência entre as contas de vocês</b> (ex.: um de vocês passou dinheiro da própria conta para a conta do outro): não entra — não é renda nem gasto. O app reconhece pelos nomes da família, e a opção também está na lista de cada movimento.</li>
<li><b>Salário e entradas previstas</b>: marca como <b>recebido</b>. Quando vocês escolhem à mão de onde veio uma entrada (ex.: o TED da empresa é o salário), o app aprende para os próximos meses.</li>
<li><b>Débito e Pix do dia a dia</b> (farmácia, mercado, Pix para pessoas, saque): vão para o bloco <b>Despesas (débito e Pix)</b>, uma linha por categoria, já como pagos. A categoria pode ser trocada na lista, e o app aprende.</li>
<li><b>Ficam de fora</b> (desmarcados): transferências entre as contas de vocês, o Pix no Crédito (já vai para a fatura do cartão), rendimento e depósito do próprio dinheiro vivo. Se algum for renda de verdade, marque a caixinha e escolha "Entrada extra".</li></ul>
<p><b>Dinheiro que entra de outras pessoas — a pergunta é uma só: esse dinheiro mudou o que é de vocês?</b></p><ul>
<li><b>Sim, é renda</b> (bico, venda, um trabalho de babá) → <b>Entrada extra</b>.</li>
<li><b>Alguém devolveu algo que vocês pagaram</b> (comprou para a pessoa no cartão e ela pagou de volta) → <b>Devolução / reembolso</b>: entra na linha "Reembolsos e devoluções", separada da renda.</li>
<li><b>Não, só passou pela conta</b> (pagou o imposto do pai e ele devolveu; recebeu o aluguel da casa do pai e sacou para entregar) → <b>↔ Dinheiro de passagem</b>: fica de fora, e <b>o que saiu também</b> fica de fora. O app procura esses pares sozinho: um valor que entra e outro parecido que sai em poucos dias, ou saques logo depois. Se voltou um pouco a mais (o pai devolveu R$ 261 de um imposto de R$ 260,07), escolha <b>"Passagem, mas a diferença fica com vocês"</b>: só a diferença entra. Se parte foi entregue em dinheiro vivo (entrou R$ 2.200, sacou R$ 2.000 e completou R$ 200 da carteira), deixe tudo como passagem.</li></ul>
<p><b>Salário, 13º, férias e PLR:</b> o salário que cai no valor previsto é marcado como recebido. Se vier <b>mais</b> (salário + 13º, férias ou PLR no mesmo depósito), o app separa: o valor de sempre fica no salário e o resto vai para a linha <b>"13º, férias e PLR"</b> (em Receitas). Entre 20/11 e 20/12, uma entrada de mais ou menos metade do salário é sugerida como <b>13º</b> (1ª ou 2ª parcela). Se ela vier de uma conta de vocês mesmos (o salário que cai em outro banco e é transferido), vem desmarcada, com a pergunta, para não confundir com transferência comum. No mês depois das férias o salário vem menor: o app marca com o valor real e encerra, sem achar que ainda falta receber. Depois de reconhecer a empresa uma vez, ele acha o salário dela sozinho, mesmo com valor diferente.</p>
<p>Pix recebido de alguém que o app não conhece vem <b>desmarcado</b>, perguntando "O que é?". Depois que vocês escolhem uma vez, o app <b>lembra por pessoa</b> nos próximos extratos.</p>
<p><b>Qual mês?</b> O mesmo virar de mês do app (⚙️ Configurações → <b>Dia em que o mês vira</b>). Com o dia 20, por exemplo, um gasto de 25/11 conta para novembro e um de 10/11 conta para outubro. Movimentos de meses fora do controle (já arquivados) ficam de fora.</p>
<p><b>Sem duplicar, sem esconder:</b> o extrato é a história real do dinheiro. Importar o mesmo extrato de novo não lança nada repetido, mas <b>mostra tudo</b>: o que já foi lançado aparece esmaecido em <b>"Já lançados antes"</b>, dizendo onde está (ex.: "Luz · Nov/26"). Se um lançamento foi <b>apagado</b> (ex.: a linha do 13º), ele volta como novo para lançar de novo; e qualquer linha esmaecida pode ser marcada para <b>lançar de novo</b> (o app avisa para conferir). O que ficou de fora na vez anterior aparece em <b>"Ficaram de fora na importação anterior"</b>, para marcar se mudar de ideia. Se algo já tinha sido lançado à mão (mesmo valor, data parecida), vem desmarcado com o aviso "parece já lançado à mão".</p>`],
      ['ir', 'Imposto de Renda', `<p>Em <b>Mais ▾ → Imposto de Renda</b> fica o quadro do Imposto de Renda. Ele mostra a renda tributável de cada um pela planilha e se fica até R$ 5 mil por mês (sem imposto desde 2026), entre R$ 5 mil e R$ 7.350 (imposto reduzido) ou acima. Lembra quando costuma ser o prazo e traz uma lista de documentos para ir guardando durante o ano; marque cada um quando tiver em mãos.</p><p>Quem precisa declarar é definido pela Receita todo ano (renda, bens, investimentos…). O app ajuda a conferir, mas a palavra final é do programa da Receita ou de um contador.</p>`],
      ['backup', 'Configurações', `<p>A engrenagem ⚙️ abre o menu de <b>Configurações</b>: uma linha por assunto (nomes da família, blocos e cartões, cores, categorias, celular e computador, pasta, ícone, PIN, backup, cópias, manual e começar do zero). Toque numa linha para abrir; <b>‹ Configurações</b> volta ao menu.</p><p><b>📅 Dia em que o mês vira:</b> o mês do controle não segue o calendário; ele vira num dia escolhido, para cada conta ficar no mesmo mês do salário que paga por ela (ex.: salários em 30/11 e 05/12 → o mês vira no dia 20, e tudo de 20/11 a 19/12 conta como novembro). Esse dia decide o <b>mês atual</b>, quando os avisos olham o mês seguinte e em que mês entra cada movimento do extrato. O app <b>sugere o dia</b> pelos salários cadastrados (uns 10 dias antes do primeiro dinheiro do ciclo; quem recebe sem data fixa fica com o dia 1, o mês do calendário). Trocar o dia não muda o que já foi lançado.</p><p><b>Tudo salva sozinho</b> neste aparelho. O app também guarda <b>cópias automáticas</b> (as últimas 30): ao abrir, antes de atualizar, antes de arquivar um mês e antes de restaurar. Em <b>Cópias automáticas</b>, "Voltar para esta" desfaz tudo até aquele momento. O <b>backup (.json)</b> é o arquivo para guardar fora do aparelho ou restaurar depois; a <b>planilha (.xlsx)</b> e o <b>.csv</b> saem sem senha, guarde com cuidado.</p><p><b>Blocos e cartões:</b> em ⚙️ → <b>Blocos e cartões</b>, o lápis ✏️ de cada bloco muda o nome ou exclui; nos cartões, abre os <b>Dados do cartão</b> (dias, limite, dono), que também ficam na aba <b>Cartões</b>. Ao excluir um bloco com contas, dá para mover as contas para outro bloco. Receitas, Custos fixos, Dívidas e o carro não se excluem, só mudam de nome. <b>Nomes da família:</b> trocar um nome troca também nos cartões e nas linhas.</p><p><b>⇄ Envio direto para o Google Drive (computador):</b> instale o <b>Google Drive para computador</b> (grátis). Ele cria uma unidade no computador (normalmente <b>G:</b>). Em <b>⇄ Celular e computador → Enviar</b> → <b>⚙️ Deixar o envio direto</b>, escolha a pasta <b>G:\\Meu Drive\\envio</b>. Daí em diante, <b>Enviar agora</b> grava o arquivo lá e o Drive sobe sozinho, sem baixar e subir. Para receber no computador, o botão <b>📥 Receber o mais novo da pasta envio</b> pega o último arquivo que veio do celular. Dá também para colar o <b>link da sua pasta envio</b> do site do Drive: o botão <b>Abrir o Google Drive</b> passa a abrir direto nela.</p><p><b>📁 Pasta do controle</b> (no computador): escolha uma vez uma pasta só para o controle (ex.: Documentos → Controle Financeiro, ou uma pasta dentro do <b>Google Drive para computador</b>, que aparece sozinha no Drive do celular). Backups, envios e a cópia antes de apagar vão sempre para ela, em vez de Downloads. Fica na tela de boas-vindas e em ⚙️ Configurações.</p><p><b>⇄ Celular e computador.</b> Cada aparelho guarda os seus dados. Um botão só, no menu (no computador, no topo, com o desenho de um computador e um celular; no celular, no menu ☰), abre duas opções: <b>📤 Enviar deste aparelho</b> e <b>📥 Receber neste aparelho</b>. O caminho é o <b>Google Drive</b> da sua conta Google (o WhatsApp do celular guarda os arquivos numa pasta escondida, por isso não serve). <b>Enviar do computador:</b> salve o arquivo (vai para a pasta do controle) e arraste-o para o Google Drive (botão "Abrir o Google Drive"); se a pasta do controle está dentro do <b>Google Drive para computador</b>, isso é automático. <b>Enviar do celular:</b> "Salvar no Google Drive" → Drive → Salvar. <b>Receber no celular:</b> 📥 Receber → no seletor, <b>☰ → Drive</b> → o arquivo mais novo (sem o app Google Drive, o app mostra o link para instalar). <b>Receber no computador:</b> baixe o arquivo do Google Drive e escolha-o em 📥 Receber. O arquivo é <b>.txt</b> e o app carrega sozinho (não precisa copiar nada). Antes de trocar, o app mostra as datas, <b>avisa em vermelho</b> se o aparelho tem alterações mais novas e guarda uma cópia automática; com PIN, o arquivo vai trancado. Regra do bastão: <b>quem recebe fica igual a quem mandou</b>. Num aparelho novo, o <b>Receber</b> já está na tela de boas-vindas, sem preencher nada.</p><p>O botão <b>⚙️</b> no topo (antes chamado "Backup") abre uma <b>gaveta pela direita</b> (feche no <b>✕</b>, com Esc ou, no celular, com o voltar) e reúne: <b>📌 Ícone na área de trabalho</b> (com o passo a passo do Edge), <b>PIN ou senha</b>, <b>backup</b> (baixar e restaurar), cópias automáticas e <b>Começar do zero</b>.</p><p><b>Começar do zero</b> pede para escrever APAGAR e apaga tudo deste navegador. Se o app estiver aberto em <b>outra janela</b> (a do ícone e uma aba, por exemplo), ela também recomeça sozinha e <b>não grava os dados antigos de volta</b>. O ícone da área de trabalho continua: ele é só a porta, não guarda dados.</p><p><b>O mais importante: o arquivo meus-dados.json.</b> Ele deve ficar na pasta do app (Documentos → ControleFinanceiro), e não em Downloads. O aviso "Seus dados estão só no navegador" tem o botão <b>Proteger agora</b>, que mostra o passo a passo.</p><p><button class="pri" onclick="CF.guiaArquivo()">Abrir o passo a passo do arquivo</button></p><ul><li>Tudo salva sozinho. O app guarda as <b>30 últimas cópias automáticas</b> (Backup → Cópias automáticas → Voltar para esta).</li><li><b>Guardar os dados num arquivo</b>: cria o meus-dados.json. Se ficar numa pasta do OneDrive, também fica na nuvem.</li>
        <li><b>Começar do zero (apagar tudo)</b>: apaga todos os dados, o histórico, as cópias automáticas e o PIN deste aparelho, e abre o app como na primeira vez. Pede confirmação (escrever APAGAR) e oferece baixar um backup antes.</li><li><b>Baixar backup (.json)</b>: uma cópia para guardar em outro lugar. <b>Baixar planilha do Excel (.xlsx)</b>: tudo em abas.</li><li>Use o app em <b>uma janela só</b>. Se abrir duas, a segunda fica só para leitura.</li><li><b>Começar do zero</b> (Backup): monta um controle novo pelo assistente. O atual vira uma cópia automática.</li></ul>`],
      ['senha', 'PIN, senha e privacidade', `<ul><li><b>Alto contraste</b> (botão ◐): fundo preto, letras brancas e amarelas. Todos os botões do topo, inclusive o ◐ (para desligar), ficam com <b>ícone e borda brancos</b>, fáceis de achar.</li><li>Ao criar o PIN, cada campo é <b>conferido na hora</b>: fica <b class="pos">verde com ✓</b> quando está certo e <b class="neg">vermelho</b> com o motivo quando não está (ex.: "Não é igual ao de cima"). Há a opção <b>Mostrar o que estou digitando</b>.</li><li><b>Proteger com PIN ou senha</b> (cadeado no topo, ou ⚙️ Configurações): os dados passam a ficar <b>criptografados</b> neste aparelho. Sem o PIN, ninguém consegue ler, nem mexendo no navegador.</li>
        <li>O app <b>bloqueia sozinho</b> depois de alguns minutos sem uso (escolha o tempo em Configurações). O cadeado ou a tecla L bloqueiam na hora.</li><li>Ao ligar a proteção aparece um <b>código de recuperação</b>. Anote: se esquecer o PIN, é com ele que se abre os dados (depois o app pede um PIN novo).</li>
        <li><b>Limpar o navegador:</b> limpar só o "cache" (imagens e arquivos) não apaga nada. Mas <b>"cookies e dados de sites"</b>, "limpar tudo", programas de faxina (tipo CCleaner) ou reinstalar o navegador <b>apagam os dados e o PIN deste aparelho</b>. Por isso, ligue o <b>meus-dados.json</b> (Configurações) numa pasta do computador ou do OneDrive: ele fica fora do navegador. Depois de limpar, é só abrir o app e escolher <b>"Restaurar"</b> no assistente (com o PIN daquele arquivo).</li>
        <li>Sem o PIN e sem o código, não há como recuperar. Só resta <b>apagar tudo deste aparelho</b> e restaurar um backup.</li><li>O <b>backup</b> baixado sai protegido com o mesmo PIN. Para restaurar em outro aparelho, você digita o PIN (ou o código) daquele backup.</li>
        <li>Se o app estiver publicado no GitHub, cada pessoa que abrir o endereço tem o controle dela, no aparelho dela. Ninguém vê os dados de ninguém, nem quem publicou.</li></ul>`],
      ['atalhos', 'Atalhos de teclado', `<p><b>No celular:</b> o botão <b>voltar</b> fecha primeiro o que estiver aberto (o menu em gaveta ou uma janela); só sai do app quando não há nada aberto. Depois de trocar de aba pela gaveta, o voltar leva à aba anterior.</p><table class="tbl ajt"><tbody><tr><th scope="row">Ctrl+K</th><td>Buscar qualquer coisa</td></tr><tr><th scope="row">1 a 8</th><td>Trocar de tela</td></tr><tr><th scope="row">N</th><td>Lançar gasto não previsto</td></tr><tr><th scope="row">C</th><td>Compra no cartão</td></tr><tr><th scope="row">I</th><td>Importar fatura ou extrato</td></tr><tr><th scope="row">← →</th><td>Mês anterior / próximo</td></tr><tr><th scope="row">Ctrl+Z / Ctrl+Y</th><td>Desfazer / refazer</td></tr><tr><th scope="row">L</th><td>Bloquear (com PIN ligado)</td></tr><tr><th scope="row">?</th><td>Este manual</td></tr></tbody></table>`]
    ];
    $('#v-ajuda').innerHTML = `<div class="hero"><div style="flex:1"><span class="tag">Manual</span><h1 style="margin-top:10px">Como usar o Controle Financeiro</h1><p style="margin:6px 0 0">Escolha um assunto. Cada parte é curta.</p></div></div>
      <nav class="card sec ajuda-ind" aria-label="Assuntos do manual">${sec.map(([id, t]) => `<a href="#ajuda" data-aj="${id}">${t}</a>`).join('')}</nav>
      <div class="acc-lista">${sec.map(([id, t, h]) => `<details class="acc ajuda" id="aj-${id}"><summary><span>${t}</span><i aria-hidden="true"></i></summary><div class="acc-corpo">${h}</div></details>`).join('')}</div>`;
    const abrirSo = id => { $$('.acc').forEach(d => { d.open = d.id === 'aj-' + id; }); const el = $('#aj-' + id); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.querySelector('summary').focus({ preventScroll: true }); } };
    $$('.acc').forEach(d => d.addEventListener('toggle', () => { if (d.open) $$('.acc').forEach(o => { if (o !== d) o.open = false; }); }));
    $$('[data-aj]').forEach(a => a.onclick = e => { e.preventDefault(); abrirSo(a.dataset.aj); });
    if (ajudaAlvo) { const id = ajudaAlvo; ajudaAlvo = null; setTimeout(() => abrirSo(id), 30); } else $('#aj-comecar').open = true;
  }

  /* ---------- CARTÕES ---------- */
  const catOpts = (v) => S.cats.map(c => `<option value="${esc(c.id)}" ${c.id === v ? 'selected' : ''}>${esc(c.n)}</option>`).join('');
  function moverLinha(id, gDest) {
    commit(s => { let l = null; s.groups.forEach(g => { const k = g.lines.findIndex(x => x.id === id); if (k >= 0) l = g.lines.splice(k, 1)[0]; }); if (l) s.groups.find(g => g.id === gDest).lines.push(l); },
      '"' + (linha(id)[1] || {}).n + '" movido para ' + S.groups.find(g => g.id === gDest).n);
  }
  function rCartoes() {
    const M = S.months, A = M.includes(H.ativa) ? H.ativa : M[0], cards = S.groups.filter(g => g.cartao);
    const donos = [...new Set([...S.nomes, ...cards.map(g => g.cartao.dono || 'Sem dono')])];
    const dia = d => d ? 'dia ' + d : '<span class="neg">não informado</span>';
    const secao = g => {
      const c = g.cartao, r = CF.resumoCartao(S, g, A, 6), mx = Math.max(...r.faturas.map(x => x.valor), 1), usado = c.limite ? Math.min(100, r.comprometido / c.limite * 100) : 0;
      const falta = !c.fech || !c.venc || c.limite == null, outros = cards.filter(x => x !== g);
      const itens = g.lines.filter(l => !l.pc || CF.entreMeses(l.pc.ini, A) < l.pc.n);
      const fat0 = r.faturas[0] ? r.faturas[0].valor : 0;
      return `<details class="card sec sf g-${esc(g.id)} cartao ${c.cancelado ? 'cancelado' : ''}" data-sf="ct:${esc(g.id)}"><summary class="sf-s"><span class="sf-t"><b style="color:var(--gc)">${esc(g.n)}</b>${c.cancelado ? ' <span class="selo">Cancelado</span>' : ''}<small>Fecha ${dia(c.fech)} · vence ${dia(c.venc)}${c.limite != null ? ' · limite ' + f0(c.limite) : ''}</small></span>
        <span class="sf-v"><small>fatura de ${ml(A)}</small><b>${f(fat0)}</b>${c.limite != null ? `<small class="${r.livre < 0 ? 'neg' : 'pos'}">livre ${f(r.livre)}</small>` : ''}</span><i class="chev" aria-hidden="true"></i></summary>
       <div class="row" style="justify-content:space-between;align-items:flex-start;margin-top:10px"><div></div>
        <div class="row">${c.cancelado ? `<button data-ct-reat="${esc(g.id)}">Reativar</button>` : `<button class="pri" data-ct-compra="${esc(g.id)}">+ Compra</button><button data-ct-cfg="${esc(g.id)}">${ICON.lapis} Dados do cartão</button><button data-ct-imp="${esc(g.id)}">📥 Importar fatura</button><button data-ct-canc="${esc(g.id)}">Cancelar cartão</button>`}<button class="dang" data-ct-del="${esc(g.id)}">${ICON.lixo} Excluir</button></div></div>
       ${c.cancelado ? `<div class="av" style="margin-top:12px">Este cartão foi cancelado: não recebe compras novas. ${r.compras.length ? 'As parcelas que faltam continuam nas faturas até acabar (' + f(r.comprometido) + ').' : 'Não há parcelas pendentes; se quiser, pode excluir.'}</div>` : ''}
       ${falta && !c.cancelado ? `<div class="av" style="margin-top:12px">${ICON.alerta} Falta informar ${[!c.fech && 'o dia de fechamento', !c.venc && 'o dia de vencimento', c.limite == null && 'o limite'].filter(Boolean).join(', ')}. Clique em <b>Dados do cartão</b>.</div>` : ''}
       <div class="grid" style="margin-top:14px">
        <div><h3>Limite comprometido</h3>${c.limite != null ? `<p class="big-n"><b class="${r.livre < 0 ? 'neg' : ''}">${f(r.comprometido)}</b> de ${f(c.limite)}</p><div class="bar big" role="progressbar" aria-valuenow="${Math.round(usado)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${usado}%;${usado > 80 ? 'background:var(--neg)' : ''}"></i></div><p class="small">Livre: <b class="${r.livre < 0 ? 'neg' : 'pos'}">${f(r.livre)}</b></p>` : `<p class="big-n"><b>${f(r.comprometido)}</b> ainda a cobrar</p><p class="small mute">Informe o limite para ver quanto está livre.</p>`}</div>
        <div><h3>Próximas faturas</h3><ul class="faturas">${r.faturas.map(x => `<li><span>${ml(x.ym)}<small>paga em ${nomeMes(nextYm(x.ym))}</small></span><span class="fb"><i style="width:${x.valor / mx * 100}%"></i></span><b>${f(x.valor)}</b></li>`).join('')}</ul></div>
       </div>
       <details class="itens-cartao" ${outros.length && itens.length ? '' : ''}><summary><b>Compras e contas deste cartão</b> <span class="mute small">${itens.length} · toque para ver e mover para outro cartão</span></summary>
        ${itens.length ? `<ul class="list">${itens.map(l => { const p = CF.parcelaDe(l, A); return `<li><span style="flex:1">${esc(l.n)}${p ? ' <span class="xn">' + p + '</span>' : ''}${l.rec ? ' <span class="xn">↻</span>' : ''}<br><small class="mute">${f(CF.valorLinha(l, A))} em ${ml(A)}${l.pc ? ' · ' + l.pc.n + 'x de ' + f(l.pc.valor) : ''}</small></span>${outros.length ? `<label class="small">${ICON.mover}<span class="sr">Mover ${esc(l.n)} para</span><select data-mv="${esc(l.id)}"><option value="">Mover para…</option>${outros.map(o => `<option value="${esc(o.id)}">${esc(o.n)}</option>`).join('')}</select></label>` : ''}</li>`; }).join('')}</ul>` : '<p class="mute">Nenhuma compra neste cartão.</p>'}</details>
      </details>`;
    };
    $('#v-cartoes').innerHTML = `<div class="hero"><div style="flex:1"><h1>Cartões de crédito</h1>
     <p style="margin:6px 0 0">${comoF('cartoes')}</p></div>
     <div class="col"><button class="pri" id="ct-novo">+ Novo cartão</button></div></div>
    ${donos.map(d => { const cs = cards.filter(g => (g.cartao.dono || 'Sem dono') === d); return `<h2 class="dono">${esc(d)} <span class="cont">${cs.length} ${cs.length === 1 ? 'cartão' : 'cartões'}</span></h2>${cs.map(secao).join('') || `<p class="mute">Nenhum cartão de ${esc(d)}. <button class="lnk" data-ct-novo="${esc(d)}">+ Cadastrar</button></p>`}`; }).join('')}`;
    sanfona('ct', null);
    $$('[data-ct-cfg]').forEach(b => b.onclick = () => dadosCartao(b.dataset.ctCfg));
    $$('[data-ct-imp]').forEach(b => b.onclick = () => { impCartao = b.dataset.ctImp; imp = null; janelaImportar(); });
    $$('[data-ct-canc]').forEach(b => b.onclick = () => { const g = S.groups.find(x => x.id === b.dataset.ctCanc), r = CF.resumoCartao(S, g, A, 1);
      confirma('Cancelar ' + g.n + '?', 'O cartão deixa de receber compras novas. ' + (r.compras.length ? 'As ' + r.compras.length + ' compra(s) parcelada(s) que ainda faltam (' + f(r.comprometido) + ') continuam nas faturas até acabar.' : 'Não há parcelas pendentes.') + ' Contas fixas lançadas nele (como assinaturas) param a partir do mês que vem.', 'Cancelar cartão',
        () => commit(s => { const x = s.groups.find(y => y.id === g.id); x.cartao.cancelado = CF.hojeISO(); const prox = nextYm(A); x.lines.forEach(l => { if (!l.pc) { if (l.rec) { l.rec.fim = A; } Object.keys(l.v).forEach(ym => { if (ym >= prox) delete l.v[ym]; }); l.naoRepetir = true; } }); }, 'Cartão cancelado: ' + g.n)); });
    $$('[data-ct-reat]').forEach(b => b.onclick = () => commit(s => { delete s.groups.find(y => y.id === b.dataset.ctReat).cartao.cancelado; }, 'Cartão reativado'));
    $$('[data-ct-del]').forEach(b => b.onclick = () => excluirCartao(b.dataset.ctDel));
    $$('[data-ct-compra]').forEach(b => b.onclick = () => compraCartao(b.dataset.ctCompra));
    $$('[data-mv]').forEach(e => e.onchange = () => { if (e.value) moverLinha(e.dataset.mv, e.value); });
    $('#ct-novo').onclick = () => dadosCartao(null);
    $$('[data-ct-novo]').forEach(b => b.onclick = () => dadosCartao(null, b.dataset.ctNovo));
  }
  /* ✏️ editar um bloco: cartão → dados do cartão; outros → nome e excluir */
  const BLOCOS_FIXOS = ['rec', 'fix', 'div', 'avos'];
  function editarBloco(gid) {
    const g = S.groups.find(x => x.id === gid); if (!g) return;
    if (g.cartao) return dadosCartao(gid);
    const fixo = BLOCOS_FIXOS.includes(g.id) || (g.tipo === 'in' && S.groups.filter(x => x.tipo === 'in').length < 2);
    modal('Editar bloco', `<div class="form"><label>Nome do bloco<input type="text" id="bl-n" value="${esc(g.n)}" maxlength="40"></label></div>
      ${fixo ? '<p class="small mute">Este bloco é parte fixa do controle: dá para trocar o nome, mas não excluir.</p>' : ''}`,
      [{ t: 'Cancelar' }, { t: 'Salvar', c: 'pri', fn: o => { const n = o.querySelector('#bl-n').value.trim(); if (!n) { toast('Dê um nome ao bloco.'); return false; } commit(s => { s.groups.find(x => x.id === gid).n = n; }, 'Bloco renomeado: ' + n); } }],
      (o, fechar) => { if (!fixo) { o.querySelector('.acts').insertAdjacentHTML('afterbegin', `<button class="dang" data-bl-del style="margin-right:auto">${ICON.lixo} Excluir bloco</button>`); o.querySelector('[data-bl-del]').onclick = () => { fechar(); setTimeout(() => excluirBloco(gid), 0); }; } });
  }
  function excluirBloco(gid) {
    const g = S.groups.find(x => x.id === gid); if (!g) return; if (g.cartao) return excluirCartao(gid);
    const outros = S.groups.filter(x => x !== g && x.tipo === g.tipo && !(x.cartao && x.cartao.cancelado)), n = g.lines.filter(l => !l.car).length;
    modal('Excluir ' + g.n + '?', n ? `<p>Este bloco tem <b>${n} linha(s)</b>. O que fazer com elas?</p>
      ${outros.length ? `<label class="chk"><input type="radio" name="ex-o" value="mover" checked><span>Mover para <select id="ex-dest">${outros.map(o => `<option value="${esc(o.id)}">${esc(o.n)}</option>`).join('')}</select></span></label>` : ''}
      <label class="chk"><input type="radio" name="ex-o" value="apagar" ${outros.length ? '' : 'checked'}><span>Apagar junto (saem do planejamento; o que já foi arquivado fica no histórico)</span></label>` : '<p>O bloco está vazio e sai da lista.</p>',
      [{ t: 'Voltar' }, { t: 'Excluir bloco', c: 'dang', fn: o => { const op = n ? o.querySelector('input[name=ex-o]:checked').value : 'apagar', dest = op === 'mover' ? o.querySelector('#ex-dest').value : null;
        commit(s => { const x = s.groups.find(y => y.id === gid); if (dest) s.groups.find(y => y.id === dest).lines.push(...x.lines.filter(l => !l.car)); else x.lines.forEach(l => guardarNoHistorico(s, x, l)); s.groups = s.groups.filter(y => y.id !== gid); }, 'Bloco excluído: ' + g.n + (dest ? ' (linhas movidas para ' + S.groups.find(y => y.id === dest).n + ')' : '')); } }]);
  }
  function novoBloco() {
    modal('Novo bloco', `<p>O que vai ser o bloco novo?</p><div class="col"><button class="pri" data-nb="cartao">💳 Um cartão de crédito</button><button data-nb="out">📋 Um grupo de despesas (ex.: Filhos, Casa da praia)</button><button data-nb="in">💰 Um grupo de receitas (ex.: Aluguéis)</button></div>`, [{ t: 'Cancelar' }], (o, fechar) => {
      o.querySelectorAll('[data-nb]').forEach(b => b.onclick = () => { const t = b.dataset.nb; fechar(); if (t === 'cartao') return setTimeout(() => dadosCartao(null), 0);
        setTimeout(() => modal(t === 'in' ? 'Novo grupo de receitas' : 'Novo grupo de despesas', `<div class="form"><label>Nome<input type="text" id="nb-n" maxlength="40" placeholder="${t === 'in' ? 'ex.: Aluguéis' : 'ex.: Filhos'}"></label></div>`,
          [{ t: 'Cancelar' }, { t: 'Criar', c: 'pri', fn: o2 => { const n = o2.querySelector('#nb-n').value.trim(); if (!n) { toast('Dê um nome ao bloco.'); return false; }
            commit(s => { const g = { id: uid(), n, tipo: t, lines: [] }; const i = t === 'in' ? s.groups.filter(x => x.tipo === 'in').length && s.groups.map(x => x.tipo).lastIndexOf('in') + 1 : Math.max(0, s.groups.findIndex(x => x.id === 'div')); s.groups.splice(i < 0 ? s.groups.length : i, 0, g); }, 'Bloco criado: ' + n); } }]), 0); });
    });
  }
  /* 👥 nomes da família: trocar, incluir, tirar (o nome novo também troca nos cartões e nos nomes das linhas) */
  function editarNomes() {
    const linhaN = (n, i) => `<li><input type="text" data-nm="${i}" data-orig="${esc(n)}" value="${esc(n)}" style="flex:1" aria-label="Nome ${i + 1}"><button class="lixo" data-nmx="${i}" aria-label="Tirar ${esc(n)}">${ICON.lixo}</button></li>`;
    modal('👥 Nomes da família', `<ul class="list" id="nm-l">${S.nomes.map(linhaN).join('')}</ul><button class="lnk" id="nm-add">+ Incluir pessoa</button>`,
      [{ t: 'Cancelar' }, { t: 'Salvar', c: 'pri', fn: o => {
        const its = [...o.querySelectorAll('[data-nm]')].map(i => ({ de: i.dataset.orig || '', para: i.value.trim() })).filter(x => x.para);
        if (!its.length) { toast('Deixe pelo menos um nome.'); return false; }
        commit(s => { const troca = its.filter(x => x.de && x.de !== x.para); s.nomes = [...new Set(its.map(x => x.para))].slice(0, 6);
          const re = de => new RegExp('(^|[^\\p{L}])' + de.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=$|[^\\p{L}])', 'gu');
          troca.forEach(({ de, para }) => s.groups.forEach(g => { if (g.cartao && g.cartao.dono === de) g.cartao.dono = para; g.n = g.n.replace(re(de), '$1' + para); g.lines.forEach(l => { l.n = l.n.replace(re(de), '$1' + para); }); })); }, 'Nomes atualizados');
      } }], o => {
        o.querySelector('#nm-add').onclick = () => { const ul = o.querySelector('#nm-l'), i = ul.children.length; ul.insertAdjacentHTML('beforeend', linhaN('', i)); ul.lastElementChild.querySelector('input').dataset.orig = ''; ul.lastElementChild.querySelector('input').focus(); };
        o.addEventListener('click', e => { const x = e.target.closest('[data-nmx]'); if (x) x.closest('li').remove(); });
      });
  }
  function excluirCartao(gid) {
    const g = S.groups.find(x => x.id === gid), outros = S.groups.filter(x => x.cartao && x !== g && !x.cartao.cancelado), n = g.lines.length;
    modal('Excluir ' + g.n + '?', n ? `<p>Este cartão tem <b>${n} compra(s) ou conta(s)</b> lançadas. O que fazer com elas?</p>
      ${outros.length ? `<label class="chk"><input type="radio" name="ex-o" value="mover" checked><span>Mover para <select id="ex-dest">${outros.map(o => `<option value="${esc(o.id)}">${esc(o.n)}</option>`).join('')}</select></span></label>` : ''}
      <label class="chk"><input type="radio" name="ex-o" value="apagar" ${outros.length ? '' : 'checked'}><span>Apagar junto (saem do planejamento e das faturas; o que já foi arquivado fica no histórico)</span></label>
      <p class="small mute">Se o cartão só foi cancelado mas ainda tem parcelas a pagar, use <b>Cancelar cartão</b> em vez de excluir.</p>` : '<p>O cartão não tem compras lançadas e sai da lista.</p>',
      [{ t: 'Voltar' }, { t: 'Excluir cartão', c: 'dang', fn: o => { const op = n ? o.querySelector('input[name=ex-o]:checked').value : 'apagar', dest = op === 'mover' ? o.querySelector('#ex-dest').value : null;
        commit(s => { const x = s.groups.find(y => y.id === gid); if (dest) s.groups.find(y => y.id === dest).lines.push(...x.lines); else x.lines.forEach(l => guardarNoHistorico(s, x, l)); s.groups = s.groups.filter(y => y.id !== gid); }, 'Cartão excluído: ' + g.n + (dest ? ' (compras movidas para ' + S.groups.find(y => y.id === dest).n + ')' : '')); } }]);
  }
  /* compara nomes sem diferenciar maiúsculas, acentos e espaços ("Luiza Itaú" = "luiza itau") */
  const mesmoNome = (a, b) => { const n = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); return n(a) === n(b); };
  /* fechamento costuma ser ~7 dias corridos antes do vencimento */
  /* quantos dias antes do vencimento a fatura fecha (conferido nas faturas: Nubank e Itaú 7, Mercado Pago 5, Bradesco/Amazon e C&A cerca de 15) */
  const diasAntes = b => { const x = CF.semAcento(b || ''); return /mercado ?pago|mercado ?livre/.test(x) ? 5 : /bradesc|amazon|c&a|\bcea\b/.test(x) ? 15 : 7; };
  const fechSugerido = (v, b) => { const d = parseInt(v, 10); if (!(d >= 1 && d <= 31)) return ''; const f_ = d - diasAntes(b); return String(f_ >= 1 ? f_ : f_ + 30); };
  function sugerirFech(vEl, fEl, bEl) { const upd = () => { const s_ = fechSugerido(vEl.value, bEl && bEl.value); fEl.placeholder = s_ ? 'ex.: ' + s_ + ' (' + diasAntes(bEl && bEl.value) + ' dias antes)' : 'ex.: 25'; if (!fEl.value.trim() && s_ && fEl.dataset.auto !== '0') { fEl.value = s_; fEl.dataset.auto = '1'; } else if (fEl.dataset.auto === '1' && s_) fEl.value = s_; };
    vEl.addEventListener('input', upd); if (bEl) bEl.addEventListener('input', upd); fEl.addEventListener('input', () => { fEl.dataset.auto = '0'; }); }
  function dadosCartao(gid, donoPadrao) {
    const g = gid ? S.groups.find(x => x.id === gid) : null, c = g ? g.cartao : { fech: null, venc: null, limite: null, dono: donoPadrao || S.nomes[0] || '' };
    const banco = g ? (c.banco || g.n.split('—')[0].replace(/^Cart[aã]o\s*/i, '').trim()) : '';
    modal(g ? 'Dados do cartão' : 'Novo cartão', `<div class="form">
      <label>Banco ou nome do cartão<input type="text" id="cc-b" value="${esc(banco)}" placeholder="ex.: Nubank, Itaú, Magalu"></label>
      <label>De quem é<select id="cc-d">${[...new Set([...S.nomes, c.dono].filter(Boolean))].map(n => `<option ${n === c.dono ? 'selected' : ''}>${esc(n)}</option>`).join('')}<option value="__novo">Outra pessoa…</option></select></label>
      <label id="cc-dn" hidden>Nome da pessoa<input type="text" id="cc-dnv"></label>
      <label>Dia de vencimento<input type="text" class="in" id="cc-v" inputmode="numeric" value="${c.venc || ''}" placeholder="ex.: 5"></label>
      <label>Dia de fechamento da fatura<input type="text" class="in" id="cc-f" inputmode="numeric" value="${c.fech || ''}" placeholder="${c.venc ? 'ex.: ' + fechSugerido(c.venc, banco) + ' (' + diasAntes(banco) + ' dias antes)' : 'ex.: 25'}" ${c.fech ? 'data-auto="0"' : ''}></label>
      <label>Limite total (R$)<input type="text" class="in" id="cc-l" inputmode="decimal" value="${c.limite != null ? NUM.format(c.limite) : ''}"></label></div>
      <p class="small mute">O fechamento muda de banco para banco (Nubank e Itaú: 7 dias antes do vencimento; Mercado Pago: 5; Bradesco, Amazon e C&A: cerca de 15). O app sugere pelo nome do banco; confira na fatura. Ao importar a fatura em PDF, o app lê o dia certo e oferece atualizar.</p>`,
      [{ t: 'Fechar' }, {
        t: 'Salvar', c: 'pri', fn: o => {
          const b = o.querySelector('#cc-b').value.trim(); let dono = o.querySelector('#cc-d').value; if (dono === '__novo') dono = o.querySelector('#cc-dnv').value.trim();
          if (!b) { toast('Diga o banco ou o nome do cartão.'); return false; } if (!dono) { toast('Diga de quem é o cartão.'); return false; }
          const ft = o.querySelector('#cc-f').value.trim(), vt = o.querySelector('#cc-v').value.trim(), lt = o.querySelector('#cc-l').value.trim();
          const fe = CF.diaValido(ft), ve = CF.diaValido(vt), li = lt ? CF.lerNumero(lt) : { ok: true, valor: null };
          if ((ft && !fe) || (vt && !ve)) { toast('Os dias vão de 1 a 31.'); return false; } if (!li.ok) { toast('Confira o limite.'); return false; }
          const n = b + ' — ' + dono, igual = S.groups.find(y => y.cartao && y !== g && mesmoNome(y.n, n));
          if (igual) { toast('Já existe o cartão "' + igual.n + '". Use o que já existe (aba Cartões).'); return false; }
          commit(s => {
            const dados = { fech: fe, venc: ve, limite: li.valor, dono, banco: b }; if (g && g.cartao.cancelado) dados.cancelado = g.cartao.cancelado;
            if (!s.nomes.includes(dono)) s.nomes.push(dono);
            if (g) { const x = s.groups.find(y => y.id === g.id); x.n = n; x.cartao = dados; }
            else { const ult = s.groups.map((y, k) => y.cartao ? k : -1).filter(k => k >= 0).pop(), i = ult != null ? ult + 1 : Math.max(0, s.groups.findIndex(y => y.id === 'div')); s.groups.splice(i, 0, { id: uid(), n, tipo: 'out', lines: [], cartao: dados }); }
          }, (g ? 'Cartão atualizado: ' : 'Cartão novo: ') + n);
        }
      }], (o, fechar) => { o.querySelector('#cc-d').onchange = e => { o.querySelector('#cc-dn').hidden = e.target.value !== '__novo'; }; sugerirFech(o.querySelector('#cc-v'), o.querySelector('#cc-f'), o.querySelector('#cc-b'));
        if (g) o.querySelector('.acts').insertAdjacentHTML('afterbegin', `<button class="dang" data-cc-del style="margin-right:auto">${ICON.lixo} Excluir cartão</button>`), o.querySelector('[data-cc-del]').onclick = () => { fechar(); setTimeout(() => excluirCartao(g.id), 0); }; });
  }
  function compraCartao(gid) {
    const cards = S.groups.filter(g => g.cartao && !g.cartao.cancelado); if (!cards.length) return toast('Cadastre um cartão (ativo) primeiro.');
    const g0 = cards.find(g => g.id === gid) || cards[0];
    modal('Compra no cartão', `<div class="form"><label>Cartão<select id="cp-c">${cards.map(g => `<option value="${esc(g.id)}" ${g === g0 ? 'selected' : ''}>${esc(g.n)}</option>`).join('')}</select></label>
      <label>O que foi comprado<input type="text" id="cp-n" placeholder="${esc(exemplos(g0.n).compra || 'Ex.: Tênis, presente')}"></label>
      <label>Valor total (R$)<input type="text" class="in" id="cp-v" inputmode="decimal" placeholder="0,00"></label>
      <label>Em quantas vezes<input type="text" class="in" id="cp-x" inputmode="numeric" value="1"></label>
      <label>Data da compra<input type="date" class="in" id="cp-d" value="${CF.hojeISO()}"></label>
      <label>Categoria<select id="cp-cat">${catOpts('outros')}</select></label></div>
      <p class="small" id="cp-info" aria-live="polite"></p>`,
      [{ t: 'Cancelar' }, {
        t: 'Lançar compra', c: 'pri', fn: o => {
          const g = S.groups.find(x => x.id === o.querySelector('#cp-c').value), n = o.querySelector('#cp-n').value.trim(), v = CF.lerNumero(o.querySelector('#cp-v').value), x = parseInt(o.querySelector('#cp-x').value, 10), d = o.querySelector('#cp-d').value;
          if (!n) { toast('Diga o que foi comprado.'); return false; } if (!v.ok || v.valor <= 0) { toast('Informe o valor total.'); return false; } if (!(x >= 1 && x <= 48)) { toast('Parcelas de 1 a 48.'); return false; } if (!d) { toast('Informe a data.'); return false; }
          const fat = CF.faturaDe(g.cartao, d), parc = CF.fixo(v.valor / x);
          commit(s => { s.groups.find(y => y.id === g.id).lines.push({ id: uid(), n, v: {}, d: null, cat: o.querySelector('#cp-cat').value, pc: { n: x, ini: fat.comp, valor: parc, compra: d, total: v.valor } }); },
            n + ': ' + (x > 1 ? x + 'x de ' + f(parc) : f(parc)) + ', 1ª na fatura de ' + ml(fat.comp));
        }
      }], o => {
        const info = () => {
          const g = S.groups.find(x => x.id === o.querySelector('#cp-c').value), v = CF.lerNumero(o.querySelector('#cp-v').value), x = parseInt(o.querySelector('#cp-x').value, 10) || 1, d = o.querySelector('#cp-d').value;
          if (!d) return; const fat = CF.faturaDe(g.cartao, d);
          o.querySelector('#cp-info').innerHTML = (v.ok && v.valor > 0 ? '<b>' + x + 'x de ' + f(CF.fixo(v.valor / x)) + '</b> · ' : '') + '1ª parcela na fatura de <b>' + ml(fat.comp) + '</b>' + (fat.venc ? ' (vence ' + CF.dataBR(fat.venc) + ')' : '') + (fat.aproximado ? '<br><span class="warn">Sem fechamento e vencimento informados: entrou no mês da compra.</span>' : '') + (() => { const fc = g.cartao && g.cartao.fech, dd = +d.slice(8); if (!fc) return ''; const dist = Math.min(Math.abs(dd - fc), 31 - Math.abs(dd - fc)); return dist <= 1 ? '<br><span class="warn">Compra perto do fechamento (dia ' + fc + '). Como essa data às vezes muda um dia, confira no app do banco em qual fatura entrou.</span>' : ''; })();
          const nome = o.querySelector('#cp-n').value; if (nome && !o.querySelector('#cp-cat').dataset.mexeu) o.querySelector('#cp-cat').value = CF.sugerirCategoria(nome);
        };
        o.querySelectorAll('input,select').forEach(e => e.addEventListener('input', info)); o.querySelector('#cp-cat').addEventListener('change', e => { e.target.dataset.mexeu = 1; }); o.querySelector('#cp-c').addEventListener('change', e => { const g = S.groups.find(x => x.id === e.target.value); o.querySelector('#cp-n').placeholder = exemplos(g && g.n).compra || 'Ex.: Tênis, presente'; }); info();
      });
  }

  /* ---------- BUSCA (Ctrl+K) e ATALHOS ---------- */
  function buscar() {
    const itens = [];
    S.groups.forEach(g => g.lines.forEach(l => itens.push({ t: l.n, s: g.n + (l.cat ? ' · ' + ((S.cats.find(c => c.id === l.cat) || {}).n || '') : ''), ir: () => { location.hash = 'meses'; setTimeout(() => { if (!l.car) editLinha(l.id); else location.hash = 'quitacao'; }, 60); } })));
    S.dividas.forEach(d => itens.push({ t: d.n, s: 'Dívida negativada · ' + f(d.oferta) + ' à vista', ir: () => { location.hash = 'dividas'; } }));
    S.metas.forEach(m => itens.push({ t: m.n, s: 'Meta · ' + f(m.alvo), ir: () => { location.hash = 'metas'; } }));
    S.pend.forEach(p => itens.push({ t: p.t, s: 'Pendência', ir: () => { location.hash = 'painel'; } }));
    S.groups.filter(g => g.cartao).forEach(g => itens.push({ t: g.n, s: 'Cartão', ir: () => { location.hash = 'cartoes'; } }));
    [['Importar fatura ou extrato', 'importar'], ['Relatório do mês (PDF)', 'relatorio'], ['Este mês', 'mes'], ['Painel', 'painel'], ['Meses', 'meses'], ['Cartões', 'cartoes'], ['Dívidas', 'dividas'], ['Metas', 'metas'], ['Simulador E se', 'simulador']].forEach(([t, h]) => itens.push({ t, s: 'Tela', ir: () => { location.hash = h; } }));
    const norm = x => x.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    modal('Buscar', `<input type="text" id="bs-q" placeholder="Digite: drogaria, itaú, cartão, metas…" aria-label="Buscar" autocomplete="off"><ul class="list busca" id="bs-r" role="listbox"></ul>
      <p class="small mute">Atalhos: <b>Ctrl+K</b> buscar · <b>N</b> lançar gasto · <b>C</b> compra no cartão · <b>I</b> importar extrato · <b>←/→</b> mês anterior/próximo · <b>1 a 9</b> trocar de tela (na ordem do menu) · <b>Ctrl+Z / Ctrl+Y</b> desfazer/refazer · <b>?</b> manual</p>`, [{ t: 'Fechar' }], (o, fechar) => {
      const q = o.querySelector('#bs-q'), ul = o.querySelector('#bs-r'); let res = [], at = 0;
      const desenha = () => { const t = norm(q.value.trim()); res = t ? itens.filter(x => norm(x.t + ' ' + x.s).includes(t)).slice(0, 12) : []; at = 0; ul.innerHTML = res.map((x, i) => `<li role="option" data-i="${i}" class="${i === at ? 'on' : ''}" tabindex="-1"><span style="flex:1"><b>${esc(x.t)}</b><br><small class="mute">${esc(x.s)}</small></span></li>`).join('') || (t ? '<li class="mute">Nada encontrado.</li>' : ''); ul.querySelectorAll('[data-i]').forEach(li => li.onclick = () => { fechar(); res[+li.dataset.i].ir(); }); };
      q.oninput = desenha; q.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = Math.max(0, Math.min(res.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1))); ul.querySelectorAll('[data-i]').forEach(li => li.classList.toggle('on', +li.dataset.i === at)); } if (e.key === 'Enter' && res[at]) { fechar(); res[at].ir(); } };
    });
  }
  document.addEventListener('keydown', e => {
    if (!S || document.querySelector('.ov:not(.saindo)')) return;
    const tipo = (e.target.tagName || '').toLowerCase(); if (tipo === 'input' || tipo === 'textarea' || tipo === 'select') return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); buscar(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const telas = ['mes', 'meses', 'cartoes', 'dividas', 'painel', 'metas', 'mercado', 'simulador', 'ir'];
    if (/^[1-9]$/.test(e.key)) { location.hash = telas[+e.key - 1]; return; }
    if (e.key === '?') { location.hash = 'ajuda'; return; }
    if (e.key.toLowerCase() === 'n') { e.preventDefault(); location.hash = 'mes'; setTimeout(() => lancarAvulso('out'), 60); return; }
    if (e.key.toLowerCase() === 'c') { e.preventDefault(); compraCartao(); return; }
    if (e.key.toLowerCase() === 'i') { e.preventDefault(); janelaImportar(); return; }
    if (e.key.toLowerCase() === 'l' && D.protegido()) { e.preventDefault(); bloquearAgora(); return; }
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && (view === 'mes' || view === 'painel')) { const M = S.months, k = M.indexOf(sel) + (e.key === 'ArrowRight' ? 1 : -1); if (k >= 0 && k < M.length) { sel = M[k]; render(); } }
  });

  /* ---------- QUITAÇÃO ---------- */
  function rQuit() {
    const c = S.car, k = S.cons, M = S.months;
    const inp = (o, key, lab, v, hint) => `<label>${lab}<input type="text" class="in" data-q="${o}.${key}" inputmode="decimal" value="${v == null || v === '' ? '' : (key === 'taxa' || key === 'deprec' ? String(v).replace('.', ',') : NUM.format(v))}" placeholder="${hint || ''}"></label>`;
    const jPlano = M.reduce((a, ym) => a + R.car[ym].juros, 0), jSo = CF.jurosSoParcelas(S);
    const idx = M.indexOf(R.quit || M[M.length - 1]), preco = (+c.vendaHoje || 0) * Math.pow(1 - (+c.deprec || 0) / 100, idx + 1);
    const ativas = S.dividas.filter(d => d.st !== 'quitada').length, tCar = c.tem !== false, tCons = k.tem !== false, ordem = [...S.dividas.filter(d => d.st !== 'quitada' && d.prio).map(d => '⚡ ' + d.n), ...R.ordem.map(id => id === 'car' ? nf() : id === 'cons' ? 'consignado' : nomeEmp(id)), S.dividas.length && 'dívidas negativadas'].filter(Boolean);
    const EMPS = S.emps || [];
    const tabelaQuit = () => `<div class="sec card"><h2 style="margin-bottom:12px">Mês a mês</h2><div class="scroll"><table class="tbl"><caption class="sr">Pagamentos da fila de quitação por mês</caption><thead><tr><th scope="col">Competência</th>${tCar ? '<th scope="col">' + esc(NF()) + '<br><small>parcela + adiantamento</small></th>' : ''}${tCons ? '<th scope="col">Consignado<br><small>folha + adiantamento</small></th>' : ''}${EMPS.map(e => '<th scope="col">' + esc(e.n) + '<br><small>parcela + adiantamento</small></th>').join('')}${S.dividas.length ? '<th scope="col">Negativados</th>' : ''}${tCar ? '<th scope="col">Falta: ' + esc(nf()) + '</th>' : ''}${tCons ? '<th scope="col">Falta consignado</th>' : ''}${EMPS.map(e => '<th scope="col">Falta: ' + esc(e.n) + '</th>').join('')}</tr></thead><tbody>
   ${M.map(ym => { const a = R.car[ym], b = R.cons[ym], n = R.neg[ym], qc = tCar && ym === R.quit, qk = tCons && ym === R.quitCons, qe = EMPS.filter(e => R.quitEmp[e.id] === ym && +e.saldo > 0); return `<tr class="${qc || qk || qe.length ? 'q' : ''}"><th scope="row">${ml(ym)}${qc ? ' ✓ ' + esc(nf()) : ''}${qk ? ' ✓ consignado' : ''}${qe.map(e => ' ✓ ' + esc(e.n)).join('')}</th>${tCar ? `<td>${a.parc + a.amo > 0.005 ? f(a.parc) + (a.amo > 0.005 ? ' <span class="pos">+ ' + f(a.amo) + '</span>' : '') : '—'}</td>` : ''}${tCons ? `<td>${b.parc + b.amo > 0.005 ? f(b.parc) + (b.amo > 0.005 ? ' <span class="pos">+ ' + f(b.amo) + '</span>' : '') : '—'}</td>` : ''}${EMPS.map(e => { const x = R.emp[e.id][ym]; return `<td>${x.parc + x.amo > 0.005 ? f(x.parc) + (x.amo > 0.005 ? ' <span class="pos">+ ' + f(x.amo) + '</span>' : '') : '—'}</td>`; }).join('')}${S.dividas.length ? `<td>${n.pagas.length ? f(n.tot) + '<br><small class="mute">' + n.pagas.map(d => esc(d.n)).join(', ') + '</small>' : '—'}</td>` : ''}${tCar ? `<td><b>${f(a.B)}</b></td>` : ''}${tCons ? `<td><b>${f(b.B)}</b></td>` : ''}${EMPS.map(e => `<td><b>${f(R.emp[e.id][ym].B)}</b></td>`).join('')}</tr>`; }).join('')}
   </tbody></table></div></div>`;
    $('#v-quitacao').innerHTML = `<div class="hero"><div style="flex:1"><span class="tag">${ordem.length ? 'Ordem: ' + ordem.map((x, i) => (i + 1) + 'º ' + esc(x)).join(' · ') : 'Nenhuma dívida cadastrada'}</span>
   <h1 style="margin-top:12px">${!ordem.length ? 'Nenhuma dívida na fila <span class="pos">✓</span>' : R.fimNeg ? 'Todas as dívidas quitadas em <span class="pos">' + ml(R.fimNeg) + '</span>' : R.quit ? esc(NF()) + ' quitado em <span class="azul">' + ml(R.quit) + '</span>' : 'Faltam ' + f0(R.Bfim) + ' (' + esc(nf()) + ')'}</h1>
   <p style="margin:8px 0 0">${!ordem.length ? 'A sobra de cada mês vai para o <b>Plano da sobra</b> (aba Metas)' : (+c.pct === 100 ? 'Até lá, toda a sobra' : 'Até lá, ' + c.pct + '% da sobra') + ' vai para a dívida da vez, na ordem acima' + (R.fimNeg ? '; depois, segue o Plano da sobra (aba Metas)' : '')}${c.auto ? '' : ' (no ' + esc(nf()) + ', vale o valor que você digita na aba Meses)'}.${S.reservaPrimeiro ? ' Antes, mantemos ' + f0(S.reserva) + ' guardados.' : ''} ${comoF('quitacao')}</p></div></div>
  <div class="card sec">${trilha()}</div>
  <div class="kpis">
   ${tCar ? `<div class="kpi k-div"><span>${esc(NF())} quitado</span><b>${R.quit ? ml(R.quit) : '—'}</b><small>venda estimada: ${f0(preco)}</small></div>` : ''}
   ${tCons ? `<div class="kpi k-div"><span>Consignado quitado</span><b>${R.quitCons ? ml(R.quitCons) : '—'}</b><small>desconto em folha ${f(k.parcela)}/mês até lá</small></div>` : ''}
   ${tCar ? `<div class="kpi k-in"><span>Juros economizados (${esc(nf())})</span><b class="pos">${R.quit ? f(Math.max(0, jSo - jPlano)) : '—'}</b><small>comparado a pagar só as parcelas</small></div>` : ''}
   ${S.dividas.length ? `<div class="kpi k-out"><span>Negativados</span><b>${ativas - R.negAbertas.length} de ${ativas}</b><small>pagos no período</small></div>` : ''}</div>
  <div class="grid">
   <div class="card"><h3 style="margin-bottom:14px">Regra da sobra</h3>
    ${tCar ? `<div class="seg" role="group" aria-label="Adiantamento do carro" style="margin-bottom:16px"><button data-mode="1" class="${c.auto ? 'on' : ''}" aria-pressed="${c.auto}">Adiantamento automático</button><button data-mode="0" class="${!c.auto ? 'on' : ''}" aria-pressed="${!c.auto}">Eu digito o adiantamento</button></div>` : ''}
    <div class="form">${inp('car', 'pct', 'Quanto da sobra vai para as dívidas (%)', c.pct)}</div>
    <label class="chk"><input type="checkbox" id="rp" ${S.reservaPrimeiro ? 'checked' : ''}><span>Guardar a reserva de ${f0(S.reserva)} <b>antes</b> de adiantar dívidas</span></label>
    <p class="small mute" style="margin:10px 0 0">Em mês apertado, paga-se só a parcela. O % vale para todas as etapas. Negativados são pagos à vista: o dinheiro vai juntando e, quando dá o valor do próximo acordo, ele é pago. Acordo de R$ 0 aparece como "pedir baixa".</p></div>
   ${tCar ? `<div class="card"><h3 style="margin-bottom:14px">${ordem.indexOf(nf()) + 1}º ${esc(NF())}</h3><div class="form">
    ${inp('car', 'saldoBanco', 'Quitação informada pelo banco (R$)', c.saldoBanco, 'estimado: ' + NUM.format(c.saldoBase))}${inp('car', 'taxa', 'Juros (% ao mês)', c.taxa)}${inp('car', 'parcela', 'Parcela (R$)', c.parcela)}</div><p class="small" style="margin:8px 0 0">Juros: no contrato, "taxa de juros mensal". Não sabe? <button class="lnk" data-qcalc="car">Calcular pelas parcelas que faltam</button></p><div class="form" style="margin-top:6px">
    ${inp('car', 'vendaHoje', 'Valor de venda hoje (R$)', c.vendaHoje)}${inp('car', 'deprec', 'Desvalorização por mês (%)', c.deprec)}</div></div>` : ''}
   ${tCons ? `<div class="card"><h3 style="margin-bottom:14px">${ordem.indexOf('consignado') + 1}º Consignado</h3><div class="form">
    ${inp('cons', 'saldo', 'Saldo para quitar em ' + ml(M[0]) + ' (R$)', k.saldo)}${inp('cons', 'parcela', 'Desconto em folha (R$/mês)', k.parcela)}${inp('cons', 'taxa', 'Juros (% ao mês)', k.taxa, '0 = sem juros')}</div>
    <p class="small" style="margin:10px 0 0">Juros: no contrato, "taxa de juros ... % ao mês". Não sabe? <button class="lnk" data-qcalc="cons">Calcular pelas parcelas que faltam</button>. Com juros 0 o app acha que a dívida acaba antes do que acaba de verdade.</p></div>` : ''}
   ${!tCar || !tCons ? `<div class="card"><h3>Tem ${!tCar && !tCons ? 'financiamento ou consignado' : !tCar ? 'financiamento (carro, moto…)' : 'consignado'}?</h3><p class="small">Clique para incluir e depois preencha os valores aqui mesmo. As dívidas negativadas (nome sujo, acordos) entram na aba <b>Dívidas</b>.</p><div class="row">${!tCar ? '<button class="pri" data-qinc="car">+ Incluir financiamento</button>' : ''}${!tCons ? '<button class="pri" data-qinc="cons">+ Incluir consignado</button>' : ''}</div></div>` : ''}
  </div>
  ${secEmprestimos()}
  ${ordem.length ? tabelaQuit() : ''}`;
    ligarEmprestimos();
    $$('[data-q]').forEach(e => e.onchange = () => { const [o, key] = e.dataset.q.split('.'); if (key === 'saldoBanco' && !e.value.trim()) return commit(s => { s.car.saldoBanco = null; }); const v = lerCampo(e); if (v === null) return render(); const rot = (e.closest('label') ? e.closest('label').firstChild.textContent : key).trim(); commit(s => { s[o][key] = key === 'pct' ? Math.max(0, Math.min(100, v)) : v; }, (o === 'car' ? NF() : 'Consignado') + ': ' + rot.toLowerCase() + ' = ' + (key === 'taxa' || key === 'deprec' || key === 'pct' ? String(v).replace('.', ',') : f(v))); });
    $$('[data-qcalc]').forEach(b => b.onclick = () => { const o0 = b.dataset.qcalc, x = S[o0], saldo = o0 === 'car' ? (+x.saldoBanco || +x.saldoBase) : +x.saldo;
      if (!(saldo > 0 && x.parcela > 0)) return toast('Preencha antes o saldo para quitar e a parcela.');
      modal('Calcular os juros', '<p>Veja no app do banco ou no carnê quantas parcelas ainda faltam. O app calcula os juros que fazem ' + f(saldo) + ' virar essas parcelas de ' + f(x.parcela) + '.</p><div class="form"><label>Parcelas que faltam<input type="text" class="in" id="qn" inputmode="numeric"></label></div>', [{ t: 'Cancelar' }, { t: 'Calcular', c: 'pri', fn: o => { const v = o.querySelector('#qn').value; const n = parseInt(v, 10); if (!(n > 0)) return toast('Informe um número.'); const t = CF.taxaImplicita(saldo, x.parcela, n); if (t == null) return toast('Com esses números não dá para calcular. Confira o saldo e a parcela.'); commit(s2 => { s2[o0].taxa = t; }, 'Juros calculados: ' + String(t.toFixed(2)).replace('.', ',') + '% ao mês'); } }]);
    });
    $$('[data-qinc]').forEach(b => b.onclick = () => commit(s => { s[b.dataset.qinc].tem = true; }, b.dataset.qinc === 'car' ? 'Financiamento incluído na fila' : 'Consignado incluído na fila'));
    $('#rp').onchange = e => commit(s => { s.reservaPrimeiro = e.target.checked; }, e.target.checked ? 'Regra: guardar a reserva antes de adiantar dívidas' : 'Regra: adiantar dívidas antes de formar a reserva');
    $$('[data-mode]').forEach(b => b.onclick = () => commit(s => { const a = b.dataset.mode === '1'; if (!a && s.car.auto) { const am = CF.findLine(s, 'amort'); if (am) { am.v = {}; S.months.forEach(ym => { const v = R.car[ym].amo; if (v > 0.005) am.v[ym] = v; }); } } s.car.auto = a; }, b.dataset.mode === '1' ? 'Carro automático' : 'Agora você digita o adiantamento do carro na aba Meses'));
  }

  /* ---------- EMPRÉSTIMOS E FINANCIAMENTOS (lista livre, para qualquer perfil) ---------- */
  const TIPO_EMP_IC = { fin: '🚗', cons: '🏦', pes: '💳', acp: '🤝' };
  const nomeEmp = id => { const e = (S.emps || []).find(x => x.id === id); return e ? e.n : id; };
  function secEmprestimos() {
    const L = CF.ordemEmps(S), M = S.months, A = M.includes(H.ativa) ? H.ativa : M[0];
    const saldoDe = x => x.id === 'car' ? (R.car[A] || {}).B : x.id === 'cons' ? (R.cons[A] || {}).B : (R.emp[x.id][A] || {}).B;
    const parcDe = x => x.id === 'car' ? +S.car.parcela : x.id === 'cons' ? +S.cons.parcela : +x.e.parcela;
    const quitaDe = x => x.id === 'car' ? R.quit : x.id === 'cons' ? R.quitCons : R.quitEmp[x.id];
    const num = (id, k, v, lab) => `<input type="text" class="in" data-epv="${esc(id)}|${k}" inputmode="decimal" value="${v == null || v === '' ? '' : k === 'taxa' ? String(v).replace('.', ',') : NUM.format(v)}" aria-label="${esc(lab)}">`;
    const linha = (x, i) => { const e = x.e, fx = x.fixo;
      return `<tr><td class="dv-ord"><span class="dv-ordi"><button class="mv em-mv" data-epu="${i}" ${i ? '' : 'disabled'} aria-label="Subir ${esc(x.n)}">▲</button><b>${i + 1}º</b><button class="mv em-mv" data-epd="${i}" ${i < L.length - 1 ? '' : 'disabled'} aria-label="Descer ${esc(x.n)}">▼</button></span></td>
        <td data-l="Nome">${fx ? `<b>${TIPO_EMP_IC[x.tipo]} ${esc(x.id === 'car' ? NF() : 'Consignado')}</b><br><small class="mute">valores no quadro acima</small>` : `<input type="text" data-epn="${esc(x.id)}" value="${esc(e.n)}" aria-label="Nome"><br><select data-ept="${esc(x.id)}" aria-label="Tipo">${Object.entries(CF.TIPOS_EMP).map(([k, t]) => `<option value="${k}" ${k === e.tipo ? 'selected' : ''}>${TIPO_EMP_IC[k]} ${t}</option>`).join('')}</select>`}</td>
        <td data-l="Saldo para quitar">${fx ? f(saldoDe(x) != null ? saldoDe(x) : 0) : num(x.id, 'saldo', e.saldo, 'Saldo para quitar')}</td>
        <td data-l="Juros (% ao mês)">${fx ? (String(x.taxa).replace('.', ',') + '%') : num(x.id, 'taxa', e.taxa, 'Juros ao mês')}</td>
        <td data-l="Parcela">${fx ? f(parcDe(x)) : num(x.id, 'parcela', e.parcela, 'Parcela')}${!fx && e.tipo === 'acp' ? `<label class="small dv-ate">1ª parcela<select data-epi="${esc(x.id)}"><option value="">já começou</option>${opts(M, e.ini || '')}</select></label>` : ''}${!fx && e.tipo === 'fin' ? `<label class="small dv-ate">o bem vale ${num(x.id, 'valorBem', e.valorBem, 'Valor do bem')}</label>` : ''}</td>
        <td data-l="Recebe sobra">${fx ? (x.id === 'car' && !S.car.auto ? '<small>você digita</small>' : '✓') : `<label class="chk small"><input type="checkbox" data-epa="${esc(x.id)}" ${e.adiantar !== false ? 'checked' : ''}><span>adiantar</span></label>`}</td>
        <td data-l="Quita em">${quitaDe(x) ? '<b>' + ml(quitaDe(x)) + '</b>' : '<span class="mute">depois do período</span>'}</td>
        <td>${fx ? '' : `<button class="lixo" data-epx="${esc(x.id)}" aria-label="Excluir ${esc(e.n)}" title="Excluir">${ICON.lixo}</button>`}</td></tr>`; };
    const porJuros = L.slice().sort((a, b) => b.taxa - a.taxa).map(x => x.id).join() !== L.map(x => x.id).join();
    return `<div class="card sec emps"><div class="row" style="justify-content:space-between;margin-bottom:6px"><h2>Empréstimos e financiamentos</h2><div class="row">${porJuros && L.length > 1 ? '<button id="em-juros">Ordenar: maior juros primeiro</button>' : ''}<button class="pri" id="em-add">+ Adicionar</button></div></div>
      <p class="small mute" style="margin:0 0 10px">Financiamento, consignado, empréstimo pessoal, cartão parcelado, cheque especial, acordo parcelado… quantos tiverem. A sobra vai para o 1º da lista até quitar, depois para o 2º, e assim por diante (os negativados à vista vêm depois). Juntar pelo <b>maior juros primeiro</b> é o que mais economiza; mudem a ordem com ▲▼. Desmarque <b>adiantar</b> para pagar só as parcelas.</p>
      ${L.length ? `<div class="scroll"><table class="tbl dv emp-t"><caption class="sr">Empréstimos e financiamentos, na ordem da sobra</caption><thead><tr><th scope="col">Ordem</th><th scope="col">Nome</th><th scope="col">Saldo para quitar (${ml(A)})</th><th scope="col">Juros % ao mês</th><th scope="col">Parcela</th><th scope="col">Recebe sobra</th><th scope="col">Quita em</th><th scope="col"><span class="sr">Excluir</span></th></tr></thead><tbody>${L.map(linha).join('')}</tbody></table></div>` : '<p class="mute">Nenhum empréstimo ou financiamento. Se tiverem, toquem em <b>+ Adicionar</b>.</p>'}</div>`;
  }
  function linhaDoEmp(s, e) { let g = s.groups.find(x => x.id === 'div'); if (!g) { g = { id: 'div', n: 'Dívidas', tipo: 'out', lines: [] }; const i = s.groups.findIndex(x => x.tipo === 'out'); s.groups.splice(i < 0 ? s.groups.length : i + 1, 0, g); }
    let l = g.lines.find(x => x.car === 'emp' && x.emp === e.id); if (!l) { l = { id: 'emp_' + e.id, n: e.n, v: {}, d: null, car: 'emp', emp: e.id, cat: 'dividas' }; const iNeg = g.lines.findIndex(x => x.car === 'neg'); g.lines.splice(iNeg < 0 ? g.lines.length : iNeg, 0, l); } l.n = e.n; }
  function novoEmprestimo() {
    const M = S.months, A = M.includes(H.ativa) ? H.ativa : M[0];
    modal('Adicionar empréstimo ou financiamento', `<div class="form">
      <label>Tipo<select id="ne-t">${Object.entries(CF.TIPOS_EMP).map(([k, t]) => `<option value="${k}">${TIPO_EMP_IC[k]} ${t}</option>`).join('')}</select></label>
      <label>Nome<input type="text" id="ne-n" placeholder="ex.: Empréstimo Caixa, Moto, Acordo Inter"></label>
      <label>Saldo para quitar hoje (R$)<input type="text" class="in" id="ne-s" inputmode="decimal">${DICA('No app do banco: "quitar" ou "liquidação antecipada". No acordo parcelado: o que ainda falta pagar.')}</label>
      <label>Parcela (R$)<input type="text" class="in" id="ne-p" inputmode="decimal"></label>
      <label>Juros (% ao mês)<input type="text" class="in" id="ne-j" inputmode="decimal" placeholder="0 = sem juros">${DICA('No contrato: "taxa de juros mensal". Cartão e cheque especial costumam passar de 8% ao mês. Não sabe? Deixe em branco e informe as parcelas que faltam, logo abaixo: o app calcula.')}</label>
      <label>Parcelas que faltam<input type="text" class="in" id="ne-q" inputmode="numeric" placeholder="opcional: calcula os juros">${DICA('Se não souber os juros, informe quantas parcelas faltam: o app calcula.')}</label>
      <label id="ne-ini-l" hidden>1ª parcela em<select id="ne-ini"><option value="">já começou</option>${opts(M, '')}</select></label>
      <label id="ne-b-l">Quanto o bem vale (R$)<input type="text" class="in" id="ne-b" inputmode="decimal" placeholder="opcional"></label>
    </div><label class="chk"><input type="checkbox" id="ne-a" checked><span>A sobra do mês pode <b>adiantar</b> este (desmarque para pagar só as parcelas)</span></label>`,
      [{ t: 'Cancelar' }, { t: 'Adicionar', c: 'pri', fn: o => {
        const q = sel => o.querySelector(sel), t = q('#ne-t').value, n = q('#ne-n').value.trim() || CF.TIPOS_EMP[t].split(' ')[0];
        const lv = sel => { const v = q(sel).value.trim(); if (!v) return null; const r = CF.lerNumero(v); return r.ok && r.valor >= 0 ? r.valor : NaN; };
        if (['#ne-s', '#ne-p', '#ne-j', '#ne-q', '#ne-b'].some(k => Number.isNaN(lv(k)))) { toast('Não entendi um dos valores. Use, por exemplo, 1.500,00.'); return false; }
        const saldo = lv('#ne-s'), parcela = lv('#ne-p'); let taxa = lv('#ne-j'); const nq = lv('#ne-q');
        if (!(saldo > 0) || !(parcela > 0)) { toast('Preencha o saldo para quitar e a parcela.'); return false; }
        if (taxa == null && nq > 0 && CF.taxaImplicita) { const tx = CF.taxaImplicita(saldo, parcela, nq); if (tx != null) taxa = Math.round(tx * 100) / 100; }
        const e = { id: 'e' + uid(), tipo: t, n, saldo, parcela, taxa: taxa || 0 }; if (t === 'acp' && q('#ne-ini').value) e.ini = q('#ne-ini').value; if (t === 'fin' && lv('#ne-b') > 0) e.valorBem = lv('#ne-b');
        if (!q('#ne-a').checked) e.adiantar = false;
        commit(s => { s.emps = s.emps || []; s.emps.push(e); linhaDoEmp(s, e); }, TIPO_EMP_IC[t] + ' ' + n + ' incluído na lista de dívidas' + (taxa ? ' (juros ' + String(e.taxa).replace('.', ',') + '% ao mês)' : ''));
      } }], o => { const t = o.querySelector('#ne-t'), up = () => { o.querySelector('#ne-ini-l').hidden = t.value !== 'acp'; o.querySelector('#ne-b-l').hidden = t.value !== 'fin'; if (t.value === 'acp') o.querySelector('#ne-a').checked = false; }; t.onchange = up; up(); });
  }
  function ligarEmprestimos() {
    const L = CF.ordemEmps(S).map(x => x.id), mover = (i, d) => commit(s => { const o = L.slice(); [o[i], o[i + d]] = [o[i + d], o[i]]; s.ordemDiv = o; }, 'Ordem da sobra: ' + L.map((id, j) => j === i ? L[i + d] : j === i + d ? L[i] : id).map(id => id === 'car' ? NF() : id === 'cons' ? 'Consignado' : nomeEmp(id)).join(' → '));
    $$('[data-epu]').forEach(b => b.onclick = () => mover(+b.dataset.epu, -1)); $$('[data-epd]').forEach(b => b.onclick = () => mover(+b.dataset.epd, 1));
    if ($('#em-add')) $('#em-add').onclick = novoEmprestimo;
    if ($('#em-juros')) $('#em-juros').onclick = () => commit(s => { s.ordemDiv = CF.ordemEmps(S).sort((a, b) => b.taxa - a.taxa).map(x => x.id); }, 'Ordem da sobra: maior juros primeiro');
    const upd = (id, fn, msg) => commit(s => { const e = s.emps.find(x => x.id === id); if (e) { fn(e); linhaDoEmp(s, e); } }, msg);
    $$('[data-epn]').forEach(i => i.onchange = () => { const v = i.value.trim(); if (!v) return render(); upd(i.dataset.epn, e => { e.n = v; }, 'Nome trocado para ' + v); });
    $$('[data-ept]').forEach(i => i.onchange = () => upd(i.dataset.ept, e => { e.tipo = i.value; if (i.value !== 'fin') delete e.valorBem; if (i.value !== 'acp') delete e.ini; }, nomeEmp(i.dataset.ept) + ': tipo ' + CF.TIPOS_EMP[i.value]));
    $$('[data-epv]').forEach(i => i.onchange = () => { const [id, k] = i.dataset.epv.split('|'), v = lerCampo(i); if (v === null) return render(); upd(id, e => { e[k] = v; }, nomeEmp(id) + ': ' + ({ saldo: 'saldo', taxa: 'juros', parcela: 'parcela', valorBem: 'valor do bem' }[k]) + ' ' + (k === 'taxa' ? String(v).replace('.', ',') + '%' : f(v))); });
    $$('[data-epa]').forEach(i => i.onchange = () => upd(i.dataset.epa, e => { if (i.checked) delete e.adiantar; else e.adiantar = false; }, nomeEmp(i.dataset.epa) + (i.checked ? ': a sobra pode adiantar' : ': só as parcelas')));
    $$('[data-epi]').forEach(i => i.onchange = () => upd(i.dataset.epi, e => { if (i.value) e.ini = i.value; else delete e.ini; }, nomeEmp(i.dataset.epi) + ': 1ª parcela ' + (i.value ? ml(i.value) : 'já começou')));
    $$('[data-epx]').forEach(b => b.onclick = () => { const id = b.dataset.epx; confirma('Excluir "' + nomeEmp(id) + '"?', 'Sai da lista de dívidas e a linha dele some da aba Meses (o que já foi marcado como pago nela também).', 'Excluir', () => commit(s => { s.emps = s.emps.filter(e => e.id !== id); s.groups.forEach(g => { g.lines = g.lines.filter(l => !(l.car === 'emp' && l.emp === id)); }); if (s.ordemDiv) s.ordemDiv = s.ordemDiv.filter(x => x !== id); }, nomeEmp(id) + ' excluído')); });
  }

  /* ---------- DÍVIDAS ---------- */
  /* "Para onde vai a sobra": a ordem real do plano e sugestões de oportunidade (desconto grande que o guardado já cobre) */
  function planoDividas() {
    const M = S.months, A = M.includes(H.ativa) ? H.ativa : M[0], abertas = S.dividas.filter(d => d.st !== 'quitada');
    const guard = R.acum[CF.prevYm(A)] != null ? R.acum[CF.prevYm(A)] : +S.saldoInicial || 0, reserva = S.reservaPrimeiro ? +S.reserva || 0 : 0;
    const desc = d => +d.devido ? Math.round((1 - (+d.oferta || 0) / +d.devido) * 100) : 0;
    const passos = [];
    abertas.filter(d => d.prio).forEach(d => passos.push(`⚡ <b>${esc(d.n)}</b> — ${f(+d.oferta || 0)} ${R.pagaEm[d.id] ? 'em <b>' + ml(R.pagaEm[d.id]) + '</b>' : '<span class="mute">(o dinheiro em conta ainda não cobre)</span>'}`));
    R.ordem.forEach(id => { const q = id === 'car' ? R.quit : id === 'cons' ? R.quitCons : R.quitEmp[id], n = id === 'car' ? NF() : id === 'cons' ? 'Consignado' : nomeEmp(id), ic = id === 'car' ? '🚗' : id === 'cons' ? '🏦' : TIPO_EMP_IC[(S.emps.find(e => e.id === id) || {}).tipo] || '💳';
      passos.push(`${ic} <b>${esc(n)}</b> — quita ${q ? 'em <b>' + ml(q) + '</b>' : '<span class="mute">depois do período</span>'}`); });
    const resto = abertas.filter(d => !d.prio); if (resto.length) passos.push(`📋 <b>Negativados</b> (${resto.length}) — ${resto.map(d => esc(d.n) + ' ' + (R.pagaEm[d.id] ? ml(R.pagaEm[d.id]) : '—')).join(' · ')}`);
    // sugestão: desconto ≥ 60% e o guardado (sem mexer na reserva) já paga; ou prazo chegando
    const sug = abertas.filter(d => !d.prio && +d.oferta > 0 && ((desc(d) >= 60 && guard - reserva >= +d.oferta) || (d.ate && d.ate >= new Date().toISOString().slice(0, 10) && (!R.pagaEm[d.id] || R.pagaEm[d.id] > compDaData(d.ate))))).sort((a, b) => desc(b) - desc(a));
    if (!passos.length && !sug.length) return '';
    return `<div class="card sec dv-plano"><h2>Para onde vai a sobra</h2><p class="small mute" style="margin:2px 0 10px">A ordem do plano, mês a mês. Para pular a fila, marque ⚡ <b>Oportunidade</b> numa dívida: ela é paga antes do carro e do consignado assim que o dinheiro em conta cobrir${reserva ? ' (sem passar da reserva de ' + f(reserva) + ')' : ''}.</p>
      <ol class="dv-passos">${passos.map(p => `<li>${p}</li>`).join('')}</ol>
      ${sug.length ? `<div class="dv-sug"><b>💡 Vale a pena olhar:</b><ul>${sug.map(d => `<li><span><b>${esc(d.n)}</b>: ${desc(d)}% de desconto, ${f(+d.oferta)} à vista${d.ate ? ' · oferta até <b>' + dm(d.ate) + '</b>' : ''}${guard - reserva >= +d.oferta ? ' · o guardado de hoje (' + f(guard) + ') já cobre' : ''}${R.pagaEm[d.id] ? ' · na fila normal só sairia em ' + ml(R.pagaEm[d.id]) : ''}.</span><button class="pri" data-sug="${esc(d.id)}">⚡ Tornar oportunidade</button></li>`).join('')}</ul><p class="small mute" style="margin:6px 0 0">Antecipar um acordo atrasa um pouco o carro e o consignado. Compare o desconto com os juros deles antes de decidir.</p></div>` : ''}</div>`;
  }
  function rDividas() {
    const L = S.dividas;
    const dev = L.reduce((a, d) => a + (+d.devido || 0), 0), of = L.reduce((a, d) => a + (+d.oferta || 0), 0), qt = L.filter(d => d.st === 'quitada');
    $('#v-dividas').innerHTML = `<div class="hero"><div style="flex:1"><h1>${of ? 'Com <span class="azul">' + f0(of) + '</span> à vista limpamos ' + f0(dev) : 'Dívidas negativadas'}</h1>
   <p style="margin:8px 0 0">${qt.length} de ${L.length} quitadas · ${comoF('quitacao')}</p></div></div>
  ${planoDividas()}
  <div class="card sec"><div class="row" style="justify-content:space-between;margin-bottom:12px"><h2>Fila de pagamento</h2><button id="dadd" class="pri">+ Dívida</button></div>
   <div class="scroll"><table class="tbl dv"><caption class="sr">Dívidas negativadas na ordem de pagamento</caption><thead><tr><th scope="col">Ordem</th><th scope="col">Instituição</th><th scope="col">Devido</th><th scope="col">À vista</th><th scope="col">Desconto</th><th scope="col" title="Oportunidade: paga antes do carro e do consignado, assim que o dinheiro em conta cobrir">⚡ Prioridade</th><th scope="col">Previsão</th><th scope="col">Situação</th><th scope="col">Anotação</th><th scope="col"><span class="sr">Excluir</span></th></tr></thead><tbody>
   ${L.map((d, i) => { const pv = d.st === 'quitada' ? '<span class="pos">✓ quitada</span>' + (d.pago ? '<br><small class="mute">paga ' + dm(d.pago.d) + ' · ' + f(d.pago.v) + '</small>' : '') : R.pagaEm[d.id] ? '<b>' + ml(R.pagaEm[d.id]) + '</b>' + (R.prioEm[d.id] ? ' <small class="tag">⚡ antes do carro</small>' : '') + (+d.oferta ? '' : '<br><small class="mute">pedir baixa</small>') + (d.ate && R.pagaEm[d.id] > compDaData(d.ate) ? '<br><small class="neg">⚠ depois do prazo (' + dm(d.ate) + ')</small>' : '') : '<span class="mute">depois do período</span>' + (d.ate ? '<br><small class="neg">⚠ prazo ' + dm(d.ate) + '</small>' : ''); return `<tr><td data-l="Ordem" style="white-space:nowrap"><b class="ord">${i + 1}</b><button class="lnk" data-up="${i}" aria-label="Subir ${esc(d.n)}" ${i ? '' : 'disabled'}>▲</button><button class="lnk" data-dw="${i}" aria-label="Descer ${esc(d.n)}" ${i < L.length - 1 ? '' : 'disabled'}>▼</button></td>
    <td data-l="Instituição"><input type="text" class="w-nome" data-dn="${i}" value="${esc(d.n)}" aria-label="Nome"></td><td data-l="Devido"><input class="in w-num" type="text" inputmode="decimal" data-dv="${i}" value="${NUM.format(+d.devido || 0)}" aria-label="Devido ${esc(d.n)}"></td>
    <td data-l="À vista"><input class="in w-num" type="text" inputmode="decimal" data-do="${i}" value="${NUM.format(+d.oferta || 0)}" aria-label="À vista ${esc(d.n)}"></td><td data-l="Desconto"><b class="pos">${d.devido ? Math.round((1 - d.oferta / d.devido) * 100) : 0}%</b></td><td data-l="⚡ Prioridade" class="dv-pr">${d.st === 'quitada' ? '<span class="mute">—</span>' : `<label class="chk small" title="Pagar antes do carro e do consignado"><input type="checkbox" data-dp="${i}" ${d.prio ? 'checked' : ''}><span>Oportunidade</span></label><label class="small dv-ate">até <input type="date" data-da="${i}" value="${esc(d.ate || '')}" aria-label="Prazo da oferta ${esc(d.n)}"></label>`}</td><td data-l="Previsão">${pv}</td>
    <td data-l="Situação"><select data-ds="${i}" aria-label="Situação ${esc(d.n)}">${[['aberta', 'Aberta'], ['negociando', 'Negociando'], ['quitada', 'Quitada']].map(([v, t]) => `<option value="${v}" ${d.st === v ? 'selected' : ''}>${t}</option>`).join('')}</select></td>
    <td data-l="Anotação"><input type="text" class="w-obs" data-dx="${i}" value="${esc(d.obs)}" aria-label="Anotação ${esc(d.n)}"></td><td data-l=""><button class="lixo" data-dr="${i}" aria-label="Excluir ${esc(d.n)}" title="Excluir">${ICON.lixo}</button></td></tr>`; }).join('')}
   </tbody></table></div></div>`;
    const bindTxt = (a, fn) => $$('[' + a + ']').forEach(e => e.onchange = () => commit(s => fn(s.dividas[+e.getAttribute(a)], e.value)));
    const bindNum = (a, fn) => $$('[' + a + ']').forEach(e => e.onchange = () => { const v = lerCampo(e); if (v === null) return render(); commit(s => fn(s.dividas[+e.getAttribute(a)], v)); });
    bindTxt('data-dn', (d, v) => d.n = v); bindNum('data-dv', (d, v) => d.devido = v); $$('[data-do]').forEach(e => e.onchange = () => { const v = lerCampo(e); if (v === null) return render(); const d = S.dividas[+e.dataset.do]; commit(s => { s.dividas[+e.dataset.do].oferta = v; }, d.n + ': valor à vista mudou de ' + f(d.oferta) + ' para ' + f(v)); }); $$('[data-ds]').forEach(e => e.onchange = () => { const d0 = S.dividas[+e.dataset.ds], A = S.months.includes(H.ativa) ? H.ativa : S.months[0];
      commit(s => { const d = s.dividas[+e.dataset.ds]; d.st = e.value;
        if (e.value === 'quitada' && !d.pago && +d.oferta) { const t = new Date(); d.pago = { v: +d.oferta, d: t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'), ym: A, manual: true }; d.prio = false; }
        if (e.value !== 'quitada') delete d.pago; },
        d0.n + ': situação mudou para ' + e.options[e.selectedIndex].text + (e.value === 'quitada' && !d0.pago && +d0.oferta ? ' — a saída de ' + f(+d0.oferta) + ' entra no resumo de ' + ml(A) + ' (ao importar o extrato, o valor e a data certos substituem)' : '')); });
    $$('[data-dp]').forEach(e => e.onchange = () => commit(s => { s.dividas[+e.dataset.dp].prio = e.checked; }, S.dividas[+e.dataset.dp].n + (e.checked ? ': ⚡ oportunidade — paga antes do carro e do consignado' : ': volta para a fila normal')));
    $$('[data-da]').forEach(e => e.onchange = () => commit(s => { const d = s.dividas[+e.dataset.da]; if (e.value) d.ate = e.value; else delete d.ate; }, S.dividas[+e.dataset.da].n + ': prazo da oferta ' + (e.value ? dm(e.value) : 'removido')));
    $$('[data-sug]').forEach(b => b.onclick = () => commit(s => { const d = s.dividas.find(z => z.id === b.dataset.sug); if (d) d.prio = true; }, '⚡ ' + (S.dividas.find(z => z.id === b.dataset.sug) || {}).n + ' virou oportunidade')); bindTxt('data-dx', (d, v) => d.obs = v);
    const mv = (i, j) => commit(s => { const x = s.dividas.splice(i, 1)[0]; s.dividas.splice(j, 0, x); }, 'Fila dos negativados: ' + S.dividas[i].n + ' passou para a posição ' + (j + 1));
    $$('[data-up]').forEach(b => b.onclick = () => mv(+b.dataset.up, +b.dataset.up - 1)); $$('[data-dw]').forEach(b => b.onclick = () => mv(+b.dataset.dw, +b.dataset.dw + 1));
    $$('[data-dr]').forEach(b => b.onclick = () => { const d = S.dividas[+b.dataset.dr]; confirma('Excluir ' + d.n + '?', 'A dívida sai da lista.', 'Excluir', () => commit(s => { s.dividas.splice(+b.dataset.dr, 1); }, 'Dívida excluída')); });
    $('#dadd').onclick = () => commit(s => { s.dividas.push({ id: uid(), n: 'Nova', devido: 0, oferta: 0, st: 'aberta', obs: '' }); });
  }

  /* ---------- IMPOSTO DE RENDA (lembrete e conferência) ---------- */
  const IR_DOCS = [['inf', 'Informe de rendimentos do trabalho ou do INSS (sai em fevereiro)'], ['banco', 'Informes dos bancos e corretoras (saldo em 31/12 e rendimentos)'], ['saude', 'Recibos de médico, dentista, exames, plano de saúde (com CPF/CNPJ de quem recebeu)'], ['edu', 'Recibos de escola, faculdade ou pós-graduação'], ['bens', 'Documentos do carro e de outros bens (valor pago, data)'], ['div', 'Saldo das dívidas acima de R$ 5 mil em 31/12 (financiamento, consignado)'], ['rec', 'Número do recibo da última declaração entregue']];
  // Limite de rendimentos tributáveis no ano que obriga a declarar, por ano da DECLARAÇÃO (fonte: Receita Federal). Acrescentar a cada ano.
  const IR_LIMITE = { 2026: 35584 };
  const IR_LINKS = [['Quem deve declarar (Receita Federal)', 'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/quem'], ['Meu Imposto de Renda: prazos, programa e entrega (Receita Federal)', 'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda'], ['Declaração pré-preenchida (Receita Federal)', 'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/preenchimento/declaracao-pre-preenchida'], ['Declarar pelo gov.br (serviço oficial)', 'https://www.gov.br/pt-br/servicos/declarar-meu-imposto-de-renda']];
  function htmlIR() {
    const hojeY = +H.ym.slice(0, 4), mesN = +H.ym.slice(5), prazoAgora = mesN <= 5;
    const anoBase = hojeY, decl = hojeY + 1, declAtual = hojeY, baseAtual = hojeY - 1;
    const rec = S.groups.filter(g => g.tipo === 'in').flatMap(g => g.lines);
    let meses = S.months.filter(ym => ym.startsWith(String(anoBase))); if (!meses.length) meses = S.months.slice(0, 12);
    const pessoas = (S.nomes.length ? S.nomes : ['']).map(n => { const ls = rec.filter(l => n && semAc(l.n).includes(semAc(n)) && !/extra|eventual|freela/i.test(l.n)); const media = meses.length ? ls.reduce((a, l) => a + meses.reduce((b, ym) => b + CF.efetivo(S, l, ym), 0), 0) / meses.length : 0; return { n, media }; }).filter(p => p.media > 0);
    const anos = Object.keys(IR_LIMITE).map(Number).sort(), ultAno = anos[anos.length - 1], lim = IR_LIMITE[decl] || IR_LIMITE[ultAno], limOficial = !!IR_LIMITE[decl];
    const docs = S.ir.docs, feitos = IR_DOCS.filter(([k]) => docs[k]).length;
    return `<section class="card sec ir"><h2>🦁 Imposto de Renda</h2>
      ${prazoAgora ? `<div class="av">${ICON.alerta}<b>Época de declarar:</b> de março até o fim de maio de ${declAtual} é entregue a declaração <b>${declAtual}</b>, sobre o que foi recebido em <b>${baseAtual}</b>. Confira as datas exatas no link da Receita abaixo.</div>` : ''}
      <p>Os valores abaixo são os da planilha de ${meses[0].slice(0, 4)} (se forem o salário líquido, o bruto do informe é um pouco maior). Desde janeiro de 2026, quem ganha até <b>R$ 5.000 por mês</b> não tem imposto descontado; entre R$ 5.000 e R$ 7.350 o desconto é menor. O que for recebido em <b>${anoBase}</b> entra na declaração de <b>${decl}</b> (entregue entre março e maio de ${decl}).</p>
      ${pessoas.length ? `<div class="ir-p">${pessoas.map(p => `<div><span class="mute">${esc(p.n)} · renda tributável na planilha</span><b class="num">${f(p.media)}/mês</b><small>${p.media <= 5000 ? '<span class="pos">até R$ 5 mil: sem imposto no mês</span>' : p.media <= 7350 ? '<span class="warn">entre R$ 5 mil e R$ 7.350: imposto reduzido</span>' : 'acima de R$ 7.350: tabela normal'} · no ano ≈ ${f0(p.media * 12)} + 13º${p.media * 12 > lim ? ' · <b>acima</b> do limite de R$ ' + NUM.format(lim).replace(',00', '') + (limOficial ? '' : ' (usado em ' + ultAno + ')') : ''}</small></div>`).join('')}</div>` : ''}
      <p><b>Preciso declarar em ${decl}?</b> Não depende só do salário: a Receita publica os critérios todo ano, normalmente em março (renda no ano, bens, venda de imóvel, investimentos em bolsa…). ${limOficial ? `Para ${decl}, o limite de rendimentos tributáveis é de <b>R$ ${NUM.format(lim)}</b>.` : `O último limite conhecido aqui é o da declaração de ${ultAno}: <b>R$ ${NUM.format(lim)}</b> de rendimentos tributáveis no ano. O de ${decl} sai por volta de março de ${decl}: confira no link da Receita.`} Quem não é obrigado <b>pode</b> declarar mesmo assim, e às vezes vale a pena (restituição, comprovar renda num financiamento).</p>
      <p class="small mute">"Quem já declarou uma vez tem que declarar sempre" não é regra: a obrigação é conferida a cada ano. Atrasar quando é obrigado dá multa (mínimo de R$ 165,74 nas regras atuais).</p>
      <ul class="ir-links">${IR_LINKS.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t} ↗</a></li>`).join('')}</ul>
      <h3 style="margin-top:12px">Vá guardando durante ${anoBase} <small class="mute">${feitos}/${IR_DOCS.length}</small></h3>
      <ul class="ir-docs">${IR_DOCS.map(([k, t]) => `<li><label><input type="checkbox" data-ird="${k}" ${docs[k] ? 'checked' : ''}> ${t}</label></li>`).join('')}</ul>
      ${feitos ? '<p class="small"><button class="lnk" id="ir-zera">Desmarcar tudo (começar um ano novo)</button></p>' : ''}</section>`;
  }
  const MAIS = ['metas', 'mercado', 'simulador', 'ir', 'pendencias'];

  /* ---------- MERCADO: lista de compras do mês (VA/VR) ---------- */
  const SETORES = [['horti', '🥬', 'Hortifrúti'], ['acougue', '🥩', 'Açougue e peixaria'], ['frios', '🧀', 'Frios e laticínios'], ['padaria', '🥖', 'Padaria'], ['mercearia', '🍚', 'Mercearia'], ['matinal', '☕', 'Café da manhã'], ['bebidas', '🥤', 'Bebidas'], ['congelados', '🧊', 'Congelados'], ['limpeza', '🧽', 'Limpeza'], ['higiene', '🧴', 'Higiene e beleza'], ['pet', '🐾', 'Pet'], ['outros', '🛒', 'Outros']];
  const PRODUTOS = [ // nome, setor, emoji, unidade
    ['Arroz', 'mercearia', '🍚', 'pct'], ['Feijão', 'mercearia', '🫘', 'kg'], ['Açúcar', 'mercearia', '🧂', 'pct'], ['Sal', 'mercearia', '🧂', 'kg'], ['Óleo', 'mercearia', '🫗', 'un'], ['Macarrão', 'mercearia', '🍝', 'pct'], ['Farinha de trigo', 'mercearia', '🌾', 'kg'], ['Farofa', 'mercearia', '🌾', 'pct'], ['Molho de tomate', 'mercearia', '🥫', 'un'], ['Milho em lata', 'mercearia', '🌽', 'un'], ['Ervilha', 'mercearia', '🥫', 'un'], ['Atum / sardinha', 'mercearia', '🐟', 'un'], ['Tempero', 'mercearia', '🧄', 'un'], ['Vinagre', 'mercearia', '🫗', 'un'], ['Biscoito', 'mercearia', '🍪', 'pct'],
    ['Café', 'matinal', '☕', 'pct'], ['Achocolatado', 'matinal', '🍫', 'un'], ['Aveia', 'matinal', '🥣', 'un'], ['Leite', 'matinal', '🥛', 'cx'], ['Margarina / manteiga', 'frios', '🧈', 'un'], ['Queijo muçarela', 'frios', '🧀', 'g'], ['Queijo prato', 'frios', '🧀', 'g'], ['Salame', 'frios', '🍖', 'g'], ['Mortadela', 'frios', '🥓', 'g'], ['Peito de peru', 'frios', '🥓', 'g'], ['Presunto', 'frios', '🥓', 'g'], ['Iogurte', 'frios', '🥛', 'un'], ['Requeijão', 'frios', '🧀', 'un'], ['Ovos', 'frios', '🥚', 'dz'],
    ['Pão francês', 'padaria', '🥖', 'kg'], ['Pão de forma', 'padaria', '🍞', 'pct'], ['Bolo', 'padaria', '🍰', 'un'],
    ['Frango', 'acougue', '🍗', 'kg'], ['Carne moída', 'acougue', '🥩', 'kg'], ['Carne (bife)', 'acougue', '🥩', 'kg'], ['Linguiça', 'acougue', '🌭', 'kg'], ['Peixe', 'acougue', '🐟', 'kg'],
    ['Banana', 'horti', '🍌', 'kg'], ['Maçã', 'horti', '🍎', 'kg'], ['Laranja', 'horti', '🍊', 'kg'], ['Mamão', 'horti', '🥭', 'un'], ['Limão', 'horti', '🍋', 'kg'], ['Tomate', 'horti', '🍅', 'kg'], ['Cebola', 'horti', '🧅', 'kg'], ['Alho', 'horti', '🧄', 'un'], ['Batata', 'horti', '🥔', 'kg'], ['Cenoura', 'horti', '🥕', 'kg'], ['Alface', 'horti', '🥬', 'un'], ['Abobrinha', 'horti', '🥒', 'kg'], ['Pimentão', 'horti', '🫑', 'un'],
    ['Água mineral', 'bebidas', '💧', 'un'], ['Refrigerante', 'bebidas', '🥤', 'un'], ['Suco', 'bebidas', '🧃', 'un'],
    ['Hambúrguer', 'congelados', '🍔', 'cx'], ['Pizza congelada', 'congelados', '🍕', 'un'], ['Sorvete', 'congelados', '🍨', 'un'],
    ['Detergente', 'limpeza', '🧴', 'un'], ['Sabão em pó', 'limpeza', '🧺', 'un'], ['Amaciante', 'limpeza', '🧴', 'un'], ['Água sanitária', 'limpeza', '🧪', 'un'], ['Desinfetante', 'limpeza', '🧪', 'un'], ['Esponja', 'limpeza', '🧽', 'pct'], ['Saco de lixo', 'limpeza', '🗑️', 'pct'], ['Papel toalha', 'limpeza', '🧻', 'un'],
    ['Papel higiênico', 'higiene', '🧻', 'pct'], ['Sabonete', 'higiene', '🧼', 'un'], ['Pasta de dente', 'higiene', '🪥', 'un'], ['Escova de dente', 'higiene', '🪥', 'un'], ['Shampoo', 'higiene', '🧴', 'un'], ['Condicionador', 'higiene', '🧴', 'un'], ['Desodorante', 'higiene', '🧴', 'un'], ['Absorvente', 'higiene', '🩷', 'pct'],
    ['Ração', 'pet', '🐾', 'kg']];
  // Preços médios de referência: Procon-SP + DIEESE, cesta básica da cidade de São Paulo, 31/10/2026. [preço, unidade da lista, embalagem]
  const REF_FONTE = { n: 'Procon-SP/DIEESE (cidade de São Paulo)', ym: '2026-10', link: 'https://www.procon.sp.gov.br/cesta-basica/' };
  const REF = { 'Arroz': [21.98, 'pct', 'pacote 5 kg'], 'Feijão': [8.27, 'kg', 'carioca, 1 kg'], 'Açúcar': [17.78, 'pct', 'pacote 5 kg'], 'Café': [24.40, 'pct', '500 g'], 'Farinha de trigo': [4.32, 'kg', '1 kg'], 'Farofa': [7.45, 'pct', 'farinha de mandioca 500 g'],
    'Batata': [7.75, 'kg', '1 kg'], 'Cebola': [8.36, 'kg', '1 kg'], 'Alho': [30.95, 'kg', '1 kg'], 'Ovos': [10.10, 'dz', 'dúzia'], 'Margarina / manteiga': [3.97, 'un', 'margarina 250 g'], 'Molho de tomate': [4.95, 'un', 'extrato 340 g'], 'Óleo': [7.86, 'un', 'soja 900 ml'],
    'Leite': [5.71, 'cx', 'UHT 1 litro'], 'Pão de forma': [7.04, 'pct', '500 g'], 'Pão francês': [18.07, 'kg', '1 kg'], 'Macarrão': [3.45, 'pct', 'com ovos 500 g'], 'Biscoito': [3.67, 'pct', 'maisena 200 g'], 'Biscoito recheado': [2.99, 'pct', '130 g'],
    'Carne (bife)': [53.16, 'kg', 'carne de primeira'], 'Carne moída': [35.08, 'kg', 'carne de segunda'], 'Frango': [11.17, 'kg', 'inteiro resfriado'], 'Linguiça': [24.36, 'kg', 'fresca'], 'Queijo muçarela': [56.64, 'kg', 'muçarela fatiada'], 'Queijo': [56.64, 'kg', 'muçarela fatiada'], 'Presunto': [33.01, 'kg', 'fatiado'],
    'Sabão em pó': [11.38, 'un', '1 kg'], 'Água sanitária': [3.82, 'un', '1 litro'], 'Amaciante': [8.74, 'un', '2 litros'], 'Detergente': [2.46, 'un', '500 ml'], 'Desinfetante': [4.33, 'un', 'multiuso 500 ml'], 'Papel higiênico': [7.35, 'pct', '4 rolos'],
    'Pasta de dente': [5.41, 'un', '90 g'], 'Sabonete': [2.06, 'un', '90 g'], 'Desodorante': [11.39, 'un', 'spray'], 'Absorvente': [6.08, 'pct', '10 un.'] };
  const normP = t => semAc(t).replace('mussarela', 'mucarela').replace('mozarela', 'mucarela').trim();
  const refDe = x => { const n = normP(x.n), ks = Object.keys(REF), k = ks.find(k => normP(k) === n) || ks.filter(k => n.includes(normP(k)) || normP(k).includes(n)).sort((a, b) => b.length - a.length)[0], r = k && REF[k]; return r && (r[1] === x.un || (r[1] === 'kg' && x.un === 'g')) ? { p: r[0], desc: r[2] } : null; };
  const precoDe = x => x.preco || (refDe(x) || {}).p || 0;
  const qtdConta = x => x.un === 'g' ? x.qtd / 1000 : x.qtd; // em gramas o preço é por kg
  const linkPreco = x => 'https://www.google.com/search?tbm=shop&q=' + encodeURIComponent(x.n + ' ' + ((REF[x.n] || [])[2] || '') + ' preço');
  const semAc = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function adivinhar(nome) { const n = semAc(nome).replace('mussarela', 'mucarela').replace('mozarela', 'mucarela'); let m = PRODUTOS.find(p => semAc(p[0]) === n) || PRODUTOS.find(p => n.includes(semAc(p[0]).split(/[ /(]/)[0]) || semAc(p[0]).includes(n));
    return m ? { setor: m[1], emoji: m[2], un: m[3] } : { setor: 'outros', emoji: '🛒', un: 'un' }; }
  let modoMercado = false;
  // "tem R$ …" embaixo do valor do VA na tabela (verde com saldo; vermelho zerado ou faltando)
  function rMercado() {
    const M = S.mercado, its = M.itens, lista = its.filter(x => x.qtd > 0), noCarrinho = lista.filter(x => x.ok);
    const est = lista.reduce((a, x) => a + qtdConta(x) * precoDe(x), 0), carr = noCarrinho.reduce((a, x) => a + qtdConta(x) * precoDe(x), 0), semPreco = lista.filter(x => !precoDe(x)).length, refVelha = (() => { let y = REF_FONTE.ym; for (let i = 0; i < 3; i++) y = nextYm(y); return H.ym > y; })(), saldo = +M.va || 0;
    const porSetor = arr => SETORES.map(s => [s, arr.filter(x => x.setor === s[0]).sort((a, b) => a.n.localeCompare(b.n, 'pt'))]).filter(([, l]) => l.length);
    const foto = x => x.foto ? `<img class="mf" src="${x.foto}" alt="">` : `<span class="me" aria-hidden="true">${x.emoji || '🛒'}</span>`;
    const qtdTxt = x => (x.qtd % 1 ? NUM.format(x.qtd) : x.qtd) + ' ' + (x.un || 'un');
    const comPreco = lista.length - semPreco, sobra = saldo - est;
    const topo = `<div class="hero merc-top"><div style="flex:1"><span class="tag">🛒 Lista do mercado</span><h1 style="margin-top:10px">${modoMercado ? 'No mercado: toque em cada item quando puser no carrinho' : 'Monte a lista do mês'}</h1>
      <ol class="merc-passos"><li class="${!modoMercado ? 'on' : ''}"><b>1</b> Monte a lista aqui (+ e −)</li><li><b>2</b> Leve para o celular</li><li class="${modoMercado ? 'on' : ''}"><b>3</b> No mercado, marque o que pegou</li></ol></div>
      <div class="col"><button class="pri big" id="mm-modo">${modoMercado ? '✏️ Voltar a montar a lista' : '🛒 Estou no mercado'}</button><button id="mm-zap">📲 Levar para o celular</button></div></div>
      <div class="merc-tiles"><div class="tile"><span>Na lista</span><b>${lista.length} ${lista.length === 1 ? 'item' : 'itens'}</b><small>${its.length} cadastrados no total</small></div>
        <div class="tile"><span>Estimativa</span><b>${est ? f(est) : '—'}</b><small>${lista.length ? (semPreco ? `${comPreco} com preço · <b>${semPreco} sem preço</b> (não somam)` : 'todos com preço') : 'aumente a quantidade dos itens'}</small></div>
        <div class="tile"><span>Saldo do VA/VR</span>${modoMercado ? `<b>${saldo ? f(saldo) : '—'}</b>` : `<input type="text" class="in" id="mm-va" inputmode="decimal" value="${saldo ? NUM.format(saldo) : ''}" placeholder="digite o saldo" aria-label="Saldo do VA/VR">`}<small>veja no app do cartão VA/VR</small></div>
        <div class="tile ${saldo && est ? (sobra < 0 ? 'ruim' : 'bom') : ''}"><span>${saldo && est && sobra < 0 ? 'Falta' : 'Sobra'}</span><b>${saldo && est ? f(Math.abs(sobra)) : '—'}</b><small>${saldo && est ? (sobra < 0 ? 'a lista passa do saldo' : 'a lista cabe no saldo') : 'precisa do saldo e de preços'}</small></div></div>
      ${lista.length ? `<details class="merc-ref small"><summary>De onde vêm os preços com ≈?</summary><p>São a média da pesquisa da cesta básica do <a href="${REF_FONTE.link}" target="_blank" rel="noopener">${REF_FONTE.n}</a> de ${ml(REF_FONTE.ym)}${refVelha ? ' (<b>já antigos</b>)' : ''}, para os itens básicos. O preço que vocês digitarem sempre vale mais. O 🔎 ao lado de cada preço abre uma busca com o preço de hoje.</p></details>` : ''}`;
    if (modoMercado) {
      $('#v-mercado').innerHTML = topo + `<div class="card sec merc-prog"><b>${noCarrinho.length} de ${lista.length}</b> no carrinho${carr ? ' · ' + f(carr) : ''}<div class="bar big"><i style="width:${lista.length ? noCarrinho.length / lista.length * 100 : 0}%"></i></div></div>
        ${lista.length ? porSetor(lista).map(([s, l]) => `<section class="card sec merc-set"><h2>${s[1]} ${s[2]}</h2><ul class="merc-chk">${l.map(x => `<li><button class="${x.ok ? 'ok' : ''}" data-mk="${x.id}" aria-pressed="${!!x.ok}">${foto(x)}<span class="mn">${esc(x.n)}<small>${qtdTxt(x)}${precoDe(x) ? ' · ' + (x.preco ? '' : '≈ ') + f(qtdConta(x) * precoDe(x)) : ''}</small></span><span class="ck" aria-hidden="true">${x.ok ? '✓' : ''}</span></button><button class="aj" data-maj="${x.id}" aria-label="Ajustar quantidade e preço de ${esc(x.n)}">✏️</button></li>`).join('')}</ul></section>`).join('') : '<div class="card sec"><p>Nada na lista. Toque em <b>Montar a lista</b>.</p></div>'}
        <div class="row" style="margin-top:14px"><button id="mm-fim">Terminei a compra</button></div>`;
    } else {
      $('#v-mercado').innerHTML = topo + `<div class="card sec"><div class="form merc-f"><label>Acrescentar item à lista<input type="text" id="mm-novo" list="mm-sug" placeholder="digite e aperte Enter: arroz, detergente, muçarela…"></label><div class="row" style="align-self:end"><button class="pri" id="mm-add">+ Acrescentar</button></div></div>
        <datalist id="mm-sug">${PRODUTOS.map(p => `<option value="${p[0]}">`).join('')}</datalist>
        ${its.length ? '' : '<p style="margin-top:12px">Comece rápido: <button class="lnk" id="mm-pronta">usar uma lista pronta com ' + PRODUTOS.length + ' itens comuns</button> (todos com quantidade zero; é só aumentar o que precisar).</p>'}
        <p class="small mute" style="margin:10px 0 0">O app reconhece o item e põe no setor certo, com emoji; se não reconhecer, vai para <b>🛒 Outros</b>, onde dá para escolher o setor. Depois, abra cada setor e use <b>+</b> e <b>−</b> (ou digite) a quantidade deste mês. Itens com zero ficam guardados para os próximos meses, mas não entram na lista. O preço é opcional e serve para a estimativa.</p></div>
        ${porSetor(its).map(([s, l]) => `<details class="card sec merc-set sf" data-sf="ms:${s[0]}"><summary class="sf-s"><span class="sf-t"><b>${s[1]} ${s[2]}</b><small>${l.length} ${l.length > 1 ? 'itens cadastrados' : 'item cadastrado'}${s[0] === 'outros' ? ' · escolha o setor certo de cada um' : ''}</small></span><span class="sf-v"><b>${l.filter(x => x.qtd > 0).length}</b><small>na lista</small></span><i class="chev" aria-hidden="true"></i></summary><ul class="merc-ed">${l.map(x => `<li class="${x.qtd > 0 ? 'on' : ''}">
          <button class="mfoto" data-mf="${x.id}" aria-label="Foto ou emoji de ${esc(x.n)}">${foto(x)}</button>
          <input type="text" class="mnm" data-mnm="${x.id}" value="${esc(x.n)}" aria-label="Nome">
          <span class="stp"><button data-mq="${x.id}|-1" aria-label="Menos ${esc(x.n)}">−</button><input type="text" class="in mq-in" data-mqi="${x.id}" inputmode="decimal" value="${x.qtd ? (x.qtd % 1 ? NUM.format(x.qtd) : x.qtd) : ''}" placeholder="0" aria-label="Quantidade de ${esc(x.n)} em ${x.un}"><button data-mq="${x.id}|1" aria-label="Mais ${esc(x.n)}">+</button></span>
          <select data-mun="${x.id}" aria-label="Unidade">${['un', 'kg', 'g', 'pct', 'cx', 'dz', 'l', 'fardo'].map(u => `<option ${u === x.un ? 'selected' : ''}>${u}</option>`).join('')}</select>
          <span class="mpw"><input type="text" class="in mpr" data-mpr="${x.id}" inputmode="decimal" value="${x.preco ? NUM.format(x.preco) : ''}" placeholder="${refDe(x) ? '≈ ' + NUM.format(refDe(x).p) : 'R$'}${x.un === 'g' || x.un === 'kg' ? '/kg' : ''}" title="${refDe(x) ? 'Média ' + REF_FONTE.n + ', ' + ml(REF_FONTE.ym) + ': ' + refDe(x).desc : 'Preço por ' + (x.un === 'g' ? 'kg' : x.un)}" aria-label="Preço de ${esc(x.n)} por ${x.un === 'g' ? 'kg' : x.un}"><a class="lnk-p" href="${linkPreco(x)}" target="_blank" rel="noopener" title="Ver o preço de hoje na internet" aria-label="Ver o preço de ${esc(x.n)} na internet">🔎</a></span>
          <select data-mst="${x.id}" aria-label="Setor">${SETORES.map(z => `<option value="${z[0]}" ${z[0] === x.setor ? 'selected' : ''}>${z[1]} ${z[2]}</option>`).join('')}</select>
          <button class="lixo" data-mx="${x.id}" aria-label="Excluir ${esc(x.n)}">${ICON.lixo}</button></li>`).join('')}</ul></details>`).join('')}
        ${lista.length ? '<div class="row" style="margin-top:14px"><button id="mm-zerar">Zerar quantidades (lista nova)</button><button id="mm-imp">🖨️ Imprimir</button></div>' : ''}`;
    }
    if (!modoMercado) { const comOutros = its.some(x => x.setor === 'outros'); sanfona('ms', comOutros ? 'ms:outros' : null); }
    const upd = (id, fn) => commit(s => fn(s.mercado.itens.find(x => x.id === id)));
    $('#mm-modo').onclick = () => { modoMercado = !modoMercado; render(); scrollTo(0, 0); };
    $('#mm-zap').onclick = levarCelular;
    $$('[data-mk]').forEach(b => b.onclick = () => upd(b.dataset.mk, x => { x.ok = !x.ok; }));
    $$('[data-maj]').forEach(b => b.onclick = () => { const x = its.find(i => i.id === b.dataset.maj), pk = x.un === 'g' || x.un === 'kg';
      modal('Ajustar: ' + x.n, `<div class="form"><label>Quantidade comprada (${x.un})<input type="text" class="in" id="aj-q" inputmode="decimal" value="${x.qtd % 1 ? NUM.format(x.qtd) : x.qtd}"></label><label>Preço ${pk ? 'por kg' : 'por ' + x.un} (R$)<input type="text" class="in" id="aj-p" inputmode="decimal" value="${x.preco ? NUM.format(x.preco) : ''}" placeholder="${refDe(x) ? '≈ ' + NUM.format(refDe(x).p) : ''}"></label></div><p class="small mute">Ex.: comprou 1.250 g de muçarela? Digite 1250. O preço fica guardado para as próximas listas.</p>`,
        [{ t: 'Cancelar' }, { t: 'Salvar e marcar', c: 'pri', fn: o => { const q = CF.lerNumero(o.querySelector('#aj-q').value), p = o.querySelector('#aj-p').value.trim() ? CF.lerNumero(o.querySelector('#aj-p').value) : { ok: true, valor: x.preco }; if (!q.ok || q.valor < 0 || !p.ok) { toast('Confira os números.'); return false; } upd(x.id, y => { y.qtd = CF.fixo(q.valor); y.preco = CF.fixo(p.valor || 0); y.ok = true; }); } }]); });
    const fim = $('#mm-fim'); if (fim) fim.onclick = () => { const falt = lista.filter(x => !x.ok); confirma('Terminou a compra?', (falt.length ? 'Ficaram ' + falt.length + ' itens sem marcar: ' + falt.map(x => x.n).join(', ') + '. Eles continuam na lista. ' : '') + 'Os itens marcados voltam para quantidade zero, prontos para o próximo mês.', 'Terminei', () => { commit(s => { s.mercado.itens.forEach(x => { if (x.ok) { x.qtd = 0; x.ok = false; } }); }, 'Compra do mercado concluída'); modoMercado = falt.length > 0; }); };
    const va = $('#mm-va'); if (va) va.onchange = () => { const v = lerCampo(va); if (v === null) return render(); commit(s => { s.mercado.va = v; }); };
    const add = () => { const e = $('#mm-novo'), n = e.value.trim(); if (!n) return e.focus(); const ex = its.find(x => semAc(x.n) === semAc(n)); if (ex) { upd(ex.id, x => { x.qtd = Math.max(1, x.qtd); }); toast(n + ' já estava; ficou na lista.'); return; } const g = adivinhar(n); commit(s => { s.mercado.itens.push({ id: uid(), n: n[0].toUpperCase() + n.slice(1), setor: g.setor, emoji: g.emoji, un: g.un, qtd: g.un === 'g' ? 200 : 1, preco: 0, ok: false }); }); setTimeout(() => { const x = $('#mm-novo'); x && x.focus(); }, 30); };
    const ab = $('#mm-add'); if (ab) { ab.onclick = add; $('#mm-novo').onkeydown = e => { if (e.key === 'Enter') add(); }; }
    const pr = $('#mm-pronta'); if (pr) pr.onclick = () => commit(s => { PRODUTOS.forEach(p => s.mercado.itens.push({ id: uid(), n: p[0], setor: p[1], emoji: p[2], un: p[3], qtd: 0, preco: 0, ok: false })); }, 'Lista pronta carregada');
    $$('[data-mq]').forEach(b => b.onclick = () => { const [id, d] = b.dataset.mq.split('|'); upd(id, x => { const passo = x.un === 'g' ? 100 : x.un === 'kg' || x.un === 'l' ? 0.5 : 1; x.qtd = +d > 0 ? (x.qtd < 1 ? (x.un === 'g' ? 200 : 1) : CF.fixo(x.qtd + passo)) : Math.max(0, CF.fixo(x.qtd - passo)); if (x.qtd > 0 && x.qtd < passo) x.qtd = 0; if (!x.qtd) x.ok = false; }); });
    $$('[data-mqi]').forEach(e => e.onchange = () => { const v = e.value.trim() ? lerCampo(e) : 0; if (v === null) return render(); upd(e.dataset.mqi, x => { x.qtd = CF.fixo(v); if (!x.qtd) x.ok = false; }); });
    $$('[data-mnm]').forEach(e => e.onchange = () => upd(e.dataset.mnm, x => { x.n = e.value.trim() || x.n; }));
    $$('[data-mun]').forEach(e => e.onchange = () => upd(e.dataset.mun, x => { const ant = x.un; x.un = e.value; if (x.qtd > 0 && (ant === 'g') !== (x.un === 'g')) x.qtd = x.un === 'g' ? 200 : 1; }));
    $$('[data-mst]').forEach(e => e.onchange = () => upd(e.dataset.mst, x => { x.setor = e.value; }));
    $$('[data-mpr]').forEach(e => e.onchange = () => { const v = lerCampo(e); if (v === null) return render(); upd(e.dataset.mpr, x => { x.preco = v; }); });
    $$('[data-mx]').forEach(b => b.onclick = () => { const x = its.find(i => i.id === b.dataset.mx); commit(s => { s.mercado.itens = s.mercado.itens.filter(i => i.id !== x.id); }, x.n + ' saiu da lista'); });
    $$('[data-mf]').forEach(b => b.onclick = () => fotoItem(its.find(i => i.id === b.dataset.mf)));
    const z = $('#mm-zerar'); if (z) z.onclick = () => confirma('Zerar todas as quantidades?', 'Os itens continuam cadastrados, só saem da lista deste mês.', 'Zerar', () => commit(s => { s.mercado.itens.forEach(x => { x.qtd = 0; x.ok = false; }); }, 'Lista zerada'));
    const im = $('#mm-imp'); if (im) im.onclick = () => { const w = window.open('', '_blank'); if (!w) return toast('O navegador bloqueou a janela de impressão.'); w.document.write('<meta charset="utf-8"><title>Lista do mercado</title><style>body{font:16px system-ui;margin:24px}h2{font-size:18px;margin:16px 0 4px}li{list-style:none;margin:4px 0}</style>' + textoLista(true)); w.document.close(); w.print(); };
  }
  function textoLista(html) {
    const l = S.mercado.itens.filter(x => x.qtd > 0); if (!l.length) return '';
    return SETORES.map(s => { const a = l.filter(x => x.setor === s[0]).sort((p, q) => p.n.localeCompare(q.n, 'pt')); if (!a.length) return '';
      const q = x => (x.qtd % 1 ? NUM.format(x.qtd) : x.qtd) + ' ' + x.un;
      return html ? `<h2>${s[1]} ${s[2]}</h2><ul>${a.map(x => `<li>☐ ${q(x)} ${esc(x.n)}</li>`).join('')}</ul>` : `${s[1]} *${s[2]}*\n` + a.map(x => `☐ ${q(x)} ${x.n}`).join('\n'); }).filter(Boolean).join(html ? '' : '\n\n');
  }
  function dadosLista() {
    const l = S.mercado.itens.filter(x => x.qtd > 0); if (!l.length) return null;
    return { id: Date.now().toString(36), va: S.mercado.va || 0, s: SETORES.map(z => [z[1], z[2], l.filter(x => x.setor === z[0]).sort((a, b) => a.n.localeCompare(b.n, 'pt')).map(x => [x.foto ? x.emoji : x.emoji, x.n, x.qtd, x.un, precoDe(x), x.id])]).filter(z => z[2].length) };
  }
  async function levarCelular() {
    const L = dadosLista(); if (!L) return toast('A lista está vazia.');
    const url = (S.mercado.url || '').trim(), link = url ? url.replace(/\/?(index\.html)?$/, '/') + 'lista.html#' + await CF.compactarLista(L) : '';
    modal('Levar a lista para o celular', `<p>A lista é montada aqui no computador e vai para o celular <b>pronta para marcar</b> no mercado. Escolha um jeito:</p>
      <div class="opc"><h3>1. Arquivo da lista <span class="selo ok">funciona sempre</span></h3><p>Baixa um arquivo pequeno (<b>lista-do-mercado.html</b>) que funciona sozinho no celular, sem internet. Mande para você mesmo pelo <b>WhatsApp Web</b> (clipe → Documento) ou por e-mail. No celular, toque no arquivo e abra com o <b>Chrome</b>. Os itens marcados ficam guardados no celular, e no fim o botão <b>Terminei</b> manda o resumo da compra de volta pelo WhatsApp.</p><button class="pri" id="lc-arq">⬇️ Baixar o arquivo da lista</button></div>
      <div class="opc"><h3>2. Link pelo WhatsApp <span class="selo az">mais prático</span></h3>${url ? `<p>Abre o WhatsApp com um link. No celular, é só tocar no link para abrir a lista e ir marcando.</p><button class="pri" id="lc-link">📲 Mandar o link</button>` : `<p>Precisa do app publicado na internet (GitHub Pages; veja o arquivo COMO-PUBLICAR-NO-GITHUB.txt da versão para compartilhar). A lista vai <b>dentro do link</b>: nada fica gravado na internet.</p>`}<label class="small">Endereço do app na internet<input type="text" id="lc-url" value="${esc(url)}" placeholder="ex.: https://seunome.github.io/controle/"></label></div>
      <div class="opc"><h3>3. Mensagem de texto</h3><p>A lista vai como mensagem simples, separada por setor (sem marcar itens).</p><button id="lc-txt">💬 Mandar como texto</button></div>`, [{ t: 'Fechar' }], (o, fechar) => {
      o.querySelector('#lc-arq').onclick = () => { const b = new Blob([CF.paginaLista(L)], { type: 'text/html' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'lista-do-mercado.html'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Arquivo baixado. Mande para o seu WhatsApp e abra no celular.'); };
      const lk = o.querySelector('#lc-link'); if (lk) lk.onclick = () => window.open('https://wa.me/?text=' + encodeURIComponent('🛒 Lista do mercado (toque para abrir e marcar): ' + link), '_blank', 'noopener');
      o.querySelector('#lc-txt').onclick = () => { fechar(); enviarLista(); };
      o.querySelector('#lc-url').onchange = e => { const v = e.target.value.trim(); if (v && !/^https:\/\//.test(v)) { toast('O endereço começa com https://'); return; } fechar(); commit(s => { s.mercado.url = v; }); setTimeout(levarCelular, 50); };
    });
  }
  function enviarLista() {
    const t = textoLista(false); if (!t) return toast('A lista está vazia.');
    const txt = '🛒 *Lista do mercado*\n\n' + t;
    modal('Enviar a lista para o celular', `<p>A lista vai como mensagem de WhatsApp. Mande para você mesmo (ou para quem vai ao mercado) e abra no celular no mercado.</p><pre class="mpre">${esc(txt)}</pre>`,
      [{ t: 'Fechar' }, { t: '📋 Copiar', fn: () => { navigator.clipboard && navigator.clipboard.writeText(txt).then(() => toast('Lista copiada. É só colar no WhatsApp.')); return false; } }, { t: '📲 Abrir o WhatsApp', c: 'pri', fn: () => { window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener'); } }]);
  }
  function fotoItem(x) {
    const EMOJIS = ['🍚', '🫘', '🍝', '🥫', '🧂', '🫗', '☕', '🥛', '🧀', '🥚', '🧈', '🍞', '🥖', '🍗', '🥩', '🌭', '🐟', '🍌', '🍎', '🍊', '🍋', '🍅', '🧅', '🧄', '🥔', '🥕', '🥬', '🥒', '🫑', '🍉', '🍇', '🥤', '🧃', '💧', '🍺', '🍪', '🍫', '🍨', '🍕', '🧽', '🧴', '🧼', '🧻', '🪥', '🧺', '🧪', '🗑️', '🐾', '👶', '💊', '🛒'];
    modal('Imagem de ' + x.n, `<p>Escolha um emoji ou use uma foto do produto (fica pequena, só para reconhecer na prateleira).</p><div class="emo">${EMOJIS.map(e => `<button data-emo="${e}" class="${e === x.emoji && !x.foto ? 'on' : ''}" aria-label="${e}">${e}</button>`).join('')}</div>
      <div class="row" style="margin-top:12px"><label class="btn">📷 Escolher foto<input type="file" accept="image/*" capture="environment" id="mf-in" hidden></label>${x.foto ? '<button id="mf-rm">Tirar a foto</button>' : ''}</div>`, [{ t: 'Fechar' }], (o, fechar) => {
      o.querySelectorAll('[data-emo]').forEach(b => b.onclick = () => { fechar(); commit(s => { const y = s.mercado.itens.find(i => i.id === x.id); y.emoji = b.dataset.emo; delete y.foto; }); });
      const rm = o.querySelector('#mf-rm'); if (rm) rm.onclick = () => { fechar(); commit(s => { delete s.mercado.itens.find(i => i.id === x.id).foto; }); };
      o.querySelector('#mf-in').onchange = e => { const fl = e.target.files[0]; if (!fl) return; const img = new Image(), url = URL.createObjectURL(fl);
        img.onload = () => { const L = 112, c = document.createElement('canvas'), k = Math.min(img.width, img.height); c.width = c.height = L; c.getContext('2d').drawImage(img, (img.width - k) / 2, (img.height - k) / 2, k, k, 0, 0, L, L); URL.revokeObjectURL(url); const d = c.toDataURL('image/jpeg', 0.7); fechar(); commit(s => { s.mercado.itens.find(i => i.id === x.id).foto = d; }, 'Foto de ' + x.n + ' salva'); };
        img.onerror = () => toast('Não consegui abrir essa imagem.'); img.src = url; };
    });
  }

  /* ---------- CONTAS DO ANO (12 avos) ---------- */
  const MESES_LONGOS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const SUG_ANUAIS = ['IPVA', 'Licenciamento', 'Seguro do carro', 'Revisão / manutenção do carro', 'Pneus', 'IPTU', 'Seguro da casa', 'Material escolar', 'Presentes de fim de ano', 'Anuidade', 'Plano funerário', 'Dentista / óculos'];
  // sobra do mês antes dos adiantamentos de dívida (a conta do ano lançada na planilha já está descontada dela)
  const folgaMes = ym => R && S.months.includes(ym) && R.saldo && ym in R.saldo ? R.saldo[ym] + (R.car[ym] ? R.car[ym].amo : 0) + (R.cons[ym] ? R.cons[ym].amo : 0) + (R.neg[ym] ? R.neg[ym].tot : 0) : null;
  const contaAno = x => CF.contaDoAno(S, x, H.ym, S.months.includes(H.ativa) ? H.ativa : S.months[0], folgaMes);
  const contasAno = () => (S.anuais || []).map(x => ({ x, c: contaAno(x) }));
  function htmlAnuais() {
    const L = contasAno(), tot = L.reduce((a, { c }) => a + (c.porMes || 0), 0), sep = L.reduce((a, { c }) => a + c.saldo, 0);
    const linhas = S.groups.filter(g => g.tipo === 'out' && !g.cartao).flatMap(g => g.lines.filter(l => !l.car).map(l => [l.id, g.n + ' · ' + l.n]));
    return `<section class="sec"><h2>Contas do ano (12 avos)</h2>
      <p class="mute" style="margin:4px 0 0">IPVA, seguro, IPTU, material escolar… Contas que chegam uma vez por ano. Separando um pouco todo mês, não pesa na hora de pagar.</p>
      <div class="card sec anu-top"><div><span class="mute">Separar este mês</span><b class="num">${f(tot)}</b></div><div><span class="mute">Já separado</span><b class="num">${f(sep)}</b></div><button class="pri" id="anadd">+ Conta do ano</button></div>
      ${L.length ? `<div class="anu">${L.map(({ x, c }) => {
        const cob = (c.cobertas || []).reduce((a, p) => a + p.v, 0), pct = c.est ? Math.min(100, (c.saldo + (c.jaNoMes || 0) + cob) / c.est * 100) : 0, pronto = c.est > 0 && !c.semMes && c.falta <= 0.005;
        return `<details class="card anu-i sf" data-sf="an:${x.id}"><summary class="sf-s"><span class="sf-t"><b>${esc(x.n)}</b><small>${c.semMes ? 'falta escolher o mês' : 'vence em ' + MESES_LONGOS[x.mes - 1] + ' · estimado ' + f0(c.est) + ' · separado ' + f0(c.saldo)}</small><span class="bar fina"><i style="width:${pct}%"></i></span></span><span class="sf-v">${pronto ? (cob && !c.saldo ? '<b class="pos">✓ o mês paga</b>' : '<b class="pos">✓ pronto</b>') : c.semMes ? '' : `<b>${f(c.porMes)}</b><small>por mês</small>`}</span><i class="chev" aria-hidden="true"></i></summary>
          <div class="row" style="justify-content:space-between;margin-top:6px"><label class="nome-i">Nome<input type="text" data-ann="${x.id}" value="${esc(x.n)}" aria-label="Nome da conta" list="sug-anu"></label><button class="lixo" data-anx="${x.id}" aria-label="Excluir ${esc(x.n)}">${ICON.lixo}</button></div>
          <div class="form an-f"><label>Vence em<select data-anm="${x.id}"><option value="">escolha…</option>${MESES_LONGOS.map((n, i) => `<option value="${i + 1}" ${x.mes === i + 1 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
          <label>Paguei da última vez (R$)<input type="text" class="in" data-anu="${x.id}" inputmode="decimal" value="${x.ultimo ? NUM.format(x.ultimo) : ''}" placeholder="0,00"></label>
          <label>Aumento esperado (%)<input type="text" class="in" data-anr="${x.id}" inputmode="decimal" value="${String(x.reaj || 0).replace('.', ',')}"></label>
          <label>Linha da planilha<select data-anl="${x.id}"><option value="">nenhuma</option>${linhas.map(([id, n]) => `<option value="${id}" ${id === x.linha ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label></div>
          ${c.semMes ? '<p class="small">Escolha o mês em que vence para calcular.</p>' : `<p class="anu-r">Vence em <b>${MESES_LONGOS[x.mes - 1]} de ${c.real.slice(0, 4)}</b> · estimado <b>${f(c.est)}</b> <small class="mute">(${c.base === 'planilha' ? 'valor que está na planilha' : x.ultimo ? 'último valor + ' + String(x.reaj || 0).replace('.', ',') + '%' : 'informe o último valor pago'})</small></p>
          <div class="bar" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
          ${c.cobertas && c.cobertas.length ? `<p class="small" style="margin:6px 0">✓ ${c.cobertas.map(p => ml(p.ym) + ': ' + f(p.v)).join(', ')} já ${c.cobertas.length > 1 ? 'estão' : 'está'} na planilha e o próprio mês paga (sobra dinheiro nele). Não precisa separar antes.</p>` : ''}
          <p class="small" style="margin:6px 0">${pronto ? (c.cobertas && c.cobertas.length && !c.saldo ? '<b class="pos">✓ Nada a separar agora.</b>' : '<b class="pos">✓ Dinheiro já separado.</b>') : `Separado <b>${f(c.saldo)}</b>. Separe <b>${f(c.porMes)} por mês</b> até ${ml(c.parcelas.filter(p => p.ym > (S.months.includes(H.ativa) ? H.ativa : S.months[0])).slice(-1).map(p => p.ym)[0] || c.cv)}.`}${c.jaNoMes ? ` <span class="mute">(${f(c.jaNoMes)} já estão nas contas deste mês e não entram aqui)</span>` : ''} <span class="mute">(1/12 = ${f(c.ideal)})</span></p>
          ${c.est && !c.naPlanilha ? `<p class="small av">Essa conta ainda <b>não está na planilha</b> em ${ml(c.cv)}. <button class="lnk" data-anp="${x.id}">Lançar ${f(c.est)} em ${ml(c.cv)}</button> para o plano já contar com ela.</p>` : ''}`}
          <div class="row" style="margin-top:8px"><button class="pri" data-eg="${x.id}">Separar</button><button data-er="${x.id}">Paguei / retirar</button>${(S.envelopes[x.id] || []).length ? `<button class="lnk" data-eh="${x.id}">Histórico (${S.envelopes[x.id].length})</button>` : ''}</div></details>`;
      }).join('')}</div>` : '<div class="card sec"><p class="mute">Nenhuma conta do ano. Clique em <b>+ Conta do ano</b>.</p></div>'}
      <datalist id="sug-anu">${SUG_ANUAIS.map(n => `<option value="${n}">`).join('')}</datalist></section>`;
  }
  function ligarAnuais() {
    const upd = (sel, fn, msg) => $$('[' + sel + ']').forEach(e => e.onchange = () => { const id = e.getAttribute(sel); const r = fn(e); if (r === null) return render(); commit(s => { Object.assign(s.anuais.find(x => x.id === id), r); }, msg); });
    upd('data-ann', e => ({ n: e.value.trim() || 'Conta do ano' }));
    upd('data-anm', e => ({ mes: e.value ? +e.value : null }));
    upd('data-anu', e => { const v = lerCampo(e); return v === null ? null : { ultimo: v }; });
    upd('data-anr', e => { const v = lerCampo(e, true); return v === null ? null : { reaj: v }; });
    upd('data-anl', e => ({ linha: e.value || null }));
    const add = $('#anadd'); if (add) add.onclick = () => commit(s => { s.anuais.push({ id: uid(), n: 'Nova conta do ano', mes: null, ultimo: 0, reaj: 5, linha: null }); });
    $$('[data-anx]').forEach(b => b.onclick = () => { const x = S.anuais.find(a => a.id === b.dataset.anx), sal = saldoEnv(x.id); confirma('Excluir "' + x.n + '" das contas do ano?', (sal ? 'Ela tem ' + f(sal) + ' separados (o registro some; o dinheiro de verdade continua onde está). ' : '') + 'A linha da planilha não é apagada.', 'Excluir', () => commit(s => { s.anuais = s.anuais.filter(a => a.id !== x.id); delete s.envelopes[x.id]; }, 'Conta do ano excluída: ' + x.n)); });
    $$('[data-anp]').forEach(b => b.onclick = () => { const x = S.anuais.find(a => a.id === b.dataset.anp), c = contaAno(x);
      if (!S.months.includes(c.cv)) { toast(ml(c.cv) + ' ainda não está na planilha. Acrescente o mês em Meses.'); return; }
      commit(s => { let l = null; for (const g of s.groups) for (const k of g.lines) if (k.id === x.linha) l = k;
        if (!l) { let g = s.groups.find(g => g.id === 'anuais'); if (!g) { g = { id: 'anuais', n: 'Contas do ano', tipo: 'out', lines: [] }; s.groups.push(g); } l = { id: uid(), n: x.n, v: {}, d: null, cat: x.cat || CF.sugerirCategoria(x.n) }; g.lines.push(l); s.anuais.find(a => a.id === x.id).linha = l.id; }
        l.v[c.cv] = c.est; }, x.n + ': ' + f(c.est) + ' lançado em ' + ml(c.cv)); });
  }
  function alertaAnuais(ym) {
    if (ym !== H.ativa || !(S.anuais || []).length) return [];
    const L = contasAno().filter(({ c }) => !c.semMes && c.est), tot = L.reduce((a, { c }) => a + c.porMes, 0), a = [];
    const ja = L.filter(({ c }) => c.n === 1 && c.falta > 0);
    if (ja.length) a.push({ n: 'urg', t: `Vence agora: ${ja.map(({ x, c }) => `<b>${esc(x.n)}</b> (estimado ${f(c.est)}, separado ${f(c.saldo)})`).join(', ')}.`, b: ['Ver contas do ano', '#metas'] });
    if (tot >= 1) a.push({ n: 'inf', ic: 'info', t: `<b>12 avos:</b> separe <b>${f(tot)}</b> este mês para as contas do ano (${L.filter(({ c }) => c.porMes > 0).map(({ x, c }) => esc(x.n) + ' ' + f0(c.porMes)).join(', ')}).`, b: ['Abrir Metas', '#metas'] });
    return a;
  }

  /* ---------- LETREIRO (ticker) de cotações e taxas ----------
     Busca na internet só números públicos (nenhum dado de vocês sai do computador). Sem internet, mostra a última cotação guardada. */
  // Últimos valores conhecidos (usados só se nenhuma fonte responder e não houver cotação guardada). Data entre parênteses no letreiro.
  const COT_FIXAS = { selic: { v: 13.75, em: '2026-11-05' }, usd: { v: 5.65, em: '2026-11-13' }, ibov: { v: 172457, em: '2026-11-13' }, sp500: { v: 7592.40, em: '2026-11-12' }, nasdaq: { v: 25955.34, em: '2026-10-23' }, brent: { v: 116.72, em: '2026-10-23' } };
  // [emoji, nome, categoria, para que serve]
  const COT_INFO = {
    usd: ['💵', 'Dólar comercial', 'Câmbio', 'Principal termômetro de risco do país. Mexe direto no preço de importados, combustível, trigo (pão, macarrão) e eletrônicos.'],
    eur: ['💶', 'Euro', 'Câmbio', 'Importante para o comércio com a Europa e para quem viaja para lá.'],
    ibov: ['📊', 'Ibovespa', 'Bolsa Brasil', 'Principal índice de ações da Bolsa brasileira (B3), em pontos.'],
    nasdaq: ['🇺🇸', 'Nasdaq', 'Bolsa EUA', 'Índice das grandes empresas de tecnologia dos EUA. Dita o "humor" dos mercados no mundo.'],
    sp500: ['🇺🇸', 'S&P 500', 'Bolsa EUA', 'As 500 maiores empresas dos EUA. O termômetro mais usado da economia americana.'],
    selic: ['🏦', 'Selic', 'Juros Brasil', 'Taxa básica de juros, definida pelo Banco Central (Copom). Define o custo do crédito (financiamentos) e o rendimento da renda fixa.'],
    cdi: ['📈', 'CDI', 'Juros Brasil', 'Principal referência dos investimentos de renda fixa (CDB, Tesouro Selic, "caixinhas"). "100% do CDI" = rende esta taxa, antes do imposto.'],
    ipca: ['🛒', 'IPCA 12 meses', 'Inflação', 'Inflação oficial do país nos últimos 12 meses. Se a aplicação rende menos que isso, o dinheiro perde poder de compra.'],
    poup: ['🐷', 'Poupança (mês)', 'Juros Brasil', 'Quanto a poupança rendeu no último mês. Isenta de imposto, mas normalmente rende menos que o CDI.'],
    btc: ['🪙', 'Bitcoin', 'Cripto', 'Moeda digital, em dólares. Sobe e desce muito: não serve para reserva de emergência.'],
    brent: ['🛢️', 'Petróleo Brent', 'Commodities', 'Preço internacional do barril. Influencia a Petrobras e o preço da gasolina e do diesel.']
  };
  const COT_LINKS = [['Cotações do Banco Central', 'https://www.bcb.gov.br/estabilidadefinanceira/historicocotacoes'], ['Selic e Copom (Banco Central)', 'https://www.bcb.gov.br/controleinflacao/taxaselic'], ['Ibovespa (B3)', 'https://www.b3.com.br/pt_br/market-data-e-indices/indices/indices-amplos/ibovespa.htm']];
  const COT_VIVO = { ibov: 'https://www.google.com/finance/quote/IBOV:INDEXBVMF', nasdaq: 'https://www.google.com/finance/quote/.IXIC:INDEXNASDAQ', sp500: 'https://www.google.com/finance/quote/.INX:INDEXSP', brent: 'https://www.google.com/finance/quote/BZW00:NYMEX' };
  let cot = (() => { try { return JSON.parse(D.lsGet('cfcm:cot') || 'null'); } catch (e) { return null; } })();
  const tickerLigado = () => D.lsGet('cfcm:ticker') !== '0';
  async function buscarJSON(url) { const c = new AbortController(), t = setTimeout(() => c.abort(), 8000); try { const r = await fetch(url, { signal: c.signal, cache: 'no-store' }); if (!r.ok) throw 0; return await r.json(); } finally { clearTimeout(t); } }
  const sgs = async n => { const j = await buscarJSON('https://api.bcb.gov.br/dados/serie/bcdata.sgs.' + n + '/dados/ultimos/1?formato=json'); const x = j[j.length - 1]; return { v: parseFloat(String(x.valor).replace(',', '.')), em: x.data.split('/').reverse().join('-') }; };
  const YH = { ibov: '^BVSP', sp500: '^GSPC', nasdaq: '^IXIC', brent: 'BZ=F' };
  async function yahoo(sym) { // gráfico do Yahoo Finance: direto e, se o navegador bloquear, por um intermediário público (só números públicos passam por ele)
    const u = 'https://query1.finance.yahoo.com/v8/finance/chart/' + encodeURIComponent(sym) + '?range=5d&interval=1d';
    const ler = j => { const m = j.chart.result[0].meta, p = m.regularMarketPrice, a = m.chartPreviousClose || m.previousClose; return { v: p, var: a ? (p / a - 1) * 100 : null, em: new Date(m.regularMarketTime * 1000).toISOString() }; };
    try { return ler(await buscarJSON(u)); } catch (e) { return ler(await buscarJSON('https://api.allorigins.win/raw?url=' + encodeURIComponent(u))); }
  }
  async function primeira(...fs) { let erro; for (const fn of fs) { try { const r = await fn(); if (r && r.v !== '' && r.v !== null && isFinite(+r.v)) { const vr = r.var == null || r.var === '' || !isFinite(+r.var) ? null : +r.var, em = typeof r.em === 'string' && /^\d{4}-\d{2}-\d{2}/.test(r.em) ? r.em.slice(0, 24) : null; return { v: +r.v, var: vr, em }; } } catch (e) { erro = e; } } throw erro || new Error('sem dados'); }
  async function sgs2(n) { const j = await buscarJSON('https://api.bcb.gov.br/dados/serie/bcdata.sgs.' + n + '/dados/ultimos/2?formato=json'), num = x => parseFloat(String(x.valor).replace(',', '.')), a = j[j.length - 1], b = j[j.length - 2]; return { v: num(a), var: b ? (num(a) / num(b) - 1) * 100 : null, em: a.data.split('/').reverse().join('-') }; }
  let awCache = null; const aw = async () => awCache || (awCache = buscarJSON('https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL,BTC-USD'));
  const awPar = c => async () => { const j = await aw(); return { v: +j[c].bid, var: +j[c].pctChange, em: new Date(+j[c].timestamp * 1000).toISOString() }; };
  async function atualizarCotacoes(forcar) {
    if (!tickerLigado() && !forcar) return;
    if (!forcar && cot && Date.now() - cot.em < 20 * 60e3) return desenharTicker();
    awCache = null; let hg = null; const chave = D.lsGet('cfcm:hgkey');
    const hgIdx = n => async () => { if (!chave) throw 0; if (!hg) hg = buscarJSON('https://api.hgbrasil.com/finance?format=json-cors&key=' + encodeURIComponent(chave)); const j = await hg; const x = j.results && j.results.stocks && j.results.stocks[n]; if (!x) throw 0; return { v: x.points, var: x.variation }; };
    const fontes = {
      usd: [awPar('USDBRL'), () => sgs2(1), async () => { const j = await buscarJSON('https://api.frankfurter.app/latest?from=USD&to=BRL'); return { v: j.rates.BRL, em: j.date }; }],
      eur: [awPar('EURBRL'), () => sgs2(21619), async () => { const j = await buscarJSON('https://api.frankfurter.app/latest?from=EUR&to=BRL'); return { v: j.rates.BRL, em: j.date }; }],
      btc: [awPar('BTCUSD'), async () => { const j = await buscarJSON('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true'); return { v: j.bitcoin.usd, var: j.bitcoin.usd_24h_change }; }],
      ibov: [hgIdx('IBOVESPA'), () => yahoo(YH.ibov)], nasdaq: [hgIdx('NASDAQ'), () => yahoo(YH.nasdaq)], sp500: [() => yahoo(YH.sp500)], brent: [() => yahoo(YH.brent)],
      selic: [() => sgs(432)], cdi: [() => sgs(4389)], ipca: [() => sgs(13522)], poup: [() => sgs(195)]
    };
    const novo = { em: Date.now(), d: Object.assign({}, cot && cot.d), ok: [] }, ks = Object.keys(fontes);
    const r = await Promise.allSettled(ks.map(k => primeira(...fontes[k]).then(x => { novo.d[k] = x; novo.ok.push(k); })));
    novo.falhas = r.filter(x => x.status === 'rejected').length;
    if (novo.ok.length) { cot = novo; D.lsSet('cfcm:cot', JSON.stringify(cot)); } else if (cot) cot.falhou = Date.now();
    desenharTicker(); if (forcar && !novo.ok.length) toast('Sem internet agora: mostrando os últimos valores guardados.');
  }
  const ORDEM_COT = ['usd', 'eur', 'ibov', 'sp500', 'nasdaq', 'selic', 'cdi', 'ipca', 'poup', 'btc', 'brent'];
  function itensCot() {
    const d = Object.assign({}, cot && cot.d), vivos = cot && cot.ok || [];
    const pct = v => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%', pts = v => Math.round(v).toLocaleString('pt-BR') + ' pts', usd = (v, c) => 'US$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: c || 0, maximumFractionDigits: c || 0 });
    const fmt = { usd: v => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 4, maximumFractionDigits: 4 }), eur: v => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 4, maximumFractionDigits: 4 }), ibov: pts, sp500: pts, nasdaq: pts, selic: v => pct(v) + ' a.a.', cdi: v => pct(v) + ' a.a.', ipca: pct, poup: pct, btc: v => usd(v), brent: v => usd(v, 2) + '/barril' };
    const L = [];
    ORDEM_COT.forEach(k => { let x = d[k], dataTxt = ''; if (!x && COT_FIXAS[k]) { x = COT_FIXAS[k]; dataTxt = ' (' + CF.dataBR(x.em) + ')'; } else if (x && !vivos.includes(k) && x.em) dataTxt = ' (' + CF.dataBR(String(x.em).slice(0, 10)) + ')';
      L.push(x ? [k, fmt[k](x.v) + dataTxt, x.var, COT_VIVO[k], !vivos.includes(k)] : [k, 'sem conexão', null, COT_VIVO[k], true]); });
    return L;
  }
  let tkAnim = null;
  function desenharTicker() {
    const el = $('#ticker'); if (!el) return; el.hidden = !tickerLigado(); if (tkAnim) { cancelAnimationFrame(tkAnim.raf); tkAnim = null; } if (el.hidden) return;
    const its = itensCot(), quando = cot ? new Date(cot.em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : null, parado = D.lsGet('cfcm:tkparado') === '1';
    const chip = ([k, v, vr, link, velho]) => { const [e, n, cat] = COT_INFO[k]; const seta = vr == null || isNaN(vr) ? '' : `<span class="${vr > 0 ? 'up' : vr < 0 ? 'dn' : ''}">${vr > 0 ? '▲' : vr < 0 ? '▼' : '•'} ${Math.abs(vr).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%</span>`;
      return `<button class="tk-i ${velho ? 'velho' : ''}" data-tk="${k}"><small>${cat}</small> ${e} <b>${n}</b> ${v} ${seta}</button>`; };
    const g = `<div class="tk-g">${its.map(chip).join('<span class="tk-s" aria-hidden="true">◆</span>')}<span class="tk-s" aria-hidden="true">◆</span></div>`;
    el.innerHTML = `<div class="tk-vp" tabindex="0" aria-label="Cotações e taxas (letreiro)"><div class="tk-trilho">${g}</div></div>
      <span class="tk-q" title="Última atualização">${quando ? (cot.falhou ? '⚠ ' : '') + quando : 'sem dados'}</span><button class="tk-b" id="tk-pausa" title="${parado ? 'Continuar' : 'Pausar'}" aria-label="${parado ? 'Continuar' : 'Pausar'} o letreiro">${parado ? '▶' : '❚❚'}</button><button class="tk-b" id="tk-mais" title="Ver todas as cotações" aria-label="Ver todas as cotações">⋯</button>`;
    const vp = el.querySelector('.tk-vp'), tr = el.querySelector('.tk-trilho'), g1 = tr.firstElementChild, larg = g1.offsetWidth || 1;
    const copias = Math.ceil(vp.offsetWidth / larg) + 1; for (let i = 0; i < copias; i++) { const c = g1.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('a,button').forEach(b => b.tabIndex = -1); tr.appendChild(c); }
    $$('[data-tk]').forEach(b => b.onclick = painelCotacoes); $('#tk-mais').onclick = painelCotacoes;
    $('#tk-pausa').onclick = () => { D.lsSet('cfcm:tkparado', parado ? '0' : '1'); desenharTicker(); };
    let pos = tkAnim && tkAnim.pos || 0, ult = performance.now(), segura = false;
    vp.onmouseenter = () => segura = true; vp.onmouseleave = () => segura = false; vp.onfocusin = () => segura = true; vp.onfocusout = () => segura = false;
    tkAnim = { pos, raf: 0 };
    const passo = t => { const dt = Math.min(100, t - ult); ult = t; if (!parado && !segura && !document.hidden) { pos -= dt * 0.08; if (-pos >= larg) pos += larg; tr.style.transform = 'translateX(' + pos.toFixed(1) + 'px)'; tkAnim.pos = pos; } tkAnim.raf = requestAnimationFrame(passo); };
    tkAnim.raf = requestAnimationFrame(passo);
  }
  function painelCotacoes() {
    const its = itensCot(), cats = [...new Set(its.map(x => COT_INFO[x[0]][2]))], chave = D.lsGet('cfcm:hgkey') || '';
    modal('Cotações e taxas', `<p class="small mute">${cot ? 'Atualizado em ' + new Date(cot.em).toLocaleString('pt-BR') + '. ' : ''}Fontes: Banco Central (Selic, CDI, IPCA, poupança e, de reserva, dólar e euro), AwesomeAPI e Frankfurter (moedas), CoinGecko (bitcoin), Yahoo Finance (bolsas e petróleo)${chave ? ' e HG Brasil' : ''}. Valor com data entre parênteses = último valor conhecido (a fonte não respondeu agora). Só números públicos são buscados; nenhum dado de vocês sai do computador.</p>
      ${cats.map(ct => `<h3 class="cot-cat">${ct}</h3><ul class="cot-l">${its.filter(x => COT_INFO[x[0]][2] === ct).map(([k, v, vr, link]) => `<li><span class="cot-e">${COT_INFO[k][0]}</span><div><b>${COT_INFO[k][1]}</b> <b class="num">${v}</b>${link ? ` · <a href="${link}" target="_blank" rel="noopener">ver ao vivo ↗</a>` : ''}${vr != null && !isNaN(vr) ? ` <small class="${vr > 0 ? 'pos' : 'neg'}">${vr > 0 ? '▲' : '▼'} ${Math.abs(vr).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% hoje</small>` : ''}<p class="small mute">${COT_INFO[k][3]}</p></div></li>`).join('')}</ul>`).join('')}
      <details class="cot-chave"><summary><b>Fonte extra para Ibovespa e Nasdaq</b> (opcional)</summary><p class="small">As bolsas vêm do Yahoo Finance. Se um dia elas aparecerem com data antiga, dá para usar também a <b>HG Brasil</b>, que tem uma <b>chave gratuita</b>: crie uma conta em <a href="https://console.hgbrasil.com/" target="_blank" rel="noopener">console.hgbrasil.com</a>, gere uma chave com acesso ao "Finance" e cole aqui.</p><label class="small">Chave da HG Brasil<input type="text" id="hg-key" value="${esc(chave)}" placeholder="ex.: a1b2c3d4"></label>${cot && cot.chaveRuim ? '<p class="small neg">A HG Brasil disse que a chave não é válida. Confira.</p>' : ''}</details>
      <p class="small">${COT_LINKS.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t} ↗</a>`).join(' · ')}</p>`,
      [{ t: tickerLigado() ? 'Esconder o letreiro' : 'Mostrar o letreiro', fn: () => { D.lsSet('cfcm:ticker', tickerLigado() ? '0' : '1'); if (tickerLigado()) atualizarCotacoes(true); desenharTicker(); } }, { t: 'Atualizar agora', fn: () => { atualizarCotacoes(true); } }, { t: 'Fechar', c: 'pri' }],
      o => { o.querySelector('#hg-key').onchange = e => { D.lsSet('cfcm:hgkey', e.target.value.trim()); toast('Chave guardada. Buscando as bolsas…'); atualizarCotacoes(true); }; });
  }
  CF.painelCotacoes = () => painelCotacoes();

  /* ---------- SANFONA genérica: abre um, fecha os outros; lembra qual estava aberto entre as atualizações da tela ---------- */
  const sfAberto = {};
  function sanfona(grupo, padrao) {
    const ds = $$('details[data-sf^="' + grupo + ':"]'); if (!ds.length) return;
    let alvo = sfAberto[grupo]; if (alvo === undefined || (alvo !== null && !ds.some(d => d.dataset.sf === alvo))) alvo = padrao === undefined ? null : padrao;
    ds.forEach(d => { d.open = d.dataset.sf === alvo; d.addEventListener('toggle', () => { if (d.open) { sfAberto[grupo] = d.dataset.sf; ds.forEach(o => { if (o !== d) o.open = false; }); } else if (sfAberto[grupo] === d.dataset.sf) sfAberto[grupo] = null; }); });
  }
  /* ---------- PLANO DA SOBRA ---------- */
  function calcPlano() {
    const M = S.months, A = M.includes(H.ativa) ? H.ativa : M[0], idx = M.indexOf(A);
    const lista = [Object.assign({ id: '_res', n: 'Reserva de emergência', alvo: +S.reserva || 0, fixa: 1 }, S.reservaCfg || {}), ...S.metas];
    // a sobra de cada mês, menos o que precisa ser separado para as contas do ano (12 avos)
    const anu = (S.anuais || []).map(x => CF.contaDoAno(S, x, H.ym, A, folgaMes)).filter(c => !c.semMes && c.porMes > 0);
    // o que vai para o "fundo" dos acordos (negativados) não é sobra livre; quando a fila acaba, o fundo volta a ser livre
    const dFundo = ym => { const k = M.indexOf(ym); return (R.fundo[ym] || 0) - (k > 0 ? R.fundo[M[k - 1]] || 0 : 0); };
    const sobras = M.slice(idx).map(ym => ({ ym, v: Math.max(0, R.saldo[ym] - dFundo(ym)) - anu.filter(c => c.parcelas.some(p => p.ym >= ym)).reduce((a, c) => a + c.porMes, 0) }));
    const jaA = Object.values(S.envelopes || {}).flat().filter(e => e.obs === 'Plano da sobra ' + ml(A)).reduce((a, e) => a + e.v, 0);
    if (sobras.length) sobras[0].v = Math.max(0, sobras[0].v - jaA);
    const p = CF.planoSobra(lista.map(m => ({ id: m.id, n: m.n, alvo: +m.alvo || 0, saldo: saldoEnv(m.id), rend: m.rend != null ? +m.rend : 11, limite: +m.aporte || 0 })), sobras);
    p.A = A; p.jaA = jaA; p.lista = lista; p.inicio = (sobras.find(x => x.v > 0.5) || {}).ym || null; p.anuMes = anu.reduce((a, c) => a + c.porMes, 0);
    p.esteMes = p.metas.filter(m => m.porMes[A]).map(m => ({ id: m.id, n: m.n, v: m.porMes[A] })).concat(p.invest.porMes[A] ? [{ id: '_inv', n: 'Investimentos de longo prazo', v: p.invest.porMes[A] }] : []);
    return p;
  }
  function htmlPlano(p) {
    if (S.planoOff) return `<section class="card sec plano"><div class="row" style="justify-content:space-between"><h2>Plano da sobra</h2><button id="pl-on">Ligar o plano</button></div><p class="small mute">Desligado: a sobra só se acumula em "Guardado".</p></section>`;
    const A = p.A, quando = m => m.conclui === 'já' ? '<b class="pos">✓ completa</b>' : m.conclui ? mlLongo(m.conclui) + (m.estimado ? ' <small class="mute">(estimado)</small>' : '') : !(m.alvo > 0) ? '<small class="mute">sem valor de meta</small>' : '<small class="mute">depois de 10 anos</small>';
    const inv = saldoEnv('_inv'), tot = p.esteMes.reduce((a, x) => a + x.v, 0);
    return `<section class="card sec plano"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><h2>Plano da sobra</h2><p class="small" style="margin:4px 0 0">O que sobra a cada mês${S.dividas.length || (S.car.tem !== false) || (S.cons.tem !== false) ? ', depois das dívidas,' : ''} vai, nesta ordem: <b>1º reserva de emergência</b> → <b>as metas</b> (na ordem da lista; ▲▼ para mudar) → <b>investimentos de longo prazo</b>.${p.anuMes ? ' As contas do ano (12 avos) já saem antes: ' + f(p.anuMes) + ' por mês.' : ''}</p></div><button class="lnk" id="pl-off">Desligar</button></div>
      ${!p.inicio ? `<div class="av">${ICON.info}<span>Nos meses da planilha não sobra dinheiro: por enquanto, tudo vai para as contas e as dívidas. Quando sobrar, o plano começa sozinho.</span></div>` : p.somaLimites > p.media + 0.5 && p.media > 0 ? `<div class="av">${ICON.alerta}<span>Os limites por mês das metas somam ${f(p.somaLimites)}, mais do que a sobra média (${f(p.media)}). As últimas da lista vão demorar mais.</span></div>` : ''}
      <div class="scroll"><table class="tbl plano-t"><thead><tr><th scope="col">Ordem</th><th scope="col">Para onde</th><th scope="col">Falta</th><th scope="col">${esc(nomeMes(A))}</th><th scope="col">Completa em</th></tr></thead><tbody>
      ${p.metas.map((m, i) => { const l = p.lista[i], falta = Math.max(0, (+l.alvo || 0) - saldoEnv(l.id)); return `<tr><td>${i + 1}º</td><th scope="row">${esc(m.n)}${+l.aporte ? `<br><small class="mute">no máximo ${f0(+l.aporte)}/mês</small>` : ''}</th><td>${falta ? f(falta) : '—'}</td><td><b>${m.porMes[A] ? f(m.porMes[A]) : '—'}</b></td><td>${quando(m)}</td></tr>`; }).join('')}
      <tr class="inv"><td>${p.metas.length + 1}º</td><th scope="row">Investimentos de longo prazo<br><small class="mute">${inv ? 'separado: ' + f(inv) + ' · ' : ''}o que passar das metas</small></th><td>—</td><td><b>${p.invest.porMes[A] ? f(p.invest.porMes[A]) : '—'}</b></td><td>${p.invest.total ? '<small>' + f0(p.invest.total) + ' até ' + ml(S.months[S.months.length - 1]) + '</small>' : '—'}</td></tr></tbody></table></div>
      ${p.jaA ? `<p class="small pos" style="margin:10px 0 0">✓ ${f(p.jaA)} já separados em ${esc(nomeMes(A))} pelo plano.</p>` : ''}${tot ? `<div class="row" style="margin-top:12px"><button class="pri" data-pl-separar="1">Separar ${p.jaA ? 'o restante' : 'o'} de ${esc(nomeMes(A))} (${f(tot)})</button><span class="small mute">Registra nas metas o dinheiro que vocês separarem de verdade.</span></div>` : ''}
      <p class="small mute" style="margin-top:10px">São sugestões de organização, não recomendação de investimento.</p></section>`;
  }
  function separarPlano() {
    const p = calcPlano(); if (!p.esteMes.length) return toast('Não há sobra prevista neste mês.');
    modal('Separar o dinheiro de ' + nomeMes(p.A), `<p>Marque o que vocês separaram de verdade (numa poupança, CDB, Tesouro, caixinha…). Dá para mudar o valor.</p><ul class="list sep-l">${p.esteMes.map((x, i) => `<li><label class="chk"><input type="checkbox" data-sp="${i}" checked><span>${esc(x.n)}</span></label><input type="text" class="in" data-spv="${i}" inputmode="decimal" value="${NUM.format(x.v)}" aria-label="Valor para ${esc(x.n)}"></li>`).join('')}</ul>`,
      [{ t: 'Cancelar' }, { t: 'Registrar', c: 'pri', fn: o => { const it = []; for (const [i, x] of p.esteMes.entries()) { if (!o.querySelector('[data-sp="' + i + '"]').checked) continue; const v = CF.lerNumero(o.querySelector('[data-spv="' + i + '"]').value); if (!v.ok || v.valor < 0) { toast('Confira o valor de ' + x.n + '.'); return false; } if (v.valor > 0) it.push([x, v.valor]); }
        if (!it.length) return; commit(s => { it.forEach(([x, v]) => (s.envelopes[x.id] = s.envelopes[x.id] || []).push({ v, d: CF.hojeISO(), obs: 'Plano da sobra ' + ml(p.A) })); }, 'Plano da sobra: ' + it.map(([x, v]) => x.n + ' ' + f(v)).join(', ')); } }]);
  }
  function alertaPlano(ym) {
    if (S.planoOff || ym !== H.ativa) return [];
    const p = calcPlano(), tot = p.esteMes.reduce((a, x) => a + x.v, 0); if (!tot) return [];
    return [{ n: 'inf', ic: 'info', t: `<b>Plano da sobra:</b> se sobrar o previsto, separe ${p.esteMes.map(x => esc(x.n) + ' <b>' + f(x.v) + '</b>').join(', ')}.`, b: ['Separar agora', 'plano'] }];
  }

  /* ---------- METAS: dinheiro separado (envelopes) + planejador de compra grande ---------- */
  const TIPOS_COMPRA = {
    imovel: { n: 'Imóvel (casa ou apartamento)', valoriza: 4.5, entrada: 20, juros: 12, prazo: 360, sistema: 'sac' },
    terreno: { n: 'Terreno', valoriza: 5, entrada: 30, juros: 13.5, prazo: 120, sistema: 'sac' },
    carro: { n: 'Carro', valoriza: 4, entrada: 20, juros: 25.3, prazo: 48, sistema: 'price' },
    outro: { n: 'Outro bem', valoriza: 4.5, entrada: 20, juros: 20, prazo: 36, sistema: 'price' }
  };
  const saldoEnv = id => CF.fixo((S.envelopes[id] || []).reduce((a, x) => a + x.v, 0));
  const anosMeses = t => { const a = Math.floor(t / 12), m = t % 12; return t === 0 ? 'já' : 'daqui a ' + [a ? a + (a > 1 ? ' anos' : ' ano') : '', m ? m + (m > 1 ? ' meses' : ' mês') : ''].filter(Boolean).join(' e '); };
  const somaMeses = (ym, t) => { for (let i = 0; i < t; i++) ym = nextYm(ym); return ym; };
  const mlLongo = ym => nomeMes(ym) + ' de ' + ym.slice(0, 4);
  function quandoCompleta(alvo, saldo, aporte, rendAA) {
    if (saldo >= alvo) return 0; if (!(aporte > 0)) return null; const r = CF.mensal(rendAA); let s = saldo;
    for (let t = 1; t <= 600; t++) { s = s * (1 + r) + aporte; if (s >= alvo) return t; } return null;
  }
  function rMetas() {
    const M = S.months, fim = M[M.length - 1], ini = R.fimNeg, A = M.includes(H.ativa) ? H.ativa : M[0];
    const sobraDepois = ini ? Math.max(0, R.saldo[fim]) : 0;
    const lista = [Object.assign({ id: '_res', n: 'Reserva de emergência', alvo: +S.reserva || 0, fixa: 1 }, S.reservaCfg || {}), ...S.metas];
    const totalSep = lista.reduce((a, m) => a + saldoEnv(m.id), 0) + saldoEnv('_inv'), plano = calcPlano(), pm = id => plano.metas.find(x => x.id === id);
    $('#v-metas').innerHTML = `<div class="hero"><div style="flex:1"><span class="tag">Depois das dívidas</span>
      <h1 style="margin-top:12px">${ini ? 'A partir de <span class="pos">' + ml(nextYm(ini)) + '</span> sobram cerca de ' + f0(sobraDepois) + ' por mês para os planos' : 'Primeiro as dívidas; depois, os planos'}</h1>
      <p style="margin:8px 0 0">Separado nas metas hoje: <b class="num">${f(totalSep)}</b> · ${comoF('metas')}</p></div>
      <div class="col"><button class="pri" id="madd">+ Meta</button><button id="cadd">+ Planejar uma compra grande</button></div></div>
     ${htmlPlano(plano)}
     ${htmlAnuais()}
     <section class="sec"><h2>Metas</h2><div class="grid g2" style="margin-top:12px">${lista.map((m, i) => {
       const s = saldoEnv(m.id), alvo = +m.alvo || 0, pct = alvo ? Math.min(100, s / alvo * 100) : 0, ap = +m.aporte || 0, rd = m.rend != null ? +m.rend : 11, pp = !S.planoOff && pm(m.id), t = pp ? null : quandoCompleta(alvo, s, ap, rd), concl = pp ? (pp.conclui && pp.conclui !== 'já' ? pp.conclui : null) : (t ? somaMeses(A, t) : null);
       return `<details class="card meta sf" data-sf="mt:${m.id}"><summary class="sf-s"><span class="sf-t"><b>${esc(m.n)}</b><small>${f0(s)} de ${f0(alvo)}${s >= alvo && alvo ? ' · ✓ completa' : concl ? ' · completa em ' + mlLongo(concl) : ''}</small><span class="bar fina"><i style="width:${pct}%"></i></span></span><span class="sf-v"><b>${Math.round(pct)}%</b><small>guardado</small></span><i class="chev" aria-hidden="true"></i></summary>
        <div class="row" style="justify-content:space-between;align-items:flex-end;margin-top:6px">${m.fixa ? '<span></span>' : `<label class="nome-i">Nome<input type="text" data-mn="${m.id}" value="${esc(m.n)}" aria-label="Nome da meta"></label>`}${m.fixa ? '' : `<span class="row" style="gap:2px"><button class="lnk" data-mu="${i - 1}" ${i > 1 ? '' : 'disabled'} aria-label="Subir">▲</button><button class="lnk" data-md="${i - 1}" ${i < lista.length - 1 ? '' : 'disabled'} aria-label="Descer">▼</button><button class="lixo" data-mx="${m.id}" aria-label="Excluir ${esc(m.n)}">${ICON.lixo}</button></span>`}</div>
        <p class="big-n" style="margin:8px 0"><b>${f(s)}</b> de ${f(alvo)}</p><div class="bar big" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
        <p class="small" style="margin:8px 0">${s >= alvo && alvo ? '<b class="pos">✓ Meta completa!</b>' : concl ? (pp ? 'Pelo Plano da sobra' : 'Guardando ' + f0(ap) + '/mês') + ', completa em <b>' + mlLongo(concl) + '</b>' + (pp ? (pp.estimado ? ' (estimado)' : '') : ' (' + anosMeses(t) + ')') : pp ? (alvo ? 'Pelo Plano da sobra, ainda não completa nos próximos 10 anos.' : 'Informe o valor da meta.') : 'Informe quanto vai guardar por mês para ver quando completa.'}</p>
        <div class="form fm"><label>Valor da meta<input type="text" class="in" ${m.fixa ? 'data-res="1"' : `data-ma="${m.id}"`} inputmode="decimal" value="${NUM.format(alvo)}"></label><label>${S.planoOff ? 'Guardo por mês' : 'No máximo por mês (opcional)'}<input type="text" class="in" data-map="${m.id}" inputmode="decimal" value="${ap ? NUM.format(ap) : ''}" placeholder="${S.planoOff ? '0,00' : 'sem limite'}"></label><label>Rende (% ao ano)<input type="text" class="in" data-mrd="${m.id}" inputmode="decimal" value="${String(rd).replace('.', ',')}"></label></div>
        <div class="row" style="margin-top:10px"><button class="pri" data-eg="${m.id}">Guardar</button><button data-er="${m.id}">Retirar</button>${(S.envelopes[m.id] || []).length ? `<button class="lnk" data-eh="${m.id}">Histórico (${S.envelopes[m.id].length})</button>` : ''}</div></details>`;
     }).join('')}</div>
     <p class="small mute">"Rende" é o rendimento líquido (já tirado o imposto) de onde o dinheiro está guardado. Com a Selic em 13,75% ao ano (nov/2026), aplicações seguras como Tesouro Selic ou CDB de 100% do CDI rendem por volta de 11% a 12% ao ano depois do imposto. A poupança rende menos.</p></section>
     <section class="sec"><h2>Compras grandes</h2><p class="mute" style="margin:4px 0 0">Imóvel, terreno, carro novo… Compare <b>juntar e pagar à vista</b>, <b>juntar a entrada e financiar</b> ou <b>financiar já</b>.</p>${S.compras.map(rCompra).join('') || '<div class="card sec"><p class="mute">Nenhuma compra planejada. Clique em <b>+ Planejar uma compra grande</b>.</p></div>'}</section>`;
    // metas
    $$('[data-mn]').forEach(e => e.onchange = () => commit(s => { s.metas.find(m => m.id === e.dataset.mn).n = e.value; }));
    $$('[data-ma]').forEach(e => e.onchange = () => { const v = lerCampo(e); if (v === null) return render(); const m0 = S.metas.find(m => m.id === e.dataset.ma); commit(s => { s.metas.find(m => m.id === e.dataset.ma).alvo = v; }, 'Meta ' + m0.n + ': ' + f(v)); });
    $$('[data-res]').forEach(e => e.onchange = () => { const v = lerCampo(e); if (v === null) return render(); commit(s => { s.reserva = v; }, 'Reserva de emergência: ' + f(v)); });
    const metaObj = (s, id) => id === '_res' ? (s.reservaCfg = s.reservaCfg || {}) : s.metas.find(m => m.id === id);
    $$('[data-map]').forEach(e => e.onchange = () => { const v = lerCampo(e); if (v === null) return render(); commit(s => { metaObj(s, e.dataset.map).aporte = v; }); });
    $$('[data-mrd]').forEach(e => e.onchange = () => { const v = lerCampo(e); if (v === null) return render(); commit(s => { metaObj(s, e.dataset.mrd).rend = v; }); });
    const mv = (i, j) => commit(s => { const x = s.metas.splice(i, 1)[0]; s.metas.splice(j, 0, x); });
    $$('[data-mu]').forEach(b => b.onclick = () => mv(+b.dataset.mu, +b.dataset.mu - 1)); $$('[data-md]').forEach(b => b.onclick = () => mv(+b.dataset.md, +b.dataset.md + 1));
    $$('[data-mx]').forEach(b => b.onclick = () => { const m = S.metas.find(x => x.id === b.dataset.mx), sal = saldoEnv(m.id); confirma('Excluir a meta "' + m.n + '"?', sal ? 'Ela tem ' + f(sal) + ' separados. O registro desse dinheiro some junto (o dinheiro de verdade continua onde está).' : 'A meta sai da lista.', 'Excluir', () => commit(s => { s.metas = s.metas.filter(x => x.id !== m.id); delete s.envelopes[m.id]; }, 'Meta excluída: ' + m.n)); });
    $('#madd').onclick = () => commit(s => { s.metas.push({ id: uid(), n: 'Nova meta', alvo: 5000 }); });
    const tudo = [...lista, ...(S.anuais || [])];
    const mov = (id, sinal) => { const m = tudo.find(x => x.id === id), sal = saldoEnv(id);
      modal((sinal > 0 ? 'Guardar em: ' : 'Retirar de: ') + m.n, `<p>Saldo da meta: <b>${f(sal)}</b></p><div class="form"><label>Valor<input type="text" class="in" id="ev-v" inputmode="decimal"></label><label>Data<input type="date" class="in" id="ev-d" value="${CF.hojeISO()}"></label><label>Anotação (opcional)<input type="text" id="ev-o" placeholder="${sinal > 0 ? 'ex.: CDB Inter' : 'ex.: passagens'}"></label></div>`,
        [{ t: 'Cancelar' }, { t: sinal > 0 ? 'Guardar' : 'Retirar', c: 'pri', fn: o => { const v = CF.lerNumero(o.querySelector('#ev-v').value); if (!v.ok || v.valor <= 0) { toast('Informe o valor.'); return false; } if (sinal < 0 && v.valor > sal + 0.005) { toast('A meta só tem ' + f(sal) + '.'); return false; }
          commit(s => { (s.envelopes[id] = s.envelopes[id] || []).push({ v: sinal * v.valor, d: o.querySelector('#ev-d').value || CF.hojeISO(), obs: o.querySelector('#ev-o').value.trim() }); }, (sinal > 0 ? 'Guardado ' : 'Retirado ') + f(v.valor) + (sinal > 0 ? ' em ' : ' de ') + m.n); } }]); };
    $$('[data-eg]').forEach(b => b.onclick = () => mov(b.dataset.eg, 1)); $$('[data-er]').forEach(b => b.onclick = () => mov(b.dataset.er, -1));
    $$('[data-eh]').forEach(b => b.onclick = () => { const id = b.dataset.eh, m = tudo.find(x => x.id === id), l = S.envelopes[id] || [];
      modal('Histórico: ' + m.n, `<ul class="list">${l.map((x, k) => `<li><span style="flex:1">${x.d ? CF.dataBR(x.d) + '/' + x.d.slice(2, 4) : ''} ${esc(x.obs)}</span><b class="${x.v < 0 ? 'neg' : 'pos'}">${x.v < 0 ? '−' : '+'}${f(Math.abs(x.v))}</b><button class="lixo" data-ehx="${k}" aria-label="Apagar este registro">${ICON.lixo}</button></li>`).reverse().join('')}</ul><p>Saldo: <b>${f(saldoEnv(id))}</b></p>`, null, (o, fechar) => o.querySelectorAll('[data-ehx]').forEach(x => x.onclick = () => { fechar(); commit(s => { s.envelopes[id].splice(+x.dataset.ehx, 1); }, 'Registro apagado'); })); });
    // compras
    $('#cadd').onclick = () => { const t = TIPOS_COMPRA.imovel; commit(s => { s.compras.push({ id: uid(), n: 'Nova compra', tipo: 'imovel', preco: 300000, guardado: 0, aporte: Math.round(sobraDepois / 100) * 100 || 1000, rend: 11, valoriza: t.valoriza, entrada: t.entrada, juros: t.juros, prazo: t.prazo, sistema: t.sistema, aluguel: 0, ini: ini ? nextYm(ini) : A }); }); };
    sanfona('an', null); sanfona('mt', null); sanfona('cp', S.compras.length === 1 ? 'cp:' + S.compras[0].id : null);
    if ($('#pl-off')) $('#pl-off').onclick = () => commit(s => { s.planoOff = true; }, 'Plano da sobra desligado');
    if ($('#pl-on')) $('#pl-on').onclick = () => commit(s => { delete s.planoOff; }, 'Plano da sobra ligado');
    $$('[data-pl-separar]').forEach(b => b.onclick = separarPlano);
    ligarCompras(); ligarAnuais();
  }
  const planoDe = c => CF.planejarCompra(Object.assign({}, c, { aluguel: c.tipo === 'imovel' ? c.aluguel : 0 }));
  function rCompra(c) {
    const r = planoDe(c), ini = c.ini || S.months[0], renda = S.months.reduce((a, ym) => a + R.ent[ym], 0) / S.months.length;
    const inp = (k, lab, dec, extra) => `<label>${lab}<input type="text" class="in" data-cp="${c.id}|${k}" inputmode="decimal" value="${c[k] != null && c[k] !== '' ? (dec ? String(c[k]).replace('.', ',') : NUM.format(c[k])) : ''}">${extra || ''}</label>`;
    const caminhos = [['vista', 'Juntar e pagar à vista', r.vista], ['comEntrada', 'Juntar a entrada e financiar', r.comEntrada], ['ja', 'Financiar já', r.ja]];
    const validos = caminhos.filter(([k, , x]) => x && !(k === 'ja' && x.faltaEntrada > 0));
    const custo = x => x.total + x.espera, menorCusto = validos.length ? Math.min(...validos.map(([, , x]) => custo(x))) : null, maisCedo = validos.length ? Math.min(...validos.map(([, , x]) => x.t)) : null;
    const card = ([k, titulo, x]) => {
      if (!x) return `<div class="caminho nao"><h4>${titulo}</h4><p>Não acontece em 50 anos com esse valor guardado por mês. Aumente o "guardo por mês".</p></div>`;
      if (k === 'ja' && x.faltaEntrada > 0) return `<div class="caminho nao"><h4>${titulo}</h4><p>Falta <b>${f(x.faltaEntrada)}</b> para a entrada mínima de ${c.entrada}% (${f(c.preco * c.entrada / 100)}). Os bancos normalmente exigem essa entrada.</p></div>`;
      const pc = renda ? x.fin.p1 / renda : 0, sem = x.fin.p1 ? semaforo(pc, 0.3, 0.4, false) : null, quando = somaMeses(ini, x.t);
      return `<div class="caminho ${custo(x) === menorCusto ? 'barato' : ''} ${x.t === maisCedo ? 'cedo' : ''}"><h4>${titulo}</h4>${custo(x) === menorCusto ? '<span class="selo ok">Mais barato</span> ' : ''}${x.t === maisCedo ? '<span class="selo az">Mais rápido</span>' : ''}
        <p class="q">Compra em <b>${mlLongo(quando)}</b><br><small>${x.t ? anosMeses(x.t).replace('daqui a ', '') + ' depois de começar a guardar' : 'logo que começar'}</small></p>
        <dl><dt>Preço na época</dt><dd>${f0(x.preco)}</dd><dt>${k === 'vista' ? 'Pago à vista' : 'Entrada'}</dt><dd>${f0(x.entrada)}</dd>
        ${x.fin.pv ? `<dt>Financiado</dt><dd>${f0(x.fin.pv)}</dd><dt>Parcela</dt><dd>${c.sistema === 'sac' ? f0(x.fin.p1) + ' caindo até ' + f0(x.fin.pn) : f0(x.fin.p1)}<br><small>${c.prazo}x · ${Math.round(pc * 100)}% da renda média <span class="sem-${sem[0]}">(${sem[1]})</span></small></dd><dt>Juros pagos</dt><dd class="neg">${f0(x.fin.juros)}</dd>` : ''}
        ${x.espera ? `<dt>Aluguel até comprar</dt><dd class="neg">${f0(x.espera)}</dd>` : ''}<dt><b>Custo total</b></dt><dd><b>${f0(custo(x))}</b></dd></dl></div>`;
    };
    const conc = (() => { const v = r.vista, e = r.comEntrada; if (!v || !e) return ''; const dif = custo(e) - custo(v), anos = (v.t - e.t) / 12;
      return `<p class="concl">${ICON.alerta}<span>Pagando à vista, ${dif > 0 ? 'vocês economizam <b>' + f0(dif) + '</b>' : 'vocês gastam <b>' + f0(-dif) + '</b> a mais'} em relação a financiar, mas compram <b>${anos.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} ${anos === 1 ? 'ano' : 'anos'} depois</b>. ${c.aluguel ? 'O aluguel até comprar já está na conta.' : (c.tipo === 'imovel' ? 'Se hoje vocês pagam aluguel, coloque o valor: muda bastante a comparação.' : '')}</span></p>`; })();
    const melhor = validos.length ? validos.reduce((a, b) => custo(b[2]) < custo(a[2]) ? b : a) : null;
    return `<details class="card sec compra sf" data-sf="cp:${c.id}"><summary class="sf-s"><span class="sf-t"><b>${esc(c.n)}</b><small>${TIPOS_COMPRA[c.tipo] ? TIPOS_COMPRA[c.tipo].n : ''} · guardando ${f0(c.aporte)}/mês${melhor ? ' · mais barato: ' + melhor[1].toLowerCase() + ' (' + mlLongo(somaMeses(ini, melhor[2].t)) + ')' : ''}</small></span><span class="sf-v"><b>${f0(c.preco)}</b><small>preço hoje</small></span><i class="chev" aria-hidden="true"></i></summary>
      <div class="row" style="justify-content:space-between;align-items:flex-end;margin-top:6px"><label class="nome-i">Nome<input type="text" data-cpn="${c.id}" value="${esc(c.n)}" aria-label="Nome da compra"></label><span class="row"><button data-cpm="${c.id}">Criar meta com a entrada</button><button class="lixo" data-cpx="${c.id}" aria-label="Excluir ${esc(c.n)}">${ICON.lixo}</button></span></div>
      <div class="form" style="margin-top:12px"><label>O que é<select data-cpt="${c.id}">${Object.entries(TIPOS_COMPRA).map(([k, t]) => `<option value="${k}" ${k === c.tipo ? 'selected' : ''}>${t.n}</option>`).join('')}</select></label>
        ${inp('preco', 'Preço hoje (R$)')}${inp('guardado', 'Já tenho guardado (R$)')}${inp('aporte', 'Consigo guardar por mês (R$)')}
        <label>Começo a guardar em<select data-cpi="${c.id}">${opts([...new Set([ini, ...S.months])].sort(), ini)}</select></label>
        ${inp('rend', 'Rende (% ao ano, líquido)', 1)}${inp('valoriza', 'O preço sobe (% ao ano)', 1)}${inp('entrada', 'Entrada exigida (%)', 1)}
        ${inp('juros', 'Juros do financiamento (% ao ano)', 1, `<small class="mute">= ${(CF.mensal(c.juros) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% ao mês</small>`)}${inp('prazo', 'Prazo (meses)', 1)}
        <label>Tabela<select data-cps="${c.id}"><option value="sac" ${c.sistema === 'sac' ? 'selected' : ''}>SAC (parcela começa alta e cai)</option><option value="price" ${c.sistema === 'price' ? 'selected' : ''}>Price (parcela fixa)</option></select></label>
        ${c.tipo === 'imovel' ? inp('aluguel', 'Aluguel pago hoje (R$/mês)') : ''}</div>
      <div class="caminhos">${caminhos.map(card).join('')}</div>${conc}
      <h4 style="margin-top:14px">Guardado × preço do bem até poder pagar à vista</h4><div class="gbox" id="g-cp-${c.id}"></div>
      <p class="small mute">Estimativa para comparar caminhos, não é recomendação de investimento. Antes de fechar, peça ao banco a simulação com o <b>CET</b> (custo efetivo total, com seguros e taxas). Taxas sugeridas de nov/2026: imóvel ~11% a 12% ao ano + TR; carro ~1,9% ao mês.</p></details>`;
  }
  function ligarCompras() {
    const achar = id => S.compras.find(c => c.id === id);
    $$('[data-cp]').forEach(e => e.onchange = () => { const [id, k] = e.dataset.cp.split('|'), v = lerCampo(e); if (v === null) return render(); commit(s => { s.compras.find(c => c.id === id)[k] = k === 'prazo' ? Math.max(1, Math.round(v)) : v; }); });
    $$('[data-cpn]').forEach(e => e.onchange = () => commit(s => { s.compras.find(c => c.id === e.dataset.cpn).n = e.value.trim() || 'Compra'; }));
    $$('[data-cpt]').forEach(e => e.onchange = () => { const t = TIPOS_COMPRA[e.value]; commit(s => { Object.assign(s.compras.find(c => c.id === e.dataset.cpt), { tipo: e.value, valoriza: t.valoriza, entrada: t.entrada, juros: t.juros, prazo: t.prazo, sistema: t.sistema }); }, 'Compra: valores típicos de ' + t.n.toLowerCase()); });
    $$('[data-cps]').forEach(e => e.onchange = () => commit(s => { s.compras.find(c => c.id === e.dataset.cps).sistema = e.value; }));
    $$('[data-cpi]').forEach(e => e.onchange = () => commit(s => { s.compras.find(c => c.id === e.dataset.cpi).ini = e.value; }));
    $$('[data-cpx]').forEach(b => b.onclick = () => { const c = achar(b.dataset.cpx); confirma('Excluir o plano "' + c.n + '"?', 'Só o plano sai; nada mais muda.', 'Excluir', () => commit(s => { s.compras = s.compras.filter(x => x.id !== c.id); })); });
    $$('[data-cpm]').forEach(b => b.onclick = () => { const c = achar(b.dataset.cpm), r = planoDe(c), alvo = r.comEntrada ? r.comEntrada.entrada : c.preco * c.entrada / 100;
      commit(s => { s.metas.push({ id: uid(), n: 'Entrada: ' + c.n, alvo: Math.round(alvo), aporte: c.aporte, rend: c.rend }); }, 'Meta criada: entrada de ' + c.n + ' (' + f0(alvo) + ')'); });
    const desenhar = c => { const box = document.getElementById('g-cp-' + c.id); if (!box || box.dataset.ok) return; box.dataset.ok = 1; const r = planoDe(c), ini = c.ini || S.months[0], passo = Math.max(1, Math.ceil(r.serie.length / 18)); r.serie = r.serie.filter((p, i) => i % passo === 0 || i === r.serie.length - 1); const L = r.serie.map(p => somaMeses(ini, p.t));
      grafico(box, { titulo: 'Guardado e preço do bem ' + c.n, tipo: 'linha', labels: L, series: [{ n: 'Guardado (com rendimento)', cor: 'var(--pos)', v: r.serie.map(p => p.guardado) }, { n: 'Preço do bem', cor: 'var(--c-avos)', tracejado: true, v: r.serie.map(p => p.preco) }, { n: 'Entrada (' + c.entrada + '%)', cor: 'var(--blue)', tracejado: true, v: r.serie.map(p => CF.fixo(p.preco * c.entrada / 100)) }] }); };
    S.compras.forEach(c => { const d = document.querySelector('details[data-sf="cp:' + c.id + '"]'); if (!d) return; if (d.open) desenhar(c); d.addEventListener('toggle', () => { if (d.open) desenhar(c); }); });
  }

  /* ---------- BACKUP ---------- */
  $('#troca').onclick = () => abrirTroca();
  { $('#troca').innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="12" height="9" rx="1.5"/><path d="M1 16h14"/><rect x="16" y="7" width="6" height="12" rx="1.5"/><path d="M18.5 16.5h1"/></svg><span class="tr-t">Celular e PC</span>'; $('#troca').title = 'Celular e computador: enviar os dados daqui ou receber do outro aparelho'; $('#troca').setAttribute('aria-label', 'Celular e computador: enviar ou receber os dados'); const g = $('#troca-g'); if (g) g.textContent = '⇄ Celular e computador (enviar / receber)'; }
  $('#bk').onclick = async () => {
    const a = D.arquivo(), copias = await D.listarCopias();
    const dt = ms => new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const prot = D.protegido();
    const atl = htmlAtalho(true, true);
    const nBlocos = S.groups.length, nCart = S.groups.filter(g => g.cartao).length;
    const linhaM = (ir, ic, t, st, cls) => `<li><button class="cfg-r${cls ? ' ' + cls : ''}" data-ir="${ir}"><span class="cfg-i" aria-hidden="true">${ic}</span><span class="cfg-t">${t}</span>${st ? `<small class="cfg-s">${st}</small>` : ''}<i class="cfg-c" aria-hidden="true">›</i></button></li>`;
    const painel = (id, t, corpo, man) => `<section class="cfg-p" data-p="${id}" hidden><button class="cfg-volta" data-volta-cfg>‹ Configurações</button><h4>${t}</h4>${corpo}${man ? `<p style="margin-top:14px">${comoF(man)}</p>` : ''}</section>`;
    modal('⚙️ Configurações', `<ul class="cfg-m" data-p="menu">
    ${linhaM('nomes', '👥', 'Nomes da família', esc(S.nomes.join(', ')))}
    ${linhaM('blocos', '🧱', 'Blocos e cartões', nBlocos + ' blocos · ' + nCart + (nCart === 1 ? ' cartão' : ' cartões'))}
    ${linhaM('cores', '🎨', 'Cores dos blocos', '')}
    ${linhaM('cats', '🏷️', 'Categorias', S.cats.length + '')}
    ${linhaM('troca', '⇄', 'Celular e computador', '')}
    ${linhaM('virada', '📅', 'Dia em que o mês vira', 'dia ' + (S.virada || 20))}
    ${linhaM('cot', '📈', 'Cotações no topo', tickerLigado() ? 'ligadas' : 'desligadas')}
    ${temPastaApi() ? linhaM('pasta', '📁', 'Pasta do controle', pastaH ? esc(pastaH.name) : 'não escolhida') : ''}
    ${linhaM('atalho', '📌', ehCelular() ? 'Ícone na tela inicial' : 'Ícone na área de trabalho', atl ? '' : '✓ pronto')}
    ${linhaM('senha', ICON_CADEADO, 'PIN ou senha', prot ? '<span class="pos">ligada</span>' : 'desligada')}
    ${linhaM('backup', '💾', 'Backup e planilhas', '')}
    ${linhaM('copias', '🕘', 'Cópias automáticas', copias.length + '')}
    ${linhaM('manual', '📖', 'Manual', '')}
    ${linhaM('zero', '🗑️', 'Começar do zero', '', 'dang')}</ul>
  ${painel('blocos', '🧱 Blocos e cartões', `<ul class="list cfg-bl">${S.groups.map(g => `<li class="g-${esc(g.id)}"><span class="cfg-bn">${esc(g.n)}<small class="mute">${g.cartao ? 'cartão' + (g.cartao.cancelado ? ' cancelado' : '') : g.tipo === 'in' ? 'receitas' : 'despesas'} · ${g.lines.length} ${g.lines.length === 1 ? 'linha' : 'linhas'}</small></span><button class="ico" data-bloco="${esc(g.id)}" aria-label="Editar ${esc(g.n)}">${ICON.lapis}</button></li>`).join('')}</ul><button class="pri" id="cfg-nb" style="margin-top:12px">+ Novo bloco ou cartão</button>`, 'cartoes')}
  ${temPastaApi() ? painel('pasta', '📁 Pasta do controle', htmlPasta(), 'backup') : ''}
  ${painel('atalho', '📌 ' + (ehCelular() ? 'Ícone na tela inicial' : 'Ícone na área de trabalho'), atl ? atl.replace(/<details class="card sec atalho"[^>]*>/, '<div class="cfg-at">').replace(/<summary class="sf-s">[\s\S]*?<\/summary>/, '').replace(/<\/details>\s*$/, '</div>') : '<p class="pos">✓ O controle já está aberto como aplicativo.</p>' + (ehCelular() ? '' : '<details class="small"><summary>O ícone não está na área de trabalho?</summary><ol class="passo-l"><li>No Edge, digite na barra de endereço <b>edge://apps</b> e aperte Enter.</li><li>No <b>Controle Financeiro</b>, clique em <b>⋯</b> → <b>Criar atalho na área de trabalho</b>.</li></ol></details>'), 'comecar')}
  ${painel('senha', ICON_CADEADO + ' PIN ou senha', prot ? `<p class="pos"><b>Ligada.</b></p><div class="col"><button id="sg-bloq">Bloquear agora</button><button id="sg-troca">Trocar PIN/senha</button><button id="sg-rem" class="dang">Remover proteção</button></div><label class="small" style="display:block;margin-top:12px">Bloquear sozinho depois de <select id="sg-min">${[[1, '1 minuto'], [5, '5 minutos'], [10, '10 minutos'], [30, '30 minutos'], [0, 'nunca']].map(([v, t]) => `<option value="${v}" ${v === minutosBloqueio() ? 'selected' : ''}>${t}</option>`).join('')}</select></label>` : `<p>Desligada.</p><button class="pri" id="sg-ativa">Proteger com PIN ou senha</button>`, 'senha')}
  ${painel('backup', '💾 Backup e planilhas', `<div class="col"><button id="bj" class="pri">Baixar backup${prot ? ' protegido' : ''} (.json)</button>${prot ? '<button id="bjs">Baixar backup sem senha</button>' : ''}<button id="bx">Baixar planilha do Excel (.xlsx)</button><button id="bc">Baixar .csv</button>${a.suportado ? '<button id="bfh">' + (a.tem ? 'Trocar arquivo de dados (' + esc(a.nome) + ')' : 'Guardar os dados num arquivo') + '</button>' : ''}<label class="btn arquivo">Restaurar um backup baixado<input type="file" id="bf" accept=".json,application/json"></label></div>`, 'backup')}
  ${painel('copias', '🕘 Cópias automáticas', copias.length ? `<ul class="list copias">${copias.map(c => `<li><span style="flex:1">${dt(c.em)}<br><small class="mute">${esc(c.motivo)}</small></span><button data-volta="${c.id}">Voltar para esta</button></li>`).join('')}</ul>` : '<p class="mute">Nenhuma cópia ainda.</p>', 'backup')}`, null, (o, fechar) => {
      const dl = async (name, data) => { const json = name.endsWith('.json'), r = await baixar(name, data, json ? 'application/json' : 'application/octet-stream'); if (r && json) D.lsSet('cf_backup', String(Date.now())); }; 
      o.classList.add('lado'); { const h = o.querySelector('.md h3'); h.insertAdjacentHTML('beforeend', '<button class="gav-x" aria-label="Fechar as configurações" title="Fechar (Esc)">✕</button>'); h.querySelector('.gav-x').onclick = () => fechar(); }
      const mostrar = id => { o.querySelectorAll('[data-p]').forEach(x => { x.hidden = x.dataset.p !== id; }); const m = o.querySelector('.md'); if (m) m.scrollTop = 0; const alvo = o.querySelector(id === 'menu' ? '.cfg-r' : '[data-p="' + id + '"] h4'); if (alvo) { if (alvo.tagName === 'H4') alvo.tabIndex = -1; alvo.focus({ preventScroll: true }); } };
      const ACOES = { cot: () => { D.lsSet('cfcm:ticker', tickerLigado() ? '0' : '1'); if (tickerLigado()) atualizarCotacoes(true); desenharTicker(); toast(tickerLigado() ? 'Cotações ligadas' : 'Cotações desligadas (para ligar de novo: Configurações)'); }, nomes: editarNomes, virada: ajustarVirada, cores: abrirCores, cats: editarCategorias, troca: abrirTroca, manual: () => irAjuda('comecar'), zero: comecarDoZero };
      o.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => { const id = b.dataset.ir; if (ACOES[id]) { fechar(); setTimeout(ACOES[id], 0); } else mostrar(id); });
      o.querySelectorAll('[data-volta-cfg]').forEach(b => b.onclick = () => mostrar('menu'));
      o.addEventListener('click', e => { if (e.target.closest('[data-man],[data-bloco]')) fechar(); });
      o.querySelector('#cfg-nb').onclick = () => { fechar(); setTimeout(novoBloco, 0); };
      ligarAtalho(); ligarReceber(o); ligarPasta(o); setTimeout(() => { const m = o.querySelector('.md'); if (m) m.scrollTop = 0; const h = o.querySelector('.md h3'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }, 60);
      o.querySelector('#bj').onclick = async () => dl('controle-financeiro-' + new Date().toISOString().slice(0, 10) + (prot ? '-protegido' : '') + '.json', await D.conteudoArquivo(S));
      if (o.querySelector('#bjs')) o.querySelector('#bjs').onclick = () => confirma('Baixar sem senha?', 'Quem tiver esse arquivo poderá ver todos os seus dados. Prefira o backup protegido.', 'Baixar sem senha', async () => dl('controle-financeiro-' + new Date().toISOString().slice(0, 10) + '-SEM-SENHA.json', await D.conteudoArquivo(S, true)));
      if (o.querySelector('#sg-ativa')) o.querySelector('#sg-ativa').onclick = () => { fechar(); configurarProtecao(); };
      if (o.querySelector('#sg-bloq')) o.querySelector('#sg-bloq').onclick = () => { fechar(); bloquearAgora(); };
      if (o.querySelector('#sg-troca')) o.querySelector('#sg-troca').onclick = () => { fechar(); trocarSegredo(); };
      if (o.querySelector('#sg-rem')) o.querySelector('#sg-rem').onclick = () => { fechar(); removerProtecao(); };
      if (o.querySelector('#sg-min')) o.querySelector('#sg-min').onchange = e => { D.lsSet('cfcm:bloqueio', e.target.value); armarBloqueio(); toast(+e.target.value ? 'Bloqueio automático: ' + e.target.selectedOptions[0].text : 'Bloqueio automático desligado'); };
      o.querySelector('#bx').onclick = () => { exportarXLSX(); };
      o.querySelector('#bc').onclick = () => {
        const M = S.months, q = x => '"' + String(x).replace(/"/g, '""') + '"', n = v => (+v || 0).toFixed(2).replace('.', ','); const L = [['Item', ...M.map(ml)].map(q).join(';')];
        S.groups.forEach(g => { L.push(q(g.n.toUpperCase())); g.lines.forEach(l => L.push([q(l.n), ...M.map(ym => n(g.tipo === 'in' ? CF.valorEfetivo(S, R, l, ym) : -CF.valorEfetivo(S, R, l, ym)))].join(';'))); });
        [['Entradas', 'ent', 1], ['Saídas', 'sai', -1], ['Sobra do mês', 'saldo', 1], ['Guardado (acumulado)', 'acum', 1]].forEach(([t, k, sg]) => L.push([q(t), ...M.map(ym => n(sg * R[k][ym]))].join(';')));
        L.push([q('Carro: falta quitar'), ...M.map(ym => n(R.car[ym].B))].join(';')); L.push([q('Consignado: falta quitar'), ...M.map(ym => n(R.cons[ym].B))].join(';'));
        dl('controle-financeiro.csv', '﻿' + L.join('\r\n'));
      };
      const bfh = o.querySelector('#bfh'); if (bfh) bfh.onclick = () => { fechar(); if (D.arquivo().tem) escolherArquivo(); else guiaArquivo(); };
      o.querySelectorAll('[data-volta]').forEach(b => b.onclick = async () => {
        if (D.soLeitura()) return toast('Esta janela está só para leitura.');
        const st = await D.lerCopia(+b.dataset.volta); if (!st) return toast('Cópia não encontrada.');
        await D.copia(S, 'antes de voltar para uma cópia'); D.antesDeMudar(S); fechar(); trocarEstado(st, 'Dados voltaram para a cópia escolhida');
      });
      o.querySelector('#bf').onchange = e => { const fl = e.target.files[0]; if (fl) restaurarArquivo(fl, fechar); };
    });
  };
  /* restaura um backup (.json) ou o meus-dados.json; se for protegido, pede o PIN/senha/código DELE */
  async function restaurarArquivo(fl, depois) {
    try {
      let d = JSON.parse(await fl.text());
      if (d.dados && d.cofre) { const seg = await pedirTexto('Backup protegido', 'Este arquivo tem senha. Digite o PIN ou a senha dele (ou o código de recuperação).'); if (seg === null) return; try { d = await D.abrirBackup(d, seg); } catch (e1) { d = await D.abrirBackup(d, seg, true); } }
      else if (d.state) d = d.state;
      const v = CF.validar(CF.migrar(d)); avisosValid = v.avisos;
      if (S) { await D.copia(S, 'antes de restaurar backup'); D.antesDeMudar(S); }
      if (depois) depois(); S = v.st; await salvar(); if (view === 'inicio') location.hash = 'mes'; render(); faixa(); toast('Dados restaurados de ' + fl.name);
      if (!D.protegido()) setTimeout(() => modal('Proteger com PIN?', '<p>Os dados foram restaurados neste aparelho. Quer protegê-los com PIN ou senha agora?</p>', [{ t: 'Agora não' }, { t: 'Proteger', c: 'pri', fn: () => { setTimeout(configurarProtecao, 50); } }]), 400);
    } catch (err) { toast(err && err.message ? err.message : 'Arquivo inválido'); }
  }
  /* ---------- levar os dados para outro aparelho (arquivo pelo WhatsApp) ---------- */
  function ehCelular() { return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  const dataHora = ms => new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const DRIVE = { play: 'https://play.google.com/store/apps/details?id=com.google.android.apps.docs', ios: 'https://apps.apple.com/br/app/google-drive/id507874739', web: 'https://drive.google.com/drive/my-drive' };
  const linkInstalarDrive = () => /iPhone|iPad|iPod/i.test(navigator.userAgent) ? DRIVE.ios : DRIVE.play;
  /* 📂 pasta "envio" dentro do Google Drive do computador (Google Drive para computador, grátis): o app grava direto lá e o Drive sobe sozinho */
  let envioH = null;
  async function envioAtual(pedir) {
    if (!temPastaApi()) return null;
    if (!envioH) { try { envioH = await D.envioLer(); } catch (e) { } }
    if (!envioH) return null;
    try { let p = await envioH.queryPermission({ mode: 'readwrite' }); if (p !== 'granted' && pedir) p = await envioH.requestPermission({ mode: 'readwrite' }); return p === 'granted' ? envioH : null; } catch (e) { return null; }
  }
  async function escolherEnvio() {
    try { const h = await window.showDirectoryPicker({ id: 'cf-envio', mode: 'readwrite' }); envioH = h; await D.envioGuardar(h); toast('Pasta de envio: ' + h.name + '. Os envios vão direto para lá.'); return h; }
    catch (e) { if (e && e.name !== 'AbortError') toast('Não consegui usar essa pasta: ' + (e.message || e)); return null; }
  }
  /* o arquivo mais novo do controle que está na pasta de envio */
  async function maisNovoNoEnvio() {
    const h = await envioAtual(true); if (!h) return null; let melhor = null;
    for await (const [n, x] of h.entries()) { if (x.kind !== 'file' || !/^controle-financeiro.*\.(txt|json)$/i.test(n)) continue; const fl = await x.getFile(); if (!melhor || fl.lastModified > melhor.lastModified) melhor = fl; }
    return melhor;
  }
  /* link da pasta "envio" no site do Drive (cada pessoa tem o seu; fica só neste aparelho) */
  const linkDrive = () => { const l = D.lsGet('cfcm:driveLink'); return l && /^https:\/\/drive\.google\.com\//.test(l) ? l : DRIVE.web; };
  function htmlCaminhoDrive() {
    if (ehCelular()) return '';
    const l = D.lsGet('cfcm:driveLink') || '';
    return `<details class="small dr-cfg"${envioH ? '' : ' open'}><summary><b>⚙️ Deixar o envio direto (sem baixar e subir)</b></summary>
      ${temPastaApi() ? `<p><b>1. Pasta de envio:</b> com o <b>Google Drive para computador</b> (grátis) instalado, o Drive aparece como uma unidade no computador (normalmente <b>G:</b>). Escolha a pasta <b>G:\\Meu Drive\\envio</b>: o app grava o arquivo lá e o Drive sobe sozinho — um clique só. Também dá para <b>receber</b> o arquivo mais novo dali com um clique.</p>
      <div class="row"><button data-envio class="${envioH ? '' : 'pri'}">📂 ${envioH ? 'Trocar a pasta de envio (' + esc(envioH.name) + ')' : 'Escolher a pasta de envio'}</button><a class="btn" href="https://www.google.com/intl/pt-BR/drive/download/" target="_blank" rel="noopener">Baixar o Google Drive para computador</a></div>` : ''}
      <p style="margin-top:10px"><b>2. Link da sua pasta no site do Drive</b> (opcional): abra a pasta <b>envio</b> no Drive, copie o endereço lá de cima e cole aqui. O botão <b>Abrir o Google Drive</b> passa a abrir direto nela.</p>
      <div class="row"><input type="url" id="dr-link" placeholder="https://drive.google.com/drive/folders/..." value="${esc(l)}" style="flex:1;min-width:220px"><button id="dr-ok">Guardar link</button></div></details>`;
  }
  function ligarCaminhoDrive(o, refazer) {
    const b = o.querySelector('[data-envio]'); if (b) b.onclick = async () => { if (await escolherEnvio()) refazer(); };
    const ok = o.querySelector('#dr-ok'); if (ok) ok.onclick = () => { const v = o.querySelector('#dr-link').value.trim(); if (v && !/^https:\/\/drive\.google\.com\//.test(v)) return toast('Esse link não é do Google Drive (precisa começar com https://drive.google.com/).'); D.lsSet('cfcm:driveLink', v); toast(v ? 'Link guardado. "Abrir o Google Drive" vai direto na sua pasta.' : 'Link removido.'); refazer(); };
  }
  /* ⇄ um botão só: enviar daqui ou receber aqui (pelo Google Drive) */
  function abrirTroca() {
    if (!S) return;
    const cel = ehCelular(), aqui = cel ? 'celular' : 'computador', outro = cel ? 'computador' : 'celular';
    modal('⇄ Celular e computador', `<p>Cada aparelho guarda os seus dados. Para continuar no outro, <b>envie</b> deste e <b>receba</b> no outro. O caminho é o <b>Google Drive</b> da sua conta Google.</p>
      <div class="troca-g"><button class="troca-b" id="tr-env"><span class="tb-i">📤</span><b>Enviar deste ${aqui}</b><small>para usar no ${outro}</small></button>
      <label class="troca-b arquivo-b"><input type="file" data-receber accept=".txt,.json,text/plain,application/json"><span class="tb-i">📥</span><b>Receber neste ${aqui}</b><small>${envioH && !cel ? 'escolher o arquivo' : 'o arquivo que veio do ' + outro}</small></label></div>
      ${envioH && !cel ? `<div class="row"><button class="pri" id="tr-novo">📥 Receber o mais novo da pasta ${esc(envioH.name)}</button></div>` : ''}
      <p class="small mute">Regra do bastão: <b>quem recebe fica igual a quem mandou</b>. Mexeu num aparelho? Envie para o outro antes de mexer lá.</p>
      ${cel ? `<p class="small">Para receber, o app abre o seletor de arquivos: toque em <b>☰</b> → <b>Drive</b> e escolha o arquivo mais novo. <a href="${linkInstalarDrive()}" target="_blank" rel="noopener">Não tem o app Google Drive? Instale (grátis)</a>.</p>` : `<p class="small">Para receber: abra o <a href="${linkDrive()}" target="_blank" rel="noopener">Google Drive</a>, baixe o arquivo mais novo e escolha-o em <b>Receber</b>${pastaH ? ' (ou pegue direto na pasta do controle, se ela está dentro do Drive)' : ''}.</p>`}`,
      [{ t: 'Fechar' }], (o, fechar) => { ligarReceber(o); o.querySelector('#tr-env').onclick = () => { fechar(); setTimeout(enviarParaOutro, 0); };
        const nv = o.querySelector('#tr-novo'); if (nv) nv.onclick = async () => { const fl = await maisNovoNoEnvio(); if (!fl) return toast('Não achei arquivo do controle na pasta ' + envioH.name + '. Ele já chegou do celular? O Drive às vezes leva um minutinho para baixar.'); fechar(); receberDeOutro(fl); }; });
  }
  async function enviarParaOutro() {
    if (!S) return;
    const cel = ehCelular(), agora = new Date(), carimbo = agora.getFullYear() + '-' + String(agora.getMonth() + 1).padStart(2, '0') + '-' + String(agora.getDate()).padStart(2, '0') + '-' + String(agora.getHours()).padStart(2, '0') + 'h' + String(agora.getMinutes()).padStart(2, '0');
    const pac = JSON.parse(await D.conteudoArquivo(S)); pac.envio = { de: cel ? 'celular' : 'computador', em: Date.now(), nomes: S.nomes || [] };
    const txt = JSON.stringify(pac), base = 'controle-financeiro-' + (cel ? 'do-celular' : 'do-computador') + '-' + carimbo, prot = D.protegido();
    const arq = new File([txt], base + '.txt', { type: 'text/plain' });
    const podeCompartilhar = !!(navigator.canShare && navigator.canShare({ files: [arq] }) && navigator.share);
    const baixarCel = () => { const u = URL.createObjectURL(arq), x = document.createElement('a'); x.href = u; x.download = arq.name; document.body.appendChild(x); x.click(); x.remove(); setTimeout(() => URL.revokeObjectURL(u), 3000); D.lsSet('cf_backup', String(Date.now())); };
    const lado = cel ? 'computador' : 'celular';
    const passosRecebe = cel
      ? `<ol class="passo-l"><li>No computador, abra o <b>Google Drive</b> (drive.google.com) e <b>baixe</b> o arquivo <b>${esc(arq.name)}</b>.</li><li>No controle do computador: botão <b>⇄ Celular e computador</b> → <b>📥 Receber neste computador</b> → escolha o arquivo em Downloads.</li></ol>`
      : `<ol class="passo-l"><li>No celular, abra o controle (num celular novo, fica na tela de boas-vindas): menu <b>☰</b> → <b>⇄ Celular e computador</b> → <b>📥 Receber neste celular</b>.</li><li>No seletor de arquivos, toque em <b>☰</b> → <b>Drive</b> e escolha <b>${esc(arq.name)}</b>.</li></ol><p class="small">O celular precisa do app <b>Google Drive</b> (quase todo Android já vem com ele). <a href="${DRIVE.play}" target="_blank" rel="noopener">Instalar no Android</a> · <a href="${DRIVE.ios}" target="_blank" rel="noopener">no iPhone</a>.</p>`;
    modal('📤 Enviar para o ' + lado, `${prot ? '<p class="av ok">🔒 O arquivo vai <b>trancado com o seu PIN/senha</b>: no outro aparelho, o app pede o PIN para abrir.</p>' : '<p class="av">⚠️ O app <b>não está protegido com PIN</b>: quem tiver o arquivo vê os dados. Dá para proteger em ⚙️ Configurações antes de enviar.</p>'}
      <h4>1. Colocar no Google Drive</h4>
      ${cel ? (podeCompartilhar ? `<div class="row"><button class="pri big" id="ev-sh">📤 Salvar no Google Drive</button></div><p class="small">No menu que abre, toque em <b>Drive</b> (às vezes aparece como "Salvar no Drive") → <b>Salvar</b>. <a href="${linkInstalarDrive()}" target="_blank" rel="noopener">Não aparece o Drive? Instale o app Google Drive</a>.</p><p class="small mute">Não deu? <button class="lnk" id="ev-dl">baixar o arquivo</button> e, no app Drive, toque em <b>+</b> → <b>Fazer upload</b> → Downloads.</p>`
          : `<div class="row"><button class="pri big" id="ev-dl">⬇️ Salvar o arquivo</button></div><ol class="passo-l"><li>O arquivo vai para <b>Downloads</b>.</li><li>No app <b>Google Drive</b>, toque em <b>+</b> → <b>Fazer upload</b> → escolha <b>${esc(arq.name)}</b>. <a href="${linkInstalarDrive()}" target="_blank" rel="noopener">Instalar o Google Drive</a>.</li></ol>`)
        : envioH ? `<div class="row"><button class="pri big" id="ev-dir">📤 Enviar agora para ${esc(envioH.name)}</button></div><p class="small">O arquivo vai direto para a pasta <b>${esc(envioH.name)}</b> e o <b>Google Drive</b> sobe sozinho em alguns segundos.</p>${htmlCaminhoDrive()}`
        : `<div class="row"><button class="pri big" id="ev-dl">⬇️ Salvar o arquivo</button><a class="btn" href="${linkDrive()}" target="_blank" rel="noopener" id="ev-gd">Abrir o Google Drive${D.lsGet('cfcm:driveLink') ? ' (pasta envio)' : ''}</a></div>
          <ol class="passo-l"><li>Clique em <b>Salvar o arquivo</b> (vai para ${pastaH ? 'a <b>pasta do controle</b> (' + esc(pastaH.name) + ')' : temPastaApi() ? 'a pasta que escolher' : '<b>Downloads</b>'}).</li><li>Clique em <b>Abrir o Google Drive</b> e <b>arraste o arquivo</b> para a janela do Drive (ou <b>+ Novo</b> → <b>Upload de arquivo</b>).</li></ol>
          ${htmlCaminhoDrive()}`}
      <h4>2. Receber no ${lado}</h4>${passosRecebe}
      <p class="small mute">Quem recebe fica <b>igual</b> a quem mandou. Mexeu num aparelho? Envie para o outro antes de mexer lá.</p>`, [{ t: 'Fechar' }], (o, fechar) => {
      const sh = o.querySelector('#ev-sh'); if (sh) sh.onclick = async () => { try { await navigator.share({ files: [arq], title: arq.name }); D.lsSet('cf_backup', String(Date.now())); toast('Pronto. No ' + lado + ', use ⇄ Celular e computador → Receber.'); } catch (e) { if (e && e.name !== 'AbortError') { baixarCel(); toast('Não deu para compartilhar; o arquivo foi para Downloads.'); } } };
      ligarCaminhoDrive(o, () => { fechar(); setTimeout(enviarParaOutro, 0); });
      const dir = o.querySelector('#ev-dir'); if (dir) dir.onclick = async () => {
        const h = await envioAtual(true); if (!h) return toast('Sem permissão para a pasta ' + envioH.name + '. Clique de novo e escolha "Permitir".');
        try { const fh = await h.getFileHandle(arq.name, { create: true }), w = await fh.createWritable(); await w.write(txt); await w.close(); D.lsSet('cf_backup', String(Date.now()));
          dir.disabled = true; dir.textContent = '✓ Enviado para ' + h.name; toast('Enviado: ' + arq.name + '. O Drive sobe sozinho; no celular, use ⇄ → Receber.'); }
        catch (e) { toast('Não consegui gravar na pasta: ' + (e.message || e)); }
      };
      const dl = o.querySelector('#ev-dl'); if (dl) dl.onclick = async () => {
        if (!cel) { const r = await baixar(arq.name, txt, 'text/plain'); if (r) D.lsSet('cf_backup', String(Date.now())); return; }
        baixarCel(); toast('Arquivo salvo em Downloads: ' + arq.name);
      };
    });
  }
  CF.enviarParaOutro = () => enviarParaOutro(); CF.troca = () => abrirTroca();
  /* receber: confere as datas antes de trocar os dados deste aparelho */
  async function receberDeOutro(fl) {
    let d; try { d = JSON.parse(await fl.text()); } catch (e) { return toast('Esse arquivo não é do Controle Financeiro (ou veio cortado).'); }
    if (!d || !(d.state || (d.dados && d.cofre))) return toast('Esse arquivo não é do Controle Financeiro.');
    const ePac = d.envio && d.envio.em || d.savedAt || 0, eAqui = +D.lsGet('cfcm:alteradoEm') || 0;
    const de = d.envio ? 'do ' + d.envio.de : 'de um backup', aqui = ehCelular() ? 'celular' : 'computador';
    const trocar = () => restaurarArquivo(fl, () => { setTimeout(() => D.lsSet('cfcm:alteradoEm', String(ePac || Date.now())), 0); });
    if (!S) return trocar();
    const maisNovoAqui = eAqui && ePac && eAqui > ePac + 60000;
    modal('📥 Receber dados ' + de, `<ul class="list"><li><span>Arquivo ${esc(de)}</span><b>${ePac ? dataHora(ePac) : 'sem data'}</b></li><li><span>Última alteração neste ${aqui}</span><b>${eAqui ? dataHora(eAqui) : '—'}</b></li></ul>
      ${maisNovoAqui ? `<p class="av av-urg-box"><b>Atenção:</b> este ${aqui} tem alterações <b>mais novas</b> que o arquivo. Se continuar, o que foi feito aqui depois de ${dataHora(ePac)} <b>se perde</b>. Se as alterações daqui forem as certas, cancele e use <b>⇄ Celular e computador → Enviar</b> daqui para o outro aparelho.</p>` : `<p>Os dados deste ${aqui} vão ficar <b>iguais aos do arquivo</b>.</p>`}
      <p class="small mute">Antes de trocar, o app guarda uma <b>cópia automática</b> do que está aqui (⚙️ Configurações → Cópias automáticas), para dar para voltar.</p>`,
      [{ t: 'Cancelar', c: maisNovoAqui ? 'pri' : '' }, { t: maisNovoAqui ? 'Substituir mesmo assim' : 'Receber e substituir', c: maisNovoAqui ? 'dang' : 'pri', fn: () => { trocar(); } }]);
  }
  const ligarReceber = raiz => (raiz || document).querySelectorAll('input[data-receber]').forEach(inp => inp.onchange = e => { const fl = e.target.files[0]; e.target.value = ''; if (fl) receberDeOutro(fl); });
  function comecarDoZero() {
    const a = D.arquivo();
    modal('⚠️ Apagar tudo e começar do zero?', `<div class="av av-urg-box"><b>Atenção: isso não tem volta.</b> Vai ser apagado <b>deste aparelho</b>:</div>
      <ul class="lista-apagar"><li>todos os lançamentos, contas, cartões, dívidas, metas e a lista do mercado;</li><li>o histórico (desfazer) e as <b>${'cópias automáticas'}</b>;</li><li>o <b>PIN ou senha</b> e o código de recuperação;</li><li>a ligação com o arquivo ${a.tem ? '<b>' + esc(a.nome) + '</b>' : 'meus-dados.json'} (o arquivo na pasta <b>não</b> é apagado: apague-o você, se não quiser mais).</li></ul>
      <p>Se quiser guardar uma cópia antes, use <b>Baixar backup</b> agora. Depois de apagar, o app abre como na primeira vez.</p>
      <div class="row" style="margin:8px 0 14px"><button id="z-bk">⬇️ Baixar backup antes</button></div>
      <div class="form"><label>Para confirmar, escreva APAGAR<input type="text" id="z-conf" autocomplete="off" placeholder="APAGAR"></label></div>`,
      [{ t: 'Cancelar', c: 'pri' }, { t: 'Apagar tudo', c: 'dang', fn: o => {
        if (o.querySelector('#z-conf').value.trim().toUpperCase() !== 'APAGAR') { toast('Escreva APAGAR para confirmar.'); return false; }
        (async () => { await D.apagarTudo(); ['cf_backup', 'cfcm:erros', 'cfcm:bloqueio', 'cfcm:tkparado', 'cfcm:mfech', 'cfcm:driveLink'].forEach(k => { try { localStorage.removeItem(k); } catch (e) { } });
        D.lsSet('cfcm:zerado', '1'); history.replaceState(null, '', location.pathname); location.reload(); })(); } }],
      o => { o.querySelector('#z-bk').onclick = async () => { baixar('controle-financeiro-antes-de-apagar-' + new Date().toISOString().slice(0, 10) + '.json', await D.conteudoArquivo(S), 'application/json'); }; o.querySelector('#z-conf').focus(); });
  }
  function pedirTexto(titulo, texto) { return new Promise(res => { modal(titulo, '<p>' + texto + '</p><div class="form"><label>PIN, senha ou código<input type="password" id="pt-v"></label></div>', [{ t: 'Cancelar', fn: () => { res(null); } }, { t: 'Abrir', c: 'pri', fn: o => { res(o.querySelector('#pt-v').value); } }]); }); }
  async function escolherArquivo() {
    try {
      const h = await D.arquivoEscolher(); let txt = '';
      try { txt = await (await h.getFile()).text(); } catch (e) { }
      let d = null;
      if (txt.trim()) {
        let bruto = null; try { bruto = JSON.parse(txt); } catch (e) { }
        if (!bruto) { modal('Arquivo desconhecido', '<p>Esse arquivo não parece ser do Controle Financeiro. Para não estragar nada, ele <b>não</b> foi alterado. Escolha outro arquivo ou crie um novo.</p>'); return; }
        if (bruto.dados && bruto.cofre) {   // protegido: tenta com o PIN atual; se for de outro aparelho/PIN, pergunta
          try { d = { state: await D.arquivoLer() }; } catch (e) {
            const seg = await pedirTexto('Arquivo protegido', 'Este arquivo foi protegido com outro PIN (por exemplo, no computador antigo). Digite o PIN, a senha ou o código de recuperação dele.');
            if (seg === null) { toast('Arquivo mantido como estava.'); return; }
            try { d = { state: await D.abrirBackup(bruto, seg) }; } catch (e1) { try { d = { state: await D.abrirBackup(bruto, seg, true) }; } catch (e2) { toast('PIN incorreto. O arquivo não foi alterado.'); return; } }
          }
        } else if (bruto.state && bruto.state.months) d = bruto;
      }
      if (d) modal('Esse arquivo já tem dados', '<p>O que fazer?</p><ul><li><b>Carregar do arquivo</b>: os dados do arquivo substituem os deste aparelho (use ao trocar de computador).</li><li><b>Gravar os de agora</b>: o arquivo passa a ter os dados deste aparelho.</li></ul>', [{ t: 'Gravar os de agora', fn: () => { salvar(); render(); toast('Arquivo atualizado com os dados deste aparelho'); } }, { t: 'Carregar do arquivo', c: 'pri', fn: () => { D.copia(S, 'antes de carregar do arquivo'); D.antesDeMudar(S); trocarEstado(d.state, 'Dados carregados do arquivo'); } }]);
      else { await salvar(); render(); toast('Pronto: os dados agora também ficam nesse arquivo'); }
      faixa();
    } catch (e) { if (e && e.name !== 'AbortError') toast('Não foi possível usar esse arquivo'); }
  }


  /* ---------- navegação e desenho ---------- */
  const VIEWS = { mes: rMes, painel: rPainel, meses: rMeses, cartoes: rCartoes, dividas: () => { rQuit(); rDividas(); }, ir: rIR, pendencias: rPend, metas: rMetas, mercado: rMercado, simulador: rSim, importar: rImportar, relatorio: rRelatorio, inicio: rInicio, ajuda: rAjuda };
  /* redesenha preservando rolagem e foco (o leitor de tela não perde o lugar) */
  function chaveFoco(el) { if (!el || el === document.body) return null; if (el.id) return '#' + CSS.escape(el.id); for (const a of el.getAttributeNames()) if (a.startsWith('data-')) return '[' + a + '="' + CSS.escape(el.getAttribute(a)) + '"]'; return null; }
  const PALETA = ['#0e7c86', '#b45309', '#7c3aed', '#be123c', '#15803d', '#1d4ed8', '#a16207', '#9d174d', '#0891b2', '#c026d3', '#65a30d', '#4f46e5', '#ea580c', '#57534e', '#db2777', '#059669'];
  function coresGrupos() { let st = document.getElementById('cores-grupos'); if (!st) { st = document.createElement('style'); st.id = 'cores-grupos'; document.head.appendChild(st); }
    const fixos = ['rec', 'fix', 'cc', 'cm', 'div', 'avos']; let i = 0;
    st.textContent = S.groups.map(g => { const auto = fixos.includes(g.id) ? null : PALETA[i++ % PALETA.length], c = g.cor || auto; return c ? '.g-' + CSS.escape(g.id) + '{--gc:' + c + '}' : ''; }).join(''); }
  /* 🎨 cor de cada bloco (grupo/cartão), escolhida por eles; "Automática" volta ao padrão */
  const CORES = [['#0e7c86', 'Verde-água'], ['#1d4ed8', 'Azul'], ['#0369a1', 'Azul-céu'], ['#7c3aed', 'Roxo'], ['#9d174d', 'Rosa'], ['#be123c', 'Vermelho'], ['#c2410c', 'Laranja'], ['#a16207', 'Mostarda'], ['#15803d', 'Verde'], ['#4d7c0f', 'Oliva'], ['#78350f', 'Marrom'], ['#475569', 'Cinza'], ['#0891b2', 'Ciano'], ['#0d9488', 'Turquesa'], ['#059669', 'Esmeralda'], ['#65a30d', 'Lima'], ['#ca8a04', 'Ouro'], ['#ea580c', 'Tangerina'], ['#b91c1c', 'Tijolo'], ['#db2777', 'Pink'], ['#c026d3', 'Magenta'], ['#6d28d9', 'Violeta'], ['#4f46e5', 'Anil'], ['#1e3a8a', 'Marinho'], ['#92400e', 'Caramelo'], ['#57534e', 'Pedra']];
  function abrirCores() {
    const linhaCor = g => `<li class="cor-l g-${esc(g.id)}"><span class="cor-n">${esc(g.n)}</span><span class="cor-op" role="radiogroup" aria-label="Cor de ${esc(g.n)}">
      <button class="cor-b auto${g.cor ? '' : ' on'}" data-cor="" data-cg="${esc(g.id)}" aria-pressed="${!g.cor}" title="Automática">A</button>${CORES.map(([c, n]) => `<button class="cor-b${g.cor === c ? ' on' : ''}" style="--c:${c}" data-cor="${c}" data-cg="${esc(g.id)}" aria-pressed="${g.cor === c}" title="${n}" aria-label="${n}"></button>`).join('')}</span></li>`;
    modal('🎨 Cores dos blocos', `<ul class="list cor-lista">${S.groups.map(linhaCor).join('')}</ul>`, [{ t: 'Pronto', c: 'pri' }], o => {
      o.addEventListener('click', e => { const b = e.target.closest('[data-cg]'); if (!b) return; const id = b.dataset.cg, c = b.dataset.cor;
        commit(s => { const g = s.groups.find(x => x.id === id); if (!g) return; if (c) g.cor = c; else delete g.cor; });
        const g = S.groups.find(x => x.id === id), li = b.closest('li'); li.outerHTML = linhaCor(g); });
    });
  }
  let extrasOk = false;
  function iniciarExtras() { if (extrasOk) return; extrasOk = true; desenharTicker(); atualizarCotacoes(); setInterval(() => atualizarCotacoes(), 30 * 60e3); const tp = $('.top'), aj = () => document.documentElement.style.setProperty('--topo-h', tp.offsetHeight + 'px'); aj(); if (window.ResizeObserver) new ResizeObserver(aj).observe(tp); }
  const NF = () => (S && S.car && S.car.nome) || 'Carro', nf = () => (S && S.car && S.car.nome) ? S.car.nome : 'carro';
  /* aviso único: o VA/VR saiu da tabela (v20) */
  function avisoVA() {
    const a = S && S.avisoVA; if (!a) return; delete S.avisoVA; salvar();
    if (!a.saiu.length && !a.marca.length) return;
    setTimeout(() => modal('VA/VR agora fica só na aba Mercado', `<p style="margin-top:0">O vale-alimentação/refeição não é dinheiro na conta, então <b>saiu de Receitas e Despesas</b>. Ele fica só na aba <b>Mercado</b>, no quadro <b>Saldo do VA/VR</b>.</p>
      ${a.saiu.length ? `<p><b>Saíram da tabela:</b> ${a.saiu.map(n => esc(n)).join(', ')}.</p>` : ''}
      ${a.marca.length ? `<p><b>Continuam na tabela, como gasto normal:</b> ${a.marca.map(n => esc(n)).join(', ')} (estavam marcadas "pagas com o vale"). Se forem pagas só com o VA/VR, exclua.</p>` : ''}
      <p>${a.saldo ? `O saldo que sobrava no cartão do vale, <b>${f(a.saldo)}</b>, foi para o Mercado. Confira com o app do cartão.` : 'Digite o saldo do cartão no Mercado, olhando o app do cartão VA/VR.'}</p>
      <p class="small mute">Os dados de antes ficam nas cópias automáticas (⚙️ Configurações → Backup e planilhas), se precisar voltar.</p>`, [{ t: 'Entendi' }, { t: 'Ver o Mercado', c: 'pri', fn: () => { location.hash = 'mercado'; } }]), 600);
  }
  function render() {
    avisoVA();
    if (S) { const h = CF.hoje(S.virada); if (h.ativa !== H.ativa) { H = h; if (S.months.includes(H.ativa)) sel = H.ativa; } }   // virada trocada (ou desfeita)
    if (S) coresGrupos();
    document.body.classList.toggle('sem-controle', !S);
    if (!S && view === 'ajuda') { $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-ajuda')); try { VIEWS.ajuda(); const v = $('#v-ajuda'); if (!v.querySelector('.volta-wz')) v.insertAdjacentHTML('afterbegin', '<p class="volta-wz"><a class="btn pri" href="#inicio">◀ Voltar para os 5 passos</a></p>'); } catch (e) { location.hash = 'inicio'; } return; }
    if (!S) { if (view === 'inicio') { $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-inicio')); rInicio(); } return; } R = CF.calc(S); observadores.forEach(o => o.disconnect()); observadores = [];
    const y = window.scrollY, foco = chaveFoco(document.activeElement);
    $$('#tabs a').forEach(a => { const on = a.dataset.v === view; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + view || (view === 'dividas' && v.id === 'v-quitacao')));   // Dívidas = plano de quitação + lista
    { const ld = $('#tabs a[data-v="dividas"]'), mm = $('#mais-m'), temDiv = S.car.tem !== false || S.cons.tem !== false || S.dividas.some(d => d.st !== 'quitada') || S.groups.some(g => g.id === 'div' && g.lines.some(l => S.months.some(m => valorDoMes(l, m) > 0.005)));
      if (ld && mm) { if (!temDiv && ld.parentElement !== mm) mm.insertBefore(ld, mm.firstChild); else if (temDiv && ld.parentElement === mm) $('#tabs').insertBefore(ld, $('#tabs a[data-v="painel"]')); }
      if (!temDiv && !MAIS.includes('dividas')) MAIS.push('dividas'); else if (temDiv && MAIS.includes('dividas')) MAIS.splice(MAIS.indexOf('dividas'), 1); }
    const mb = $('#mais-b'); if (mb) { const dentro = MAIS.includes(view); mb.classList.toggle('on', dentro); if (dentro) mb.setAttribute('aria-current', 'page'); else mb.removeAttribute('aria-current'); $('#mais-m').classList.remove('on'); mb.setAttribute('aria-expanded', 'false'); }
    const nomes = S.nomes.length ? S.nomes.join(' & ') : 'Família'; $('#nomes').textContent = nomes; document.title = 'Controle Financeiro · ' + nomes;
    const mn = $('#main'); mn.classList.toggle('full', view === 'meses' && !estreito()); VIEWS[view](); ligarAcoes($('#v-' + view));
    // tamanho padrão; só alarga se alguma tabela precisar de rolagem para os lados
    mn.style.maxWidth = '';
    if (view !== 'meses' && !estreito()) { const extra = Math.max(0, ...[...mn.querySelectorAll('.scroll,.trilha')].filter(e => e.offsetParent).map(e => e.scrollWidth - e.clientWidth)); if (extra > 1) mn.style.maxWidth = (mn.offsetWidth + extra + 4) + 'px'; }
    $('#undo').disabled = !D.temDesfazer(); $('#redo').disabled = !D.temRefazer();
    const bq = $('#bloq'); bq.innerHTML = ICON_CADEADO; bq.title = D.protegido() ? 'Bloquear agora' : 'Proteger com PIN ou senha'; bq.setAttribute('aria-label', bq.title); bq.classList.toggle('ligado', D.protegido());
    window.scrollTo({ top: y, behavior: "instant" }); if (foco) { const el = document.querySelector(foco); if (el) el.focus({ preventScroll: true }); }
  }
  let lerAssistente = null;   // guarda o que já foi digitado no assistente antes de sair dele
  function route() {
    let h = location.hash.slice(1); if (h === 'carro' || h === 'quitacao') h = 'dividas';
    // antes de terminar o "Vamos montar o seu controle" só existe o assistente (e o manual em janela)
    if (!S && h === 'ajuda') { if (view === 'inicio' && lerAssistente) lerAssistente(); view = 'ajuda'; document.body.classList.add('sem-controle'); render(); window.scrollTo(0, 0); return; }
    if (!S) {
      const ja = view === 'inicio' && $('#v-inicio').classList.contains('on');
      if (h !== 'inicio' && h !== 'instalar') { try { history.replaceState(null, '', '#inicio'); } catch (e) { } if (ja && h) toast('Primeiro termine os 5 passos. Depois todas as abas ficam liberadas.'); }
      view = 'inicio'; document.body.classList.add('sem-controle');
      if (!ja) render();   // já está no assistente: não redesenha (não perde o que foi digitado)
      return;
    }
    document.body.classList.remove('sem-controle');
    const nv = VIEWS[h] ? h : 'mes'; const mudou = nv !== view; if (mudou) { scrollX = null; if (nv === 'meses') { entrouMeses = true; if (S.months.includes(H.ativa)) sel = H.ativa; } } view = nv; render(); if (mudou) window.scrollTo(0, 0); }
  window.addEventListener('hashchange', route);
  /* dica ao passar o mouse na aba Meses: a do Windows (title) fica colada no cursor; esta aparece ao lado do item, sem cobrir nada */
  if (matchMedia('(hover: hover)').matches) {
    const dl = document.createElement('div'); dl.className = 'dica-flut'; dl.setAttribute('aria-hidden', 'true'); document.body.appendChild(dl);
    let alvo = null;
    const mostra = el => {
      if (el.title) { el.dataset.dl = el.title; el.removeAttribute('title'); if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', el.dataset.dl); }
      if (!el.dataset.dl) return; alvo = el; dl.textContent = el.dataset.dl; dl.classList.remove('esq');
      const r = el.getBoundingClientRect(); dl.style.top = (r.top + r.height / 2) + 'px'; dl.style.left = (r.right + 14) + 'px'; dl.classList.add('on');
      const w = dl.getBoundingClientRect().width; if (r.right + 14 + w > innerWidth - 8) { dl.style.left = Math.max(8, r.left - 14 - w) + 'px'; dl.classList.add('esq'); }
    };
    const esconde = () => { alvo = null; dl.classList.remove('on'); };
    const SEL = '#v-meses [title], #v-meses [data-dl]';
    document.addEventListener('mouseover', e => { const el = e.target.closest && e.target.closest(SEL); if (el && el !== alvo) mostra(el); else if (!el && alvo) esconde(); });
    document.addEventListener('focusin', e => { const el = e.target.closest && e.target.closest(SEL); if (el && e.target.matches(':focus-visible')) mostra(el); else esconde(); });
    document.addEventListener('focusout', esconde); addEventListener('scroll', esconde, true); document.addEventListener('mousedown', esconde);
  }
  const reavaliarHoje = () => { if (!S) return; const n = CF.hoje(S.virada); if (n.ym !== H.ym || n.dia !== H.dia) { H = n; render(); } };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) reavaliarHoje(); }); setInterval(reavaliarHoje, 10 * 60 * 1000);

  /* ---------- início ---------- */
  (async function iniciar() {
    setSt('Abrindo…');
    D.aoMudarTrava(() => { faixa(); render(); });
    D.aoOutraSalvar(async () => { const c = await D.carregar(); if (c) { S = CF.migrar(c.st); render(); } });
    // outra janela usou "Começar do zero": esta também recomeça (sem gravar os dados antigos de volta)
    let recomecando = false;
    const recomecar = () => { if (recomecando) return; recomecando = true; S = null; $$('.ov').forEach(o => o.remove()); toast('Os dados foram apagados em outra janela. Recomeçando…'); setTimeout(() => { try { history.replaceState(null, '', location.pathname); } catch (e) { } location.reload(); }, 1200); };
    D.aoApagarOutra(recomecar);
    window.addEventListener('storage', e => { if (e.key === 'cfcm:apagadoEm' && D.foiApagado()) recomecar(); });
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { }
    await D.travaIniciar();
    if (D.protegido()) await telaBloqueio();
    await D.histCarregar();
    await D.arquivoIniciar();
    if (temPastaApi()) { try { pastaH = await D.pastaLer(); } catch (e) { } try { envioH = await D.envioLer(); } catch (e) { } }
    let c = await D.carregar(), st = c ? c.st : null, origem = c ? c.origem : null;
    const a = D.arquivo();
    if (a.tem && a.ok) { try { const d = await D.arquivoLer(); if (d && (!c || (d.savedAt || 0) > c.em)) { st = d.state; origem = 'arquivo'; } } catch (e) { } }
    if (!st && window.DADOS_INICIAIS && D.lsGet('cfcm:zerado') !== '1') { st = JSON.parse(JSON.stringify(window.DADOS_INICIAIS)); origem = 'inicial'; }
    if (!st) { setSt('Novo'); view = 'inicio'; document.body.classList.add('sem-controle'); if (location.hash && location.hash !== '#inicio') try { history.replaceState(null, '', '#inicio'); } catch (e) { } $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-inicio')); rInicio(); return; }
    if ((st.ver || 1) < CF.VERSAO && origem !== 'inicial') await D.copia(st, 'antes de atualizar para a versão ' + CF.VERSAO);
    try { const v = CF.validar(CF.migrar(st)); S = v.st; avisosValid = v.avisos; if (typeof window.AJUSTES_PESSOAIS === 'function') { const msg = window.AJUSTES_PESSOAIS(S); if (msg) setTimeout(() => toast(msg), 800); } }
    catch (e) { setSt('Dados com problema', true); $('#v-mes').classList.add('on'); $('#v-mes').innerHTML = '<div class="empty card"><h2>Não consegui ler os dados</h2><p>' + esc(e.message) + '</p><p class="mute">Use Backup → Cópias automáticas para voltar para uma cópia boa.</p></div>'; return; }
    H = CF.hoje(S.virada); sel = S.months.includes(H.ativa) ? H.ativa : S.months[0];
    if (!D.soLeitura()) { if (Date.now() - await D.ultimaCopiaEm() > 6 * 3600e3) await D.copia(S, 'ao abrir o app'); salvar(); }
    else setSt('Só leitura', true);
    if (veioInstalar) { try { history.replaceState(null, '', '#mes'); } catch (e) { } }
    faixa(); route(); armarBloqueio(); iniciarExtras();
    if (veioInstalar && !matchMedia('(display-mode: standalone)').matches) setTimeout(() => CF.atalho(), 600);
  })();
  if (/^https?:/.test(location.protocol) && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
})(window.CF);
