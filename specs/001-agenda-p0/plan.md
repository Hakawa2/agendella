# Implementation Plan: Agendella P0

**Branch** `001-plan-agenda-p0` · **Date** 2026-12-24 · **Spec** [PRD](spec.md)

## Summary

Entregar uma agenda que a profissional opera pelo celular e que alimenta a página pública e os Stories. Cada cliente recebe uma instalação independente do mesmo produto, com dados e contas próprios. A receita vem da implantação. A operação diária continua após o fim do suporte.

## Technical Context

| Dimensão | Decisão |
|---|---|
| Linguagem e ambiente | TypeScript 5 em modo estrito, Node 22.12+ da linha 22 para ferramentas, npm com lockfile. Função em TypeScript no runtime do Supabase. |
| Interface | React 19, Vite, Tailwind CSS 4, shadcn/ui, React Router, TanStack Query, React Hook Form e Zod. Fixar versões compatíveis no bootstrap. Estado local para formulários e filtros. |
| Persistência | Supabase hospedado para desenvolvimento, validação e produção em projetos separados por finalidade. PostgreSQL, Auth, Storage privado e uma Edge Function. Consultas de agenda e mutações críticas no banco. |
| Distribuição | SPA estática em Cloudflare Pages por titular, com fallback de rotas, configuração pública por instalação e Supabase separado. |
| Plataforma | Safari no iOS, Chrome no Android e navegadores desktop atuais. Base de 360 px, teclado, toque, pt-BR e BRL. |
| Escala | Uma titular e uma agenda por instalação. Leituras por mês e exportações de até sete dias. Sem dependência de worker permanente. |
| Desempenho proposto | Na página pública buscar LCP até 2,5 s e CLS até 0,1 na mediana de três medições móveis com cache frio. Registrar aparelho e rede. Aferir no piloto. |
| Verificação | Lint, tipos, build e aceite manual com dados sintéticos. Sem suítes unitárias ou E2E na P0. |
| Restrições | Sem mensalidade obrigatória, segredos no cliente, automação de mensagens ou infraestrutura compartilhada entre clientes. Segunda instalação em até quatro horas ativas como meta a medir. |

## Constitution Check

Revisão da [Constituição v1.0.0](../../.specify/memory/constitution.md). A avaliação cobre o desenho. Os resultados operacionais dependem da implementação.

| Princípio | Antes da pesquisa | Após o desenho |
|---|---|---|
| I | Exigir versão única e isolamento | Atendido por configuração externa, projetos distintos e validação A/B. |
| II | Preservar acesso ao encerrar suporte | Atendido por contas da titular, recuperação por e-mail e aceite sem implantador. |
| III | Impedir conflito independentemente do canal | Atendido por oferta central, exclusão de intervalos, idempotência e troca atômica. |
| IV | Restringir acessos e divulgação | Atendido por autorização no servidor, RLS, links revogáveis e mídia privada. Controle básico limitado à validação de operações. Risco residual de pedidos falsos registrado no PRD. |
| V | Priorizar celular e identidade configurável | Atendido por tokens, acessibilidade, carregamento separado e alternativas para mídia e compartilhamento. |

## Project Structure

### Documentation (this feature)

- [Pesquisa e decisões](research.md) — alternativas e limites operacionais.
- [Modelo de dados](data-model.md) — entidades, ocupações e transações.
- [Contratos](contracts/api.md) — rotas, operações, erros e integrações.
- [Guia de validação](quickstart.md) — preparação, aceite, publicação e recuperação.

### Source Code (repository root)

| Caminho futuro | Responsabilidade |
|---|---|
| src/app/ | Carregar configuração pública validada, provedores, rotas e limites de erro. Falhar de forma explícita se faltar configuração. |
| src/public/ | Hero, serviços, galeria, aviso mensal, reserva e link de gestão sem dependências do painel. |
| src/admin/ | Rotas sob demanda, navegação móvel, dashboard e edição. |
| src/features/ | Módulos de agenda, reservas, serviços, marca, mídia e Stories. Cada módulo reúne acesso a dados, esquemas, hooks e interface. |
| src/components/ui/ e src/styles/ | Componentes shadcn e tokens semânticos. Aceitar valores de marca validados e fontes permitidas, sem HTML ou CSS arbitrários. |
| src/lib/ | Cliente Supabase, datas, imagens e adaptadores de compartilhamento. Cache privado separado por sessão e instalação. |
| supabase/migrations/ e supabase/functions/agenda/ | Esquema, políticas, procedimentos transacionais e fronteira HTTP pública. |
| supabase/seed.sql | Dados sintéticos somente em homologação remota. |

### Sequência de implementação e rastreabilidade

| Ordem | Entrega verificável | Requisitos |
|---|---|---|
| 1 | Duas instalações da mesma versão, login da titular, entrada negada a terceiro, marca e navegação móvel | FR-001, FR-002, FR-013, FR-014, FR-016 |
| 2 | Catálogo, turnos, exceções, prévia, exclusão de conflitos e vencimentos | FR-003, FR-004, FR-005, FR-017 |
| 3 | Página e agenda pública, reserva concorrente, painel diário e as duas mensagens manuais | FR-006, FR-007, FR-008, FR-009, FR-010, FR-015, FR-022 |
| 4 | Link privado, cancelamento, proposta e decisão de troca | FR-018, FR-019, FR-020, FR-021 |
| 5 | Publicação de fotos autorizadas, comparador e geração de Stories da oferta atual | FR-011, FR-012 |
| 6 | Executar o guia em A/B, remover dados de demonstração e medir o piloto | SC-001 a SC-007 |

O primeiro percurso completo a demonstrar é abrir a semana, receber um pedido em outro celular e confirmar por WhatsApp. As etapas 4 e 5 continuam obrigatórias para o aceite da P0.

## Complexity Tracking

Nenhuma exceção constitucional proposta. A serialização de escritas por agenda e uma função de borda reduzem dependências operacionais. Revisar esses limites antes de incluir equipes. Os preços e prazos de suporte permanecem na proposta comercial.
