/* Controle Financeiro — onde os dados ficam.
   - localStorage 'cfcm:dados' = cópia rápida · IndexedDB 'cf' = estado + cópias automáticas (30) + desfazer + atalho do arquivo
   - Arquivo meus-dados.json (Edge/Chrome) = cópia externa escolhida pelo usuário
   - Com PIN/senha ligado (cofre), TUDO isso é gravado criptografado; sem o PIN fica ilegível.
   - Trava entre janelas: só uma janela grava; as outras ficam em "só leitura". */
(function (CF) {
  'use strict';
  const K_DADOS = 'cfcm:dados', K_ANTIGA = 'cf_state', K_COFRE = 'cfcm:cofre', MAX_COPIAS = 30, MAX_HIST = 50;
  const ls = { get(k) { try { return localStorage.getItem(k) } catch (e) { return null } }, set(k, v) { try { localStorage.setItem(k, v); return true } catch (e) { return false } }, del(k) { try { localStorage.removeItem(k) } catch (e) { } } };
  const C = () => CF.cofre;
  /* "Começar do zero" feito em qualquer janela: as outras janelas abertas (atalho, outra aba) não podem gravar os dados antigos de volta */
  const ABRIU_EM = Date.now(), K_APAGOU = 'cfcm:apagadoEm';
  const foiApagado = () => (+ls.get(K_APAGOU) || 0) > ABRIU_EM;
  let aoApagarOutra = () => { };

  /* ---------- IndexedDB ---------- */
  let dbp = null;
  function abrir() {
    if (dbp) return dbp;
    dbp = new Promise((ok, falha) => {
      const r = indexedDB.open('cf', 2);
      r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('h')) d.createObjectStore('h'); if (!d.objectStoreNames.contains('copias')) d.createObjectStore('copias', { autoIncrement: true }); };
      r.onsuccess = () => ok(r.result); r.onerror = () => falha(r.error);
    });
    return dbp;
  }
  async function tx(loja, modo, fn) {
    const d = await abrir();
    return new Promise((ok, falha) => { const t = d.transaction(loja, modo); const q = fn(t.objectStore(loja)); t.oncomplete = () => ok(q && q.result); t.onerror = () => falha(t.error); });
  }
  const idbGet = k => tx('h', 'readonly', s => s.get(k)).catch(() => null);
  const idbPut = (k, v) => tx('h', 'readwrite', s => s.put(v, k)).catch(() => null);
  const idbDel = k => tx('h', 'readwrite', s => s.delete(k)).catch(() => null);

  /* ---------- cofre (PIN/senha) ---------- */
  let META = null, DK = null;
  try { META = JSON.parse(ls.get(K_COFRE) || 'null'); } catch (e) { META = null; }
  const protegido = () => !!META, aberto = () => !META || !!DK;
  async function selar(obj) { return DK ? { enc: await C().cifrar(DK, obj) } : { st: obj }; }               // para gravar
  async function abrirPacote(p) { if (!p) return null; if (p.enc) { if (!DK) throw new Error('bloqueado'); return C().decifrar(DK, p.enc); } return p.st !== undefined ? p.st : null; }
  async function desbloquear(segredo) { DK = await C().abrir(META, segredo); return true; }
  async function desbloquearComCodigo(codigo) { DK = await C().abrirComCodigo(META, codigo); return true; }
  function bloquear() { if (META) DK = null; pilha = []; futuro = []; }

  /* ---------- cópias automáticas ---------- */
  async function copia(S, motivo) {
    if (foiApagado()) return false;
    try {
      const pac = await selar(S);
      await tx('copias', 'readwrite', s => s.add({ em: Date.now(), motivo, ver: S.ver, estado: pac.enc ? null : JSON.stringify(S), enc: pac.enc || null }));
      const chaves = await tx('copias', 'readonly', s => s.getAllKeys());
      if (chaves.length > MAX_COPIAS) await tx('copias', 'readwrite', s => { chaves.slice(0, chaves.length - MAX_COPIAS).forEach(k => s.delete(k)); });
      return true;
    } catch (e) { console.warn('cópia falhou', e); return false; }
  }
  async function listarCopias() {
    try {
      const [ks, vs] = await Promise.all([tx('copias', 'readonly', s => s.getAllKeys()), tx('copias', 'readonly', s => s.getAll())]);
      return ks.map((k, i) => ({ id: k, em: vs[i].em, motivo: vs[i].motivo, ver: vs[i].ver, protegida: !!vs[i].enc })).reverse();
    } catch (e) { return []; }
  }
  async function lerCopia(id) { const c = await tx('copias', 'readonly', s => s.get(id)); if (!c) return null; if (c.enc) { if (!DK) throw new Error('bloqueado'); return C().decifrar(DK, c.enc); } return JSON.parse(c.estado); }
  async function ultimaCopiaEm() { const l = await listarCopias(); return l.length ? l[0].em : 0; }
  /* regrava todas as cópias no modo atual (protegido ou não) — usado ao ligar/desligar o PIN */
  async function regravarCopias(dkAntigo) {
    const [ks, vs] = await Promise.all([tx('copias', 'readonly', s => s.getAllKeys()), tx('copias', 'readonly', s => s.getAll())]);
    for (let i = 0; i < ks.length; i++) {
      const c = vs[i]; let st;
      try { st = c.enc ? await C().decifrar(dkAntigo || DK, c.enc) : JSON.parse(c.estado); } catch (e) { continue; }
      const pac = await selar(st), novo = { em: c.em, motivo: c.motivo, ver: c.ver, estado: pac.enc ? null : JSON.stringify(st), enc: pac.enc || null };
      await tx('copias', 'readwrite', s => s.put(novo, ks[i]));
    }
  }

  /* ---------- estado ---------- */
  async function carregar() {
    const cand = [];
    const novo = ls.get(K_DADOS); if (novo) try { const d = JSON.parse(novo); const st = await abrirPacote(d.enc ? d : { st: d.st }); if (st) cand.push({ origem: 'navegador', em: d.em || 0, st }); } catch (e) { if (e.message === 'bloqueado') throw e; }
    const viaIdb = await idbGet('estado'); if (viaIdb) try { const st = viaIdb.enc ? await abrirPacote(viaIdb) : JSON.parse(viaIdb.st); if (st) cand.push({ origem: 'banco', em: viaIdb.em || 0, st }); } catch (e) { if (e.message === 'bloqueado') throw e; }
    if (!cand.length && !META) { const ant = ls.get(K_ANTIGA); if (ant) try { cand.push({ origem: 'antiga', em: +ls.get('cf_savedAt') || 0, st: JSON.parse(ant) }); } catch (e) { } }
    cand.sort((a, b) => b.em - a.em);
    return cand[0] || null;
  }
  let fila = Promise.resolve();
  function gravarLocal(S) {
    const em = Date.now(), copiaS = JSON.parse(JSON.stringify(S));
    fila = fila.then(async () => {
      if (META && !DK) return { ok: false };
      if (foiApagado()) { aoApagarOutra(); return { ok: false, apagado: true }; }
      const pac = await selar(copiaS);
      const ok = ls.set(K_DADOS, JSON.stringify(Object.assign({ em }, pac)));
      await idbPut('estado', pac.enc ? { em, enc: pac.enc } : { em, st: JSON.stringify(copiaS) });
      canal && canal.postMessage({ t: 'salvou', id: EU, em });
      return { ok, em };
    }).catch(e => ({ ok: false, erro: e }));
    return fila;
  }

  /* ---------- arquivo meus-dados.json ---------- */
  let fh = null, fhPerm = null;
  async function arquivoIniciar() { const h = await idbGet('arq'); if (h) { fh = h; try { fhPerm = await h.queryPermission({ mode: 'readwrite' }); } catch (e) { fhPerm = 'denied'; } } }
  /* lê um conteúdo de backup/arquivo: aceita sem senha ({state}) ou protegido ({cofre, dados}); para protegido de OUTRO cofre, use abrirBackup */
  async function arquivoLer() {
    const t = await (await fh.getFile()).text(); if (!t.trim()) return null; const d = JSON.parse(t);
    if (d && d.dados && C().cifrado(d.dados)) { if (!DK) throw new Error('bloqueado'); return { state: await C().decifrar(DK, d.dados), savedAt: d.savedAt }; }
    return d && d.state && d.state.months ? d : null;
  }
  async function conteudoArquivo(S, semSenha) {
    if (DK && !semSenha) return JSON.stringify({ versao: S.ver, savedAt: Date.now(), protegido: true, cofre: META, dados: await C().cifrar(DK, S) });
    return JSON.stringify({ state: S, savedAt: Date.now(), versao: S.ver }, null, 1);
  }
  async function arquivoGravar(S) { if (foiApagado()) return; const w = await fh.createWritable(); await w.write(await conteudoArquivo(S)); await w.close(); }
  async function arquivoEscolher() { const h = await window.showSaveFilePicker({ suggestedName: 'meus-dados.json', startIn: 'documents', id: 'cf-dados', types: [{ description: 'Dados do controle', accept: { 'application/json': ['.json'] } }] }); fh = h; fhPerm = 'granted'; await idbPut('arq', h); return h; }
  async function arquivoReconectar() { fhPerm = await fh.requestPermission({ mode: 'readwrite' }); return fhPerm; }
  const arquivo = () => ({ tem: !!fh, nome: fh && fh.name, ok: fhPerm === 'granted', suportado: 'showSaveFilePicker' in window });
  /* backup baixado: se estiver protegido, precisa do PIN/senha (ou código) DAQUELE backup */
  async function abrirBackup(d, segredo, ehCodigo) {
    if (d && d.dados && d.cofre) { const dk = ehCodigo ? await C().abrirComCodigo(d.cofre, segredo) : await C().abrir(d.cofre, segredo); return C().decifrar(dk, d.dados); }
    return d.state || d;
  }

  /* ---------- desfazer / refazer (sobrevive ao fechar) ---------- */
  let pilha = [], futuro = [], tHist = 0;
  async function histCarregar() {
    const h = await idbGet('hist'); if (!h) return;
    try { const v = h.enc ? (DK ? await C().decifrar(DK, h.enc) : null) : h; if (v) { pilha = v.pilha || []; futuro = v.futuro || []; } } catch (e) { }
  }
  function histGuardar() { clearTimeout(tHist); tHist = setTimeout(async () => { if ((META && !DK) || foiApagado()) return; const v = { pilha, futuro }; idbPut('hist', DK ? { enc: await C().cifrar(DK, v) } : v); }, 800); }
  function antesDeMudar(S) { ls.set('cfcm:alteradoEm', String(Date.now())); pilha.push(JSON.stringify(S)); if (pilha.length > MAX_HIST) pilha.shift(); futuro = []; histGuardar(); }
  function desfazer(S) { if (!pilha.length) return null; futuro.push(JSON.stringify(S)); const v = JSON.parse(pilha.pop()); histGuardar(); return v; }
  function refazer(S) { if (!futuro.length) return null; pilha.push(JSON.stringify(S)); const v = JSON.parse(futuro.pop()); histGuardar(); return v; }

  /* ---------- ligar, trocar e desligar a proteção ---------- */
  async function ativarProtecao(S, segredo, tipo) {
    const r = await C().criar(segredo, tipo);
    META = r.meta; DK = r.dk; ls.set(K_COFRE, JSON.stringify(META)); await idbPut('cofre', META);
    await gravarLocal(S); await regravarCopias(null); histGuardar();
    ls.del(K_ANTIGA); ls.del('cf_savedAt');                       // remove a cópia antiga sem proteção
    if (fh && fhPerm === 'granted') try { await arquivoGravar(S); } catch (e) { }
    return r.codigo;
  }
  async function trocarSegredo(novo, tipo) { META = await C().trocar(META, DK, novo, tipo); ls.set(K_COFRE, JSON.stringify(META)); await idbPut('cofre', META); }
  async function removerProtecao(S) {
    const dkAntigo = DK; META = null; DK = null; ls.del(K_COFRE); await idbDel('cofre');
    await gravarLocal(S); await regravarCopias(dkAntigo); histGuardar();
    if (fh && fhPerm === 'granted') try { await arquivoGravar(S); } catch (e) { }
  }
  /* "Esqueci tudo": apaga os dados deste aparelho (para começar de novo) */
  async function apagarTudo() {
    [K_DADOS, K_ANTIGA, K_COFRE, 'cf_savedAt'].forEach(ls.del);
    await idbDel('estado'); await idbDel('hist'); await idbDel('cofre'); await idbDel('arq');
    try { await tx('copias', 'readwrite', s => s.clear()); } catch (e) { }
    META = null; DK = null; pilha = []; futuro = []; clearTimeout(tHist);
    ls.set(K_APAGOU, String(Date.now() + 1));
    try { canal && canal.postMessage({ t: 'apagou', id: EU }); } catch (e) { }
  }

  /* ---------- trava entre janelas ---------- */
  const EU = CF.uid(); let canal = null, soLeitura = false, aoMudarTrava = () => { }, aoOutraSalvar = () => { };
  function travaIniciar() {
    if (!('BroadcastChannel' in window)) return Promise.resolve(false);
    canal = new BroadcastChannel('cfcm');
    canal.onmessage = e => {
      const m = e.data || {}; if (m.id === EU) return;
      if (m.t === 'oi' && !soLeitura) canal.postMessage({ t: 'aqui', id: EU });
      if (m.t === 'assumir' && !soLeitura) { soLeitura = true; aoMudarTrava(true); }
      if (m.t === 'salvou' && soLeitura) aoOutraSalvar();
      if (m.t === 'apagou') aoApagarOutra();
    };
    return new Promise(ok => {
      const ouvir = e => { if (e.data && e.data.t === 'aqui') { soLeitura = true; } };
      canal.addEventListener('message', ouvir); canal.postMessage({ t: 'oi', id: EU });
      setTimeout(() => { canal.removeEventListener('message', ouvir); ok(soLeitura); }, 350);
    });
  }
  function assumir() { soLeitura = false; canal && canal.postMessage({ t: 'assumir', id: EU }); }

  CF.dados = {
    carregar, gravarLocal, copia, listarCopias, lerCopia, ultimaCopiaEm,
    arquivoIniciar, arquivoLer, arquivoGravar, arquivoEscolher, arquivoReconectar, arquivo, conteudoArquivo, abrirBackup,
    histCarregar, antesDeMudar, desfazer, refazer, temDesfazer: () => pilha.length > 0, temRefazer: () => futuro.length > 0,
    travaIniciar, assumir, soLeitura: () => soLeitura, aoMudarTrava: fn => { aoMudarTrava = fn }, aoOutraSalvar: fn => { aoOutraSalvar = fn }, aoApagarOutra: fn => { aoApagarOutra = fn }, foiApagado,
    protegido, aberto, tipoSegredo: () => META && META.tipo, desbloquear, desbloquearComCodigo, bloquear, ativarProtecao, trocarSegredo, removerProtecao, apagarTudo,
    lerBackupAntigo: () => ls.get(K_ANTIGA), lsGet: ls.get, lsSet: ls.set,
    pastaLer: () => idbGet('pasta'), pastaGuardar: h => idbPut('pasta', h), pastaTirar: () => tx('h', 'readwrite', s => s.delete('pasta')).catch(() => null),
    envioLer: () => idbGet('envio'), envioGuardar: h => idbPut('envio', h), envioTirar: () => tx('h', 'readwrite', s => s.delete('envio')).catch(() => null)
  };
})(window.CF);
