/* Admin: encomendas, solicitações e pedidos pagos. Chave publica (anon/publishable) do projeto: NUNCA colocar service_role aqui. */
const SB_URL='https://zjblxxwpfgrpjtpduyvm.supabase.co';
const SB_KEY='sb_publishable_oIfF11P8UIUcaMPRNNITdA_rY1XompC'; // sb_publishable_... (Supabase > Settings > API Keys)
const R=document.getElementById('r');
const VOLTA=location.origin+location.pathname.replace(/[^/]*$/,'')+'admin.html'; // mesmo endereço onde o admin está (github.io/usa-finds/ ou findsusa.com.br/)
const URL_ERRO=/[#&?](error|error_description)=/.test(location.hash+location.search);
function limpaUrl(){if(location.hash||location.search)history.replaceState(null,'',location.pathname)}
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
const sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'implicit'}});

function limpa(){R.className='';R.textContent=''}
function login(){
  limpa();R.appendChild(el('h1',null,'Entrar'));
  const f=el('form');f.noValidate=true;
  const l=el('label',null,'E-mail'),i=el('input');i.type='email';i.autocomplete='email';l.appendChild(i);
  const b=el('button',null,'Enviar link de acesso');b.type='submit';const m=el('div');m.id='m';
  f.append(l,b,m);R.appendChild(f);
  f.onsubmit=async ev=>{
    ev.preventDefault();m.textContent='';const email=i.value.trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){m.textContent='Confira o e-mail.';return}
    b.disabled=true;
    const {error}=await sb.auth.signInWithOtp({email,options:{shouldCreateUser:false,emailRedirectTo:VOLTA}});
    b.disabled=false;
    if(error){m.textContent='Não foi possível enviar o código.';return}
    codigo(email);
  };
}
function codigo(email){
  limpa();R.appendChild(el('h1',null,'Verifique seu e-mail'));
  R.appendChild(el('p',null,'Enviamos um link para seu e-mail. Abra o link neste aparelho para entrar.'));
  R.appendChild(el('p',null,'Se o e-mail trouxer um código, digite abaixo.'));
  const f=el('form');f.noValidate=true;
  const l=el('label',null,'Código'),i=el('input');i.inputMode='numeric';i.autocomplete='one-time-code';i.maxLength=8;l.appendChild(i);
  const b=el('button',null,'Entrar');b.type='submit';const m=el('div');m.id='m';
  f.append(l,b,m);R.appendChild(f);
  f.onsubmit=async ev=>{
    ev.preventDefault();m.textContent='';b.disabled=true;
    const {error}=await sb.auth.verifyOtp({email,token:i.value.trim(),type:'email'});
    b.disabled=false;
    if(error){m.textContent='Código inválido ou expirado.';return}
    lista();
  };
}
async function sair(){await sb.auth.signOut();login()}
async function lista(){
  const {data:ses}=await sb.auth.getSession();
  const erroLink=URL_ERRO;limpaUrl();
  if(!ses.session){login();if(erroLink){const m=document.getElementById('m');if(m)m.textContent='Link inválido ou expirado. Peça um novo.'}return}
  limpa();
  const {data:adm}=await sb.rpc('eh_admin');
  if(adm!==true){
    R.appendChild(el('div','msg','Sem acesso.'));
    const b=el('button',null,'Sair');b.onclick=sair;R.appendChild(b);return;
  }
  const top=el('div','top'),tabs=el('div','tabs');
  const out=el('button','sec','Sair');out.onclick=sair;top.append(tabs,out);R.appendChild(top);
  const w=el('div','wrap');R.appendChild(w);
  const abas=[['Encomendas',encomendas],['Solicitações',solicitacoes],['Pedidos pagos',pedidosPagos]];
  const bs=abas.map(([n,f])=>{const b=el('button','tab',n);b.type='button';b.onclick=()=>abre(b,f);tabs.appendChild(b);return b});
  function abre(b,f){bs.forEach(x=>x.classList.toggle('on',x===b));w.textContent='';f(w)}
  abre(bs[0],encomendas);
}
const fmt=d=>new Date(d).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
const brl=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
function zap(tel){const a=el('a',null,tel);a.href='https://wa.me/'+tel.replace(/\D/g,'');a.target='_blank';a.rel='noopener noreferrer';return a}
function tabela(cols){const t=el('table'),h=el('tr');cols.forEach(x=>h.appendChild(el('th',null,x)));t.appendChild(h);return t}
function filtro(w,rotulo,desenha,marcado){
  const lb=el('label','filtro'),cb=el('input');cb.type='checkbox';cb.checked=marcado;
  lb.append(cb,rotulo);w.appendChild(lb);const c=el('div');w.appendChild(c);
  cb.onchange=()=>desenha(c,cb.checked);desenha(c,cb.checked);
}
async function encomendas(w){
  w.appendChild(el('h1',null,'Encomendas'));
  const {data,error}=await sb.rpc('listar_encomendas');
  if(error){w.appendChild(el('div','msg','Não foi possível carregar.'));return}
  filtro(w,'Só não avisados',(c,so)=>{
    c.textContent='';
    const rows=data.filter(r=>!so||!r.avisado);
    if(!rows.length){c.appendChild(el('div','msg','Nenhuma encomenda.'));return}
    const t=tabela(['Produto','Nome','WhatsApp','Data','Avisado']);
    for(const r of rows){
      const tr=el('tr',r.avisado?'off':''),td=el('td');td.appendChild(zap(r.telefone));
      const k=el('input');k.type='checkbox';k.checked=r.avisado;k.style.cssText='width:auto;margin:0';
      k.onchange=async()=>{
        k.disabled=true;const v=k.checked;
        const {error}=await sb.from('encomendas').update({avisado:v,avisado_em:v?new Date().toISOString():null}).eq('id',r.id);
        k.disabled=false;
        if(error){k.checked=!v;alert('Não foi possível salvar.');return}
        r.avisado=v;r.avisado_em=v?new Date().toISOString():null;w.querySelector('.filtro input').onchange();
      };
      const ca=el('td');ca.appendChild(k);if(r.avisado_em)ca.append(' '+fmt(r.avisado_em));
      tr.append(el('td',null,r.produto),el('td',null,r.nome),td,el('td',null,fmt(r.criado_em)),ca);t.appendChild(tr);
    }
    c.appendChild(t);
  },true);
}
function linkSeguro(u){try{const x=new URL(u);return x.protocol==='http:'||x.protocol==='https:'?x.href:null}catch(e){return null}}
async function solicitacoes(w){
  w.appendChild(el('h1',null,'Solicitações'));
  const {data,error}=await sb.rpc('listar_solicitacoes');
  if(error){w.appendChild(el('div','msg','Não foi possível carregar.'));return}
  if(!data.length){w.appendChild(el('div','msg','Nenhuma solicitação.'));return}
  const t=tabela(['Data','Produto','Link','Nome','WhatsApp','Status','Observação']);
  for(const r of data){
    const tr=el('tr'),lk=el('td'),h=r.link&&linkSeguro(r.link);
    if(h){const a=el('a',null,'abrir');a.href=h;a.target='_blank';a.rel='noopener noreferrer';lk.appendChild(a)}
    const sel=el('select');[['nova','Nova'],['cotada','Cotada'],['respondida','Respondida'],['recusada','Recusada']].forEach(([v,n])=>{const o=el('option',null,n);o.value=v;sel.appendChild(o)});sel.value=r.status;
    const ob=el('textarea');ob.maxLength=500;ob.rows=2;ob.value=r.observacao||'';ob.placeholder='Ex.: valor cotado';
    const sv=el('button','mini','Salvar');sv.type='button';const ms=el('span','sv');
    sv.onclick=async()=>{
      sv.disabled=true;ms.textContent='';
      const {error}=await sb.rpc('atualizar_solicitacao',{p_id:r.id,p_status:sel.value,p_obs:ob.value});
      sv.disabled=false;ms.textContent=error?'Erro ao salvar':'Salvo';
    };
    const tdS=el('td');tdS.appendChild(sel);const tdO=el('td');tdO.append(ob,sv,ms);
    const tdP=el('td');tdP.append(el('b',null,r.marca),' '+r.produto);const tdZ=el('td');tdZ.appendChild(zap(r.telefone));
    tr.append(el('td',null,fmt(r.criado_em)),tdP,lk,el('td',null,r.nome),tdZ,tdS,tdO);t.appendChild(tr);
  }
  w.appendChild(t);
}
async function pedidosPagos(w){
  w.appendChild(el('h1',null,'Pedidos pagos'));
  const {data,error}=await sb.rpc('listar_pedidos_pagos');
  if(error){w.appendChild(el('div','msg','Não foi possível carregar.'));return}
  filtro(w,'Só não retirados',(c,so)=>{
    c.textContent='';
    const rows=data.filter(r=>!so||!r.retirado_em);
    if(!rows.length){c.appendChild(el('div','msg','Nenhum pedido.'));return}
    const t=tabela(['Data','Nome','WhatsApp','Itens','Total','Status','Retirada']);
    for(const r of rows){
      const tr=el('tr',r.retirado_em?'off':''),tdZ=el('td');if(r.telefone)tdZ.appendChild(zap(r.telefone));
      const st=el('td',null,r.status==='pago'?'Pago':'Pago sem estoque — estornar pelo app InfinitePay');
      const b=el('button','mini',r.retirado_em?'Desfazer':'Retirado');b.type='button';
      b.onclick=async()=>{
        b.disabled=true;const v=!r.retirado_em;
        const {error}=await sb.rpc('marcar_retirado',{p_pedido:r.id,p_retirado:v});
        b.disabled=false;
        if(error){alert('Não foi possível salvar.');return}
        r.retirado_em=v?new Date().toISOString():null;
        const f=w.querySelector('.filtro input');f.onchange();
      };
      const tdR=el('td');tdR.appendChild(b);if(r.retirado_em)tdR.append(' '+fmt(r.retirado_em));
      tr.append(el('td',null,r.pago_em?fmt(r.pago_em):''),el('td',null,r.nome||''),tdZ,el('td',null,r.itens||''),el('td',null,brl(r.total_centavos)),st,tdR);t.appendChild(tr);
    }
    c.appendChild(t);
  },true);
}
lista();
