# Agendella | PRD da implantação personalizada (P0)

**Feature Branch** `001-agenda-p0` · **Created** 2026-12-23 · **Status** Draft

**Input** Uma esteticista monta a agenda no Canva, risca horários conforme recebe mensagens e precisa republicar a arte. Ela quer gerenciar tudo pelo celular. A paciente quer ver resultados reais e pedir um horário sem criar conta.

## Clarifications

### Session 2026-12-24

- Q: Como controlar solicitações pendentes? → A: Expiração configurável pela profissional e antecedência mínima separada para agendar.
- Q: Como a paciente gerencia a reserva? → A: Por link individual enviado pelo WhatsApp na confirmação, sem login.
- Q: O que acontece durante uma remarcação? → A: Manter a reserva original confirmada e bloquear temporariamente o novo horário até a decisão da profissional.
- Q: Quais medidas contra reservas falsas entram no MVP? → A: Adiar os mecanismos específicos de combate a reservas falsas. Manter as validações do fluxo normal.
- Q: Como avisar a profissional? → A: Registrar a pendência no painel e oferecer à paciente o botão opcional “Avisar pelo WhatsApp”.

## Objetivo e limites

Uma única agenda alimenta o painel, a página pública e a arte para redes sociais. A profissional cadastra a semana uma vez e só precisa registrar mudanças. O piloto deve funcionar sem mensalidade de infraestrutura e sem depender de um desenvolvedor na rotina diária.

Todas as histórias abaixo fazem parte da P0. A ordem indica a sequência sugerida para validação. Os exemplos servem para aceite manual com dados fictícios.

## Oferta e responsabilidade pela operação

A P0 valida uma venda por implantação para uma profissional autônoma. A cliente recebe o site publicado com sua marca, agenda, painel, galeria, confirmação manual por WhatsApp, gerador de Stories e orientação para operar pelo celular. O Agendella mantém uma base privada reutilizável. A oferta inclui licença de uso da instalação entregue. Cessão do código-fonte, exclusividade e revenda exigem negociação separada.

| Condição comercial proposta | O que inclui |
|---|---|
| Implantação Profissional por R$ 1.497, pagamento único | Configuração inicial com materiais da cliente, SEO local básico, publicação, treinamento e 30 dias de suporte de uso a partir do aceite. |
| Manutenção opcional por R$ 79,90/mês | Suporte continuado, monitoramento e pequenas alterações dentro do limite acordado na proposta. Recusar ou encerrar a manutenção preserva o acesso e as funções entregues. |
| Serviços de terceiros | A cliente controla suas contas de hospedagem e Supabase. Domínio próprio e eventuais excedentes ou planos pagos ficam a cargo dela, mediante aprovação prévia. |

Os preços são hipóteses para validação comercial. Registrar na proposta o volume de cadastro inicial, as revisões e os limites de suporte. O piloto com a primeira profissional valida a operação. Somente uma venda paga a outra cliente valida a disposição de pagar.

### Como repetir a entrega

1. Receber nome, contato, cidade, expediente, serviços com duração e preços, identidade visual, fotos autorizadas e acesso delegado às contas. Registrar pendências antes de iniciar a configuração.
2. Publicar a mesma versão do produto em uma instalação por cliente, com projeto Supabase e hospedagem separados. Aplicar tokens, conteúdo e configurações sem criar uma variante do código por marca.
3. Revisar a prévia com a profissional. Simular pedido e confirmação, gerar uma arte e remover dados de demonstração antes de abrir a agenda.
4. Entregar endereços público e administrativo, guia de operação, relação de contas e custos, versão instalada e canal de suporte. Registrar aceite e fim do suporte inicial. Revogar acessos temporários sem manutenção contratada.

## User Scenarios & Testing

### US1 — Abrir a semana pelo celular (P0)

Como profissional, quero publicar horários respeitando a duração de cada serviço e minhas pausas.

**Aceite independente** Em uma conta vazia, criar dois serviços, definir expediente e consultar a prévia de um dia.

