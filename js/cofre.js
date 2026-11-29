/* Controle Financeiro — cofre: criptografia dos dados com PIN ou senha (WebCrypto do próprio navegador, sem internet).
   Como funciona:
   - Existe uma CHAVE DE DADOS aleatória (AES-256-GCM) que embaralha tudo o que é guardado.
   - Essa chave é guardada "trancada" duas vezes: uma pelo PIN/senha, outra pelo CÓDIGO DE RECUPERAÇÃO.
     (cada trava = chave derivada com PBKDF2-SHA256, 250 mil repetições, sal aleatório)
   - Sem o PIN ou o código, os dados guardados são ilegíveis. Nada disso sai do aparelho. */
(function (CF) {
  'use strict';
  const te = new TextEncoder(), td = new TextDecoder(), IT = 250000;
  const b64 = u => { let s = ''; const a = new Uint8Array(u); for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); };
  const ub64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const aleatorio = n => crypto.getRandomValues(new Uint8Array(n));
  const sub = () => { if (!window.crypto || !crypto.subtle) throw new Error('Este navegador não oferece criptografia. Use o Edge ou o Chrome atualizados.'); return crypto.subtle; };

  async function derivar(segredo, sal, it) {
    const base = await sub().importKey('raw', te.encode(String(segredo).normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
    return sub().deriveKey({ name: 'PBKDF2', salt: sal, iterations: it, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function trancar(chave, bytes) { const iv = aleatorio(12); return { iv: b64(iv), ct: b64(await sub().encrypt({ name: 'AES-GCM', iv }, chave, bytes)) }; }
  async function destrancar(chave, p) { return new Uint8Array(await sub().decrypt({ name: 'AES-GCM', iv: ub64(p.iv) }, chave, ub64(p.ct))); }
  const normRec = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  function gerarCodigo() {
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', b = aleatorio(16); let s = '';
    for (let i = 0; i < 16; i++) { s += A[b[i] % A.length]; if (i % 4 === 3 && i < 15) s += '-'; } return s;
  }
  async function importarDK(raw) { return sub().importKey('raw', raw, 'AES-GCM', true, ['encrypt', 'decrypt']); }

  /* cria a proteção: devolve { meta (pode ficar guardado à vista), dk (chave em memória), codigo (mostrar UMA vez) } */
  async function criar(segredo, tipo) {
    const dk = await sub().generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']), raw = new Uint8Array(await sub().exportKey('raw', dk));
    const sal = aleatorio(16), salR = aleatorio(16), codigo = gerarCodigo();
    const meta = { v: 1, tipo: tipo === 'senha' ? 'senha' : 'pin', it: IT, sal: b64(sal), salR: b64(salR),
      pin: await trancar(await derivar(segredo, sal, IT), raw), rec: await trancar(await derivar(normRec(codigo), salR, IT), raw) };
    return { meta, dk, codigo };
  }
  async function abrir(meta, segredo) { try { return await importarDK(await destrancar(await derivar(segredo, ub64(meta.sal), meta.it), meta.pin)); } catch (e) { throw new Error('PIN ou senha incorretos.'); } }
  async function abrirComCodigo(meta, codigo) { try { return await importarDK(await destrancar(await derivar(normRec(codigo), ub64(meta.salR), meta.it), meta.rec)); } catch (e) { throw new Error('Código de recuperação incorreto.'); } }
  /* troca o PIN/senha mantendo a mesma chave de dados (os dados não precisam ser refeitos) */
  async function trocar(meta, dk, novo, tipo) {
    const raw = new Uint8Array(await sub().exportKey('raw', dk)), sal = aleatorio(16);
    return Object.assign({}, meta, { tipo: tipo === 'senha' ? 'senha' : 'pin', sal: b64(sal), pin: await trancar(await derivar(novo, sal, meta.it), raw) });
  }
  async function cifrar(dk, obj) { const p = await trancar(dk, te.encode(JSON.stringify(obj))); p.e = 1; return p; }
  async function decifrar(dk, p) { return JSON.parse(td.decode(await destrancar(dk, p))); }
  const cifrado = x => !!(x && x.e === 1 && x.iv && x.ct);

  CF.cofre = { criar, abrir, abrirComCodigo, trocar, cifrar, decifrar, cifrado, gerarCodigo, normRec };
})(window.CF);
