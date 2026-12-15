/* Finds USA - loja. APIs: Supabase Edge Functions. */
const FN='https://zjblxxwpfgrpjtpduyvm.supabase.co/functions/v1/';
const API=FN+'checkout',CART=FN+'carrinho',ENC=FN+'encomendar',SOL=FN+'solicitar',RAS=FN+'rastro';
const RETIRADA='Retirada em Sorocaba a partir de 28/12. A partir dessa data também teremos opções de envio.';
const brl=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const $=id=>document.getElementById(id);
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();

function h(tag,props,...kids){const e=document.createElement(tag);
  if(typeof props==='string'){e.className=props;props=null}
  if(kids[0]&&typeof kids[0]==='object'&&!kids[0].nodeType&&!Array.isArray(kids[0])){props=Object.assign({},props,kids.shift())}
  if(props)for(const k in props){const v=props[k];
    if(k==='class')e.className=v;else if(k.startsWith('on'))e[k]=v;
    else if(v===true)e.setAttribute(k,'');else if(v!==false&&v!=null)e.setAttribute(k,v)}
  for(const k of kids.flat())if(k!=null&&k!==false)e.append(k.nodeType?k:document.createTextNode(k));
  return e}
const IC={
search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
bag:'<path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/>',
bagplus:'<path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/><path d="M12 12.5v4M10 14.5h4"/>',
heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
sliders:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
chevr:'<path d="m9 6 6 6-6 6"/>',chevl:'<path d="m15 6-6 6 6 6"/>',chevd:'<path d="m6 9 6 6 6-6"/>',
minus:'<path d="M5 12h14"/>',plus:'<path d="M12 5v14M5 12h14"/>',
trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',
pin:'<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>'};
function ico(n,s=24){const d=document.createElement('div');
  d.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="'+s+'" height="'+s+'" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[n]+'</svg>';
  return d.firstChild}
/* fotos quadradas (so na previa): slug -> img/quadrado/<slug>.jpg; sem versao, cai na URL original */
const QUAD=new Set(); /* fotos inteiras: usa a original (contain + fundo claro) */
const qimg=(slug,url,peq)=>QUAD.has(slug)?'img/quadrado/'+(peq?'600/':'')+slug+'.jpg':url;
const fmtP=c=>'R$\u00a0'+(c/100).toLocaleString('pt-BR',c%100===0?{maximumFractionDigits:0}:{minimumFractionDigits:2,maximumFractionDigits:2});
function rot(txt,c){const sp=h('span','rt',c==null?txt:txt+' \u00b7 '+fmtP(c));return [sp,ico('arrow',20)]}
function foto(url,alt,slug){url=qimg(slug,url,true);const f=h('div','foto');
  if(url)f.append(h('img',{src:url,alt:alt||'',loading:'lazy'}));else{f.classList.add('vazia');f.append('Foto em breve')}return f}

/* ---------- marca, categoria (derivadas; o certo e campo no banco) ---------- */
const MARCAS=['Lacoste','Kate Spade','Coach','Owala','Gucci','Olaplex','Carolina Herrera','Rhode','Tower 28','Nerds'];
const CAT={'garrafa-owala':'Casa','gucci-flora':'Perfumes','good-girl':'Perfumes','olaplex-3-7':'Cabelo','rhode-glazing-mist':'Beleza','rhode-highlighting-milk':'Beleza','tower28-sos-mini':'Beleza','nerds-rainbow':'Doces','nerds-very-berry':'Doces','nerds-cherry-lemonade':'Doces','produto-teste':'Casa','lacoste-plissada-bege':'Bolsas','lacoste-plissada-verde-escuro':'Bolsas'};
const GM='-cor-';
const grupoDe=s=>{const i=s.indexOf(GM);return i>0?s.slice(0,i):null};
function enriquece(p,i){
  const n=norm(p.nome);p.marca=MARCAS.find(m=>n.includes(norm(m)))||'';
  let c=p.nome;
  if(p.marca){const re=new RegExp('\\s*\\(\\s*'+p.marca+'\\s*\\)|\\b'+p.marca.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b\\s*','i');c=c.replace(re,' ')}
  c=c.replace(/\s+/g,' ').trim();p.curto=c.length>2?c:p.nome;p.exib=p.marca&&p.curto!==p.nome?p.marca+' '+p.curto:p.curto;
  p.cat=CAT[p.slug]||((p.slug.startsWith('kate-spade-')||p.slug.startsWith('coach-'))?'Bolsas':'Outros');p.grp=grupoDe(p.slug);
  if(p.grp){const k=p.nome.lastIndexOf(' \u00b7 ');p.cor=k>0?p.nome.slice(k+3):p.slug.slice(p.grp.length+GM.length)}
  p.ord=i;return p}
/* produtos de uma mesma familia (slug 'grupo-cor-nome') viram um so card na vitrine; cada cor continua sendo um produto no banco */
function agrupa(ps){const out=[],G=new Map();
  for(const p of ps){if(!p.grp){out.push(p);continue}
    let g=G.get(p.grp);if(!g){g={vs:[]};G.set(p.grp,g);out.push(g)}g.vs.push(p)}
  return out.map(g=>{if(!g.vs)return g;const vs=g.vs,a=vs.find(v=>v.disponivel>0)||vs[0],k=a.nome.lastIndexOf(' \u00b7 ');
    const b=enriquece({nome:k>0?a.nome.slice(0,k):a.nome,slug:a.grp},a.ord),soma=f=>vs.reduce((x,v)=>x+v[f],0);
    return Object.assign(b,{vs,id:a.id,imagens:a.imagens,slug:a.grp,preco_centavos:Math.min(...vs.map(v=>v.preco_centavos)),disponivel:soma('disponivel'),estoque:soma('estoque'),libera_em:null,busca:vs.map(v=>v.cor).join(' '),ord:Math.max(...vs.map(v=>v.ord))})})}

/* ---------- favoritos ---------- */
const favs=()=>{try{return new Set(JSON.parse(localStorage.getItem('uf_fav')||'[]'))}catch(e){return new Set()}};
function togFav(slug){const s=favs();s.has(slug)?s.delete(slug):s.add(slug);localStorage.setItem('uf_fav',JSON.stringify([...s]));return s.has(slug)}
function favBtn(p){const b=h('button',{class:'fav',type:'button','aria-label':'Favoritar '+p.curto,'aria-pressed':favs().has(p.slug)},ico('heart',22));
  b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();b.setAttribute('aria-pressed',togFav(p.slug));if(window.__favMudou)window.__favMudou()};return b}

/* ---------- carrinho (estado no servidor; o navegador guarda so o id) ---------- */
function carrinhoId(){let id=localStorage.getItem('uf_carrinho');if(!id){id=crypto.randomUUID();localStorage.setItem('uf_carrinho',id)}return id}
async function cart(acao,produto_id,extra){
  try{const x=await fetch(CART,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(Object.assign({acao,carrinho_id:carrinhoId(),produto_id},extra||{}))});
    return await x.json()}catch(e){return {ok:false,erro:'falha'}}}
const ERROS={limite_produto:'Você já tem o máximo de 2 unidades deste produto.',limite_carrinho:'A sacola aceita no máximo 5 unidades.',
  reservado:'Esta unidade está reservada por outra pessoa agora. Tente de novo em alguns minutos.',esgotado:'Produto esgotado.',
  limite_ip:'Muitas reservas seguidas. Tente novamente mais tarde.',falha:'Não foi possível reservar. Tente novamente.'};
const msgErro=e=>ERROS[e]||ERROS.falha;
let ESTADO={itens:[],expira:null,offset:0,total:0},tick=null,PRONTO=null,VOFF=0;
function fmt(ms){const s=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
const restante=()=>ESTADO.expira?ESTADO.expira-(Date.now()+ESTADO.offset):0;
const qtdTotal=()=>ESTADO.itens.reduce((a,i)=>a+i.quantidade,0);
const minhaQtd=p=>{if(p.vs)return p.vs.reduce((a,v)=>a+minhaQtd(v),0);const i=ESTADO.itens.find(i=>i.produto_id===p.id);return i?i.quantidade:0};
const meu=p=>minhaQtd(p)>0;

let tt=null;
function toast(txt){let t=$('uf-toast');if(!t){t=h('div',{class:'toast',id:'uf-toast',role:'status'});document.body.append(t)}
  t.textContent=txt;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,5000)}
