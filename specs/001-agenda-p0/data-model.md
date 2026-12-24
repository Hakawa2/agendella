# Modelo de dados e invariantes

Uma instalação contém uma agenda e uma profissional. Identificadores são UUIDs. Instantes usam timestamptz em UTC, horários recorrentes usam dia e hora locais no fuso IANA da agenda. Valores monetários em centavos BRL. Toda escrita usa hora do servidor. [Contratos](contracts/api.md).

## Entidades e vínculos

| Tabela | Conteúdo e limites |
|---|---|
| owner | Uma linha vinculada a auth.users.id, provisionada fora do fluxo público. Apenas operações administrativas de implantação mudam o vínculo. |
| calendar | Linha única com fuso, passo positivo, antecedências em minutos, validade em horas (6, 12, 24, 48 ou nula), limiar de dias e versão. Valores iniciais São Paulo, 15, 720, 720, 24 e 3. |
| brand | Nome, contato comercial, cidade, apresentação, SEO, tokens validados, retrato, logo e destaque opcional. |
| services | Nome, descrição, duração positiva, pausa não negativa, preço opcional não negativo, visibilidade, ordem, imagem e ativo. Desativação preserva referências. |
| publication, shifts, exceptions | Períodos publicados e turnos semanais por agenda. Exceção única por data substitui todos os turnos daquele dia, inclusive por lista vazia. Turnos sem sobreposição, pausas como lacunas. |
| blocks | Intervalo e motivo privado. Alterações de expediente ou bloqueios que invalidem ocupações vigentes são rejeitadas com conflitos para a titular. |
| appointments | Serviço, cópia de nome, duração, pausa e preço acordados, nome e WhatsApp normalizado da paciente, início, fim do procedimento, estado, vencimento e versão. Sem conta de paciente. |
| changes | Reserva original, versão de origem, intervalo pretendido, vencimento e estado. Índice único por reserva enquanto pendente. |
| occupancy | Intervalo tstzrange finito e não vazio, associado a exatamente uma reserva, proposta ou bloqueio, com FK exclusiva por origem. Uma exclusão GiST por sobreposição cobre todas as linhas. |
| capabilities | Reserva, resumo do segredo aleatório, validade e revogação. Nunca gravar o segredo em claro. |
| requests | Escopo, chave de idempotência, impressão dos parâmetros e referência do resultado sem segredo. Unicidade por escopo e chave. |
| events | Histórico de entidade, ação, estado anterior e novo, horários, ator e instante. Somente acréscimo, sem contatos ou segredos. |
| assets, gallery, consents | Caminhos privados, finalidade, derivados, ordem, tipo, vínculo com serviço, autorização registrada pela titular com data e referência, revogação e publicação. Par exige dois arquivos autorizados. |

## Oferta e exclusão

1. Intersectar datas publicadas com turnos locais efetivos. Gerar candidatos desde o início de cada turno no passo da agenda. Rejeitar hora local inexistente e representar instantes pelo deslocamento correto.
2. Para cada serviço, calcular [início, início + duração + pausa). Exigir encaixe integral, antecedência e ausência de interseção com ocupações vigentes. Limites adjacentes são válidos.
3. Para leitura, ignorar pendências vencidas e calcular seu estado efetivo inclusive no painel. A consulta mensal agrega datas locais distintas com ao menos um início elegível. Sem filtro, usar a união dos serviços ativos. Sem publicação ou falha, ocultar urgência.
4. Em cada escrita de agenda, abrir transação, bloquear a linha calendar, obter hora atual após o bloqueio, efetivar expirações, liberar ocupações e registrar eventos. Revalidar identidade, versão, disponibilidade e idempotência dentro da operação. Inserir ou trocar ocupações e registrar evento na mesma transação. Um conflito desfaz a alteração inteira. Repetir a mesma chave e parâmetros devolve a referência original sem novo efeito.
5. Uma reserva pendente vence no menor prazo entre o TTL vigente na criação e seu início. TTL nulo mantém o início como limite. Não alterar retroativamente prazos nem serviços já acordados.

## Ciclo e troca

- Pedido público → pendente → confirmada, recusada, cancelada ou expirada. Entrada manual → confirmada. Confirmação remove o vencimento da pendência. Recusa, cancelamento e expiração removem ocupação.
- Confirmada → cancelada, concluída ou ausência. Encerramentos históricos após o horário ocupado. Mudanças diretas de horário preservam estado, histórico e reserva anterior em caso de falha.
- Troca solicitada mantém a original confirmada e ocupa a proposta até o limite definido na [pesquisa](research.md). Aprovar remove as duas ocupações e insere a nova em nome da reserva na mesma transação. Rejeitar, desistir ou expirar libera apenas a proposta. Cancelar a original encerra ambas. Alteração administrativa concorrente invalida a proposta e exige nova consulta.
- O link acompanha a mesma reserva até o início vigente. Em remarcação aprovada ajustar a validade na mesma transação. Cancelamento, revogação e reemissão invalidam o link anterior.

## Acesso e descarte

Manter tabelas internas fora dos schemas expostos. RLS e privilégios mínimos nas superfícies expostas e no Storage. Funções privilegiadas com search_path fixo, nomes qualificados, execução revogada por padrão e autorização explícita por operação. Sem leitura anônima de tabelas privadas. Validar UID da titular mesmo com sessão autenticada. Restringir RPCs da Edge Function ao papel de servidor.

Publicar derivados somente após upload íntegro. Retirar o vínculo de publicação antes da limpeza de arquivos, inclusive no destaque. Em falha, conservar a versão anterior e limpar órfãos. Definir com a titular o prazo de retenção dos contatos antes de inserir dados reais. A limpeza deve preservar métricas agregadas sem identificar pacientes.
