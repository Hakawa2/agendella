# US1 · Abrir a semana pelo celular

## Supabase remoto de desenvolvimento

Executar supabase/seed.sql em uma agenda vazia de homologação com titular vinculada e regras iniciais. A transação usa o papel authenticated, simula o UID vinculado e termina em rollback. A e B são procedimentos fictícios da mesma instalação. A validação entre duas instalações pertence à US6.

| Verificação em turno 09h–12h, grade de 15 minutos | Resultado observado |
|---|---|
| A com 30 min e B com 90 min | 11 e 7 inícios. Um dia distinto no resumo mensal |
| Bloqueio entre 10h e 11h | 6 e 0 inícios |
| Remover bloqueio, adicionar 15 min após A | 10 inícios. Último às 11h15 |
| Exceção sem turnos | 0 inícios |

Em transação adicional, uma reserva confirmada das 09h às 09h30 impediu o fechamento do dia. A agenda preservou nove inícios livres para A. Uma consulta de 32 dias e leitura administrativa por outro UID foram rejeitadas. Conferência posterior encontrou zero serviços, publicações e chaves de requisição de teste. Todas as tabelas privadas têm RLS. O papel anônimo pode consultar a oferta e não pode executar save_service.

## Interface

Node 22, lint, typecheck e build passaram. Em Chromium a 360 × 740 com respostas de autenticação e RPC simuladas, foi possível criar período, turno, bloqueio, abrir regras, salvar serviço a R$ 149,90 (14990 centavos) e exibir a prévia em horário de São Paulo. Largura do documento de 360 px.

## Validação complementar com a titular

Após a ativação da T009, repetir o fluxo com sessão real em /admin. Conferir se recarregar preserva os dados, se o aviso de conflito mantém o formulário preenchido e se a prévia reflete apenas dados salvos. A verificação de integração completa no celular físico ainda está pendente.
