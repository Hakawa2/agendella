# US3 — painel e decisões de atendimento

## Verificações realizadas

- Build de produção e lint aprovados com Node 24.24.0. O build mantém o aviso de tamanho do módulo 3D da LP. A checagem Deno passou para a função agenda.
- Chromium em 360 × 780 com sessão e RPCs simuladas. Confirmar um pedido, editar o texto, verificar o destino codificado, fechar e reabrir a mensagem produziu uma única gravação de confirmação. A largura do documento permaneceu em 360 px. Nenhuma mensagem foi enviada.
- Executado [roteiro SQL](./us3.sql) em PostgreSQL local temporário e no Supabase de desenvolvimento. Resultado ok, com rollback. Em desenvolvimento, a contagem final de atendimentos foi zero. Usar somente em instalação de teste vazia com titular configurada.
- A confirmação manteve o espaço ocupado sem abrir conversa. Recusar liberou o horário e o encaixe manual voltou a retirá-lo da oferta. A tentativa de mover para o encaixe retornou conflito e manteve o horário anterior. Simular prazo vencido liberou a oferta antes de qualquer nova gravação. A consulta usa a mesma função de horários da agenda pública.
- Reemitir um link invalidou o anterior. Foram verificados repetição da solicitação, desistência, recusa, aprovação e cancelamento com proposta ativa. Após o cancelamento, os dois horários voltaram à oferta. O cancelamento repetido retornou o mesmo estado final.
- Na versão 2 da função agenda, issue_link sem sessão retornou 401. manage com token malformado ou desconhecido e cancel com token desconhecido retornaram 404 LINK_UNAVAILABLE. Acesso direto de anon a dashboard e patient_action e de authenticated a manage e issue_link negado.

## Escopo

O encaixe da titular respeita a grade, os intervalos e as janelas publicadas, inclusive dentro da antecedência mínima pública. A paciente continua sujeita aos prazos configurados. A confirmação fica salva antes da abertura manual da conversa. O link ainda não aparece na mensagem. A tela de gestão, as decisões de troca no painel e a verificação completa de US7 ficam nas T041 a T043. Falta validar em aparelho físico com sessão real.
