# Guia de validação da P0

## Desenvolvimento com Supabase remoto

1. Seguir o [guia remoto](../../supabase/README.md). Usar apenas homologação para dados sintéticos e testes de escrita. Não executar reset remoto.
2. Conferir o projeto e as migrações pelo MCP. Validar a separação de chaves e a configuração da instalação.
3. Cadastrar a [titular](../../docs/owner.md) e conferir o link de recuperação da instalação.
4. Rodar `npm run dev`. Para dois celulares usar instalações HTTPS de homologação. Publicar funções pelo MCP quando os respectivos handlers estiverem implementados.
5. Executar `npm run lint`, `npm run typecheck`, `npm run build` e `npm run preview`. Conferir acesso direto a /agendar, /reserva e /admin com fallback da SPA. Registrar versão e resultado.

## Roteiro manual

Preparar A e B com marcas, projetos, usuários e arquivos distintos. Em A publicar um dia futuro com mais de 48 h de antecedência, das 09h às 12h. Criar serviços de 30 e 90 minutos sem pausa e passo de 15 minutos.

| Evidência | Ação e resultado esperado |
|---|---|
| US1 | Às 11h30 cabe apenas o serviço curto. Bloquear 10h–11h elimina todos os encaixes longos. Remover o bloqueio e adicionar 15 min de pausa ao curto elimina 11h30. Restaurar os valores. |
| US2 e SC-003 | Em dois aparelhos disputar 09h por 90 min e 10h por 30 min. Exatamente uma gravação por rodada. Repetir dez vezes, liberando entre rodadas. Reenviar pedido com a mesma chave preserva uma pendência. Um início exatamente no fim da ocupação é aceito. |
| US2 e US3 | Desistir do aviso no WhatsApp, repetir o toque e testar sem o app. O painel mantém uma pendência. Confirmar e fechar a conversa mantém uma confirmação. Avançar até expiração com fixture de prazo curto e painel fechado. Verificar liberação e rejeição de confirmação tardia. |
| US4 | Gerar Story, reservar e exportar novamente. Conferir 1080 × 1920, paginação, horário retirado, ausência de dados privados e opção de baixar. Simular rede indisponível e verificar que não aparece escassez falsa. |
| US5 | Revogar um par em destaque. Verificar retirada da galeria, do topo e da URL anterior. A conta de B não lê nem altera arquivos, agenda privada ou contatos de A, mesmo com IDs conhecidos. |
| US6 | Publicar B sem mudanças no código. Retirar acesso do implantador e confirmar entrada em outro aparelho pela titular, recuperação da conta sob controle dela, edição de serviço, reserva e arte. |
| US7 | Exercitar limite de 12h e um minuto depois. Repetir troca com aprovação, recusa, desistência, expiração, cancelamento da original e segunda tentativa concorrente. Comparar ocupações com o [modelo](data-model.md). Link revogado não expõe dados. |
| Mobile | A 360 px verificar teclado aberto, foco, erros, leitor de tela, contraste, comparador e toque. Medir a LP com cache frio, conferir que o painel não está no carregamento inicial e que o botão funciona sem fotos. |

Registrar resultados por versão, dispositivo e cenário, sem dados pessoais. Bloquear dados reais se houver sobreposição, exposição cruzada ou falha de autorização. Corrigir e repetir. Aplicar as métricas SC-001 a SC-007 do [PRD](spec.md) e o [checklist](checklists/requirements.md).

## Implantação e recuperação

- Obter materiais, e-mail recuperável, contas Supabase e hospedagem da titular. Conferir plano e limites. Não ativar cobrança automática.
- Selecionar explicitamente o projeto de destino e conferir sua referência com a ficha de entrega. Antes de atualizar, exportar esquema e dados, copiar arquivos privados separadamente e registrar versões de funções, frontend, políticas e configuração recuperação por e-mail. Guardar com acesso restrito. Ensaiar restauração isolada, inclusive vínculo de identidade.
- Aplicar migrações compatíveis com a versão anterior, publicar função e frontend estático com configuração externa da instalação. Conferir rotas, retorno de recuperação de senha, marca e SEO. Não publicar seed em produção.
- Se falhar, suspender novas escritas, preservar alterações recentes, voltar frontend e função à versão compatível e corrigir migração por avanço. Restaurar cópia apenas após conciliar reservas posteriores. Reabrir após verificar agenda, acesso e arquivos.
- Remover demonstrações, entregar guia, versão, contas, custos e suporte. Registrar aceite e medir o tempo ativo da segunda implantação em separado das esperas.