function voltar(){if(window.__voltar)return window.__voltar();
  if(document.referrer&&document.referrer.startsWith(location.origin)&&history.length>1)history.back();else location.href='./'}
function chrome(tipo){
  document.body.classList.add('pg-'+tipo);
  const hd=h('header','top');
  const esq=tipo==='home'
    ?h('button',{class:'ib',type:'button','aria-label':'Buscar',onclick:()=>{scrollTo({top:0,behavior:'smooth'});const i=$('q');i&&i.focus()}},ico('search'))
    :h('button',{class:'ib',type:'button','aria-label':'Voltar',onclick:voltar},ico('back'));
  const dir=h('a',{class:'ib',href:'carrinho.html','aria-label':'Sacola'},ico('bag'),h('b',{id:'uf-n',hidden:true}));
  hd.append(esq,h('a',{class:'logo',href:'./'},h('img',{src:'img/marca/logo-96.png',srcset:'img/marca/logo-96.png 1x,img/marca/logo-192.png 2x',width:'36',height:'36',alt:''}),h('span',null,'Finds USA')),dir);document.body.prepend(hd);
  document.body.append(h('footer','rod',h('div',null,'Finds USA'),h('a',{href:'termos.html'},'Termos de compra'),
    h('p','priv','Registramos as páginas e produtos que você vê, sem dados pessoais, para melhorar a loja. ',h('a',{href:'termos.html#privacidade'},'Saiba mais')),
    RS.interno?h('p','priv','Modo interno: navegação não registrada.'):null));
  rastroPagina(tipo);
  const on=()=>hd.classList.toggle('rolou',scrollY>4);addEventListener('scroll',on,{passive:true});on();
}
function pinta(){
  const n=qtdTotal(),c=$('uf-n');if(c){c.textContent=n;c.hidden=!n;c.parentNode.setAttribute('aria-label','Sacola, '+n+(n===1?' item':' itens'))}
  const r=$('res');if(r){r.hidden=!n;const b=r.querySelector('b');if(b)b.textContent=fmt(restante())}
  const t=$('uf-tempo');if(t)t.textContent=fmt(restante());
}
async function atualiza(){
  const j=await cart('consultar');if(!j||!j.ok)return ESTADO;
  const antes=Number(localStorage.getItem('uf_exp'))||null;
  ESTADO={itens:j.itens,total:j.total_centavos,expira:j.expira_em?new Date(j.expira_em).getTime():null,offset:new Date(j.agora).getTime()-Date.now()};
  if(ESTADO.itens.length)localStorage.setItem('uf_exp',String(ESTADO.expira));
  else{localStorage.removeItem('uf_exp');
    if(antes&&antes<=new Date(j.agora).getTime()){toast('O tempo acabou e o produto voltou para a vitrine.');window.dispatchEvent(new Event('uf-expirou'))}}
  pinta();return ESTADO}
const pronto=()=>PRONTO||(PRONTO=atualiza());
function iniciaCarrinho(tipo){
  const m=document.querySelector('main');
  if(tipo!=='sacola'){const r=h('div',{class:'res',id:'res',hidden:true},'Sacola reservada por ',h('b',null,'15:00'),h('a',{href:'carrinho.html'},'Ver sacola'));m.prepend(r)}
  pinta();pronto();
  clearInterval(tick);tick=setInterval(()=>{if(ESTADO.itens.length&&restante()<=0)atualiza();else pinta()},1000);
}
async function reservarN(p,n,extra){
  const reg=k=>{if(k&&!p.mudo)rastro('sacola_add',{produto_slug:p.slug,extra:{qtd:k}})};
  for(let k=0;k<n;k++){const j=await cart('reservar',p.id,extra);if(!j.ok){reg(k);return {ok:false,feitos:k,erro:j.erro}}}
  reg(n);await atualiza();return {ok:true,feitos:n}}

/* ---------- rastro de visitas (proprio; sem dados pessoais, nada digitado, sem IP) ---------- */
const RS={q:[],on:false,off:false},SL=s=>String(s||'').toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,100),TX=s=>String(s).replace(/[^\p{L}\p{N} ,._\/\-·]/gu,'').slice(0,60);
let SLUG_ATUAL=null;
try{const i=new URLSearchParams(location.search).get('interno');
  if(i==='1')localStorage.setItem('uf_interno','1');else if(i==='0')localStorage.removeItem('uf_interno');
  RS.interno=localStorage.getItem('uf_interno')==='1'}catch(e){}
RS.off=!!RS.interno||navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true;
function rastro(tipo,o){if(RS.off)return;try{o=o||{};const e={tipo,t:Date.now(),v:carrinhoId()};
  if(o.pagina)e.pagina=o.pagina;const sl=SL(o.produto_slug);if(/^[a-z0-9]/.test(sl))e.produto_slug=sl;const c=SL(o.cor);if(/^[a-z0-9]/.test(c))e.cor=c;
  if(o.origem)e.origem=o.origem;if(o.aparelho)e.aparelho=o.aparelho;
  if(o.extra){const x={};for(const k in o.extra){const v=o.extra[k];if(typeof v==='number')x[k]=v;else if(typeof v==='string'&&TX(v))x[k]=TX(v)}e.extra=x}
  if(RS.q.length>=60)RS.q.shift();RS.q.push(e)}catch(x){}}
function rsSessao(){try{let s=sessionStorage.getItem('uf_sessao');if(!s){s=crypto.randomUUID();sessionStorage.setItem('uf_sessao',s)}return s}catch(e){return null}}
function rastroEnvia(){if(!RS.on||!RS.q.length)return;
  try{const sessao=rsSessao(),por=new Map(),agora=Date.now();
    for(const e of RS.q.splice(0)){if(!por.has(e.v))por.set(e.v,[]);por.get(e.v).push(e)}
    for(const [v,es] of por)for(let i=0;i<es.length;i+=20){
      const eventos=es.slice(i,i+20).map(e=>{const r=Object.assign({},e);delete r.v;delete r.t;r.dt=Math.max(0,Math.min(600000,agora-e.t));return r});
      const corpo=JSON.stringify({visitante:v,sessao,eventos});let ok=false;
      try{ok=!!(navigator.sendBeacon&&navigator.sendBeacon(RAS,new Blob([corpo],{type:'text/plain;charset=UTF-8'})))}catch(x){}
      if(!ok)try{fetch(RAS,{method:'POST',body:corpo,keepalive:true,headers:{'content-type':'text/plain;charset=UTF-8'}}).catch(()=>{})}catch(x){}}}catch(x){}}
function origemDe(){const ua=navigator.userAgent,sp=new URLSearchParams(location.search),san=s=>String(s||'').toLowerCase().replace(/[^a-z0-9 _.\/-]/g,'').slice(0,40);
  const us=san(sp.get('utm_source')),um=san(sp.get('utm_medium'));if(us)return um?us+'/'+um:us;
  let host='';try{host=new URL(document.referrer).hostname.replace(/^www\./,'')}catch(e){}
  if(host&&host!==location.hostname.replace(/^www\./,'')){
    if(/instagram\.com$/.test(host))return 'Instagram';if(/(^|\.)facebook\.com$|(^|\.)fb\.(com|me)$/.test(host))return 'Facebook';
    if(/(^|\.)wa\.me$|whatsapp\.com$/.test(host))return 'WhatsApp';if(/(^|\.)google\./.test(host))return 'Google';return san(host)||'Direto/link'}
  return /Instagram/.test(ua)?'Instagram':/FBAN|FBAV/.test(ua)?'Facebook':'Direto/link'}
