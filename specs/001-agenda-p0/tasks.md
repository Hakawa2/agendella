# Agendella | Tarefas da P0

[PRD](spec.md) · [Plano](plan.md) · [Modelo](data-model.md) · [Contratos](contracts/api.md) · [Decisões](research.md) · [Roteiro manual](quickstart.md)

Todas as histórias são P0. A numeração US segue o PRD. A ordem abaixo segue dependências. [P] indica trabalho paralelo após os pré-requisitos da fase. Os caminhos partem da raiz e identificam os arquivos a criar ou atualizar. Usar dados sintéticos e registrar evidências sem contatos, segredos ou fotos reais. Marcar cada item somente após verificar seu resultado.

## Fase 1 — Preparação

- [x] T001 Inicializar Vite, React 19 e TypeScript estrito com Node 22.12+ da linha 22 em `package.json`, `tsconfig.json`, `vite.config.ts` e `package-lock.json`. Instalar as dependências do plano e configurar dev, lint, typecheck, build e preview.
- [x] T002 [P] Configurar ESLint e regras de hooks em `eslint.config.js`. Confirmar lint e tipos no projeto vazio.
- [x] T003 [P] Inicializar Tailwind 4 e shadcn em `components.json` e `src/styles/globals.css` com tokens semânticos, foco visível e contraste de fallback.
- [x] T004 [P] Usar Supabase remoto via MCP conforme `supabase/README.md`, separar credenciais em `.env.example` e validar o projeto autorizado.

## Fase 2 — Fundação compartilhada

- [x] T005 Carregar e validar configuração pública por instalação em `src/app/config.ts` e `public/installation.json`. Interromper com mensagem útil se faltar URL ou chave publicável. FR-014.
- [x] T006 Criar cliente e cache segregado por instalação e sessão em `src/lib/supabase.ts` e `src/app/providers.tsx`. Limpar dados privados ao sair.
- [x] T007 [P] Definir schema privado, owner, calendar, brand, grants mínimos e políticas RLS em `supabase/migrations/20261227110643_base.sql`. Proteger vínculo único da titular e negar acesso padrão. FR-001.
- [x] T008 [P] Criar layouts e rotas lazy em `src/app/router.tsx` e `src/admin/Shell.tsx` com estados de carregamento, falha recuperável e navegação a 360 px. FR-013.
- [x] T009 Integrar entrada por e-mail e senha, retorno autorizado, guarda por UID e logout em `src/features/auth/Session.tsx`. Documentar provisionamento verificado e recuperação em `docs/owner.md`. Confirmar que outra conta autenticada não acessa o painel. FR-001, FR-016.
- [x] T010 Modelar appointments, changes, blocks, occupancy, requests e events em `supabase/migrations/20261227110646_occupancy.sql`. Garantir origem exclusiva, intervalo semiaberto finito, exclusão GiST e uma troca pendente por reserva. Adicionar FK do serviço na próxima migração de catálogo.
- [x] T011 Implementar trava por calendário, hora após lock, expiração efetiva, chave idempotente, versões e eventos em `supabase/migrations/20261227110653_transactions.sql`. Revogar execução pública e fixar search_path.
- [x] T012 [P] Criar roteador da função e tratamento HTTP em `supabase/functions/agenda/index.ts` e `supabase/functions/agenda/errors.ts`. Separar ações públicas de ações com JWT verificado, limitar origens e payloads, omitir segredos dos logs e definir no-store.
- [x] T013 [P] Centralizar datas locais, offsets e moeda em `src/lib/format.ts`. Conferir passagem de meia-noite e ausência de preço.

**Saída** A titular entra e sai, a segunda conta é recusada e as migrações estão registradas no projeto remoto.

## Fase 3 — US1 · Abrir a semana pelo celular

**Aceite independente** Com uma titular sem agenda, publicar um turno, bloquear uma hora e comparar a prévia de dois serviços.

