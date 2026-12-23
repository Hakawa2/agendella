# Agendella | PRD da agenda e divulgação (P0)

**Feature Branch** `001-agenda-p0` · **Created** 2026-12-23 · **Status** Draft

**Input** Uma esteticista monta a agenda no Canva, risca horários conforme recebe mensagens e precisa republicar a arte. Ela quer gerenciar tudo pelo celular. A paciente quer ver resultados reais e pedir um horário sem criar conta.

## Objetivo e limites

Uma única agenda alimenta o painel, a página pública e a arte para redes sociais. A profissional cadastra a semana uma vez e só precisa registrar mudanças. O piloto deve funcionar sem mensalidade de infraestrutura e sem depender de um desenvolvedor na rotina diária.

Todas as histórias abaixo fazem parte da P0. A ordem indica a sequência sugerida para validação. Os exemplos servem para aceite manual com dados fictícios.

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

### Edge Cases

- Sem expediente publicado, explicar que a agenda ainda não abriu. Distinguir ausência de oferta, lotação e falha de consulta. Nenhuma falha deve gerar urgência falsa.
- Uma página desatualizada revalida o horário no envio. Após queda de rede, repetir o mesmo pedido não cria outro registro nem mostra sucesso sem verificação.
- Ao confirmar um pedido vencido, impedir a ação e oferecer nova consulta. Nunca substituir uma reserva mais recente.
- Um upload interrompido preserva a última versão publicada. Uma imagem isolada não forma um par de antes e depois.

## Requirements

### Functional Requirements

| ID | Regra verificável |
|---|---|
| FR-001 | Restringir o painel a profissionais autenticadas, com entrada, saída e recuperação de acesso. Cada marca possui endereço público único. Impedir leitura e alteração cruzadas de dados privados e arquivos, inclusive por acesso direto a identificadores. |
| FR-002 | Permitir editar nome, apresentação, contato, logo, retrato, cores, tipografia e destaque pelo celular. Aplicar configurações sem republicação técnica. Preservar legibilidade do texto e dos botões. |
| FR-003 | Criar, editar, ordenar e desativar serviços com nome, descrição, imagem opcional, duração positiva, intervalo posterior não negativo e preço opcional com controle de visibilidade. Preservar os dados acordados em reservas anteriores. |
| FR-004 | Configurar turnos recorrentes, pausas, exceções por data, bloqueios e período publicado. Exceção substitui a rotina daquele dia. Bloqueios e reservas prevalecem. Usar o horário local da profissional em todas as superfícies. |
| FR-005 | Oferecer somente inícios futuros cujo atendimento e intervalo posterior caibam integralmente em um turno livre. Um início exatamente no fim do intervalo ocupado é permitido. Aplicar a mesma regra a pedidos públicos, registros manuais, remarcações e artes. |
| FR-006 | A página apresenta, em ordem, chamada com retrato e comparação real quando disponível, serviços, galeria e agenda. O comparador funciona por toque e teclado. Dar acesso direto à agenda e ocultar blocos sem conteúdo. |
| FR-007 | Exibir aviso mensal somente com oferta publicada e disponibilidade verificada. Contar datas futuras distintas com encaixe para pelo menos um serviço ativo. Com serviço selecionado, indicar o filtro no aviso. Atualizar após mudanças e ao reabrir a página. |
| FR-008 | Permitir pedido sem conta, com nome, WhatsApp válido e serviço ativo. Informar a finalidade dos dados antes do envio. Limitar tentativas abusivas e impedir duplicidade e sobreposição mesmo com solicitações concorrentes. A consulta pública retorna apenas disponibilidade. |
| FR-009 | Mostrar no início do painel pendências ordenadas por chegada, atendimentos do dia e próximo confirmado. Permitir navegar por data, criar, confirmar, recusar, remarcar, cancelar e marcar conclusão ou ausência. Atualizar os indicadores após cada operação. |
| FR-010 | Registrar confirmação separadamente da abertura do WhatsApp. O envio é manual. Disponibilizar mensagem de confirmação, recusa, mudança ou cancelamento e opção de copiar. Nunca afirmar que uma mensagem foi entregue. |
| FR-011 | Permitir enviar, ordenar, destacar, ocultar e excluir fotos de portfólio e pares de antes e depois. Exigir registro de autorização de publicação para imagens de pacientes. Manter originais privados e permitir revogação. |
| FR-012 | Gerar prévia e exportar PNG vertical de 1080 × 1920 por serviço e período, com marca, datas, horários, momento da geração e chamada para consultar o link atualizado. Reconsultar antes de exportar. Artes já postadas permanecem estáticas. |
| FR-013 | A 360 px de largura, executar os cinco fluxos sem rolagem horizontal da página ou ações encobertas pelo teclado. Exibir carregamento, ausência de dados, falha e recuperação. Oferecer rótulos, foco visível e estados identificáveis sem depender de cor. |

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

## Assumptions

Decisões propostas para validar com a profissional antes do planejamento técnico.

- Uma profissional por marca no piloto, cadastro inicial assistido, idioma pt-BR, valores em reais e fuso de São Paulo.
- Inícios a cada 15 minutos. Pedidos pendentes vencem em 12 horas ou no início do atendimento, o que ocorrer primeiro. Exibir o vencimento antes e depois do pedido. Validar especialmente pedidos noturnos, pois a P0 exige consulta manual do painel.
- Quando restarem de uma a três datas com encaixe no mês, mostrar a quantidade exata de dias, sem anunciar um número de vagas. Exemplo com duas datas disponíveis — “Restam 2 dias com horários em janeiro”. Sem encaixe, indicar o próximo mês somente se já houver oferta.
- Um modelo de Story para até sete dias por geração. O link compartilhado abre a agenda da marca com o serviço pré-selecionado.

## Fora da P0

Three.js, instalação como aplicativo, e-mail automático, disparos automáticos no WhatsApp, pagamento, lista de espera, prontuário, gestão financeira, equipes, domínio próprio e cobrança de assinaturas. A P0 inclui a primeira dobra com fotos reais e comparação interativa.