function aparelhoDe(){const ua=navigator.userAgent,t=navigator.maxTouchPoints||0,ipad=/iPad/.test(ua)||(/Macintosh/.test(ua)&&t>1);
  const tipo=ipad||/Tablet/.test(ua)||(/Android/.test(ua)&&!/Mobile/.test(ua))?'tablet':/Mobi|iPhone|Android/.test(ua)?'celular':'computador';
  const so=ipad||/iPhone|iPod/.test(ua)?'iOS':/Android/.test(ua)?'Android':/Macintosh/.test(ua)?'Mac':/Windows/.test(ua)?'Windows':'outro';
  const nv=/Instagram/.test(ua)?'Instagram':/FBAN|FBAV/.test(ua)?'Facebook':/CriOS|Chrome\//.test(ua)&&!/Edg|OPR/.test(ua)?'Chrome':/Safari\//.test(ua)&&!/Chrome|CriOS|Edg|OPR/.test(ua)?'Safari':'outro';
  return tipo+'/'+so+'/'+nv}
function rastroPagina(tipo){try{
  if(!sessionStorage.getItem('uf_vis')){sessionStorage.setItem('uf_vis','1');const sp=new URLSearchParams(location.search);
    rastro('visita',{origem:origemDe(),aparelho:aparelhoDe(),extra:(sp.get('igshid')||sp.get('fbclid'))?{ig:1}:null})}
  const p=SL(new URLSearchParams(location.search).get('p'));
  rastro('pagina',{pagina:location.pathname.replace(/[^A-Za-z0-9._\-\/]/g,'').slice(0,80)+(tipo==='produto'&&p?'?p='+p:'')})}catch(e){}}
function rastroArma(){const go=()=>{RS.on=true;rastroEnvia();setInterval(rastroEnvia,5000);setInterval(()=>{if(!document.hidden)rastro('ping')},60000)};
  window.requestIdleCallback?requestIdleCallback(go,{timeout:3000}):setTimeout(go,1500)}
if(document.readyState==='complete')rastroArma();else addEventListener('load',rastroArma,{once:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)rastroEnvia()});addEventListener('pagehide',rastroEnvia);

/* ---------- folha inferior ---------- */
function folha(titulo,corpo,pe){
  const prev=document.activeElement;
  const veu=h('div','veu'),f=h('div',{class:'folha',role:'dialog','aria-modal':'true','aria-label':titulo});
  const kd=e=>{if(e.key==='Escape')fechar()};
  function fechar(){f.classList.remove('on');veu.classList.remove('on');document.removeEventListener('keydown',kd);
    setTimeout(()=>{veu.remove();f.remove();document.body.style.overflow='';if(prev&&prev.focus)prev.focus()},250)}
  f.append(h('div','cab',h('h2',null,titulo),h('button',{class:'rb',type:'button','aria-label':'Fechar',onclick:fechar},ico('x'))),h('div','corpo',corpo));
  if(pe)f.append(h('div','pe',pe));
  veu.onclick=fechar;document.body.append(veu,f);document.body.style.overflow='hidden';document.addEventListener('keydown',kd);
  requestAnimationFrame(()=>{veu.classList.add('on');f.classList.add('on')});
  setTimeout(()=>{const i=f.querySelector('input,button.chip,button.bt');i&&i.focus&&i.focus({preventScroll:true})},300);
  return {fechar,el:f}}
function campo(f,rot,nome,max,extra){const l=h('label',null,rot),i=h('input',{name:nome,maxlength:max});if(extra)extra(i);l.append(i);f.append(l);return i}
function honeypot(){const d=h('div','hp',{'aria-hidden':'true'}),i=h('input',{name:'site',tabindex:'-1',autocomplete:'off'});d.append(i);return [d,i]}
const telOk=t=>{let d=t.replace(/\D/g,'');if(d.startsWith('55')&&d.length===13)d=d.slice(2);return /^[1-9][1-9]9\d{8}$/.test(d)};

/* ---------- vitrine ---------- */
async function get(slug){
  const x=await fetch(API+(slug?'?slug='+encodeURIComponent(slug):''));if(!x.ok)return null;
  const j=await x.json();if(j.agora)VOFF=new Date(j.agora).getTime()-Date.now();
  let ps=(j.produtos||[]).map(enriquece);
  return ps}
const liberaMs=p=>p.libera_em&&!meu(p)?new Date(p.libera_em).getTime()-(Date.now()+VOFF):null;
function tagIndisp(p){
  if(p.disponivel>0)return null;
  if(p.vs)return p.estoque<=0?'Esgotado · Encomendar':meu(p)?'Na sua sacola':'Reservado';
  if(p.estoque<=0)return 'Esgotado · Encomendar';
  if(meu(p))return 'Na sua sacola';
  const ms=liberaMs(p);return ms==null?'Reservado':'Reservado · até '+Math.max(1,Math.ceil(ms/60000))+' min'}
const lnk=p=>'produto.html?p='+encodeURIComponent(p.slug);

const F0=()=>({q:'',cats:new Set(),marcas:new Set(),min:'',max:'',ordem:'rel',fav:false});
function filtra(ps,F){
  const q=norm(F.q).trim(),fv=favs();
  let r=ps.filter(p=>{
    if(q&&!norm(p.nome+' '+p.marca+' '+p.cat+' '+(p.busca||'')).includes(q))return false;
    if(F.cats.size&&!F.cats.has(p.cat))return false;
    if(F.marcas.size&&!F.marcas.has(p.marca))return false;
    if(F.min!==''&&p.preco_centavos<Number(F.min)*100)return false;
    if(F.max!==''&&p.preco_centavos>Number(F.max)*100)return false;
    if(F.fav&&!fv.has(p.slug))return false;return true});
  if(F.ordem==='asc')r.sort((a,b)=>a.preco_centavos-b.preco_centavos);
  else if(F.ordem==='desc')r.sort((a,b)=>b.preco_centavos-a.preco_centavos);
  else if(F.ordem==='novo')r.sort((a,b)=>b.ord-a.ord);
  return r}
const nFiltros=F=>F.cats.size+F.marcas.size+(F.min!==''||F.max!==''?1:0)+(F.ordem!=='rel'?1:0)+(F.fav?1:0);

function card(p,onMudou){
  const a=h('article','card'),ok=p.disponivel>0,esg=p.estoque<=0,minha=!ok&&meu(p),t=tagIndisp(p);
  const f=h('div','foto');
  const l=h('a',{class:'fl',href:lnk(p),'aria-label':p.curto});
  if(p.imagens&&p.imagens[0])l.append(h('img',{src:qimg(p.slug,p.imagens[0],true),alt:'',loading:'lazy'}));else{f.classList.add('vazia');l.append(h('span',{style:'display:flex;height:100%;align-items:center;justify-content:center'},'Foto em breve'))}
  f.append(l);if(t)f.append(h('span','tag',t));f.append(favBtn(p));
  const info=h('div','info',h('a',{href:lnk(p),style:'display:block'},h('h2','nome',p.exib),p.vs&&h('div',{class:'cores',style:'font-size:12px;color:#86868b;margin-top:2px'},p.vs.length+' cores')));
  const r=h('button',{class:'rbs',type:'button','aria-label':'Adicionar à sacola',title:'Adicionar à sacola'},ico('bagplus',20));
  if(esg||(!ok&&!minha))r.disabled=true;
  r.onclick=async e=>{e.stopPropagation();e.preventDefault();
    if(p.vs){location.href=lnk(p);return}
    if(minha&&!ok){toast('Esta unidade já está na sua sacola.');return}
    if(minhaQtd(p)>=2){toast(ERROS.limite_produto);return}
    r.disabled=true;r.classList.add('carregando');
    const j=await reservarN(p,1);r.classList.remove('carregando');r.disabled=false;
    if(j.ok){toast('Adicionado à sacola. Reservado por '+fmt(restante())+'.');onMudou()}
    else{toast(msgErro(j.erro));if(j.erro==='reservado'||j.erro==='esgotado')onMudou()}};
  info.append(h('div','plinha',h('div','preco',brl(p.preco_centavos)),r));
  a.classList.add('clic');a.onclick=e=>{if(e.target.closest('button,a'))return;location.href=lnk(p)};
  a.append(f,info);return a}

