-- PROPOSTA (nao aplicada). Variacoes de produto (cor, tamanho, tom, sabor...).
-- Aditiva: so cria tabelas novas e vazias. Nao altera produtos, reservas, pedidos nem as Edge Functions atuais.
-- Confirmar antes de aplicar: o nome real da tabela de produtos (aqui: public.produtos, PK uuid "id").

create table if not exists public.produto_variacoes (
  id              uuid primary key default gen_random_uuid(),
  produto_id      uuid not null references public.produtos(id) on delete cascade,
  nome            text not null check (char_length(nome) between 1 and 80),   -- ex.: "Rosa", "Tom 02", "500 ml"
  sku             text,
  preco_centavos  integer check (preco_centavos is null or preco_centavos >= 0), -- null = usa o preco do produto
  estoque         integer not null default 0 check (estoque >= 0),
  imagens         text[]  not null default '{}',                              -- vazio = usa as fotos do produto
  ordem           integer not null default 0,
  ativo           boolean not null default true,
  criado_em       timestamptz not null default now(),
  unique (produto_id, nome)
);
create index if not exists produto_variacoes_produto_idx on public.produto_variacoes (produto_id, ordem);

alter table public.produto_variacoes enable row level security;
-- Sem policies de proposito: leitura/escrita so pelas Edge Functions (service role), como nas demais tabelas.

-- Passos seguintes (fora desta migration, em outra rodada):
--  1) checkout GET: devolver "variacoes": [{id, nome, preco_centavos, disponivel, imagens}] por produto
--     (disponivel = estoque da variacao - reservas ativas da variacao). Produto sem linhas: campo ausente/[] e a UI nao mostra nada.
--  2) carrinho "reservar": aceitar "variacao_id" opcional (a UI da previa ja envia esse campo quando houver variacoes)
--     e guardar em coluna nova nullable na tabela de itens/reservas (alter table ... add column variacao_id uuid null references produto_variacoes(id)).
--  3) checkout POST / pedido: gravar variacao_id e nome da variacao no item do pedido.
--  4) admin: CRUD de variacoes.
-- Opcional, tambem aditivo: colunas "marca text" e "categoria text" em produtos (a previa hoje deriva isso do nome/slug no JS)
-- e "criado_em" para ordenar por novidades.