1. Dado expediente das 9h às 12h, quando há serviços de 30 e 90 minutos sem intervalo adicional, então 11h30 aparece apenas para o curto.
2. Dado um bloqueio das 10h às 11h, quando abro a prévia, então nenhum atendimento pode atravessá-lo. Remover o bloqueio restaura somente opções ainda livres.
3. Ao editar apenas uma terça-feira, as demais terças permanecem intactas. Uma alteração que afetaria reservas existentes identifica o conflito e exige resolvê-lo antes de salvar.

### US2 — Conhecer a profissional e solicitar um horário (P0)

Como paciente, quero escolher um procedimento e saber exatamente o que acontecerá após enviar meus dados.

**Aceite independente** Com uma agenda publicada, abrir a página em janela anônima e concluir um pedido.

1. Ao tocar em Agendar no serviço, a agenda já exibe esse procedimento. O botão principal leva à seleção de serviço. Trocar o serviço limpa horários incompatíveis.
2. Ao escolher data e hora, abre uma janela com serviço, duração, data, hora, preço quando público, nome e WhatsApp. Dados inválidos mantêm o formulário aberto com orientação no campo.
3. Após gravar o pedido, exibir resumo e “Solicitação recebida. Aguarde a confirmação da profissional pelo WhatsApp.” O horário deixa de estar disponível em novas consultas.
4. Se duas pessoas tentarem intervalos sobrepostos ao mesmo tempo, apenas uma obtém a reserva. A outra recebe alternativas atualizadas sem redigitar os dados pessoais.
5. Após o sucesso, tocar em “Avisar pelo WhatsApp” abre uma mensagem editável para a profissional. Fechar a conversa sem enviar, repetir o toque ou ignorar o botão mantém um único pedido pendente no painel. Se o aplicativo não abrir, a paciente pode copiar o texto e consultar o número de contato.

### US3 — Organizar o dia e confirmar pelo WhatsApp (P0)

Como profissional, quero conciliar pedidos do site com atendimentos combinados por mensagem.

**Aceite independente** Com um pedido pendente e um horário livre, operar o painel no celular.

1. Ao confirmar, a agenda salva o estado e oferece a conversa com nome, procedimento, data e hora preenchidos. Se a conversa não abrir, posso copiar a mensagem ou tentar novamente sem duplicar a reserva.
2. Ao recusar, posso avisar a paciente pelo mesmo canal. Ao cancelar uma confirmação, o intervalo volta a aparecer se continuar elegível.
3. Ao registrar manualmente um atendimento confirmado, o horário sai da agenda pública. Se uma remarcação falhar, o horário original permanece reservado.

### US4 — Divulgar vagas sem editar imagens (P0)

Como profissional, quero gerar um Story com a minha marca e as vagas atuais.

**Aceite independente** Gerar a arte, registrar uma reserva e gerar outra versão para o mesmo serviço e período.

1. A segunda imagem exclui todos os inícios incompatíveis com a nova reserva. Nenhuma versão expõe nomes, contatos ou motivos dos bloqueios.
2. Se o compartilhamento direto estiver indisponível, posso baixar a imagem e copiar o link da agenda separadamente.
3. Se houver mais horários do que cabem, dividir em imagens numeradas sem cortar texto. Sem vagas, oferecer arte de agenda completa.

### US5 — Apresentar resultados e identidade própria (P0)

Como profissional, quero atualizar as fotos e a marca pelo celular sem alterar outras páginas.

**Aceite independente** Usar duas marcas com cores distintas e um par de fotos autorizado para a marca A.

1. Alterar cores, foto e destaque em A muda a página e a próxima arte de A. B mantém seu conteúdo e sua aparência.
2. Ao retirar a autorização, a comparação sai da galeria e do destaque, e a mídia deixa de ser servida na origem pública. Sem par disponível, o topo mantém foto, texto e botão de agenda.

### US6 — Receber uma instalação independente (P0)

Como contratante, quero controlar minha presença digital e continuar atendendo após o suporte inicial.

**Aceite independente** Partir de uma versão pronta e dois conjuntos fictícios de materiais e contas.