- [x] T014 [US1] Criar serviços, publicação, turnos, exceções e FK de serviço em `supabase/migrations/20261227115145_catalog.sql`. Validar duração, preço, pausa, ordem e desativação sem perda do histórico. FR-003.
- [x] T015 [US1] Implementar save_service e save_schedule em `supabase/migrations/20261227115248_schedule.sql`. Substituir rotina por exceção diária, rejeitar conflitos com reservas e validar grade, fuso, antecedências, limiar e TTL opcional. FR-004, FR-017, FR-019.
- [x] T016 [US1] Implementar availability e month_summary em `supabase/migrations/20261227115254_availability.sql`. Calcular oferta por turno, duração e pausa, ignorar vencidos, limitar consulta a 31 dias e agregar datas distintas. Retornar apenas oferta pública. FR-005, FR-007.
- [x] T017 [US1] Criar fixtures de homologação remota A/B sem dados pessoais em `supabase/seed.sql` e gerar `src/lib/database.types.ts` via MCP. Regenerar após novas migrações.
- [x] T018 [P] [US1] Construir formulário de catálogo em `src/features/services/Editor.tsx` com RHF e Zod, visibilidade do preço, ordem e imagem opcional por referência. FR-003.
- [x] T019 [P] [US1] Implementar turnos, pausas, exceções, bloqueios e publicação em `src/features/availability/Editor.tsx`. Exibir conflitos antes de descartar alterações. FR-004.
- [x] T020 [P] [US1] Implementar configurações de prazos em `src/features/availability/Rules.tsx` com opções 6, 12, 24, 48 horas ou até o início, separadas das antecedências. FR-017, FR-019.
- [x] T021 [US1] Integrar editores e prévia por serviço em `src/admin/Schedule.tsx`. Registrar em `docs/qa/us1.md` o cenário 09h–12h com serviços de 30 e 90 min, pausa e bloqueio isolado. FR-005.

## Fase 4 — US2 · Conhecer a profissional e solicitar horário

**Aceite independente** Com oferta publicada, concluir um pedido em janela anônima. O segundo aparelho em conflito mantém os dados e recebe alternativas.

- [x] T022 [US2] Implementar public_site e projeções permitidas em `supabase/migrations/20261227123703_site.sql`. Expor apenas serviços ativos, preços autorizados e dados comerciais. FR-006, FR-015.
- [x] T023 [US2] Criar operação book em `supabase/migrations/20261227123709_booking.sql`. Revalidar oferta sob trava, congelar serviço, preço e prazos, persistir ocupação, evento e recibo únicos. FR-008, FR-017.
- [x] T024 [US2] Expor book em `supabase/functions/agenda/book.ts` e conectar ao roteador. Validar payload, normalizar WhatsApp, reaplicar chave em timeout e distinguir conflito, prazo e indisponibilidade. FR-008.
- [x] T025 [P] [US2] Montar `src/public/Landing.tsx` com CTA, retrato, serviços, espaço condicional da galeria e agenda. Aplicar título, descrição, cidade, contato e noindex em rotas privadas em `src/app/Metadata.tsx`. FR-006, FR-015.
- [x] T026 [P] [US2] Implementar `src/public/AvailabilityBanner.tsx` com filtro, limiar, próximo mês e distinção entre lotação, falha e agenda fechada. Atualizar no foco e após mudanças. FR-007.
- [x] T027 [P] [US2] Implementar `src/features/booking/Picker.tsx` com link direto por serviço, seleção de data e hora, limpeza de seleção inválida e alternativas após conflito. FR-005, FR-006.
- [x] T028 [US2] Integrar formulário acessível, finalidade dos dados, validade e resumo em `src/features/booking/Request.tsx`. Preservar preenchimento em falha e chave por intenção. FR-008, FR-017.
- [x] T029 [US2] Separar abertura do WhatsApp e persistência em `src/lib/whatsapp.ts` e `src/features/booking/Receipt.tsx`. Oferecer aviso opcional e cópia sem link privado. Verificar em `docs/qa/us2.md` toque repetido, desistência e disputa sem duplicidade. FR-022.

## Fase 5 — US3 · Operar o dia e confirmar

**Aceite independente** Partir de pedido pendente e vaga livre. Confirmar, fechar a conversa e registrar um encaixe sem perder a confirmação.

