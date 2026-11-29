/* Página da lista de mercado para o CELULAR: um arquivo HTML que funciona sozinho (sem internet, sem o app).
   CF.paginaLista(dados) devolve o HTML completo; com dados = null, lê a lista do endereço (#d=...). */
(function (CF) {
  'use strict';
  async function compactar(obj) {
    const txt = JSON.stringify(obj);
    try { const cs = new CompressionStream('deflate-raw'), w = cs.writable.getWriter(); w.write(new TextEncoder().encode(txt)); w.close();
      const buf = new Uint8Array(await new Response(cs.readable).arrayBuffer()); let b = ''; buf.forEach(c => b += String.fromCharCode(c)); return 'd=' + btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
    catch (e) { return 'j=' + btoa(unescape(encodeURIComponent(txt))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  }
  function paginaLista(dados) {
    return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0b1d5e"><title>Lista do mercado</title>
<style>
*{box-sizing:border-box}button{touch-action:manipulation;-webkit-tap-highlight-color:transparent}body{margin:0;font:18px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#eef2fb;color:#12172b}
header{position:sticky;top:0;z-index:2;background:linear-gradient(120deg,#08164a,#1d3fd6);color:#fff;padding:14px 16px 12px}
h1{font-size:22px;margin:0}header p{margin:4px 0 8px;opacity:.9;font-size:15px}.bar{height:10px;border-radius:6px;background:rgba(255,255,255,.25);overflow:hidden}.bar i{display:block;height:100%;background:#4ade80;width:0;transition:width .3s}
main{padding:12px 12px 120px}h2{font-size:18px;margin:18px 4px 8px}ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}
li button.it{width:100%;display:flex;align-items:center;gap:12px;text-align:left;padding:12px;border:2px solid #d5dbea;border-radius:16px;background:#fff;font:inherit;color:inherit;min-height:66px}
.e{font-size:30px;width:40px;text-align:center}.n{flex:1;display:flex;flex-direction:column;font-weight:700}.n small{font-weight:500;color:#5a6380;font-size:15px}
.ck{width:36px;height:36px;border-radius:50%;border:2px solid #b9c1d6;display:grid;place-items:center;font-weight:900;color:#fff;flex:none}
li.ok button.it{border-color:#1b7a3a;background:#e9f7ee}li.ok .n{text-decoration:line-through;opacity:.65}li.ok .ck{background:#1b7a3a;border-color:#1b7a3a}
li{position:relative}.aj{position:absolute;right:62px;top:50%;transform:translateY(-50%);border:0;background:#eef2fb;border-radius:10px;font-size:15px;padding:8px 10px}
footer{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #d5dbea;padding:10px 12px;display:flex;gap:8px}
footer button{flex:1;font:inherit;font-weight:700;padding:14px;border-radius:14px;border:2px solid #1d3fd6;background:#fff;color:#1d3fd6}footer .p{background:#1d3fd6;color:#fff}
.vazio{padding:30px 10px;text-align:center;color:#5a6380}
@media (prefers-color-scheme:dark){body{background:#0d1224;color:#e8ecf7}li button.it,footer{background:#161d36;border-color:#2c365c}.n small{color:#9aa4c4}li.ok button.it{background:#11301c}.aj{background:#222b4d;color:#e8ecf7}footer button{background:#161d36}}
</style></head><body>
<header><h1>🛒 Lista do mercado</h1><p id="info"></p><div class="bar"><i id="pb"></i></div></header><main id="m"><p class="vazio">Abrindo a lista…</p></main>
<footer><button id="fim" class="p">Terminei</button></footer>
<script>
(async function(){
  var L = ${dados ? JSON.stringify(dados).replace(/</g, '\\u003c') : 'null'};
  function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function num(v){v=+v;return isFinite(v)?v:0;}
  function b64(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return atob(s);}
  if(!L){var h=location.hash.slice(1);try{
    if(h.indexOf('d=')===0){var bin=b64(h.slice(2)),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
      var ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(u);w.close();L=JSON.parse(await new Response(ds.readable).text());}
    else if(h.indexOf('j=')===0){L=JSON.parse(decodeURIComponent(escape(b64(h.slice(2)))));}
  }catch(e){}}
  if(L){try{L={id:String(L.id).replace(/[^\\w-]/g,'').slice(0,20)||'x',va:num(L.va),s:(L.s||[]).slice(0,30).map(function(sec){return [esc(sec[0]),esc(sec[1]),(sec[2]||[]).slice(0,200).map(function(x){return [esc(x[0]),esc(x[1]),num(x[2]),esc(x[3]),num(x[4]),String(x[5]).replace(/[^\\w-]/g,'')];})];})};}catch(e){L=null;}}
  var m=document.getElementById('m');
  if(!L){m.innerHTML='<p class="vazio">Não encontrei a lista neste endereço. No computador, abra o Controle Financeiro → Mercado → <b>Levar para o celular</b>.</p>';document.querySelector('footer').hidden=true;return;}
  var chave='lista:'+L.id, st={};try{st=JSON.parse(localStorage.getItem(chave)||'{}');}catch(e){}
  function salva(){try{localStorage.setItem(chave,JSON.stringify(st));}catch(e){}}
  function brl(v){return v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});}
  function q(x){return (x[2]%1?String(x[2]).replace('.',','):x[2])+' '+x[3];}
  function conta(x){var s=st[x[5]]||{},p=s.p!=null?s.p:x[4],qq=s.q!=null?s.q:x[2];return (x[3]==='g'?qq/1000:qq)*(p||0);}
  function desenha(){var tot=0,ok=0,n=0,gasto=0,h='';
    L.s.forEach(function(sec){h+='<h2>'+sec[0]+' '+sec[1]+'</h2><ul>';sec[2].forEach(function(x){var s=st[x[5]]||{};n++;if(s.ok){ok++;gasto+=conta(x);}tot+=conta(x);
      var qq=s.q!=null?s.q:x[2],p=s.p!=null?s.p:x[4];
      h+='<li class="'+(s.ok?'ok':'')+'"><button class="it" data-id="'+x[5]+'"><span class="e">'+x[0]+'</span><span class="n">'+x[1]+'<small>'+(qq%1?String(qq).replace('.',','):qq)+' '+x[3]+(p?' · '+(x[3]==='g'||x[3]==='kg'?brl(p)+'/kg':brl(p)):'')+'</small></span><span class="ck">'+(s.ok?'✓':'')+'</span></button><button class="aj" data-aj="'+x[5]+'" aria-label="Ajustar quantidade e preço">✏️</button></li>';});h+='</ul>';});
    m.innerHTML=h;document.getElementById('pb').style.width=(n?ok/n*100:0)+'%';
    document.getElementById('info').textContent=ok+' de '+n+' no carrinho'+(gasto?' · '+brl(gasto):'')+(L.va?' · VA/VR: '+brl(L.va):'')+(tot?' · lista ≈ '+brl(tot):'');
    m.querySelectorAll('[data-id]').forEach(function(b){b.onclick=function(){var id=b.dataset.id;st[id]=st[id]||{};st[id].ok=!st[id].ok;salva();desenha();};});
    m.querySelectorAll('[data-aj]').forEach(function(b){b.onclick=function(){var id=b.dataset.aj,x=null;L.s.forEach(function(sec){sec[2].forEach(function(y){if(y[5]===id)x=y;});});var s=st[id]||{};
      var nq=prompt('Quantidade de '+x[1]+' (em '+x[3]+'):',String(s.q!=null?s.q:x[2]).replace('.',','));if(nq===null)return;var np=prompt('Preço '+(x[3]==='g'||x[3]==='kg'?'por kg':'por '+x[3])+' (deixe em branco se não souber):',(s.p!=null?s.p:x[4])?String(s.p!=null?s.p:x[4]).replace('.',','):'');
      var vq=parseFloat(String(nq).replace(/\\./g,'').replace(',','.')),vp=parseFloat(String(np||'').replace(/\\./g,'').replace(',','.'));st[id]=s;if(!isNaN(vq))s.q=vq;if(!isNaN(vp))s.p=vp;s.ok=true;salva();desenha();};});
  }
  desenha();
  document.getElementById('fim').onclick=function(){var t='🛒 *Compra do mercado*\\n',g=0,falt=[];L.s.forEach(function(sec){sec[2].forEach(function(x){var s=st[x[5]]||{};if(s.ok){var v=conta(x);g+=v;t+='✔ '+(s.q!=null?(s.q%1?String(s.q).replace('.',','):s.q)+' '+x[3]:q(x))+' '+x[1]+(v?' — '+brl(v):'')+'\\n';}else falt.push(x[1]);});});
    t+='\\nTotal ≈ '+brl(g)+(falt.length?'\\nFaltou: '+falt.join(', '):'');
    if(confirm('Mandar o resumo da compra pelo WhatsApp?'))location.href='https://wa.me/?text='+encodeURIComponent(t);};
})();
</script></body></html>`;
  }
  CF.paginaLista = paginaLista; CF.compactarLista = compactar;
})(window.CF = window.CF || {});