1. Ao implantar B, a instalação A conserva sua agenda, seus arquivos e sua aparência. A segunda publicação começa sem registros de A.
2. Com os acessos do implantador revogados, a titular recupera a própria conta, altera um serviço, recebe um pedido e gera uma arte sem intervenção técnica.
3. Ao atingir um limite gratuito que exija upgrade, informar a restrição e o custo à titular antes da contratação. Não ativar cobrança automaticamente.

### US7 — Gerenciar uma reserva pelo celular (P0)

Como paciente, quero consultar minha reserva confirmada, cancelar ou pedir uma remarcação pelo link recebido no WhatsApp.

**Aceite independente** Abrir o link sem login e verificar os limites com dois horários fictícios.

1. Com limite de 12h e atendimento amanhã às 10h, às 22h de hoje ainda posso confirmar o cancelamento ou solicitar remarcação. Às 22h01, vejo o contato da profissional e não posso alterar a reserva pelo link.
2. Abrir o link nunca altera a agenda. Confirmar o cancelamento libera o intervalo se ainda elegível. Repetir a ação não gera nova alteração.
3. Um link inválido, vencido ou revogado não revela dados da paciente. O link de uma reserva não permite acessar outra.

4. Com sexta às 14h confirmada, ao pedir sábado às 10h, ambos ficam indisponíveis para terceiros. A paciente vê sexta como confirmada e sábado como pendente. Uma segunda solicitação simultânea é rejeitada.
5. Ao aprovar, a profissional confirma sábado e libera sexta na mesma operação. Recusa, expiração ou desistência da troca liberam somente sábado. Uma aprovação posterior não reativa um pedido encerrado.

### Edge Cases

- Sem expediente publicado, explicar que a agenda ainda não abriu. Distinguir ausência de oferta, lotação e falha de consulta. Nenhuma falha deve gerar urgência falsa.
- Uma página desatualizada revalida o horário no envio. Após queda de rede, repetir o mesmo pedido não cria outro registro nem mostra sucesso sem verificação.
- Ao confirmar um pedido vencido, impedir a ação e oferecer nova consulta. Nunca substituir uma reserva mais recente.
- Um upload interrompido preserva a última versão publicada. Uma imagem isolada não forma um par de antes e depois.

## Requirements

### Functional Requirements