- [x] T030 [US3] Implementar dashboard em `supabase/migrations/20261227161048_dashboard.sql` com guarda de titular, ordem de chegada, estados efetivos, dia e próximo confirmado. FR-009.
- [x] T031 [US3] Implementar appointment_action em `supabase/migrations/20261227161058_actions.sql` com criação manual, confirmação, recusa, cancelamento, alteração atômica, conclusão e ausência. Rejeitar transição inválida ou vencida. FR-009.
- [x] T032 [P] [US3] Criar `src/admin/Dashboard.tsx` com navegação diária, pendências, contadores, consulta no foco e a cada 60 s visível. FR-009.
- [x] T033 [US3] Integrar ações, conflitos e invalidação de consultas em `src/features/appointments/Actions.tsx`. Manter reserva anterior se a mudança falhar. FR-009.
- [x] T034 [US3] Disponibilizar textos editáveis de confirmação, recusa, mudança e cancelamento em `src/features/appointments/Messages.tsx`. Salvar antes de abrir conversa e permitir nova tentativa sem registrar entrega. Integrar link somente após US7. FR-010.
- [x] T035 [US3] Registrar em `docs/qa/us3.md` confirmação sem envio, recusa, encaixe, expiração com painel fechado e remarcação em conflito. Verificar a agenda pública após cada ação.

**Primeira demonstração** US1 → US2 → US3 com dados sintéticos. A confirmação com link privado fica completa na próxima fase.

## Fase 6 — US7 · Gerenciar reserva sem login

**Aceite independente** Usar uma confirmação fictícia. Antes do limite solicitar troca, depois verificar o bloqueio de ações e a opção de contato.

- [x] T036 [US7] Criar capabilities e RPCs privadas em `supabase/migrations/20261227161153_links.sql` com resumo do segredo, validade, escopo por reserva e revogação. FR-018.
- [x] T037 [US7] Implementar issue_link e manage em `supabase/functions/agenda/links.ts`. Validar titular na emissão, gerar 32 bytes aleatórios, invalidar link anterior e uniformizar falhas. FR-018.
- [x] T038 [US7] Implementar cancel, request_change e withdraw_change em `supabase/migrations/20261228030749_changes.sql`. Conferir prazo inclusivo, versão e proposta única, preservar original e limitar vencimento pelos dois inícios. FR-019, FR-020.
- [x] T039 [US7] Implementar approve_change e reject_change em `supabase/migrations/20261228030753_decisions.sql`. Trocar ocupações e validade do link atomicamente, tratar concorrência, expiração, desistência e cancelamento da original. FR-021.
- [x] T040 [US7] Conectar ações e respostas de gestão em `supabase/functions/agenda/index.ts` e `supabase/functions/agenda/changes.ts` com autorização por token, versão e idempotência. FR-018, FR-019.
- [x] T041 [P] [US7] Criar `src/public/Manage.tsx` com fragmento removido da URL, segredo apenas em memória, resumo mínimo, confirmação explícita, troca, desistência e contato após limite. Excluir analytics dessa rota. FR-018, FR-019.
- [x] T042 [P] [US7] Atualizar `src/admin/Dashboard.tsx` e `src/features/appointments/Messages.tsx` com comparação dos horários, decisão de troca e link individual apenas na confirmação da titular. FR-010, FR-020.
- [x] T043 [US7] Registrar em `docs/qa/us7.md` limite exato e minuto seguinte, token revogado, segunda proposta, aprovação tardia e todos os desfechos da troca. Conferir ocupações e histórico. FR-021.

## Fase 7 — US5 · Marca e resultados

**Aceite independente** Em A e B com temas diferentes, publicar um par em A e retirar autorização. A URL antiga deixa de servir a imagem e B permanece igual.

- [x] T044 [US5] Criar assets, gallery, consents, buckets privados e políticas em `supabase/migrations/20261228031424_media.sql`. Restringir originais e mutações à titular. FR-011.
- [x] T045 [US5] Implementar save_brand, gallery_action e atualizar public_site em `supabase/migrations/20261228031500_publish.sql`. Validar tokens, pares e consentimento, revogar na origem e remover destaque antes da limpeza. FR-002, FR-011.
- [x] T046 [P] [US5] Criar entrega de derivados em `supabase/functions/agenda/media.ts` e registrar GET no roteador. Validar autorização a cada acesso, retornar 404 uniforme e impedir cache persistente. FR-011.
- [x] T047 [P] [US5] Criar `src/features/branding/Theme.tsx` com edição de dados, cores, fontes permitidas e prévia com contraste legível. Aplicar tema à LP e expor configuração para Stories. FR-002.
- [x] T048 [P] [US5] Implementar compressão, redimensionamento e upload privado em `src/features/gallery/upload.ts`. Preservar mídia anterior em interrupção e limpar órfãos. FR-011.
- [x] T049 [US5] Integrar upload de retrato, logo, serviços, portfólio e pares em `src/admin/Gallery.tsx` e `src/features/services/Editor.tsx`. Permitir ordenar, destacar, registrar autorização, ocultar e excluir. FR-002, FR-011.
- [ ] T050 [US5] Integrar comparador por toque e teclado em `src/public/Results.tsx` e `src/public/Landing.tsx`. Validar fallback sem foto, retirada imediata e isolamento A/B em `docs/qa/us5.md`. FR-006, FR-011.