function abreFiltros(ps,F,aplicar){
  const T={q:F.q,cats:new Set(F.cats),marcas:new Set(F.marcas),min:F.min,max:F.max,ordem:F.ordem,fav:F.fav};
  const cats=[...new Set(ps.map(p=>p.cat))].filter(c=>c!=='Outros'),marcas=MARCAS.filter(m=>ps.some(p=>p.marca===m));
  const ver=h('button',{class:'bt neutro',type:'button'},'Ver produtos'),lim=h('button',{class:'bt sec',type:'button'},'Limpar');
  const cont=()=>{const n=filtra(ps,T).length;ver.textContent=n?'Ver '+n+(n===1?' produto':' produtos'):'Nenhum produto';ver.disabled=!n};
  const chips=(lista,S)=>{const w=h('div','chips');for(const v of lista){const c=h('button',{class:'chip',type:'button','aria-pressed':S.has(v)},v);
    c.onclick=()=>{S.has(v)?S.delete(v):S.add(v);c.setAttribute('aria-pressed',S.has(v));cont()};w.append(c)}return w};
  const corpo=h('div');
  const ord=h('div','ordena');
  for(const [v,r] of [['rel','Relevância'],['novo','Novidades'],['asc','Menor preço'],['desc','Maior preço']]){
    const i=h('input',{type:'radio',name:'ordem',value:v,checked:T.ordem===v});i.onchange=()=>{T.ordem=v;cont()};
    ord.append(h('label',null,i,r))}
  const mn=h('input',{type:'number',inputmode:'numeric',min:'0',placeholder:'0',value:T.min,'aria-label':'Preço mínimo em reais'}),
        mx=h('input',{type:'number',inputmode:'numeric',min:'0',placeholder:'Sem limite',value:T.max,'aria-label':'Preço máximo em reais'});
  mn.oninput=()=>{T.min=mn.value;cont()};mx.oninput=()=>{T.max=mx.value;cont()};
  const fv=h('button',{class:'chip',type:'button','aria-pressed':T.fav},'Somente favoritos');fv.onclick=()=>{T.fav=!T.fav;fv.setAttribute('aria-pressed',T.fav);cont()};
  corpo.append(h('div','grupo',h('h3',null,'Ordenar por'),ord),h('div','grupo',h('h3',null,'Categoria'),chips(cats,T.cats)),
    h('div','grupo',h('h3',null,'Marca'),chips(marcas,T.marcas)),
    h('div','grupo',h('h3',null,'Faixa de preço (R$)'),h('div','faixa',h('label',null,'De',mn),h('label',null,'Até',mx))),
    h('div','grupo',fv));
  const fo=folha('Filtros',corpo,[lim,ver]);cont();
  lim.onclick=()=>{T.cats.clear();T.marcas.clear();T.min=T.max='';T.ordem='rel';T.fav=false;fo.fechar();aplicar(T)};
  ver.onclick=()=>{fo.fechar();aplicar(T)};
}

function abrePedir(){
  rastro('pedir_abriu');
  const f=h('form',{class:'f',novalidate:true}),m=h('div','msg',{role:'alert'});
  const ma=campo(f,'Marca','marca',80),pr=campo(f,'Nome do produto','produto',120),
    lk=campo(f,'Link do produto (opcional)','link',300,i=>{i.type='url';i.inputMode='url';i.placeholder='https://'}),
    n=campo(f,'Seu nome','nome',80,i=>{i.autocomplete='name'}),
    t=campo(f,'WhatsApp com DDD','telefone',20,i=>{i.type='tel';i.inputMode='tel';i.autocomplete='tel';i.placeholder='(11) 99999-9999'});
  const [hp,hi]=honeypot(),c=h('input',{type:'checkbox',name:'aceite'});
  const l3=h('label','aceite',c,'Entendo que é só uma solicitação, sem compromisso de compra, e que meu WhatsApp será usado apenas para responder sobre este pedido.');
  const b=h('button',{class:'bt neutro bloco',type:'submit'},'Enviar solicitação');
  f.append(hp,l3,m);
  const fo=folha('Peça um produto',f,[b]);b.setAttribute('form','');b.onclick=()=>f.requestSubmit();
  f.onsubmit=async ev=>{ev.preventDefault();m.className='msg';
    if(!ma.value.trim())return m.textContent='Informe a marca.';
    if(pr.value.trim().length<2)return m.textContent='Informe o nome do produto.';
    const lv=lk.value.trim();if(lv&&!/^https?:\/\/\S+$/i.test(lv))return m.textContent='O link deve começar com http:// ou https://.';
    if(n.value.trim().length<2)return m.textContent='Informe seu nome.';
    if(!telOk(t.value))return m.textContent='Informe um WhatsApp com DDD, ex.: (11) 99999-9999.';
    if(!c.checked)return m.textContent='Marque a caixa para continuar.';
    b.classList.add('carregando');
    try{const x=await fetch(SOL,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({marca:ma.value.trim(),produto:pr.value.trim(),link:lv,nome:n.value.trim(),telefone:t.value,aceite:true,site:hi.value})});
      const j=await x.json().catch(()=>({}));
      if(j.ok){m.className='msg ok';m.textContent='Solicitação recebida. Respondemos pelo WhatsApp.';b.hidden=true;return}
      m.textContent=j.erro==='limite'?'Muitos pedidos seguidos. Tente novamente mais tarde.':j.erro==='nome'?'Confira o nome.':j.erro==='telefone'?'Confira o WhatsApp.':j.erro==='link'?'Confira o link.':j.erro==='produto'?'Confira a marca e o produto.':'Não foi possível enviar. Tente novamente.'
    }catch(e){m.textContent='Não foi possível enviar. Tente novamente.'}
    b.classList.remove('carregando')};
}

async function home(){
  chrome('home');const R=$('r');iniciaCarrinho('home');
  const F=F0();let PS=[];
  const bi=h('input',{id:'q',type:'search',placeholder:'Buscar produtos',autocomplete:'off','aria-label':'Buscar produtos',enterkeyhint:'search'});
  const bx=h('button',{class:'x',type:'button','aria-label':'Limpar busca',hidden:true},ico('x',20));
  const busca=h('div','busca',ico('search',22),bi,bx);
  const fb=h('button',{class:'filtrar',type:'button','aria-haspopup':'dialog'},ico('sliders'),h('span',null,'Filtrar'),h('i',{hidden:true}),ico('chevr',20));
  const ctl=h('div','ctl',busca,fb),lista=h('div',{id:'lista','aria-live':'polite'});
  R.replaceWith(ctl);ctl.after(lista);
  const pe=h('section','pedir',h('h2',null,'Não achou o que queria?'),h('p',null,'Peça um produto e respondemos pelo WhatsApp.'),h('button',{class:'bt sec',type:'button',onclick:abrePedir},'Peça um produto'));
  lista.after(pe);
  function desenha(){
    const n=nFiltros(F),bd=fb.querySelector('i');bd.hidden=!n;bd.textContent=n;bx.hidden=!F.q;
    lista.textContent='';
    if(!PS.length){lista.append(h('div','vazio','Em breve, novidades por aqui.'));return}
    const r=filtra(PS,F);
    if(!r.length){lista.append(h('div','vazio','Nenhum produto encontrado.',h('div',null,h('button',{class:'bt sec',type:'button',onclick:()=>{Object.assign(F,F0());bi.value='';desenha()}},'Limpar busca e filtros'))));return}
    const g=h('div','grade');for(const p of r)g.append(card(p,recarrega));lista.append(g)}
  async function recarrega(){try{const ps=await get();if(ps){PS=agrupa(ps);desenha()}}catch(e){}}
  let buscou=false;bi.oninput=()=>{if(!buscou&&bi.value){buscou=true;rastro('busca')}F.q=bi.value;desenha()};bx.onclick=()=>{bi.value='';F.q='';desenha();bi.focus()};
  fb.onclick=()=>abreFiltros(PS,F,T=>{Object.assign(F,T);rastro('filtro',{extra:{marca:[...T.marcas].join(','),categoria:[...T.cats].join(','),ordem:T.ordem,fav:T.fav?1:0}});desenha()});
  window.__favMudou=()=>{if(F.fav)desenha()};
  lista.append(h('div','vazio','Carregando...'));
  try{await pronto();PS=await get();if(!PS)throw 0;PS=agrupa(PS);desenha()}catch(e){lista.textContent='';lista.append(h('div','vazio','Não foi possível carregar os produtos.'))}
  addEventListener('uf-expirou',recarrega);
  setInterval(()=>{if(lista.querySelector('.tag')&&!document.hidden)recarrega()},30000);
}