| ID | Regra verificável |
|---|---|
| FR-001 | Restringir o painel ao super admin da instalação autenticado por e-mail e senha e autorizado pelo UID, com acesso a todas as operações do negócio, com entrada, saída e recuperação de acesso. Cada marca possui endereço público único. Impedir leitura e alteração cruzadas de dados privados e arquivos, inclusive por acesso direto a identificadores. |
| FR-002 | Permitir editar nome, apresentação, contato, logo, retrato, cores, tipografia e destaque pelo celular. Aplicar configurações sem republicação técnica. Preservar legibilidade do texto e dos botões. |
| FR-003 | Criar, editar, ordenar e desativar serviços com nome, descrição, imagem opcional, duração positiva, intervalo posterior não negativo e preço opcional com controle de visibilidade. Preservar os dados acordados em reservas anteriores. |
| FR-004 | Configurar turnos recorrentes, pausas, exceções por data, bloqueios e período publicado. Exceção substitui a rotina daquele dia. Bloqueios e reservas prevalecem. Usar o horário local da profissional em todas as superfícies. |
| FR-005 | Oferecer somente inícios futuros cujo atendimento e intervalo posterior caibam integralmente em um turno livre. Um início exatamente no fim do intervalo ocupado é permitido. Aplicar a mesma regra a pedidos públicos, registros manuais, remarcações e artes. |
| FR-006 | A página apresenta, em ordem, chamada com retrato e comparação real quando disponível, serviços, galeria e agenda. O comparador funciona por toque e teclado. Dar acesso direto à agenda e ocultar blocos sem conteúdo. |
| FR-007 | Exibir aviso mensal somente com oferta publicada e disponibilidade verificada. Contar datas futuras distintas com encaixe para pelo menos um serviço ativo. Com serviço selecionado, indicar o filtro no aviso. Atualizar após mudanças e ao reabrir a página. |
| FR-008 | Permitir pedido sem conta, com nome, WhatsApp em formato válido e serviço ativo. Informar a finalidade dos dados antes do envio. Validar os dados na operação restrita de reserva, rejeitar horários inelegíveis e impedir duplicidade e sobreposição mesmo com solicitações concorrentes. A consulta pública retorna apenas disponibilidade. |
| FR-009 | Mostrar no início do painel pendências ordenadas por chegada, atendimentos do dia e próximo confirmado. Permitir navegar por data, criar, confirmar, recusar, remarcar, cancelar e marcar conclusão ou ausência. Atualizar os indicadores após cada operação. |
| FR-010 | Registrar confirmação separadamente da abertura do WhatsApp. O envio é manual. Disponibilizar mensagem de confirmação, recusa, mudança ou cancelamento e opção de copiar. Nunca afirmar que uma mensagem foi entregue. |
| FR-011 | Permitir enviar, ordenar, destacar, ocultar e excluir fotos de portfólio e pares de antes e depois. Exigir registro de autorização de publicação para imagens de pacientes. Manter originais privados e permitir revogação. |
| FR-012 | Gerar prévia e exportar PNG vertical de 1080 × 1920 por serviço e período, com marca, datas, horários, momento da geração e chamada para consultar o link atualizado. Reconsultar antes de exportar. Artes já postadas permanecem estáticas. |
| FR-013 | A 360 px de largura, executar os fluxos essenciais sem rolagem horizontal da página ou ações encobertas pelo teclado. Exibir carregamento, ausência de dados, falha e recuperação. Oferecer rótulos, foco visível e estados identificáveis sem depender de cor. |
| FR-014 | Reutilizar a mesma versão em instalações independentes. Separar configuração, credenciais, dados e arquivos. Não exigir alteração de código para trocar marca, contato ou catálogo. |
| FR-015 | Permitir conferir título, descrição, cidade atendida e contato da marca na página pública. Manter painel e dados de reservas fora da indexação pública. |
| FR-016 | Permitir à titular operar e recuperar os acessos sem depender da conta do implantador. Nenhuma função entregue pode depender de assinatura ou manutenção ativa. |
| FR-017 | Configurar separadamente a antecedência mínima de pedidos públicos e a expiração de pendências (6h, 12h, 24h, 48h ou sem expiração antecipada). Contar horas corridas desde o pedido e encerrar qualquer pendência até o início do atendimento. Exibir o prazo antes e depois do envio e o tempo restante no painel. |
| FR-018 | Incluir na mensagem de confirmação um link individual imprevisível e revogável, válido somente para a reserva confirmada até seu início. Não incluir dados pessoais na URL nem registrar credenciais de acesso em logs. Permitir consulta, contato, cancelamento com confirmação explícita e solicitação de remarcação. |
| FR-019 | A profissional configura a antecedência mínima de cancelamento e remarcação. Verificar o prazo em relação ao início original no momento da ação. Aceitar o instante exato do limite. Depois dele, manter consulta e contato pelo WhatsApp até o início. |
| FR-020 | Permitir uma única remarcação pendente por reserva confirmada. Destacar no painel o horário atual e o solicitado. Bloquear o novo intervalo em todos os canais sem alterar a confirmação original. |
| FR-021 | Registrar a decisão e trocar os horários atomicamente na aprovação. Se a troca falhar, preservar a reserva original. Recusa, desistência da troca ou expiração encerram apenas o pedido de mudança. Cancelar a reserva original encerra também a troca e libera ambos os intervalos, respeitando a disponibilidade. |
| FR-022 | Exibir o pedido no painel independentemente de aviso externo. Só após gravá-lo, oferecer à paciente a conversa com o número configurado da profissional e texto com procedimento, data e horário local. O envio depende da paciente. Não incluir link de gestão nesse aviso, marcar como entregue, confirmar o atendimento ou criar outra reserva ao abrir a conversa. |

### Ciclo da reserva

| Estado | Ocupa intervalo | Próximos estados |
|---|---|---|
| Pendente | Até o vencimento | Confirmada, recusada, cancelada ou expirada |
| Confirmada | Sim | Cancelada, concluída ou ausência |
| Recusada, cancelada ou expirada | Não | Encerrado |
| Concluída ou ausência | Histórico após o horário | Encerrado |