## Fase 8 — US4 · Stories

**Aceite independente** Gerar duas artes do mesmo período antes e após uma reserva. A segunda omite os horários incompatíveis e os contatos das pacientes.

- [x] T051 [US4] Selecionar serviço e até sete dias em `src/features/stories/Editor.tsx`. Reconsultar oferta antes de cada exportação e distinguir lotação, falha e período fechado. FR-012.
- [x] T052 [P] [US4] Implementar Canvas sequencial em `src/features/stories/render.ts` com tokens, PNG 1080 × 1920, paginação numerada, instante de geração e CTA. Limitar dados às informações públicas. FR-012.
- [x] T053 [US4] Integrar prévia, compartilhamento nativo, download e cópia de link por serviço em `src/admin/Stories.tsx`. FR-012.
- [ ] T054 [US4] Verificar em `docs/qa/us4.md` reserva, troca pendente, lotação, nomes longos, rede indisponível e exportação multipágina. Comparar mediana de três publicações por método. SC-001.

## Fase 9 — US6 · Implantação independente

**Aceite independente** Instalar a mesma versão em B, remover acesso temporário e validar recuperação e operação pela titular sem modificar A.

- [x] T055 [US6] Documentar em `docs/deploy.md` contas da titular, destino, recuperação por e-mail, limites gratuitos, custos aprovados, versão, backups separados, restauração isolada e retorno seguro. FR-014, FR-016.
- [x] T056 [P] [US6] Preparar `public/_redirects` e `scripts/package-installation.mjs` para fallback SPA e empacotamento da configuração pública validada sem seed, segredos ou dependência de assinatura. FR-014.
- [ ] T057 [US6] Ensaiar duas publicações HTTPS independentes em `docs/qa/installations.md`. Comparar versão, rotas diretas, contas, dados e mídia. Cronometrar a segunda instalação com materiais prontos e separar esperas. FR-014, SC-006.
- [ ] T058 [US6] Entregar instruções em `docs/handoff.md` com URLs, treinamento, recuperação em outro aparelho, suporte, titularidade e remoção de acessos temporários. Validar a rotina sem o implantador em homologação. FR-016, SC-004.

## Fase 10 — Qualidade e piloto

- [ ] T059 Regenerar `src/lib/database.types.ts`, verificar migrações em projeto remoto vazio de homologação e executar lint, typecheck, build e preview conforme `specs/001-agenda-p0/quickstart.md`. Registrar versão e resultados em `docs/qa/release.md`.
- [ ] T060 [P] Conferir em `docs/qa/mobile.md` os sete fluxos a 360 px, teclado, foco, leitor de tela, contraste, erros e download em Safari iOS e Chrome Android. Medir três cargas frias e comparar LCP e CLS às metas do plano. FR-013.
- [ ] T061 [P] Executar dez disputas em dois aparelhos, incluindo sobreposição parcial, e conferir acesso cruzado direto a registros e arquivos em `docs/qa/isolation.md`. Bloquear uso real e repetir após qualquer falha. SC-003.
- [ ] T062 Definir retenção com a titular, registrar procedimento de descarte em `docs/privacy.md` e verificar remoção de contatos sem afetar totais anônimos. Remover dados de demonstração antes da abertura.
- [ ] T063 Conferir `specs/001-agenda-p0/checklists/requirements.md` com evidências das histórias. Registrar em `docs/qa/pilot.md` prazo e grade validados, quatro de cinco pedidos em até dois minutos sem ajuda, autonomia da profissional e aceite. SC-002, SC-004.
- [ ] T064 Acompanhar em `docs/qa/pilot.md` consumo e cobranças durante 14 dias e registrar separadamente a primeira venda externa em até 30 dias da demonstração, valor efetivo, esforço e descontos. Não antecipar resultados. SC-005, SC-007.

## Fase 11 — Experiência pública