/* ---------- tela cheia com zoom ---------- */
function lightbox(imgs,i){
  rastro('foto',{produto_slug:SLUG_ATUAL});
  const prev=document.activeElement;
  const lb=h('div',{class:'lb',role:'dialog','aria-modal':'true','aria-label':'Foto ampliada'}),img=h('img',{src:imgs[i],alt:''});
  let s=1,x=0,y=0;const ps=new Map();let d0=0,s0=1,tap=0,tx=0,ty=0,mv=false;
  const ap=()=>{img.style.transform='translate('+x+'px,'+y+'px) scale('+s+')'};
  const lim=()=>{const mx=(s-1)*img.clientWidth/2,my=(s-1)*img.clientHeight/2;x=Math.max(-mx,Math.min(mx,x));y=Math.max(-my,Math.min(my,y))};
  const zoom=(ns,cx,cy)=>{ns=Math.max(1,Math.min(4,ns));const r=lb.getBoundingClientRect(),px=cx-r.left-r.width/2,py=cy-r.top-r.height/2;
    x=px-(px-x)*ns/s;y=py-(py-y)*ns/s;s=ns;if(s===1){x=0;y=0}lim();ap()};
  const dist=()=>{const [a,b]=[...ps.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
  lb.onpointerdown=e=>{lb.setPointerCapture(e.pointerId);ps.set(e.pointerId,{x:e.clientX,y:e.clientY});mv=false;if(ps.size===2){d0=dist();s0=s}};
  lb.onpointermove=e=>{const p=ps.get(e.pointerId);if(!p)return;
    if(ps.size===2){p.x=e.clientX;p.y=e.clientY;const [a,b]=[...ps.values()];zoom(s0*dist()/d0,(a.x+b.x)/2,(a.y+b.y)/2);mv=true}
    else if(s>1){x+=e.clientX-p.x;y+=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;lim();ap();mv=true}
    else if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>6)mv=true};
  lb.onpointerup=lb.onpointercancel=e=>{const had=ps.has(e.pointerId);ps.delete(e.pointerId);
    if(had&&!mv&&e.type==='pointerup'&&ps.size===0){const n=Date.now();
      if(n-tap<320&&Math.hypot(e.clientX-tx,e.clientY-ty)<30){zoom(s>1?1:2.5,e.clientX,e.clientY);tap=0}else{tap=n;tx=e.clientX;ty=e.clientY}}};
  lb.onwheel=e=>{e.preventDefault();zoom(s*(e.deltaY<0?1.15:1/1.15),e.clientX,e.clientY)};
  const kd=e=>{if(e.key==='Escape')fecha()};
  function fecha(){document.removeEventListener('keydown',kd);lb.remove();document.body.style.overflow='';prev&&prev.focus&&prev.focus()}
  lb.append(img,h('button',{class:'fechar',type:'button','aria-label':'Fechar',onclick:fecha},ico('x')));
  document.body.append(lb);document.body.style.overflow='hidden';document.addEventListener('keydown',kd);lb.querySelector('button').focus();
}

/* ---------- produto ---------- */
function partes(p){
  const ls=(p.descricao||'').split('\n').map(s=>s.trim()).filter(Boolean);
  const origem=ls.filter(l=>/^origem:/i.test(l)).map(l=>l.replace(/^origem:\s*/i,'')).join('\n');
  const desc=ls.filter(l=>!/^origem:/i.test(l)&&!/^retirada/i.test(l)).join('\n');
  return {origem,desc}}
function encomendar(p){
  rastro('encomendar_abriu',{produto_slug:p.slug});
  const f=h('form',{class:'f',novalidate:true}),m=h('div','msg',{role:'alert'});
  f.append(h('p',{style:'margin:0 0 14px;color:#424245;line-height:1.5'},'Não temos este produto agora. Deixe seu WhatsApp e avisamos se ele voltar. Não é uma promessa de recompra.'));
  const n=campo(f,'Nome','nome',80,i=>{i.autocomplete='name'}),t=campo(f,'WhatsApp com DDD','telefone',20,i=>{i.type='tel';i.inputMode='tel';i.autocomplete='tel';i.placeholder='(11) 99999-9999'});
  const [hp,hi]=honeypot(),c=h('input',{type:'checkbox',name:'aceite'});
  f.append(hp,h('label','aceite',c,'Entendo que é só um pedido de aviso, sem compromisso de compra, e que meu WhatsApp será usado apenas para avisar sobre este produto.'),m);
  const b=h('button',{class:'bt neutro bloco',type:'button'},'Enviar pedido de aviso');
  const fo=folha('Encomendar',f,[b]);b.onclick=()=>f.requestSubmit();
  f.onsubmit=async ev=>{ev.preventDefault();m.className='msg';
    if(n.value.trim().length<2)return m.textContent='Informe seu nome.';
    if(!telOk(t.value))return m.textContent='Informe um WhatsApp com DDD, ex.: (11) 99999-9999.';
    if(!c.checked)return m.textContent='Marque a caixa para continuar.';
    b.classList.add('carregando');
    try{
      const x=await fetch(ENC,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({slug:p.slug,nome:n.value.trim(),telefone:t.value,aceite:true,site:hi.value})});
      const j=await x.json().catch(()=>({}));
      if(j.ok){m.className='msg ok';m.textContent='Pedido de aviso registrado. Se o produto voltar, avisamos pelo WhatsApp.';b.hidden=true;return}
      m.textContent=j.erro==='limite'?'Muitos pedidos seguidos. Tente novamente mais tarde.':j.erro==='nome'?'Confira o nome.':j.erro==='telefone'?'Confira o WhatsApp.':'Não foi possível registrar. Tente novamente.'
    }catch(e){m.textContent='Não foi possível registrar. Tente novamente.'}
    b.classList.remove('carregando')};
}
async function produto(){
  chrome('produto');const R=$('r');iniciaCarrinho('produto');
  const sp=new URLSearchParams(location.search),slug=sp.get('p');let p,rel=null,poll=null,busca=false,abriuEnc=false,GRP=null,GV=null,cur=slug,ultSlug=null;
  const carregaG=async()=>{const ps=await get(),vs=(ps||[]).filter(x=>x.grp===GRP);if(!vs.length)return false;GV=vs;p=vs.find(x=>x.slug===cur)||vs.find(x=>x.disponivel>0)||vs[0];cur=p.slug;return true};
  const carrega=async()=>{if(!slug)return false;
    if(GRP)return carregaG();
    const g0=grupoDe(slug);if(g0){GRP=g0;return carregaG()}
    const ps=await get(slug);if(ps&&ps.length){p=ps[0];return true}
    const todos=await get();if(todos&&todos.some(x=>x.grp===slug)){GRP=slug;return carregaG()}
    return false};
  async function recarrega(){if(busca)return;busca=true;
    try{const a=JSON.stringify([p.disponivel,p.estoque,p.libera_em,GV&&GV.map(v=>v.disponivel)]);await carrega();if(JSON.stringify([p.disponivel,p.estoque,p.libera_em,GV&&GV.map(v=>v.disponivel)])!==a)desenha()}catch(e){}busca=false}
  function desenha(from){
    const sy=window.scrollY;
    clearInterval(rel);clearInterval(poll);R.className='';R.textContent='';
    document.title=p.nome+' | Finds USA';
    if(p.slug!==ultSlug){rastro(ultSlug==null?'produto':'cor',{produto_slug:p.slug,cor:GRP?p.slug.slice(GRP.length+GM.length):null});ultSlug=p.slug;SLUG_ATUAL=p.slug}
    const og=(k,v)=>{const e=document.querySelector('meta[property="'+k+'"]');if(e)e.setAttribute('content',v)};
    og('og:title',p.nome+' | Finds USA');og('og:url','https://findsusa.com.br/produto.html?p='+encodeURIComponent(p.slug));
    const tw=document.querySelector('meta[name="twitter:title"]');if(tw)tw.setAttribute('content',p.nome+' | Finds USA');
    const GM2=!!(GRP&&GV&&GV.length>1),idxAt=GM2?Math.max(0,GV.findIndex(v=>v.slug===p.slug)):0;
    /* familia de cores: um slide por cor (a 1a foto de cada), na ordem dos chips */
    const imgs=GM2?GV.map(v=>{const u=(v.imagens||[])[0];return u?qimg(v.slug,u):''}):(p.imagens||[]).map((u,k)=>k?u:qimg(p.slug,u)),ok=p.disponivel>0,esg=p.estoque<=0,vars=Array.isArray(p.variacoes)?p.variacoes:[];
    let vsel=null;
    /* galeria */
    const gal=h('div','gal'),tr=h('div','trilho',{tabindex:'0','aria-label':'Fotos do produto'});
    if(imgs.length)imgs.forEach((u,k)=>{const nm=GM2?GV[k].nome:p.nome+(imgs.length>1?' '+(k+1):'');
      tr.append(u?h('button',{class:'slide',type:'button','aria-label':'Ampliar foto: '+nm,onclick:()=>lightbox(imgs.filter(Boolean),imgs.slice(0,k).filter(Boolean).length)},h('img',{src:u,alt:nm})):h('div','slide vazia','Foto em breve'))});
    else tr.append(h('div','slide vazia','Foto em breve'));
    gal.append(tr,favBtn(GRP?Object.assign({},p,{slug:GRP}):p));
    if(imgs.length>1){
      const pt=h('div','pontos');imgs.forEach((_,k)=>pt.append(h('i',k?'':'on')));gal.append(pt);
      const mover=d=>tr.scrollBy({left:d*tr.clientWidth,behavior:'smooth'});
      gal.append(h('button',{class:'rb seta e',type:'button','aria-label':'Foto anterior',onclick:()=>mover(-1)},ico('chevl')),h('button',{class:'rb seta d',type:'button','aria-label':'Próxima foto',onclick:()=>mover(1)},ico('chevr')));
      let t=0,anim=false;
      const fim=()=>{const k=Math.max(0,Math.min(imgs.length-1,Math.round(tr.scrollLeft/tr.clientWidth)));
        if(!anim&&GM2&&k!==idxAt){const v=GV[k];cur=v.slug;p=v;history.replaceState(null,'','?p='+encodeURIComponent(v.slug));desenha(k);return}anim=false};
      tr.onscroll=()=>{const k=Math.round(tr.scrollLeft/tr.clientWidth);[...pt.children].forEach((e,j)=>e.className=j===k?'on':'');
        if(GM2){clearTimeout(t);t=setTimeout(fim,140)}};
      tr._anim=()=>{anim=true}}
    /* info */
    const d=h('div','pd'),preco=h('div','preco',brl(p.preco_centavos));
    d.append(h('h1',null,p.exib),preco);
    const est=h('div','est');d.append(est);
    const mx=()=>{const disp=vsel?vsel.disponivel:p.disponivel;return Math.max(0,Math.min(disp,2-minhaQtd(p)))};
    let q=1;
    const m=h('div','msg',{role:'alert'});
    const minus=h('button',{type:'button','aria-label':'Diminuir quantidade'},ico('minus')),plus=h('button',{type:'button','aria-label':'Aumentar quantidade'},ico('plus')),qs=h('span',{'aria-live':'polite'},'1');
    const qrow=h('div','qtd',h('span',null,'Quantidade'),h('div','step',minus,qs,plus));
    const syncs=[];const sync=()=>{q=Math.max(1,Math.min(q,Math.max(1,mx())));qs.textContent=q;minus.disabled=q<=1;plus.disabled=q>=mx();syncs.forEach(f=>f())};
    minus.onclick=()=>{q--;sync()};plus.onclick=()=>{q++;sync()};
    if(vars.length){const w=h('div','vars',h('h3',null,'Opção'));const cs=h('div','chips');
      for(const v of vars){const c=h('button',{class:'chip',type:'button','aria-pressed':false,disabled:!(v.disponivel>0)},v.nome);
        c.onclick=()=>{vsel=v;[...cs.children].forEach(x=>x.setAttribute('aria-pressed',x===c));if(v.preco_centavos!=null)preco.textContent=brl(v.preco_centavos);sync()};cs.append(c)}
      w.append(cs);d.append(w)}
    if(GRP&&GV.length>1){const w=h('div','vars',h('h3',null,'Cor')),cs=h('div','chips');
      for(const v of GV){const on=v.slug===p.slug,dis=!(v.disponivel>0)&&!meu(v)&&!on;
        const c=h('button',{class:'chip',type:'button','aria-pressed':on,'aria-label':'Cor '+v.cor,disabled:dis},v.cor+(v.estoque<=0?' \u00b7 esgotada':(v.disponivel<=0&&!meu(v)?' \u00b7 reservada':'')));
        c.setAttribute('aria-pressed',String(on));c.onclick=()=>{if(on)return;cur=v.slug;p=v;history.replaceState(null,'','?p='+encodeURIComponent(v.slug));desenha(idxAt)};cs.append(c)}
      w.append(cs);d.append(w)}
    /* status */
    const tag=tagIndisp(p),mq=minhaQtd(p);
    if(ok)est.textContent=p.disponivel===1?'Última unidade':p.disponivel<=3?'Últimas '+p.disponivel+' unidades':'Em estoque';
    else if(esg)est.textContent='Esgotado';
    else if(mq)est.textContent='Reservado para você na sacola';
    else est.textContent=tag;
    if(mq&&ok)est.textContent+=' · '+mq+(mq===1?' na sua sacola':' na sua sacola');
    if(!ok&&!esg&&liberaMs(p)!=null){
      est.classList.add('res2');const lim=new Date(p.libera_em).getTime();let ult=0;const rest=()=>lim-(Date.now()+VOFF);
      const pt=()=>{est.textContent='Reservado por outra pessoa. Pode voltar em até '+fmt(rest())};pt();
      rel=setInterval(()=>{pt();if(rest()<=0&&Date.now()-ult>4000){ult=Date.now();recarrega()}},1000);poll=setInterval(recarrega,25000)}
    if(ok&&mx()>0){d.append(qrow);sync()}
    /* secoes */
    const {origem,desc}=partes(p),dets=h('div','dets');
    const sec=(t,txt,open)=>dets.append(h('details',{class:'sec',open:!!open},h('summary',null,t,ico('chevd',20)),h('div','t',txt)));
    if(desc)sec('Descrição',desc,true);if(origem)sec('Origem',origem);sec('Retirada',RETIRADA);
    d.append(dets);
    /* acoes */
    const ac=h('div','barra');
    if(esg){const e=h('button',{class:'bt neutro bloco',type:'button',onclick:()=>encomendar(p)},'Encomendar');ac.append(e);
      if(sp.get('enc')&&!abriuEnc){abriuEnc=true;setTimeout(()=>encomendar(p),50)}}
    else if(!ok&&!meu(p)){ac.append(h('button',{class:'bt bloco',type:'button',disabled:true},'Reservado'),h('button',{class:'bt sec bloco',type:'button',disabled:true},'Adicionar à sacola'))}
    else if(mx()<=0){m.className='msg ok';m.textContent=mq>=2?'Você já tem o máximo de 2 unidades na sacola.':'Esta unidade já está na sua sacola.';
      ac.append(h('a',{class:'bt bloco go',href:'carrinho.html#dados'},...rot('Ir para o pagamento')),h('a',{class:'bt sec bloco',href:'carrinho.html'},'Ver sacola'))}
    else{
      const unit=()=>vsel&&vsel.preco_centavos!=null?vsel.preco_centavos:p.preco_centavos;
      const now=h('button',{class:'bt bloco go',type:'button'}),pintaNow=()=>{now.textContent='';now.append(...rot('Comprar',unit()*q))};pintaNow();syncs.push(pintaNow),add=h('button',{class:'bt sec bloco',type:'button'},'Adicionar à sacola');
      const extra=()=>vsel?{variacao_id:vsel.id}:null;
      const trava=on=>{now.disabled=add.disabled=on};
      async function reserva(){
        if(vars.length&&!vsel){m.className='msg';m.textContent='Escolha uma opção.';return false}
        m.textContent='';const j=await reservarN(p,q,extra());
        if(!j.ok){m.className='msg';m.textContent=msgErro(j.erro);if(j.feitos)await atualiza();await carrega();desenha();return false}return true}
      now.onclick=async()=>{trava(true);now.classList.add('carregando');if(await reserva())location.href='carrinho.html#dados';else{trava(false);now.classList.remove('carregando')}};
      add.onclick=async()=>{trava(true);add.classList.add('carregando');
        if(await reserva()){toast('Adicionado à sacola. Reservado por '+fmt(restante())+'.');await carrega();desenha();window.scrollTo({top:0,behavior:'smooth'})}
        else{trava(false);add.classList.remove('carregando')}};
      ac.append(now,add)}
    d.append(m,h('p','nota-tr','Sem troca ou devolução. ',h('a',{href:'termos.html'},'Veja os termos.')),h('div','espaco'),ac);
    if(!ac.parentNode)d.append(ac);
    R.append(h('div','prod',gal,d));
    if(GM2){tr.setAttribute('aria-label','Fotos por cor: deslize para trocar de cor');const W=tr.clientWidth;
      tr.scrollLeft=(from!=null?from:idxAt)*W;
      if(from!=null&&from!==idxAt&&tr._anim){tr._anim();requestAnimationFrame(()=>tr.scrollTo({left:idxAt*W,behavior:'smooth'}))}
      if(from!=null&&sy>0)window.scrollTo(0,sy)}
    document.body.classList.add('tem-barra');
  }
  try{await pronto();if(!await carrega()){R.className='vazio';R.textContent='Produto não encontrado.';return}
    desenha();addEventListener('uf-expirou',async()=>{await carrega();desenha()});
  }catch(e){R.className='vazio';R.textContent='Não foi possível carregar o produto.'}
}