Registrar data e responsável por cada mudança. Remarcar preserva o estado ativo e registra o intervalo anterior. A expiração libera o horário mesmo com o painel fechado. A profissional consegue identificar pedidos expirados para retomar contato.

### Key Entities

- **Marca e profissional** definem identidade, acesso, fuso e endereço público.
- **Serviço e disponibilidade** determinam a duração ocupada, turnos e exceções.
- **Reserva e histórico** vinculam profissional, contato privado, serviço acordado, intervalo, prazo e mudanças de estado.
- **Mídia e autorização** vinculam a marca ao conteúdo, à finalidade de publicação e à eventual revogação.

## Success Criteria

### Measurable Outcomes

Metas propostas para o piloto de 14 dias. Registrar a linha de base com a profissional antes de iniciar.

| ID | Meta | Como verificar |
|---|---|---|
| SC-001 | Reduzir em 50% o tempo para divulgar a semana | Comparar a mediana de três publicações pelo processo atual e três pelo Agendella, do início da preparação à imagem pronta. |
| SC-002 | Pelo menos 4 de 5 participantes solicitam horário em até 2 minutos sem ajuda | Observar do acesso à página até o resumo, em celular. |
| SC-003 | Nenhuma sobreposição ou exposição cruzada | Repetir dez disputas em dois celulares e verificar acessos entre duas marcas fictícias. Qualquer falha impede o piloto com dados reais. |
| SC-004 | A profissional conclui os fluxos administrativos sem suporte | Observar abertura da semana, reserva manual, confirmação, publicação de fotos e exportação. Registrar em qual etapa pediu ajuda. |
| SC-005 | Nenhuma cobrança obrigatória de infraestrutura no piloto | Conferir consumo e cobranças ao final das duas semanas, excluindo domínio próprio opcional. |
| SC-006 | Implantar a segunda marca em até 4 horas de trabalho ativo | Cronometrar configuração, cadastro, revisão, publicação e orientação com materiais completos e produto pronto. Registrar volume, retrabalho e esperas externas separadamente. |
| SC-007 | Validar uma venda em até 30 dias após disponibilizar a demonstração | Registrar propostas, valor efetivamente pago e horas gastas até a primeira implantação comercial fora do piloto. Descontos validam somente o valor praticado. |

## Assumptions

Decisões propostas para validar com a profissional antes do planejamento técnico.

- Uma profissional por marca no piloto, cadastro inicial assistido, idioma pt-BR, valores em reais e fuso de São Paulo.
- Padrões propostos para o piloto: grade de 15 minutos, antecedência de 12h para pedidos públicos, expiração em 24h e antecedência de 12h para cancelamentos e remarcações. Com expediente a partir das 08h, um pedido às 20h pode selecionar 08h do dia seguinte se houver disponibilidade.
- Quando restarem de uma a três datas com encaixe no mês, mostrar a quantidade exata de dias, sem anunciar um número de vagas. Exemplo com duas datas disponíveis — “Restam 2 dias com horários em janeiro”. Sem encaixe, indicar o próximo mês somente se já houver oferta.
- Um modelo de Story para até sete dias por geração. O link compartilhado abre a agenda da marca com o serviço pré-selecionado.

## Fora da P0

CAPTCHA, cotas por IP ou telefone, verificação de titularidade e lista de bloqueio ficam adiados. O piloto aceita o risco de pedidos falsos em horários distintos. A profissional pode recusá-los pelo painel. Esses mecanismos adicionais não fazem parte do aceite da P0.

Cadastro autônomo de empresas, banco compartilhado entre clientes, painel global entre instalações, gestão de planos, cobrança recorrente integrada, criação de layouts exclusivos, instalação como aplicativo, e-mail automático, disparos automáticos no WhatsApp, alertas via Telegram, pagamento, lista de espera, prontuário, gestão financeira, equipes, domínio próprio e cobrança de assinaturas. A P0 inclui a primeira dobra com fotos reais e comparação interativa. O acabamento em Three.js é opcional, carregado sob demanda fora do caminho crítico, com versão estática em telas de toque e para quem prefere movimento reduzido.