- [x] T065 [US2] Estudar referências, comparar duas propostas e especificar movimento, acessibilidade e desempenho em [referências](../../docs/design/referencias-lp.md). #13.
- [x] T066 [US2] Aplicar a proposta à LP com efeito móvel, Three.js sob demanda e movimento reduzido. Registrar [comparativos e fluxo](../../docs/qa/mobile.md). #14.

## Fase 12 — US2 · Capa interativa e acesso aos tratamentos

**Objetivo** — A visitante reconhece os cuidados oferecidos e chega à agenda com o serviço escolhido, mesmo sem vídeo ou WebGL. Esta fase evolui T066. Preservar a ordem de FR-006, inclusive o comparador entre a capa e os serviços.

### Composição e conteúdo · FR-003, FR-006

- [x] T067 [US2] Documentar em [referências da capa](../../docs/design/referencias-lp.md#fase-12--capa-da-rhay-silva) a composição desktop e móvel. Para Rhay, usar “Sua autoestima em boas mãos.”, Sousas • Campinas, SP, assinatura com lótus, marfim, espresso, vidro e ouro champagne. Definir áreas livres para rosto, texto, controles e CTA. Distinguir a modelo conceitual do retrato real da profissional.
- [x] T068 [P] [US2] Mapear em `src/public/Hero.tsx` os destaques aos IDs ativos de `site.services` por configuração. Referências da bio — drenagem linfática (ondas), massagem modeladora (fita), limpeza de pele (gota), microagulhamento (esfera pontilhada) e PEIM (ramo). Usar nomes reais do catálogo, símbolo neutro como alternativa e até cinco destaques. Manter o catálogo completo abaixo. Sem serviços, ocultar os balões.
- [x] T069 [P] [US2] Preparar em `src/public/HeroMedia.tsx` pôster responsivo e vídeo opcional com enquadramentos por tela, sem som, reprodução em linha, pausa e retomada. Usar somente material autorizado. Exibir retrato estático na falta de clipe ou falha de reprodução. Não atrasar a capa pelo vídeo.
- [ ] T070 [US2] Integrar `Hero` a `src/public/Landing.tsx` e `landing.css` com tokens da instalação. Exibir “Agendar meu horário” desde o primeiro quadro, preservar #agenda, /agendar, #servicos, aviso de disponibilidade e resultados. Validar a composição estática antes da camada 3D.

### Interação e agenda · FR-006, FR-007, FR-008

- [ ] T071 [US2] Criar botões HTML em `src/public/ServiceBubbles.tsx` com foco visível e ordem estável. Abrir detalhes reais do serviço por clique, toque ou teclado. Respeitar visibilidade do preço. Escape fecha e devolve foco. A ação de agendar usa a seleção existente de Landing, atualiza aviso e Picker e descarta horário incompatível. Se o serviço sair do catálogo, limpar a seleção e informar a visitante.
- [ ] T072 [P] [US2] Em `ServiceBubbles.tsx` e `landing.css`, exibir dois itens por vez no celular quando couberem, um em telas estreitas. Permitir arraste horizontal, controles e teclado sem impedir rolagem vertical. Validar último grupo ímpar, nomes longos e toque sem depender de hover.

### Coreografia desktop · FR-006

- [ ] T073 [P] [US2] Substituir o anel de `src/public/jewel.ts` por uma cena Three.js carregada sob demanda. Criar cápsulas de vidro com reflexos, símbolos dourados e fio fino contínuo. Projetar cada centro para seu botão HTML. Canvas decorativo sem capturar eventos. Conservar os botões em caso de falha.
- [ ] T074 [US2] Em `src/public/heroMotion.ts`, implementar flutuação independente com ciclos de 8, 12, 7, 10 e 14 segundos na ordem da bio. Alternar posições em curvas suaves a cada troca de cena do vídeo. Animar profundidade e fio juntos. Verificar as caixas ao longo de todo o percurso e cancelar trocas sem espaço seguro. Recalcular após resize e carregamento de fontes.
- [ ] T075 [US2] Em `ServiceBubbles.tsx` e `heroMotion.ts`, estabilizar o alvo na aproximação do ponteiro ou foco, destacar seu ícone e suspender trocas durante a interação. Retomar sem saltos. Pausa global interrompe vídeo e cena. Movimento reduzido abre em estado estático, sem deslocamento automático.
- [ ] T076 [US2] Em `Landing.tsx` e `motion.css`, conduzir os balões aos cards correspondentes por ID durante o scroll. Preservar leitura e uso do comparador intermediário com transição por opacidade quando necessário. Reverter ao subir sem duplicar controles, sequestrar scroll ou mover foco.
- [ ] T077 [US2] Em `jewel.ts` e `HeroMedia.tsx`, limitar densidade de pixels, suspender renderização fora da tela ou em aba oculta e liberar recursos ao desmontar. Tratar perda de contexto. Em dispositivos limitados usar composição estática com controles funcionais.

### Aceite manual · FR-003, FR-006 a FR-008

- [ ] T078 [US2] Registrar em `docs/qa/mobile.md` capturas a 360, 390, 768, 1024 e 1440 px e gravação de duas trocas completas. Conferir colisões, pausa, teclado, toque, retorno do scroll, zoom 200%, redução de movimento, ausência de WebGL e vídeo indisponível.
- [ ] T079 [US2] No mesmo relatório, validar com dados sintéticos 0, 1, 5 e 6 serviços, troca de seleção, serviço desativado, preço oculto e pedido até confirmação de recebimento. Comparar LCP, CLS, fluidez e carga inicial com T066 sob as mesmas condições. Registrar lint, typecheck e build.

**Ordem de execução** — T067 → T068 e T069 → T070 → T071 → T072 e T073 → T074 → T075 → T076 → T077 → T078 e T079. A capa estática pode ser validada com pôster enquanto o vídeo definitivo é produzido.

## Dependências e execução paralela

A ordem sequencial é segura. Nos grupos abaixo, aguardar o pré-requisito e reunir os resultados antes da integração. Manter migrações em ordem. Cada tarefa usa os contratos da P0 mesmo quando a interface começa com dados fictícios.

| Bloco | Pré-requisito | Trabalho simultâneo | Integração |
|---|---|---|---|
| Preparação | T001 | T002, T003, T004 | T005 |
| Fundação | T006 | T007, T008, T012 e T013 | T009 após T007 e T008. T010 e T011 antes da US1 |
| US1 | T017 | T018, T019, T020 | T021 |
| US2 | T022 | T023 → T024 em paralelo com T025, T026 e T027 | T028 → T029 |
| US3 | T030 | T031 e T032 | T033 → T035 |
| US7 | T040 | T041 e T042 | T043 |
| US5 | T045 | T046, T047 e T048 | T049 → T050 |
| US4 | T050 | T051 e T052 | T053 → T054 |
| US6 | T043 e T054 | T055 e T056 | T057 → T058 |
| Qualidade | T059 | T060 e T061 | T062 → T064 |

## Estratégia de entrega

1. Validar a semana da titular em T021 e demonstrar o ciclo de ponta a ponta em T035.
2. Fechar a gestão por link e a divulgação. Com equipes distintas, US5 pode começar após US3 se a integração do roteador da função em T046 aguardar T040. US4 usa a marca da US5.
3. Exigir todas as histórias para liberar o piloto. Registrar as medições posteriores sem bloquear o início do piloto por dados que só existirão após o lançamento.

## Índice de cobertura

| Grupo | Itens |
|---|---|
| FR-001 | T007, T009 |
| FR-002 | T045, T047, T049 |
| FR-003 | T014, T018 |
| FR-004 | T015, T019 |
| FR-005 | T016, T021, T027 |
| FR-006 | T022, T025, T027, T050 |
| FR-007 | T016, T026 |
| FR-008 | T023, T024, T028 |
| FR-009 | T030, T031, T032, T033 |
| FR-010 | T034, T042 |
| FR-011 | T044, T045, T046, T048, T049, T050 |
| FR-012 | T051, T052, T053 |
| FR-013 | T008, T060 |
| FR-014 | T005, T055, T056, T057 |
| FR-015 | T022, T025 |
| FR-016 | T009, T055, T058 |
| FR-017 | T015, T020, T023, T028 |
| FR-018 | T036, T037, T040, T041 |
| FR-019 | T015, T020, T038, T040, T041 |
| FR-020 | T038, T042 |
| FR-021 | T039, T043 |
| FR-022 | T029 |
| SC-001 | T054 |
| SC-002 | T063 |
| SC-003 | T061 |
| SC-004 | T058, T063 |
| SC-005 | T064 |
| SC-006 | T057 |
| SC-007 | T064 |