/* ---------- sacola e dados ---------- */
const CAMPOS=['nome','email','telefone','cep','rua','numero','bairro','cidade','uf','complemento'];
const ROT={nome:'Nome completo',email:'E-mail',telefone:'WhatsApp com DDD',cep:'CEP',rua:'Rua',numero:'Número',bairro:'Bairro',cidade:'Cidade',uf:'UF',complemento:'Complemento (opcional)'};
const salvos=()=>{try{return JSON.parse(localStorage.getItem('uf_comprador')||'null')}catch(e){return null}};
function valida(d){
  const dig=s=>String(d[s]||'').replace(/\D/g,'');
  if((d.nome||'').trim().length<3)return 'nome';
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((d.email||'').trim()))return 'email';
  let t=dig('telefone');if(t.startsWith('55')&&t.length>=12)t=t.slice(2);
  if(!/^[1-9][1-9]9?\d{8}$/.test(t)||(t.length===11&&t[2]!=='9'))return 'telefone';
  if(dig('cep').length!==8)return 'cep';
  for(const k of ['rua','numero','bairro','cidade'])if(!(d[k]||'').trim())return k;
  if(!/^[A-Za-z]{2}$/.test((d.uf||'').trim()))return 'uf';
  return null}
const retiraBox=()=>h('div','retira',ico('pin',22),h('div',null,RETIRADA));
const resumoLinhas=()=>[h('div','lns',h('span',null,'Subtotal'),h('span',null,brl(ESTADO.total))),h('div','lns',h('span',null,'Retirada'),h('span',null,'Grátis')),h('div','lns tot',h('span',null,'Total'),h('span',null,brl(ESTADO.total)))];

