# Agendella Constitution

## Core Principles

### I. Uma base de código, uma instalação por cliente

Cada implantação da P0 DEVE usar uma versão identificável da mesma base privada,
com hospedagem e projeto Supabase separados, em contas controladas pela titular.
Marca, catálogo, expediente, imagens e contatos DEVEM variar por configuração.
É proibido criar ramificações permanentes de código por cliente ou copiar dados de
produção para preparar outra instalação.

Essa separação permite repetir a entrega e atualizar uma cliente sem alterar as demais.

### II. Autonomia após a entrega

A implantação DEVE incluir licença de uso, publicação, orientação pelo celular e
recuperação de acesso pela titular. A manutenção é opcional. Encerrá-la ou revogar
o acesso do implantador DEVE preservar todas as funções entregues. O produto NÃO
DEVE exigir assinatura, verificação de pagamento recorrente ou conta do fornecedor
para operar. Cessão de código, exclusividade e revenda ficam fora da licença padrão.

O piloto DEVE caber nos limites gratuitos de infraestrutura. Antes de contratar
um recurso pago, informar custo e impacto e obter aprovação da titular. É proibido
ativar upgrades automáticos. Preços e limites de suporte pertencem à proposta
comercial, pois podem mudar sem exigir nova versão do produto.

### III. Uma regra de disponibilidade para todos os canais

Painel, agenda pública, banner e artes DEVEM consultar as mesmas regras de oferta.
Calcular no fuso da profissional, considerando serviço ativo, duração, intervalo
posterior, expediente publicado, exceções, bloqueios e reservas vigentes.
O início no limite final de uma ocupação é permitido. Uma sobreposição parcial
é um conflito. A expiração DEVE liberar a vaga mesmo com o painel fechado.

O banco DEVE garantir atomicamente a ausência de sobreposições, inclusive sob
concorrência. Reenvios do mesmo pedido NÃO DEVEM duplicar reservas. Remarcações
malsucedidas DEVEM preservar o horário original. Registrar responsável, momento
e transição. Uma solicitação pendente ocupa o intervalo até o vencimento.
Confirmar um pedido e abrir o WhatsApp são ações distintas. A abertura da conversa
não comprova envio nem entrega.

A escassez DEVE refletir datas distintas com encaixe real. Em falha de consulta,
ocultar o aviso. Atualizar a disponibilidade antes de exportar cada arte e indicar
o momento da geração, pois uma imagem já compartilhada permanece estática.

### IV. Privacidade e acesso mínimo

O painel DEVE exigir autenticação. Aplicar RLS às tabelas expostas e políticas
de acesso aos arquivos. Negar por padrão e autorizar apenas operações necessárias
à instalação e ao papel. Chaves privilegiadas DEVEM permanecer no backend.
A interface pública só pode consultar conteúdo publicado e disponibilidade,
e solicitar reserva por operação restrita com validação e controle de abuso.

Coletar apenas os dados necessários ao agendamento e informar sua finalidade.
Contatos de pacientes, motivos de bloqueios e dados de reservas NÃO DEVEM aparecer
em consultas públicas, artes, telemetria ou páginas indexáveis. Manter originais
privados. Publicar imagens de pacientes somente com autorização registrada.
Revogar a autorização DEVE retirar a mídia da origem pública, galeria e destaque.
Esses controles protegem as pacientes mesmo quando alguém acessa um recurso
diretamente por identificador.

### V. Operação pelo celular e marca configurável

Os fluxos essenciais DEVEM funcionar a partir de 360 px de largura, sem rolagem
horizontal da página ou ações encobertas pelo teclado. Garantir rótulos, foco
visível, operação por teclado e toque, contraste legível e estados compreensíveis
sem depender de cor. Prever carregamento, ausência de dados, erro e recuperação.
Preservar dados já digitados ao recuperar um conflito de horário.

