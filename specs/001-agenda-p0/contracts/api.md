# Contratos da P0

Contrato proposto para o cliente React. [Modelo e transações](../data-model.md). JSON com UUIDs, datas YYYY-MM-DD e instantes ISO 8601 com offset. O servidor define duração, preço, fuso, estado e validade. Rejeitar campos imprevistos, tamanhos excessivos, intervalos invertidos e ações fora da enumeração.

## Rotas públicas e RPCs de leitura

| Rota web | Operação e resposta |
|---|---|
| / | public_site() devolve marca, contato comercial, tokens permitidos, SEO, serviços ativos com preço autorizado e IDs publicados. Ordem da tela: apresentação, procedimentos, resultados, agenda. |
| /agendar?servico=UUID | availability(service_id, from, to) exige serviço e período de até 31 dias. Retorna timezone, generated_at, dias e inícios livres. Trocar serviço limpa a seleção incompatível. |
| Cabeçalho e prévia | month_summary(month, service_id opcional) retorna published, available_days e next_available_month opcional. Aplicar o limiar configurado, distinguir sem oferta de lotação. |
| /reserva#token=… | Ler o fragmento, limpar a barra de endereço, manter segredo em memória e consultar a operação manage. Impedir indexação, cache, scripts de terceiros e registro do segredo. Reabrir o link original após recarregar a página. |
| /login e /admin/* | Entrada por e-mail e senha, retorno de autenticação permitido por instalação, guarda de titular, encerramento da sessão e limpeza do cache privado. |

## Edge Function agenda

POST /functions/v1/agenda com action e payload JSON. Mutações exigem Idempotency-Key aleatória e estável entre tentativas da mesma intenção. Respostas privadas usam Cache-Control no-store. A função pública valida o corpo e encaminha somente ações permitidas a RPCs internas. Nunca confiar em identidade fornecida pelo navegador.

| Ação | Entrada | Saída e efeitos |
|---|---|---|
| book | service_id, starts_at, name, whatsapp | 201 com recibo opaco, estado pendente, serviço, início, validade e contato comercial. Sem token de gestão. |
| manage | token | 200 com resumo mínimo da própria confirmação, prazos, ações permitidas e troca ativa. |
| cancel | token, version, confirmed=true | Cancelar após confirmação explícita e devolver estado final. |
| request_change | token, version, new_start | Exigir prazo e disponibilidade. Devolver original, proposta pendente e vencimento. |
| withdraw_change | token, version, change_id | Validar vínculo e devolver original preservada. |
| issue_link | JWT da titular no cabeçalho, appointment_id | Verificar sessão e titularidade no servidor. Emitir segredo aleatório de 32 bytes para reserva confirmada e revogar anterior. Mostrar uma vez. Em perda da resposta, reemitir explicitamente. |

Verificar idempotência de repetições exatas antes de repetir efeitos, inclusive em cancelamentos. Nunca devolver segredo na repetição. Para uma solicitação diferente gerar nova chave. Token inválido, fora de validade ou revogado recebe a mesma resposta genérica.

GET /functions/v1/agenda/media/{id} entrega somente derivado publicado com autorização vigente. Sem cache persistente para pacientes. Retornar 404 uniforme para item indisponível ou privado.

## Operações da titular

RPCs via sessão Supabase Auth, sempre com autorização no banco. Cada mutação recebe request_id e versão esperada para alterações. Retornar versão e estado salvos. Invalidar consultas de agenda, indicadores e oferta após sucesso. Reconsultar ao recuperar foco e a cada 60 s com o painel visível.

| Grupo | Entrada e resultado esperado |
|---|---|
| dashboard(day) | Pendências por chegada, trocas com ambos os horários, contagem regressiva, dia e próximo confirmado. |
| save_schedule | Turnos, exceções, períodos, bloqueios e parâmetros. Conflito devolve referências afetadas só para a titular. |
| appointment_action | create, confirm, refuse, cancel, move, complete, no_show, approve_change ou reject_change. Referência e versão, ou dados do atendimento manual. Retornar estado e referência atualizados. |
| save_brand e save_service | Campos permitidos pelo modelo, incluindo ordem, visibilidade e desativação. Retornar prévia validada. |
| gallery_action | Upload privado pela titular, depois registrar, ordenar, publicar, destacar, revogar ou excluir por ID. Publicação exige arquivos completos e autorizações aplicáveis. |

## Falhas e integrações

Mapear para códigos de domínio na interface. Na função HTTP, usar 400 INVALID_INPUT, 401 AUTH_REQUIRED, 403 FORBIDDEN, 404 LINK_UNAVAILABLE, 409 SLOT_TAKEN, STALE_VERSION ou KEY_REUSED, 422 DEADLINE_PASSED e 503 UNAVAILABLE. Não expor mensagens SQL. Em conflito, manter formulário e recarregar opções. Em timeout, repetir com a mesma chave.

- Aviso da paciente após book: botão opcional com número comercial, serviço e horário local. A confirmação da titular é outra mensagem, com link individual. Codificar o texto e oferecer cópia. Nenhuma abertura de conversa altera estado ou comprova envio.
- Stories: consultar availability novamente antes de exportar até sete dias por serviço. Canvas 1080 × 1920, PNG paginado, marca, data de geração, horários e chamada para a agenda. Sem vagas, oferecer arte de lotação apenas com oferta publicada. Falha de consulta impede exportar dados obsoletos. Usar compartilhamento de arquivo quando suportado, download e cópia do link como alternativas.