async function sacola(){
  chrome('sacola');const R=$('r');iniciaCarrinho('sacola');document.body.classList.add('tem-barra');
  const sp=new URLSearchParams(location.search);
  if(sp.get('obrigado')){
    localStorage.removeItem('uf_carrinho');localStorage.removeItem('uf_exp');
    R.className='pg';R.textContent='';
    R.append(h('div','ok-tela',h('div','ci',ico('check',44)),h('h1',null,'Pagamento em confirmação'),h('p',null,'Obrigado! Assim que for aprovado, entraremos em contato pelo WhatsApp para combinar a retirada em Sorocaba.'),h('a',{class:'bt bloco',href:'./',style:'max-width:360px;margin:0 auto'},'Voltar à loja')));
    return}
  let rascunho=null;
  const etapa2=()=>location.hash==='#dados';
  window.__voltar=()=>{if(etapa2())location.hash='';else{if(document.referrer&&document.referrer.startsWith(location.origin)&&history.length>1)history.back();else location.href='./'}};
  function guarda(){const g=R.querySelector('form.f');if(g&&g.elements.nome){rascunho={};for(const k of CAMPOS)rascunho[k]=g.elements[k].value}}
  async function desenha(){
    guarda();await atualiza();R.className='pg';R.textContent='';
    if(!ESTADO.itens.length){R.append(h('div','vazio','Sua sacola está vazia.',h('div',null,h('a',{class:'bt',href:'./',style:'padding:0 28px'},'Ver produtos'))));return}
    const tempo=h('div','res','Reservado por ',h('b',{id:'uf-tempo'},fmt(restante())));
    const s1=h('div'),s2=h('div');R.append(tempo,s1,s2);
    /* etapa 1 */
    s1.append(h('h1',null,'Sua sacola'));
    for(const i of ESTADO.itens){
      const dk=ESTADO.itens.length;void dk;
      const mc=enriquece({nome:i.nome,slug:i.slug},0);
      const st=h('div','step'),mn=h('button',{type:'button','aria-label':'Diminuir quantidade',disabled:i.quantidade<=1},ico('minus')),pl=h('button',{type:'button','aria-label':'Aumentar quantidade',disabled:i.quantidade>=2},ico('plus'));
      st.append(mn,h('span',null,i.quantidade),pl);
      const rm=h('button',{class:'rb',type:'button','aria-label':'Remover '+i.nome},ico('trash'));
      const wrap=h('div',null);
      pl.onclick=async()=>{pl.disabled=mn.disabled=true;const j=await reservarN({id:i.produto_id,slug:i.slug},1);if(!j.ok)toast(msgErro(j.erro));await desenha()};
      mn.onclick=async()=>{pl.disabled=mn.disabled=rm.disabled=true;
        /* a funcao carrinho so remove a linha inteira: remove e reserva de novo (quantidade-1) */
        rastro('sacola_rem',{produto_slug:i.slug,extra:{qtd:1}});await cart('remover',i.produto_id);const j=await reservarN({id:i.produto_id,mudo:true},i.quantidade-1);
        if(!j.ok)toast('Não foi possível manter a unidade. Ela pode ter sido reservada por outra pessoa.');await desenha()};
      rm.onclick=async()=>{rm.disabled=true;rastro('sacola_rem',{produto_slug:i.slug,extra:{qtd:i.quantidade}});await cart('remover',i.produto_id);localStorage.removeItem('uf_exp');await desenha();toast('Produto removido da sacola.')};
      wrap.append(h('div','nome',mc.exib),h('div','preco',brl(i.preco_centavos)),h('div','lin',st,rm));
      s1.append(h('div','item',h('a',{href:'produto.html?p='+encodeURIComponent(i.slug)},foto(i.imagem,i.nome,i.slug)),wrap))}
    /* ilustrativo desativado (PDF): calcular entrega */
    const cp=h('input',{type:'text',placeholder:'Digite seu CEP',disabled:true,'aria-label':'CEP para calcular entrega'});
    s1.append(h('div','blk',h('h2',null,'Calcular entrega'),h('div','cep',cp,h('button',{class:'bt neutro',type:'button',disabled:true},'Calcular')),h('p','nota','Cálculo de entrega disponível a partir de 28/12.')),
      h('div','blk',h('h2',null,'Resumo do pedido'),...resumoLinhas().slice(0,2),h('div','lns tot',h('span',null,'Total'),h('span',null,brl(ESTADO.total))),retiraBox()));
    const fin=h('button',{class:'bt bloco go',type:'button',onclick:()=>{location.hash='dados'}},...rot('Finalizar compra'));
    s1.append(h('div','barra-fix',fin),h('div',{style:'text-align:center;margin-top:8px'},h('a',{class:'link',href:'./'},'Continuar comprando')),h('div','espaco m'));
    /* etapa 2 */
    s2.append(h('h1',null,'Dados e entrega'));
    const f=h('form',{class:'f',id:'fdados',novalidate:true}),m=h('div','msg',{role:'alert'});
    let dados=salvos();
    const pagar=h('button',{class:'bt bloco go',type:'submit',form:'fdados'},...rot('Pagar',ESTADO.total));
    const dadosBloco=h('div');f.append(dadosBloco);
    function form(v){dadosBloco.textContent='';
      for(const k of CAMPOS){
        const lb=h('label',null,ROT[k]),inp=h('input',{name:k,value:v[k]||'',autocomplete:{nome:'name',email:'email',telefone:'tel',cep:'postal-code',rua:'address-line1',cidade:'address-level2',uf:'address-level1'}[k]||'off'});
        if(k==='telefone'){inp.type='tel';inp.inputMode='tel';inp.placeholder='(11) 99999-9999'}
        if(k==='email')inp.type='email';
        if(k==='cep'){inp.inputMode='numeric';inp.maxLength=9;inp.placeholder='00000-000';inp.onblur=viacep}
        if(k==='uf')inp.maxLength=2;
        lb.append(inp);dadosBloco.append(lb);
        if(k==='telefone')dadosBloco.append(h('h2',{style:'font-size:20px;margin:24px 0 12px'},'Endereço'))}}
    function resumo(){dadosBloco.textContent='';
      const ed=h('button',{class:'link',type:'button'},'Editar'),es=h('button',{class:'link',type:'button'},'Esquecer meus dados');
      ed.onclick=()=>form(dados);es.onclick=()=>{localStorage.removeItem('uf_comprador');dados=null;rascunho=null;form({})};
      dadosBloco.append(h('div','dado',h('b',null,'Seus dados'),h('div',null,dados.nome+' · '+dados.telefone),h('div',null,dados.email),
        h('div',null,dados.rua+', '+dados.numero+(dados.complemento?' - '+dados.complemento:'')+' - '+dados.bairro),
        h('div',null,dados.cidade+'/'+dados.uf.toUpperCase()+' - CEP '+dados.cep),h('div',null,ed,es)))}
    async function viacep(){const cep=f.elements.cep.value.replace(/\D/g,'');if(cep.length!==8)return;
      try{const x=await fetch('https://viacep.com.br/ws/'+cep+'/json/'),j=await x.json();if(j.erro)return;
        if(j.logradouro)f.elements.rua.value=j.logradouro;if(j.bairro)f.elements.bairro.value=j.bairro;
        if(j.localidade)f.elements.cidade.value=j.localidade;if(j.uf)f.elements.uf.value=j.uf}catch(e){}}
    if(dados&&!valida(dados))resumo();else form(rascunho||dados||{});
    s2.append(f);
    s2.append(h('div','blk',h('h2',null,'Como quer receber?'),
      h('div','opc on',h('span','r'),'Retirada',h('em',null,'Grátis')),
      h('div','opc off',h('span','r'),'Entrega',h('em',null,'Em breve')),retiraBox(),h('p','nota','Horário a combinar.')));
    const rev=h('div','blk',h('h2',null,'Revise seu pedido'));
    for(const i of ESTADO.itens){const mc=enriquece({nome:i.nome,slug:i.slug},0);
      rev.append(h('div','item mini',foto(i.imagem,i.nome,i.slug),h('div',null,h('div','nome',mc.exib),h('div','marca',i.quantidade+(i.quantidade===1?' unidade':' unidades')),h('div','preco',brl(i.preco_centavos*i.quantidade)))))}
    rev.append(...resumoLinhas());
    const ace=h('input',{type:'checkbox',id:'aceite'}),aceL=h('label',{class:'aceite',for:'aceite'},ace,h('span',null,'Li e concordo com os ',h('a',{href:'termos.html',target:'_blank',rel:'noopener'},'termos de compra'),'.'));
    pagar.disabled=true;ace.onchange=()=>{pagar.disabled=!ace.checked;if(ace.checked&&m.textContent==='Marque a caixa para continuar.')m.textContent=''};
    s2.append(rev,aceL,h('div','pgto',ico('check',20),h('div',null,'Pix ou cartão, na página segura da InfinitePay.')),m,
      h('div','barra-fix',pagar),h('div',{style:'text-align:center;margin-top:8px'},h('button',{class:'link',type:'button',onclick:()=>{location.hash=''}},'Voltar à sacola')),h('div','espaco m'));
    f.onsubmit=async ev=>{ev.preventDefault();m.textContent='';
      if(!ace.checked){m.textContent='Marque a caixa para continuar.';return}
      let d=dados;if(f.elements.nome){d={};for(const k of CAMPOS)d[k]=f.elements[k].value.trim()}
      const err=valida(d);if(err){m.textContent='Confira o campo: '+ROT[err].replace(' (opcional)','')+'.';const el=f.elements[err];if(el)el.focus();return}
      localStorage.setItem('uf_comprador',JSON.stringify(d));dados=d;
      rastro('pagar',{extra:{n:qtdTotal(),total:ESTADO.total}});
      pagar.classList.add('carregando');pagar.disabled=true;
      try{const x=await fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({carrinho_id:carrinhoId(),comprador:d,aceite_termos:true,redirect_url:location.origin+location.pathname.replace(/[^/]*$/,'')+'carrinho.html?obrigado=1'})});
        const j=await x.json();
        if(!j.url){if(j.erro==='carrinho_vazio'){desenha();return}
          if(j.erro==='termos'){m.textContent='Marque a caixa dos termos para continuar.';pagar.classList.remove('carregando');pagar.disabled=!ace.checked;return}
          if(j.erro==='indisponivel'){m.textContent='Um item acabou de esgotar. Remova-o para continuar.';pagar.classList.remove('carregando');pagar.disabled=false;return}throw 0}
        location.href=j.url;
      }catch(e){m.textContent='Não foi possível iniciar o pagamento. Tente novamente.';pagar.classList.remove('carregando');pagar.disabled=false}};
    function mostra(){guarda();const e2=etapa2();s1.hidden=e2;s2.hidden=!e2;scrollTo(0,0)}
    window.onhashchange=mostra;s1.hidden=etapa2();s2.hidden=!etapa2();
  }
  await desenha();addEventListener('uf-expirou',desenha);
}