Usar tokens semânticos para cores, tipografia, espaçamentos e formas. A página e
as artes DEVEM refletir a mesma marca sem edição do código. A primeira dobra DEVE
manter a chamada de agendamento disponível quando faltarem fotos ou a mídia falhar.
O compartilhamento DEVE oferecer download e cópia do link como alternativas.
A profissional precisa concluir a rotina sem depender de suporte técnico.

## Arquitetura e limites da P0

- Usar React, Vite, TypeScript estrito, Tailwind CSS e shadcn/ui. Organizar por
  funcionalidade, separando interface, regras de negócio e acesso a dados.
- Usar Supabase para PostgreSQL, autenticação, arquivos e operações privilegiadas.
  Versionar migrações e configurações reproduzíveis sem segredos. Documentar como
  recuperar a instalação antes de aplicar mudanças que possam afetar dados.
- Manter a página pública independente do carregamento do painel. Dimensionar e
  comprimir fotos, carregar sob demanda a mídia fora da primeira dobra e registrar
  consumo de armazenamento e transferência no piloto.
- O [PRD da P0](../../specs/001-agenda-p0/spec.md) define escopo, premissas e metas.
  Manter prazos, grade e limiar do banner configuráveis. Equipes, gestão
  de assinaturas, banco compartilhado entre clientes e automação de mensagens
  ficam fora desta entrega. Three.js pode enriquecer a capa sob demanda, sem
  bloquear a leitura ou a reserva, com alternativa estática e respeito à preferência
  de movimento reduzido. Mudanças de escopo exigem revisão prévia do PRD.

## Fluxo de trabalho e aceite

1. Especificar histórias, critérios e limites no Spec Kit. Resolver ambiguidades
   que afetem a entrega antes de planejar. Vincular tarefas aos requisitos do PRD.
2. No plano, registrar o resultado da verificação dos princípios I–V antes e após
   o desenho técnico. Para cada princípio, indicar evidência prevista ou justificar
   por que a mudança não o afeta. Conferir a consistência entre especificação,
   plano e tarefas antes de implementar.
3. Em mudanças de aplicação, executar lint, verificação de tipos e build. Registrar
   verificações manuais dos fluxos afetados, com ambiente, passos e resultado.
   A P0 dispensa suítes unitárias e E2E. Para alterações apenas documentais,
   conferir referências, versão, coerência e ausência de marcadores pendentes.
4. Antes de usar dados reais, executar SC-003 com duas instalações fictícias e
   dez disputas de horário em dois celulares. Qualquer exposição cruzada ou
   sobreposição bloqueia a liberação. Após corrigir, repetir a verificação.
5. Seguir o [checklist de entrega](../../specs/001-agenda-p0/checklists/requirements.md).
   Validar US6 sem acesso do implantador. Retirar dados de demonstração, entregar
   guia, endereços, contas, custos e versão, registrar aceite e fim do suporte.
   Remover acessos temporários dispensáveis.
6. Medir separadamente a operação no piloto, a implantação da segunda marca
   em até quatro horas de trabalho ativo e a primeira venda externa em até
   30 dias da demonstração. As duas últimas são metas comerciais. Registrar
   tempos e valores reais antes de declarar que foram atingidas.

## Governance

Esta Constituição orienta as decisões do projeto. Cada PR DEVE identificar os
princípios afetados, as verificações realizadas e os riscos pendentes. A pessoa
responsável pela revisão DEVE confrontar as mudanças com o PRD e esta Constituição.
Se houver conflito, resolver a divergência antes do merge.

Emendas exigem PR com motivação, impacto nas instalações existentes, transição
quando aplicável e aprovação do mantenedor. Revisar documentos e planos afetados.
Preservar a data de ratificação original e atualizar a data de emenda.
Usar versionamento semântico com MAJOR para remoções ou mudanças incompatíveis,
MINOR para novos princípios ou ampliações e PATCH para esclarecimentos editoriais.

**Version**: 1.1.0 | **Ratified**: 2026-12-23 | **Last Amended**: 2026-12-27