function termos(){
  chrome('termos');const R=$('r');R.className='pg';R.textContent='';
  R.append(h('h1',null,'Termos de compra'),h('ul','termos',...['Os produtos são trazidos dos Estados Unidos, em poucas unidades.','Não fazemos troca nem devolução.','Confira o produto na hora da retirada em Sorocaba.','O pagamento é processado pela InfinitePay.','Retirada a partir de 28/12.'].map(t=>h('li',null,ico('check',20),h('span',null,t)))),
    h('h2',{id:'privacidade',class:'priv-t'},'Privacidade'),
    h('div','priv-c',...['Registramos, sem identificar você, as páginas e os produtos que abre, as cores que toca, o que coloca e tira da sacola, de onde você chegou (por exemplo, um link do Instagram) e o tipo de aparelho (celular, sistema e navegador).','Não registramos o que você digita (nome, WhatsApp, CEP, busca) nem o seu endereço de IP.','Usamos isso só para entender o que interessa e melhorar a loja.','Os dados ficam no nosso servidor, só a equipe vê e eles são apagados após 90 dias.','Nome, WhatsApp e endereço só são guardados quando você faz um pedido ou uma encomenda, para atender esse pedido.'].map(t=>h('p',null,t))));
  if(location.hash==='#privacidade'){const e=$('privacidade');e&&e.scrollIntoView()}}
